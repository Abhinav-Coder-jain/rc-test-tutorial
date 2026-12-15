import { setupServer } from 'msw/node'

/**
 * A fake backend. It catches every HTTP request the app makes (axios included)
 * and answers with whatever each test sets up via `server.use(...)`.
 * The app's real code (axios client, request(), thunks) runs unchanged.
 */
export const server = setupServer()

/** Full URL of a backend path, as the browser (jsdom at localhost:3000) calls it. */
export const api = (path: string) => `http://localhost:3000/api${path}`
