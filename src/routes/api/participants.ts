import { createFileRoute } from '@tanstack/react-router'
import { db } from '../../../db/index.js'
import { participants, eventSettings } from '../../../db/schema.js'
import { isAdminRequest } from '../../server/admin-auth.js'
import { desc, asc } from 'drizzle-orm'

export const Route = createFileRoute('/api/participants')({
  server: {
    handlers: {
      GET: async ({ request }) => {
        try {
          const ordering = [desc(participants.score), asc(participants.timeSec)] as const
          if (await isAdminRequest(request)) {
            const rows = await db.select().from(participants).orderBy(...ordering)
            return Response.json(rows)
          }
          const rows = await db.select({
            id: participants.id, name: participants.name, year: participants.year, lc: participants.lc,
            score: participants.score, timeSec: participants.timeSec, rank: participants.rank, ts: participants.ts,
          }).from(participants).orderBy(...ordering)
          return Response.json(rows)
        } catch (e) {
          console.error(e)
          return Response.json({ error: 'Failed to fetch participants' }, { status: 500 })
        }
      },

      POST: async ({ request }) => {
        try {
          const body = await request.json()
          const { name, email, year, lc, score, timeSec, rank, ts, paymentReference } = body
          if (!name || !email || !year || !lc || score === undefined || !timeSec || !ts) {
            return Response.json({ error: 'Missing required fields' }, { status: 400 })
          }
          const [config] = await db.select().from(eventSettings).limit(1)
          const paidEvent = config?.registrationMode === 'paid' && Number(config.registrationFee) > 0
          if (paidEvent && !String(paymentReference || '').trim()) {
            return Response.json({ error: 'Payment reference is required for this event.' }, { status: 400 })
          }
          const [inserted] = await db
            .insert(participants)
            .values({ name, email, year, lc, score, timeSec, rank: rank ?? '', ts, paymentReference: String(paymentReference ?? '').slice(0, 120), paymentStatus: paidEvent ? 'pending' : 'not_required', registrationFee: paidEvent ? config!.registrationFee : 0 })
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
