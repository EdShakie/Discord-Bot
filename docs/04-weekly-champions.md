# Deep dive 4: Weekly deployment honors

## Context

The community runs a **weekly deployment honors** showcase — a pinned embed listing top host and top participant for the current week, plus archived winners from past weeks.

Scoring isn't static: the first operational week bootstraps from hot drop completion stats; after the first Sunday 23:59 snapshot (GMT+1), scoring switches to **officer-reviewed register approvals**.

## Two scoring modes

```mermaid
flowchart LR
    subgraph Bootstrap
        HD[hot_drop_stat table]
    end
    subgraph Ongoing
        RPE[register_point_event table]
    end
    FLAG{champions_register_stats_active?}
    FLAG -->|no| HD
    FLAG -->|yes| RPE
    HD --> SHOW[Champions showcase embed]
    RPE --> SHOW
```

`RegisterPointEvent` rows are written when an officer confirms or denies a register — hosts and squad members receive credit according to business rules (denied registers still credit participants).

## Weekly snapshot cycle

On Sunday 23:59 GMT+1 (`maybeRunWeeklyChampionCycle`):
1. Query top host and participant for the ending week (using active scoring mode)
2. Upsert into `weekly_champion` (keeps last 6 weeks)
3. Activate register-based scoring if still in bootstrap
4. Purge old hot drop stats
5. Refresh the showcase embed in place

A week-key guard prevents double snapshots if the cron fires twice in the same minute.

## Showcase channel

`ChampionsStatusMsg` stores the channel/message IDs of the showcase embed — same pattern as the hot drop queue panel. Updates edit in place rather than spamming new messages.

The hot drop queue panel footer also shows current-week leader stats for alignment with the showcase.

## Key excerpt

See [`snippets/champions-snapshot.ts`](../snippets/champions-snapshot.ts).

## Takeaway

Leaderboards that **change rules mid-life** need an explicit mode flag and a one-time transition event (here: first Sunday snapshot). Store archives in dedicated rows rather than recomputing history from raw events.
