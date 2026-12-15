import { createAsyncThunk } from '@reduxjs/toolkit'

import * as projectsApi from '@/apiCalls/projects'
import { IProject, IProjectContent } from '@/types'

type Rejection = { rejectValue: string }

export const fetchProjects = createAsyncThunk<IProject[], void, Rejection>(
    'projects/fetchAll',
    async (_, { rejectWithValue }) => {
        const result = await projectsApi.getProjects()
        return result.success ? result.data : rejectWithValue(result.message)
    }
)

export const createProject = createAsyncThunk<IProject, string, Rejection>(
    'projects/create',
    async (name, { rejectWithValue }) => {
        const result = await projectsApi.createProject(name)
        return result.success ? result.data : rejectWithValue(result.message)
    }
)

export const updateProject = createAsyncThunk<
    IProject,
    { id: string; name?: string; content?: IProjectContent },
    Rejection
>('projects/update', async ({ id, ...update }, { rejectWithValue }) => {
    const result = await projectsApi.updateProject(id, update)
    return result.success ? result.data : rejectWithValue(result.message)
})

export const setPublished = createAsyncThunk<
    IProject,
    { id: string; isPublished: boolean },
    Rejection
>('projects/setPublished', async ({ id, isPublished }, { rejectWithValue }) => {
    const result = await projectsApi.setPublished(id, isPublished)
    return result.success ? result.data : rejectWithValue(result.message)
})

export const deleteProject = createAsyncThunk<string, string, Rejection>(
    'projects/delete',
    async (id, { rejectWithValue }) => {
        const result = await projectsApi.deleteProject(id)
        return result.success ? result.data : rejectWithValue(result.message)
    }
)
