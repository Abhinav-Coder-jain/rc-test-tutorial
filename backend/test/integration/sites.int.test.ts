import request from 'supertest'

import { useTestDatabase } from './db'
import { app, createProject, signedInAgent } from './helpers'

useTestDatabase()

const publish = (
    agent: Awaited<ReturnType<typeof signedInAgent>>['agent'],
    id: string,
    isPublished: boolean
) =>
    agent.patch(`/api/projects/${id}/publish`).send({ isPublished }).expect(200)

describe('GET /api/sites/:route (public, no login)', () => {
    it('hides a draft site', async () => {
        const { agent } = await signedInAgent()
        const project = await createProject(agent, 'Careers')

        await request(app).get(`/api/sites/${project.route}`).expect(404)
    })

    it('shows a published site to anyone, without private fields', async () => {
        const { agent } = await signedInAgent()
        const project = await createProject(agent, 'Careers')
        await agent
            .patch(`/api/projects/${project.id}`)
            .send({ content: { headline: 'Join us', body: 'We are hiring' } })
            .expect(200)
        await publish(agent, project.id, true)

        const response = await request(app)
            .get('/api/sites/careers')
            .expect(200)

        expect(response.body.data).toEqual({
            name: 'Careers',
            route: 'careers',
            content: { headline: 'Join us', body: 'We are hiring' }
        })
    })

    it('hides the site again after unpublishing', async () => {
        const { agent } = await signedInAgent()
        const project = await createProject(agent, 'Careers')
        await publish(agent, project.id, true)
        await publish(agent, project.id, false)

        await request(app).get('/api/sites/careers').expect(404)
    })

    it('keeps serving the same URL after a rename', async () => {
        const { agent } = await signedInAgent()
        const project = await createProject(agent, 'Careers')
        await publish(agent, project.id, true)
        await agent
            .patch(`/api/projects/${project.id}`)
            .send({ name: 'Jobs' })
            .expect(200)

        const response = await request(app)
            .get('/api/sites/careers')
            .expect(200)

        expect(response.body.data.name).toBe('Jobs')
    })

    it('answers 400 for a route with invalid characters', async () => {
        await request(app).get('/api/sites/Not_Valid').expect(400)
    })
})
