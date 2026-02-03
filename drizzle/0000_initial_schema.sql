-- RepQuest Initial Schema Migration
-- Generated for Drizzle ORM

-- Users table
CREATE TABLE IF NOT EXISTS "users" (
  "id" UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  "email" VARCHAR(255) UNIQUE NOT NULL,
  "display_name" VARCHAR(100),
  "avatar_url" TEXT,
  "xp" INTEGER DEFAULT 0 NOT NULL,
  "level" INTEGER DEFAULT 1 NOT NULL,
  "current_streak" INTEGER DEFAULT 0 NOT NULL,
  "longest_streak" INTEGER DEFAULT 0 NOT NULL,
  "last_workout_at" TIMESTAMP WITH TIME ZONE,
  "subscription_tier" VARCHAR(20) DEFAULT 'free' NOT NULL,
  "subscription_status" VARCHAR(20) DEFAULT 'inactive' NOT NULL,
  "stripe_customer_id" VARCHAR(255),
  "stripe_subscription_id" VARCHAR(255),
  "created_at" TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL,
  "updated_at" TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL
);

-- Exercises table
CREATE TABLE IF NOT EXISTS "exercises" (
  "id" UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  "name" VARCHAR(100) NOT NULL,
  "muscle_group" VARCHAR(50),
  "equipment" VARCHAR(50),
  "default_sets" INTEGER DEFAULT 3 NOT NULL,
  "min_reps" INTEGER DEFAULT 8 NOT NULL,
  "max_reps" INTEGER DEFAULT 12 NOT NULL,
  "weight_increment" DECIMAL(5,2) DEFAULT 5.0 NOT NULL,
  "is_custom" BOOLEAN DEFAULT FALSE NOT NULL,
  "created_by" UUID REFERENCES "users"("id") ON DELETE SET NULL,
  "created_at" TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL,
  "updated_at" TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL
);

-- Workouts table
CREATE TABLE IF NOT EXISTS "workouts" (
  "id" UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  "user_id" UUID NOT NULL REFERENCES "users"("id") ON DELETE CASCADE,
  "name" VARCHAR(100) NOT NULL,
  "notes" TEXT,
  "xp_earned" INTEGER DEFAULT 0 NOT NULL,
  "completed_at" TIMESTAMP WITH TIME ZONE,
  "created_at" TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL,
  "updated_at" TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL
);

-- Workout sets table
CREATE TABLE IF NOT EXISTS "workout_sets" (
  "id" UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  "workout_id" UUID NOT NULL REFERENCES "workouts"("id") ON DELETE CASCADE,
  "exercise_id" UUID NOT NULL REFERENCES "exercises"("id") ON DELETE RESTRICT,
  "set_number" INTEGER NOT NULL,
  "reps" INTEGER NOT NULL,
  "weight" DECIMAL(7,2) NOT NULL,
  "completed_at" TIMESTAMP WITH TIME ZONE,
  "created_at" TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL,
  "updated_at" TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL
);

-- Exercise progress table (tracks progression per user per exercise)
CREATE TABLE IF NOT EXISTS "exercise_progress" (
  "id" UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  "user_id" UUID NOT NULL REFERENCES "users"("id") ON DELETE CASCADE,
  "exercise_id" UUID NOT NULL REFERENCES "exercises"("id") ON DELETE CASCADE,
  "current_weight" DECIMAL(7,2) NOT NULL,
  "current_reps" INTEGER NOT NULL,
  "target_sets" INTEGER DEFAULT 3 NOT NULL,
  "last_performed_at" TIMESTAMP WITH TIME ZONE,
  "times_performed" INTEGER DEFAULT 0 NOT NULL,
  "created_at" TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL,
  "updated_at" TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL,
  UNIQUE("user_id", "exercise_id")
);

-- Achievements table
CREATE TABLE IF NOT EXISTS "achievements" (
  "id" UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  "name" VARCHAR(100) NOT NULL,
  "description" TEXT NOT NULL,
  "icon" VARCHAR(50) NOT NULL,
  "xp_reward" INTEGER DEFAULT 0 NOT NULL,
  "requirement_type" VARCHAR(50) NOT NULL,
  "requirement_value" INTEGER NOT NULL,
  "created_at" TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL
);

-- User achievements junction table
CREATE TABLE IF NOT EXISTS "user_achievements" (
  "id" UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  "user_id" UUID NOT NULL REFERENCES "users"("id") ON DELETE CASCADE,
  "achievement_id" UUID NOT NULL REFERENCES "achievements"("id") ON DELETE CASCADE,
  "unlocked_at" TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL,
  UNIQUE("user_id", "achievement_id")
);

-- Background jobs table
CREATE TABLE IF NOT EXISTS "jobs" (
  "id" UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  "type" VARCHAR(100) NOT NULL,
  "status" VARCHAR(20) DEFAULT 'pending' NOT NULL,
  "payload" JSONB DEFAULT '{}' NOT NULL,
  "error" TEXT,
  "attempts" INTEGER DEFAULT 0 NOT NULL,
  "max_attempts" INTEGER DEFAULT 3 NOT NULL,
  "scheduled_for" TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL,
  "completed_at" TIMESTAMP WITH TIME ZONE,
  "created_at" TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL,
  "updated_at" TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL
);

