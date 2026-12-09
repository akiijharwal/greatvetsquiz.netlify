# Camelology Quiz — GreatVets × IVSA Jaipur

An interactive 30-question multiple-choice quiz on camel science (anatomy, physiology, diseases, reproduction, nutrition, pharmacology) built for GreatVets and IVSA Jaipur. Supports 100+ concurrent participants, persists all results to a Netlify-managed Postgres database, and provides a live leaderboard and admin dashboard.

## Key Technologies

| Layer | Technology |
|-------|-----------|
| Framework | TanStack Start (React 19 + Vite 7) |
| Routing | TanStack Router v1 |
| Styling | Custom CSS (dark theme, no Tailwind) |
| Database | Netlify Database (Postgres) via Drizzle ORM |
| Deployment | Netlify (edge-deployed server functions) |

## Running Locally

```bash
npm install
netlify dev
```

The app starts on `http://localhost:8888` with full database emulation. The Netlify Database connection is configured automatically — no `.env` setup required.

## Features

- **Registration form** — name, email, year of study, IVSA LC (college)
- **30 timed questions** — 22:30 total + 45s per question timer; auto-advance on timeout
- **Instant feedback** — correct/wrong highlighting + detailed explanations after each answer
- **Result screen** — score, rank badge, correct/incorrect breakdown, time taken
- **Live leaderboard** — sorted by score then time; podium for top 3
- **Admin dashboard** — password-protected (`ivsajaipur2024`), edit/delete entries, export CSV
