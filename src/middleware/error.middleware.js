import mongoose from 'mongoose'
import { ZodError } from 'zod'
import { env } from '../config/env.js'
import { AppError } from '../utils/AppError.js'

export const notFound = (req) => {
    throw new AppError(404, `Route not found: ${req.method} ${req.originalUrl}`)
}

const describe = (err) => {
    if (err instanceof ZodError) {
        const errors = err.issues.map((issue) => ({ field: issue.path.join('.'), message: issue.message }))
        return { status: 400, message: 'Validation failed', errors }
    }
    if (err instanceof mongoose.Error.ValidationError || err instanceof mongoose.Error.CastError) {
        return { status: 400, message: err.message }
    }
    // duplicate value on a unique index
    if (err.code === 11000) {
        return { status: 409, message: `${Object.keys(err.keyValue ?? {}).join(', ') || 'Value'} already exists` }
    }
    // AppError, and errors from Express such as malformed JSON
    return { status: err.statusCode ?? 500, message: err.message }
}

// Express recognises an error handler by its four arguments
export const errorHandler = (err, req, res, next) => {
    const { status, message, errors } = describe(err)
    const isProduction = env.NODE_ENV === 'production'

    if (status >= 500) console.error(err)

    res.status(status).json({
        success: false,
        message: status >= 500 && isProduction ? 'Something went wrong' : message,
        errors,
        stack: isProduction ? undefined : err.stack,
    })
}
