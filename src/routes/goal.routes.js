import { Router } from 'express'
import { createGoal, deleteGoal, getGoal, getGoals, updateGoal } from '../controllers/goal.controller.js'
import { protect } from '../middleware/auth.middleware.js'
import { validate } from '../middleware/validate.middleware.js'
import { idParams } from '../validators/common.validator.js'
import { createGoalSchema, updateGoalSchema } from '../validators/goal.validator.js'

const router = Router()

router.use(protect)

router.route('/').get(getGoals).post(validate({ body: createGoalSchema }), createGoal)

router
    .route('/:id')
    .all(validate({ params: idParams }))
    .get(getGoal)
    .patch(validate({ body: updateGoalSchema }), updateGoal)
    .delete(deleteGoal)

export default router
