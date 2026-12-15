import { mockRequest, mockResponse } from '../../../../test/helpers/http'
import { isDatabaseConnected } from '../../../config/database'
import { getHealth } from '../health.controller'

// The integration test covers "database up"; faking the check is the easy way to test "down"
jest.mock('../../../config/database')

describe('getHealth', () => {
    it('answers 503 "degraded" when the database is down, so the load balancer stops sending traffic', () => {
        jest.mocked(isDatabaseConnected).mockReturnValue(false)
        const res = mockResponse()

        getHealth(mockRequest(), res)

        expect(res.status).toHaveBeenCalledWith(503)
        expect(res.json).toHaveBeenCalledWith({
            success: false,
            data: { status: 'degraded', database: 'down' }
        })
    })
})
