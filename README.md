# MINDORA — playable prototype

A dark-premium brain-game platform prototype built with React, TypeScript and Vite.

## Included in this prototype
- Responsive dashboard layout
- English default language with French, Spanish and Arabic UI translations
- RTL layout for Arabic
- Playable Connect Logic puzzle (5×5 board, three color pairs)
- Move counter, pair progress, reset and hint action
- Demo MIND Coins balance and completion reward
- Placeholder sections for Games, Compete, Store and Profile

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

## GitHub
Create a repository named `mindora`, then:
```bash
git init
git add .
git commit -m "Initial MINDORA playable prototype"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/mindora.git
git push -u origin main
```

## Prototype notes
This is a front-end prototype. The coin balance, player stats and streak are demo data stored only in React state. Authentication, server-side score validation, global leaderboards, real purchases, ads and persistent cloud storage are not connected yet. Do not use the demo wallet for real money or promise competitive integrity until the backend is implemented.

## Next engineering milestones
1. Extract each mini-game into its own module.
2. Add unit tests for path validation and scoring.
3. Connect Supabase Auth and PostgreSQL with Row Level Security.
4. Move rewards and wallet transactions to trusted server functions.
5. Add daily challenge generation and server-validated leaderboards.
6. Integrate a compliant web ad provider only after policy and consent review.
