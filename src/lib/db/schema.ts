import { pgTable, text, timestamp, integer, boolean, uuid, jsonb, pgEnum, real } from 'drizzle-orm/pg-core'
import { relations } from 'drizzle-orm'

// Enums
export const subscriptionStatusEnum = pgEnum('subscription_status', [
  'active',
  'canceled',
  'past_due',
  'trialing',
  'unpaid',
])

export const jobStatusEnum = pgEnum('job_status', [
  'queued',
  'running',
  'succeeded',
  'failed',
])

// Users table (extends Supabase auth.users)
export const users = pgTable('users', {
  id: uuid('id').primaryKey(), // matches auth.users.id
  email: text('email').notNull(),
  displayName: text('display_name'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
  
  // Gamification
  xp: integer('xp').default(0).notNull(),
  level: integer('level').default(1).notNull(),
  currentStreak: integer('current_streak').default(0).notNull(),
  longestStreak: integer('longest_streak').default(0).notNull(),
  lastWorkoutAt: timestamp('last_workout_at'),
  
  // Subscription
  stripeCustomerId: text('stripe_customer_id'),
  subscriptionStatus: subscriptionStatusEnum('subscription_status'),
  subscriptionId: text('subscription_id'),
  subscriptionPriceId: text('subscription_price_id'),
  subscriptionCurrentPeriodEnd: timestamp('subscription_current_period_end'),
  
  // Limits (for free tier)
  workoutsThisMonth: integer('workouts_this_month').default(0).notNull(),
  workoutsResetAt: timestamp('workouts_reset_at'),
})

// Exercises library
export const exercises = pgTable('exercises', {
  id: uuid('id').primaryKey().defaultRandom(),
  name: text('name').notNull(),
  category: text('category').notNull(), // e.g., 'chest', 'back', 'legs'
  equipment: text('equipment'), // e.g., 'barbell', 'dumbbell', 'machine'
  isCustom: boolean('is_custom').default(false).notNull(),
  userId: uuid('user_id').references(() => users.id, { onDelete: 'cascade' }), // null for default exercises
  createdAt: timestamp('created_at').defaultNow().notNull(),
})

// Workouts
export const workouts = pgTable('workouts', {
  id: uuid('id').primaryKey().defaultRandom(),
  userId: uuid('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  name: text('name'),
  startedAt: timestamp('started_at').defaultNow().notNull(),
  completedAt: timestamp('completed_at'),
  duration: integer('duration'), // in seconds
  xpEarned: integer('xp_earned').default(0).notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
})

// Workout sets
export const workoutSets = pgTable('workout_sets', {
  id: uuid('id').primaryKey().defaultRandom(),
  workoutId: uuid('workout_id').notNull().references(() => workouts.id, { onDelete: 'cascade' }),
  exerciseId: uuid('exercise_id').notNull().references(() => exercises.id),
  setNumber: integer('set_number').notNull(),
  weight: real('weight').notNull(), // in kg
  reps: integer('reps').notNull(),
  isWarmup: boolean('is_warmup').default(false).notNull(),
  notes: text('notes'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
})

// Exercise progress tracking (for progression logic)
export const exerciseProgress = pgTable('exercise_progress', {
  id: uuid('id').primaryKey().defaultRandom(),
  userId: uuid('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  exerciseId: uuid('exercise_id').notNull().references(() => exercises.id),
  
  // Current target
  targetWeight: real('target_weight').notNull(),
  targetReps: integer('target_reps').notNull(),
  targetSets: integer('target_sets').notNull(),
  
  // Rep range for double progression
  minReps: integer('min_reps').default(8).notNull(),
  maxReps: integer('max_reps').default(12).notNull(),
  
  // Progress tracking
  consecutiveSuccesses: integer('consecutive_successes').default(0).notNull(),
  lastPerformed: timestamp('last_performed'),
  
  // Personal records
  prWeight: real('pr_weight'),
  prReps: integer('pr_reps'),
  
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
})

// Achievements
export const achievements = pgTable('achievements', {
  id: uuid('id').primaryKey().defaultRandom(),
  name: text('name').notNull(),
  description: text('description').notNull(),
  icon: text('icon').notNull(),
  xpReward: integer('xp_reward').default(0).notNull(),
  criteria: jsonb('criteria').notNull(), // e.g., { type: 'streak', value: 7 }
})

// User achievements
export const userAchievements = pgTable('user_achievements', {
  id: uuid('id').primaryKey().defaultRandom(),
  userId: uuid('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  achievementId: uuid('achievement_id').notNull().references(() => achievements.id),
  earnedAt: timestamp('earned_at').defaultNow().notNull(),
})

// Jobs (for background processing)
export const jobs = pgTable('jobs', {
  id: uuid('id').primaryKey().defaultRandom(),
  userId: uuid('user_id').references(() => users.id, { onDelete: 'set null' }),
  type: text('type').notNull(), // e.g., 'send_email', 'calculate_streaks'
  status: jobStatusEnum('status').default('queued').notNull(),
  payload: jsonb('payload'),
  result: jsonb('result'),
  error: text('error'),
  idempotencyKey: text('idempotency_key').unique(),
  attempts: integer('attempts').default(0).notNull(),
  maxAttempts: integer('max_attempts').default(3).notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  startedAt: timestamp('started_at'),
  completedAt: timestamp('completed_at'),
})

// Orders (for Stripe purchases)
export const orders = pgTable('orders', {
  id: uuid('id').primaryKey().defaultRandom(),
  userId: uuid('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  stripeSessionId: text('stripe_session_id').unique(),
  stripePaymentIntentId: text('stripe_payment_intent_id'),
  status: text('status').notNull(), // 'pending', 'completed', 'failed', 'refunded'
  amount: integer('amount').notNull(), // in cents
  currency: text('currency').default('aud').notNull(),
  metadata: jsonb('metadata'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  completedAt: timestamp('completed_at'),
})

// Relations
export const usersRelations = relations(users, ({ many }) => ({
  workouts: many(workouts),
  exerciseProgress: many(exerciseProgress),
  achievements: many(userAchievements),
  orders: many(orders),
  jobs: many(jobs),
}))

export const workoutsRelations = relations(workouts, ({ one, many }) => ({
  user: one(users, { fields: [workouts.userId], references: [users.id] }),
  sets: many(workoutSets),
}))

export const workoutSetsRelations = relations(workoutSets, ({ one }) => ({
  workout: one(workouts, { fields: [workoutSets.workoutId], references: [workouts.id] }),
  exercise: one(exercises, { fields: [workoutSets.exerciseId], references: [exercises.id] }),
}))

export const exercisesRelations = relations(exercises, ({ one, many }) => ({
  user: one(users, { fields: [exercises.userId], references: [users.id] }),
  sets: many(workoutSets),
  progress: many(exerciseProgress),
}))

export const exerciseProgressRelations = relations(exerciseProgress, ({ one }) => ({
  user: one(users, { fields: [exerciseProgress.userId], references: [users.id] }),
  exercise: one(exercises, { fields: [exerciseProgress.exerciseId], references: [exercises.id] }),
}))

export const userAchievementsRelations = relations(userAchievements, ({ one }) => ({
  user: one(users, { fields: [userAchievements.userId], references: [users.id] }),
  achievement: one(achievements, { fields: [userAchievements.achievementId], references: [achievements.id] }),
}))

export const ordersRelations = relations(orders, ({ one }) => ({
  user: one(users, { fields: [orders.userId], references: [users.id] }),
}))

export const jobsRelations = relations(jobs, ({ one }) => ({
  user: one(users, { fields: [jobs.userId], references: [users.id] }),
}))
