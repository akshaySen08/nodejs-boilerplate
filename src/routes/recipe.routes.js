import { Router } from 'express'
import { createRecipe, deleteRecipe, getRecipe, getRecipes, updateRecipe } from '../controllers/recipe.controller.js'
import { protect } from '../middleware/auth.middleware.js'
import { validate } from '../middleware/validate.middleware.js'
import { idParams } from '../validators/common.validator.js'
import { createRecipeSchema, updateRecipeSchema } from '../validators/recipe.validator.js'

const router = Router()

router.use(protect)

router.route('/').get(getRecipes).post(validate({ body: createRecipeSchema }), createRecipe)

router
    .route('/:id')
    .all(validate({ params: idParams }))
    .get(getRecipe)
    .patch(validate({ body: updateRecipeSchema }), updateRecipe)
    .delete(deleteRecipe)

export default router
