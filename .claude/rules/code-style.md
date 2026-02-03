# Code Style

## TypeScript
- Strict mode enabled
- No `any` types
- Prefer `interface` over `type` for objects
- Use Zod for runtime validation

## Folder Structure
```
src/
  app/                 # Next.js App Router
    (auth)/            # Auth pages (sign-in, sign-up)
    (app)/             # Protected app pages
    api/               # API routes
  components/          # React components
    ui/                # Reusable UI primitives
  lib/
    db/                # Drizzle schema, client, queries
    services/          # Business logic
    utils/             # Helpers
    validations/       # Zod schemas
  inngest/             # Background job functions
```

## Naming
- Files: `kebab-case.ts`
- Components: `PascalCase.tsx`
- Functions: `camelCase`
- Constants: `UPPER_SNAKE_CASE`
- DB tables: `snake_case`
- Env vars: `UPPER_SNAKE_CASE`

## Imports
- Absolute imports via `@/` alias
- Group: external → internal → relative

## Error Handling
- Use `Result<T, E>` pattern for services
- API routes return consistent error shapes
- User-friendly error messages in UI

## Components
- Server Components by default
- `'use client'` only when needed
- Props interfaces defined above component
