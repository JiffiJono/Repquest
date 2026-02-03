import { config } from 'dotenv'
config({ path: '.env.local' })

import { db } from '../src/lib/db'
import { exercises } from '../src/lib/db/schema'

const defaultExercises = [
  { name: 'Bench Press', category: 'chest', equipment: 'barbell' },
  { name: 'Incline Bench Press', category: 'chest', equipment: 'barbell' },
  { name: 'Dumbbell Fly', category: 'chest', equipment: 'dumbbell' },
  { name: 'Push-ups', category: 'chest', equipment: 'bodyweight' },
  { name: 'Cable Crossover', category: 'chest', equipment: 'cable' },
  { name: 'Squat', category: 'legs', equipment: 'barbell' },
  { name: 'Leg Press', category: 'legs', equipment: 'machine' },
  { name: 'Lunges', category: 'legs', equipment: 'dumbbell' },
  { name: 'Leg Curl', category: 'legs', equipment: 'machine' },
  { name: 'Leg Extension', category: 'legs', equipment: 'machine' },
  { name: 'Calf Raise', category: 'legs', equipment: 'machine' },
  { name: 'Romanian Deadlift', category: 'legs', equipment: 'barbell' },
  { name: 'Deadlift', category: 'back', equipment: 'barbell' },
  { name: 'Bent Over Row', category: 'back', equipment: 'barbell' },
  { name: 'Lat Pulldown', category: 'back', equipment: 'cable' },
  { name: 'Seated Cable Row', category: 'back', equipment: 'cable' },
  { name: 'Pull-ups', category: 'back', equipment: 'bodyweight' },
  { name: 'T-Bar Row', category: 'back', equipment: 'barbell' },
  { name: 'Overhead Press', category: 'shoulders', equipment: 'barbell' },
  { name: 'Lateral Raise', category: 'shoulders', equipment: 'dumbbell' },
  { name: 'Front Raise', category: 'shoulders', equipment: 'dumbbell' },
  { name: 'Face Pull', category: 'shoulders', equipment: 'cable' },
  { name: 'Rear Delt Fly', category: 'shoulders', equipment: 'dumbbell' },
  { name: 'Bicep Curl', category: 'arms', equipment: 'dumbbell' },
  { name: 'Hammer Curl', category: 'arms', equipment: 'dumbbell' },
  { name: 'Preacher Curl', category: 'arms', equipment: 'barbell' },
  { name: 'Tricep Pushdown', category: 'arms', equipment: 'cable' },
  { name: 'Tricep Dips', category: 'arms', equipment: 'bodyweight' },
  { name: 'Skull Crushers', category: 'arms', equipment: 'barbell' },
  { name: 'Cable Curl', category: 'arms', equipment: 'cable' },
  { name: 'Plank', category: 'core', equipment: 'bodyweight' },
  { name: 'Crunches', category: 'core', equipment: 'bodyweight' },
  { name: 'Russian Twist', category: 'core', equipment: 'bodyweight' },
  { name: 'Hanging Leg Raise', category: 'core', equipment: 'bodyweight' },
  { name: 'Cable Crunch', category: 'core', equipment: 'cable' },
  { name: 'Ab Wheel Rollout', category: 'core', equipment: 'bodyweight' },
]

async function seed() {
  console.log('Seeding exercises...')
  
  for (const ex of defaultExercises) {
    try {
      await db.insert(exercises).values(ex).onConflictDoNothing()
      console.log(`  ✓ ${ex.name}`)
    } catch (error) {
      console.log(`  ✗ ${ex.name} - already exists or error`)
    }
  }
  
  console.log(`\nSeeded ${defaultExercises.length} exercises!`)
  process.exit(0)
}

seed().catch((error) => {
  console.error('Error seeding:', error)
  process.exit(1)
})
