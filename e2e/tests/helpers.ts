import { expect, Locator, Page } from '@playwright/test'

export const PASSWORD = 'password123'

/** Every test gets its own user, so tests never depend on each other or on leftover data. */
export const uniqueEmail = () =>
    `e2e-${Date.now()}-${Math.random().toString(36).slice(2, 8)}@test.dev`

/** A project name no other test (running in parallel) will use. */
export const uniqueName = (label: string) => `${label} ${Math.random().toString(36).slice(2, 7)}`

/**
 * The visible error message. Next.js also renders an empty, invisible role="alert"
 * (its route announcer for screen readers), so match only an alert that has text.
 */
export const errorMessage = (page: Page): Locator => page.getByRole('alert').filter({ hasText: /\S/ })

export async function signUp(page: Page, name = 'Asha') {
    const email = uniqueEmail()
    await page.goto('/signup')
    await page.getByLabel('Name').fill(name)
    await page.getByLabel('Email').fill(email)
    await page.getByLabel('Password').fill(PASSWORD)
    await page.getByRole('button', { name: 'Sign up' }).click()
    await expect(page).toHaveURL('/dashboard')
    return { email, name }
}

export async function logIn(page: Page, email: string, password = PASSWORD) {
    await page.goto('/login')
    await page.getByLabel('Email').fill(email)
    await page.getByLabel('Password').fill(password)
    await page.getByRole('button', { name: 'Log in' }).click()
}

/** The dashboard card showing exactly this project name (for checking what the user sees). */
export const projectCard = (page: Page, name: string): Locator =>
    page.getByTestId('project-card').filter({
        has: page.getByTestId('project-name').getByText(name, { exact: true })
    })

/** The card of one project, found by its route, which stays the same while renaming. */
export const cardByRoute = (page: Page, route: string): Locator =>
    page.locator(`[data-testid="project-card"][data-route="${route}"]`)

/** Creates a project; returns its card (by route) and its public path, e.g. "/site/acme-x1y2z". */
export async function createProject(page: Page, name: string) {
    await page.getByLabel('New project name').fill(name)
    await page.getByRole('button', { name: 'Create' }).click()
    await expect(projectCard(page, name)).toBeVisible()
    const route = (await projectCard(page, name).getAttribute('data-route'))!
    return { card: cardByRoute(page, route), path: `/site/${route}` }
}

export async function renameProject(card: Locator, newName: string) {
    await card.getByRole('button', { name: 'Rename' }).click()
    await card.getByLabel('Project name').fill(newName)
    await card.getByRole('button', { name: 'Save' }).click()
    await expect(card.getByTestId('project-name')).toHaveText(newName)
}
