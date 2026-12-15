import { Types } from 'mongoose'

export interface IUser {
    name: string
    email: string
    passwordHash: string
    createdAt: Date
    updatedAt: Date
}

export interface IProjectContent {
    headline: string
    body: string
}

export interface IProject {
    name: string
    route: string
    ownerId: Types.ObjectId
    isPublished: boolean
    content: IProjectContent
    createdAt: Date
    updatedAt: Date
}
