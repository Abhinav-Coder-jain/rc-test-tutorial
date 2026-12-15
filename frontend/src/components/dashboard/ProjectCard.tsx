'use client'

import Link from 'next/link'
import { useState } from 'react'

import { useAppDispatch } from '@/redux/hooks'
import {
    deleteProject,
    setPublished,
    updateProject
} from '@/redux/slice/projects/projectsThunk'
import { IProject } from '@/types'
import { firstError, projectNameSchema } from '@/utils/validators'

export default function ProjectCard({
    project
}: Readonly<{ project: IProject }>) {
    const dispatch = useAppDispatch()
    const [isRenaming, setIsRenaming] = useState(false)
    const [draftName, setDraftName] = useState(project.name)
    const [confirmingDelete, setConfirmingDelete] = useState(false)
    const [renameError, setRenameError] = useState<string | null>(null)

    const saveName = async () => {
        const validationError = firstError(projectNameSchema, draftName)
        if (validationError) {
            setRenameError(validationError)
            return
        }
        const result = await dispatch(
            updateProject({ id: project.id, name: draftName })
        )
        if (result.meta.requestStatus === 'fulfilled') {
            setIsRenaming(false)
            setRenameError(null)
        }
    }

    return (
        <li
            data-testid="project-card"
            // Stable handle for E2E: the route never changes, even while the name is being edited
            data-route={project.route}
            className="flex flex-col gap-3 rounded-lg bg-white p-4 shadow">
            <div className="flex items-start justify-between gap-4">
                {isRenaming ? (
                    <div className="flex flex-1 flex-col gap-1">
                        <div className="flex gap-2">
                            <input
                                aria-label="Project name"
                                value={draftName}
                                onChange={event =>
                                    setDraftName(event.target.value)
                                }
                                className="flex-1 rounded border border-gray-300 px-2 py-1"
                            />
                            <button
                                onClick={saveName}
                                className="text-sm text-blue-600">
                                Save
                            </button>
                            <button
                                onClick={() => {
                                    setIsRenaming(false)
                                    setDraftName(project.name)
                                    setRenameError(null)
                                }}
                                className="text-sm text-gray-500">
                                Cancel
                            </button>
                        </div>
                        {renameError && (
                            <p role="alert" className="text-sm text-red-600">
                                {renameError}
                            </p>
                        )}
                    </div>
                ) : (
                    <div>
                        <h2 className="font-medium" data-testid="project-name">
                            {project.name}
                        </h2>
                        <p className="text-sm text-gray-500">
                            /site/{project.route}
                        </p>
                    </div>
                )}
                <span
                    data-testid="publish-status"
                    className={`rounded-full px-2 py-0.5 text-xs ${
                        project.isPublished
                            ? 'bg-green-100 text-green-700'
                            : 'bg-gray-100 text-gray-600'
                    }`}>
                    {project.isPublished ? 'Published' : 'Draft'}
                </span>
            </div>

            <div className="flex flex-wrap gap-3 text-sm">
                {!isRenaming && (
                    <button
                        onClick={() => setIsRenaming(true)}
                        className="text-blue-600">
                        Rename
                    </button>
                )}
                <Link
                    href={`/projects/${project.id}`}
                    className="text-blue-600">
                    Edit content
                </Link>
                <button
                    onClick={() =>
                        dispatch(
                            setPublished({
                                id: project.id,
                                isPublished: !project.isPublished
                            })
                        )
                    }
                    className="text-blue-600">
                    {project.isPublished ? 'Unpublish' : 'Publish'}
                </button>
                {project.isPublished && (
                    <Link
                        href={`/site/${project.route}`}
                        target="_blank"
                        className="text-blue-600">
                        View site
                    </Link>
                )}
                {confirmingDelete ? (
                    <>
                        <button
                            onClick={() => dispatch(deleteProject(project.id))}
                            className="text-red-600">
                            Confirm delete
                        </button>
                        <button
                            onClick={() => setConfirmingDelete(false)}
                            className="text-gray-500">
                            Keep
                        </button>
                    </>
                ) : (
                    <button
                        onClick={() => setConfirmingDelete(true)}
                        className="text-red-600">
                        Delete
                    </button>
                )}
            </div>
        </li>
    )
}
