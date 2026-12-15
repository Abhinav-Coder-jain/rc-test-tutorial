import { expect, test } from '@playwright/test'

import { cardByRoute, createProject, errorMessage, renameProject, signUp, uniqueName } from './helpers'

test.describe('Critical flow: manage projects', () => {
    test('create → rename → delete, and every change survives a page reload', async ({ page }) => {
        await signUp(page)
        const { card, path } = await createProject(page, uniqueName('My Careers'))
        await expect(card.getByTestId('publish-status')).toHaveText('Draft')

        // Rename: the name changes, the public URL does not
        const newName = uniqueName('Jobs at Acme')
        await renameProject(card, newName)
        await expect(card.getByText(path)).toBeVisible()

        await page.reload()
        await expect(card.getByTestId('project-name')).toHaveText(newName)

        // Delete needs a second click
        await card.getByRole('button', { name: 'Delete' }).click()
        await card.getByRole('button', { name: 'Confirm delete' }).click()
        await expect(page.getByTestId('project-card')).toHaveCount(0)

        await page.reload()
        await expect(page.getByTestId('empty-state')).toBeVisible()
        await expect(cardByRoute(page, path.replace('/site/', ''))).toHaveCount(0)
    })

    test('the 6th project is refused with a clear message', async ({ page }) => {
        await signUp(page)
        for (let i = 1; i <= 5; i++) {
            await createProject(page, uniqueName(`Project ${i}`))
        }

        await page.getByLabel('New project name').fill('One too many')
        await page.getByRole('button', { name: 'Create' }).click()

        await expect(errorMessage(page)).toHaveText('You can have at most 5 projects')
        await expect(page.getByTestId('project-card')).toHaveCount(5)
    })
})
