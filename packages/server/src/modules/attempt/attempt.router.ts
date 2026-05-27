import { Router } from 'express'
import { getAuth } from '@clerk/express'
import * as AttemptService from './attempt.service.js'
import { SubmitAttemptSchema } from './attempt.schema.js'

export const attemptRouter = Router()

// POST /api/quizzes/:id/attempts — public, userId recorded if authenticated
attemptRouter.post('/:id/attempts', async (req, res, next) => {
  try {
    const { userId } = getAuth(req)
    const dto = SubmitAttemptSchema.parse(req.body ?? {})
    const result = await AttemptService.submitAttempt(req.params.id, userId ?? null, dto)
    res.json(result)
  } catch (err) {
    next(err)
  }
})
