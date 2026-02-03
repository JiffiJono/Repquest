import { NextRequest, NextResponse } from "next/server"
import { createServerSupabaseClient } from "@/lib/supabase/server"
import { db } from "@/lib/db"
import { workouts } from "@/lib/db/schema"
import { eq, and } from "drizzle-orm"

export async function GET(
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
          orderBy: (sets, { asc }) => [asc(sets.setNumber)],
        },
      },
    })
    
    if (!workout) {
      return NextResponse.json(
        { error: "Workout not found" },
        { status: 404 }
      )
    }
    
    return NextResponse.json({ workout })
  } catch (error) {
    console.error("Error fetching workout:", error)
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
    const { id: workoutId } = await params
    
    const supabase = await createServerSupabaseClient()
    const { data: { user } } = await supabase.auth.getUser()
    
    if (!user) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      )
    }
    
    const body = await request.json()
    const { name } = body
    
    // Verify workout belongs to user
    const existingWorkout = await db.query.workouts.findFirst({
      where: and(
        eq(workouts.id, workoutId),
        eq(workouts.userId, user.id)
      ),
    })
    
    if (!existingWorkout) {
      return NextResponse.json(
        { error: "Workout not found" },
        { status: 404 }
      )
    }
    
    // Update workout
    const [updatedWorkout] = await db
      .update(workouts)
      .set({
        name: name !== undefined ? name : existingWorkout.name,
      })
      .where(eq(workouts.id, workoutId))
      .returning()
    
    return NextResponse.json({ workout: updatedWorkout })
  } catch (error) {
    console.error("Error updating workout:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}

export async function DELETE(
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
    
    // Verify workout belongs to user
    const existingWorkout = await db.query.workouts.findFirst({
      where: and(
        eq(workouts.id, workoutId),
        eq(workouts.userId, user.id)
      ),
    })
    
    if (!existingWorkout) {
      return NextResponse.json(
        { error: "Workout not found" },
        { status: 404 }
      )
    }
    
    // Delete workout (cascades to sets via DB constraint)
    await db.delete(workouts).where(eq(workouts.id, workoutId))
    
    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("Error deleting workout:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}
