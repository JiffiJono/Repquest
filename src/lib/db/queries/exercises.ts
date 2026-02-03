import { db } from '../index'
import { exercises } from '../schema'
import { eq, and, or, isNull } from 'drizzle-orm'

export async function getExercises(userId?: string) {
  // Get default exercises and user's custom exercises
  const result = await db.select().from(exercises).where(
    or(
      isNull(exercises.userId),
      userId ? eq(exercises.userId, userId) : undefined
    )
  )
  return result
}

export async function getExerciseById(id: string) {
  const result = await db.select().from(exercises).where(eq(exercises.id, id)).limit(1)
  return result[0] || null
}

export async function getExercisesByCategory(category: string, userId?: string) {
  const result = await db.select().from(exercises).where(
    and(
      eq(exercises.category, category),
      or(
        isNull(exercises.userId),
        userId ? eq(exercises.userId, userId) : undefined
      )
    )
  )
  return result
}

export async function createExercise(data: {
  name: string
  category: string
  equipment?: string
  userId?: string
  isCustom?: boolean
}) {
  const result = await db.insert(exercises).values({
    name: data.name,
    category: data.category,
    equipment: data.equipment,
    userId: data.userId,
    isCustom: data.isCustom ?? !!data.userId,
  }).returning()
  return result[0]
}

export async function deleteExercise(id: string, userId: string) {
  // Only allow deleting custom exercises owned by the user
  await db.delete(exercises).where(
    and(
      eq(exercises.id, id),
      eq(exercises.userId, userId),
      eq(exercises.isCustom, true)
    )
  )
}

// Default exercises seed data
export const DEFAULT_EXERCISES = [
  // Chest
  { name: 'Bench Press', category: 'chest', equipment: 'barbell' },
  { name: 'Incline Bench Press', category: 'chest', equipment: 'barbell' },
  { name: 'Dumbbell Bench Press', category: 'chest', equipment: 'dumbbell' },
  { name: 'Dumbbell Flyes', category: 'chest', equipment: 'dumbbell' },
  { name: 'Cable Crossover', category: 'chest', equipment: 'cable' },
  { name: 'Push-ups', category: 'chest', equipment: 'bodyweight' },
  
  // Back
  { name: 'Deadlift', category: 'back', equipment: 'barbell' },
  { name: 'Barbell Row', category: 'back', equipment: 'barbell' },
  { name: 'Pull-ups', category: 'back', equipment: 'bodyweight' },
  { name: 'Lat Pulldown', category: 'back', equipment: 'cable' },
  { name: 'Seated Cable Row', category: 'back', equipment: 'cable' },
  { name: 'Dumbbell Row', category: 'back', equipment: 'dumbbell' },
  
  // Shoulders
  { name: 'Overhead Press', category: 'shoulders', equipment: 'barbell' },
  { name: 'Dumbbell Shoulder Press', category: 'shoulders', equipment: 'dumbbell' },
  { name: 'Lateral Raises', category: 'shoulders', equipment: 'dumbbell' },
  { name: 'Front Raises', category: 'shoulders', equipment: 'dumbbell' },
  { name: 'Face Pulls', category: 'shoulders', equipment: 'cable' },
  
  // Legs
  { name: 'Squat', category: 'legs', equipment: 'barbell' },
  { name: 'Leg Press', category: 'legs', equipment: 'machine' },
  { name: 'Romanian Deadlift', category: 'legs', equipment: 'barbell' },
  { name: 'Leg Curl', category: 'legs', equipment: 'machine' },
  { name: 'Leg Extension', category: 'legs', equipment: 'machine' },
  { name: 'Calf Raises', category: 'legs', equipment: 'machine' },
  { name: 'Lunges', category: 'legs', equipment: 'dumbbell' },
  
  // Arms
  { name: 'Barbell Curl', category: 'arms', equipment: 'barbell' },
  { name: 'Dumbbell Curl', category: 'arms', equipment: 'dumbbell' },
  { name: 'Hammer Curl', category: 'arms', equipment: 'dumbbell' },
  { name: 'Tricep Pushdown', category: 'arms', equipment: 'cable' },
  { name: 'Skull Crushers', category: 'arms', equipment: 'barbell' },
  { name: 'Tricep Dips', category: 'arms', equipment: 'bodyweight' },
  
  // Core
  { name: 'Plank', category: 'core', equipment: 'bodyweight' },
  { name: 'Crunches', category: 'core', equipment: 'bodyweight' },
  { name: 'Leg Raises', category: 'core', equipment: 'bodyweight' },
  { name: 'Cable Woodchop', category: 'core', equipment: 'cable' },
  { name: 'Russian Twist', category: 'core', equipment: 'bodyweight' },
]

export async function seedDefaultExercises() {
  // Check if exercises already exist
  const existing = await db.select().from(exercises).where(isNull(exercises.userId)).limit(1)
  if (existing.length > 0) {
    return // Already seeded
  }
  
  await db.insert(exercises).values(
    DEFAULT_EXERCISES.map(e => ({
      name: e.name,
      category: e.category,
      equipment: e.equipment,
      isCustom: false,
    }))
  )
}
