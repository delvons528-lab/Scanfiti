import {
  DeleteObjectCommand,
  GetObjectCommand,
  HeadObjectCommand,
  PutObjectCommand,
  S3Client,
} from "@aws-sdk/client-s3";
import { createPresignedPost } from "@aws-sdk/s3-presigned-post";
import { MAX_DICOM_UPLOAD_BYTES, MIN_DICOM_UPLOAD_BYTES } from "./constants";

export { MAX_DICOM_UPLOAD_BYTES, MIN_DICOM_UPLOAD_BYTES } from "./constants";

let cachedClient: S3Client | null = null;

function getBucket(): string {
  const bucket = process.env.AWS_S3_BUCKET;
  if (!bucket) throw new Error("AWS_S3_BUCKET is not configured.");
  return bucket;
}

export function getS3Client(): S3Client {
  if (cachedClient) return cachedClient;
  const region = process.env.AWS_REGION;
  if (!region) throw new Error("AWS_REGION is not configured.");
  const accessKeyId = process.env.AWS_ACCESS_KEY_ID;
  const secretAccessKey = process.env.AWS_SECRET_ACCESS_KEY;
  if (Boolean(accessKeyId) !== Boolean(secretAccessKey)) throw new Error("Both AWS access key settings must be configured together.");
  cachedClient = new S3Client({
    region,
    ...(accessKeyId && secretAccessKey ? { credentials: { accessKeyId, secretAccessKey } } : {}),
    ...(process.env.S3_ENDPOINT ? { endpoint: process.env.S3_ENDPOINT, forcePathStyle: true } : {}),
  });
  return cachedClient;
}

export async function createUploadPost(key: string, attachmentId: string, contentType: string) {
  return createPresignedPost(getS3Client(), {
    Bucket: getBucket(),
    Key: key,
    Expires: 300,
    Fields: { "Content-Type": contentType, "x-amz-meta-attachment-id": attachmentId },
    Conditions: [
      ["eq", "$key", key],
      ["eq", "$Content-Type", contentType],
      ["eq", "$x-amz-meta-attachment-id", attachmentId],
      ["content-length-range", MIN_DICOM_UPLOAD_BYTES, MAX_DICOM_UPLOAD_BYTES],
    ],
  });
}

export async function inspectQuarantineObject(key: string) {
  const s3 = getS3Client();
  const bucket = getBucket();
  const head = await s3.send(new HeadObjectCommand({ Bucket: bucket, Key: key }));
  const firstBytes = await s3.send(new GetObjectCommand({ Bucket: bucket, Key: key, Range: `bytes=0-${MIN_DICOM_UPLOAD_BYTES - 1}` }));
  if (!firstBytes.Body) throw new Error("Uploaded DICOM object is empty.");
  const bytes = await firstBytes.Body.transformToByteArray();
  return {
    size: head.ContentLength ?? -1,
    etag: head.ETag ?? "",
    contentType: head.ContentType ?? "",
    attachmentId: head.Metadata?.["attachment-id"] ?? "",
    magicBytes: bytes,
  };
}

export async function readObject(key: string, expectedETag?: string): Promise<Buffer> {
  const response = await getS3Client().send(new GetObjectCommand({ Bucket: getBucket(), Key: key, ...(expectedETag ? { IfMatch: expectedETag } : {}) }));
  if (!response.Body) throw new Error("Uploaded DICOM object is empty.");
  const data = await response.Body.transformToByteArray();
  if (data.byteLength > MAX_DICOM_UPLOAD_BYTES) throw new Error("Uploaded DICOM object exceeds the configured size limit.");
  return Buffer.from(data);
}

export async function writeCleanObject(key: string, bytes: Uint8Array) {
  await getS3Client().send(new PutObjectCommand({
    Bucket: getBucket(),
    Key: key,
    Body: bytes,
    ContentType: "application/dicom",
    Metadata: { "de-identified": "true" },
    ServerSideEncryption: process.env.S3_SERVER_SIDE_ENCRYPTION === "false" ? undefined : "AES256",
  }));
}

export async function deleteStoredObject(key: string) {
  await getS3Client().send(new DeleteObjectCommand({ Bucket: getBucket(), Key: key }));
}
