# Helldivers 2 Deployment Bot — Architecture Case Study

**Portfolio showcase · source code not included · Edin Saric**

A production Discord bot built for a Helldivers 2 gaming community. This repository documents the system design, data flows, and selected implementation patterns — without publishing the full runnable codebase.

---

## Executive summary

| | |
|---|---|
| **Problem** | A large Discord community needed reliable tooling to schedule group missions, form ad-hoc squads in real time, document completed ops, and recognize active members — without constant manual moderator work. |
| **Solution** | A TypeScript Discord bot with feature-based architecture, MySQL persistence, cron-driven lifecycle automation, and rich interaction flows (buttons, modals, slash commands). |
| **Scale** | Production bot for a Helldivers 2 Discord community running **100+ deployments per week**, plus a persistent hot-drop queue, register review workflows, ticket systems, and dynamic voice channels. |
| **Role** | End-to-end design and implementation by Edin Saric: architecture, database schema, Discord UX, scheduling, and production operations. |

### Core capabilities

- **Scheduled deployments** — Create, edit, sign up, and run time-based gaming sessions with automated notices
- **Hot drop queue** — Real-time matchmaking; players join a queue and the bot forms squads on a timer
- **Strike mode** — Coordinated large-scale ops with adjusted grouping and embed update throttling
- **Deployment registers** — Post-mission documentation with officer confirm / flag / deny workflow
- **Register ↔ departure linking** — "Document Op" button on departure notices pre-fills register forms (24-hour window)
- **Weekly deployment honors** — Live leaderboard channel with weekly snapshots and archived winners
- **Ticket system** — Callsign requests and faction representative applications via private channels
- **Voice channel management** — Dynamic VC creation per hot drop with cleanup

---

## Tech stack

| Layer | Choices |
|-------|---------|
| Runtime | Node.js 23, TypeScript (ES modules) |
| Discord | discord.js v14 |
| Database | MySQL via TypeORM |
| Scheduling | node-cron + Luxon datetime |
| Patterns | Singleton managers, command-style interactions, feature modules |

---

## System architecture

```mermaid
flowchart TB
    subgraph Discord
        UI[Panels · Buttons · Modals · Slash commands]
        VC[Voice channels]
    end

    subgraph Bot["Node.js / TypeScript"]
        EVT[Event router]
        DM[DeploymentManager]
        HD[HotDropQueue]
        REG[Register flows]
        CH[Champions]
        TIX[Ticket system]
        VCM[VoiceChannelManager]
    end

    subgraph Data["MySQL"]
        DEP[(deployments · signups)]
        Q[(queue · hot_drop_runs)]
        R[(register_records · point_events)]
        W[(weekly_champion)]
    end

    UI --> EVT
    EVT --> DM & HD & REG & TIX
    DM --> DEP
    HD --> Q
    HD --> VCM --> VC
    REG --> R
    CH --> W & R & Q
    DM -->|minute cron| REG & CH
    HD -->|interval timer| Q
```

### Feature module layout

```
src/
├── features/
│   ├── deployments/     # Scheduled ops lifecycle + cron
│   ├── hot-drop/        # Queue, matchmaking, stats, notifications
│   ├── registers/       # Post-mission docs + departure linking
│   ├── champions/       # Weekly honors showcase + scoring
│   └── tickets/         # Callsign & faction rep workflows
├── interactions/        # Multi-step button/modal flows
├── commands/            # Slash commands
├── events/              # Discord gateway handlers
├── tables/              # TypeORM entities
└── migrations/          # Schema evolution
```

### Cron and timers

| Schedule | Responsibility |
|----------|----------------|
| Every minute | Deployment notices, starts, cleanup; Document Op expiry; weekly champion cycle check |
| Hourly | Hard-delete soft-deleted deployments and orphaned signups |
| Daily midnight | Purge invalid signups; clear stale input cache |
| Hot drop interval | `setTimeout` chain — form squads, post departures, reset queue |

---

## Data model (simplified)

```mermaid
erDiagram
    Deployment ||--o{ Signups : has
    Deployment ||--o| DeploymentRegisterRecord : "document op"
    HotDropRun ||--o| DeploymentRegisterRecord : "document op"
    DeploymentRegisterRecord ||--o| RegisterPointEvent : "officer review"
    HotDropStat }o--|| User : tracks
    WeeklyChampion }o--|| User : archives
```

Key entities: `Deployment`, `Signups`, `Queue`, `HotDropRun`, `HotDropStat`, `DeploymentRegisterRecord`, `RegisterPointEvent`, `WeeklyChampion`.

