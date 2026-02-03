import { NextRequest, NextResponse } from "next/server"
import { createServerSupabaseClient } from "@/lib/supabase/server"
import { db } from "@/lib/db"
import { workouts } from "@/lib/db/schema"
import { eq, and } from "drizzle-orm"

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: workoutId } = await params
    
    const supabase = await createServerSupabaseClient()
    const { data: { user } } = await supabase.auth.getUser()
    
    if (!user) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      )
    }
    
    // Get the workout
    const workout = await db.query.workouts.findFirst({
      where: and(
        eq(workouts.id, workoutId),
        eq(workouts.userId, user.id)
      ),
      with: {
        sets: {
          with: {
            exercise: true,
          },
        },
      },
    })
    
    if (!workout) {
      return NextResponse.json(
        { error: "Workout not found" },
        { status: 404 }
      )
    }
    
    if (workout.completedAt) {
      return NextResponse.json(
        { error: "Workout already completed" },
        { status: 400 }
      )
    }
    
    if (workout.sets.length === 0) {
      return NextResponse.json(
        { error: "Cannot complete workout with no sets" },
        { status: 400 }
      )
    }
    
    // Mark workout as completed
    const [completedWorkout] = await db
      .update(workouts)
      .set({
        completedAt: new Date(),
      })
      .where(eq(workouts.id, workoutId))
      .returning()
    
    // TODO: Add background job for XP calculation when job system is ready
    // For now, just return the completed workout
    
    return NextResponse.json({
      workout: completedWorkout,
      message: "Workout completed!",
    })
  } catch (error) {
    console.error("Error completing workout:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}
