import { model, Schema } from 'mongoose'

import { IUser } from '../../interfaces/models'

const userSchema = new Schema<IUser>(
    {
        name: { type: String, required: true, trim: true },
        email: {
            type: String,
            required: true,
            unique: true,
            lowercase: true,
            trim: true
        },
        // select: false — never returned by queries unless explicitly asked for
        passwordHash: { type: String, required: true, select: false }
    },
    {
        timestamps: true,
        toJSON: {
            versionKey: false,
            transform: (_doc, ret: Record<string, unknown>) => {
                ret.id = String(ret._id)
                delete ret._id
                delete ret.passwordHash
                return ret
            }
        }
    }
)

export const UserModel = model<IUser>('User', userSchema)
