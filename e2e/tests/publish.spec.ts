import { expect, test } from '@playwright/test'

import { createProject, renameProject, signUp, uniqueName } from './helpers'

test.describe('Critical flow: edit, publish, public site', () => {
    test('a visitor sees the site only while it is published', async ({ page, browser }) => {
        await signUp(page)
        const { card, path } = await createProject(page, uniqueName('Acme Careers'))

        // Edit content
        await card.getByRole('link', { name: 'Edit content' }).click()
        await page.getByLabel('Headline').fill('Build the future with us')
        await page.getByLabel('Body').fill('We are hiring engineers in Bangalore.')
        await page.getByRole('button', { name: 'Save' }).click()
        await expect(page.getByRole('status')).toHaveText('Saved')
        await page.getByRole('link', { name: '← Back to projects' }).click()

        // A visitor is a separate browser with no login cookie
        const visitorContext = await browser.newContext()
        const visitor = await visitorContext.newPage()

        // Draft: hidden
        expect((await visitor.goto(path))?.status()).toBe(404)

        // Publish: visible with the saved content
        await card.getByRole('button', { name: 'Publish' }).click()
        await expect(card.getByTestId('publish-status')).toHaveText('Published')
        expect((await visitor.goto(path))?.status()).toBe(200)
        await expect(visitor.getByTestId('site-headline')).toHaveText('Build the future with us')
        await expect(visitor.getByTestId('site-body')).toHaveText('We are hiring engineers in Bangalore.')

        // Unpublish: hidden again
        await card.getByRole('button', { name: 'Unpublish' }).click()
        await expect(card.getByTestId('publish-status')).toHaveText('Draft')
        expect((await visitor.goto(path))?.status()).toBe(404)

        await visitorContext.close()
    })

    test('"View site" opens the live page, and the URL keeps working after a rename', async ({ page }) => {
        await signUp(page)
        const name = uniqueName('Hiring')
        const { card, path } = await createProject(page, name)
        await card.getByRole('button', { name: 'Publish' }).click()

        const [sitePage] = await Promise.all([
            page.waitForEvent('popup'),
            card.getByRole('link', { name: 'View site' }).click()
        ])
        await expect(sitePage).toHaveURL(path)
        // No headline saved yet, so the site falls back to the project name
        await expect(sitePage.getByTestId('site-headline')).toHaveText(name)

        const newName = uniqueName('Renamed')
        await renameProject(card, newName)

        await sitePage.reload()
        await expect(sitePage.getByTestId('site-headline')).toHaveText(newName)
    })
})
