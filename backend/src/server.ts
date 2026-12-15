import { createApp } from './app'
import { connectDatabase } from './config/database'
import {
    FRONTEND_BASE_URL,
    MONGODB_URI,
    NODE_ENV,
    PORT
} from './config/environment'

const start = async (): Promise<void> => {
    await connectDatabase(MONGODB_URI)
    createApp(FRONTEND_BASE_URL).listen(PORT, () => {
        process.stdout.write(`Backend listening on :${PORT} (${NODE_ENV})\n`)
    })
}

start().catch(error => {
    process.stderr.write(`Failed to start: ${String(error)}\n`)
    process.exit(1)
})
