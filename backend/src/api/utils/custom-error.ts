/** An error that is safe to show to the user; the error handler turns it into an HTTP response. */
export class CustomError extends Error {
    constructor(
        message: string,
        public readonly statusCode: number
    ) {
        super(message)
        this.name = 'CustomError'
    }
}
