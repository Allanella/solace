import { createHmac, timingSafeEqual } from 'crypto'
import { cookies } from 'next/headers'

export const ADMIN_COOKIE = 'solace_admin_session'

function secret() {
  return process.env.ADMIN_SESSION_SECRET || process.env.ADMIN_PASSWORD || 'solace-dev-session-secret'
}

export function adminUsername() {
  return process.env.ADMIN_USERNAME || 'admin'
}

export function adminPassword() {
  if (process.env.ADMIN_PASSWORD) return process.env.ADMIN_PASSWORD
  if (process.env.NODE_ENV !== 'production') return 'solace-admin'
  return ''
}

function sign(value: string) {
  return createHmac('sha256', secret()).update(value).digest('hex')
}

function safeEqual(a: string, b: string) {
  const left = Buffer.from(a)
  const right = Buffer.from(b)
  if (left.length !== right.length) return false
  return timingSafeEqual(left, right)
}

export function createSessionToken() {
  const payload = Buffer.from(JSON.stringify({ exp: Date.now() + 1000 * 60 * 60 * 24 * 7 })).toString(
    'base64url',
  )
  return `${payload}.${sign(payload)}`
}

export function verifySessionToken(token?: string | null) {
  if (!token) return false
  const [payload, signature] = token.split('.')
  if (!payload || !signature) return false
  if (!safeEqual(signature, sign(payload))) return false
  try {
    const data = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8')) as { exp?: number }
    return typeof data.exp === 'number' && data.exp > Date.now()
  } catch {
    return false
  }
}

export function credentialsMatch(username: string, password: string) {
  const expectedPassword = adminPassword()
  if (!expectedPassword) return false
  return safeEqual(username, adminUsername()) && safeEqual(password, expectedPassword)
}

export async function isAdminAuthenticated() {
  const store = await cookies()
  return verifySessionToken(store.get(ADMIN_COOKIE)?.value)
}
