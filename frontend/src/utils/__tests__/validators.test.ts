import {
    firstError,
    logInFormSchema,
    projectNameSchema,
    signUpFormSchema
} from '../validators'

describe('firstError', () => {
    const validSignUp = {
        name: 'Asha',
        email: 'asha@example.com',
        password: 'password123'
    }

    it('returns null for valid input', () => {
        expect(firstError(signUpFormSchema, validSignUp)).toBeNull()
    })

    it.each([
        [{ ...validSignUp, name: ' ' }, 'Name is required'],
        [{ ...validSignUp, email: 'asha' }, 'Enter a valid email'],
        [
            { ...validSignUp, password: '1234567' },
            'Password must be at least 8 characters'
        ],
        [{ ...validSignUp, password: 'x'.repeat(73) }, 'Password is too long']
    ])('sign up: %o → "%s"', (values, message) => {
        expect(firstError(signUpFormSchema, values)).toBe(message)
    })

    it('log in only needs a non-empty password', () => {
        expect(
            firstError(logInFormSchema, {
                email: 'asha@example.com',
                password: 'x'
            })
        ).toBeNull()
        expect(
            firstError(logInFormSchema, {
                email: 'asha@example.com',
                password: ''
            })
        ).toBe('Password is required')
    })

    it('project names must be 1–60 characters after trimming', () => {
        expect(firstError(projectNameSchema, '  ')).toBe('Name is required')
        expect(firstError(projectNameSchema, 'x'.repeat(61))).toBe(
            'Name is too long'
        )
        expect(firstError(projectNameSchema, 'Careers')).toBeNull()
    })
})
