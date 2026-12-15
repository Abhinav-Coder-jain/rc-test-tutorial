import { NextFunction, Request, Response } from 'express'

import { CustomError } from '../utils/custom-error'
import { HTTP_STATUS_CODE } from '../utils/http-status'

const isDuplicateKeyError = (error: unknown): boolean =>
    typeof error === 'object' &&
    error !== null &&
    (error as { code?: unknown }).code === 11000

/** Last middleware: turns any thrown error into a JSON response. */
export const errorHandler = (
    error: unknown,
    _req: Request,
    res: Response,
    // Express recognises error handlers by their 4 arguments, so `next` must stay
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    _next: NextFunction
): void => {
    if (error instanceof CustomError) {
        res.status(error.statusCode).json({
            success: false,
            message: error.message
        })
        return
    }
    // Two requests raced to create the same unique value (e.g. a project route)
    if (isDuplicateKeyError(error)) {
        res.status(HTTP_STATUS_CODE.CONFLICT).json({
            success: false,
            message: 'That already exists, please try again'
        })
        return
    }
    process.stderr.write(
        `Unhandled error: ${error instanceof Error ? error.stack : String(error)}\n`
    )
    res.status(HTTP_STATUS_CODE.INTERNAL_SERVER_ERROR).json({
        success: false,
        message: 'Something went wrong'
    })
}

export const notFoundHandler = (_req: Request, res: Response): void => {
    res.status(HTTP_STATUS_CODE.NOT_FOUND).json({
        success: false,
        message: 'Route not found'
    })
}
