import mongoose from 'mongoose'
import { app } from './app.js'
import { connectDb } from './config/db.js'
import { env } from './config/env.js'

try {
    await connectDb()
} catch (error) {
    console.error(`MongoDB connection failed: ${error.message}`)
    process.exit(1)
}

const server = app.listen(env.PORT, (error) => {
    if (error) throw error
    console.log(`Server is running on port ${env.PORT}`)
})

// let in-flight requests finish before the process exits
const shutdown = () => {
    server.close(async () => {
        await mongoose.disconnect()
        process.exit(0)
    })
}

process.once('SIGINT', shutdown)
process.once('SIGTERM', shutdown)
