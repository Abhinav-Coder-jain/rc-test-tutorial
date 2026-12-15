import { createAsyncThunk } from '@reduxjs/toolkit'

import * as authApi from '@/apiCalls/auth'
import { IUser } from '@/types'

// Each thunk resolves with data on success and rejects with the backend's message on failure
export const fetchCurrentUser = createAsyncThunk<
    IUser,
    void,
    { rejectValue: string }
>('auth/fetchCurrentUser', async (_, { rejectWithValue }) => {
    const result = await authApi.getCurrentUser()
    return result.success ? result.data : rejectWithValue(result.message)
})

export const logIn = createAsyncThunk<
    IUser,
    { email: string; password: string },
    { rejectValue: string }
>('auth/logIn', async (fields, { rejectWithValue }) => {
    const result = await authApi.logIn(fields)
    return result.success ? result.data : rejectWithValue(result.message)
})

export const signUp = createAsyncThunk<
    IUser,
    { name: string; email: string; password: string },
    { rejectValue: string }
>('auth/signUp', async (fields, { rejectWithValue }) => {
    const result = await authApi.signUp(fields)
    return result.success ? result.data : rejectWithValue(result.message)
})

export const logOut = createAsyncThunk<null, void, { rejectValue: string }>(
    'auth/logOut',
    async (_, { rejectWithValue }) => {
        const result = await authApi.logOut()
        return result.success ? null : rejectWithValue(result.message)
    }
)
