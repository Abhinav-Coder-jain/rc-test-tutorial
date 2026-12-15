import { screen } from '@testing-library/react'
import { http, HttpResponse } from 'msw'

import { api, server } from '../../../test/msw'
import {
    loggedInState,
    makeProject,
    renderWithStore
} from '../../../test/renderWithStore'
import { useAppSelector } from '@/redux/hooks'
import { IProject } from '@/types'

import ProjectCard from '../dashboard/ProjectCard'

// The dashboard passes the card a project from the store; do the same, so updates re-render it
function CardFromStore() {
    const project = useAppSelector(state => state.projects.items[0])
    return project ? <ProjectCard project={project} /> : <p>No project</p>
}

const renderCard = (project: IProject = makeProject()) =>
    renderWithStore(<CardFromStore />, loggedInState([project]))

describe('ProjectCard', () => {
    it('shows a draft without a "View site" link', () => {
        renderCard()

        expect(screen.getByTestId('project-name')).toHaveTextContent('Careers')
        expect(screen.getByText('/site/careers')).toBeInTheDocument()
        expect(screen.getByTestId('publish-status')).toHaveTextContent('Draft')
        expect(
            screen.queryByRole('link', { name: 'View site' })
        ).not.toBeInTheDocument()
    })

    it('links to the public site once published', () => {
        renderCard(makeProject({ isPublished: true }))

        expect(screen.getByTestId('publish-status')).toHaveTextContent(
            'Published'
        )
        expect(screen.getByRole('link', { name: 'View site' })).toHaveAttribute(
            'href',
            '/site/careers'
        )
    })

    it('publishes and unpublishes', async () => {
        let sentBody: unknown
        server.use(
            http.patch(api('/projects/p1/publish'), async ({ request }) => {
                sentBody = await request.json()
                return HttpResponse.json({
                    success: true,
                    data: makeProject({ isPublished: true })
                })
            })
        )
        const { user } = renderCard()

        await user.click(screen.getByRole('button', { name: 'Publish' }))

        expect(sentBody).toEqual({ isPublished: true })
        expect(screen.getByTestId('publish-status')).toHaveTextContent(
            'Published'
        )
        expect(
            screen.getByRole('button', { name: 'Unpublish' })
        ).toBeInTheDocument()
    })

    it('renames the project', async () => {
        server.use(
            http.patch(api('/projects/p1'), () =>
                HttpResponse.json({
                    success: true,
                    data: makeProject({ name: 'Jobs at Acme' })
                })
            )
        )
        const { user } = renderCard()

        await user.click(screen.getByRole('button', { name: 'Rename' }))
        await user.clear(screen.getByLabelText('Project name'))
        await user.type(screen.getByLabelText('Project name'), 'Jobs at Acme')
        await user.click(screen.getByRole('button', { name: 'Save' }))

        expect(screen.getByTestId('project-name')).toHaveTextContent(
            'Jobs at Acme'
        )
    })

    it('blocks a blank new name, and Cancel restores the old one', async () => {
        const { user } = renderCard()

        await user.click(screen.getByRole('button', { name: 'Rename' }))
        await user.clear(screen.getByLabelText('Project name'))
        await user.click(screen.getByRole('button', { name: 'Save' }))
        expect(screen.getByRole('alert')).toHaveTextContent('Name is required')

        await user.click(screen.getByRole('button', { name: 'Cancel' }))
        expect(screen.getByTestId('project-name')).toHaveTextContent('Careers')
    })

    it('needs a second click to delete; "Keep" backs out', async () => {
        const deleteCall = vi.fn(() => new HttpResponse(null, { status: 204 }))
        server.use(http.delete(api('/projects/p1'), deleteCall))
        const { user, store } = renderCard()

        await user.click(screen.getByRole('button', { name: 'Delete' }))
        await user.click(screen.getByRole('button', { name: 'Keep' }))
        expect(deleteCall).not.toHaveBeenCalled()

        await user.click(screen.getByRole('button', { name: 'Delete' }))
        await user.click(screen.getByRole('button', { name: 'Confirm delete' }))

        expect(deleteCall).toHaveBeenCalledTimes(1)
        expect(store.getState().projects.items).toEqual([])
    })
})
