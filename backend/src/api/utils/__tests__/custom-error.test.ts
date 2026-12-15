import { CustomError } from '../custom-error'

describe('CustomError', () => {
    it('keeps the message and status code and is a real Error', () => {
        const error = new CustomError('Project not found', 404)

        expect(error).toBeInstanceOf(Error)
        expect(error.message).toBe('Project not found')
        expect(error.statusCode).toBe(404)
        expect(error.name).toBe('CustomError')
    })
})
