/** Runs ONCE after all integration files: stops the temporary MongoDB and deletes its data. */
export default async function globalTeardown(): Promise<void> {
    await globalThis.__MONGO_SERVER__?.stop()
}
