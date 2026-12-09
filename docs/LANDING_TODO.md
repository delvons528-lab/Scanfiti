# Landing page review and launch checklist

## Must resolve before public launch

- [ ] Replace `https://scanfiti.example` with the confirmed canonical origin in deployment configuration.
- [x] Remove the unverified hero review marker and make no clinical review claim.
- [ ] Confirm final data-protection wording and practices with Kenyan counsel before public launch. The unverified footer marker has been removed.
- [ ] Have Kenyan counsel review and finalize the Privacy Policy and Terms drafts after the data controller, service providers, retention, request process and service scope are confirmed.
- [ ] Confirm the supplied Scanfiti contact number is the public contact intended for launch.
- [x] Configure the confirmed consultation price: KES 500 for 30 minutes.
- [ ] Confirm partner scan price ranges and whether Scanfiti collects any scan payments. The page currently says patients pay the center directly and see its price before booking.
- [ ] Confirm which M-Pesa and card payment options will actually be supported. They are currently labeled planned.
- [x] Confirm Scanfiti is available in Nairobi and all other counties across Kenya.
- [ ] Confirm public launch timing for the online assessment and services still marked planned or coming soon.
- [ ] Confirm operational availability of consultation booking, partner directory, report explainer, image review, price comparison and reminders. These are marked planned or coming soon.
- [ ] Review all imaging and safety copy with qualified Kenyan radiology professionals before presenting the future triage service as available.
- [ ] Confirm applicable privacy notices, data retention, processors, access controls and contact details before collecting waitlist information publicly.
- [ ] Configure production PostgreSQL and migrate the waitlist table. The local memory store does not persist across restarts or instances.
- [ ] Replace the in-memory rate limiter with a shared production limiter before deploying multiple instances.
- [ ] Configure and verify the Resend sender identity if confirmation emails are enabled.
- [ ] Install production TLS, configure trusted proxy headers, and confirm the proxy provides a reliable client IP to the rate limiter.
- [ ] Replace the example site URL in metadata, JSON-LD, sitemap and social previews.

## Remaining visible launch details

- `https://scanfiti.example` is still the example canonical origin until the real domain is confirmed.
- Partner scan price estimates are not configured; the page says the center's price will be shown before booking.
- The Privacy Policy and Terms pages contain factual drafts based on the current waitlist and site behavior. They are not final policies and still need legal and operational review.
- No testimonials, customer counts, institutional marks, awards, certifications or medical statistics are presented.

## Remaining pricing details

- Partner scan estimate range — not yet configured; the page states that the center’s price will be shown before booking and does not display a numeric estimate.
