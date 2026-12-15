import { createSlice } from '@reduxjs/toolkit'

import { IUser } from '@/types'

import { fetchCurrentUser, logIn, logOut, signUp } from './authThunk'

export interface AuthState {
    user: IUser | null
    /** 'unknown' until we've asked the backend who is logged in */
    status: 'unknown' | 'authenticated' | 'anonymous'
}

export const initialAuthState: AuthState = { user: null, status: 'unknown' }

const authSlice = createSlice({
    name: 'auth',
    initialState: initialAuthState,
    reducers: {},
    extraReducers: builder => {
        builder
            .addCase(fetchCurrentUser.fulfilled, (state, action) => {
                state.user = action.payload
                state.status = 'authenticated'
            })
            .addCase(fetchCurrentUser.rejected, state => {
                state.user = null
                state.status = 'anonymous'
            })
            .addCase(logIn.fulfilled, (state, action) => {
                state.user = action.payload
                state.status = 'authenticated'
            })
            .addCase(signUp.fulfilled, (state, action) => {
                state.user = action.payload
                state.status = 'authenticated'
            })
            .addCase(logOut.fulfilled, state => {
                state.user = null
                state.status = 'anonymous'
            })
    }
})

export default authSlice.reducer
