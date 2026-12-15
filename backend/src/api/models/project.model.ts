import { model, Schema } from 'mongoose'

import { IProject } from '../../interfaces/models'

const projectSchema = new Schema<IProject>(
    {
        name: { type: String, required: true, trim: true },
        route: { type: String, required: true, unique: true },
        ownerId: {
            type: Schema.Types.ObjectId,
            ref: 'User',
            required: true,
            index: true
        },
        isPublished: { type: Boolean, default: false },
        content: {
            headline: { type: String, default: '' },
            body: { type: String, default: '' }
        }
    },
    {
        timestamps: true,
        toJSON: {
            versionKey: false,
            transform: (_doc, ret: Record<string, unknown>) => {
                ret.id = String(ret._id)
                ret.ownerId = String(ret.ownerId)
                delete ret._id
                return ret
            }
        }
    }
)

export const ProjectModel = model<IProject>('Project', projectSchema)
