import Link from 'next/link'

import HealthStatus from '@/components/HealthStatus'

export default function HomePage() {
    return (
        <main className="mx-auto flex max-w-xl flex-col gap-4 p-10">
            <h1 className="text-2xl font-semibold">RC Test Tutorial</h1>
            <p className="text-gray-600">
                A mini studio used to practise unit, integration and E2E testing
                with CI/CD.
            </p>
            <div className="flex gap-3">
                <Link
                    href="/signup"
                    className="rounded bg-blue-600 px-4 py-2 text-white">
                    Sign up
                </Link>
                <Link
                    href="/login"
                    className="rounded border border-gray-300 px-4 py-2">
                    Log in
                </Link>
            </div>
            <HealthStatus />
        </main>
    )
}
