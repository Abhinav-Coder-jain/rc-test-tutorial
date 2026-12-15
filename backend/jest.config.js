/** @type {import('jest').Config} */
module.exports = {
    preset: 'ts-jest',
    testEnvironment: 'node',
    roots: ['<rootDir>/src', '<rootDir>/test'],
    testMatch: ['**/__tests__/**/*.test.ts'],
    // Runs before every test file, before any app code is imported
    setupFiles: ['<rootDir>/test/setup-env.ts'],
    // Reset every jest.fn() call history between tests, so tests can't leak into each other
    clearMocks: true,

    // Coverage = which lines/branches of the app the tests actually executed
    collectCoverageFrom: [
        'src/api/{services,middlewares,utils,validations}/**/*.ts',
        '!**/__tests__/**'
    ],
    coverageDirectory: 'coverage',
    coverageReporters: ['text', 'text-summary', 'html', 'lcov'],
    // `npm run test:coverage` FAILS if coverage drops below these numbers
    coverageThreshold: {
        global: { statements: 80, branches: 80, functions: 80, lines: 80 }
    }
}
