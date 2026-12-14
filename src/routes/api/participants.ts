import { createFileRoute } from '@tanstack/react-router'
import { db } from '../../../db/index.js'
import { participants } from '../../../db/schema.js'
import { desc, asc, eq } from 'drizzle-orm'
import { answerKey } from '../../../server/answer-key.js'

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
          const { name, email, year, lc, answers, timeSec } = body ?? {}
          if (typeof name !== 'string' || !name.trim() || name.length > 60 ||
              typeof email !== 'string' || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254 ||
              typeof year !== 'string' || !year.trim() || year.length > 40 ||
              typeof lc !== 'string' || !lc.trim() || lc.length > 80 ||
              !Array.isArray(answers) || answers.length !== answerKey.length ||
              !answers.every((answer: unknown) => answer === null || answer === -1 || (Number.isInteger(answer) && Number(answer) >= 0 && Number(answer) <= 3)) ||
              !Number.isInteger(timeSec) || timeSec < 0 || timeSec > 1350) {
            return Response.json({ error: 'Invalid participant submission' }, { status: 400 })
          }

          const normalizedEmail = email.trim().toLowerCase()
          const previousAttempt = await db.select({ id: participants.id }).from(participants)
            .where(eq(participants.email, normalizedEmail)).limit(1)
          if (previousAttempt.length) {
            return Response.json({ error: 'An attempt has already been submitted for this email address.' }, { status: 409 })
          }

          // Score is calculated only on the server from the server-only answer key.
          const score = answers.reduce((total: number, selected: number | null, index: number) =>
            total + (selected === answerKey[index].correctOption ? 1 : 0), 0)
          const pct = Math.round((score / answerKey.length) * 100)
          const rank = pct >= 90 ? '🏆 VETERINARY SCHOLAR'
            : pct >= 75 ? '🥇 CLINICAL ACHIEVER'
            : pct >= 60 ? '🥈 VET SCIENCE ACHIEVER'
            : pct >= 40 ? '🥉 VET SCIENCE LEARNER'
            : '📚 VET SCIENCE BEGINNER'

          const [inserted] = await db.insert(participants).values({
            name: name.trim(), email: normalizedEmail, year: year.trim(),
            lc: lc.trim(), score, timeSec, rank, ts: Date.now(),
          }).returning()

          return Response.json({
            id: inserted.id,
            score,
            rank,
            review: answerKey.map((item) => ({
              correctOption: item.correctOption,
              explanation: item.explanation,
            })),
          }, { status: 201, headers: { 'Cache-Control': 'no-store' } })
        } catch (error) {
          console.error(error)
          return Response.json({ error: 'Failed to save participant result' }, { status: 500 })
        }
      },
    },
  },
})
