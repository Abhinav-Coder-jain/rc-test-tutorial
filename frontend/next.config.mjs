/** @type {import('next').NextConfig} */

// Server-side only (no NEXT_PUBLIC_ prefix), so it is NOT baked into the browser bundle.
const BACKEND_URL = process.env.BACKEND_URL || 'http://localhost:4000'

const nextConfig = {
    // E2E builds into .next-e2e so they never overwrite the .next folder `npm run dev` is using
    distDir: process.env.NEXT_DIST_DIR || '.next',
    // Produces a small self-contained server in .next/standalone, used by the Docker image later.
    output: 'standalone',
    // The browser always calls same-origin /api/*. Locally Next forwards it to the backend;
    // on AWS the load balancer sends /api/* straight to the backend container.
    async rewrites() {
        return [{ source: '/api/:path*', destination: `${BACKEND_URL}/api/:path*` }]
    }
}

export default nextConfig
