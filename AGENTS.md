# AGENTS.md - How to Work in This Repo

## Local Development

### Prerequisites
- Node.js 18+
- npm 9+
- Docker (for Supabase local)
- Stripe CLI (for webhook forwarding)

### First Time Setup
```bash
# Clone and install
npm install

# Copy env template
cp .env.example .env.local

# Start Supabase local
npx supabase start

# Run migrations
npm run db:migrate

# Provision services
npm run provision

# Start dev
npm run dev
```

### Daily Development
```bash
npm run dev    # Starts Next.js + Inngest dev server
```

## Commands

| Command | Description |
|---------|-------------|
| `npm run dev` | Start everything for local dev |
| `npm run build` | Production build |
| `npm run provision` | Set up DB, storage, webhooks |
| `npm run verify` | Run all checks |
| `npm run test` | Unit tests |
| `npm run test:e2e` | E2E smoke test |
| `npm run db:migrate` | Apply migrations |
| `npm run db:generate` | Generate migration from schema |
| `npm run lint` | Run ESLint |
| `npm run typecheck` | TypeScript check |

## Testing

### Unit Tests
```bash
npm run test           # All tests
npm run test:watch     # Watch mode
```

Tests live next to the code they test:
- `src/lib/services/progression.test.ts`
- `src/lib/services/stripe.test.ts`

### E2E Smoke Test
```bash
npm run test:e2e
```

Verifies: signup → checkout → job → download

## Background Jobs (Inngest)

### Local Development
Inngest dev server runs as part of `npm run dev`.

Dashboard: http://localhost:8288

### Triggering Jobs
Jobs are triggered via the Inngest client:
```typescript
import { inngest } from '@/inngest/client'
await inngest.send({ name: 'job/created', data: { jobId } })
```

### Viewing Job Status
1. Check Inngest dashboard locally
2. Or query the jobs table in DB

### Retrying Failed Jobs
Via Inngest dashboard or trigger a new event with same idempotency key.

## Environment Variables

See `.env.example` for full list. Key ones:

| Variable | Description |
|----------|-------------|
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase anon key |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase service key (server only) |
| `STRIPE_SECRET_KEY` | Stripe secret key |
| `STRIPE_WEBHOOK_SECRET` | Stripe webhook signing secret |
| `RESEND_API_KEY` | Resend API key |
| `INNGEST_SIGNING_KEY` | Inngest signing key |

## Key Code Locations

| Location | Description |
|----------|-------------|
| `src/app/(marketing)/` | Public pages (landing) |
| `src/app/(auth)/` | Auth pages |
| `src/app/(app)/` | Protected app pages |
| `src/app/api/` | API routes |
| `src/lib/db/schema.ts` | Database schema |
| `src/lib/db/queries/` | Database queries |
| `src/lib/services/` | Business logic |
| `src/inngest/` | Background job functions |
| `scripts/` | Provision and verify scripts |

## Provisioning

```bash
npm run provision
```

This script:
1. Applies database migrations
2. Creates storage buckets
3. Verifies Stripe webhook setup
4. Checks required env vars

Safe to run multiple times (idempotent).

## Verification

```bash
npm run verify
```

This script:
1. Runs TypeScript check
2. Runs ESLint
3. Runs unit tests
4. Runs E2E smoke test
5. Validates env vars
6. Checks service connections

Run this before deploying or after major changes.
