import { UserModel } from '../models/user.model'

const findById = (id: string) => UserModel.findById(id)

const findByEmail = (email: string) => UserModel.findOne({ email })

const findByEmailWithPassword = (email: string) =>
    UserModel.findOne({ email }).select('+passwordHash')

const create = (fields: {
    name: string
    email: string
    passwordHash: string
}) => UserModel.create(fields)

export default { findById, findByEmail, findByEmailWithPassword, create }
