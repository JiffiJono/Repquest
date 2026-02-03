# Stack

## Required Technologies
- **Runtime**: Next.js 14 (TypeScript)
- **Validation**: Zod
- **Auth**: Supabase Auth
- **Database**: Supabase Postgres
- **ORM**: Drizzle with Drizzle Kit
- **Storage**: Supabase Storage
- **Jobs**: Inngest
- **Email**: Resend
- **Payments**: Stripe
- **Observability**: Sentry, PostHog, Slack webhooks

## Do Not Add
- No extra databases
- No Redis (use in-memory for MVP)
- No additional auth providers
- No external job queues
- No self-hosted services
- No AI providers unless spec requires

## Design Principles
- Connection strings should be easy to swap
- Signed URLs for all file access
- Webhooks for external integrations
- Background jobs for async work
- Idempotency for all critical operations

## Upgrades Path
Document these for future:
- Rate limiting → Redis
- In-memory cache → Redis
- Single region → Multi-region
