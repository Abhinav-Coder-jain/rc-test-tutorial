import { NextFunction, Request, RequestHandler, Response } from 'express'
import { ZodTypeAny } from 'zod'

import { HTTP_STATUS_CODE } from '../utils/http-status'

/** Validates (and cleans, e.g. trims) req.body / req.params with Zod; 400 with the first problem. */
export const validate =
    (schemas: { body?: ZodTypeAny; params?: ZodTypeAny }): RequestHandler =>
    (req: Request, res: Response, next: NextFunction) => {
        for (const part of ['params', 'body'] as const) {
            const schema = schemas[part]
            if (!schema) continue
            const result = schema.safeParse(req[part])
            if (!result.success) {
                res.status(HTTP_STATUS_CODE.BAD_REQUEST).json({
                    success: false,
                    message:
                        result.error.issues[0]?.message ?? 'Invalid request'
                })
                return
            }
            req[part] = result.data
        }
        next()
    }
