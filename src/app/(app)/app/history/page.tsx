import { redirect } from "next/navigation"
import Link from "next/link"
import { createClient } from "@/lib/supabase/server"
import { getWorkoutsByUserId } from "@/lib/db/queries/workouts"
import { Card, CardContent } from "@/components/ui/card"
import { Dumbbell, ChevronRight } from "lucide-react"
import { formatDate, formatDuration } from "@/lib/utils"

export default async function HistoryPage() {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  
  if (!user) {
    redirect("/sign-in")
  }
  
  const workouts = await getWorkoutsByUserId(user.id, 50)
  const completedWorkouts = workouts.filter(w => w.completedAt)
  
  return (
    <div className="space-y-6 pb-20">
      <div>
        <h1 className="text-2xl font-bold">Workout History</h1>
        <p className="text-muted-foreground">
          {completedWorkouts.length} workouts completed
        </p>
      </div>
      
      {completedWorkouts.length === 0 ? (
        <Card>
          <CardContent className="pt-6 text-center text-muted-foreground">
            <Dumbbell className="h-12 w-12 mx-auto mb-4 opacity-50" />
            <p>No workouts completed yet</p>
            <p className="text-sm">Start a workout and finish it to see it here!</p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {completedWorkouts.map((workout) => {
            const uniqueExercises = new Set(workout.sets.map(s => s.exerciseId)).size
            const workingSets = workout.sets.filter(s => !s.isWarmup).length
            
            return (
              <Link key={workout.id} href={`/app/workout/${workout.id}`}>
                <Card className="hover:bg-secondary/50 transition-colors">
                  <CardContent className="pt-4 pb-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-medium">
                          {workout.name || 'Workout'}
                        </p>
                        <p className="text-sm text-muted-foreground">
                          {formatDate(workout.startedAt)}
                        </p>
                        <p className="text-sm text-muted-foreground">
                          {uniqueExercises} exercises • {workingSets} sets
                          {workout.duration && ` • ${formatDuration(workout.duration)}`}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        {workout.xpEarned > 0 && (
                          <span className="text-sm text-primary font-medium">
                            +{workout.xpEarned} XP
                          </span>
                        )}
                        <ChevronRight className="h-5 w-5 text-muted-foreground" />
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            )
          })}
        </div>
      )}
    </div>
  )
}
