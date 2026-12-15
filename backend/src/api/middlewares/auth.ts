import { NextFunction, Request, Response } from 'express'

import { verifyToken } from '../services/auth.service'
import { HTTP_STATUS_CODE } from '../utils/http-status'

export const AUTH_COOKIE = 'token'

/** Lets the request through only with a valid login cookie; sets req.userId. */
export const requireAuth = (
    req: Request,
    res: Response,
    next: NextFunction
): void => {
    const token: unknown = req.cookies?.[AUTH_COOKIE]
    const userId = typeof token === 'string' ? verifyToken(token) : null
    if (!userId) {
        res.status(HTTP_STATUS_CODE.UNAUTHORIZED).json({
            success: false,
            message: 'Please log in'
        })
        return
    }
    req.userId = userId
    next()
}
