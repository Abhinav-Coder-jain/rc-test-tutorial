import { IProjectContent } from '../../interfaces/models'
import { ProjectModel } from '../models/project.model'

const findByOwner = (ownerId: string) =>
    ProjectModel.find({ ownerId }).sort({ createdAt: -1 })

const countByOwner = (ownerId: string) =>
    ProjectModel.countDocuments({ ownerId })

const routeExists = async (route: string): Promise<boolean> =>
    (await ProjectModel.exists({ route })) !== null

const findPublishedByRoute = (route: string) =>
    ProjectModel.findOne({ route, isPublished: true })

const create = (fields: { name: string; route: string; ownerId: string }) =>
    ProjectModel.create(fields)

const updateOwned = (
    id: string,
    ownerId: string,
    update: Partial<{
        name: string
        content: IProjectContent
        isPublished: boolean
    }>
) => ProjectModel.findOneAndUpdate({ _id: id, ownerId }, update, { new: true })

const deleteOwned = (id: string, ownerId: string) =>
    ProjectModel.findOneAndDelete({ _id: id, ownerId })

export default {
    findByOwner,
    countByOwner,
    routeExists,
    findPublishedByRoute,
    create,
    updateOwned,
    deleteOwned
}
