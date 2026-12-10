# GreatVets × IVSA Jaipur — Veterinary Science Quiz

A timed 30-question veterinary science quiz with participant registration, results, a public leaderboard and a private admin dashboard.

## Stack

- TanStack Start + React 19 + Vite 7
- TanStack Router file-based routes
- Netlify Database (Postgres) + Drizzle ORM
- Custom CSS
- Netlify deployment

## Run locally

```bash
npm ci
netlify dev
```

## Netlify environment variables

Configure these in **Netlify → Site configuration → Environment variables** before using the admin dashboard:

- `ADMIN_PASSWORD`: a new, strong admin password. Do not reuse the old password that was committed to the frontend.
- `ADMIN_SESSION_SECRET`: a randomly generated secret of at least 32 bytes. Keep it private and do not commit it.

After adding or changing environment variables, trigger a new deploy.

## Current features

- Participant registration (name, email, year, local committee/college)
- 30 timed multiple-choice questions
- Per-question feedback and explanations
- Result screen and rank labels
- Public leaderboard (does not return participant email addresses)
- Admin login backed by an HttpOnly, signed, expiring session cookie
- Admin participant list, edit/delete and CSV export
- Postgres persistence

## Important launch limitations

The current quiz UI still contains the answer key in client-delivered code and the result submission endpoint still accepts a client-supplied score. This means scores are not tamper-proof yet. Do not use this build for a high-stakes or prize-bearing competition until the question/answer flow and scoring are moved fully server-side and tested.

The admin authentication changes are being prepared on the `launch-hardening` branch. They are not live until reviewed, merged and deployed.

## CI

GitHub Actions runs `npm ci` and `npm run build` on pushes to `main` / `launch-hardening` and on pull requests targeting `main`.
