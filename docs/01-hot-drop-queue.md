# Deep dive 1: Hot drop queue & embed throttling

## Context

The hot drop system is the bot's real-time matchmaking layer. Players join a persistent queue panel in Discord; on a configurable interval, the bot groups hosts with players, posts departure notices, creates voice channels, sends DMs, and clears the queue.

During **strike mode** — coordinated large-scale operations — dozens of users may join within seconds. Updating the queue embed on every join would flood the Discord API and make interactions feel laggy.

## Design

### Singleton queue with chained timers

`HotDropQueue` is initialized once at startup. It stores the next game time, schedules a `setTimeout` for squad formation, and exposes methods for join/leave/host toggling and strike mode.

On each cycle:
1. Read queue rows from MySQL
2. Group hosts with players (`groupPlayers`)
3. For each group: post departure, create VC, DM participants, record stats
4. Schedule the next interval

### Embed update throttling

The queue panel is a single edited message. Updates happen when:
- Someone joins or leaves
- Strike mode toggles
- A new countdown is set

**Normal mode:** update synchronously — users see immediate feedback.

**Strike mode:** if the last panel edit was less than 3 seconds ago, defer the update with `setTimeout` and coalesce rapid changes into one edit.

This is a deliberate UX/performance tradeoff: strike signups are bursty; slight delay is acceptable; rate limits are not.

## Key excerpt

See [`snippets/hot-drop-singleton.ts`](../snippets/hot-drop-singleton.ts) and [`snippets/embed-throttling.ts`](../snippets/embed-throttling.ts).

## Player grouping

`groupPlayers` assigns players to hosts:
- **Normal mode:** FIFO — players fill squads in join order up to `max_players - 1`
- **Strike mode:** random assignment per slot — spreads players across many simultaneous squads

See [`snippets/group-players.ts`](../snippets/group-players.ts).

## Failure handling

- If the queue panel message was deleted, errors go to a staff log channel instead of crashing startup (panel can be recreated via slash command)
- Per-group errors in `_startHotDropGame` are caught and logged; other groups still launch
- After matchmaking, strike mode auto-disables and the next interval is scheduled even if a step fails

## Takeaway

Real-time Discord bots need to treat **message edits as a scarce resource**. The throttle pattern here — sync when interactive, deferred when bursty — is reusable anywhere a single embed reflects fast-changing shared state.
