import { Request, Response } from 'express'

/** A fake Express response that records what the code under test sent. */
export const mockResponse = () => {
    const res = {} as Response
    res.status = jest.fn().mockReturnValue(res)
    res.json = jest.fn().mockReturnValue(res)
    res.end = jest.fn().mockReturnValue(res)
    res.cookie = jest.fn().mockReturnValue(res)
    res.clearCookie = jest.fn().mockReturnValue(res)
    return res
}

export const mockRequest = (fields: Partial<Request> = {}) =>
    ({ body: {}, params: {}, cookies: {}, ...fields }) as Request
