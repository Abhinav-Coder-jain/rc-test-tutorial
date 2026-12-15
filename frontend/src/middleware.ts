import { NextRequest, NextResponse } from 'next/server'

const AUTH_COOKIE = 'token'

/**
 * Fast first gate: no login cookie → straight to /login, without rendering the page.
 * It can't tell an expired cookie from a valid one; the page checks that with the backend.
 */
export function middleware(request: NextRequest) {
    if (request.cookies.has(AUTH_COOKIE)) return NextResponse.next()
    return NextResponse.redirect(new URL('/login', request.url))
}

export const config = {
    matcher: ['/dashboard', '/projects/:path*']
}
