import { Router } from 'express'

import * as siteController from '../controllers/site.controller'
import { validate } from '../middlewares/validate'
import { asyncHandler } from '../utils/async-handler'
import { siteRouteParamsSchema } from '../validations/project.schema'

const router = Router()

router.get(
    '/:route',
    validate({ params: siteRouteParamsSchema }),
    asyncHandler(siteController.getPublishedSite)
)

export default router
