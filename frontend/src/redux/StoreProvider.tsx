'use client'

import { ReactNode, useState } from 'react'
import { Provider } from 'react-redux'

import { makeStore } from './store/store'

export default function StoreProvider({
    children
}: Readonly<{ children: ReactNode }>) {
    // useState so the store is created once per tab, not on every render
    const [store] = useState(makeStore)
    return <Provider store={store}>{children}</Provider>
}
