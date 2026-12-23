import { z } from 'zod'

export const idParams = z.object({
    id: z.string().regex(/^[a-f\d]{24}$/i, 'Invalid id'),
})

export const requiredString = z.string().trim().min(1, 'Required')

// PATCH bodies: every field is optional, but at least one must be present
export const toUpdateSchema = (schema) =>
    schema.partial().refine((data) => Object.keys(data).length > 0, 'Provide at least one field to update')
