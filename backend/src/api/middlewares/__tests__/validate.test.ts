import { mockRequest, mockResponse } from '../../../../test/helpers/http'
import {
    createProjectSchema,
    projectIdParamsSchema
} from '../../validations/project.schema'
import { validate } from '../validate'

describe('validate', () => {
    it('replaces req.body with the cleaned data and continues', () => {
        const req = mockRequest({
            body: { name: '  Careers  ', extra: 'dropped' }
        })
        const next = jest.fn()

        validate({ body: createProjectSchema })(req, mockResponse(), next)

        expect(req.body).toEqual({ name: 'Careers' })
        expect(next).toHaveBeenCalledTimes(1)
    })

    it('answers 400 with the first problem and stops', () => {
        const res = mockResponse()
        const next = jest.fn()

        validate({ body: createProjectSchema })(
            mockRequest({ body: { name: '' } }),
            res,
            next
        )

        expect(res.status).toHaveBeenCalledWith(400)
        expect(res.json).toHaveBeenCalledWith({
            success: false,
            message: 'Name is required'
        })
        expect(next).not.toHaveBeenCalled()
    })

    it('checks params before body', () => {
        const res = mockResponse()

        validate({ params: projectIdParamsSchema, body: createProjectSchema })(
            mockRequest({ params: { id: 'bad' }, body: { name: '' } }),
            res,
            jest.fn()
        )

        expect(res.json).toHaveBeenCalledWith({
            success: false,
            message: 'Invalid project id'
        })
    })
})
