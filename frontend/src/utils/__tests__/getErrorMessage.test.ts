import { AxiosError, AxiosHeaders, AxiosResponse } from 'axios'

import getErrorMessage, { FALLBACK_ERROR } from '../getErrorMessage'

const axiosErrorWithResponse = (status: number, data: unknown) =>
    new AxiosError('Request failed', 'ERR_BAD_REQUEST', undefined, undefined, {
        status,
        data,
        statusText: '',
        headers: {},
        config: { headers: new AxiosHeaders() }
    } as AxiosResponse)

describe('getErrorMessage', () => {
    it("uses the backend's message when there is one", () => {
        const error = axiosErrorWithResponse(409, {
            message: 'An account with this email already exists'
        })

        expect(getErrorMessage(error)).toBe(
            'An account with this email already exists'
        )
    })

    it('explains a network problem when the server never answered', () => {
        const error = new AxiosError('Network Error', 'ERR_NETWORK')

        expect(getErrorMessage(error)).toBe(
            'Cannot reach the server. Check your connection.'
        )
    })

    it('falls back when the server answered without a message', () => {
        expect(
            getErrorMessage(axiosErrorWithResponse(500, '<html>oops</html>'))
        ).toBe(FALLBACK_ERROR)
    })

    it('falls back for errors that are not from axios', () => {
        expect(getErrorMessage(new TypeError('x is undefined'))).toBe(
            FALLBACK_ERROR
        )
    })
})
