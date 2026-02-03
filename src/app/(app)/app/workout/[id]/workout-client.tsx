"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Plus, Trash2, Check, ChevronUp, ChevronDown, Loader2, Trophy } from "lucide-react"
import { toast } from "@/components/ui/use-toast"
import { formatWeight, formatDuration } from "@/lib/utils"

interface Exercise {
  id: string
  name: string
  category: string
  equipment: string | null
}

interface WorkoutSet {
  id: string
  exerciseId: string
  setNumber: number
  weight: number
  reps: number
  isWarmup: boolean
  exercise: Exercise
}

interface Workout {
  id: string
  name: string | null
  startedAt: Date
  completedAt: Date | null
  duration?: number | null
  xpEarned?: number
  sets: WorkoutSet[]
}

interface ProgressionResult {
  action: string
  message: string
  currentWeight: number
  currentReps: number
  targetWeight: number
  targetReps: number
}

interface WorkoutClientProps {
  workout: Workout
  exercises: Exercise[]
  userId: string
}

export function WorkoutClient({ workout: initialWorkout, exercises, userId }: WorkoutClientProps) {
  const router = useRouter()
  const [workout, setWorkout] = useState(initialWorkout)
  const [selectedExercise, setSelectedExercise] = useState<string>("")
  const [weight, setWeight] = useState<string>("")
  const [reps, setReps] = useState<string>("")
  const [isWarmup, setIsWarmup] = useState(false)
  const [isLogging, setIsLogging] = useState(false)
  const [isCompleting, setIsCompleting] = useState(false)
  const [progressions, setProgressions] = useState<Map<string, ProgressionResult>>(new Map())
  const [elapsedTime, setElapsedTime] = useState(0)
  const [activeTab, setActiveTab] = useState("log")
  
  const isCompleted = !!workout.completedAt
  
  // Timer
  useEffect(() => {
    if (isCompleted) return
    
    const startTime = new Date(workout.startedAt).getTime()
    const interval = setInterval(() => {
      setElapsedTime(Math.floor((Date.now() - startTime) / 1000))
    }, 1000)
    
    return () => clearInterval(interval)
  }, [workout.startedAt, isCompleted])
  
  // Group sets by exercise
  const setsByExercise = workout.sets.reduce((acc, set) => {
    if (!acc[set.exerciseId]) {
      acc[set.exerciseId] = []
    }
    acc[set.exerciseId].push(set)
    return acc
  }, {} as Record<string, WorkoutSet[]>)
  
  // Get unique exercises in this workout
  const workoutExercises = Object.keys(setsByExercise).map(id => {
    const exercise = exercises.find(e => e.id === id)
    return { id, name: exercise?.name || 'Unknown', sets: setsByExercise[id] }
  })
  
  // Get the next set number for selected exercise
  const getNextSetNumber = () => {
    if (!selectedExercise) return 1
    const existingSets = setsByExercise[selectedExercise] || []
    const workingSets = existingSets.filter(s => !s.isWarmup)
    return workingSets.length + 1
  }
  
  // Get last set data for auto-fill
  const getLastSetData = () => {
    if (!selectedExercise) return null
    const existingSets = setsByExercise[selectedExercise] || []
    if (existingSets.length === 0) return null
    return existingSets[existingSets.length - 1]
  }
  
  // Auto-fill from last set when exercise changes
  useEffect(() => {
    const lastSet = getLastSetData()
    if (lastSet) {
      setWeight(lastSet.weight.toString())
      setReps(lastSet.reps.toString())
    } else {
      setWeight("")
      setReps("")
    }
  }, [selectedExercise])
  
  async function handleLogSet() {
    if (!selectedExercise || !weight || !reps) {
      toast({ title: "Please fill in all fields", variant: "destructive" })
      return
    }
    
    setIsLogging(true)
    
    try {
      const response = await fetch("/api/workouts/sets", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          workoutId: workout.id,
          exerciseId: selectedExercise,
          weight: parseFloat(weight),
          reps: parseInt(reps),
          isWarmup,
        }),
      })
      
      if (!response.ok) {
        throw new Error("Failed to log set")
      }
      
      const { set } = await response.json()
      
      // Find exercise details
      const exercise = exercises.find(e => e.id === selectedExercise)
      
      // Add to local state
      setWorkout(prev => ({
        ...prev,
        sets: [...prev.sets, { ...set, exercise }],
      }))
      
      // Reset warmup toggle
      setIsWarmup(false)
      
      toast({
        title: "Set logged! 💪",
        description: `${exercise?.name}: ${weight}kg × ${reps} reps`,
      })
    } catch (error) {
      toast({ title: "Failed to log set", variant: "destructive" })
    } finally {
      setIsLogging(false)
    }
  }
  
  async function handleDeleteSet(setId: string) {
    try {
      const response = await fetch(`/api/workouts/sets/${setId}`, {
        method: "DELETE",
      })
      
      if (!response.ok) {
        throw new Error("Failed to delete set")
      }
      
      setWorkout(prev => ({
        ...prev,
        sets: prev.sets.filter(s => s.id !== setId),
      }))
      
      toast({ title: "Set deleted" })
    } catch (error) {
      toast({ title: "Failed to delete set", variant: "destructive" })
    }
  }
  
  async function handleCompleteWorkout() {
    if (workout.sets.length === 0) {
      toast({ title: "Log at least one set first", variant: "destructive" })
      return
    }
    
    setIsCompleting(true)
    
    try {
      const response = await fetch(`/api/workouts/${workout.id}/complete`, {
        method: "POST",
      })
      
      if (!response.ok) {
        throw new Error("Failed to complete workout")
      }
      
      const data = await response.json()
      
      // Store progressions
      setProgressions(new Map(Object.entries(data.progressions || {})))
      
      setWorkout(prev => ({
        ...prev,
        completedAt: new Date(),
        xpEarned: data.xpEarned,
      }))
      
      setActiveTab("summary")
      
      toast({
        title: `Workout Complete! +${data.xpEarned} XP 🎉`,
      })
    } catch (error) {
      toast({ title: "Failed to complete workout", variant: "destructive" })
    } finally {
      setIsCompleting(false)
    }
  }
  
  // Group exercises by category for selection
  const exercisesByCategory = exercises.reduce((acc, ex) => {
    if (!acc[ex.category]) {
      acc[ex.category] = []
    }
    acc[ex.category].push(ex)
    return acc
  }, {} as Record<string, Exercise[]>)
  
  return (
    <div className="space-y-6 pb-24">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">
            {isCompleted ? "Workout Complete" : "Workout"}
          </h1>
          <p className="text-muted-foreground">
            {isCompleted 
              ? `Duration: ${formatDuration(workout.duration || elapsedTime)}`
              : `Duration: ${formatDuration(elapsedTime)}`
            }
          </p>
        </div>
        {!isCompleted && (
          <Button 
            onClick={handleCompleteWorkout}
            disabled={isCompleting || workout.sets.length === 0}
          >
            {isCompleting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            <Check className="mr-2 h-4 w-4" />
            Finish
          </Button>
        )}
      </div>
      
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="w-full">
          <TabsTrigger value="log" className="flex-1">Log Sets</TabsTrigger>
          <TabsTrigger value="summary" className="flex-1">Summary</TabsTrigger>
        </TabsList>
        
        <TabsContent value="log" className="space-y-6 mt-4">
          {/* Log Set Form */}
          {!isCompleted && (
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Log a Set</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label>Exercise</Label>
                  <Select value={selectedExercise} onValueChange={setSelectedExercise}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select exercise" />
                    </SelectTrigger>
                    <SelectContent>
                      {Object.entries(exercisesByCategory).map(([category, exs]) => (
                        <div key={category}>
                          <div className="px-2 py-1 text-xs font-semibold text-muted-foreground capitalize">
                            {category}
                          </div>
                          {exs.map(ex => (
                            <SelectItem key={ex.id} value={ex.id}>
                              {ex.name}
                            </SelectItem>
                          ))}
                        </div>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Weight (kg)</Label>
                    <div className="flex gap-2">
                      <Button
                        type="button"
                        variant="outline"
                        size="icon"
                        onClick={() => setWeight(prev => Math.max(0, parseFloat(prev || '0') - 2.5).toString())}
                      >
                        <ChevronDown className="h-4 w-4" />
                      </Button>
                      <Input
                        type="number"
                        step="0.5"
                        value={weight}
                        onChange={e => setWeight(e.target.value)}
                        placeholder="0"
                        className="text-center"
                      />
                      <Button
                        type="button"
                        variant="outline"
                        size="icon"
                        onClick={() => setWeight(prev => (parseFloat(prev || '0') + 2.5).toString())}
                      >
                        <ChevronUp className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                  
                  <div className="space-y-2">
                    <Label>Reps</Label>
                    <div className="flex gap-2">
                      <Button
                        type="button"
                        variant="outline"
                        size="icon"
                        onClick={() => setReps(prev => Math.max(0, parseInt(prev || '0') - 1).toString())}
                      >
                        <ChevronDown className="h-4 w-4" />
                      </Button>
                      <Input
                        type="number"
                        value={reps}
                        onChange={e => setReps(e.target.value)}
                        placeholder="0"
                        className="text-center"
                      />
                      <Button
                        type="button"
                        variant="outline"
                        size="icon"
                        onClick={() => setReps(prev => (parseInt(prev || '0') + 1).toString())}
                      >
                        <ChevronUp className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </div>
                
                <div className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    id="warmup"
                    checked={isWarmup}
                    onChange={e => setIsWarmup(e.target.checked)}
                    className="rounded"
                  />
                  <Label htmlFor="warmup" className="text-sm font-normal">
                    Warmup set (won't count for progression)
                  </Label>
                </div>
                
                <Button 
                  onClick={handleLogSet} 
                  className="w-full"
                  disabled={isLogging || !selectedExercise}
                >
                  {isLogging && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  <Plus className="mr-2 h-4 w-4" />
                  Log Set {!isWarmup && selectedExercise && `#${getNextSetNumber()}`}
                </Button>
              </CardContent>
            </Card>
          )}
          
          {/* Logged Sets */}
          {workoutExercises.length > 0 && (
            <div className="space-y-4">
              <h2 className="font-semibold">Exercises</h2>
              {workoutExercises.map(({ id, name, sets }) => (
                <Card key={id}>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-base">{name}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2">
                      {sets.map((set, index) => (
                        <div 
                          key={set.id} 
                          className={`flex items-center justify-between p-2 rounded ${set.isWarmup ? 'bg-secondary/50' : 'bg-secondary'}`}
                        >
                          <div className="flex items-center gap-3">
                            <span className="text-sm text-muted-foreground w-8">
                              {set.isWarmup ? 'W' : `#${sets.filter((s, i) => !s.isWarmup && i <= index).length}`}
                            </span>
                            <span className="font-medium">
                              {formatWeight(set.weight)} × {set.reps}
                            </span>
                          </div>
                          {!isCompleted && (
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => handleDeleteSet(set.id)}
                            >
                              <Trash2 className="h-4 w-4 text-muted-foreground" />
                            </Button>
                          )}
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
          
          {workoutExercises.length === 0 && (
            <Card>
              <CardContent className="pt-6 text-center text-muted-foreground">
                <p>No sets logged yet</p>
                <p className="text-sm">Select an exercise above to get started!</p>
              </CardContent>
            </Card>
          )}
        </TabsContent>
        
        <TabsContent value="summary" className="space-y-6 mt-4">
          {isCompleted && (
            <>
              {/* XP Earned */}
              <Card className="border-primary bg-primary/5">
                <CardContent className="pt-6 text-center">
                  <Trophy className="h-12 w-12 text-primary mx-auto mb-2" />
                  <p className="text-3xl font-bold text-primary">
                    +{workout.xpEarned || 0} XP
                  </p>
                  <p className="text-muted-foreground">Great workout!</p>
                </CardContent>
              </Card>
              
              {/* Progressions */}
              {progressions.size > 0 && (
                <div className="space-y-4">
                  <h2 className="font-semibold">What's Next</h2>
                  {Array.from(progressions.entries()).map(([exerciseId, prog]) => {
                    const exercise = exercises.find(e => e.id === exerciseId)
                    return (
                      <Card key={exerciseId}>
                        <CardContent className="pt-4">
                          <p className="font-medium mb-1">{exercise?.name}</p>
                          <p className="text-sm text-muted-foreground">{prog.message}</p>
                        </CardContent>
                      </Card>
                    )
                  })}
                </div>
              )}
            </>
          )}
          
          {/* Stats */}
          <div className="space-y-4">
            <h2 className="font-semibold">Workout Stats</h2>
            <div className="grid grid-cols-2 gap-4">
              <Card>
                <CardContent className="pt-4 text-center">
                  <p className="text-2xl font-bold">{workoutExercises.length}</p>
                  <p className="text-sm text-muted-foreground">Exercises</p>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="pt-4 text-center">
                  <p className="text-2xl font-bold">
                    {workout.sets.filter(s => !s.isWarmup).length}
                  </p>
                  <p className="text-sm text-muted-foreground">Working Sets</p>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="pt-4 text-center">
                  <p className="text-2xl font-bold">
                    {workout.sets.reduce((sum, s) => sum + s.reps, 0)}
                  </p>
                  <p className="text-sm text-muted-foreground">Total Reps</p>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="pt-4 text-center">
                  <p className="text-2xl font-bold">
                    {formatWeight(workout.sets.reduce((sum, s) => sum + (s.weight * s.reps), 0))}
                  </p>
                  <p className="text-sm text-muted-foreground">Volume</p>
                </CardContent>
              </Card>
            </div>
          </div>
          
          {isCompleted && (
            <Button 
              onClick={() => router.push("/app")}
              className="w-full"
            >
              Back to Home
            </Button>
          )}
        </TabsContent>
      </Tabs>
    </div>
  )
}
