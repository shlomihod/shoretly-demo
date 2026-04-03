import { Request, Response, NextFunction } from 'express'
import { API_KEY } from './config'

export function requireAuth(req: Request, res: Response, next: NextFunction): void {
  const key = req.headers['x-api-key']

  if (!key || key !== API_KEY) {
    res.status(401).json({
      error: { code: 'UNAUTHORIZED', message: 'Invalid or missing API key' }
    })
    return
  }

  next()
}
