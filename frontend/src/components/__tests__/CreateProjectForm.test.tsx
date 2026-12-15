import { screen } from '@testing-library/react'
import { http, HttpResponse } from 'msw'

import { api, server } from '../../../test/msw'
import {
    loggedInState,
    makeProject,
    renderWithStore
} from '../../../test/renderWithStore'
import CreateProjectForm from '../dashboard/CreateProjectForm'

describe('CreateProjectForm', () => {
    it('blocks a blank name without calling the server', async () => {
        const createCall = vi.fn()
        server.use(http.post(api('/projects'), createCall))
        const { user } = renderWithStore(<CreateProjectForm />, loggedInState())

        await user.type(screen.getByLabelText('New project name'), '   ')
        await user.click(screen.getByRole('button', { name: 'Create' }))

        expect(screen.getByRole('alert')).toHaveTextContent('Name is required')
        expect(createCall).not.toHaveBeenCalled()
    })

    it('adds the project to the store and clears the input', async () => {
        const created = makeProject({ id: 'new', name: 'Careers' })
        server.use(
            http.post(api('/projects'), () =>
                HttpResponse.json(
                    { success: true, data: created },
                    { status: 201 }
                )
            )
        )
        const { user, store } = renderWithStore(
            <CreateProjectForm />,
            loggedInState()
        )

        await user.type(screen.getByLabelText('New project name'), 'Careers')
        await user.click(screen.getByRole('button', { name: 'Create' }))

        expect(store.getState().projects.items).toEqual([created])
        expect(screen.getByLabelText('New project name')).toHaveValue('')
    })

    it('keeps the typed name when the server refuses (limit reached)', async () => {
        server.use(
            http.post(api('/projects'), () =>
                HttpResponse.json(
                    {
                        success: false,
                        message: 'You can have at most 5 projects'
                    },
                    { status: 403 }
                )
            )
        )
        const { user, store } = renderWithStore(
            <CreateProjectForm />,
            loggedInState()
        )

        await user.type(
            screen.getByLabelText('New project name'),
            'One too many'
        )
        await user.click(screen.getByRole('button', { name: 'Create' }))

        expect(store.getState().projects.error).toBe(
            'You can have at most 5 projects'
        )
        expect(screen.getByLabelText('New project name')).toHaveValue(
            'One too many'
        )
    })
})
