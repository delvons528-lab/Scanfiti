import { createCipheriv, createDecipheriv, randomBytes } from "node:crypto";

declare global {
  // Keep the local-only key stable while Next.js reloads modules in development.
  var scanfitiDevelopmentAssessmentKey: Buffer | undefined;
}

export interface EncryptedAssessmentPayload {
  ciphertext: Buffer;
  iv: Buffer;
  authTag: Buffer;
}

export function getAssessmentEncryptionKey(): Buffer {
  const configuredKey = process.env.ASSESSMENT_ENCRYPTION_KEY;
  if (configuredKey) {
    const key = Buffer.from(configuredKey, "base64");
    if (key.length !== 32) throw new Error("ASSESSMENT_ENCRYPTION_KEY must be a base64-encoded 32-byte key.");
    return key;
  }

  if (process.env.NODE_ENV === "production") {
    throw new Error("Assessment encryption is not configured.");
  }

  globalThis.scanfitiDevelopmentAssessmentKey ??= randomBytes(32);
  return globalThis.scanfitiDevelopmentAssessmentKey;
}

export function encryptAssessmentPayload(payload: unknown, key = getAssessmentEncryptionKey()): EncryptedAssessmentPayload {
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", key, iv);
  const ciphertext = Buffer.concat([
    cipher.update(JSON.stringify(payload), "utf8"),
    cipher.final(),
  ]);
  return { ciphertext, iv, authTag: cipher.getAuthTag() };
}

export function decryptAssessmentPayload<T>(encrypted: EncryptedAssessmentPayload, key = getAssessmentEncryptionKey()): T {
  const decipher = createDecipheriv("aes-256-gcm", key, encrypted.iv);
  decipher.setAuthTag(encrypted.authTag);
  const plaintext = Buffer.concat([
    decipher.update(encrypted.ciphertext),
    decipher.final(),
  ]).toString("utf8");
  return JSON.parse(plaintext) as T;
}
