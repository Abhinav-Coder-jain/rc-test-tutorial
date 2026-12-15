import { mockRequest, mockResponse } from '../../../../test/helpers/http'
import { asyncHandler } from '../async-handler'

describe('asyncHandler', () => {
    it('passes a rejected promise to next() so the error handler sees it', async () => {
        const failure = new Error('boom')
        const next = jest.fn()
        const handler = asyncHandler(() => Promise.reject(failure))

        handler(mockRequest(), mockResponse(), next)
        await new Promise(process.nextTick)

        expect(next).toHaveBeenCalledWith(failure)
    })

    it('does not call next() when the handler succeeds', async () => {
        const next = jest.fn()
        const handler = asyncHandler(async () => undefined)

        handler(mockRequest(), mockResponse(), next)
        await new Promise(process.nextTick)

        expect(next).not.toHaveBeenCalled()
    })
})
