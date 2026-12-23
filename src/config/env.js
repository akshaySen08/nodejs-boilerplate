import { z } from 'zod'

const schema = z
    .object({
        NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
        PORT: z.coerce.number().int().positive().default(3000),
        MONGO_URI: z.string().regex(/^mongodb(\+srv)?:\/\//, 'must start with mongodb:// or mongodb+srv://'),
        DB_NAME: z.string().min(1).default('boilerplate'),
        JWT_SECRET: z.string().min(1),
        JWT_EXPIRES_IN: z.string().regex(/^\d+[smhd]$/, 'use a value such as 15m, 12h or 3d').default('3d'),
        CLIENT_ORIGIN: z.string().min(1).default('*'),
    })
    .refine((env) => env.NODE_ENV !== 'production' || env.JWT_SECRET.length >= 32, {
        path: ['JWT_SECRET'],
        message: 'must be at least 32 characters in production',
    })

const result = schema.safeParse(process.env)

if (!result.success) {
    // fail at startup, not on the first request that needs the value
    console.error(`Invalid environment variables:\n${z.prettifyError(result.error)}`)
    process.exit(1)
}

export const env = result.data
