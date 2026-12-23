import { rateLimit } from 'express-rate-limit'

// slows down password guessing on the login and register routes
export const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 20,
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    message: { success: false, message: 'Too many attempts, please try again later' },
})
