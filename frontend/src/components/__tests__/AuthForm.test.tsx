import { screen } from '@testing-library/react'
import { http, HttpResponse } from 'msw'

import { api, server } from '../../../test/msw'
import { renderWithStore } from '../../../test/renderWithStore'
import AuthForm from '../auth/AuthForm'

// Next's router doesn't exist outside a Next app; replace it with spies we can check
const router = vi.hoisted(() => ({ push: vi.fn(), replace: vi.fn() }))
vi.mock('next/navigation', () => ({ useRouter: () => router }))

const user = { id: 'u1', name: 'Asha', email: 'asha@example.com' }

describe('AuthForm (log in)', () => {
    it('shows a validation error and never calls the server for a bad email', async () => {
        const loginCall = vi.fn()
        server.use(http.post(api('/users/login'), loginCall))
        const { user: typist } = renderWithStore(<AuthForm mode="login" />)

        await typist.type(screen.getByLabelText('Email'), 'not-an-email')
        await typist.type(screen.getByLabelText('Password'), 'password123')
        await typist.click(screen.getByRole('button', { name: 'Log in' }))

        expect(screen.getByRole('alert')).toHaveTextContent(
            'Enter a valid email'
        )
        expect(loginCall).not.toHaveBeenCalled()
    })

    it('logs in and goes to the dashboard', async () => {
        server.use(
            http.post(api('/users/login'), () =>
                HttpResponse.json({ success: true, data: user })
            )
        )
        const { user: typist, store } = renderWithStore(
            <AuthForm mode="login" />
        )

        await typist.type(screen.getByLabelText('Email'), user.email)
        await typist.type(screen.getByLabelText('Password'), 'password123')
        await typist.click(screen.getByRole('button', { name: 'Log in' }))

        expect(router.push).toHaveBeenCalledWith('/dashboard')
        expect(store.getState().auth).toEqual({ user, status: 'authenticated' })
    })

    it("shows the server's error and stays on the page", async () => {
        server.use(
            http.post(api('/users/login'), () =>
                HttpResponse.json(
                    { success: false, message: 'Invalid email or password' },
                    { status: 401 }
                )
            )
        )
        const { user: typist } = renderWithStore(<AuthForm mode="login" />)

        await typist.type(screen.getByLabelText('Email'), user.email)
        await typist.type(screen.getByLabelText('Password'), 'wrong-password')
        await typist.click(screen.getByRole('button', { name: 'Log in' }))

        expect(await screen.findByRole('alert')).toHaveTextContent(
            'Invalid email or password'
        )
        expect(router.push).not.toHaveBeenCalled()
    })
})

describe('AuthForm (sign up)', () => {
    it('asks for a name and sends it with the signup', async () => {
        let sentBody: unknown
        server.use(
            http.post(api('/users/signup'), async ({ request }) => {
                sentBody = await request.json()
                return HttpResponse.json(
                    { success: true, data: user },
                    { status: 201 }
                )
            })
        )
        const { user: typist } = renderWithStore(<AuthForm mode="signup" />)

        await typist.type(screen.getByLabelText('Name'), 'Asha')
        await typist.type(screen.getByLabelText('Email'), user.email)
        await typist.type(screen.getByLabelText('Password'), 'password123')
        await typist.click(screen.getByRole('button', { name: 'Sign up' }))

        expect(sentBody).toEqual({
            name: 'Asha',
            email: user.email,
            password: 'password123'
        })
        expect(router.push).toHaveBeenCalledWith('/dashboard')
    })

    it('blocks a short password before calling the server', async () => {
        const { user: typist } = renderWithStore(<AuthForm mode="signup" />)

        await typist.type(screen.getByLabelText('Name'), 'Asha')
        await typist.type(screen.getByLabelText('Email'), user.email)
        await typist.type(screen.getByLabelText('Password'), 'short')
        await typist.click(screen.getByRole('button', { name: 'Sign up' }))

        expect(screen.getByRole('alert')).toHaveTextContent(
            'Password must be at least 8 characters'
        )
    })
})
