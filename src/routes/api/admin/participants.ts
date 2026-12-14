import { createFileRoute } from '@tanstack/react-router'
import { db } from '../../../../db/index.js'
import { participants } from '../../../../db/schema.js'
import { desc, asc } from 'drizzle-orm'
import { isAdminRequest } from '../../../../server/admin-auth.js'

export const Route = createFileRoute('/api/admin/participants')({
  server: {
    handlers: {
      GET: async ({ request }) => {
        if (!isAdminRequest(request)) return Response.json({ error: 'Unauthorized' }, { status: 401 })
        try {
          const rows = await db.select().from(participants)
            .orderBy(desc(participants.score), asc(participants.timeSec))
          return Response.json(rows, { headers: { 'Cache-Control': 'no-store' } })
        } catch (error) {
          console.error(error)
          return Response.json({ error: 'Failed to fetch participants' }, { status: 500 })
        }
      },
    },
  },
})
