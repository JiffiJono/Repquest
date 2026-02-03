import { db } from '../index'
import { workoutSets } from '../schema'
import { eq, and, desc } from 'drizzle-orm'

export async function getSetById(id: string) {
  const result = await db.query.workoutSets.findFirst({
    where: eq(workoutSets.id, id),
    with: {
      exercise: true,
    },
  })
  return result || null
}

export async function getSetsByWorkoutId(workoutId: string) {
  const result = await db.query.workoutSets.findMany({
    where: eq(workoutSets.workoutId, workoutId),
    with: {
      exercise: true,
    },
    orderBy: [workoutSets.createdAt],
  })
  return result
}

export async function getLastSetsForExercise(exerciseId: string, workoutId: string) {
  // Get the sets from the current workout for this exercise
  const result = await db.select().from(workoutSets).where(
    and(
      eq(workoutSets.workoutId, workoutId),
      eq(workoutSets.exerciseId, exerciseId)
    )
  ).orderBy(workoutSets.setNumber)
  return result
}

export async function createSet(data: {
  workoutId: string
  exerciseId: string
  setNumber: number
  weight: number
  reps: number
  isWarmup?: boolean
  notes?: string
}) {
  const result = await db.insert(workoutSets).values({
    workoutId: data.workoutId,
    exerciseId: data.exerciseId,
    setNumber: data.setNumber,
    weight: data.weight,
    reps: data.reps,
    isWarmup: data.isWarmup ?? false,
    notes: data.notes,
  }).returning()
  return result[0]
}

export async function updateSet(id: string, data: Partial<{
  weight: number
  reps: number
  isWarmup: boolean
  notes: string
}>) {
  const result = await db.update(workoutSets)
    .set(data)
    .where(eq(workoutSets.id, id))
    .returning()
  return result[0]
}

export async function deleteSet(id: string) {
  await db.delete(workoutSets).where(eq(workoutSets.id, id))
}

export async function getSetCountForExerciseInWorkout(workoutId: string, exerciseId: string) {
  const result = await db.select().from(workoutSets).where(
    and(
      eq(workoutSets.workoutId, workoutId),
      eq(workoutSets.exerciseId, exerciseId),
      eq(workoutSets.isWarmup, false)
    )
  )
  return result.length
}
