import { redirect, notFound } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { getWorkoutById } from "@/lib/db/queries/workouts"
import { getExercises } from "@/lib/db/queries/exercises"
import { WorkoutClient } from "./workout-client"

interface WorkoutPageProps {
  params: { id: string }
}

export default async function WorkoutPage({ params }: WorkoutPageProps) {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  
  if (!user) {
    redirect("/sign-in")
  }
  
  const workout = await getWorkoutById(params.id)
  
  if (!workout || workout.userId !== user.id) {
    notFound()
  }
  
  const exercises = await getExercises(user.id)
  
  return (
    <WorkoutClient
      workout={workout}
      exercises={exercises}
      userId={user.id}
    />
  )
}
