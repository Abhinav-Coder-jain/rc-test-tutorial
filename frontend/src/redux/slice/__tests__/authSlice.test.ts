import { http, HttpResponse } from 'msw'

import { api, server } from '../../../../test/msw'
import { makeStore } from '../../store/store'
import reducer, { initialAuthState } from '../auth/authSlice'
import { fetchCurrentUser, logIn, logOut, signUp } from '../auth/authThunk'

const user = { id: 'u1', name: 'Asha', email: 'asha@example.com' }
const credentials = { email: user.email, password: 'password123' }

describe('auth reducer', () => {
    it.each([
        ['logIn', logIn.fulfilled(user, 'req', credentials)],
        [
            'signUp',
            signUp.fulfilled(user, 'req', { ...credentials, name: 'Asha' })
        ],
        ['fetchCurrentUser', fetchCurrentUser.fulfilled(user, 'req')]
    ])('%s success → authenticated with the user', (_label, action) => {
        expect(reducer(initialAuthState, action)).toEqual({
            user,
            status: 'authenticated'
        })
    })

    it('logOut → anonymous with no user', () => {
        const loggedIn = { user, status: 'authenticated' as const }

        expect(reducer(loggedIn, logOut.fulfilled(null, 'req'))).toEqual({
            user: null,
            status: 'anonymous'
        })
    })

    it('a failed login leaves the state unchanged (the form shows the error)', () => {
        expect(
            reducer(
                initialAuthState,
                logIn.rejected(null, 'req', credentials, 'Invalid')
            )
        ).toEqual(initialAuthState)
    })
})

describe('fetchCurrentUser thunk', () => {
    it('becomes anonymous when the cookie is missing or expired (401)', async () => {
        server.use(
            http.get(api('/users/current'), () =>
                HttpResponse.json(
                    { success: false, message: 'Please log in' },
                    { status: 401 }
                )
            )
        )
        const store = makeStore()

        await store.dispatch(fetchCurrentUser())

        expect(store.getState().auth).toEqual({
            user: null,
            status: 'anonymous'
        })
    })

    it('logOut keeps the user logged in if the server call fails', async () => {
        server.use(http.post(api('/users/logout'), () => HttpResponse.error()))
        const store = makeStore({ auth: { user, status: 'authenticated' } })

        const result = await store.dispatch(logOut())

        expect(result.meta.requestStatus).toBe('rejected')
        expect(store.getState().auth.status).toBe('authenticated')
    })
})
