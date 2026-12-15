'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { FormEvent, useState } from 'react'

import { useAppDispatch } from '@/redux/hooks'
import { logIn, signUp } from '@/redux/slice/auth/authThunk'
import {
    firstError,
    logInFormSchema,
    signUpFormSchema
} from '@/utils/validators'

type Mode = 'login' | 'signup'

const COPY = {
    login: {
        title: 'Log in',
        submit: 'Log in',
        switchText: 'No account?',
        switchLink: 'Sign up',
        switchHref: '/signup'
    },
    signup: {
        title: 'Create your account',
        submit: 'Sign up',
        switchText: 'Already have an account?',
        switchLink: 'Log in',
        switchHref: '/login'
    }
} as const

export default function AuthForm({ mode }: Readonly<{ mode: Mode }>) {
    const dispatch = useAppDispatch()
    const router = useRouter()
    const [values, setValues] = useState({ name: '', email: '', password: '' })
    const [error, setError] = useState<string | null>(null)
    const [submitting, setSubmitting] = useState(false)
    const copy = COPY[mode]

    const handleSubmit = async (event: FormEvent) => {
        event.preventDefault()
        const fields =
            mode === 'signup'
                ? values
                : { email: values.email, password: values.password }
        const validationError = firstError(
            mode === 'signup' ? signUpFormSchema : logInFormSchema,
            fields
        )
        if (validationError) {
            setError(validationError)
            return
        }

        setSubmitting(true)
        setError(null)
        const action = mode === 'signup' ? signUp(values) : logIn(fields)
        const result = await dispatch(action)
        setSubmitting(false)

        if (result.meta.requestStatus === 'fulfilled') {
            router.push('/dashboard')
        } else {
            setError(
                (result.payload as string | undefined) ?? 'Something went wrong'
            )
        }
    }

    const field = (name: keyof typeof values, label: string, type = 'text') => (
        <label className="flex flex-col gap-1 text-sm">
            {label}
            <input
                name={name}
                type={type}
                value={values[name]}
                onChange={event =>
                    setValues({ ...values, [name]: event.target.value })
                }
                className="rounded border border-gray-300 px-3 py-2"
            />
        </label>
    )

    return (
        <form
            onSubmit={handleSubmit}
            noValidate
            className="mx-auto mt-16 flex w-full max-w-sm flex-col gap-4 rounded-lg bg-white p-8 shadow">
            <h1 className="text-xl font-semibold">{copy.title}</h1>
            {mode === 'signup' && field('name', 'Name')}
            {field('email', 'Email', 'email')}
            {field('password', 'Password', 'password')}
            {error && (
                <p role="alert" className="text-sm text-red-600">
                    {error}
                </p>
            )}
            <button
                type="submit"
                disabled={submitting}
                className="rounded bg-blue-600 py-2 text-white disabled:opacity-50">
                {submitting ? 'Please wait…' : copy.submit}
            </button>
            <p className="text-sm text-gray-600">
                {copy.switchText}{' '}
                <Link
                    href={copy.switchHref}
                    className="text-blue-600 underline">
                    {copy.switchLink}
                </Link>
            </p>
        </form>
    )
}
