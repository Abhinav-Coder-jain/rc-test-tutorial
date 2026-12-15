import { z } from 'zod'

const email = z.string().trim().toLowerCase().email('Enter a valid email')

export const signUpSchema = z.object({
    name: z
        .string()
        .trim()
        .min(1, 'Name is required')
        .max(50, 'Name is too long'),
    email,
    // bcrypt only uses the first 72 bytes
    password: z
        .string()
        .min(8, 'Password must be at least 8 characters')
        .max(72, 'Password is too long')
})

export const logInSchema = z.object({
    email,
    password: z.string().min(1, 'Password is required')
})
