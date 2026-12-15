import {
    createProjectSchema,
    projectIdParamsSchema,
    publishProjectSchema,
    siteRouteParamsSchema,
    updateProjectSchema
} from '../project.schema'

describe('project schemas', () => {
    it('createProjectSchema trims the name and rejects blanks', () => {
        expect(createProjectSchema.parse({ name: '  Careers ' })).toEqual({
            name: 'Careers'
        })
        expect(createProjectSchema.safeParse({ name: '  ' }).success).toBe(
            false
        )
    })

    it('projectIdParamsSchema only accepts 24-character hex ids', () => {
        expect(
            projectIdParamsSchema.safeParse({ id: '507f191e810c19729de860ea' })
                .success
        ).toBe(true)
        expect(projectIdParamsSchema.safeParse({ id: '123' }).success).toBe(
            false
        )
    })

    it('siteRouteParamsSchema only accepts slug characters', () => {
        expect(
            siteRouteParamsSchema.safeParse({ route: 'my-careers-2' }).success
        ).toBe(true)
        expect(
            siteRouteParamsSchema.safeParse({ route: '../admin' }).success
        ).toBe(false)
    })

    it('updateProjectSchema needs a name or content', () => {
        expect(
            updateProjectSchema.safeParse({}).error?.issues[0]?.message
        ).toBe('Nothing to update')
        expect(
            updateProjectSchema.safeParse({ name: 'New name' }).success
        ).toBe(true)
        expect(
            updateProjectSchema.safeParse({
                content: { headline: 'Hi', body: 'Text' }
            }).success
        ).toBe(true)
    })

    it('updateProjectSchema limits the headline length', () => {
        const result = updateProjectSchema.safeParse({
            content: { headline: 'x'.repeat(121), body: '' }
        })
        expect(result.error?.issues[0]?.message).toBe('Headline is too long')
    })

    it('publishProjectSchema needs a real boolean (not the string "true")', () => {
        expect(
            publishProjectSchema.safeParse({ isPublished: true }).success
        ).toBe(true)
        expect(
            publishProjectSchema.safeParse({ isPublished: 'true' }).success
        ).toBe(false)
    })
})
