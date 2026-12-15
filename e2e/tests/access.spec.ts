import { expect, test } from '@playwright/test'

import { createProject, signUp, uniqueName } from './helpers'

test.describe('Critical flow: access control', () => {
    for (const path of ['/dashboard', '/projects/507f191e810c19729de860ea']) {
        test(`${path} without logging in redirects to /login`, async ({ page }) => {
            await page.goto(path)

            await expect(page).toHaveURL('/login')
        })
    }

    test('a fake login cookie gets past the first gate but is caught by the backend', async ({
        page,
        context,
        baseURL
    }) => {
        await context.addCookies([{ name: 'token', value: 'forged', url: baseURL! }])

        await page.goto('/dashboard')

        await expect(page).toHaveURL('/login')
    })

    test("one user never sees another user's projects", async ({ browser }) => {
        const ashaContext = await browser.newContext()
        const asha = await ashaContext.newPage()
        await signUp(asha, 'Asha')
        const secret = uniqueName('Secret plans')
        await createProject(asha, secret)

        const bobContext = await browser.newContext()
        const bob = await bobContext.newPage()
        await signUp(bob, 'Bob')

        await expect(bob.getByTestId('empty-state')).toBeVisible()
        await expect(bob.getByText(secret)).toHaveCount(0)

        await ashaContext.close()
        await bobContext.close()
    })
})
