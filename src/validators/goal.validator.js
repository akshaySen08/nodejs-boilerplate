import { z } from 'zod'
import { requiredString, toUpdateSchema } from './common.validator.js'

export const createGoalSchema = z.object({
    text: requiredString.max(500),
})

export const updateGoalSchema = toUpdateSchema(createGoalSchema)
