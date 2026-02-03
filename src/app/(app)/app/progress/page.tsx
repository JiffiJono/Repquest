import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { getUserById } from "@/lib/db/queries/users"
import { getProgressByUserId } from "@/lib/db/queries/progress"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { Flame, Trophy, TrendingUp, Target } from "lucide-react"
import { formatWeight } from "@/lib/utils"

export default async function ProgressPage() {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  
  if (!user) {
    redirect("/sign-in")
  }
  
  const userData = await getUserById(user.id)
  const progressData = await getProgressByUserId(user.id)
  
  // Calculate level progress
  const currentLevelXp = calculateXpForLevel(userData?.level || 1)
  const nextLevelXp = calculateXpForLevel((userData?.level || 1) + 1)
  const progressToNextLevel = userData 
    ? ((userData.xp - currentLevelXp) / (nextLevelXp - currentLevelXp)) * 100 
    : 0
  
  return (
    <div className="space-y-6 pb-20">
      <div>
        <h1 className="text-2xl font-bold">Your Progress</h1>
        <p className="text-muted-foreground">Track your gains and growth</p>
      </div>
      
      {/* Overall Stats */}
      <div className="grid grid-cols-2 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-orange-100 rounded-lg">
                <Flame className="h-6 w-6 text-orange-500" />
              </div>
              <div>
                <p className="text-2xl font-bold">{userData?.currentStreak || 0}</p>
                <p className="text-sm text-muted-foreground">Current Streak</p>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-yellow-100 rounded-lg">
                <Trophy className="h-6 w-6 text-yellow-600" />
              </div>
              <div>
                <p className="text-2xl font-bold">{userData?.longestStreak || 0}</p>
                <p className="text-sm text-muted-foreground">Best Streak</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
      
      {/* Level Progress */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Trophy className="h-5 w-5 text-primary" />
            Level {userData?.level || 1}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span>Progress to Level {(userData?.level || 1) + 1}</span>
              <span className="text-muted-foreground">
                {userData?.xp || 0} / {nextLevelXp} XP
              </span>
            </div>
            <Progress value={progressToNextLevel} className="h-3" />
            <p className="text-sm text-muted-foreground">
              {nextLevelXp - (userData?.xp || 0)} XP to next level
            </p>
          </div>
        </CardContent>
      </Card>
      
      {/* Exercise Progress */}
      <div className="space-y-4">
        <h2 className="text-lg font-semibold flex items-center gap-2">
          <TrendingUp className="h-5 w-5" />
          Exercise Progress
        </h2>
        
        {progressData.length === 0 ? (
          <Card>
            <CardContent className="pt-6 text-center text-muted-foreground">
              <Target className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p>No exercise progress yet</p>
              <p className="text-sm">Complete some workouts to track your progress!</p>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-3">
            {progressData.map((progress) => (
              <Card key={progress.id}>
                <CardContent className="pt-4">
                  <div className="flex items-center justify-between mb-2">
                    <p className="font-medium">{progress.exercise?.name}</p>
                    {progress.prWeight && (
                      <span className="text-sm text-primary font-medium">
                        PR: {formatWeight(progress.prWeight)}
                      </span>
                    )}
                  </div>
                  <div className="text-sm text-muted-foreground">
                    <p>
                      Target: {formatWeight(progress.targetWeight)} × {progress.targetReps} reps × {progress.targetSets} sets
                    </p>
                    <p>
                      Rep range: {progress.minReps}-{progress.maxReps}
                    </p>
                    {progress.consecutiveSuccesses > 0 && (
                      <p className="text-primary mt-1">
                        🔥 {progress.consecutiveSuccesses} successful sessions in a row!
                      </p>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

function calculateXpForLevel(level: number): number {
  let xp = 0
  let needed = 100
  for (let i = 1; i < level; i++) {
    xp += needed
    needed += 50
  }
  return xp
}
