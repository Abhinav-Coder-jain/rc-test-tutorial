import { http, HttpResponse } from 'msw'

import { api, server } from '../../../test/msw'
import { getCurrentUser, logIn, logOut, signUp } from '../auth'
import {
    createProject,
    deleteProject,
    getProjects,
    setPublished,
    updateProject
} from '../projects'

const user = { id: 'u1', name: 'Asha', email: 'asha@example.com' }

describe('apiCalls return { success, data } or { success: false, message } — never throw', () => {
    it('unwraps the backend’s data on success', async () => {
        server.use(
            http.post(api('/users/login'), () =>
                HttpResponse.json({ success: true, data: user })
            )
        )

        await expect(
            logIn({ email: user.email, password: 'password123' })
        ).resolves.toEqual({
            success: true,
            data: user
        })
    })

    it('returns the backend’s error message on a 4xx', async () => {
        server.use(
            http.post(api('/users/login'), () =>
                HttpResponse.json(
                    { success: false, message: 'Invalid email or password' },
                    { status: 401 }
                )
            )
        )

        await expect(
            logIn({ email: user.email, password: 'wrong' })
        ).resolves.toEqual({
            success: false,
            message: 'Invalid email or password'
        })
    })

    it('returns a network message when the server is unreachable', async () => {
        server.use(http.get(api('/users/current'), () => HttpResponse.error()))

        await expect(getCurrentUser()).resolves.toEqual({
            success: false,
            message: 'Cannot reach the server. Check your connection.'
        })
    })

    it('sends the right method, path and body for every call', async () => {
        const seen: string[] = []
        const record =
            (label: string, data: unknown = null) =>
            async ({ request }: { request: Request }) => {
                const body =
                    request.method === 'GET' || request.method === 'DELETE'
                        ? ''
                        : await request.text()
                seen.push(`${label} ${body}`.trim())
                return request.method === 'DELETE'
                    ? new HttpResponse(null, { status: 204 })
                    : HttpResponse.json({ success: true, data })
            }
        server.use(
            http.post(api('/users/signup'), record('POST signup', user)),
            http.post(api('/users/logout'), record('POST logout')),
            http.get(api('/projects'), record('GET projects', [])),
            http.post(api('/projects'), record('POST projects', {})),
            http.patch(api('/projects/p1'), record('PATCH p1', {})),
            http.patch(
                api('/projects/p1/publish'),
                record('PATCH p1/publish', {})
            ),
            http.delete(api('/projects/p1'), record('DELETE p1'))
        )

        await signUp({
            name: 'Asha',
            email: user.email,
            password: 'password123'
        })
        await logOut()
        await getProjects()
        await createProject('Careers')
        await updateProject('p1', { name: 'Jobs' })
        await setPublished('p1', true)
        const deleted = await deleteProject('p1')

        expect(seen).toEqual([
            'POST signup {"name":"Asha","email":"asha@example.com","password":"password123"}',
            'POST logout',
            'GET projects',
            'POST projects {"name":"Careers"}',
            'PATCH p1 {"name":"Jobs"}',
            'PATCH p1/publish {"isPublished":true}',
            'DELETE p1'
        ])
        // DELETE answers 204 with no body; the call hands back the id so Redux can remove it
        expect(deleted).toEqual({ success: true, data: 'p1' })
    })
})
