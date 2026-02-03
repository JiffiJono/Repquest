# BEADS.md - Issue Tracking Quickstart

## Setup
```bash
bd init    # Initialize beads (if bd CLI available)
```

## Daily Workflow
```bash
bd ready              # See what's available
bd show <id>          # View issue details
bd update status <id> in_progress
# ... do the work ...
bd close <id> "completed implementation"
```

## Current Issues

### Core Features
- [x] BEAD-001: Landing page
- [x] BEAD-002: Auth (signup/signin)
- [x] BEAD-003: Database schema
- [x] BEAD-004: Workout logging
- [x] BEAD-005: Progression logic
- [x] BEAD-006: Streaks and XP
- [x] BEAD-007: Stripe payments
- [x] BEAD-008: Email delivery
- [x] BEAD-009: Inngest jobs
- [x] BEAD-010: Admin views

### Infrastructure
- [x] BEAD-011: Provision script
- [x] BEAD-012: Verify script
- [x] BEAD-013: Unit tests
- [x] BEAD-014: E2E smoke test
- [x] BEAD-015: Observability

### Documentation
- [x] BEAD-016: README
- [x] BEAD-017: RUNBOOK
- [x] BEAD-018: SECURITY
- [x] BEAD-019: ASSUMPTIONS
