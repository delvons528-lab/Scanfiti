# Decisions

## Landing page foundation

- **Node and framework:** Node 24 LTS, Next.js App Router and React Server Components by default. The installed runtime and maintained Node line guided the runtime floor.
- **Visual identity:** forest teal and warm parchment establish a calm, distinct base; persimmon is reserved for primary actions and emergency information. Fraunces and DM Sans load through `next/font`.
- **Animation:** the scan illustration uses CSS only. It pauses when a visitor requests reduced motion and avoids downloading an animation runtime.
- **Waitlist validation:** the same Zod schema is used in the browser and API. Kenyan local mobile numbers normalize to `+254` E.164 format, and email is trimmed and lowercased.
- **Storage:** an in-memory repository is available for local development; PostgreSQL is selected when `DATABASE_URL` is configured. Production without persistence returns a service error rather than silently losing entries.
- **Duplicate handling:** email uniqueness is enforced in PostgreSQL and in memory. Duplicate submissions receive the same friendly response as a new entry.
- **Rate limiting:** a small in-memory limit allows five requests per minute per client key. Multi-instance production deployments should replace this with shared storage before launch.
- **Email:** Resend is used through its HTTPS API when configured. The local adapter only writes a generic message and does not log names, addresses, or submission content.
- **Analytics:** no tracker or cookie banner is installed. The optional domain setting is reserved; analytics must remain disabled until a consent approach is chosen.
- **Legal pages:** Privacy, Terms and Contact currently render explicit `{{LEGAL}}` placeholders. They must be replaced after review before public launch.
- **Structured data:** JSON-LD uses `Organization` and `FAQPage` only; no medical schema or outcome claims are published.

## Phase 1 monorepo migration

- **App location:** the existing Next.js App Router site now lives at `apps/web`; its route tree, waitlist handlers, public assets and existing test files moved with it. The root package scripts delegate to that workspace app.
- **Shared packages:** `packages/shared` owns the patient profile types and journey stage transition functions. `packages/triage-engine` owns Zod validation for the structured symptom interview.
- **Database package:** `packages/database` owns the Prisma schema, generated client location and seed. The root `prisma.config.ts` points at that schema and loads local environment values from `apps/web/.env`. The existing waitlist table remains in the schema.
- **Workspace compilation:** the web app declares the shared packages as workspace dependencies and lists them in `transpilePackages` for consistent Next.js builds.
- **Triage behavior:** because the referenced `AGENT_BRIEF.md` was not present, the seeded `0.1` rule set is inactive and empty. The engine fails closed with `NO_SAFE_SUGGESTION` until clinically reviewed rules are supplied.
- **Pricing:** `apps/web/src/lib/pricing.ts` is the landing page’s single pricing configuration. Unknown prices remain `null` and render as “Price to be confirmed”; no unconfirmed amount is shown.

## Waitlist consent

The API stores the consent copy version and server timestamp. The form collects contact details only and does not request symptoms or medical history.

## Patient accounts

- **Authentication:** Supabase Auth uses `@supabase/ssr` cookie sessions with Next.js Proxy token refresh. New sign-ups receive the `PATIENT` role by default; staff roles must come from Supabase's server-managed `app_metadata`, never user-editable metadata.
- **Account access:** guests can still complete assessments. Account sessions are used to associate saved results with the verified Supabase user ID; the database stores that ID only as an owner key, not as a copy of account credentials.

## Phase 3 staff workflow

- **Case linkage:** each persisted assessment is linked to a case with queue urgency, modality and safety-flag summaries. Encrypted answers and triage trace remain in the assessment record.
- **DICOM intake:** upload links are presigned to private quarantine storage, pinned by object ETag at completion, and processed by a separate BullMQ worker. `CLEAN` means ClamAV passed both source and de-identified output, DICOM metadata passed rewrite checks, and the status plus audit row committed together. Files without `BurnedInAnnotation=NO` are rejected because pixel text cleaning is not available.
- **Rules governance:** maker-checker records drafts and approvals against the compiled triage rule catalog. The database approval does not dynamically change rule execution; reviewed code deployment is still required.
- **Recommendation signature:** the server signs canonical recommendation data with HMAC-SHA256 and includes the digest and reference in the patient PDF. This is an application integrity signature, not a certificate-backed PDF signature.
