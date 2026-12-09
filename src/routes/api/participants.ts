import { createFileRoute } from '@tanstack/react-router'
import { db } from '../../../db/index.js'
import { participants } from '../../../db/schema.js'
import { desc, asc } from 'drizzle-orm'

export const Route = createFileRoute('/api/participants')({
  server: {
    handlers: {
      GET: async () => {
        try {
          const rows = await db
            .select()
            .from(participants)
            .orderBy(desc(participants.score), asc(participants.timeSec))
          return Response.json(rows)
        } catch (e) {
          console.error(e)
          return Response.json({ error: 'Failed to fetch participants' }, { status: 500 })
        }
      },

      POST: async ({ request }) => {
        try {
          const body = await request.json()
          const { name, email, year, lc, score, timeSec, rank, ts } = body
          if (!name || !email || !year || !lc || score === undefined || !timeSec || !ts) {
            return Response.json({ error: 'Missing required fields' }, { status: 400 })
          }
          const [inserted] = await db
            .insert(participants)
            .values({ name, email, year, lc, score, timeSec, rank: rank ?? '', ts })
            .returning()
          return Response.json(inserted, { status: 201 })
        } catch (e) {
          console.error(e)
          return Response.json({ error: 'Failed to save participant' }, { status: 500 })
        }
      },
    },
  },
})
