import { MongoMemoryServer } from 'mongodb-memory-server'

declare global {
    var __MONGO_SERVER__: MongoMemoryServer | undefined
}

/**
 * Runs ONCE before all integration files: starts a temporary MongoDB on a random free port.
 * Test files find it through INTEGRATION_MONGODB_URI (a separate name from MONGODB_URI,
 * so integration tests can never accidentally point at a real database).
 */
export default async function globalSetup(): Promise<void> {
    const server = await MongoMemoryServer.create()
    globalThis.__MONGO_SERVER__ = server
    process.env.INTEGRATION_MONGODB_URI = server.getUri()
}
