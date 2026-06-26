# Deep dive 2: Deployment lifecycle & cron

## Context

Scheduled deployments are the bot's core feature: a host creates a session with title, difficulty, time window, and description. Members sign up via buttons. The bot sends departure notices, tracks state in MySQL, and cleans up old data.

`DeploymentManager` owns the full lifecycle and runs background jobs via `node-cron`.

## Lifecycle states

```mermaid
stateDiagram-v2
    [*] --> Active: create
    Active --> NoticeSent: start time approaching
    NoticeSent --> Started: deployment begins
    Started --> Departed: departure notice posted
    Departed --> DocumentOpOpen: Document Op button live
    DocumentOpOpen --> DocumentOpExpired: 24h window elapsed
    Active --> Deleted: host deletes
    Deleted --> [*]: hourly hard delete
```

## Cron architecture

Three schedules, each idempotent and safe to run on startup:

| Cron | Task |
|------|------|
| `* * * * *` | Notices, starts, stale cleanup, Document Op expiry, weekly champion check |
| `0 * * * *` | Remove soft-deleted deployments + orphaned signups/backups |
| `0 0 * * *` | Purge signups referencing missing deployments; clear input cache |

The minute job delegates to focused functions in `scheduler.ts` and cross-feature hooks (`expireExpiredDocumentOpButtons`, `maybeRunWeeklyChampionCycle`).

## Transactional creation

Deployment creation wraps database writes in a TypeORM transaction: insert deployment row, create Discord message, update row with message ID. If message creation fails, the transaction rolls back — no orphan DB rows.

## Singleton guard

`init()` throws if called twice; `get()` throws if not initialized. This prevents duplicate cron registrations if startup code is refactored incorrectly.

## Key excerpt

See [`snippets/deployment-cron.ts`](../snippets/deployment-cron.ts).

## Takeaway

When a bot owns time-based workflows, **centralize scheduling in one manager** and keep each tick's work small and idempotent. Cross-feature hooks (registers, champions) belong in the minute tick only if they're cheap and time-sensitive.
