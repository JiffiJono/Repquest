# Assumptions & Default Decisions

This document records all assumptions made and default values chosen during development. Reference the original spec for requirements.

## Product Decisions

### User Flow

| Decision | Choice | Rationale |
|----------|--------|-----------|
| Default rep range | 8-12 | Standard hypertrophy range per spec |
| Default sets | 3 | Common training protocol |
| Weight increment | 5 lbs (2.5 for small exercises) | Standard gym plate increments |
| Free tier limit | 3 workouts/week | Provides value while incentivizing upgrade |
| Streak definition | Workout within 24 hours of previous | Balance between strict and lenient |

### XP System

| Component | Value | Rationale |
|-----------|-------|-----------|
| XP per set | 10 | Base unit for progression |
| PR bonus | 50 XP | Significant but not dominant |
| Streak bonus (7 days) | 25% | Encourages consistency |
| Streak bonus (30 days) | 100% | Rewards dedication |
| Level formula | `100 * level * 1.5` XP | Increasing difficulty curve |

### Progression Logic

```
Double Progression:
1. Start at min reps (8) for target sets (3)
2. Each successful workout, increase by 1 rep
3. When hitting max reps (12) for all sets
4. Increase weight by increment, reset to min reps
```

**Assumption**: "Successful workout" means completing target sets at target reps. Partial success maintains current level.

## Technical Defaults

### Database

| Setting | Value | Rationale |
|---------|-------|-----------|
| UUID for IDs | Yes | Security, no enumeration |
| Soft delete | No | GDPR compliance easier with hard delete |
| Timestamps | UTC | Consistency across timezones |
| Weight precision | Decimal(7,2) | Max 99999.99 lbs, 0.01 precision |

### API

| Setting | Value | Rationale |
|---------|-------|-----------|
| Rate limit | 60/min/IP | Prevent abuse |
| Page size | 20 | Balance between UX and performance |
| Max workouts per request | 100 | Prevent memory issues |
| Response format | JSON | Standard |

### Authentication

| Setting | Value | Rationale |
|---------|-------|-----------|
| Session duration | 7 days | Balance security/UX |
| Password minimum | 6 chars | Supabase default |
| Email verification | Optional | Faster onboarding |

### Background Jobs

| Setting | Value | Rationale |
|---------|-------|-----------|
| Max retries | 3 | Standard practice |
| Retry delays | 1s, 5s, 30s | Exponential backoff |
| Job timeout | 30s | Prevent hanging |
| Batch size | 100 | Memory management |

## UI/UX Defaults

### Mobile

| Decision | Choice | Rationale |
|----------|--------|-----------|
| Mobile-first | Yes | Per spec requirement |
| Bottom navigation | Yes | Thumb-friendly |
| Large touch targets | 44px min | Accessibility |

### Theme

| Setting | Value | Rationale |
|---------|-------|-----------|
| Default theme | System | User preference |
| Primary color | Orange (#F97316) | Energy, fitness association |
| Error color | Red | Convention |
| Success color | Green | Convention |

### Forms

| Setting | Value | Rationale |
|---------|-------|-----------|
| Auto-save | No | Explicit save prevents mistakes |
| Inline validation | Yes | Immediate feedback |
| Required indicators | Asterisk (*) | Convention |

## Infrastructure Defaults

### Vercel

| Setting | Value | Rationale |
|---------|-------|-----------|
| Region | Auto | Closest to users |
| Function timeout | 10s | Default, sufficient |
| Build command | `npm run build` | Standard |

### Supabase

| Setting | Value | Rationale |
|---------|-------|-----------|
| Region | Same as Vercel | Latency |
| RLS | Enabled | Security |
| Realtime | Disabled | Not needed |

### Stripe

| Setting | Value | Rationale |
|---------|-------|-----------|
| Mode | Test (dev) | Safety |
| Currency | USD | Primary market |
| Trial period | 7 days | Standard SaaS |

## Not Implemented (Future Work)

The following were mentioned but deferred:

1. **Social features**: Leaderboards, friends (spec mentioned, not MVP)
2. **Workout templates**: Pre-built workout routines
3. **Rest timers**: Built-in rest period tracking
4. **Body measurements**: Weight, photos tracking
5. **Exercise videos**: Form guides
6. **Apple Watch / Wear OS**: Native apps
7. **Offline mode**: Full offline-first support
8. **Multi-language**: i18n support

## Deviation Log

Any deviations from spec are recorded here:

| Spec Requirement | Implementation | Reason |
|------------------|----------------|--------|
| - | - | None recorded |

## Open Questions

Questions that arose during development:

1. **Timezone handling**: Currently using UTC everywhere. Should user see local time for streak calculations?
   - **Decision**: Use UTC for storage, convert to local for display

2. **Failed set recording**: If user fails to hit target reps, should we suggest deload?
   - **Decision**: Deferred to future iteration

3. **Exercise variations**: How to handle barbell vs dumbbell bench?
   - **Decision**: Separate exercises with shared muscle group

4. **Weight units**: Support both lbs and kg?
   - **Decision**: Default lbs, kg conversion in future

---

*Last updated: Initial build*
*Maintainer: Development team*
