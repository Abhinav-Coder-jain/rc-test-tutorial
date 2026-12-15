'use client'

import { FormEvent, useState } from 'react'

import { useAppDispatch } from '@/redux/hooks'
import { createProject } from '@/redux/slice/projects/projectsThunk'
import { firstError, projectNameSchema } from '@/utils/validators'

export default function CreateProjectForm() {
    const dispatch = useAppDispatch()
    const [name, setName] = useState('')
    const [error, setError] = useState<string | null>(null)

    const handleSubmit = async (event: FormEvent) => {
        event.preventDefault()
        const validationError = firstError(projectNameSchema, name)
        if (validationError) {
            setError(validationError)
            return
        }
        setError(null)
        const result = await dispatch(createProject(name))
        if (result.meta.requestStatus === 'fulfilled') setName('')
    }

    return (
        <form onSubmit={handleSubmit} className="flex flex-col gap-1">
            <div className="flex gap-2">
                <input
                    aria-label="New project name"
                    placeholder="New project name"
                    value={name}
                    onChange={event => setName(event.target.value)}
                    className="flex-1 rounded border border-gray-300 px-3 py-2"
                />
                <button
                    type="submit"
                    className="rounded bg-blue-600 px-4 py-2 text-white">
                    Create
                </button>
            </div>
            {error && (
                <p role="alert" className="text-sm text-red-600">
                    {error}
                </p>
            )}
        </form>
    )
}
