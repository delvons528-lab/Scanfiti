# Configuration and clinical review checklist

## Assessment launch gate

- [ ] The current triage engine has 17 provisional rules, all marked clinicalReview: "pending" in packages/triage-engine/src/index.ts; see CLINICAL_REVIEW.md for the register. No rule has radiologist sign-off.
- [ ] Keep ASSESSMENT_PUBLIC unset or false in public deployments until all rules, emergency copy, local pathways and patient-facing explanations are reviewed and signed off by a licensed radiologist and the clinical governance owner. Local development may use the clearly labeled preview.
- [ ] The engine returns CLINICIAN_REVIEW for mapped scan options while the region rules remain pending. No client result is trusted; the server computes the result.
- [ ] The assessment collects the fields in the current product request. Confirm whether the clinical intake should also capture additional fields such as associated symptoms, radiation, course over time and current medicines before clinical sign-off.
- [ ] Confirm the local emergency number and escalation wording for every country where the assessment will be available. Current copy uses 999 / 112 as requested.

## Privacy, storage and deployment

- [ ] Set ASSESSMENT_ENCRYPTION_KEY to a managed, base64-encoded random 32-byte key in production. Document key custody, backup and rotation before storing assessment records.
- [ ] Configure PostgreSQL and apply the generated initial schema migration. The repository previously had no migration history; confirm whether an existing database must be baselined before deployment.
- [ ] Define retention, deletion, export, backup and authorized clinical access for encrypted assessment records. The current service persists the assessment and result but does not provide a clinician retrieval/decryption interface.
- [ ] Confirm the data controller, privacy notice, legal basis, consent text, processors and required audit history with Kenyan counsel before enabling public collection.
- [ ] Replace the in-memory assessment and waitlist repositories with configured production PostgreSQL storage; local memory is not durable across restarts or instances.
- [ ] Replace the in-memory rate limiter with a shared production limiter before deploying multiple instances.
- [ ] Configure production TLS, trusted proxy headers and reliable client IP forwarding for rate limiting.
- [ ] Configure and verify the Resend sender identity if confirmation emails are enabled.

## Patient journey and commercial configuration

- [ ] Confirm consultation prices, quick-review response time, platform fee and clinician share before configuring products. Product prices other than TRIAGE_FREE seed as null.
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
- [ ] Replace the visible hero marker {{PLACEHOLDER: clinical review confirmation}} only after the stated licensed professional review process has been verified; otherwise remove the marker and make no review claim.
- [ ] Replace the visible footer marker {{PLACEHOLDER: Data-protection statement pending counsel review}} only after Kenyan counsel verifies the wording and data practices.
- [ ] Replace {{LEGAL}} in the Privacy Policy and Terms pages with reviewed, accurate text. The current pages are not legal policies.
- [ ] Confirm the supplied Scanfiti contact number is the public contact intended for launch.
- [ ] Confirm the consultation prices and replace {{PRICE_TBD}} in the pricing configuration only after approval. Until then, the page renders “Price to be confirmed.”
- [ ] Confirm whether Nairobi is the initial service area and publish current availability. The page currently describes availability as unconfirmed.
- [ ] Confirm operational availability of report explainer, image review, price comparison and reminders. These are marked planned or coming soon.
- [ ] Confirm applicable privacy notices, data retention, processors, access controls and contact details before collecting waitlist information publicly.
- [ ] Replace the example site URL in metadata, JSON-LD, sitemap and social previews.

## Explicit visible placeholders

- {{PLACEHOLDER: clinical review confirmation}} — hero copy, pending verification of the professional review process.
- {{PLACEHOLDER: Data-protection statement pending counsel review}} — footer, pending counsel review.
- {{LEGAL}} — Privacy Policy and Terms stubs.
- https://scanfiti.example — example canonical URL used until the real domain is confirmed.
- {{PRICE_TBD}} — consultation starting price, pending confirmed product pricing.
- Partner scan estimate range — not configured; the page says the center’s price will be shown before booking and does not display a numeric estimate.

No testimonials, customer counts, institutional marks, awards, certifications, prices or medical statistics are presented.
