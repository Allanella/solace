import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import { ADMIN_COOKIE, verifySessionToken } from '@/lib/cms/auth'

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl
  const isLoginPage = pathname === '/admin/login'
  const isAdminPage = pathname === '/admin' || pathname.startsWith('/admin/')
  const isAdminApi = pathname.startsWith('/api/admin')
  const isLoginApi = pathname === '/api/admin/login'

  if (!isAdminPage && !isAdminApi) return NextResponse.next()
  if (isLoginApi) return NextResponse.next()

  const authenticated = verifySessionToken(request.cookies.get(ADMIN_COOKIE)?.value)

  if (isLoginPage) {
    if (authenticated) return NextResponse.redirect(new URL('/admin', request.url))
    return NextResponse.next()
  }

  if (!authenticated) {
    if (isAdminApi) {
      return NextResponse.json({ error: 'Please log in.' }, { status: 401 })
    }
    const loginUrl = new URL('/admin/login', request.url)
    loginUrl.searchParams.set('next', pathname)
    return NextResponse.redirect(loginUrl)
  }

  return NextResponse.next()
}

export const config = {
  matcher: ['/admin', '/admin/:path*', '/api/admin/:path*'],
}
