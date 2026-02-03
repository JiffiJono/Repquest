import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { createWorkout } from "@/lib/db/queries/workouts"
import { ensureUserExists } from "@/lib/db/queries/users"

export default async function NewWorkoutPage() {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  
  if (!user) {
    redirect("/sign-in")
  }
  
  // Ensure user exists in database
  await ensureUserExists({
    id: user.id,
    email: user.email,
    user_metadata: user.user_metadata as { display_name?: string; displayName?: string },
  })
  
  // Create a new workout
  const workout = await createWorkout({
    userId: user.id,
  })
  
  // Redirect to the workout page
  redirect(`/app/workout/${workout.id}`)
}
