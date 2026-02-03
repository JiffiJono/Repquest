import { NextRequest, NextResponse } from "next/server"
import { createServerSupabaseClient } from "@/lib/supabase/server"
import { db } from "@/lib/db"
import { workoutSets, workouts } from "@/lib/db/schema"
import { eq, and } from "drizzle-orm"

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: setId } = await params
    
    const supabase = await createServerSupabaseClient()
    const { data: { user } } = await supabase.auth.getUser()
    
    if (!user) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      )
    }
    
    // Get the set with its workout
    const set = await db.query.workoutSets.findFirst({
      where: eq(workoutSets.id, setId),
      with: {
        workout: true,
      },
    })
    
    if (!set) {
      return NextResponse.json(
        { error: "Set not found" },
        { status: 404 }
      )
    }
    
    // Verify workout belongs to user
    if (set.workout.userId !== user.id) {
      return NextResponse.json(
        { error: "Set not found" },
        { status: 404 }
      )
    }
    
    if (set.workout.completedAt) {
      return NextResponse.json(
        { error: "Cannot modify completed workout" },
        { status: 400 }
      )
    }
    
    // Delete the set
    await db.delete(workoutSets).where(eq(workoutSets.id, setId))
    
    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("Error deleting set:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: setId } = await params
    
    const supabase = await createServerSupabaseClient()
    const { data: { user } } = await supabase.auth.getUser()
    
    if (!user) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      )
    }
    
    const body = await request.json()
    const { reps, weight } = body
    
    // Get the set with its workout
    const set = await db.query.workoutSets.findFirst({
      where: eq(workoutSets.id, setId),
      with: {
        workout: true,
      },
    })
    
    if (!set) {
      return NextResponse.json(
        { error: "Set not found" },
        { status: 404 }
      )
    }
    
    // Verify workout belongs to user
    if (set.workout.userId !== user.id) {
      return NextResponse.json(
        { error: "Set not found" },
        { status: 404 }
      )
    }
    
    if (set.workout.completedAt) {
      return NextResponse.json(
        { error: "Cannot modify completed workout" },
        { status: 400 }
      )
    }
    
    // Update the set
    const [updatedSet] = await db
      .update(workoutSets)
      .set({
        reps: reps !== undefined ? reps : set.reps,
        weight: weight !== undefined ? weight : set.weight,
      })
      .where(eq(workoutSets.id, setId))
      .returning()
    
    return NextResponse.json({ set: updatedSet })
  } catch (error) {
    console.error("Error updating set:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}
