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

## Waitlist consent

The API stores the consent copy version and server timestamp. The form collects contact details only and does not request symptoms or medical history.
