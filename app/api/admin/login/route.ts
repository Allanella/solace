import { cookies } from 'next/headers'
import { ADMIN_COOKIE, createSessionToken, credentialsMatch } from '@/lib/cms/auth'

export async function POST(request: Request) {
  const body = (await request.json()) as { username?: string; password?: string }
  const username = body.username?.trim() ?? ''
  const password = body.password ?? ''

  if (!credentialsMatch(username, password)) {
    return Response.json({ error: 'Wrong username or password.' }, { status: 401 })
  }

  const store = await cookies()
  store.set(ADMIN_COOKIE, createSessionToken(), {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: 60 * 60 * 24 * 7,
  })

  return Response.json({ ok: true })
}
