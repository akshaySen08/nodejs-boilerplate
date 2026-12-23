import cors from 'cors'
import express from 'express'
import helmet from 'helmet'
import { env } from './config/env.js'
import { errorHandler, notFound } from './middleware/error.middleware.js'
import routes from './routes/index.js'

export const app = express()

app.use(helmet())
app.use(cors({ origin: env.CLIENT_ORIGIN === '*' ? '*' : env.CLIENT_ORIGIN.split(',').map((o) => o.trim()) }))
app.use(express.json())
app.use(express.urlencoded({ extended: false }))

app.use('/api', routes)

app.use(notFound)
app.use(errorHandler)
