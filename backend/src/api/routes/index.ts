import { Router } from 'express'

import { getHealth } from '../controllers/health.controller'
import projectRoutes from './project.route'
import siteRoutes from './site.route'
import userRoutes from './user.route'

const router = Router()

router.get('/health', getHealth)
router.use('/users', userRoutes)
router.use('/projects', projectRoutes)
router.use('/sites', siteRoutes)

export default router
