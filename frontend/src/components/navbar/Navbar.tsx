'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'

import { useAppDispatch, useAppSelector } from '@/redux/hooks'
import { logOut } from '@/redux/slice/auth/authThunk'

export default function Navbar() {
    const dispatch = useAppDispatch()
    const router = useRouter()
    const user = useAppSelector(state => state.auth.user)

    const handleLogOut = async () => {
        await dispatch(logOut())
        router.push('/login')
    }

    return (
        <nav className="flex items-center justify-between border-b bg-white px-6 py-3">
            <Link href="/dashboard" className="font-semibold">
                RC Test Tutorial
            </Link>
            <div className="flex items-center gap-4 text-sm">
                {user && <span data-testid="current-user">{user.name}</span>}
                <button
                    onClick={handleLogOut}
                    className="text-gray-600 underline">
                    Log out
                </button>
            </div>
        </nav>
    )
}
