import apiClient from '@/config/axiosClient'
import { IProject, IProjectContent } from '@/types'

import { request } from './request'

export const getProjects = () =>
    request<IProject[]>(() => apiClient.get('/projects'))

export const createProject = (name: string) =>
    request<IProject>(() => apiClient.post('/projects', { name }))

export const updateProject = (
    id: string,
    update: { name?: string; content?: IProjectContent }
) => request<IProject>(() => apiClient.patch(`/projects/${id}`, update))

export const setPublished = (id: string, isPublished: boolean) =>
    request<IProject>(() =>
        apiClient.patch(`/projects/${id}/publish`, { isPublished })
    )

// DELETE answers 204 with no body, so return the id the caller already has
export const deleteProject = (id: string) =>
    request<string>(async () => {
        await apiClient.delete(`/projects/${id}`)
        return { data: { data: id } }
    })
