import { describe, it, expect, vi, beforeEach } from "vitest"
import { calculateNextProgression, shouldIncreaseWeight, calculateXP } from "@/lib/services/progression"

describe("Progression Service", () => {
  describe("calculateNextProgression", () => {
    it("should increase reps when not at max", () => {
      const result = calculateNextProgression({
        currentReps: 8,
        currentWeight: 100,
        setsCompleted: 3,
        targetSets: 3,
        minReps: 8,
        maxReps: 12,
        weightIncrement: 5,
      })
      
      expect(result.nextReps).toBe(9)
      expect(result.nextWeight).toBe(100)
      expect(result.action).toBe("increase_reps")
    })
    
    it("should increase weight when at max reps for all sets", () => {
      const result = calculateNextProgression({
        currentReps: 12,
        currentWeight: 100,
        setsCompleted: 3,
        targetSets: 3,
        minReps: 8,
        maxReps: 12,
        weightIncrement: 5,
      })
      
      expect(result.nextReps).toBe(8)
      expect(result.nextWeight).toBe(105)
      expect(result.action).toBe("increase_weight")
    })
    
    it("should maintain current progression when sets incomplete", () => {
      const result = calculateNextProgression({
        currentReps: 12,
        currentWeight: 100,
        setsCompleted: 2,
        targetSets: 3,
        minReps: 8,
        maxReps: 12,
        weightIncrement: 5,
      })
      
      expect(result.nextReps).toBe(12)
      expect(result.nextWeight).toBe(100)
      expect(result.action).toBe("maintain")
    })
    
    it("should handle edge case with 1 rep remaining", () => {
      const result = calculateNextProgression({
        currentReps: 11,
        currentWeight: 100,
        setsCompleted: 3,
        targetSets: 3,
        minReps: 8,
        maxReps: 12,
        weightIncrement: 5,
      })
      
      expect(result.nextReps).toBe(12)
      expect(result.nextWeight).toBe(100)
      expect(result.action).toBe("increase_reps")
    })
    
    it("should respect custom weight increment", () => {
      const result = calculateNextProgression({
        currentReps: 12,
        currentWeight: 50,
        setsCompleted: 3,
        targetSets: 3,
        minReps: 8,
        maxReps: 12,
        weightIncrement: 2.5,
      })
      
      expect(result.nextWeight).toBe(52.5)
    })
  })
  
  describe("shouldIncreaseWeight", () => {
    it("should return true when all criteria met", () => {
      const result = shouldIncreaseWeight({
        repsAchieved: 12,
        maxReps: 12,
        setsCompleted: 3,
        targetSets: 3,
      })
      
      expect(result).toBe(true)
    })
    
    it("should return false when reps not at max", () => {
      const result = shouldIncreaseWeight({
        repsAchieved: 10,
        maxReps: 12,
        setsCompleted: 3,
        targetSets: 3,
      })
      
      expect(result).toBe(false)
    })
    
    it("should return false when sets incomplete", () => {
      const result = shouldIncreaseWeight({
        repsAchieved: 12,
        maxReps: 12,
        setsCompleted: 2,
        targetSets: 3,
      })
      
      expect(result).toBe(false)
    })
  })
  
  describe("calculateXP", () => {
    it("should calculate base XP for sets", () => {
      const result = calculateXP({
        totalSets: 10,
        totalReps: 100,
        totalWeight: 5000,
        streakDays: 0,
        isNewPR: false,
      })
      
      // Base XP: 10 sets * 10 XP = 100
      expect(result.baseXP).toBe(100)
    })
    
    it("should add streak bonus", () => {
      const result = calculateXP({
        totalSets: 10,
        totalReps: 100,
        totalWeight: 5000,
        streakDays: 7,
        isNewPR: false,
      })
      
      expect(result.streakBonus).toBeGreaterThan(0)
      expect(result.totalXP).toBeGreaterThan(result.baseXP)
    })
    
    it("should add PR bonus when applicable", () => {
      const result = calculateXP({
        totalSets: 10,
        totalReps: 100,
        totalWeight: 5000,
        streakDays: 0,
        isNewPR: true,
      })
      
      expect(result.prBonus).toBe(50)
      expect(result.totalXP).toBe(result.baseXP + 50)
    })
    
    it("should combine all bonuses", () => {
      const result = calculateXP({
        totalSets: 10,
        totalReps: 100,
        totalWeight: 5000,
        streakDays: 7,
        isNewPR: true,
      })
      
      expect(result.totalXP).toBe(
        result.baseXP + result.streakBonus + result.prBonus
      )
    })
    
    it("should handle zero values", () => {
      const result = calculateXP({
        totalSets: 0,
        totalReps: 0,
        totalWeight: 0,
        streakDays: 0,
        isNewPR: false,
      })
      
      expect(result.baseXP).toBe(0)
      expect(result.totalXP).toBe(0)
    })
  })
})
