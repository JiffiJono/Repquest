import { describe, it, expect } from 'vitest'
import { calculateWorkoutXp } from './progression'

describe('progression service', () => {
  describe('calculateWorkoutXp', () => {
    it('should calculate base XP for a simple workout', () => {
      const xp = calculateWorkoutXp(3, 1, 0, 0)
      // 50 base + 15 (3 sets * 5) + 0 (1 exercise bonus) + 0 PRs
      expect(xp).toBe(65)
    })

    it('should add bonus for multiple exercises', () => {
      const xp = calculateWorkoutXp(6, 3, 0, 0)
      // 50 base + 30 (6 sets * 5) + 20 (2 extra exercises * 10)
      expect(xp).toBe(100)
    })

    it('should add bonus for personal records', () => {
      const xp = calculateWorkoutXp(3, 1, 2, 0)
      // 50 base + 15 + 0 + 50 (2 PRs * 25)
      expect(xp).toBe(115)
    })

    it('should apply streak multiplier', () => {
      const xp = calculateWorkoutXp(3, 1, 0, 5)
      // (50 + 15) * 1.5 = 97.5, rounded to 98
      expect(xp).toBe(98)
    })

    it('should cap streak multiplier at 2x', () => {
      const xpAt10Days = calculateWorkoutXp(3, 1, 0, 10)
      const xpAt20Days = calculateWorkoutXp(3, 1, 0, 20)
      // Both should be at 2x cap: (50 + 15) * 2 = 130
      expect(xpAt10Days).toBe(130)
      expect(xpAt20Days).toBe(130)
    })
  })
})
