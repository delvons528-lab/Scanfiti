# Configuration and clinical review checklist

## Assessment launch gate

- [ ] The current triage engine has 19 provisional rules, all marked clinicalReview: "pending" in packages/triage-engine/src/index.ts; see CLINICAL_REVIEW.md for the register. No rule has radiologist sign-off.
- [ ] Keep ASSESSMENT_PUBLIC unset or false in public deployments until all rules, emergency copy, local pathways and patient-facing explanations are reviewed and signed off by a licensed radiologist and the clinical governance owner. Local development may use the clearly labeled preview.
- [ ] The engine returns CLINICIAN_REVIEW for mapped scan options while the region rules remain pending. No client result is trusted; the server computes the result.
- [ ] The assessment collects the fields in the current product request. Confirm whether the clinical intake should also capture additional fields such as associated symptoms, radiation, course over time and current medicines before clinical sign-off.
- [ ] Confirm the local emergency number and escalation wording for every country where the assessment will be available. Current copy uses 999 / 112 as requested.

## Privacy, storage and deployment

- [ ] Set ASSESSMENT_ENCRYPTION_KEY to a managed, base64-encoded random 32-byte key in production. Document key custody, backup and rotation before storing assessment records.
- [ ] Configure production PostgreSQL and apply the initial schema migration. If a database already contains tables, confirm whether it must be baselined before deployment.
- [ ] Define retention, deletion, export, backup and authorized clinical access for encrypted assessment records. The current service persists the assessment and result but does not provide a clinician retrieval/decryption interface.
- [ ] Confirm the data controller, privacy notice, legal basis, consent text, processors and required audit history with Kenyan counsel before enabling public collection.
- [ ] Configure `DATABASE_URL` and confirm production assessment and waitlist traffic uses PostgreSQL; keep the in-memory repositories for local development only.
- [ ] Replace the in-memory rate limiter with a shared production limiter before deploying multiple instances.
- [ ] Configure production TLS, trusted proxy headers and reliable client IP forwarding for rate limiting.
- [ ] Configure and verify the Resend sender identity if confirmation emails are enabled.

## Patient journey and commercial configuration

- [ ] Confirm quick-review response time, platform fee and clinician share. The 30-minute consultation price is configured as KES 500; other product prices remain unconfirmed.
- [ ] Confirm partner scan price ranges and whether Scanfiti collects any scan payments. The landing page says patients pay the center directly and see its price before booking.
- [ ] Confirm which M-Pesa and card payment options will actually be supported. They are currently labeled planned.
- [ ] Confirm the patient cancellation window before activating a refund policy.
- [ ] Verify with Kenyan counsel whether an imaging request requires a doctor's signature and confirm the licence-number format.
- [ ] A parent or guardian checkbox is collected for assessment answers for a child under 16. Booking or dependent profiles still need a recorded guardian relationship and timestamped guardian consent.
- [ ] Confirm where consultation booking and partner-center lookup should go. The current assessment buttons both link to /contact; there is no booking workflow or partner directory.
- [ ] Decide whether a guest reference should support result retrieval. The current guest ID is random and unguessable, but no retrieval endpoint exists.
- [ ] Confirm whether assessment consent and completed records need to appear in the planned privacy self-service export/delete flow.

## Landing page and organization details

- [ ] Replace https://scanfiti.example with the confirmed canonical origin in deployment configuration.
- [x] Remove the unverified hero review marker and make no clinical review claim.
- [ ] Confirm final data-protection wording and practices with Kenyan counsel before public launch. The unverified footer marker has been removed.
- [ ] Have Kenyan counsel review and finalize the Privacy Policy and Terms drafts after the data controller, service providers, retention, request process and service scope are confirmed.
- [ ] Confirm the supplied Scanfiti contact number is the public contact intended for launch.
- [x] Configure the confirmed consultation price: KES 500 for 30 minutes.
- [x] Confirm Scanfiti is available in Nairobi and all other counties across Kenya.
- [ ] Confirm public launch timing for the online assessment and services still marked planned or coming soon.
- [ ] Confirm operational availability of report explainer, image review, price comparison and reminders. These are marked planned or coming soon.
- [ ] Confirm applicable privacy notices, data retention, processors, access controls and contact details before collecting waitlist information publicly.
- [ ] Replace the example site URL in metadata, JSON-LD, sitemap and social previews.

## Legal drafts and remaining visible details

The Privacy Policy and Terms pages contain factual pre-launch drafts based on current site behavior. They still need legal and operational review before public use. The data controller, legal basis, processors, data locations, retention, access/deletion process, contact details and final service scope remain to be confirmed.

- https://scanfiti.example is still the example canonical origin until the real domain is confirmed.
- Partner scan price estimates are not configured; the page says the center's price will be shown before booking.
- No testimonials, customer counts, institutional marks, awards, certifications or medical statistics are presented.
