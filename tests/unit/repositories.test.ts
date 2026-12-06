import { describe, expect, it, vi } from "vitest";
import { MemoryWaitlistRepository } from "@/lib/repositories/memory-waitlist";
import { isUniqueConstraintError, PrismaWaitlistRepository, type WaitlistWrite } from "@/lib/repositories/waitlist";

const entry: WaitlistWrite = {
  name: "Amina Mwangi",
  email: "amina@example.com",
  phone: "+254712345678",
  role: "PATIENT",
  city: "Nairobi",
  consentVersion: "waitlist-test-v1",
  consentAt: new Date("2026-01-01T00:00:00.000Z"),
  source: "landing-page",
};

describe("waitlist repositories", () => {
  it("stores a first in-memory entry and treats duplicate email as success", async () => {
    const repository = new MemoryWaitlistRepository();
    await expect(repository.add(entry)).resolves.toBe("created");
    await expect(repository.add({ ...entry, email: "AMINA@example.com" })).resolves.toBe("duplicate");
    expect(repository.size).toBe(1);
  });

  it("adapts a Prisma writer and recognizes duplicate-key errors", async () => {
    const writer = vi.fn(async () => undefined);
    const repository = new PrismaWaitlistRepository(writer);
    await expect(repository.add(entry)).resolves.toBe("created");
    expect(writer).toHaveBeenCalledWith(entry);

    const duplicate = new PrismaWaitlistRepository(async () => { throw { code: "P2002" }; });
    await expect(duplicate.add(entry)).resolves.toBe("duplicate");
  });

  it("rethrows storage errors that are not unique constraints", async () => {
    const storageFailure = new Error("storage unavailable");
    const repository = new PrismaWaitlistRepository(async () => { throw storageFailure; });
    await expect(repository.add(entry)).rejects.toBe(storageFailure);
    expect(isUniqueConstraintError(storageFailure)).toBe(false);
    expect(isUniqueConstraintError(null)).toBe(false);
  });
});
