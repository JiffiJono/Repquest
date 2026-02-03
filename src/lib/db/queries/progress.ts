import { db } from '../index'
import { exerciseProgress } from '../schema'
import { eq, and } from 'drizzle-orm'

export async function getProgressByUserAndExercise(userId: string, exerciseId: string) {
  const result = await db.select().from(exerciseProgress).where(
    and(
      eq(exerciseProgress.userId, userId),
      eq(exerciseProgress.exerciseId, exerciseId)
    )
  ).limit(1)
  return result[0] || null
}

export async function getProgressByUserId(userId: string) {
  const result = await db.query.exerciseProgress.findMany({
    where: eq(exerciseProgress.userId, userId),
    with: {
      exercise: true,
    },
  })
  return result
}

export async function createProgress(data: {
  userId: string
  exerciseId: string
  targetWeight: number
  targetReps: number
  targetSets: number
  minReps?: number
  maxReps?: number
}) {
  const result = await db.insert(exerciseProgress).values({
    userId: data.userId,
    exerciseId: data.exerciseId,
    targetWeight: data.targetWeight,
    targetReps: data.targetReps,
    targetSets: data.targetSets,
    minReps: data.minReps ?? 8,
    maxReps: data.maxReps ?? 12,
  }).returning()
  return result[0]
}

export async function updateProgress(id: string, data: Partial<{
  targetWeight: number
  targetReps: number
  targetSets: number
  minReps: number
  maxReps: number
  consecutiveSuccesses: number
  lastPerformed: Date
  prWeight: number
  prReps: number
}>) {
  const result = await db.update(exerciseProgress)
    .set({ ...data, updatedAt: new Date() })
    .where(eq(exerciseProgress.id, id))
    .returning()
  return result[0]
}

export async function upsertProgress(data: {
  userId: string
  exerciseId: string
  targetWeight: number
  targetReps: number
  targetSets: number
  minReps?: number
  maxReps?: number
}) {
  const existing = await getProgressByUserAndExercise(data.userId, data.exerciseId)
  
  if (existing) {
    return updateProgress(existing.id, {
      targetWeight: data.targetWeight,
      targetReps: data.targetReps,
      targetSets: data.targetSets,
      minReps: data.minReps,
      maxReps: data.maxReps,
      lastPerformed: new Date(),
    })
  }
  
  return createProgress(data)
}
