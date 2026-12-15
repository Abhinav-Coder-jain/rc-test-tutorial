import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'

import { JWT_SECRET } from '../../config/environment'
import userRepository from '../repositories/user.repository'
import { CustomError } from '../utils/custom-error'
import { HTTP_STATUS_CODE } from '../utils/http-status'

const BCRYPT_ROUNDS = 10
const TOKEN_TTL = '7d'
// Same message for "no such email" and "wrong password", so attackers can't probe which emails exist
const INVALID_CREDENTIALS = 'Invalid email or password'

export const signToken = (userId: string): string =>
    jwt.sign({ sub: userId }, JWT_SECRET, { expiresIn: TOKEN_TTL })

/** Returns the user id inside a valid token, or null for a missing/expired/forged one. */
export const verifyToken = (token: string): string | null => {
    try {
        const payload = jwt.verify(token, JWT_SECRET)
        return typeof payload === 'object' && typeof payload.sub === 'string'
            ? payload.sub
            : null
    } catch {
        return null
    }
}

export const signUp = async (fields: {
    name: string
    email: string
    password: string
}) => {
    if (await userRepository.findByEmail(fields.email)) {
        throw new CustomError(
            'An account with this email already exists',
            HTTP_STATUS_CODE.CONFLICT
        )
    }
    const passwordHash = await bcrypt.hash(fields.password, BCRYPT_ROUNDS)
    const user = await userRepository.create({
        name: fields.name,
        email: fields.email,
        passwordHash
    })
    return { user, token: signToken(String(user._id)) }
}

export const logIn = async (fields: { email: string; password: string }) => {
    const user = await userRepository.findByEmailWithPassword(fields.email)
    const passwordMatches = user
        ? await bcrypt.compare(fields.password, user.passwordHash)
        : false
    if (!user || !passwordMatches) {
        throw new CustomError(
            INVALID_CREDENTIALS,
            HTTP_STATUS_CODE.UNAUTHORIZED
        )
    }
    return { user, token: signToken(String(user._id)) }
}

export const getCurrentUser = async (userId: string) => {
    const user = await userRepository.findById(userId)
    if (!user) {
        throw new CustomError(
            'Please log in again',
            HTTP_STATUS_CODE.UNAUTHORIZED
        )
    }
    return user
}
