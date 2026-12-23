import { Router } from 'express'
import goalRoutes from './goal.routes.js'
import recipeRoutes from './recipe.routes.js'
import userRoutes from './user.routes.js'

const router = Router()

router.get('/health', (req, res) => res.json({ success: true, message: 'OK' }))
router.use('/users', userRoutes)
router.use('/goals', goalRoutes)
router.use('/recipes', recipeRoutes)

export default router
