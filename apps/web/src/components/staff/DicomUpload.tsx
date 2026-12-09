"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { MAX_DICOM_UPLOAD_BYTES, MIN_DICOM_UPLOAD_BYTES } from "@/lib/uploads/constants";
import styles from "./staff.module.css";

interface UploadPayload { attachmentId: string; upload: { url: string; fields: Record<string, string> } }

export function DicomUpload({ caseId }: { caseId: string }) {
  const router = useRouter();
  const [file, setFile] = useState<File | null>(null);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  async function upload(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!file) { setMessage("Choose a DICOM file first."); return; }
    if (!file.name.toLowerCase().endsWith(".dcm") || file.size < MIN_DICOM_UPLOAD_BYTES || file.size > MAX_DICOM_UPLOAD_BYTES) {
      setMessage("Choose a .dcm file between 132 bytes and 64 MiB."); return;
    }
    if (file.type && !["application/dicom", "application/octet-stream"].includes(file.type)) {
      setMessage("The selected file type is not supported."); return;
    }
    setBusy(true); setMessage("");
    try {
      const request = await fetch(`/api/staff/cases/${caseId}/uploads`, {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ filename: file.name, contentType: file.type || "application/dicom", byteSize: file.size }),
      });
      const payload = await request.json() as UploadPayload & { message?: string };
      if (!request.ok || !payload.upload) { setMessage(payload.message ?? "Secure upload could not be started."); return; }
      const form = new FormData();
      for (const [name, value] of Object.entries(payload.upload.fields)) form.append(name, value);
      form.append("file", file);
      const uploaded = await fetch(payload.upload.url, { method: "POST", body: form });
      if (!uploaded.ok) { setMessage("The storage service did not accept this file."); return; }
      const completed = await fetch(`/api/staff/attachments/${payload.attachmentId}/complete`, { method: "POST" });
      const completion = await completed.json() as { message?: string };
      if (!completed.ok) { setMessage(completion.message ?? "Upload could not be queued for scanning."); return; }
      setFile(null);
      setMessage("Upload received. Malware scanning and DICOM de-identification are in progress.");
      router.refresh();
    } catch { setMessage("Secure upload failed. Try again."); }
    finally { setBusy(false); }
  }

  return (
    <section className={styles.panel} aria-labelledby="upload-title">
      <h2 id="upload-title">Upload a DICOM study</h2>
      <p className={styles.note}>The file uploads directly to private quarantine storage. It becomes viewable only after virus scanning and de-identification pass. Files without an explicit Burned In Annotation value of NO are rejected.</p>
      <form className={styles.uploadForm} onSubmit={upload}>
        <label>Choose .dcm file<input type="file" accept=".dcm,application/dicom,application/octet-stream" onChange={(event) => setFile(event.target.files?.[0] ?? null)} /></label>
        <button disabled={busy || !file} type="submit">{busy ? "Uploading…" : "Upload and scan"}</button>
      </form>
      {message && <p role="status" className={styles.message}>{message}</p>}
    </section>
  );
}
