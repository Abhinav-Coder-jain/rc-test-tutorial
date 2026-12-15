import { createSlice, PayloadAction } from '@reduxjs/toolkit'

import { IProject } from '@/types'

import { logOut } from '../auth/authThunk'
import {
    createProject,
    deleteProject,
    fetchProjects,
    setPublished,
    updateProject
} from './projectsThunk'

export interface ProjectsState {
    items: IProject[]
    status: 'idle' | 'loading' | 'ready' | 'failed'
    /** Last failed action's message, shown above the list */
    error: string | null
}

export const initialProjectsState: ProjectsState = {
    items: [],
    status: 'idle',
    error: null
}

const replaceProject = (
    state: ProjectsState,
    action: PayloadAction<IProject>
) => {
    const index = state.items.findIndex(
        project => project.id === action.payload.id
    )
    if (index !== -1) state.items[index] = action.payload
    state.error = null
}

const setError = (state: ProjectsState, action: { payload?: string }) => {
    state.error = action.payload ?? 'Something went wrong. Please try again.'
}

const projectsSlice = createSlice({
    name: 'projects',
    initialState: initialProjectsState,
    reducers: {
        clearProjectsError: state => {
            state.error = null
        }
    },
    extraReducers: builder => {
        builder
            .addCase(fetchProjects.pending, state => {
                state.status = 'loading'
            })
            .addCase(fetchProjects.fulfilled, (state, action) => {
                state.items = action.payload
                state.status = 'ready'
                state.error = null
            })
            .addCase(fetchProjects.rejected, (state, action) => {
                state.status = 'failed'
                setError(state, action)
            })
            .addCase(createProject.fulfilled, (state, action) => {
                state.items.unshift(action.payload)
                state.error = null
            })
            .addCase(createProject.rejected, setError)
            .addCase(updateProject.fulfilled, replaceProject)
            .addCase(updateProject.rejected, setError)
            .addCase(setPublished.fulfilled, replaceProject)
            .addCase(setPublished.rejected, setError)
            .addCase(deleteProject.fulfilled, (state, action) => {
                state.items = state.items.filter(
                    project => project.id !== action.payload
                )
                state.error = null
            })
            .addCase(deleteProject.rejected, setError)
            // Next user on this tab must not see the previous user's projects
            .addCase(logOut.fulfilled, () => initialProjectsState)
    }
})

export const { clearProjectsError } = projectsSlice.actions
export default projectsSlice.reducer