-- Orders table (Stripe payment records)
CREATE TABLE IF NOT EXISTS "orders" (
  "id" UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  "user_id" UUID NOT NULL REFERENCES "users"("id") ON DELETE CASCADE,
  "stripe_checkout_session_id" VARCHAR(255),
  "stripe_payment_intent_id" VARCHAR(255),
  "amount" INTEGER NOT NULL,
  "currency" VARCHAR(3) DEFAULT 'usd' NOT NULL,
  "status" VARCHAR(20) DEFAULT 'pending' NOT NULL,
  "created_at" TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL,
  "updated_at" TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL
);

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS "idx_workouts_user_id" ON "workouts"("user_id");
CREATE INDEX IF NOT EXISTS "idx_workouts_completed_at" ON "workouts"("completed_at");
CREATE INDEX IF NOT EXISTS "idx_workout_sets_workout_id" ON "workout_sets"("workout_id");
CREATE INDEX IF NOT EXISTS "idx_workout_sets_exercise_id" ON "workout_sets"("exercise_id");
CREATE INDEX IF NOT EXISTS "idx_exercise_progress_user_id" ON "exercise_progress"("user_id");
CREATE INDEX IF NOT EXISTS "idx_user_achievements_user_id" ON "user_achievements"("user_id");
CREATE INDEX IF NOT EXISTS "idx_jobs_status" ON "jobs"("status");
CREATE INDEX IF NOT EXISTS "idx_jobs_scheduled_for" ON "jobs"("scheduled_for");
CREATE INDEX IF NOT EXISTS "idx_orders_user_id" ON "orders"("user_id");

-- Insert default exercises
INSERT INTO "exercises" ("name", "muscle_group", "equipment", "default_sets", "min_reps", "max_reps", "weight_increment") VALUES
  ('Bench Press', 'chest', 'barbell', 3, 8, 12, 5.0),
  ('Incline Bench Press', 'chest', 'barbell', 3, 8, 12, 5.0),
  ('Dumbbell Fly', 'chest', 'dumbbell', 3, 10, 15, 2.5),
  ('Squat', 'legs', 'barbell', 3, 8, 12, 5.0),
  ('Leg Press', 'legs', 'machine', 3, 10, 15, 10.0),
  ('Romanian Deadlift', 'legs', 'barbell', 3, 8, 12, 5.0),
  ('Leg Curl', 'legs', 'machine', 3, 10, 15, 5.0),
  ('Deadlift', 'back', 'barbell', 3, 5, 8, 5.0),
  ('Barbell Row', 'back', 'barbell', 3, 8, 12, 5.0),
  ('Lat Pulldown', 'back', 'cable', 3, 10, 15, 5.0),
  ('Seated Cable Row', 'back', 'cable', 3, 10, 15, 5.0),
  ('Overhead Press', 'shoulders', 'barbell', 3, 8, 12, 2.5),
  ('Lateral Raise', 'shoulders', 'dumbbell', 3, 12, 15, 2.5),
  ('Face Pull', 'shoulders', 'cable', 3, 15, 20, 2.5),
  ('Bicep Curl', 'arms', 'dumbbell', 3, 10, 15, 2.5),
  ('Hammer Curl', 'arms', 'dumbbell', 3, 10, 15, 2.5),
  ('Tricep Pushdown', 'arms', 'cable', 3, 10, 15, 2.5),
  ('Skull Crusher', 'arms', 'barbell', 3, 10, 15, 2.5),
  ('Plank', 'core', 'bodyweight', 3, 30, 60, 0),
  ('Cable Crunch', 'core', 'cable', 3, 15, 20, 5.0)
ON CONFLICT DO NOTHING;

-- Insert default achievements
INSERT INTO "achievements" ("name", "description", "icon", "xp_reward", "requirement_type", "requirement_value") VALUES
  ('First Rep', 'Complete your first workout', 'trophy', 100, 'workouts_completed', 1),
  ('Getting Started', 'Complete 5 workouts', 'star', 250, 'workouts_completed', 5),
  ('Consistent', 'Complete 10 workouts', 'fire', 500, 'workouts_completed', 10),
  ('Dedicated', 'Complete 25 workouts', 'medal', 1000, 'workouts_completed', 25),
  ('Gym Rat', 'Complete 50 workouts', 'crown', 2500, 'workouts_completed', 50),
  ('Century', 'Complete 100 workouts', 'diamond', 5000, 'workouts_completed', 100),
  ('Streak Starter', 'Achieve a 3-day streak', 'flame', 150, 'streak', 3),
  ('Week Warrior', 'Achieve a 7-day streak', 'zap', 500, 'streak', 7),
  ('Two Week Champion', 'Achieve a 14-day streak', 'award', 1000, 'streak', 14),
  ('Month Master', 'Achieve a 30-day streak', 'crown', 3000, 'streak', 30),
  ('Level 5', 'Reach level 5', 'arrow-up', 200, 'level', 5),
  ('Level 10', 'Reach level 10', 'arrow-up', 500, 'level', 10),
  ('Level 25', 'Reach level 25', 'arrow-up', 1500, 'level', 25),
  ('Level 50', 'Reach level 50', 'arrow-up', 5000, 'level', 50)
ON CONFLICT DO NOTHING;
