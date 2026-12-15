import { Request, Response } from 'express'

import * as projectService from '../services/project.service'
import { HTTP_STATUS_CODE } from '../utils/http-status'

/**
 * @desc Public content of a published site (no login)
 * @route GET /api/sites/:route
 */
export const getPublishedSite = async (
    req: Request,
    res: Response
): Promise<void> => {
    const site = await projectService.getPublishedSite(req.params.route)
    res.status(HTTP_STATUS_CODE.OK).json({ success: true, data: site })
}
