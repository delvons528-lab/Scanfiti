import { Queue } from "bullmq";

export interface AttachmentScanJob { attachmentId: string }
const queueName = "scanfiti-dicom-scan";
type AttachmentQueue = Queue<AttachmentScanJob, void, "scan-and-deidentify">;
let queue: AttachmentQueue | null = null;

export function createRedisConnectionOptions() {
  const url = process.env.REDIS_URL;
  if (!url) throw new Error("REDIS_URL is not configured.");
  const parsed = new URL(url);
  if (parsed.protocol !== "redis:" && parsed.protocol !== "rediss:") throw new Error("REDIS_URL must use redis or rediss.");
  const database = parsed.pathname.length > 1 ? Number(parsed.pathname.slice(1)) : 0;
  if (!Number.isInteger(database) || database < 0) throw new Error("REDIS_URL contains an invalid database number.");
  return {
    host: parsed.hostname,
    port: parsed.port ? Number(parsed.port) : 6379,
    ...(parsed.username ? { username: decodeURIComponent(parsed.username) } : {}),
    ...(parsed.password ? { password: decodeURIComponent(parsed.password) } : {}),
    db: database,
    ...(parsed.protocol === "rediss:" ? { tls: {} } : {}),
    maxRetriesPerRequest: null,
    enableReadyCheck: false,
  };
}

export function getAttachmentScanQueue() {
  if (!queue) queue = new Queue<AttachmentScanJob, void, "scan-and-deidentify">(queueName, {
    connection: createRedisConnectionOptions(),
    defaultJobOptions: { attempts: 4, backoff: { type: "exponential", delay: 2_000 }, removeOnComplete: 100, removeOnFail: 500 },
  });
  return queue;
}

export { queueName };
