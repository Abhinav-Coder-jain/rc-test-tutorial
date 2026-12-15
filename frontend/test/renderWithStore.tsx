import { render } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { ReactElement } from 'react'
import { Provider } from 'react-redux'

import { makeStore, RootState } from '@/redux/store/store'
import { IProject } from '@/types'

/**
 * Renders a component inside a REAL Redux store (optionally pre-filled),
 * and returns `user` for realistic typing/clicking.
 */
export const renderWithStore = (
    ui: ReactElement,
    preloadedState?: Partial<RootState>
) => {
    const store = makeStore(preloadedState)
    const user = userEvent.setup()
    return { store, user, ...render(<Provider store={store}>{ui}</Provider>) }
}

export const makeProject = (overrides: Partial<IProject> = {}): IProject => ({
    id: 'p1',
    name: 'Careers',
    route: 'careers',
    isPublished: false,
    content: { headline: '', body: '' },
    createdAt: '2026-01-01T00:00:00.000Z',
    updatedAt: '2026-01-01T00:00:00.000Z',
    ...overrides
})

export const loggedInState = (
    projects: IProject[] = []
): Partial<RootState> => ({
    auth: {
        user: { id: 'u1', name: 'Asha', email: 'asha@example.com' },
        status: 'authenticated'
    },
    projects: { items: projects, status: 'ready', error: null }
})
