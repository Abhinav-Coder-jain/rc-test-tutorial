import request from 'supertest'

import { createApp } from '../../src/app'

/** The real Express app: every route, middleware, service and repository. */
export const app = createApp('http://localhost:3000')

let userCount = 0

/**
 * Signs up a fresh user and returns a supertest "agent": like a browser tab,
 * it keeps the login cookie and sends it with every following request.
 */
export const signedInAgent = async (name = 'Test User') => {
    const agent = request.agent(app)
    const email = `user${++userCount}@example.com`
    await agent
        .post('/api/users/signup')
        .send({ name, email, password: 'password123' })
        .expect(201)
    return { agent, email }
}

/** Creates a project as the given agent and returns its JSON. */
export const createProject = async (
    agent: ReturnType<typeof request.agent>,
    name: string
) => {
    const response = await agent
        .post('/api/projects')
        .send({ name })
        .expect(201)
    return response.body.data as { id: string; route: string; name: string }
}
