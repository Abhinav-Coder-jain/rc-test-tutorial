import { combineReducers, configureStore } from '@reduxjs/toolkit'

import authReducer from '../slice/auth/authSlice'
import projectsReducer from '../slice/projects/projectsSlice'

const rootReducer = combineReducers({
    auth: authReducer,
    projects: projectsReducer
})

export type RootState = ReturnType<typeof rootReducer>

/** A fresh store per browser tab (and per test, with optional starting state). */
export const makeStore = (preloadedState?: Partial<RootState>) =>
    configureStore({ reducer: rootReducer, preloadedState })

export type AppStore = ReturnType<typeof makeStore>
export type AppDispatch = AppStore['dispatch']
