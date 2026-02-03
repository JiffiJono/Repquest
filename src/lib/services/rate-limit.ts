// Rate limiting using in-memory Map with TTL
// LIMITATION: This only works within a single process
// For production with multiple instances, upgrade to Redis

interface RateLimitEntry {
  count: number
  resetAt: number
}

const rateLimitStore = new Map<string, RateLimitEntry>()

// Clean up expired entries periodically
setInterval(() => {
  const now = Date.now()
  for (const [key, entry] of rateLimitStore.entries()) {
    if (entry.resetAt < now) {
      rateLimitStore.delete(key)
    }
  }
}, 60000) // Clean every minute

interface RateLimitConfig {
  windowMs: number // Time window in milliseconds
  maxRequests: number // Max requests per window
}

interface RateLimitResult {
  allowed: boolean
  remaining: number
  resetAt: Date
}

/**
 * Check and update rate limit for a key
 */
export function checkRateLimit(
  key: string,
  config: RateLimitConfig
): RateLimitResult {
  const now = Date.now()
  const entry = rateLimitStore.get(key)
  
  // If no entry or expired, create new
  if (!entry || entry.resetAt < now) {
    const resetAt = now + config.windowMs
    rateLimitStore.set(key, { count: 1, resetAt })
    return {
      allowed: true,
      remaining: config.maxRequests - 1,
      resetAt: new Date(resetAt),
    }
  }
  
  // Check if under limit
  if (entry.count < config.maxRequests) {
    entry.count++
    return {
      allowed: true,
      remaining: config.maxRequests - entry.count,
      resetAt: new Date(entry.resetAt),
    }
  }
  
  // Over limit
  return {
    allowed: false,
    remaining: 0,
    resetAt: new Date(entry.resetAt),
  }
}

// Pre-configured rate limiters

/**
 * Auth rate limiter: 5 attempts per 15 minutes per IP
 */
export function checkAuthRateLimit(ip: string): RateLimitResult {
  return checkRateLimit(`auth:${ip}`, {
    windowMs: 15 * 60 * 1000, // 15 minutes
    maxRequests: 5,
  })
}

/**
 * API rate limiter: 100 requests per minute per user
 */
export function checkApiRateLimit(userId: string): RateLimitResult {
  return checkRateLimit(`api:${userId}`, {
    windowMs: 60 * 1000, // 1 minute
    maxRequests: 100,
  })
}

/**
 * Checkout rate limiter: 3 attempts per hour per user
 */
export function checkCheckoutRateLimit(userId: string): RateLimitResult {
  return checkRateLimit(`checkout:${userId}`, {
    windowMs: 60 * 60 * 1000, // 1 hour
    maxRequests: 3,
  })
}

/**
 * Export rate limiter: 10 exports per day per user
 */
export function checkExportRateLimit(userId: string): RateLimitResult {
  return checkRateLimit(`export:${userId}`, {
    windowMs: 24 * 60 * 60 * 1000, // 24 hours
    maxRequests: 10,
  })
}
