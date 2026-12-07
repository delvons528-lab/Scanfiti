import type { WaitlistRepository, WaitlistWrite } from "@/lib/repositories/waitlist";
import type { WaitlistInsertResult } from "@/lib/repositories/waitlist";

export class MemoryWaitlistRepository implements WaitlistRepository {
  private readonly entries = new Map<string, WaitlistWrite>();

  async add(entry: WaitlistWrite): Promise<WaitlistInsertResult> {
    const email = entry.email.toLowerCase();
    if (this.entries.has(email)) return "duplicate";
    this.entries.set(email, { ...entry, email });
    return "created";
  }

  get size(): number {
    return this.entries.size;
  }
}
