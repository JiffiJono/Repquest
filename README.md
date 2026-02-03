# RepQuest 🏋️

A gamified strength-training tracker that takes the guesswork out of progressive overload. Built for recreational gym-goers who want clear, workout-by-workout guidance on when to add reps or weight.

## Features

- **Double Progression Logic**: Automatically calculates when to increase reps vs. weight
- **XP & Leveling System**: Earn experience points for every workout
- **Streak Tracking**: Build consistency with daily streak rewards
- **Progress Analytics**: Track your gains over time
- **Pro Subscription**: Unlimited workouts and advanced features

## Tech Stack

- **Frontend**: Next.js 14 (App Router), React 18, TypeScript, Tailwind CSS
- **Backend**: Next.js API Routes, Drizzle ORM
- **Database**: PostgreSQL (via Supabase)
- **Auth**: Supabase Auth
- **Payments**: Stripe Checkout + Webhooks
- **Background Jobs**: Inngest
- **Email**: Resend
- **Observability**: Sentry, PostHog (optional)

## Quick Start

### Prerequisites

- Node.js 18+
- npm or yarn
- Supabase account (free tier works)
- Stripe account (test mode for development)

### One-Command Setup

```bash
# Clone and setup
git clone <repo-url>
cd repquest
npm run setup
```

This runs the provisioning script which:
1. Installs dependencies
2. Creates `.env.local` from template
3. Validates environment variables
4. Runs database migrations

### Manual Setup

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Configure environment**
   ```bash
   cp .env.example .env.local
   # Edit .env.local with your values
   ```

3. **Set up Supabase**
   - Create a new project at [supabase.com](https://supabase.com)
   - Copy the project URL and keys to `.env.local`
   - Run migrations: `npm run db:push`

4. **Start development**
   ```bash
   npm run dev
   ```

5. **Start Inngest (background jobs)**
   ```bash
   npx inngest-cli@latest dev
   ```

Open [http://localhost:3000](http://localhost:3000) to see the app.

## Environment Variables

```bash
# Required
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
DATABASE_URL=postgresql://...

# Stripe (for payments)
STRIPE_SECRET_KEY=sk_test_...
STRIPE_WEBHOOK_SECRET=whsec_...
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_...

# Email (optional)
RESEND_API_KEY=re_...
EMAIL_FROM=noreply@yourdomain.com

# Background Jobs
INNGEST_SIGNING_KEY=...
INNGEST_EVENT_KEY=...

# Observability (optional)
SENTRY_DSN=https://...
POSTHOG_KEY=phc_...
SLACK_WEBHOOK_URL=https://hooks.slack.com/...
```

## Project Structure

```
repquest/
├── src/
│   ├── app/                    # Next.js App Router
│   │   ├── (app)/             # Protected app routes
│   │   ├── (auth)/            # Auth pages
│   │   ├── admin/             # Admin dashboard
│   │   └── api/               # API routes
│   ├── components/            # React components
│   │   └── ui/               # UI primitives
│   ├── lib/
│   │   ├── db/               # Drizzle schema & queries
│   │   ├── services/         # Business logic
│   │   ├── supabase/         # Supabase client
│   │   └── validations/      # Zod schemas
│   └── inngest/              # Background job definitions
├── drizzle/                   # Database migrations
├── scripts/                   # Setup & verification scripts
└── public/                    # Static assets
```

## Available Scripts

```bash
# Development
npm run dev          # Start dev server
npm run build        # Build for production
npm run start        # Start production server

# Database
npm run db:push      # Push schema to database
npm run db:generate  # Generate Drizzle client
npm run db:studio    # Open Drizzle Studio

# Testing
npm run test         # Run unit tests
npm run test:e2e     # Run E2E smoke tests
npm run lint         # Run ESLint

# Setup
npm run provision    # Full environment setup
npm run verify       # Verify all services
```

## API Routes

| Method | Path | Description |
|--------|------|-------------|
| GET/POST | `/api/workouts` | List/create workouts |
| GET/PATCH/DELETE | `/api/workouts/[id]` | Workout CRUD |
| POST | `/api/workouts/[id]/complete` | Complete a workout |
| GET/POST | `/api/workouts/sets` | List/create sets |
| DELETE/PATCH | `/api/workouts/sets/[id]` | Set CRUD |
| GET/POST | `/api/exercises` | List/create exercises |
| GET/PATCH | `/api/user` | User profile |
| GET | `/api/progress` | Exercise progress |
| POST | `/api/stripe/checkout` | Create checkout session |
| POST | `/api/stripe/portal` | Create portal session |
| POST | `/api/webhooks/stripe` | Stripe webhook handler |
| POST | `/api/auth/signout` | Sign out |
| GET | `/api/auth/callback` | OAuth callback |
| GET/POST/PUT | `/api/inngest` | Inngest webhook |

## Deployment

### Vercel (Recommended)

1. Push to GitHub
2. Import project in Vercel
3. Add environment variables
4. Deploy

### Docker

```bash
docker build -t repquest .
docker run -p 3000:3000 --env-file .env.local repquest
```

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Run tests: `npm run test`
5. Submit a pull request

## License

MIT License - see LICENSE file for details.
