import { CookieOptions, Request, Response } from 'express'

import { NODE_ENV } from '../../config/environment'
import { AUTH_COOKIE } from '../middlewares/auth'
import * as authService from '../services/auth.service'
import { HTTP_STATUS_CODE } from '../utils/http-status'

const SEVEN_DAYS_MS = 7 * 24 * 60 * 60 * 1000

// httpOnly: page JavaScript can't read the token (XSS can't steal it)
const cookieOptions: CookieOptions = {
    httpOnly: true,
    sameSite: 'lax',
    secure: NODE_ENV === 'production',
    path: '/'
}

/**
 * @desc Create an account and log in
 * @route POST /api/users/signup
 */
export const signUp = async (req: Request, res: Response): Promise<void> => {
    const { user, token } = await authService.signUp(req.body)
    res.cookie(AUTH_COOKIE, token, { ...cookieOptions, maxAge: SEVEN_DAYS_MS })
    res.status(HTTP_STATUS_CODE.CREATED).json({ success: true, data: user })
}

/**
 * @desc Log in with email and password
 * @route POST /api/users/login
 */
export const logIn = async (req: Request, res: Response): Promise<void> => {
    const { user, token } = await authService.logIn(req.body)
    res.cookie(AUTH_COOKIE, token, { ...cookieOptions, maxAge: SEVEN_DAYS_MS })
    res.status(HTTP_STATUS_CODE.OK).json({ success: true, data: user })
}

/**
 * @desc Log out (clear the cookie)
 * @route POST /api/users/logout
 */
export const logOut = async (_req: Request, res: Response): Promise<void> => {
    res.clearCookie(AUTH_COOKIE, cookieOptions)
    res.status(HTTP_STATUS_CODE.OK).json({ success: true, data: null })
}

/**
 * @desc The logged-in user
 * @route GET /api/users/current
 */
export const getCurrentUser = async (
    req: Request,
    res: Response
): Promise<void> => {
    const user = await authService.getCurrentUser(req.userId as string)
    res.status(HTTP_STATUS_CODE.OK).json({ success: true, data: user })
}
