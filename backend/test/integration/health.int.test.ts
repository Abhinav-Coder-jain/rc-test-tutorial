import request from 'supertest'

import { useTestDatabase } from './db'
import { app } from './helpers'

useTestDatabase()

describe('GET /api/health', () => {
    it('reports ok when the database is connected', async () => {
        const response = await request(app).get('/api/health').expect(200)

        expect(response.body).toEqual({
            success: true,
            data: { status: 'ok', database: 'up' }
        })
    })
})

describe('unknown routes', () => {
    it('answer 404 JSON instead of an HTML error page', async () => {
        const response = await request(app)
            .get('/api/does-not-exist')
            .expect(404)

        expect(response.body).toEqual({
            success: false,
            message: 'Route not found'
        })
    })
})
