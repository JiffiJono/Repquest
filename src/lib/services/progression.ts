import { getProgressByUserAndExercise, updateProgress, createProgress } from '@/lib/db/queries/progress'
import { getSetsByWorkoutId } from '@/lib/db/queries/sets'

export interface ProgressionResult {
  action: 'add_reps' | 'add_weight' | 'maintain' | 'new_exercise'
  message: string
  currentWeight: number
  currentReps: number
  targetWeight: number
  targetReps: number
  targetSets: number
}

/**
 * Double progression logic:
 * 1. Start at bottom of rep range (e.g., 8 reps)
 * 2. Add reps each session until top of range (e.g., 12 reps)
 * 3. When all sets hit top of range, increase weight and drop to bottom
 */
export async function calculateProgression(
  userId: string,
  exerciseId: string,
  completedSets: Array<{ weight: number; reps: number; isWarmup: boolean }>
): Promise<ProgressionResult> {
  // Filter out warmup sets
  const workingSets = completedSets.filter(s => !s.isWarmup)
  
  if (workingSets.length === 0) {
    return {
      action: 'new_exercise',
      message: 'Log your working sets to get a progression recommendation.',
      currentWeight: 0,
      currentReps: 0,
      targetWeight: 0,
      targetReps: 8,
      targetSets: 3,
    }
  }
  
  // Get existing progress for this exercise
  let progress = await getProgressByUserAndExercise(userId, exerciseId)
  
  // Calculate current session stats
  const avgWeight = workingSets.reduce((sum, s) => sum + s.weight, 0) / workingSets.length
  const avgReps = Math.round(workingSets.reduce((sum, s) => sum + s.reps, 0) / workingSets.length)
  const minReps = Math.min(...workingSets.map(s => s.reps))
  const maxReps = Math.max(...workingSets.map(s => s.reps))
  
  // Default rep range
  const MIN_REPS = progress?.minReps ?? 8
  const MAX_REPS = progress?.maxReps ?? 12
  const WEIGHT_INCREMENT = 2.5 // kg
  
  if (!progress) {
    // First time doing this exercise - create progress record
    await createProgress({
      userId,
      exerciseId,
      targetWeight: avgWeight,
      targetReps: MIN_REPS,
      targetSets: workingSets.length,
      minReps: MIN_REPS,
      maxReps: MAX_REPS,
    })
    
    return {
      action: 'new_exercise',
      message: `Great first session! Next time, aim for ${MIN_REPS} reps on all sets at ${avgWeight}kg.`,
      currentWeight: avgWeight,
      currentReps: avgReps,
      targetWeight: avgWeight,
      targetReps: MIN_REPS,
      targetSets: workingSets.length,
    }
  }
  
  // Check if all sets hit the top of the rep range
  const allSetsHitMax = workingSets.every(s => s.reps >= MAX_REPS)
  
  // Check if performance was good (hit target reps on target weight)
  const hitTarget = avgWeight >= progress.targetWeight && avgReps >= progress.targetReps
  
  let result: ProgressionResult
  
  if (allSetsHitMax && avgWeight >= progress.targetWeight) {
    // Time to increase weight!
    const newWeight = avgWeight + WEIGHT_INCREMENT
    
    await updateProgress(progress.id, {
      targetWeight: newWeight,
      targetReps: MIN_REPS,
      consecutiveSuccesses: progress.consecutiveSuccesses + 1,
      lastPerformed: new Date(),
      prWeight: Math.max(progress.prWeight ?? 0, avgWeight),
      prReps: Math.max(progress.prReps ?? 0, maxReps),
    })
    
    result = {
      action: 'add_weight',
      message: `🎉 Excellent! You hit ${MAX_REPS} reps on all sets. Next session: increase to ${newWeight}kg for ${MIN_REPS} reps.`,
      currentWeight: avgWeight,
      currentReps: avgReps,
      targetWeight: newWeight,
      targetReps: MIN_REPS,
      targetSets: workingSets.length,
    }
  } else if (hitTarget) {
    // Good session - increase reps next time
    const newTargetReps = Math.min(progress.targetReps + 1, MAX_REPS)
    
    await updateProgress(progress.id, {
      targetReps: newTargetReps,
      consecutiveSuccesses: progress.consecutiveSuccesses + 1,
      lastPerformed: new Date(),
      prReps: Math.max(progress.prReps ?? 0, maxReps),
    })
    
    result = {
      action: 'add_reps',
      message: `💪 Good work! Next session: aim for ${newTargetReps} reps at ${progress.targetWeight}kg.`,
      currentWeight: avgWeight,
      currentReps: avgReps,
      targetWeight: progress.targetWeight,
      targetReps: newTargetReps,
      targetSets: workingSets.length,
    }
  } else {
    // Didn't hit target - maintain same target
    await updateProgress(progress.id, {
      consecutiveSuccesses: 0,
      lastPerformed: new Date(),
    })
    
    result = {
      action: 'maintain',
      message: `Keep pushing! Next session: try to hit ${progress.targetReps} reps at ${progress.targetWeight}kg.`,
      currentWeight: avgWeight,
      currentReps: avgReps,
      targetWeight: progress.targetWeight,
      targetReps: progress.targetReps,
      targetSets: progress.targetSets,
    }
  }
  
  return result
}

