import { db } from '../index'
import { users } from '../schema'
import { eq } from 'drizzle-orm'

export async function getUserById(id: string) {
  const result = await db.select().from(users).where(eq(users.id, id)).limit(1)
  return result[0] || null
}

export async function getUserByEmail(email: string) {
  const result = await db.select().from(users).where(eq(users.email, email)).limit(1)
  return result[0] || null
}

export async function getUserByStripeCustomerId(stripeCustomerId: string) {
  const result = await db.select().from(users).where(eq(users.stripeCustomerId, stripeCustomerId)).limit(1)
  return result[0] || null
}

export async function createUser(data: {
  id: string
  email: string
  displayName?: string
}) {
  const result = await db.insert(users).values({
    id: data.id,
    email: data.email,
    displayName: data.displayName,
  }).returning()
  return result[0]
}

// Ensure user exists in database, create if not
export async function ensureUserExists(authUser: {
  id: string
  email?: string
  user_metadata?: { display_name?: string; displayName?: string }
}) {
  let user = await getUserById(authUser.id)
  
  if (!user) {
    user = await createUser({
      id: authUser.id,
      email: authUser.email || '',
      displayName: authUser.user_metadata?.display_name || authUser.user_metadata?.displayName,
    })
  }
  
  return user
}

export async function updateUser(id: string, data: Partial<{
  displayName: string
  xp: number
  level: number
  currentStreak: number
  longestStreak: number
  lastWorkoutAt: Date
  stripeCustomerId: string
  subscriptionStatus: typeof users.$inferSelect['subscriptionStatus']
  subscriptionId: string
  subscriptionPriceId: string
  subscriptionCurrentPeriodEnd: Date
  workoutsThisMonth: number
  workoutsResetAt: Date
}>) {
  const result = await db.update(users)
    .set({ ...data, updatedAt: new Date() })
    .where(eq(users.id, id))
    .returning()
  return result[0]
}

export async function incrementUserXp(id: string, xpToAdd: number) {
  const user = await getUserById(id)
  if (!user) return null
  
  const newXp = user.xp + xpToAdd
  const newLevel = calculateLevel(newXp)
  
  return updateUser(id, { xp: newXp, level: newLevel })
}

export async function updateUserStreak(id: string, newStreak: number) {
  const user = await getUserById(id)
  if (!user) return null
  
  const longestStreak = Math.max(user.longestStreak, newStreak)
  
  return updateUser(id, {
    currentStreak: newStreak,
    longestStreak,
    lastWorkoutAt: new Date(),
  })
}

export async function deleteUser(id: string) {
  await db.delete(users).where(eq(users.id, id))
}

// Helper function to calculate level from XP
function calculateLevel(xp: number): number {
  // Simple leveling: 100 XP per level, increasing by 50 each level
  // Level 1: 0-99, Level 2: 100-249, Level 3: 250-449, etc.
  let level = 1
  let xpNeeded = 100
  let totalXpNeeded = 0
  
  while (totalXpNeeded + xpNeeded <= xp) {
    totalXpNeeded += xpNeeded
    level++
    xpNeeded += 50
  }
  
  return level
}

export { calculateLevel }
