# Landing page review and launch checklist

## Must resolve before public launch

- [ ] Replace `https://scanfiti.example` with the confirmed canonical origin in deployment configuration.
- [ ] Replace the visible hero marker `{{PLACEHOLDER: clinical review confirmation}}` only after the stated licensed professional review process has been verified; otherwise remove the marker and make no review claim.
- [ ] Replace the visible footer marker `{{PLACEHOLDER: Data-protection statement pending counsel review}}` only after Kenyan counsel verifies the wording and data practices.
- [ ] Replace `{{LEGAL}}` in the Privacy Policy and Terms pages with reviewed, accurate text. The current pages are not legal policies.
- [ ] Confirm the supplied Scanfiti contact number is the public contact intended for launch.
- [ ] Confirm the consultation prices and replace `{{PRICE_TBD}}` in the pricing configuration only after approval. Until then, the page renders “Price to be confirmed.”
- [ ] Confirm partner scan price ranges and whether Scanfiti collects any scan payments. The page currently says patients pay the center directly and see its price before booking.
- [ ] Confirm which M-Pesa and card payment options will actually be supported. They are currently labeled planned.
- [ ] Confirm whether Nairobi is the initial service area and publish current availability. The page currently describes availability as unconfirmed.
- [ ] Confirm operational availability of consultation booking, partner directory, report explainer, image review, price comparison and reminders. These are marked planned or coming soon.
- [ ] Review all imaging and safety copy with qualified Kenyan radiology professionals before presenting the future triage service as available.
- [ ] Confirm applicable privacy notices, data retention, processors, access controls and contact details before collecting waitlist information publicly.
- [ ] Configure production PostgreSQL and migrate the waitlist table. The local memory store does not persist across restarts or instances.
- [ ] Replace the in-memory rate limiter with a shared production limiter before deploying multiple instances.
- [ ] Configure and verify the Resend sender identity if confirmation emails are enabled.
- [ ] Install production TLS, configure trusted proxy headers, and confirm the proxy provides a reliable client IP to the rate limiter.
- [ ] Replace the example site URL in metadata, JSON-LD, sitemap and social previews.

## Explicit visible placeholders

- `{{PLACEHOLDER: clinical review confirmation}}` — hero copy, pending verification of the professional review process.
- `{{PLACEHOLDER: Data-protection statement pending counsel review}}` — footer, pending counsel review.
- `{{LEGAL}}` — Privacy Policy and Terms stubs.
- `https://scanfiti.example` — example canonical URL used until the real domain is confirmed.

No testimonials, customer counts, institutional marks, awards, certifications, prices or medical statistics are presented.

## Pricing placeholders added in Phase 1

- `{{PRICE_TBD}}` — consultation starting price, pending confirmed product pricing. The visible page currently says “Price to be confirmed.”
- Partner scan estimate range — not yet configured; the page states that the center’s price will be shown before booking and does not display a numeric estimate.
