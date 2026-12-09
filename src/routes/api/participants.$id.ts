import { createFileRoute } from '@tanstack/react-router'
import { db } from '../../../db/index.js'
import { participants } from '../../../db/schema.js'
import { eq } from 'drizzle-orm'
import { isAdminRequest } from '../../server/admin-auth.js'

export const Route = createFileRoute('/api/participants/$id')({
  server: {
    handlers: {
      PUT: async ({ request, params }) => {
        if (!(await isAdminRequest(request))) return Response.json({ error: 'Unauthorized' }, { status: 401 })
        try {
          const id = parseInt(params.id)
          if (isNaN(id)) return Response.json({ error: 'Invalid id' }, { status: 400 })
          const body = await request.json()
          const { name, email, year, lc, score, paymentReference, paymentStatus } = body
          if (!name || !email || !year || !lc || score === undefined) {
            return Response.json({ error: 'Missing required fields' }, { status: 400 })
          }
          const [updated] = await db
            .update(participants)
            .set({ name, email, year, lc, score, paymentReference: String(paymentReference ?? '').slice(0, 120), paymentStatus: ['pending', 'verified', 'rejected', 'not_required'].includes(paymentStatus) ? paymentStatus : 'not_required' })
            .where(eq(participants.id, id))
            .returning()
          if (!updated) return Response.json({ error: 'Not found' }, { status: 404 })
          return Response.json(updated)
        } catch (e) {
          console.error(e)
          return Response.json({ error: 'Failed to update participant' }, { status: 500 })
        }
      },

      DELETE: async ({ request, params }) => {
        if (!(await isAdminRequest(request))) return Response.json({ error: 'Unauthorized' }, { status: 401 })
        try {
          const id = parseInt(params.id)
          if (isNaN(id)) return Response.json({ error: 'Invalid id' }, { status: 400 })
          await db.delete(participants).where(eq(participants.id, id))
          return new Response(null, { status: 204 })
        } catch (e) {
          console.error(e)
          return Response.json({ error: 'Failed to delete participant' }, { status: 500 })
        }
      },
    },
  },
})
