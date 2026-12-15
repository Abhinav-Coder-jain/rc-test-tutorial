import { mockRequest, mockResponse } from '../../../../test/helpers/http'
import { signToken } from '../../services/auth.service'
import { AUTH_COOKIE, requireAuth } from '../auth'

describe('requireAuth', () => {
    it('lets a request with a valid cookie through and sets req.userId', () => {
        const req = mockRequest({
            cookies: { [AUTH_COOKIE]: signToken('user-123') }
        })
        const res = mockResponse()
        const next = jest.fn()

        requireAuth(req, res, next)

        expect(next).toHaveBeenCalledTimes(1)
        expect(req.userId).toBe('user-123')
        expect(res.status).not.toHaveBeenCalled()
    })

    it.each([
        ['no cookie', {}],
        ['a forged cookie', { [AUTH_COOKIE]: 'not-a-real-token' }]
    ])('answers 401 and stops the request with %s', (_label, cookies) => {
        const res = mockResponse()
        const next = jest.fn()

        requireAuth(mockRequest({ cookies }), res, next)

        expect(res.status).toHaveBeenCalledWith(401)
        expect(res.json).toHaveBeenCalledWith({
            success: false,
            message: 'Please log in'
        })
        expect(next).not.toHaveBeenCalled()
    })
})
