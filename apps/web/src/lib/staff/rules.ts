import type { Prisma } from "@scanfiti/database/client";
import { clinicalRuleRegistry } from "@scanfiti/triage-engine";
import { getPrismaClient } from "@/lib/prisma";

export const ruleIds = clinicalRuleRegistry.map((rule) => rule.id);
export type RuleId = typeof ruleIds[number];

export class RuleWorkflowError extends Error {
  constructor(readonly status: 400 | 403 | 404 | 409, message: string) {
    super(message);
    this.name = "RuleWorkflowError";
  }
}

function isUniqueConflict(error: unknown): boolean {
  return typeof error === "object" && error !== null && "code" in error && error.code === "P2002";
}

export async function listTriageRuleSets() {
  return getPrismaClient().triageRuleSet.findMany({
    orderBy: [{ active: "desc" }, { createdAt: "desc" }],
    take: 50,
    select: { id: true, version: true, rules: true, active: true, authorId: true, approvedBy: true, approvedAt: true, createdAt: true },
  });
}

export async function createRuleDraft(input: { version: string; ruleIds: RuleId[]; rationale: string }, actorId: string) {
  const prisma = getPrismaClient();
  try {
    return await prisma.$transaction(async (transaction) => {
      const draft = await transaction.triageRuleSet.create({
        data: {
          version: input.version,
          rules: { ruleIds: input.ruleIds, rationale: input.rationale } as Prisma.InputJsonValue,
          active: false,
          authorId: actorId,
        },
        select: { id: true, version: true, rules: true, active: true, authorId: true, createdAt: true },
      });
      await transaction.auditLog.create({
        data: { actorId, action: "TRIAGE_RULE_DRAFT_CREATE", entityType: "TriageRuleSet", entityId: draft.id, metadata: { version: draft.version } },
      });
      return draft;
    });
  } catch (error: unknown) {
    if (isUniqueConflict(error)) throw new RuleWorkflowError(409, "A rule set with that version already exists.");
    throw error;
  }
}

export async function approveRuleDraft(id: string, actorId: string) {
  const prisma = getPrismaClient();
  return prisma.$transaction(async (transaction) => {
    await transaction.$queryRaw`SELECT pg_advisory_xact_lock(7482010002::bigint)`;
    const draft = await transaction.triageRuleSet.findUnique({ where: { id } });
    if (!draft) throw new RuleWorkflowError(404, "Rule draft not found.");
    if (draft.authorId === actorId) throw new RuleWorkflowError(403, "The author cannot approve their own rule draft.");
    if (draft.active || draft.approvedAt) throw new RuleWorkflowError(409, "This rule draft has already been approved.");

    await transaction.triageRuleSet.updateMany({ where: { active: true }, data: { active: false } });
    const approved = await transaction.triageRuleSet.update({
      where: { id },
      data: { active: true, approvedBy: actorId, approvedAt: new Date() },
      select: { id: true, version: true, rules: true, active: true, authorId: true, approvedBy: true, approvedAt: true },
    });
    await transaction.auditLog.create({
      data: { actorId, action: "TRIAGE_RULE_APPROVE", entityType: "TriageRuleSet", entityId: id, metadata: { version: approved.version } },
    });
    return approved;
  });
}
