import { config } from "dotenv";
import { fileURLToPath } from "node:url";
import { Worker } from "bullmq";
import { logger } from "@/lib/logger";
import { markAttachmentScanFailed, processAttachmentScan } from "@/lib/uploads/processor";
import { createRedisConnectionOptions, queueName, type AttachmentScanJob } from "@/lib/uploads/queue";

config({ path: fileURLToPath(new URL("../../.env", import.meta.url)) });

const worker = new Worker<AttachmentScanJob, void, "scan-and-deidentify">(queueName, async (job) => {
  await processAttachmentScan(job.data.attachmentId);
}, {
  connection: createRedisConnectionOptions(),
  concurrency: 1,
  lockDuration: 300_000,
  maxStalledCount: 1,
});

worker.on("ready", () => logger.info({ event: "attachment_scan_worker_ready" }, "DICOM upload worker ready."));
worker.on("failed", async (job) => {
  if (job && job.attemptsMade >= 4) await markAttachmentScanFailed(job.data.attachmentId);
});
worker.on("error", () => logger.error({ event: "attachment_scan_worker_error" }, "DICOM upload worker encountered a service error."));

for (const signal of ["SIGINT", "SIGTERM"] as const) {
  process.on(signal, () => { void worker.close().finally(() => process.exit(0)); });
}
