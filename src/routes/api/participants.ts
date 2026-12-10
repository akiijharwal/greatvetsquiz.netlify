import { createFileRoute } from '@tanstack/react-router'
import { db } from '../../../db/index.js'
import { participants } from '../../../db/schema.js'
import { desc, asc } from 'drizzle-orm'

export const Route = createFileRoute('/api/participants')({
  server: {
    handlers: {
      // Public leaderboard: never expose participant email addresses.
      GET: async () => {
        try {
          const rows = await db.select({
            id: participants.id,
            name: participants.name,
            year: participants.year,
            lc: participants.lc,
            score: participants.score,
            timeSec: participants.timeSec,
            rank: participants.rank,
            ts: participants.ts,
          }).from(participants)
            .orderBy(desc(participants.score), asc(participants.timeSec))
          return Response.json(rows, { headers: { 'Cache-Control': 'no-store' } })
        } catch (error) {
          console.error(error)
          return Response.json({ error: 'Failed to fetch participants' }, { status: 500 })
        }
      },

      POST: async ({ request }) => {
        try {
          const body = await request.json()
          const { name, email, year, lc, score, timeSec, rank, ts } = body ?? {}
          if (typeof name !== 'string' || !name.trim() || name.length > 60 ||
              typeof email !== 'string' || !/^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/.test(email) || email.length > 254 ||
              typeof year !== 'string' || !year.trim() || year.length > 40 ||
              typeof lc !== 'string' || !lc.trim() || lc.length > 80 ||
              !Number.isInteger(score) || score < 0 || score > 30 ||
              !Number.isInteger(timeSec) || timeSec < 0 || timeSec > 1350 ||
              !Number.isSafeInteger(ts) || ts < 0) {
            return Response.json({ error: 'Invalid participant data' }, { status: 400 })
          }
          // NOTE: score is still client supplied until the question engine is moved server-side.
          const [inserted] = await db.insert(participants).values({
            name: name.trim(), email: email.trim().toLowerCase(), year: year.trim(),
            lc: lc.trim(), score, timeSec, rank: typeof rank === 'string' ? rank.slice(0, 80) : '', ts,
          }).returning()
          return Response.json({ id: inserted.id }, { status: 201 })
        } catch (error) {
          console.error(error)
          return Response.json({ error: 'Failed to save participant' }, { status: 500 })
        }
      },
    },
  },
})
