import cors from 'cors'
import express from 'express'
import { clerkMiddleware } from '@clerk/express'
import { errorHandler } from './middleware/error.js'
import { attemptRouter } from './modules/attempt/attempt.router.js'
import { quizRouter } from './modules/quiz/quiz.router.js'
import { registerMcpRoutes } from './mcp/server.js'

export function createApp() {
  const app = express()

  app.use(cors())
  app.use(clerkMiddleware())
  app.use(express.json())

  app.use('/api/quizzes', quizRouter)
  app.use('/api/quizzes', attemptRouter)

  registerMcpRoutes(app)

  app.use(errorHandler)

  return app
}
