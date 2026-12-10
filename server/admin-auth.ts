import { createHmac, timingSafeEqual } from 'node:crypto'

const COOKIE_NAME = 'gv_admin_session'
const SESSION_TTL_SECONDS = 8 * 60 * 60

function signature(payload: string, secret: string) {
  return createHmac('sha256', secret).update(payload).digest('hex')
}

export function createAdminSessionCookie() {
  const secret = process.env.ADMIN_SESSION_SECRET
  if (!secret) throw new Error('ADMIN_SESSION_SECRET is not configured')
  const expires = Math.floor(Date.now() / 1000) + SESSION_TTL_SECONDS
  const payload = String(expires)
  const token = `${payload}.${signature(payload, secret)}`
  const secure = process.env.NODE_ENV === 'production' ? '; Secure' : ''
  return `${COOKIE_NAME}=${token}; HttpOnly${secure}; SameSite=Strict; Path=/; Max-Age=${SESSION_TTL_SECONDS}`
}

export function clearAdminSessionCookie() {
  const secure = process.env.NODE_ENV === 'production' ? '; Secure' : ''
  return `${COOKIE_NAME}=; HttpOnly${secure}; SameSite=Strict; Path=/; Max-Age=0`
}

export function isAdminRequest(request: Request) {
  const secret = process.env.ADMIN_SESSION_SECRET
  if (!secret) return false
  const cookie = request.headers.get('cookie') || ''
  const match = cookie.split(';').map((part) => part.trim()).find((part) => part.startsWith(`${COOKIE_NAME}=`))
  if (!match) return false
  const token = match.slice(COOKIE_NAME.length + 1)
  const [payload, suppliedSignature] = token.split('.')
  if (!payload || !suppliedSignature || !/^\d+$/.test(payload)) return false
  if (Number(payload) < Math.floor(Date.now() / 1000)) return false
  const expected = signature(payload, secret)
  const supplied = Buffer.from(suppliedSignature, 'hex')
  const expectedBuffer = Buffer.from(expected, 'hex')
  return supplied.length === expectedBuffer.length && timingSafeEqual(supplied, expectedBuffer)
}
