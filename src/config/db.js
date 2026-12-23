import mongoose from 'mongoose'
import { env } from './env.js'

export const connectDb = async () => {
    const { connection } = await mongoose.connect(env.MONGO_URI, { dbName: env.DB_NAME })
    console.log(`MongoDB connected: ${connection.host}/${connection.name}`)
}
