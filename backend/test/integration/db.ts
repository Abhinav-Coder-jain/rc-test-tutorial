import mongoose from 'mongoose'

import { connectDatabase, disconnectDatabase } from '../../src/config/database'

/**
 * Call at the top of every integration file. It:
 * - connects to the temporary MongoDB, using its own database per Jest worker
 *   (files run in parallel and must not wipe each other's data),
 * - builds the real indexes (e.g. unique email), so duplicate checks really happen in MongoDB,
 * - empties every collection after each test, so each test starts from a clean database.
 */
export const useTestDatabase = (): void => {
    beforeAll(async () => {
        const serverUri = process.env.INTEGRATION_MONGODB_URI
        if (!serverUri) {
            throw new Error(
                'INTEGRATION_MONGODB_URI is not set; run via `npm run test:integration`'
            )
        }
        await connectDatabase(
            `${serverUri}rc-int-${process.env.JEST_WORKER_ID ?? '1'}`
        )
        await Promise.all(
            mongoose.modelNames().map(name => mongoose.model(name).init())
        )
    })

    afterEach(async () => {
        const collections = await mongoose.connection.db!.collections()
        await Promise.all(
            collections.map(collection => collection.deleteMany({}))
        )
    })

    afterAll(async () => {
        await mongoose.connection.dropDatabase()
        await disconnectDatabase()
    })
}
