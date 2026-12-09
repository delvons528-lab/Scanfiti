import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { getStaffSession } from "@/lib/auth/staff";
import { getPrismaClient } from "@/lib/prisma";
import { OhifViewerFrame } from "@/components/staff/OhifViewerFrame";
import styles from "../../../../staff.module.css";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export default async function StaffAttachmentViewerPage({ params }: PageProps<"/staff/cases/[id]/attachments/[attachmentId]">) {
  const staff = await getStaffSession();
  if (!staff) redirect("/account?staffAccess=denied");
  const { id: caseId, attachmentId } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(caseId) || !/^[0-9a-f-]{36}$/i.test(attachmentId)) notFound();

  const prisma = getPrismaClient();
  const attachment = await prisma.$transaction(async (transaction) => {
    const record = await transaction.attachment.findFirst({
      where: { id: attachmentId, caseId, deletedAt: null, scanStatus: "CLEAN" },
      select: { id: true, caseId: true, originalName: true },
    });
    if (!record) return null;
    await transaction.auditLog.create({ data: {
      actorId: staff.user.id,
      action: "ATTACHMENT_VIEW",
      entityType: "Attachment",
      entityId: record.id,
      metadata: { caseId },
    } });
    return record;
  });
  if (!attachment) notFound();

  return (
    <main id="main-content" className={styles.casePage}>
      <Link className={styles.backLink} href={`/staff/cases/${caseId}`}>← Back to case</Link>
      <header className={styles.caseHeader}><div><p className={styles.kicker}>Clean, de-identified DICOM</p><h1>{attachment.originalName}</h1></div></header>
      <section className={styles.detailPanel} aria-label="OHIF viewer">
        <OhifViewerFrame attachmentId={attachment.id} viewerBaseUrl={process.env.NEXT_PUBLIC_OHIF_VIEWER_URL ?? null} />
        <p className={styles.mutedText}>The file API rechecks staff access and clean status and records an export audit before returning the image.</p>
      </section>
    </main>
  );
}
