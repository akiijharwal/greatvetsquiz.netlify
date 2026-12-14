import { createFileRoute } from '@tanstack/react-router'
import { createAdminSessionCookie, clearAdminSessionCookie } from '../../../../server/admin-auth.js'

export const Route = createFileRoute('/api/admin/login')({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const configuredPassword = process.env.ADMIN_PASSWORD
        if (!configuredPassword || !process.env.ADMIN_SESSION_SECRET) {
          return Response.json({ error: 'Admin authentication is not configured' }, { status: 503 })
        }
        const body = await request.json().catch(() => null)
        const password = typeof body?.password === 'string' ? body.password : ''
        if (password.length > 256 || password !== configuredPassword) {
          return Response.json({ error: 'Invalid credentials' }, { status: 401 })
        }
        return Response.json({ ok: true }, {
          headers: { 'Set-Cookie': createAdminSessionCookie(), 'Cache-Control': 'no-store' },
        })
      },
      DELETE: async () => Response.json({ ok: true }, {
        headers: { 'Set-Cookie': clearAdminSessionCookie(), 'Cache-Control': 'no-store' },
      }),
    },
  },
})
