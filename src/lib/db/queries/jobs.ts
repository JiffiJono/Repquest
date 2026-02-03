import { db } from '../index'
import { jobs } from '../schema'
import { eq, desc, and, or } from 'drizzle-orm'

export async function getJobById(id: string) {
  const result = await db.select().from(jobs).where(eq(jobs.id, id)).limit(1)
  return result[0] || null
}

export async function getJobByIdempotencyKey(key: string) {
  const result = await db.select().from(jobs).where(eq(jobs.idempotencyKey, key)).limit(1)
  return result[0] || null
}

export async function getJobsByUserId(userId: string, limit = 20) {
  const result = await db.select().from(jobs)
    .where(eq(jobs.userId, userId))
    .orderBy(desc(jobs.createdAt))
    .limit(limit)
  return result
}

export async function getRecentJobs(limit = 50) {
  const result = await db.select().from(jobs)
    .orderBy(desc(jobs.createdAt))
    .limit(limit)
  return result
}

export async function getFailedJobs(limit = 50) {
  const result = await db.select().from(jobs)
    .where(eq(jobs.status, 'failed'))
    .orderBy(desc(jobs.createdAt))
    .limit(limit)
  return result
}

export async function createJob(data: {
  userId?: string
  type: string
  payload?: Record<string, unknown>
  idempotencyKey?: string
  maxAttempts?: number
}) {
  // Check for existing job with same idempotency key
  if (data.idempotencyKey) {
    const existing = await getJobByIdempotencyKey(data.idempotencyKey)
    if (existing) {
      return existing
    }
  }
  
  const result = await db.insert(jobs).values({
    userId: data.userId,
    type: data.type,
    payload: data.payload,
    idempotencyKey: data.idempotencyKey,
    maxAttempts: data.maxAttempts ?? 3,
  }).returning()
  return result[0]
}

export async function updateJobStatus(id: string, status: 'queued' | 'running' | 'succeeded' | 'failed', data?: {
  result?: Record<string, unknown>
  error?: string
}) {
  const updateData: Record<string, unknown> = { status }
  
  if (status === 'running') {
    updateData.startedAt = new Date()
    // Increment attempts
    const job = await getJobById(id)
    if (job) {
      updateData.attempts = job.attempts + 1
    }
  }
  
  if (status === 'succeeded' || status === 'failed') {
    updateData.completedAt = new Date()
  }
  
  if (data?.result) {
    updateData.result = data.result
  }
  
  if (data?.error) {
    updateData.error = data.error
  }
  
  const result = await db.update(jobs)
    .set(updateData)
    .where(eq(jobs.id, id))
    .returning()
  return result[0]
}

export async function canRetryJob(id: string): Promise<boolean> {
  const job = await getJobById(id)
  if (!job) return false
  return job.attempts < job.maxAttempts
}

export async function resetJobForRetry(id: string) {
  const result = await db.update(jobs)
    .set({
      status: 'queued',
      error: null,
      startedAt: null,
      completedAt: null,
    })
    .where(eq(jobs.id, id))
    .returning()
  return result[0]
}
