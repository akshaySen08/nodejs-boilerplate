import { Router } from 'express'
import { getMe, loginUser, registerUser } from '../controllers/user.controller.js'
import { protect } from '../middleware/auth.middleware.js'
import { authLimiter } from '../middleware/rateLimit.middleware.js'
import { validate } from '../middleware/validate.middleware.js'
import { loginSchema, registerSchema } from '../validators/user.validator.js'

const router = Router()

router.post('/', authLimiter, validate({ body: registerSchema }), registerUser)
router.post('/login', authLimiter, validate({ body: loginSchema }), loginUser)
router.get('/me', protect, getMe)

export default router
