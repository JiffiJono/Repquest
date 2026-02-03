import { z } from 'zod'

// Auth schemas
export const signUpSchema = z.object({
  email: z.string().email('Please enter a valid email'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
  displayName: z.string().min(1).max(50).optional(),
})

export const signInSchema = z.object({
  email: z.string().email('Please enter a valid email'),
  password: z.string().min(1, 'Password is required'),
})

// Workout schemas
export const createWorkoutSchema = z.object({
  name: z.string().min(1).max(100).optional(),
})

export const logSetSchema = z.object({
  workoutId: z.string().uuid(),
  exerciseId: z.string().uuid(),
  weight: z.number().positive('Weight must be positive').max(1000, 'Weight seems too high'),
  reps: z.number().int().positive('Reps must be positive').max(100, 'Reps seems too high'),
  isWarmup: z.boolean().optional().default(false),
  notes: z.string().max(500).optional(),
})

export const updateSetSchema = z.object({
  id: z.string().uuid(),
  weight: z.number().positive().max(1000).optional(),
  reps: z.number().int().positive().max(100).optional(),
  isWarmup: z.boolean().optional(),
  notes: z.string().max(500).optional(),
})

// Exercise schemas
export const createExerciseSchema = z.object({
  name: z.string().min(1, 'Exercise name is required').max(100),
  category: z.enum(['chest', 'back', 'shoulders', 'legs', 'arms', 'core', 'other']),
  equipment: z.string().max(50).optional(),
})

// Progress schemas
export const updateProgressSettingsSchema = z.object({
  exerciseId: z.string().uuid(),
  minReps: z.number().int().min(1).max(30).optional(),
  maxReps: z.number().int().min(1).max(30).optional(),
  targetSets: z.number().int().min(1).max(10).optional(),
}).refine(
  (data) => !data.minReps || !data.maxReps || data.minReps <= data.maxReps,
  { message: 'Min reps must be less than or equal to max reps' }
)

// Checkout schema
export const createCheckoutSchema = z.object({
  priceId: z.string().min(1, 'Price ID is required'),
})

// Type exports
export type SignUpInput = z.infer<typeof signUpSchema>
export type SignInInput = z.infer<typeof signInSchema>
export type CreateWorkoutInput = z.infer<typeof createWorkoutSchema>
export type LogSetInput = z.infer<typeof logSetSchema>
export type UpdateSetInput = z.infer<typeof updateSetSchema>
export type CreateExerciseInput = z.infer<typeof createExerciseSchema>
export type UpdateProgressSettingsInput = z.infer<typeof updateProgressSettingsSchema>
export type CreateCheckoutInput = z.infer<typeof createCheckoutSchema>
