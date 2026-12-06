# Landing page review and launch checklist

## Must resolve before public launch

- [ ] Replace `https://scanfiti.example` with the confirmed canonical origin in deployment configuration.
- [ ] Replace the visible hero marker `{{PLACEHOLDER: clinical review confirmation}}` only after the stated licensed professional review process has been verified; otherwise remove the marker and make no review claim.
- [ ] Replace the visible footer marker `{{PLACEHOLDER: Data-protection statement pending counsel review}}` only after Kenyan counsel verifies the wording and data practices.
- [ ] Replace `{{LEGAL}}` in the Privacy Policy and Terms pages with reviewed, accurate text. The current pages are not legal policies.
- [ ] Replace `{{LEGAL}}` on the Contact page with confirmed contact details and a monitored contact route.
- [ ] Confirm which M-Pesa and card payment options will actually be supported. They are currently labeled planned and no prices are shown.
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
- `{{LEGAL}}` — Privacy Policy, Terms and Contact stubs.
- `https://scanfiti.example` — example canonical URL used until the real domain is confirmed.

No testimonials, customer counts, institutional marks, awards, certifications, prices or medical statistics are presented.
