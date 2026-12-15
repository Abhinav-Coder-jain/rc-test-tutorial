'use client'

import Link from 'next/link'
import { useParams } from 'next/navigation'
import { FormEvent, useEffect, useState } from 'react'

import Navbar from '@/components/navbar/Navbar'
import useRequireUser from '@/hooks/useRequireUser'
import { useAppDispatch, useAppSelector } from '@/redux/hooks'
import {
    fetchProjects,
    updateProject
} from '@/redux/slice/projects/projectsThunk'

export default function ProjectEditorPage() {
    const isLoggedIn = useRequireUser()
    const dispatch = useAppDispatch()
    const { id } = useParams<{ id: string }>()
    const { items, status } = useAppSelector(state => state.projects)
    const project = items.find(item => item.id === id)

    const [headline, setHeadline] = useState('')
    const [body, setBody] = useState('')
    const [saved, setSaved] = useState(false)

    // Opening this page directly (not from the dashboard) needs the list loaded first
    useEffect(() => {
        if (isLoggedIn && status === 'idle') dispatch(fetchProjects())
    }, [isLoggedIn, status, dispatch])

    useEffect(() => {
        if (project) {
            setHeadline(project.content.headline)
            setBody(project.content.body)
        }
    }, [project?.id]) // eslint-disable-line react-hooks/exhaustive-deps -- fill the form once per project

    if (!isLoggedIn) return null

    const handleSave = async (event: FormEvent) => {
        event.preventDefault()
        const result = await dispatch(
            updateProject({ id, content: { headline, body } })
        )
        setSaved(result.meta.requestStatus === 'fulfilled')
    }

    return (
        <>
            <Navbar />
            <main className="mx-auto flex max-w-2xl flex-col gap-4 p-6">
                <Link href="/dashboard" className="text-sm text-blue-600">
                    ← Back to projects
                </Link>
                {!project && status === 'ready' && <p>Project not found.</p>}
                {project && (
                    <form onSubmit={handleSave} className="flex flex-col gap-4">
                        <h1 className="text-2xl font-semibold">
                            {project.name}
                        </h1>
                        <label className="flex flex-col gap-1 text-sm">
                            Headline
                            <input
                                name="headline"
                                value={headline}
                                onChange={event => {
                                    setHeadline(event.target.value)
                                    setSaved(false)
                                }}
                                className="rounded border border-gray-300 px-3 py-2"
                            />
                        </label>
                        <label className="flex flex-col gap-1 text-sm">
                            Body
                            <textarea
                                name="body"
                                rows={6}
                                value={body}
                                onChange={event => {
                                    setBody(event.target.value)
                                    setSaved(false)
                                }}
                                className="rounded border border-gray-300 px-3 py-2"
                            />
                        </label>
                        <div className="flex items-center gap-3">
                            <button
                                type="submit"
                                className="rounded bg-blue-600 px-4 py-2 text-white">
                                Save
                            </button>
                            {saved && (
                                <span
                                    role="status"
                                    className="text-sm text-green-700">
                                    Saved
                                </span>
                            )}
                        </div>
                    </form>
                )}
            </main>
        </>
    )
}
