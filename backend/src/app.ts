import cookieParser from 'cookie-parser'
import cors from 'cors'
import express, { Express } from 'express'

import routes from './api/routes'

/**
 * Builds the Express app without starting a server or touching the database.
 * Tests import this directly (Supertest), and server.ts uses it for real runs.
 */
export const createApp = (frontendBaseUrl: string): Express => {
    const app = express()

    app.use(cors({ origin: frontendBaseUrl, credentials: true }))
    app.use(express.json())
    app.use(cookieParser())

    app.use('/api', routes)

    return app
}
