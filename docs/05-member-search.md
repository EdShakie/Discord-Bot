# Deep dive 5: Member search for registers

## Context

Register forms accept squad member **nicknames** (not Discord mentions). The bot must resolve nicknames to user IDs for mentions in the published register embed and for scoring.

Community rules exclude certain members from registers: cadets, unverified users, retired members, etc.

## Resolution pipeline

For each nickname:

1. **Exact match** on cached guild nicknames (case-insensitive)
2. **Partial match** on cached nicknames (substring / word match)
3. **Discord API search** (`guild.members.search`) if cache miss — up to 20 results
4. **Similarity scoring** when multiple candidates remain — surface ambiguity to the submitter

All steps apply `isRetiredMember` and `isExcludedMember` filters before accepting a match.

## Why nickname-only

Display names and usernames diverge from community callsigns. The server enforces nicknames for active members, so searching nicknames reduces false positives vs username search.

## Performance

Cache is tried first — O(n) over cached members but no API call. API search is rate-limited and slower; it's a fallback, not the primary path.

Logging at each step aids production debugging when someone insists they're spelled correctly.

## Bot role detection

Members with bot-management roles are flagged separately so the UI can warn the submitter before submission.

## Key excerpt

See [`snippets/member-search.ts`](../snippets/member-search.ts).

## Takeaway

Discord member resolution is a **search problem with policy filters**, not a simple `fetchUserByName`. Tiered cache → API → scoring keeps latency down while handling ambiguous community nicknames.
