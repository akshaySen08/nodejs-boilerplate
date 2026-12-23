import { z } from 'zod'
import { requiredString, toUpdateSchema } from './common.validator.js'

const recipe = z.object({
    description: requiredString.max(2000),
    imagePath: requiredString,
    ingredients: z.array(
        z.object({
            name: requiredString,
            amount: z.number().positive(),
        })
    ),
})

// accepts one recipe or a list of them
export const createRecipeSchema = z.union([recipe, z.array(recipe).min(1).max(100)])

export const updateRecipeSchema = toUpdateSchema(recipe)
