// Starts a real MongoDB server on 127.0.0.1:27017 without Docker or a system install.
// The first run downloads the MongoDB binary (~100 MB) to node_modules/.cache/mongodb-memory-server.
// Data is kept in backend/.mongo-data, so it survives restarts. Stop with Ctrl+C.
import { mkdirSync } from 'node:fs'
import { MongoMemoryServer } from 'mongodb-memory-server'

const dbPath = new URL('../.mongo-data', import.meta.url).pathname
mkdirSync(dbPath, { recursive: true })

const server = await MongoMemoryServer.create({
    instance: { port: 27017, ip: '127.0.0.1', dbPath, storageEngine: 'wiredTiger' }
})

console.log(`MongoDB running at ${server.getUri()} (data: ${dbPath})`)

const stop = async () => {
    await server.stop({ doCleanup: false })
    process.exit(0)
}
process.on('SIGINT', stop)
process.on('SIGTERM', stop)
