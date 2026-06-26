# Deep dive 3: Register ↔ departure linking

## Context

After a mission, team leads file a **deployment register** — a structured report with mission details and squad members. Typing everything manually is error-prone.

The bot adds a **Document Op** button to departure notices (scheduled and hot drop). Clicking it opens a pre-filled register modal linked back to the departure message. Officers later confirm, flag, or deny registers; outcomes feed the weekly honors system.

## Time-bounded UI

Document Op is only valid for a configurable window (default 24 hours) after the departure notice. After that:
- The button is stripped from the Discord message
- `documentOpExpired` is set on the source record
- New register attempts from that departure are rejected

Strike departures never show Document Op — registers aren't expected for those ops.

## Source types

| Source | Entity | Window start timestamp |
|--------|--------|------------------------|
| Scheduled | `Deployment` | `departureNoticeSentAt` |
| Hot drop | `HotDropRun` | `startedAt` |

Pure functions `isDocumentOpWindowOpenForSentAt` and `isDocumentOpWindowOpen` keep the rules testable without Discord context.

## Cron expiry

Every minute, `expireExpiredDocumentOpButtons` queries deployments and hot drop runs past the cutoff, strips button components from Discord messages, and flips the expired flag. This handles users who never click — the UI doesn't lie about availability.

## Prefill flow

When Document Op is clicked:
1. Validate window still open and user is the host
2. Load source entity (deployment or hot drop run)
3. Build modal fields from departure embed data (title, members, etc.)
4. On submit, create `DeploymentRegisterRecord` with `sourceType`, `sourceId`, and departure message references

## Key excerpt

See [`snippets/document-op-window.ts`](../snippets/document-op-window.ts).

## Takeaway

Linking features through **stable foreign keys + message IDs** (not just embed text) lets you build prefill flows and audit trails. Time-bounded buttons need both **client-side hide** and **server-side expiry** — users can keep old messages open for days.
