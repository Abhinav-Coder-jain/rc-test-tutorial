// Starts a real MongoDB server without Docker or a system install.
// The first run downloads the MongoDB binary (~100 MB) to node_modules/.cache/mongodb-memory-server.
//
// Default (`npm run db:local`): port 27017, data kept in backend/.mongo-data so it survives restarts.
// E2E sets MONGO_PORT=27018 MONGO_EPHEMERAL=1: a separate, throwaway database deleted on stop.
// Stop with Ctrl+C.
import { mkdirSync } from 'node:fs'
import { MongoMemoryServer } from 'mongodb-memory-server'

const port = Number(process.env.MONGO_PORT ?? 27017)
const ephemeral = process.env.MONGO_EPHEMERAL === '1'

const dbPath = ephemeral ? undefined : new URL('../.mongo-data', import.meta.url).pathname
if (dbPath) mkdirSync(dbPath, { recursive: true })

const server = await MongoMemoryServer.create({
    instance: { port, ip: '127.0.0.1', dbPath, storageEngine: 'wiredTiger' }
})

console.log(`MongoDB running at ${server.getUri()} (data: ${dbPath ?? 'temporary'})`)

const stop = async () => {
    await server.stop({ doCleanup: ephemeral })
    process.exit(0)
}
process.on('SIGINT', stop)
process.on('SIGTERM', stop)
