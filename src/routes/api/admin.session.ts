import { createFileRoute } from '@tanstack/react-router'
import { clearAdminCookie, createAdminCookie } from '../../server/admin-auth.js'
export const Route = createFileRoute('/api/admin/session')({
  server: { handlers: {
    POST: async ({ request }) => {
      const expected = process.env.ADMIN_PASSWORD
      if (!expected || !process.env.ADMIN_SESSION_SECRET) return Response.json({ error: 'Admin authentication is not configured in Netlify environment variables.' }, { status: 503 })
      const body = await request.json().catch(() => ({}))
      if (typeof body.password !== 'string' || body.password.length > 200 || body.password !== expected) return Response.json({ error: 'Invalid password' }, { status: 401 })
      return new Response(JSON.stringify({ ok: true }), { headers: { 'Content-Type': 'application/json', 'Set-Cookie': await createAdminCookie() } })
    },
    DELETE: async () => new Response(null, { status: 204, headers: { 'Set-Cookie': clearAdminCookie() } }),
  } },
})
