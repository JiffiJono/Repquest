import { z } from "zod"

// Auth schemas
export const signUpSchema = z.object({
  email: z.string().email("Invalid email address"),
  password: z.string().min(8, "Password must be at least 8 characters"),
  displayName: z.string().min(1, "Display name is required").max(50),
})

export const signInSchema = z.object({
  email: z.string().email("Invalid email address"),
  password: z.string().min(1, "Password is required"),
})

export type SignUpInput = z.infer<typeof signUpSchema>
export type SignInInput = z.infer<typeof signInSchema>

// Workout Set schema
export const setSchema = z.object({
  workoutId: z.string().uuid("Invalid workout ID"),
  exerciseId: z.string().uuid("Invalid exercise ID"),
  reps: z.number().int().min(1, "Reps must be at least 1").max(999),
  weight: z.number().min(0, "Weight cannot be negative").max(9999),
  setNumber: z.number().int().min(1, "Set number must be at least 1").optional(),
  isWarmup: z.boolean().optional().default(false),
  notes: z.string().max(500).optional(),
})

export type SetInput = z.infer<typeof setSchema>
export const logSetSchema = setSchema // Alias for backward compatibility

// Workout schema
export const workoutSchema = z.object({
  name: z.string().max(100).optional(),
})

export type WorkoutInput = z.infer<typeof workoutSchema>

// Exercise schema
export const exerciseSchema = z.object({
  name: z.string().min(1, "Name is required").max(100),
  category: z.string().min(1, "Category is required"),
  equipment: z.string().optional(),
})

export type ExerciseInput = z.infer<typeof exerciseSchema>

// Update set schema (for PATCH requests)
export const updateSetSchema = z.object({
  reps: z.number().int().min(1).max(999).optional(),
  weight: z.number().min(0).max(9999).optional(),
  isWarmup: z.boolean().optional(),
  notes: z.string().max(500).optional(),
})

export type UpdateSetInput = z.infer<typeof updateSetSchema>
