import { defineConfig, devices } from '@playwright/test'

// Own ports, so E2E never clashes with your dev servers (3000 / 4000 / 27017)
const MONGO_PORT = 27018
const BACKEND_PORT = 4100
const FRONTEND_PORT = 3100
const isCI = !!process.env.CI

export default defineConfig({
    testDir: './tests',
    fullyParallel: true,
    // A forgotten `test.only` would silently skip every other test in CI; fail instead
    forbidOnly: isCI,
    // Retry once in CI; a test that passes only on retry is reported as "flaky"
    retries: isCI ? 1 : 0,
    workers: isCI ? 2 : undefined,
    reporter: [['list'], ['html', { open: 'never' }]],

    use: {
        baseURL: `http://localhost:${FRONTEND_PORT}`,
        // Evidence kept only when a test fails: open it with `npm run e2e:report`
        trace: 'retain-on-failure',
        screenshot: 'only-on-failure',
        video: 'retain-on-failure'
    },

    projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],

    // Playwright starts these in order, waits until each is ready, and stops them all at the end
    webServer: [
        {
            name: 'MongoDB',
            command: 'npm --prefix ../backend run db:local',
            env: { MONGO_PORT: String(MONGO_PORT), MONGO_EPHEMERAL: '1' },
            port: MONGO_PORT,
            reuseExistingServer: !isCI,
            timeout: 120_000
        },
        {
            name: 'Backend',
            command: 'npm --prefix ../backend run build && node ../backend/dist/server.js',
            env: {
                NODE_ENV: 'test',
                PORT: String(BACKEND_PORT),
                MONGODB_URI: `mongodb://127.0.0.1:${MONGO_PORT}/rc-e2e`,
                FRONTEND_BASE_URL: `http://localhost:${FRONTEND_PORT}`,
                JWT_SECRET: 'e2e-only-secret'
            },
            // Ready = health check answers 200 (which also means the database is connected)
            url: `http://localhost:${BACKEND_PORT}/api/health`,
            reuseExistingServer: !isCI,
            timeout: 120_000
        },
        {
            name: 'Frontend',
            // A real production build, the same thing users get, not the dev server
            command: `npm --prefix ../frontend run build && npm --prefix ../frontend run start -- -p ${FRONTEND_PORT}`,
            env: {
                NEXT_DIST_DIR: '.next-e2e',
                BACKEND_URL: `http://localhost:${BACKEND_PORT}`
            },
            url: `http://localhost:${FRONTEND_PORT}`,
            reuseExistingServer: !isCI,
            timeout: 240_000
        }
    ]
})
