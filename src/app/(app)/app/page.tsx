import { redirect } from "next/navigation"
import Link from "next/link"
import { createClient } from "@/lib/supabase/server"
import { getUserById } from "@/lib/db/queries/users"
import { getActiveWorkout, getWorkoutsByUserId } from "@/lib/db/queries/workouts"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { Flame, Trophy, Dumbbell, Plus, ChevronRight } from "lucide-react"
import { formatDate, formatDuration } from "@/lib/utils"

export default async function AppHomePage() {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  
  if (!user) {
    redirect("/sign-in")
  }
  
  // Get user data
  const userData = await getUserById(user.id)
  
  // Get active workout if any
  const activeWorkout = await getActiveWorkout(user.id)
  
  // Get recent workouts
  const recentWorkouts = await getWorkoutsByUserId(user.id, 3)
  
  // Calculate XP progress to next level
  const currentLevelXp = calculateXpForLevel(userData?.level || 1)
  const nextLevelXp = calculateXpForLevel((userData?.level || 1) + 1)
  const progressToNextLevel = userData 
    ? ((userData.xp - currentLevelXp) / (nextLevelXp - currentLevelXp)) * 100 
    : 0
  
  return (
    <div className="space-y-6 pb-20">
      {/* Welcome & Quick Stats */}
      <div className="space-y-4">
        <h1 className="text-2xl font-bold">
          {getGreeting()}, {userData?.displayName || 'Lifter'}!
        </h1>
        
        <div className="grid grid-cols-2 gap-4">
          {/* Streak Card */}
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-orange-100 rounded-lg">
                  <Flame className="h-6 w-6 text-orange-500" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{userData?.currentStreak || 0}</p>
                  <p className="text-sm text-muted-foreground">Day Streak</p>
                </div>
              </div>
            </CardContent>
          </Card>
          
          {/* Level Card */}
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-purple-100 rounded-lg">
                  <Trophy className="h-6 w-6 text-primary" />
                </div>
                <div>
                  <p className="text-2xl font-bold">Lv. {userData?.level || 1}</p>
                  <p className="text-sm text-muted-foreground">{userData?.xp || 0} XP</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
        
        {/* XP Progress */}
        <Card>
          <CardContent className="pt-6">
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span>Progress to Level {(userData?.level || 1) + 1}</span>
                <span className="text-muted-foreground">
                  {userData?.xp || 0} / {nextLevelXp} XP
                </span>
              </div>
              <Progress value={progressToNextLevel} />
            </div>
          </CardContent>
        </Card>
      </div>
      
      {/* Active Workout or Start Button */}
      {activeWorkout ? (
        <Card className="border-primary">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Dumbbell className="h-5 w-5" />
              Workout in Progress
            </CardTitle>
            <CardDescription>
              Started {formatDate(activeWorkout.startedAt)}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground mb-4">
              {activeWorkout.sets.length} sets logged
            </p>
            <Link href={`/app/workout/${activeWorkout.id}`}>
              <Button className="w-full">Continue Workout</Button>
            </Link>
          </CardContent>
        </Card>
      ) : (
        <Link href="/app/workout/new">
          <Button size="lg" className="w-full text-lg h-14">
            <Plus className="mr-2 h-5 w-5" />
            Start Workout
          </Button>
        </Link>
      )}
      
      {/* Recent Workouts */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold">Recent Workouts</h2>
          <Link href="/app/history" className="text-sm text-primary">
            View All
          </Link>
        </div>
        
        {recentWorkouts.length === 0 ? (
          <Card>
            <CardContent className="pt-6 text-center text-muted-foreground">
              <Dumbbell className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p>No workouts yet</p>
              <p className="text-sm">Start your first workout to see it here!</p>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-3">
            {recentWorkouts.map((workout) => (
              <Link key={workout.id} href={`/app/workout/${workout.id}`}>
                <Card className="hover:bg-secondary/50 transition-colors">
                  <CardContent className="pt-4 pb-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-medium">
                          {workout.name || 'Workout'}
                        </p>
                        <p className="text-sm text-muted-foreground">
                          {formatDate(workout.startedAt)} • {workout.sets.length} sets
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
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

function getGreeting(): string {
  const hour = new Date().getHours()
  if (hour < 12) return "Good morning"
  if (hour < 17) return "Good afternoon"
  return "Good evening"
}

function calculateXpForLevel(level: number): number {
  // Level 1: 0, Level 2: 100, Level 3: 250, Level 4: 450, etc.
  let xp = 0
  let needed = 100
  for (let i = 1; i < level; i++) {
    xp += needed
    needed += 50
  }
  return xp
}
