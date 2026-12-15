import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'

import userRepository from '../../repositories/user.repository'
import * as authService from '../auth.service'

jest.mock('../../repositories/user.repository')
// Fake bcrypt too: hashing is slow on purpose, and we only care that the service USES it correctly
jest.mock('bcryptjs')

const repo = jest.mocked(userRepository)
const hash = bcrypt.hash as jest.Mock
const compare = bcrypt.compare as jest.Mock

const USER_ID = '507f191e810c19729de860cc'
const user = {
    _id: USER_ID,
    name: 'Asha',
    email: 'asha@example.com',
    passwordHash: 'hashed'
} as never

describe('tokens', () => {
    it('verifyToken returns the user id from a token made by signToken', () => {
        expect(authService.verifyToken(authService.signToken(USER_ID))).toBe(
            USER_ID
        )
    })

    it.each([
        ['garbage', 'not-a-jwt'],
        [
            'signed with another secret',
            jwt.sign({ sub: USER_ID }, 'someone-elses-secret')
        ],
        [
            'expired',
            jwt.sign({ sub: USER_ID }, 'test-jwt-secret', { expiresIn: -10 })
        ],
        ['missing the user id', jwt.sign({ role: 'admin' }, 'test-jwt-secret')]
    ])('verifyToken rejects a token that is %s', (_label, token) => {
        expect(authService.verifyToken(token)).toBeNull()
    })
})

describe('signUp', () => {
    const fields = {
        name: 'Asha',
        email: 'asha@example.com',
        password: 'password123'
    }

    it('stores a hashed password (never the plain one) and returns a login token', async () => {
        repo.findByEmail.mockResolvedValue(null)
        hash.mockResolvedValue('hashed')
        repo.create.mockResolvedValue(user)

        const result = await authService.signUp(fields)

        expect(hash).toHaveBeenCalledWith('password123', expect.any(Number))
        expect(repo.create).toHaveBeenCalledWith({
            name: 'Asha',
            email: 'asha@example.com',
            passwordHash: 'hashed'
        })
        expect(authService.verifyToken(result.token)).toBe(USER_ID)
    })

    it('answers 409 when the email is already registered', async () => {
        repo.findByEmail.mockResolvedValue(user)

        await expect(authService.signUp(fields)).rejects.toMatchObject({
            statusCode: 409
        })
        expect(repo.create).not.toHaveBeenCalled()
    })
})

describe('logIn', () => {
    const fields = { email: 'asha@example.com', password: 'password123' }

    it('returns the user and a token for the right password', async () => {
        repo.findByEmailWithPassword.mockResolvedValue(user)
        compare.mockResolvedValue(true)

        const result = await authService.logIn(fields)

        expect(result.user).toBe(user)
        expect(authService.verifyToken(result.token)).toBe(USER_ID)
    })

    // Same 401 message for both, so nobody can find out which emails have accounts
    it.each([
        ['unknown email', null, false],
        ['wrong password', user, false]
    ])(
        'answers 401 "Invalid email or password" for an %s',
        async (_label, foundUser, matches) => {
            repo.findByEmailWithPassword.mockResolvedValue(foundUser)
            compare.mockResolvedValue(matches)

            await expect(authService.logIn(fields)).rejects.toMatchObject({
                statusCode: 401,
                message: 'Invalid email or password'
            })
        }
    )
})

describe('getCurrentUser', () => {
    it('returns the user', async () => {
        repo.findById.mockResolvedValue(user)

        await expect(authService.getCurrentUser(USER_ID)).resolves.toBe(user)
    })

    it('answers 401 when the account no longer exists', async () => {
        repo.findById.mockResolvedValue(null)

        await expect(authService.getCurrentUser(USER_ID)).rejects.toMatchObject(
            { statusCode: 401 }
        )
    })
})
