const COOKIE_NAME = 'gv_admin_session'
const SESSION_SECONDS = 60 * 60 * 12
function toBase64Url(bytes: Uint8Array) { let binary = ''; bytes.forEach((b) => { binary += String.fromCharCode(b) }); return btoa(binary).replace(/=/g, '').replace(/\+/g, '-').replace(/\//g, '_') }
function fromBase64Url(value: string) { const normalized = value.replace(/-/g, '+').replace(/_/g, '/'); const binary = atob(normalized); return Uint8Array.from(binary, (c) => c.charCodeAt(0)) }
async function sign(value: string, secret: string) { const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']); return toBase64Url(new Uint8Array(await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(value)))) }
export async function createAdminCookie() {
  const secret = process.env.ADMIN_SESSION_SECRET
  if (!secret) throw new Error('ADMIN_SESSION_SECRET is not configured')
  const exp = Math.floor(Date.now() / 1000) + SESSION_SECONDS
  const payload = toBase64Url(new TextEncoder().encode(JSON.stringify({ role: 'admin', exp })))
  return `${COOKIE_NAME}=${payload}.${await sign(payload, secret)}; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=${SESSION_SECONDS}`
}
export async function isAdminRequest(request: Request) {
  const secret = process.env.ADMIN_SESSION_SECRET
  if (!secret) return false
  const cookie = request.headers.get('cookie') || ''
  const token = cookie.split(';').map((p) => p.trim()).find((p) => p.startsWith(`${COOKIE_NAME}=`))?.slice(COOKIE_NAME.length + 1)
  if (!token) return false
  const [payload, signature] = token.split('.')
  if (!payload || !signature || signature !== await sign(payload, secret)) return false
  try { const decoded = JSON.parse(new TextDecoder().decode(fromBase64Url(payload))); return decoded.role === 'admin' && Number(decoded.exp) > Math.floor(Date.now() / 1000) } catch { return false }
}
export function clearAdminCookie() { return `${COOKIE_NAME}=; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=0` }
