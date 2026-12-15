import { IProjectContent } from '../../interfaces/models'
import projectRepository from '../repositories/project.repository'
import { CustomError } from '../utils/custom-error'
import { HTTP_STATUS_CODE } from '../utils/http-status'
import { slugify } from '../utils/slugify'

export const MAX_PROJECTS_PER_USER = 5
const FALLBACK_ROUTE = 'site'

// 404 (not 403) for someone else's project, so we don't reveal that it exists
const projectNotFound = () =>
    new CustomError('Project not found', HTTP_STATUS_CODE.NOT_FOUND)

/** "My Careers" → "my-careers", or "my-careers-2", "-3"… if taken. */
export const generateUniqueRoute = async (name: string): Promise<string> => {
    const base = slugify(name) || FALLBACK_ROUTE
    let route = base
    for (let suffix = 2; await projectRepository.routeExists(route); suffix++) {
        route = `${base}-${suffix}`
    }
    return route
}

export const listProjects = (ownerId: string) =>
    projectRepository.findByOwner(ownerId)

export const createProject = async (ownerId: string, name: string) => {
    if (
        (await projectRepository.countByOwner(ownerId)) >= MAX_PROJECTS_PER_USER
    ) {
        throw new CustomError(
            `You can have at most ${MAX_PROJECTS_PER_USER} projects`,
            HTTP_STATUS_CODE.FORBIDDEN
        )
    }
    const route = await generateUniqueRoute(name)
    return projectRepository.create({ name, route, ownerId })
}

/** Renaming keeps the route, so published links never break. */
export const updateProject = async (
    ownerId: string,
    projectId: string,
    update: { name?: string; content?: IProjectContent }
) => {
    const project = await projectRepository.updateOwned(
        projectId,
        ownerId,
        update
    )
    if (!project) throw projectNotFound()
    return project
}

export const setPublished = async (
    ownerId: string,
    projectId: string,
    isPublished: boolean
) => {
    const project = await projectRepository.updateOwned(projectId, ownerId, {
        isPublished
    })
    if (!project) throw projectNotFound()
    return project
}

export const deleteProject = async (
    ownerId: string,
    projectId: string
): Promise<void> => {
    const project = await projectRepository.deleteOwned(projectId, ownerId)
    if (!project) throw projectNotFound()
}

export const getPublishedSite = async (route: string) => {
    const project = await projectRepository.findPublishedByRoute(route)
    if (!project) {
        throw new CustomError('Site not found', HTTP_STATUS_CODE.NOT_FOUND)
    }
    return {
        name: project.name,
        route: project.route,
        content: project.content
    }
}
