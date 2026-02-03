# Testing

## Unit Tests
Required for:
- Stripe webhook verification and idempotency
- Job creation and status transitions
- Signed URL generation
- Progression logic (reps vs weight)
- Streak calculations

Use Vitest. Keep tests co-located as `*.test.ts`.

## E2E Tests
Smoke test script must verify:
1. Signup flow
2. Checkout completion
3. Job creation
4. Job completion
5. Download works

Use Playwright or simple fetch-based script.

## Running Tests
```bash
npm run test          # Unit tests
npm run test:e2e      # E2E smoke test
npm run verify        # All checks including tests
```

## Test Data
- Use test fixtures
- Clean up after tests
- Never use production credentials
