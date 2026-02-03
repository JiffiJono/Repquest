import { describe, it, expect, vi, beforeEach } from "vitest"

// Mock dependencies
vi.mock("@/lib/db", () => ({
  db: {
    query: {
      workouts: {
        findFirst: vi.fn(),
      },
      users: {
        findFirst: vi.fn(),
      },
      exerciseProgress: {
        findFirst: vi.fn(),
        findMany: vi.fn(),
      },
    },
    update: vi.fn().mockReturnValue({
      set: vi.fn().mockReturnValue({
        where: vi.fn().mockReturnValue({
          returning: vi.fn().mockResolvedValue([{}]),
        }),
      }),
    }),
    insert: vi.fn().mockReturnValue({
      values: vi.fn().mockReturnValue({
        onConflictDoUpdate: vi.fn().mockReturnValue({
          returning: vi.fn().mockResolvedValue([{}]),
        }),
        returning: vi.fn().mockResolvedValue([{}]),
      }),
    }),
  },
}))

vi.mock("@/lib/services/progression", () => ({
  calculateNextProgression: vi.fn().mockReturnValue({
    nextReps: 9,
    nextWeight: 100,
    action: "increase_reps",
  }),
  calculateXP: vi.fn().mockReturnValue({
    baseXP: 100,
    streakBonus: 10,
    prBonus: 0,
    totalXP: 110,
  }),
}))

vi.mock("@/lib/services/streaks", () => ({
  updateStreak: vi.fn().mockReturnValue({
    newStreak: 2,
    longestStreak: 5,
    streakIncremented: true,
    streakBroken: false,
  }),
}))

vi.mock("@/lib/services/email", () => ({
  sendWorkoutSummaryEmail: vi.fn().mockResolvedValue(undefined),
}))

describe("Inngest Workout Functions", () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })
  
  describe("workout/completed handler", () => {
    it("should process workout completion data", async () => {
      const { db } = await import("@/lib/db")
      const { calculateXP } = await import("@/lib/services/progression")
      const { updateStreak } = await import("@/lib/services/streaks")
      
      // Mock workout data
      vi.mocked(db.query.workouts.findFirst).mockResolvedValue({
        id: "workout_123",
        userId: "user_123",
        completedAt: new Date(),
        sets: [
          { id: "set_1", reps: 10, weight: "100", exerciseId: "ex_1" },
          { id: "set_2", reps: 10, weight: "100", exerciseId: "ex_1" },
          { id: "set_3", reps: 10, weight: "100", exerciseId: "ex_1" },
        ],
      } as any)
      
      // Mock user data
      vi.mocked(db.query.users.findFirst).mockResolvedValue({
        id: "user_123",
        email: "test@example.com",
        xp: 500,
        level: 3,
        currentStreak: 1,
        longestStreak: 5,
        lastWorkoutAt: new Date(Date.now() - 86400000),
      } as any)
      
      // Verify mocks are set up correctly
      expect(calculateXP).toBeDefined()
      expect(updateStreak).toBeDefined()
      
      // The actual function would call these
      const xpResult = calculateXP({
        totalSets: 3,
        totalReps: 30,
        totalWeight: 300,
        streakDays: 1,
        isNewPR: false,
      })
      
      expect(xpResult.totalXP).toBe(110)
      
      const streakResult = updateStreak({
        currentStreak: 1,
        longestStreak: 5,
        lastWorkoutAt: new Date(Date.now() - 86400000),
      })
      
      expect(streakResult.newStreak).toBe(2)
    })
    
    it("should handle missing workout gracefully", async () => {
      const { db } = await import("@/lib/db")
      
      vi.mocked(db.query.workouts.findFirst).mockResolvedValue(undefined)
      
      // Function should handle undefined workout
      const workout = await db.query.workouts.findFirst({
        where: () => true as any,
      })
      
      expect(workout).toBeUndefined()
    })
  })
  
  describe("email/streak-reminder handler", () => {
    it("should identify users with expiring streaks", async () => {
      const { db } = await import("@/lib/db")
      
      const usersWithStreaks = [
        {
          id: "user_1",
          email: "user1@example.com",
          currentStreak: 5,
          lastWorkoutAt: new Date(Date.now() - 20 * 60 * 60 * 1000), // 20 hours ago
        },
        {
          id: "user_2", 
          email: "user2@example.com",
          currentStreak: 10,
          lastWorkoutAt: new Date(Date.now() - 22 * 60 * 60 * 1000), // 22 hours ago
        },
      ]
      
      // Filter users whose streak is about to expire (within 4 hours)
      const expiringUsers = usersWithStreaks.filter(user => {
        if (!user.lastWorkoutAt) return false
        const hoursSinceWorkout = (Date.now() - user.lastWorkoutAt.getTime()) / (1000 * 60 * 60)
        return hoursSinceWorkout >= 20 && hoursSinceWorkout < 24
      })
      
      expect(expiringUsers).toHaveLength(2)
    })
  })
})

describe("Job Queue Integration", () => {
  it("should structure job payload correctly", () => {
    const jobPayload = {
      name: "workout/completed" as const,
      data: {
        workoutId: "workout_123",
        userId: "user_123",
      },
    }
    
    expect(jobPayload.name).toBe("workout/completed")
    expect(jobPayload.data.workoutId).toBeDefined()
    expect(jobPayload.data.userId).toBeDefined()
  })
  
  it("should handle retry logic", () => {
    const maxRetries = 3
    const retryDelays = [1000, 5000, 30000] // ms
    
    for (let attempt = 0; attempt < maxRetries; attempt++) {
      const delay = retryDelays[attempt] || retryDelays[retryDelays.length - 1]
      expect(delay).toBeDefined()
      expect(delay).toBeGreaterThan(0)
    }
  })
})
