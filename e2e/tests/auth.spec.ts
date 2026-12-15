import { expect, test } from '@playwright/test'

import { errorMessage, logIn, PASSWORD, signUp } from './helpers'

test.describe('Critical flow: sign up, log in, log out', () => {
    test('a new user signs up and lands on an empty dashboard with their name', async ({ page }) => {
        await signUp(page, 'Asha')

        await expect(page.getByTestId('current-user')).toHaveText('Asha')
        await expect(page.getByTestId('empty-state')).toBeVisible()
    })

    test('log out, then log back in', async ({ page }) => {
        const { email } = await signUp(page)

        await page.getByRole('button', { name: 'Log out' }).click()
        await expect(page).toHaveURL('/login')

        // The login cookie is really gone: the dashboard sends us back to /login
        await page.goto('/dashboard')
        await expect(page).toHaveURL('/login')

        await logIn(page, email)
        await expect(page).toHaveURL('/dashboard')
    })

    test('a wrong password shows an error and stays on the login page', async ({ page }) => {
        const { email } = await signUp(page)
        await page.getByRole('button', { name: 'Log out' }).click()

        await logIn(page, email, `${PASSWORD}-wrong`)

        await expect(errorMessage(page)).toHaveText('Invalid email or password')
        await expect(page).toHaveURL('/login')
    })

    test('signing up twice with the same email is refused', async ({ page }) => {
        const { email } = await signUp(page)
        await page.getByRole('button', { name: 'Log out' }).click()

        await page.goto('/signup')
        await page.getByLabel('Name').fill('Someone else')
        await page.getByLabel('Email').fill(email)
        await page.getByLabel('Password').fill(PASSWORD)
        await page.getByRole('button', { name: 'Sign up' }).click()

        await expect(errorMessage(page)).toHaveText('An account with this email already exists')
    })
})
