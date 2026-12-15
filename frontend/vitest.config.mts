import react from '@vitejs/plugin-react'
import tsconfigPaths from 'vite-tsconfig-paths'
import { defineConfig } from 'vitest/config'

export default defineConfig({
    // tsconfigPaths: understand '@/…' imports; react: compile JSX
    plugins: [tsconfigPaths(), react()],
    test: {
        // A fake browser (document, window) inside Node, so components can render
        environment: 'jsdom',
        environmentOptions: { jsdom: { url: 'http://localhost:3000' } },
        // describe/it/expect without importing them (same feel as Jest)
        globals: true,
        setupFiles: ['./test/setup.ts'],
        include: ['src/**/__tests__/**/*.test.{ts,tsx}'],
        // Reset every vi.fn() between tests, so tests can't leak into each other
        clearMocks: true,
        coverage: {
            provider: 'v8',
            include: [
                'src/{utils,apiCalls,redux,components,hooks}/**/*.{ts,tsx}',
                'src/middleware.ts'
            ],
            exclude: ['**/__tests__/**'],
            reporter: ['text', 'text-summary', 'html', 'lcov'],
            // `npm run test:coverage` FAILS if coverage drops below these numbers
            thresholds: {
                statements: 80,
                branches: 80,
                functions: 80,
                lines: 80
            }
        }
    }
})
