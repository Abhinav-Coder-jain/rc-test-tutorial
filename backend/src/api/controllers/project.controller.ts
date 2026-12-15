import { Request, Response } from 'express'

import * as projectService from '../services/project.service'
import { HTTP_STATUS_CODE } from '../utils/http-status'

/**
 * @desc List my projects, newest first
 * @route GET /api/projects
 */
export const getProjects = async (
    req: Request,
    res: Response
): Promise<void> => {
    const projects = await projectService.listProjects(req.userId as string)
    res.status(HTTP_STATUS_CODE.OK).json({ success: true, data: projects })
}

/**
 * @desc Create a project
 * @route POST /api/projects
 */
export const createProject = async (
    req: Request,
    res: Response
): Promise<void> => {
    const project = await projectService.createProject(
        req.userId as string,
        req.body.name
    )
    res.status(HTTP_STATUS_CODE.CREATED).json({ success: true, data: project })
}

/**
 * @desc Rename a project or edit its content
 * @route PATCH /api/projects/:id
 */
export const updateProject = async (
    req: Request,
    res: Response
): Promise<void> => {
    const project = await projectService.updateProject(
        req.userId as string,
        req.params.id,
        req.body
    )
    res.status(HTTP_STATUS_CODE.OK).json({ success: true, data: project })
}

/**
 * @desc Publish or unpublish a project
 * @route PATCH /api/projects/:id/publish
 */
export const setPublished = async (
    req: Request,
    res: Response
): Promise<void> => {
    const project = await projectService.setPublished(
        req.userId as string,
        req.params.id,
        req.body.isPublished
    )
    res.status(HTTP_STATUS_CODE.OK).json({ success: true, data: project })
}

/**
 * @desc Delete a project
 * @route DELETE /api/projects/:id
 */
export const deleteProject = async (
    req: Request,
    res: Response
): Promise<void> => {
    await projectService.deleteProject(req.userId as string, req.params.id)
    res.status(HTTP_STATUS_CODE.NO_CONTENT).end()
}
