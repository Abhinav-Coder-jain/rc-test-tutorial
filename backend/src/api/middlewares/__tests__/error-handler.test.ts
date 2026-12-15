import { mockRequest, mockResponse } from '../../../../test/helpers/http'
import { CustomError } from '../../utils/custom-error'
import { errorHandler, notFoundHandler } from '../error-handler'

describe('errorHandler', () => {
    it('sends a CustomError with its own status and message', () => {
        const res = mockResponse()

        errorHandler(
            new CustomError('Project not found', 404),
            mockRequest(),
            res,
            jest.fn()
        )

        expect(res.status).toHaveBeenCalledWith(404)
        expect(res.json).toHaveBeenCalledWith({
            success: false,
            message: 'Project not found'
        })
    })

    it('turns a MongoDB duplicate-key error (code 11000) into 409', () => {
        const res = mockResponse()

        errorHandler({ code: 11000 }, mockRequest(), res, jest.fn())

        expect(res.status).toHaveBeenCalledWith(409)
    })

    it('hides unexpected errors behind a generic 500 (and logs them)', () => {
        const res = mockResponse()
        const log = jest
            .spyOn(process.stderr, 'write')
            .mockImplementation(() => true)

        errorHandler(
            new Error('database password is hunter2'),
            mockRequest(),
            res,
            jest.fn()
        )

        expect(res.status).toHaveBeenCalledWith(500)
        expect(res.json).toHaveBeenCalledWith({
            success: false,
            message: 'Something went wrong'
        })
        expect(log).toHaveBeenCalled()
        log.mockRestore()
    })
})

describe('notFoundHandler', () => {
    it('answers 404 for unknown routes', () => {
        const res = mockResponse()

        notFoundHandler(mockRequest(), res)

        expect(res.status).toHaveBeenCalledWith(404)
    })
})
