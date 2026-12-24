import type { NextFunction, Request, Response } from 'express'

type RateLimitEntry = { count: number; resetAt: number }

export function createRateLimiter(options: { windowMs: number; max: number; code: string; message: string }) {
  const hits = new Map<string, RateLimitEntry>()

  return (req: Request, res: Response, next: NextFunction) => {
    const now = Date.now()
    const key = req.ip || req.socket.remoteAddress || 'unknown'
    const entry = hits.get(key)

    if (!entry || entry.resetAt <= now) {
      hits.set(key, { count: 1, resetAt: now + options.windowMs })
      return next()
    }

    if (entry.count >= options.max) {
      const retryAfterSeconds = Math.max(1, Math.ceil((entry.resetAt - now) / 1000))
      res.setHeader('Retry-After', String(retryAfterSeconds))
      return res.status(429).json({ code: options.code, message: options.message })
    }

    entry.count += 1
    return next()
  }
}
