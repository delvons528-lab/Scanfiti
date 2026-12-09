# Decisions

## Landing page foundation

- **Node and framework:** Node 24 LTS, Next.js App Router and React Server Components by default. The installed runtime and maintained Node line guided the runtime floor.
- **Visual identity:** clinical ink (`#0F2A2E`), warm off-white (`#FAF7F2`), sand (`#F1ECE3`) and slate-teal (`#425A5E`) establish a calm base. Coral (`#D94E28`) is reserved for primary actions and emergency information, with restrained warm, indigo and sage accents in the planned-features cards. Plus Jakarta Sans is used for headings and Inter for body copy through `next/font`.
- **Animation:** the scan illustration's scan line remains CSS-based. Landing-page entrance motion uses one shared `Reveal` and staggered `RevealGroup` built with Framer Motion's `LazyMotion` and `domAnimation`; it keeps content visible in server HTML, animates opacity and transform only, and respects reduced motion. Card and button hover feedback uses CSS transitions. The scroll-progress line appears only when CSS scroll timelines are supported.
- **Waitlist validation:** the same Zod schema is used in the browser and API. Kenyan local mobile numbers normalize to `+254` E.164 format, and email is trimmed and lowercased.
- **Storage:** an in-memory repository is available for local development; PostgreSQL is selected when `DATABASE_URL` is configured. Production without persistence returns a service error rather than silently losing entries.
- **Duplicate handling:** email uniqueness is enforced in PostgreSQL and in memory. Duplicate submissions receive the same friendly response as a new entry.
- **Rate limiting:** a small in-memory limit allows five requests per minute per client key. Multi-instance production deployments should replace this with shared storage before launch.
- **Email:** Resend is used through its HTTPS API when configured. The local adapter only writes a generic message and does not log names, addresses, or submission content.
- **Analytics:** no tracker or cookie banner is installed. The optional domain setting is reserved; analytics must remain disabled until a consent approach is chosen.
- **Legal pages:** Privacy and Terms contain factual pre-launch drafts based on current site behavior. They still need counsel and operational review before public launch; Contact has a public phone number whose use for launch must be confirmed.
- **Structured data:** JSON-LD uses `Organization` and `FAQPage` only; no medical schema or outcome claims are published.

## Phase 1 monorepo migration

- **App location:** the existing Next.js App Router site now lives at `apps/web`; its route tree, waitlist handlers, public assets and existing test files moved with it. The root package scripts delegate to that workspace app.
- **Shared packages:** `packages/shared` owns the patient profile types and journey stage transition functions. `packages/triage-engine` owns Zod validation for the structured symptom interview.
- **Database package:** `packages/database` owns the Prisma schema, generated client location and seed. The root `prisma.config.ts` points at that schema and loads local environment values from `apps/web/.env`. The existing waitlist table remains in the schema.
- **Workspace compilation:** the web app declares the shared packages as workspace dependencies and lists them in `transpilePackages` for consistent Next.js builds.
- **Triage behavior:** the engine currently contains the `0.3-pending` ruleset with 19 provisional rules, all marked `clinicalReview: "pending"`. Results are computed on the server, but the rule set is not approved for clinical use. Keep public assessment access disabled until radiologist and clinical-governance sign-off; see `docs/CLINICAL_REVIEW.md`.
- **Pricing:** `apps/web/src/lib/pricing.ts` is the landing page's single pricing configuration. A 30-minute consultation is KES 500; unconfirmed scan prices remain `null` and render as “Price to be confirmed.”

## Waitlist consent

The API stores the consent copy version and server timestamp. The form collects contact details only and does not request symptoms or medical history.

## Patient accounts

- **Authentication:** Supabase Auth uses `@supabase/ssr` cookie sessions with Next.js Proxy token refresh. New sign-ups receive the `PATIENT` role by default; staff roles must come from Supabase's server-managed `app_metadata`, never user-editable metadata.
- **Account access:** guests can still complete assessments. Account sessions are used to associate saved results with the verified Supabase user ID; the database stores that ID only as an owner key, not as a copy of account credentials.

## Examination labels and landing motion

- **Examination labels:** the triage engine formats selected body areas into plain-language examination names and includes an ionizing-radiation indicator. These labels and their rationales remain `clinicalReview: "pending"`; they name a provisional discussion item and do not choose protocol or decide whether imaging is needed.
- **Emergency information:** emergency results preserve empty ranked options and show no booking action. A separate `indicativeExaminations` field may contain at most three information-only examples below the urgent message. Every mapping remains pending clinical review, and the emergency team decides what is needed.
- **Landing motion:** section components stay server-rendered; only the shared reveal wrappers are client components. Viewport reveals trigger once at an `-80px` margin, child stagger is 70ms, and the wrappers reserve their normal layout space before opacity/transform motion.

## Phase 3 staff workflow

- **Case linkage:** each persisted assessment is linked to a case with queue urgency, modality and safety-flag summaries. Encrypted answers and triage trace remain in the assessment record.
- **DICOM intake:** upload links are presigned to private quarantine storage, pinned by object ETag at completion, and processed by a separate BullMQ worker. `CLEAN` means ClamAV passed both source and de-identified output, DICOM metadata passed rewrite checks, and the status plus audit row committed together. Files without `BurnedInAnnotation=NO` are rejected because pixel text cleaning is not available.
- **Rules governance:** maker-checker records drafts and approvals against the compiled triage rule catalog. The database approval does not dynamically change rule execution; reviewed code deployment is still required.
- **Recommendation signature:** the server signs canonical recommendation data with HMAC-SHA256 and includes the digest and reference in the patient PDF. This is an application integrity signature, not a certificate-backed PDF signature.
