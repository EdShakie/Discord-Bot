# LinkedIn showcase guide

Use this when posting about the project. Replace bracketed placeholders with your details.

---

## Profile / Featured section

**Title:** Helldivers 2 Deployment Bot — Architecture Case Study

**URL:** https://github.com/EdShakie/Discord-Automation-Bot

**Description (short):**
> Production Discord bot for a Helldivers 2 community (100+ deployments/week): scheduled ops, real-time hot-drop matchmaking, post-mission registers, and weekly leaderboards. TypeScript · discord.js · MySQL · TypeORM.

---

## Suggested post (copy and adapt)

Built and maintain a production Discord bot for coordinating Helldivers 2 group play in a community running 100+ deployments every week.

What it does:
→ Scheduled deployments with automated departure notices and signups
→ Real-time "hot drop" matchmaking queue with strike-mode coordination
→ Post-mission register workflow with officer review and scoring
→ Weekly deployment honors leaderboard with automated snapshots

Tech: TypeScript, discord.js v14, MySQL, TypeORM, node-cron, Luxon

Rather than open-sourcing the full codebase, I published an architecture case study covering system design, data flows, and selected implementation patterns.

Case study: https://github.com/EdShakie/Discord-Automation-Bot

#[TypeScript] #[NodeJS] #[Discord] #[BackendDevelopment] #[SoftwareArchitecture]

---

## Carousel outline (6–8 slides)

1. **Title slide** — Project name + one-line tagline
2. **Problem** — Community needed structured ops scheduling + instant matchmaking
3. **Architecture** — Paste diagram from README (export as image)
4. **Tech stack** — Node 23, TypeScript, discord.js, MySQL, TypeORM
5. **Screenshot** — Hot drop queue panel or deployment embed
6. **Highlight** — One hard problem (e.g. embed throttling during strike mode)
7. **Outcome** — 100+ weekly deployments coordinated with minimal manual moderator work
8. **CTA** — Link to case study repo

---

## Before you publish

- [x] Name and email in LICENSE (Edin Saric · edin.saricc01@gmail.com)
- [x] Add 2–4 screenshots to `screenshots/` (see SCREENSHOTS.md)
- [ ] Optional: record a 3–5 min Loom walkthrough and link from README
- [ ] Pin the repo on your GitHub profile
