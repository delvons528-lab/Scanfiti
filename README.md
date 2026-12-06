# Scanfiti landing page

An English-language, mobile-first landing page for Scanfiti. The page provides general educational information about imaging options and asks visitors to discuss scan decisions with a qualified clinician. It is not a diagnostic service.

## Requirements

- Node.js 24 LTS
- pnpm 12
- PostgreSQL 14+ only if persistent waitlist storage is needed

## Run locally

```sh
corepack pnpm install
corepack pnpm dev
```

The site runs at `http://localhost:3000`. The waitlist uses an in-memory adapter when `DATABASE_URL` is empty, so local submissions are lost when the server restarts. Copy `.env.example` to `.env` and set `DATABASE_URL` to use PostgreSQL. Generate the Prisma client with `corepack pnpm db:generate`, then apply the schema with `corepack pnpm db:migrate`.

To send confirmation email, set `RESEND_API_KEY` and `RESEND_FROM`. Without them, the local email adapter logs a generic acceptance message without contact details. Production deployments need persistent storage configured; the API returns a service error if no database is configured in production.

## Checks

```sh
corepack pnpm typecheck
corepack pnpm lint
corepack pnpm test
corepack pnpm build
```

The Playwright smoke test also needs its browser installed:

```sh
corepack pnpm exec playwright install chromium
corepack pnpm test:e2e
```

## Configuration

- `NEXT_PUBLIC_SITE_URL`: canonical public URL; the example domain must be replaced before launch.
- `DATABASE_URL`: optional in local development, required in production.
- `RESEND_API_KEY`, `RESEND_FROM`: optional email delivery configuration.
- `NEXT_PUBLIC_PLAUSIBLE_DOMAIN`: reserved for privacy-friendly analytics; tracking is currently off and no tracker is loaded.

## Project notes

See [docs/LANDING_TODO.md](docs/LANDING_TODO.md) for launch blockers and unverified wording, and [docs/DECISIONS.md](docs/DECISIONS.md) for implementation choices.
