import { getAuth } from '@clerk/express'
import type { Request, Response, NextFunction } from 'express'
import { UnauthorizedError } from '../lib/errors.js'

export function requireAuth(req: Request, _res: Response, next: NextFunction): void {
  const { userId } = getAuth(req)
  if (!userId) {
    next(new UnauthorizedError())
    return
  }
  next()
}
