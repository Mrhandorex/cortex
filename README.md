# CORTEX — playable prototype

A dark-premium brain-game platform prototype built with React, TypeScript and Vite.

## What it is
CORTEX is a dark, premium brain-training site: 12 logic, memory and puzzle games (three of them can also be played online against another player), daily challenges, rankings, a store for avatars and frames, a profile with real progress and settings. It is built with React, TypeScript and Vite, with Supabase for accounts and scores. The interface is in English, French, Spanish and Arabic (right to left).

The design system is described in `docs/design-system.md` (live preview at `/#design-system`). The plan and notes of each design milestone are in `docs/phase-2-plan.md`. How to test a change is in `docs/smoke-test.md`.

## Requirements
- Node.js 20+ recommended
- npm

## Run locally
```bash
npm install
npm run dev
```
Open the local URL printed by Vite.

## Production build
```bash
npm run build
npm run preview
```

## Tests
The scripts in `scripts/` run against a build made without the Supabase variables (so nothing touches the live database); see `docs/smoke-test.md`.
