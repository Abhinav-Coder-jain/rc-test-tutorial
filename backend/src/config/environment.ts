import dotenv from 'dotenv'

dotenv.config()

const getMandatoryEnv = (key: string): string => {
    const value = process.env[key]
    if (!value) {
        throw new Error(`${key} is not set.`)
    }
    return value
}

export const NODE_ENV = process.env.NODE_ENV ?? 'local'
export const PORT = Number(process.env.PORT ?? 4000)
export const MONGODB_URI = getMandatoryEnv('MONGODB_URI')
export const FRONTEND_BASE_URL = getMandatoryEnv('FRONTEND_BASE_URL')
export const JWT_SECRET = getMandatoryEnv('JWT_SECRET')
