// @vitest-environment node
// Middleware runs on the server, not in a browser, so use the plain Node environment here
import { NextRequest } from 'next/server'

import { config, middleware } from '../middleware'

const visit = (path: string, cookie?: string) =>
    middleware(
        new NextRequest(`http://localhost:3000${path}`, {
            headers: cookie ? { cookie } : {}
        })
    )

describe('middleware', () => {
    it('redirects to /login when there is no login cookie', () => {
        const response = visit('/dashboard')

        expect(response.status).toBe(307)
        expect(response.headers.get('location')).toBe(
            'http://localhost:3000/login'
        )
    })

    it('lets the request through when the login cookie is present', () => {
        const response = visit('/projects/p1', 'token=abc')

        expect(response.headers.get('location')).toBeNull()
        expect(response.headers.get('x-middleware-next')).toBe('1')
    })

    it('only guards the private pages', () => {
        expect(config.matcher).toEqual(['/dashboard', '/projects/:path*'])
    })
})
