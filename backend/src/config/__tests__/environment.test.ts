// Stop dotenv from refilling values from your local backend/.env, which CI doesn't have
jest.mock('dotenv')

/** Loads environment.ts fresh with the given variables changed. */
const loadEnvironment = (changes: Record<string, string | undefined>) => {
    const original = { ...process.env }
    Object.assign(process.env, changes)
    for (const [key, value] of Object.entries(changes)) {
        if (value === undefined) delete process.env[key]
    }
    try {
        let environment: typeof import('../environment') | undefined
        jest.isolateModules(() => {
            // require (not import) so the file is evaluated again with the changed variables
            // eslint-disable-next-line @typescript-eslint/no-require-imports
            environment = require('../environment')
        })
        return environment!
    } finally {
        process.env = original
    }
}

describe('environment', () => {
    it('fails fast with a clear message when a required variable is missing', () => {
        expect(() => loadEnvironment({ JWT_SECRET: undefined })).toThrow(
            'JWT_SECRET is not set.'
        )
    })

    it('uses defaults for optional variables', () => {
        const environment = loadEnvironment({
            NODE_ENV: undefined,
            PORT: undefined
        })

        expect(environment.NODE_ENV).toBe('local')
        expect(environment.PORT).toBe(4000)
    })

    it('reads PORT as a number', () => {
        expect(loadEnvironment({ PORT: '8080' }).PORT).toBe(8080)
    })
})
