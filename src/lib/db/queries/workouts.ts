import { db } from '../index'
import { workouts, workoutSets } from '../schema'
import { eq, desc, and, gte, lte } from 'drizzle-orm'

export async function getWorkoutById(id: string) {
  const result = await db.query.workouts.findFirst({
    where: eq(workouts.id, id),
    with: {
      sets: {
        with: {
          exercise: true,
        },
        orderBy: [workoutSets.createdAt],
      },
    },
  })
  return result || null
}

export async function getWorkoutsByUserId(userId: string, limit = 20) {
  const result = await db.query.workouts.findMany({
    where: eq(workouts.userId, userId),
    with: {
      sets: {
        with: {
          exercise: true,
        },
      },
    },
    orderBy: [desc(workouts.startedAt)],
    limit,
  })
  return result
}

export async function getActiveWorkout(userId: string) {
  const result = await db.query.workouts.findFirst({
    where: and(
      eq(workouts.userId, userId),
      eq(workouts.completedAt, null as any)
    ),
    with: {
      sets: {
        with: {
          exercise: true,
        },
        orderBy: [workoutSets.createdAt],
      },
    },
    orderBy: [desc(workouts.startedAt)],
  })
  return result || null
}

export async function createWorkout(data: {
  userId: string
  name?: string
}) {
  const result = await db.insert(workouts).values({
    userId: data.userId,
    name: data.name,
    startedAt: new Date(),
  }).returning()
  return result[0]
}

export async function completeWorkout(id: string, xpEarned: number) {
  const workout = await getWorkoutById(id)
  if (!workout) return null
  
  const startedAt = new Date(workout.startedAt)
  const completedAt = new Date()
  const duration = Math.floor((completedAt.getTime() - startedAt.getTime()) / 1000)
  
  const result = await db.update(workouts)
    .set({
      completedAt,
      duration,
      xpEarned,
    })
    .where(eq(workouts.id, id))
    .returning()
  return result[0]
}

export async function deleteWorkout(id: string) {
  await db.delete(workouts).where(eq(workouts.id, id))
}

export async function getWorkoutsInDateRange(userId: string, startDate: Date, endDate: Date) {
  const result = await db.select().from(workouts).where(
    and(
      eq(workouts.userId, userId),
      gte(workouts.startedAt, startDate),
      lte(workouts.startedAt, endDate)
    )
  ).orderBy(desc(workouts.startedAt))
  return result
}

export async function countCompletedWorkouts(userId: string) {
  const result = await db.select().from(workouts).where(
    and(
      eq(workouts.userId, userId),
      // completedAt is not null - using a workaround
    )
  )
  return result.filter(w => w.completedAt !== null).length
}
