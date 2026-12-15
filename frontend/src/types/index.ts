export interface IUser {
    id: string
    name: string
    email: string
}

export interface IProjectContent {
    headline: string
    body: string
}

export interface IProject {
    id: string
    name: string
    route: string
    isPublished: boolean
    content: IProjectContent
    createdAt: string
    updatedAt: string
}

export interface IPublicSite {
    name: string
    route: string
    content: IProjectContent
}

/** Every apiCalls/* function returns this instead of throwing (same pattern as studio). */
export type ApiResult<T> =
    { success: true; data: T } | { success: false; message: string }
