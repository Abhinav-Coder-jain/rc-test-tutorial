import request from 'supertest'

import { ProjectModel } from '../../src/api/models/project.model'
import { MAX_PROJECTS_PER_USER } from '../../src/api/services/project.service'
import { useTestDatabase } from './db'
import { app, createProject, signedInAgent } from './helpers'

useTestDatabase()

describe('login is required', () => {
    it.each([
        ['get', '/api/projects'],
        ['post', '/api/projects'],
        ['patch', '/api/projects/507f191e810c19729de860ea'],
        ['delete', '/api/projects/507f191e810c19729de860ea']
    ] as const)('%s %s answers 401 without a cookie', async (method, path) => {
        await request(app)[method](path).expect(401)
    })
})

describe('create and list', () => {
    it('creates a draft project with a route made from its name', async () => {
        const { agent } = await signedInAgent()

        const response = await agent
            .post('/api/projects')
            .send({ name: 'My Careers' })
            .expect(201)

        expect(response.body.data).toMatchObject({
            name: 'My Careers',
            route: 'my-careers',
            isPublished: false,
            content: { headline: '', body: '' }
        })
    })

    it("lists only the user's own projects, newest first", async () => {
        const { agent: asha } = await signedInAgent('Asha')
        const { agent: bob } = await signedInAgent('Bob')
        await createProject(asha, 'First')
        await createProject(asha, 'Second')
        await createProject(bob, 'Bob site')

        const response = await asha.get('/api/projects').expect(200)

        expect(
            response.body.data.map((project: { name: string }) => project.name)
        ).toEqual(['Second', 'First'])
    })

    it('gives a unique route even when DIFFERENT users pick the same name', async () => {
        const { agent: asha } = await signedInAgent('Asha')
        const { agent: bob } = await signedInAgent('Bob')

        const first = await createProject(asha, 'Careers')
        const second = await createProject(bob, 'Careers')

        expect(first.route).toBe('careers')
        expect(second.route).toBe('careers-2')
    })

    it(`refuses project number ${MAX_PROJECTS_PER_USER + 1} and saves nothing`, async () => {
        const { agent } = await signedInAgent()
        for (let i = 1; i <= MAX_PROJECTS_PER_USER; i++) {
            await createProject(agent, `Project ${i}`)
        }

        const response = await agent
            .post('/api/projects')
            .send({ name: 'One too many' })
            .expect(403)

        expect(response.body.message).toBe(
            `You can have at most ${MAX_PROJECTS_PER_USER} projects`
        )
        expect(await ProjectModel.countDocuments()).toBe(MAX_PROJECTS_PER_USER)
    })

    it('answers 400 for a blank name', async () => {
        const { agent } = await signedInAgent()

        const response = await agent
            .post('/api/projects')
            .send({ name: '   ' })
            .expect(400)

        expect(response.body.message).toBe('Name is required')
    })
})

describe('update', () => {
    it('renames and edits content, but keeps the route so links never break', async () => {
        const { agent } = await signedInAgent()
        const project = await createProject(agent, 'Careers')

        await agent
            .patch(`/api/projects/${project.id}`)
            .send({
                name: 'Jobs at Acme',
                content: { headline: 'Join us', body: 'We are hiring' }
            })
            .expect(200)

        const saved = await ProjectModel.findById(project.id)
        expect(saved).toMatchObject({
            name: 'Jobs at Acme',
            route: 'careers',
            content: { headline: 'Join us', body: 'We are hiring' }
        })
    })

    it.each([
        [
            'an invalid id',
            '/api/projects/not-an-id',
            { name: 'x' },
            'Invalid project id'
        ],
        ['an empty body', null, {}, 'Nothing to update']
    ])('answers 400 for %s', async (_label, path, body, message) => {
        const { agent } = await signedInAgent()
        const project = await createProject(agent, 'Careers')

        const response = await agent
            .patch(path ?? `/api/projects/${project.id}`)
            .send(body)
            .expect(400)

        expect(response.body.message).toBe(message)
    })
})

describe("another user's project", () => {
    it('cannot be renamed, published or deleted (404), and stays untouched', async () => {
        const { agent: owner } = await signedInAgent('Owner')
        const { agent: intruder } = await signedInAgent('Intruder')
        const project = await createProject(owner, 'Private')

        await intruder
            .patch(`/api/projects/${project.id}`)
            .send({ name: 'Hacked' })
            .expect(404)
        await intruder
            .patch(`/api/projects/${project.id}/publish`)
            .send({ isPublished: true })
            .expect(404)
        await intruder.delete(`/api/projects/${project.id}`).expect(404)

        const saved = await ProjectModel.findById(project.id)
        expect(saved).toMatchObject({ name: 'Private', isPublished: false })
    })
})

describe('delete', () => {
    it('removes the project; deleting it again answers 404', async () => {
        const { agent } = await signedInAgent()
        const project = await createProject(agent, 'Temporary')

        await agent.delete(`/api/projects/${project.id}`).expect(204)

        expect(await ProjectModel.findById(project.id)).toBeNull()
        await agent.delete(`/api/projects/${project.id}`).expect(404)
    })
})
