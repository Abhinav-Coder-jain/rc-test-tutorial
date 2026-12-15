// config/environment.ts throws if these are missing, so every test file would crash on import.
// (This is exactly why 82 of studio-backend's 143 test files fail in CI today.)
// Dummy values only: unit tests never connect to a real database.
process.env.NODE_ENV = 'test'
process.env.MONGODB_URI ??= 'mongodb://127.0.0.1:27017/unit-tests-never-connect'
process.env.FRONTEND_BASE_URL ??= 'http://localhost:3000'
process.env.JWT_SECRET ??= 'test-jwt-secret'
