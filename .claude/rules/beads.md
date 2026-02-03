# Beads Workflow

## Quick Reference
```bash
bd init              # Initialize beads in repo
bd ready             # List ready issues
bd show <id>         # Show issue details
bd update status <id> in_progress
bd update status <id> done
bd close <id> "reason"
bd sync              # Sync with remote
```

## Issue States
- `ready` - Can be worked on
- `in_progress` - Currently being implemented
- `done` - Completed
- `blocked` - Waiting on something

## Creating Issues
Break work into small, atomic issues:
- One concern per issue
- Clear acceptance criteria
- Link related issues

## Working
1. Pick an issue: `bd ready`
2. Start: `bd update status <id> in_progress`
3. Implement
4. Test
5. Complete: `bd close <id> "implemented and tested"`

## In This Repo
Issues map to functional requirements in the build spec.
See `BEADS.md` for current issue list.
