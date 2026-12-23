import { User } from '../models/user.model.js'
import { AppError } from '../utils/AppError.js'
import { verifyToken } from '../utils/token.js'

export const protect = async (req, res, next) => {
    const [scheme, token] = (req.headers.authorization ?? '').split(' ')

    if (scheme !== 'Bearer' || !token) {
        throw new AppError(401, 'Not authorized, no token')
    }

    let payload
    try {
        payload = verifyToken(token)
    } catch {
        throw new AppError(401, 'Not authorized, invalid or expired token')
    }

    // the token can outlive the account it was issued for
    req.user = await User.findById(payload.id)
    if (!req.user) {
        throw new AppError(401, 'Not authorized, user no longer exists')
    }

    next()
}
