import apiClient from '@/config/axiosClient'
import { IUser } from '@/types'

import { request } from './request'

export const signUp = (fields: {
    name: string
    email: string
    password: string
}) => request<IUser>(() => apiClient.post('/users/signup', fields))

export const logIn = (fields: { email: string; password: string }) =>
    request<IUser>(() => apiClient.post('/users/login', fields))

export const logOut = () => request<null>(() => apiClient.post('/users/logout'))

export const getCurrentUser = () =>
    request<IUser>(() => apiClient.get('/users/current'))
