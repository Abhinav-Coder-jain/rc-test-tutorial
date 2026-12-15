import { renderHook, waitFor } from '@testing-library/react'
import { http, HttpResponse } from 'msw'
import { ReactNode } from 'react'
import { Provider } from 'react-redux'

import { api, server } from '../../../test/msw'
import { makeStore } from '@/redux/store/store'

import useRequireUser from '../useRequireUser'

const router = vi.hoisted(() => ({ push: vi.fn(), replace: vi.fn() }))
vi.mock('next/navigation', () => ({ useRouter: () => router }))

const renderWithFreshStore = () => {
    const store = makeStore()
    const wrapper = ({ children }: { children: ReactNode }) => (
        <Provider store={store}>{children}</Provider>
    )
    return { store, ...renderHook(() => useRequireUser(), { wrapper }) }
}

describe('useRequireUser', () => {
    it('asks the backend who is logged in, then returns true', async () => {
        server.use(
            http.get(api('/users/current'), () =>
                HttpResponse.json({
                    success: true,
                    data: { id: 'u1', name: 'Asha', email: 'a@b.co' }
                })
            )
        )
        const { result } = renderWithFreshStore()

        expect(result.current).toBe(false)
        await waitFor(() => expect(result.current).toBe(true))
        expect(router.replace).not.toHaveBeenCalled()
    })

    it('sends the visitor to /login when the cookie is missing or expired', async () => {
        server.use(
            http.get(api('/users/current'), () =>
                HttpResponse.json(
                    { success: false, message: 'Please log in' },
                    { status: 401 }
                )
            )
        )
        const { result } = renderWithFreshStore()

        await waitFor(() =>
            expect(router.replace).toHaveBeenCalledWith('/login')
        )
        expect(result.current).toBe(false)
    })
})
