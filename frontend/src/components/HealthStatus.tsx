'use client'

import { useEffect, useState } from 'react'

import apiClient from '@/config/axiosClient'

type Status = 'checking' | 'ok' | 'down'

export default function HealthStatus() {
    const [status, setStatus] = useState<Status>('checking')

    useEffect(() => {
        apiClient
            .get('/health')
            .then(() => setStatus('ok'))
            .catch(() => setStatus('down'))
    }, [])

    const color = {
        checking: 'bg-gray-400',
        ok: 'bg-green-500',
        down: 'bg-red-500'
    }[status]

    return (
        <p
            className="flex items-center gap-2 text-sm"
            data-testid="backend-status">
            <span
                className={`inline-block h-2.5 w-2.5 rounded-full ${color}`}
            />
            Backend: {status}
        </p>
    )
}
