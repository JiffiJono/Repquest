import { getUserById, updateUserStreak } from '@/lib/db/queries/users'

/**
 * Calculate if the user's streak should be maintained or reset
 * Streak continues if workouts are on consecutive days or every other day
 */
export async function calculateStreak(userId: string): Promise<{
  newStreak: number
  streakBroken: boolean
  message: string
}> {
  const user = await getUserById(userId)
  if (!user) {
    return { newStreak: 0, streakBroken: false, message: 'User not found' }
  }
  
  const now = new Date()
  const lastWorkout = user.lastWorkoutAt ? new Date(user.lastWorkoutAt) : null
  
  if (!lastWorkout) {
    // First workout ever
    return {
      newStreak: 1,
      streakBroken: false,
      message: '🔥 First workout! Streak started!',
    }
  }
  
  // Calculate days since last workout
  const msPerDay = 24 * 60 * 60 * 1000
  const daysSinceLastWorkout = Math.floor((now.getTime() - lastWorkout.getTime()) / msPerDay)
  
  if (daysSinceLastWorkout === 0) {
    // Same day - streak unchanged
    return {
      newStreak: user.currentStreak,
      streakBroken: false,
      message: `🔥 ${user.currentStreak} day streak!`,
    }
  }
  
  if (daysSinceLastWorkout <= 2) {
    // Within 2 days - streak continues
    const newStreak = user.currentStreak + 1
    return {
      newStreak,
      streakBroken: false,
      message: `🔥 ${newStreak} day streak! Keep it up!`,
    }
  }
  
  // More than 2 days - streak broken
  return {
    newStreak: 1,
    streakBroken: true,
    message: "Let's start a new streak! 💪",
  }
}

/**
 * Update user's streak after completing a workout
 */
export async function updateStreakOnWorkoutComplete(userId: string): Promise<{
  streak: number
  message: string
  leveledUp: boolean
}> {
  const { newStreak, message } = await calculateStreak(userId)
  
  const updatedUser = await updateUserStreak(userId, newStreak)
  
  if (!updatedUser) {
    return { streak: 0, message: 'Error updating streak', leveledUp: false }
  }
  
  // Check for level up
  const leveledUp = false // This would be checked in the XP service
  
  return {
    streak: newStreak,
    message,
    leveledUp,
  }
}

/**
 * Get streak status without updating
 */
export async function getStreakStatus(userId: string): Promise<{
  currentStreak: number
  longestStreak: number
  daysUntilStreakBreaks: number
  lastWorkoutAt: Date | null
}> {
  const user = await getUserById(userId)
  
  if (!user) {
    return {
      currentStreak: 0,
      longestStreak: 0,
      daysUntilStreakBreaks: 0,
      lastWorkoutAt: null,
    }
  }
  
  const now = new Date()
  const lastWorkout = user.lastWorkoutAt ? new Date(user.lastWorkoutAt) : null
  
  let daysUntilBreak = 2
  if (lastWorkout) {
    const msPerDay = 24 * 60 * 60 * 1000
    const daysSince = Math.floor((now.getTime() - lastWorkout.getTime()) / msPerDay)
    daysUntilBreak = Math.max(0, 2 - daysSince)
  }
  
  return {
    currentStreak: user.currentStreak,
    longestStreak: user.longestStreak,
    daysUntilStreakBreaks: daysUntilBreak,
    lastWorkoutAt: lastWorkout,
  }
}

// ============================================================
// Pure calculation functions for testing
// ============================================================

export interface UpdateStreakInput {
  currentStreak: number
  longestStreak: number
  lastWorkoutAt: Date | null
}

export interface UpdateStreakResult {
  newStreak: number
  longestStreak: number
  streakIncremented: boolean
  streakBroken: boolean
}

/**
 * Pure function to calculate streak update
 */
export function updateStreak(input: UpdateStreakInput): UpdateStreakResult {
  const { currentStreak, longestStreak, lastWorkoutAt } = input
  const now = new Date()
  
  if (!lastWorkoutAt) {
    // First workout
    return {
      newStreak: 1,
      longestStreak: Math.max(longestStreak, 1),
      streakIncremented: true,
      streakBroken: false,
    }
  }
  
  // Check if same day
  const isSameDay = (d1: Date, d2: Date) => {
    return d1.getUTCFullYear() === d2.getUTCFullYear() &&
           d1.getUTCMonth() === d2.getUTCMonth() &&
           d1.getUTCDate() === d2.getUTCDate()
  }
  
  if (isSameDay(now, lastWorkoutAt)) {
    // Same day - no increment
    return {
      newStreak: currentStreak,
      longestStreak,
      streakIncremented: false,
      streakBroken: false,
    }
  }
  
  // Calculate days since last workout
  const msPerDay = 24 * 60 * 60 * 1000
  const startOfToday = new Date(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate())
  const startOfLastWorkout = new Date(lastWorkoutAt.getUTCFullYear(), lastWorkoutAt.getUTCMonth(), lastWorkoutAt.getUTCDate())
  const daysSince = Math.floor((startOfToday.getTime() - startOfLastWorkout.getTime()) / msPerDay)
  
  if (daysSince === 1) {
    // Yesterday - streak continues
    const newStreak = currentStreak + 1
    return {
      newStreak,
      longestStreak: Math.max(longestStreak, newStreak),
      streakIncremented: true,
      streakBroken: false,
    }
  }
  
  // Streak broken
  return {
    newStreak: 1,
    longestStreak,
    streakIncremented: true,
    streakBroken: true,
  }
}

export interface CheckStreakExpiryResult {
  isExpired: boolean
  hoursRemaining: number
}

/**
 * Check if streak is about to expire
 */
export function checkStreakExpiry(lastWorkoutAt: Date | null): CheckStreakExpiryResult {
  if (!lastWorkoutAt) {
    return { isExpired: true, hoursRemaining: 0 }
  }
  
  const now = new Date()
  const msPerHour = 60 * 60 * 1000
  const hoursSince = (now.getTime() - lastWorkoutAt.getTime()) / msPerHour
  
  // Streak expires after 48 hours (2 days)
  const hoursRemaining = Math.max(0, 48 - hoursSince)
  
  return {
    isExpired: hoursRemaining === 0,
    hoursRemaining: Math.floor(hoursRemaining),
  }
}

/**
 * Calculate bonus percentage based on streak length
 */
export function calculateStreakBonus(streakDays: number): number {
  if (streakDays >= 30) return 100
  if (streakDays >= 14) return 50
  if (streakDays >= 7) return 25
  if (streakDays >= 3) return 10
  return 0
}
