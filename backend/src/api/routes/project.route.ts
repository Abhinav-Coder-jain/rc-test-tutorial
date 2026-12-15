import { Router } from 'express'

import * as projectController from '../controllers/project.controller'
import { requireAuth } from '../middlewares/auth'
import { validate } from '../middlewares/validate'
import { asyncHandler } from '../utils/async-handler'
import {
    createProjectSchema,
    projectIdParamsSchema,
    publishProjectSchema,
    updateProjectSchema
} from '../validations/project.schema'

const router = Router()

// Every project route needs a logged-in user
router.use(requireAuth)

router.get('/', asyncHandler(projectController.getProjects))
router.post(
    '/',
    validate({ body: createProjectSchema }),
    asyncHandler(projectController.createProject)
)
router.patch(
    '/:id',
    validate({ params: projectIdParamsSchema, body: updateProjectSchema }),
    asyncHandler(projectController.updateProject)
)
router.patch(
    '/:id/publish',
    validate({ params: projectIdParamsSchema, body: publishProjectSchema }),
    asyncHandler(projectController.setPublished)
)
router.delete(
    '/:id',
    validate({ params: projectIdParamsSchema }),
    asyncHandler(projectController.deleteProject)
)

export default router
