'use client'

import { useRouter } from 'next/navigation'
import { useEffect } from 'react'

import { useAppDispatch, useAppSelector } from '@/redux/hooks'
import { fetchCurrentUser } from '@/redux/slice/auth/authThunk'

/** Loads the logged-in user once; sends the visitor to /login if the cookie is missing or expired. */
export default function useRequireUser() {
    const dispatch = useAppDispatch()
    const router = useRouter()
    const status = useAppSelector(state => state.auth.status)

    useEffect(() => {
        if (status === 'unknown') dispatch(fetchCurrentUser())
        if (status === 'anonymous') router.replace('/login')
    }, [status, dispatch, router])

    return status === 'authenticated'
}
