import request from 'supertest'

import { UserModel } from '../../src/api/models/user.model'
import { useTestDatabase } from './db'
import { app } from './helpers'

useTestDatabase()

const newUser = {
    name: 'Asha',
    email: 'Asha@Example.com',
    password: 'password123'
}

describe('POST /api/users/signup', () => {
    it('creates the user and logs them in with an httpOnly cookie', async () => {
        const response = await request(app)
            .post('/api/users/signup')
            .send(newUser)
            .expect(201)

        expect(response.body.data).toMatchObject({
            name: 'Asha',
            email: 'asha@example.com'
        })
        const cookie = String(response.headers['set-cookie'])
        expect(cookie).toMatch(/^token=/)
        expect(cookie).toContain('HttpOnly')
        expect(cookie).toContain('SameSite=Lax')
    })

    it('never sends the password hash back', async () => {
        const response = await request(app)
            .post('/api/users/signup')
            .send(newUser)
            .expect(201)

        expect(JSON.stringify(response.body)).not.toContain('password')
    })

    it('stores a bcrypt hash, not the plain password', async () => {
        await request(app).post('/api/users/signup').send(newUser).expect(201)

        const stored = await UserModel.findOne({
            email: 'asha@example.com'
        }).select('+passwordHash')
        expect(stored?.passwordHash).not.toBe('password123')
        expect(stored?.passwordHash).toMatch(/^\$2[aby]\$/)
    })

    it('answers 409 for an email that is already registered (any letter case)', async () => {
        await request(app).post('/api/users/signup').send(newUser).expect(201)

        const response = await request(app)
            .post('/api/users/signup')
            .send({ ...newUser, email: 'ASHA@example.com' })
            .expect(409)

        expect(response.body.message).toBe(
            'An account with this email already exists'
        )
        expect(await UserModel.countDocuments()).toBe(1)
    })

    it('answers 400 for invalid input and creates nothing', async () => {
        await request(app)
            .post('/api/users/signup')
            .send({ ...newUser, password: 'short' })
            .expect(400)

        expect(await UserModel.countDocuments()).toBe(0)
    })
})

describe('login → current user → logout', () => {
    beforeEach(async () => {
        await request(app).post('/api/users/signup').send(newUser).expect(201)
    })

    it('works end to end with the cookie', async () => {
        const browser = request.agent(app)

        await browser
            .post('/api/users/login')
            .send({ email: 'asha@example.com', password: 'password123' })
            .expect(200)
        const current = await browser.get('/api/users/current').expect(200)
        expect(current.body.data.email).toBe('asha@example.com')

        await browser.post('/api/users/logout').expect(200)
        await browser.get('/api/users/current').expect(401)
    })

    it('answers 401 for a wrong password', async () => {
        const response = await request(app)
            .post('/api/users/login')
            .send({ email: 'asha@example.com', password: 'wrong-password' })
            .expect(401)

        expect(response.headers['set-cookie']).toBeUndefined()
    })

    it('answers 401 for /current without a cookie', async () => {
        await request(app).get('/api/users/current').expect(401)
    })

    it('answers 401 for /current when the account was deleted after login', async () => {
        const browser = request.agent(app)
        await browser
            .post('/api/users/login')
            .send({ email: 'asha@example.com', password: 'password123' })
            .expect(200)

        await UserModel.deleteMany({})

        await browser.get('/api/users/current').expect(401)
    })
})
