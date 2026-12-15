import HealthStatus from '@/components/HealthStatus'

export default function HomePage() {
    return (
        <main className="mx-auto flex max-w-xl flex-col gap-4 p-10">
            <h1 className="text-2xl font-semibold">RC Test Tutorial</h1>
            <p className="text-gray-600">
                A mini studio used to practise unit, integration and E2E testing with CI/CD.
            </p>
            <HealthStatus />
        </main>
    )
}
