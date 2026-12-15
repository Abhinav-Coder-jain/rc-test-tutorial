/** Shared by both test groups */
const base = {
    preset: 'ts-jest',
    testEnvironment: 'node',
    // Runs before every test file, before any app code is imported
    setupFiles: ['<rootDir>/test/setup-env.ts'],
    // Reset every jest.fn() call history between tests, so tests can't leak into each other
    clearMocks: true
}

/** @type {import('jest').Config} */
module.exports = {
    projects: [
        {
            ...base,
            displayName: 'unit',
            roots: ['<rootDir>/src'],
            testMatch: ['**/__tests__/**/*.test.ts']
        },
        {
            ...base,
            displayName: 'integration',
            roots: ['<rootDir>/test/integration'],
            testMatch: ['**/*.int.test.ts'],
            // Start one throwaway MongoDB before all integration files, stop it after
            globalSetup: '<rootDir>/test/integration/global-setup.ts',
            globalTeardown: '<rootDir>/test/integration/global-teardown.ts'
        }
    ],

    // Coverage = which lines/branches of the app the tests actually executed
    collectCoverageFrom: [
        'src/**/*.ts',
        '!src/**/__tests__/**',
        '!src/server.ts', // only starts the process; covered by E2E later
        '!src/types/**',
        '!src/interfaces/**'
    ],
    coverageDirectory: 'coverage',
    coverageReporters: ['text', 'text-summary', 'html', 'lcov'],
    // `npm run test:coverage` FAILS if coverage drops below these numbers
    coverageThreshold: {
        global: { statements: 80, branches: 80, functions: 80, lines: 80 }
    }
}
