import { screen } from '@testing-library/react'
import { http, HttpResponse } from 'msw'

import { api, server } from '../../../test/msw'
import { loggedInState, renderWithStore } from '../../../test/renderWithStore'
import HealthStatus from '../HealthStatus'
import Navbar from '../navbar/Navbar'

const router = vi.hoisted(() => ({ push: vi.fn(), replace: vi.fn() }))
vi.mock('next/navigation', () => ({ useRouter: () => router }))

describe('Navbar', () => {
    it("shows the user's name and logs out to /login", async () => {
        server.use(
            http.post(api('/users/logout'), () =>
                HttpResponse.json({ success: true, data: null })
            )
        )
        const { user, store } = renderWithStore(<Navbar />, loggedInState())

        expect(screen.getByTestId('current-user')).toHaveTextContent('Asha')
        await user.click(screen.getByRole('button', { name: 'Log out' }))

        expect(router.push).toHaveBeenCalledWith('/login')
        expect(store.getState().auth.status).toBe('anonymous')
    })
})

describe('HealthStatus', () => {
    it.each([
        [
            'ok',
            () => HttpResponse.json({ success: true, data: { status: 'ok' } })
        ],
        ['down', () => HttpResponse.json({ success: false }, { status: 503 })]
    ])('shows "Backend: %s"', async (status, answer) => {
        server.use(http.get(api('/health'), answer))
        renderWithStore(<HealthStatus />)

        expect(screen.getByTestId('backend-status')).toHaveTextContent(
            'Backend: checking'
        )
        expect(
            await screen.findByText(`Backend: ${status}`)
        ).toBeInTheDocument()
    })
})
