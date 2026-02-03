# RepQuest - Claude Project Memory

## What This Is
RepQuest is a gamified strength-training tracker using double progression. Users log workouts and get clear guidance on when to add reps vs weight.

## Quick Start
```bash
npm run dev          # Start everything locally
npm run provision    # Set up DB, storage, webhooks
npm run verify       # Run all checks
```

## Key Files
- `src/app/` - Next.js pages and API routes
- `src/lib/db/` - Drizzle schema and queries
- `src/lib/services/` - Business logic
- `src/inngest/` - Background job functions

## Rules
Detailed rules live in `.claude/rules/`:
- `project-overview.md` - Architecture
- `code-style.md` - TypeScript conventions
- `testing.md` - Test expectations
- `security.md` - Data handling
- `beads.md` - Issue workflow
- `stack.md` - Allowed technologies
- `autonomy.md` - Automation requirements

## Subagents
Role-specific guidance in `.claude/agents/`.

## Work Tracking
Multi-step work is tracked in Beads. See `BEADS.md`.
