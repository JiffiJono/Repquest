# Autonomy Rules

## Automation-First
Everything must be automatable:
- No manual dashboard clicks required
- All setup via code, CLI, or migrations
- Idempotent scripts that are safe to re-run

## Required Scripts
```bash
npm run provision    # Set up everything
npm run verify       # Check everything works
npm run dev          # Start local development
```

## Provision Script Must
- Apply DB migrations
- Create storage buckets
- Configure auth settings (via API where possible)
- Set up Stripe webhooks
- Be idempotent (safe to run multiple times)

## Verify Script Must
- Run typecheck
- Run lint
- Run unit tests
- Run e2e smoke test
- Check env vars exist
- Check Supabase connection
- Check Stripe webhook endpoint
- Check Resend (stub)
- Check Slack alerts (stub)

## Unavoidable Manual Steps
If something cannot be automated:
1. Record in ASSUMPTIONS.md
2. Document exact steps in RUNBOOK.md
3. Prefer CLI over dashboard
4. Make steps minimal and precise

## Continuous Checks
- Run tests after each change
- Fix failures before moving on
- No approval needed for internal fixes
