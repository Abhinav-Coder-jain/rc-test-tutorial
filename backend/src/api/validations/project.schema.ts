import { z } from 'zod'

const projectName = z
    .string()
    .trim()
    .min(1, 'Name is required')
    .max(60, 'Name is too long')

export const projectIdParamsSchema = z.object({
    id: z.string().regex(/^[a-f\d]{24}$/i, 'Invalid project id')
})

export const siteRouteParamsSchema = z.object({
    route: z.string().regex(/^[a-z0-9-]{1,60}$/, 'Invalid site address')
})

export const createProjectSchema = z.object({ name: projectName })

export const updateProjectSchema = z
    .object({
        name: projectName.optional(),
        content: z
            .object({
                headline: z.string().trim().max(120, 'Headline is too long'),
                body: z.string().max(5000, 'Body is too long')
            })
            .optional()
    })
    .refine(data => data.name !== undefined || data.content !== undefined, {
        message: 'Nothing to update'
    })

export const publishProjectSchema = z.object({ isPublished: z.boolean() })
