import { notFound } from 'next/navigation'

import { IPublicSite } from '@/types'

// Rendered on the server for every request, so publish/unpublish shows up immediately
export const dynamic = 'force-dynamic'

const BACKEND_URL = process.env.BACKEND_URL || 'http://localhost:4000'

async function getSite(route: string): Promise<IPublicSite | null> {
    const response = await fetch(
        `${BACKEND_URL}/api/sites/${encodeURIComponent(route)}`,
        {
            cache: 'no-store'
        }
    )
    if (!response.ok) return null
    const body = (await response.json()) as { data: IPublicSite }
    return body.data
}

export default async function PublicSitePage({
    params
}: Readonly<{ params: Promise<{ route: string }> }>) {
    const { route } = await params
    const site = await getSite(route)
    if (!site) notFound()

    return (
        <main className="mx-auto flex max-w-2xl flex-col gap-4 p-10">
            <p className="text-sm uppercase tracking-wide text-gray-500">
                {site.name}
            </p>
            <h1 className="text-4xl font-bold" data-testid="site-headline">
                {site.content.headline || site.name}
            </h1>
            <p
                className="whitespace-pre-line text-lg text-gray-700"
                data-testid="site-body">
                {site.content.body}
            </p>
        </main>
    )
}
