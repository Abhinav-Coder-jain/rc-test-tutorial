import { z, ZodTypeAny } from 'zod'

// Same rules as the backend, so users see the error before a request is sent
const email = z.string().trim().email('Enter a valid email')

export const signUpFormSchema = z.object({
    name: z
        .string()
        .trim()
        .min(1, 'Name is required')
        .max(50, 'Name is too long'),
    email,
    password: z
        .string()
        .min(8, 'Password must be at least 8 characters')
        .max(72, 'Password is too long')
})

export const logInFormSchema = z.object({
    email,
    password: z.string().min(1, 'Password is required')
})

export const projectNameSchema = z
    .string()
    .trim()
    .min(1, 'Name is required')
    .max(60, 'Name is too long')

/** First validation message, or null when valid. */
export const firstError = (
    schema: ZodTypeAny,
    values: unknown
): string | null => {
    const result = schema.safeParse(values)
    return result.success
        ? null
        : (result.error.issues[0]?.message ?? 'Invalid value')
}
