import { describe, it, expect, vi, beforeEach, afterEach } from "vitest"
import { updateStreak, checkStreakExpiry, calculateStreakBonus } from "@/lib/services/streaks"

describe("Streaks Service", () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })
  
  afterEach(() => {
    vi.useRealTimers()
  })
  
  describe("updateStreak", () => {
    it("should start a new streak from zero", () => {
      const now = new Date("2024-01-15T10:00:00Z")
      vi.setSystemTime(now)
      
      const result = updateStreak({
        currentStreak: 0,
        longestStreak: 0,
        lastWorkoutAt: null,
      })
      
      expect(result.newStreak).toBe(1)
      expect(result.longestStreak).toBe(1)
    })
    
    it("should continue streak when worked out yesterday", () => {
      const now = new Date("2024-01-15T10:00:00Z")
      const yesterday = new Date("2024-01-14T18:00:00Z")
      vi.setSystemTime(now)
      
      const result = updateStreak({
        currentStreak: 5,
        longestStreak: 10,
        lastWorkoutAt: yesterday,
      })
      
      expect(result.newStreak).toBe(6)
      expect(result.longestStreak).toBe(10)
    })
    
    it("should update longest streak when exceeded", () => {
      const now = new Date("2024-01-15T10:00:00Z")
      const yesterday = new Date("2024-01-14T18:00:00Z")
      vi.setSystemTime(now)
      
      const result = updateStreak({
        currentStreak: 10,
        longestStreak: 10,
        lastWorkoutAt: yesterday,
      })
      
      expect(result.newStreak).toBe(11)
      expect(result.longestStreak).toBe(11)
    })
    
    it("should not increment if already worked out today", () => {
      const now = new Date("2024-01-15T18:00:00Z")
      const earlier = new Date("2024-01-15T10:00:00Z")
      vi.setSystemTime(now)
      
      const result = updateStreak({
        currentStreak: 5,
        longestStreak: 10,
        lastWorkoutAt: earlier,
      })
      
      expect(result.newStreak).toBe(5)
      expect(result.streakIncremented).toBe(false)
    })
    
    it("should reset streak after missing a day", () => {
      const now = new Date("2024-01-15T10:00:00Z")
      const twoDaysAgo = new Date("2024-01-13T10:00:00Z")
      vi.setSystemTime(now)
      
      const result = updateStreak({
        currentStreak: 5,
        longestStreak: 10,
        lastWorkoutAt: twoDaysAgo,
      })
      
      expect(result.newStreak).toBe(1)
      expect(result.streakBroken).toBe(true)
    })
  })
  
  describe("checkStreakExpiry", () => {
    it("should return false if streak is safe", () => {
      const now = new Date("2024-01-15T10:00:00Z")
      const yesterday = new Date("2024-01-14T18:00:00Z")
      vi.setSystemTime(now)
      
      const result = checkStreakExpiry(yesterday)
      
      expect(result.isExpired).toBe(false)
      expect(result.hoursRemaining).toBeGreaterThan(0)
    })
    
    it("should return true if streak has expired", () => {
      const now = new Date("2024-01-15T10:00:00Z")
      const twoDaysAgo = new Date("2024-01-13T10:00:00Z")
      vi.setSystemTime(now)
      
      const result = checkStreakExpiry(twoDaysAgo)
      
      expect(result.isExpired).toBe(true)
    })
    
    it("should handle null last workout", () => {
      const result = checkStreakExpiry(null)
      
      expect(result.isExpired).toBe(true)
    })
  })
  
  describe("calculateStreakBonus", () => {
    it("should return 0 for no streak", () => {
      expect(calculateStreakBonus(0)).toBe(0)
    })
    
    it("should return 10% for 3-day streak", () => {
      expect(calculateStreakBonus(3)).toBe(10)
    })
    
    it("should return 25% for 7-day streak", () => {
      expect(calculateStreakBonus(7)).toBe(25)
    })
    
    it("should return 50% for 14-day streak", () => {
      expect(calculateStreakBonus(14)).toBe(50)
    })
    
    it("should return 100% for 30-day streak", () => {
      expect(calculateStreakBonus(30)).toBe(100)
    })
    
    it("should cap at 100% for very long streaks", () => {
      expect(calculateStreakBonus(100)).toBe(100)
    })
  })
})
