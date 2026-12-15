import { logInSchema, signUpSchema } from '../user.schema'

const validSignUp = {
    name: 'Asha',
    email: 'asha@example.com',
    password: 'password123'
}

describe('signUpSchema', () => {
    it('accepts valid input and cleans it (trim + lowercase email)', () => {
        const result = signUpSchema.parse({
            name: '  Asha  ',
            email: '  ASHA@Example.com ',
            password: 'password123'
        })
        expect(result).toEqual(validSignUp)
    })

    it.each([
        [{ ...validSignUp, name: '   ' }, 'Name is required'],
        [{ ...validSignUp, name: 'x'.repeat(51) }, 'Name is too long'],
        [{ ...validSignUp, email: 'not-an-email' }, 'Enter a valid email'],
        [
            { ...validSignUp, password: 'short' },
            'Password must be at least 8 characters'
        ],
        [{ ...validSignUp, password: 'x'.repeat(73) }, 'Password is too long']
    ])('rejects %p with "%s"', (input, message) => {
        const result = signUpSchema.safeParse(input)
        expect(result.success).toBe(false)
        expect(result.error?.issues[0]?.message).toBe(message)
    })
})

describe('logInSchema', () => {
    it('requires a password', () => {
        const result = logInSchema.safeParse({
            email: 'asha@example.com',
            password: ''
        })
        expect(result.error?.issues[0]?.message).toBe('Password is required')
    })
})
