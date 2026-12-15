import { http, HttpResponse } from 'msw'

import { api, server } from '../../../../test/msw'
import { makeProject } from '../../../../test/renderWithStore'
import { makeStore } from '../../store/store'
import { logOut } from '../auth/authThunk'
import reducer, {
    clearProjectsError,
    initialProjectsState,
    ProjectsState
} from '../projects/projectsSlice'
import {
    createProject,
    deleteProject,
    fetchProjects,
    setPublished,
    updateProject
} from '../projects/projectsThunk'

const first = makeProject({ id: 'p1', name: 'First' })
const second = makeProject({ id: 'p2', name: 'Second' })
const withItems = (items = [first, second]): ProjectsState => ({
    ...initialProjectsState,
    items,
    status: 'ready'
})

// Reducers are pure functions: (old state, action) → new state. No store, no network.
describe('projects reducer', () => {
    it('puts a new project at the top of the list', () => {
        const created = makeProject({ id: 'p3', name: 'Newest' })

        const state = reducer(
            withItems(),
            createProject.fulfilled(created, 'req', 'Newest')
        )

        expect(state.items.map(p => p.id)).toEqual(['p3', 'p1', 'p2'])
    })

    it('replaces an updated project in place', () => {
        const renamed = { ...first, name: 'Renamed' }

        const state = reducer(
            withItems(),
            updateProject.fulfilled(renamed, 'req', { id: 'p1' })
        )

        expect(state.items.map(p => p.name)).toEqual(['Renamed', 'Second'])
    })

    it('ignores an update for a project that is not in the list', () => {
        const stranger = makeProject({ id: 'nope' })

        const state = reducer(
            withItems(),
            setPublished.fulfilled(stranger, 'req', {
                id: 'nope',
                isPublished: true
            })
        )

        expect(state.items).toEqual([first, second])
    })

    it('removes a deleted project', () => {
        const state = reducer(
            withItems(),
            deleteProject.fulfilled('p1', 'req', 'p1')
        )

        expect(state.items).toEqual([second])
    })

    it('stores the error message of a failed action, and clears it on request', () => {
        const failed = reducer(
            withItems(),
            createProject.rejected(
                null,
                'req',
                'x',
                'You can have at most 5 projects'
            )
        )
        expect(failed.error).toBe('You can have at most 5 projects')

        expect(reducer(failed, clearProjectsError()).error).toBeNull()
    })

    it('uses a fallback message when a failure has none', () => {
        const state = reducer(
            withItems(),
            deleteProject.rejected(new Error('boom'), 'req', 'p1')
        )

        expect(state.error).toBe('Something went wrong. Please try again.')
    })

    it('forgets all projects on logout, so the next user on this tab sees none', () => {
        const state = reducer(withItems(), logOut.fulfilled(null, 'req'))

        expect(state).toEqual(initialProjectsState)
    })
})

// Thunks talk to the (fake) backend and then update the store
describe('fetchProjects thunk', () => {
    it('loads the list into the store', async () => {
        server.use(
            http.get(api('/projects'), () =>
                HttpResponse.json({ success: true, data: [first] })
            )
        )
        const store = makeStore()

        const pending = store.dispatch(fetchProjects())
        expect(store.getState().projects.status).toBe('loading')
        await pending

        expect(store.getState().projects).toMatchObject({
            status: 'ready',
            items: [first],
            error: null
        })
    })

    it('marks the list as failed with the backend message', async () => {
        server.use(
            http.get(api('/projects'), () =>
                HttpResponse.json(
                    { success: false, message: 'Please log in' },
                    { status: 401 }
                )
            )
        )
        const store = makeStore()

        await store.dispatch(fetchProjects())

        expect(store.getState().projects).toMatchObject({
            status: 'failed',
            error: 'Please log in'
        })
    })
})
