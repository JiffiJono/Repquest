# Security Rules

## PII Handling
- Store only: email, workout data
- No biometrics or medical data
- No government IDs
- Delete all data on account deletion

## Signed URLs
- All file downloads use signed URLs
- URLs expire after 1 hour
- Generate on-demand, not stored

## Secrets
- Never commit secrets
- Use `.env.local` for local dev
- Document all required env vars in `.env.example`
- Validate env vars exist at startup

## Auth
- Server-side session validation for all protected routes
- No client-only auth checks for sensitive operations
- Use Supabase Auth middleware

## Webhooks
- Verify Stripe signatures
- Verify Inngest signatures
- Use idempotency keys

## Rate Limiting
- In-memory Map with TTL for MVP
- Document limitation: single process only
- Apply to: auth, checkout, expensive endpoints

## Data Retention
- Keep data while account active
- Honor delete requests within 7 days
- Log access to sensitive data

## Least Privilege
- API keys scoped to minimum needed
- Service role key only for server-side admin
- Anon key for client-side auth flows
