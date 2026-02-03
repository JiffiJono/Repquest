# Project Overview

## Architecture
- **Frontend**: Next.js 14 App Router with TypeScript
- **Backend**: Next.js API routes
- **Database**: Supabase Postgres via Drizzle ORM
- **Auth**: Supabase Auth (email/password)
- **Storage**: Supabase Storage with signed URLs
- **Jobs**: Inngest for background processing
- **Payments**: Stripe Checkout + webhooks
- **Email**: Resend

## Boundaries
- No AI features required for MVP
- No social features
- No wearable integrations
- No meal tracking
- English-only (AU market)

## Data Model
- Users → Workouts → WorkoutSets
- Users → Subscriptions
- Users → ProgressLogs (XP, streaks, levels)
- Jobs table for async processing

## Request Flow
1. User action → API route
2. Validation (Zod)
3. Auth check (Supabase session)
4. Business logic (services)
5. DB operations (Drizzle)
6. If async needed → Inngest job
7. Response to client

## Background Jobs
All long-running work goes through Inngest:
- Email sending
- Streak calculations
- Analytics aggregation
