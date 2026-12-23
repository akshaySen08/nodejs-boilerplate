import { z } from 'zod'
import { requiredString } from './common.validator.js'

const email = z.string().trim().toLowerCase().pipe(z.email('Invalid email'))

export const registerSchema = z.object({
    name: requiredString.max(100),
    email,
    password: z
        .string()
        .min(8, 'Password must be at least 8 characters')
        // bcrypt ignores everything after 72 bytes
        .refine((value) => Buffer.byteLength(value) <= 72, 'Password is too long'),
})

// no length rules here, so accounts created under older rules can still log in
export const loginSchema = z.object({
    email,
    password: z.string().min(1, 'Required'),
})
