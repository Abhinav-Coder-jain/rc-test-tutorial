import { ApiResult } from '@/types'
import getErrorMessage from '@/utils/getErrorMessage'

/** Runs an axios request and turns the backend's `{ data }` or any error into an ApiResult. */
export const request = async <T>(
    send: () => Promise<{ data: { data: T } }>
): Promise<ApiResult<T>> => {
    try {
        const response = await send()
        return { success: true, data: response.data.data }
    } catch (error) {
        return { success: false, message: getErrorMessage(error) }
    }
}
