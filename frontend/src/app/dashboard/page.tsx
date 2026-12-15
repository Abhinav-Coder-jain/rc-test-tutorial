'use client'

import { useEffect } from 'react'

import CreateProjectForm from '@/components/dashboard/CreateProjectForm'
import ProjectCard from '@/components/dashboard/ProjectCard'
import Navbar from '@/components/navbar/Navbar'
import useRequireUser from '@/hooks/useRequireUser'
import { useAppDispatch, useAppSelector } from '@/redux/hooks'
import { fetchProjects } from '@/redux/slice/projects/projectsThunk'

export default function DashboardPage() {
    const isLoggedIn = useRequireUser()
    const dispatch = useAppDispatch()
    const { items, status, error } = useAppSelector(state => state.projects)

    useEffect(() => {
        if (isLoggedIn) dispatch(fetchProjects())
    }, [isLoggedIn, dispatch])

    if (!isLoggedIn) return null

    return (
        <>
            <Navbar />
            <main className="mx-auto flex max-w-2xl flex-col gap-6 p-6">
                <h1 className="text-2xl font-semibold">Your projects</h1>
                <CreateProjectForm />
                {error && (
                    <p
                        role="alert"
                        className="rounded bg-red-50 p-3 text-sm text-red-700">
                        {error}
                    </p>
                )}
                {status === 'loading' && (
                    <p className="text-gray-500">Loading…</p>
                )}
                {status === 'ready' && items.length === 0 && (
                    <p className="text-gray-500" data-testid="empty-state">
                        No projects yet. Create your first one above.
                    </p>
                )}
                <ul className="flex flex-col gap-3">
                    {items.map(project => (
                        <ProjectCard key={project.id} project={project} />
                    ))}
                </ul>
            </main>
        </>
    )
}
