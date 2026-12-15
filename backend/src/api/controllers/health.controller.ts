import { Request, Response } from 'express'

import { isDatabaseConnected } from '../../config/database'

/**
 * @desc Liveness check used by the load balancer and the frontend
 * @route GET /api/health
 */
export const getHealth = (_req: Request, res: Response): void => {
    const database = isDatabaseConnected() ? 'up' : 'down'
    res.status(database === 'up' ? 200 : 503).json({
        success: database === 'up',
        data: { status: database === 'up' ? 'ok' : 'degraded', database }
    })
}
