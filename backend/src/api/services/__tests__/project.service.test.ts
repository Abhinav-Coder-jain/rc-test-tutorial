import projectRepository from '../../repositories/project.repository'
import { CustomError } from '../../utils/custom-error'
import * as projectService from '../project.service'

// Replace the real repository (which talks to MongoDB) with fakes we control.
// This makes it a UNIT test: only the service's own rules run, no database at all.
jest.mock('../../repositories/project.repository')
const repo = jest.mocked(projectRepository)

const OWNER = '507f191e810c19729de860aa'
const PROJECT_ID = '507f191e810c19729de860bb'
// The service only passes these through, so a plain object is enough
const project = { id: PROJECT_ID, name: 'Careers', route: 'careers' } as never

describe('generateUniqueRoute', () => {
    it('uses the slug of the name when it is free', async () => {
        repo.routeExists.mockResolvedValue(false)

        await expect(
            projectService.generateUniqueRoute('My Careers')
        ).resolves.toBe('my-careers')
    })

    it('adds -2, -3… until it finds a free route', async () => {
        // "my-careers" taken, "my-careers-2" taken, "my-careers-3" free
        repo.routeExists
            .mockResolvedValueOnce(true)
            .mockResolvedValueOnce(true)
            .mockResolvedValueOnce(false)

        await expect(
            projectService.generateUniqueRoute('My Careers')
        ).resolves.toBe('my-careers-3')
        expect(repo.routeExists).toHaveBeenNthCalledWith(2, 'my-careers-2')
    })

    it('falls back to "site" when the name has no usable characters', async () => {
        repo.routeExists.mockResolvedValue(false)

        await expect(projectService.generateUniqueRoute('!!!')).resolves.toBe(
            'site'
        )
    })
})

describe('createProject', () => {
    it('creates the project with a generated route when under the limit', async () => {
        repo.countByOwner.mockResolvedValue(2)
        repo.routeExists.mockResolvedValue(false)
        repo.create.mockResolvedValue(project)

        await expect(
            projectService.createProject(OWNER, 'Careers')
        ).resolves.toBe(project)
        expect(repo.create).toHaveBeenCalledWith({
            name: 'Careers',
            route: 'careers',
            ownerId: OWNER
        })
    })

    it(`refuses the ${projectService.MAX_PROJECTS_PER_USER + 1}th project with 403`, async () => {
        repo.countByOwner.mockResolvedValue(
            projectService.MAX_PROJECTS_PER_USER
        )

        const attempt = projectService.createProject(OWNER, 'One too many')

        await expect(attempt).rejects.toThrow(CustomError)
        await expect(attempt).rejects.toMatchObject({ statusCode: 403 })
        expect(repo.create).not.toHaveBeenCalled()
    })
})

describe('owner-only actions', () => {
    it('updateProject returns the updated project', async () => {
        repo.updateOwned.mockResolvedValue(project)

        await expect(
            projectService.updateProject(OWNER, PROJECT_ID, {
                name: 'New name'
            })
        ).resolves.toBe(project)
        expect(repo.updateOwned).toHaveBeenCalledWith(PROJECT_ID, OWNER, {
            name: 'New name'
        })
    })

    it('setPublished passes only the publish flag', async () => {
        repo.updateOwned.mockResolvedValue(project)

        await projectService.setPublished(OWNER, PROJECT_ID, true)

        expect(repo.updateOwned).toHaveBeenCalledWith(PROJECT_ID, OWNER, {
            isPublished: true
        })
    })

    it('deleteProject resolves when the project was deleted', async () => {
        repo.deleteOwned.mockResolvedValue(project)

        await expect(
            projectService.deleteProject(OWNER, PROJECT_ID)
        ).resolves.toBeUndefined()
    })

    // The repository returns null both for "doesn't exist" and "belongs to someone else"
    it.each([
        [
            'updateProject',
            () => projectService.updateProject(OWNER, PROJECT_ID, { name: 'x' })
        ],
        [
            'setPublished',
            () => projectService.setPublished(OWNER, PROJECT_ID, true)
        ],
        ['deleteProject', () => projectService.deleteProject(OWNER, PROJECT_ID)]
    ])(
        '%s answers 404 for a project the user does not own',
        async (_name, action) => {
            repo.updateOwned.mockResolvedValue(null)
            repo.deleteOwned.mockResolvedValue(null)

            await expect(action()).rejects.toMatchObject({
                statusCode: 404,
                message: 'Project not found'
            })
        }
    )
})

describe('listProjects', () => {
    it("returns the owner's projects", async () => {
        repo.findByOwner.mockResolvedValue([project] as never)

        await expect(projectService.listProjects(OWNER)).resolves.toEqual([
            project
        ])
        expect(repo.findByOwner).toHaveBeenCalledWith(OWNER)
    })
})

describe('getPublishedSite', () => {
    it('returns only public fields (no owner id)', async () => {
        repo.findPublishedByRoute.mockResolvedValue({
            name: 'Careers',
            route: 'careers',
            content: { headline: 'Join us', body: 'Text' },
            ownerId: OWNER,
            isPublished: true
        } as never)

        await expect(
            projectService.getPublishedSite('careers')
        ).resolves.toEqual({
            name: 'Careers',
            route: 'careers',
            content: { headline: 'Join us', body: 'Text' }
        })
    })

    it('answers 404 when the site is missing or unpublished', async () => {
        repo.findPublishedByRoute.mockResolvedValue(null)

        await expect(
            projectService.getPublishedSite('careers')
        ).rejects.toMatchObject({
            statusCode: 404,
            message: 'Site not found'
        })
    })
})