---

## Deep dives

Each document explains one non-trivial subsystem with context, design decisions, and a curated code excerpt.

| # | Topic | What it demonstrates |
|---|--------|----------------------|
| 1 | [Hot drop queue & embed throttling](docs/01-hot-drop-queue.md) | Singleton queue, timer-driven matchmaking, Discord API rate-limit awareness |
| 2 | [Deployment lifecycle & cron](docs/02-deployment-lifecycle.md) | Multi-schedule automation, transactional CRUD, graceful startup |
| 3 | [Register ↔ departure linking](docs/03-register-departure-linking.md) | Cross-feature workflows, time-bounded UI state, cron expiry |
| 4 | [Weekly champions](docs/04-weekly-champions.md) | Dual scoring modes, SQL aggregation, snapshot archival |
| 5 | [Member search for registers](docs/05-member-search.md) | Cache-first resolution, API fallback, role-based filtering |

Full excerpts live in [`snippets/`](snippets/).

---

## Selected code excerpts

| Snippet | File |
|---------|------|
| Hot drop singleton + timer | [`snippets/hot-drop-singleton.ts`](snippets/hot-drop-singleton.ts) |
| Embed update throttling | [`snippets/embed-throttling.ts`](snippets/embed-throttling.ts) |
| Player grouping algorithm | [`snippets/group-players.ts`](snippets/group-players.ts) |
| DeploymentManager cron setup | [`snippets/deployment-cron.ts`](snippets/deployment-cron.ts) |
| Document Op window logic | [`snippets/document-op-window.ts`](snippets/document-op-window.ts) |
| Champions weekly snapshot | [`snippets/champions-snapshot.ts`](snippets/champions-snapshot.ts) |
| Nickname → user ID resolution | [`snippets/member-search.ts`](snippets/member-search.ts) |
| Button interaction pattern | [`snippets/button-pattern.ts`](snippets/button-pattern.ts) |

---

## Screenshots & demo

### Hot drop queue

Real-time matchmaking panel with host/join/leave controls and countdown timer.

![Hot drop queue panel](screenshots/hot-drop-queue.png)

### Scheduled deployment

Time-based ops with role signups, capacity tracking, and edit/delete flows.

![Scheduled deployment panel](screenshots/deployment-panel.png)

### Departure notice + Document Op

Squad formation output with voice channel assignment and one-click register prefill.

![Departure notice with Document Op button](screenshots/departure-notice.png)

### Weekly deployment honors

Live leaderboard with current-week standings and archived snapshots.

![Weekly deployment honors showcase](screenshots/champions-showcase.png)

### Deployment register review

Officer workflow with confirm, flag, and deny actions on submitted mission records.

![Deployment register with review buttons](screenshots/register-review.png)

### Strike mode queue

Coordinated large-scale ops variant with strike protocol and embed throttling.

![Hot drop queue in strike mode](screenshots/strike-mode.png)

Optional: link a short screen recording (Loom/YouTube) here after recording.

---

## Design decisions & tradeoffs

**Singleton managers** — `DeploymentManager` and `HotDropQueue` are single-instance services initialized at bot startup. This matches Discord's one-bot-per-process model and avoids duplicate cron jobs.

**Feature folders over layer folders** — Deployments, hot drop, registers, and champions are isolated modules. Shared embed builders and reply helpers sit in `shared/` and `embeds/`.

**Minute-granularity cron** — Deployment notices and Document Op expiry run every minute. Sub-minute precision wasn't required; a single cron entry keeps operational logic in one place.

**Bootstrap vs register scoring for champions** — Early weeks use hot-drop completion stats; after the first Sunday snapshot, scoring switches to officer-approved registers. A settings flag gates the transition without schema churn.

**Strike-mode embed throttling** — During mass signups, synchronous embed edits on every join would hit rate limits and feel sluggish. Strike mode defers panel updates by a few seconds and coalesces them.

---

## What I would improve next

- Broader automated test coverage (unit tests for grouping, window logic, champion queries)
- More consistent error-handling patterns across interaction handlers
- Further decouple Discord I/O from business logic for easier testing
- Structured metrics beyond log-channel alerts

---

## License

© Edin Saric. **Portfolio use only** — see [LICENSE](LICENSE).

This is not open source. The full application source is withheld; this case study is published to demonstrate engineering capability.

---

## LinkedIn

Ready-to-use post copy and carousel outline: [LINKEDIN.md](LINKEDIN.md)
