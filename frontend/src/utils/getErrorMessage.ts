import { isAxiosError } from 'axios'

export const FALLBACK_ERROR = 'Something went wrong. Please try again.'

/** Backend message if there is one, a network message if the server was unreachable, else a fallback. */
export default function getErrorMessage(error: unknown): string {
    if (isAxiosError<{ message?: string }>(error)) {
        if (error.response?.data?.message) return error.response.data.message
        if (!error.response)
            return 'Cannot reach the server. Check your connection.'
    }
    return FALLBACK_ERROR
}
