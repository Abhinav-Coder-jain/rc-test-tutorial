/// <reference types="vitest/globals" />
// Adds DOM matchers such as toBeInTheDocument(), toHaveValue(), toHaveAttribute()
import '@testing-library/jest-dom/vitest'

import { server } from './msw'

// 'error': a request with no fake answer set up fails loudly instead of silently hanging
beforeAll(() => server.listen({ onUnhandledRequest: 'error' }))
// Each test starts with no fake answers, so one test's setup can't leak into the next
afterEach(() => server.resetHandlers())
afterAll(() => server.close())
