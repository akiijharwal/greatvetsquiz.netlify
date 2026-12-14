# AGENTS.md

AI agent reference for the Camelology Quiz project.

## Project Overview

A 30-question camelology quiz for GreatVets × IVSA Jaipur. TanStack Start SPA with a Neon Postgres backend (deployed on Vercel via Nitro) for participant persistence and a live leaderboard.

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Framework | TanStack Start (React 19 + Vite 7) |
| Routing | TanStack Router v1 (file-based) |
| Database | Neon Postgres (drizzle-orm/neon-http) + Drizzle ORM @beta |
| Styling | Plain CSS in `src/styles.css` — NO Tailwind |
| Language | TypeScript 5 |

## Key Directories

```
src/
  routes/
    __root.tsx         — HTML shell, Google Fonts, global CSS import
    index.tsx          — Root route → renders <QuizApp />
    api/
      participants.ts     — GET (list all) + POST (add entry)
      participants.$id.ts — PUT (edit) + DELETE (remove)
  components/
    QuizApp.tsx        — Entire quiz UI as a single React component
  styles.css           — All quiz CSS (dark theme, no Tailwind)
db/
  schema.ts            — Drizzle schema: participants table
  index.ts             — Drizzle client (neon-http, uses DATABASE_URL)
drizzle.config.ts      — Points migrations to db/migrations/
db/migrations/  — SQL migrations (apply to Neon with drizzle-kit migrate)
```

## Coding Conventions

- **No Tailwind** — all styles are in `src/styles.css` using CSS custom properties
- **Single-component quiz** — `QuizApp.tsx` holds all quiz state; sub-components (`QuestionCard`) are in the same file
- **Mutable refs alongside state** — `answersRef`, `scoreRef`, `currentRef` shadow their state counterparts so timer callbacks can read current values without stale closures
- **API routes** — TanStack Start `server.handlers` pattern, not standalone serverless functions
- **Database imports** — always use `.js` extension in TS imports (e.g. `from '../../db/index.js'`)

## Schema

```
participants (
  id        SERIAL PRIMARY KEY,
  name      TEXT NOT NULL,
  email     TEXT NOT NULL,
  year      TEXT NOT NULL,
  lc        TEXT NOT NULL,       -- IVSA Local Committee (college name)
  score     INTEGER NOT NULL,    -- 0–30
  time_sec  INTEGER NOT NULL,    -- seconds taken
  rank      TEXT NOT NULL,       -- rank label string
  ts        BIGINT NOT NULL      -- Unix ms timestamp
)
```

## Non-obvious Decisions

- Results sorted server-side by `score DESC, time_sec ASC` so the client never re-sorts
- `participant` info stored in both React state and a ref (`participantRef`) — the ref is needed inside the async `doSubmit` callback where state would be stale
- Per-question timer uses a local `remaining` variable inside `setInterval` rather than reading React state, avoiding stale-closure bugs
- The quiz has no AI/LLM calls — "credits" concern is purely Netlify function invocations (~2 per user = ~200 total for 100 users, well within free tier)
- Admin authentication uses `ADMIN_PASSWORD` and `ADMIN_SESSION_SECRET` environment variables; signed sessions are stored in an HttpOnly cookie. Never put admin credentials in client code.
- Public leaderboard responses must not include participant email addresses.
- Participant edit/delete endpoints must require a valid admin session.
- The question answer key is in `server/answer-key.ts`; do not import it into client components.
- The result endpoint computes score on the server from submitted answer indices and blocks a second submission using the same email address.
- Email ownership is not verified, and attempt start/end time remains client-reported; do not represent identity or timing integrity as complete.