/**
 * Get progression suggestions for all exercises in a workout
 */
export async function getWorkoutProgressionSummary(
  userId: string,
  workoutId: string
): Promise<Map<string, ProgressionResult>> {
  const sets = await getSetsByWorkoutId(workoutId)
  const results = new Map<string, ProgressionResult>()
  
  // Group sets by exercise
  const setsByExercise = new Map<string, typeof sets>()
  for (const set of sets) {
    const exerciseId = set.exerciseId
    if (!setsByExercise.has(exerciseId)) {
      setsByExercise.set(exerciseId, [])
    }
    setsByExercise.get(exerciseId)!.push(set)
  }
  
  // Calculate progression for each exercise
  for (const [exerciseId, exerciseSets] of setsByExercise) {
    const progression = await calculateProgression(
      userId,
      exerciseId,
      exerciseSets.map((s: typeof sets[0]) => ({
        weight: s.weight,
        reps: s.reps,
        isWarmup: s.isWarmup,
      }))
    )
    results.set(exerciseId, progression)
  }
  
  return results
}

/**
 * Calculate XP earned from a workout
 */
export function calculateWorkoutXp(
  setsCompleted: number,
  exercisesCompleted: number,
  personalRecords: number,
  streakDays: number
): number {
  let xp = 0
  
  // Base XP for completing workout
  xp += 50
  
  // XP per set
  xp += setsCompleted * 5
  
  // Bonus for multiple exercises
  xp += Math.max(0, (exercisesCompleted - 1) * 10)
  
  // Big bonus for PRs
  xp += personalRecords * 25
  
  // Streak multiplier (up to 2x)
  const streakMultiplier = Math.min(2, 1 + (streakDays * 0.1))
  xp = Math.round(xp * streakMultiplier)
  
  return xp
}

// ============================================================
// Pure calculation functions for testing
// ============================================================

export interface CalculateNextProgressionInput {
  currentReps: number
  currentWeight: number
  setsCompleted: number
  targetSets: number
  minReps: number
  maxReps: number
  weightIncrement: number
}

export interface CalculateNextProgressionResult {
  nextReps: number
  nextWeight: number
  action: 'increase_reps' | 'increase_weight' | 'maintain'
}

/**
 * Pure function to calculate next progression values
 */
export function calculateNextProgression(input: CalculateNextProgressionInput): CalculateNextProgressionResult {
  const { currentReps, currentWeight, setsCompleted, targetSets, minReps, maxReps, weightIncrement } = input
  
  // Not enough sets completed - maintain
  if (setsCompleted < targetSets) {
    return {
      nextReps: currentReps,
      nextWeight: currentWeight,
      action: 'maintain',
    }
  }
  
  // At max reps - increase weight
  if (currentReps >= maxReps) {
    return {
      nextReps: minReps,
      nextWeight: currentWeight + weightIncrement,
      action: 'increase_weight',
    }
  }
  
  // Increase reps
  return {
    nextReps: currentReps + 1,
    nextWeight: currentWeight,
    action: 'increase_reps',
  }
}

export interface ShouldIncreaseWeightInput {
  repsAchieved: number
  maxReps: number
  setsCompleted: number
  targetSets: number
}

/**
 * Determine if weight should be increased
 */
export function shouldIncreaseWeight(input: ShouldIncreaseWeightInput): boolean {
  const { repsAchieved, maxReps, setsCompleted, targetSets } = input
  return repsAchieved >= maxReps && setsCompleted >= targetSets
}

export interface CalculateXPInput {
  totalSets: number
  totalReps: number
  totalWeight: number
  streakDays: number
  isNewPR: boolean
}

export interface CalculateXPResult {
  baseXP: number
  streakBonus: number
  prBonus: number
  totalXP: number
}

/**
 * Calculate XP breakdown for a workout
 */
export function calculateXP(input: CalculateXPInput): CalculateXPResult {
  const { totalSets, streakDays, isNewPR } = input
  
  // Base XP: 10 per set
  const baseXP = totalSets * 10
  
  // Streak bonus: percentage based on streak length
  let streakBonusPercent = 0
  if (streakDays >= 30) streakBonusPercent = 100
  else if (streakDays >= 14) streakBonusPercent = 50
  else if (streakDays >= 7) streakBonusPercent = 25
  else if (streakDays >= 3) streakBonusPercent = 10
  
  const streakBonus = Math.round(baseXP * (streakBonusPercent / 100))
  
  // PR bonus
  const prBonus = isNewPR ? 50 : 0
  
  return {
    baseXP,
    streakBonus,
    prBonus,
    totalXP: baseXP + streakBonus + prBonus,
  }
}
