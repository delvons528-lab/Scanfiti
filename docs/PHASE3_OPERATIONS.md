# Phase 3 staff operations

## Staff access and audit

Staff roles are read from verified Supabase `app_metadata`. Set role assignments server-side; user-editable metadata is ignored. Staff queue, case, rules, upload, recommendation, and clean-file routes enforce roles on the server. The database migration makes `audit_logs` append-only for update, delete and truncate operations. PHI reads and writes record an audit entry in the same database transaction before the response is returned.

## DICOM upload services

The web app creates a five-minute presigned S3 POST to a private `quarantine/` key. Configure a private bucket with public access blocked, TLS enforced, server-side encryption enabled, lifecycle cleanup for incomplete multipart uploads and abandoned quarantine objects, and CORS limited to the production web origin and POST. The file is limited to 64 MiB and must have the DICOM Part 10 `DICM` marker at bytes 128–131. The completion endpoint pins the object ETag; the worker downloads only that ETag, so a replayed upload cannot silently replace the file being scanned.

Run `pnpm worker:uploads` as a separate Node process. It uses Redis/BullMQ retries and requires `CLAMD_HOST` and `CLAMD_PORT` for ClamAV. Configure ClamAV `StreamMaxLength` to at least 64 MiB and allow the worker to reach it only over the private service network. The worker scans the source and de-identified output, removes standard identifying attributes and private DICOM tags, replaces UI values with stable case-scoped pseudonyms, and writes clean files to a separate `clean/` key. Only a successful scan, rewrite, validation and audit transaction changes the attachment to `CLEAN`.

The de-identification worker requires `DICOM_DEIDENTIFICATION_KEY`, a separate random 32-byte base64 key. It fails closed when a DICOM file does not explicitly set `BurnedInAnnotation (0028,0301)` to `NO`; pixel OCR and burned-in text removal are not implemented. Malformed, malware-positive and unconfirmed pixel-annotation files are rejected. Missing service configuration or transient service failures finish as `FAILED` after retries. The app does not serve `PENDING`, `REJECTED` or `FAILED` objects.

## Recommendations and rules

Recommendation preparation text is encrypted using `ASSESSMENT_ENCRYPTION_KEY`. Signing requires the `RADIOLOGIST` or `ADMIN` role plus clinician name and licence attestation. `RECOMMENDATION_SIGNING_KEY` must be a separate random 32-byte base64 key. The PDF includes an HMAC-SHA256 content signature and a verification reference; it is an application-level integrity signature, not a PAdES or certificate-backed PDF signature.

Rule drafts store the selected rule IDs and rationale. A different `CLINICAL_REVIEWER` or `ADMIN` must approve them. Approval is a governance record and does not change the compiled triage engine at runtime; a clinical code release is still required before any rule behavior changes.

## OHIF seam

Set `NEXT_PUBLIC_OHIF_VIEWER_URL` to an OHIF integration served under the same origin as the app. The iframe receives `attachmentId` and the authenticated `fileApi` URL for a clean attachment. The OHIF deployment must include an integration that reads those parameters and loads the file API; a stock viewer URL alone does not implement this file handoff. The app file API rechecks the staff session and `CLEAN` status and writes an `ATTACHMENT_EXPORT` audit row before returning DICOM bytes.
