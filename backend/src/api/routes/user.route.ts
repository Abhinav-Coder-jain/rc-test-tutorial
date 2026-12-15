import { Router } from 'express'

import * as userController from '../controllers/user.controller'
import { requireAuth } from '../middlewares/auth'
import { validate } from '../middlewares/validate'
import { asyncHandler } from '../utils/async-handler'
import { logInSchema, signUpSchema } from '../validations/user.schema'

const router = Router()

router.post(
    '/signup',
    validate({ body: signUpSchema }),
    asyncHandler(userController.signUp)
)
router.post(
    '/login',
    validate({ body: logInSchema }),
    asyncHandler(userController.logIn)
)
router.post('/logout', asyncHandler(userController.logOut))
router.get('/current', requireAuth, asyncHandler(userController.getCurrentUser))

export default router
