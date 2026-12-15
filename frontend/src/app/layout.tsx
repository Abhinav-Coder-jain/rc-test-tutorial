import type { Metadata } from 'next'
import type { ReactNode } from 'react'

import StoreProvider from '@/redux/StoreProvider'

import './globals.css'

export const metadata: Metadata = {
    title: 'RC Test Tutorial'
}

export default function RootLayout({
    children
}: Readonly<{ children: ReactNode }>) {
    return (
        <html lang="en">
            <body className="min-h-screen bg-gray-50 text-gray-900 antialiased">
                <StoreProvider>{children}</StoreProvider>
            </body>
        </html>
    )
}
