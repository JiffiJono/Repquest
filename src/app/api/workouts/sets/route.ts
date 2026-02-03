import { NextRequest, NextResponse } from "next/server"
import { createServerSupabaseClient } from "@/lib/supabase/server"
import { db } from "@/lib/db"
import { workoutSets, workouts } from "@/lib/db/schema"
import { eq, and } from "drizzle-orm"
import { setSchema } from "@/lib/validations"
import { checkRateLimit } from "@/lib/services/rate-limit"

export async function POST(request: NextRequest) {
  try {
    // Rate limiting
    const ip = request.headers.get("x-forwarded-for") || "anonymous"
    const rateLimit = checkRateLimit(`sets:${ip}`, { maxRequests: 60, windowMs: 60000 })
    if (!rateLimit.allowed) {
      return NextResponse.json(
        { error: "Too many requests" },
        { status: 429 }
      )
    }
    
    const supabase = await createServerSupabaseClient()
    const { data: { user } } = await supabase.auth.getUser()
    
    if (!user) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      )
    }
    
    const body = await request.json()
    const parsed = setSchema.safeParse(body)
    
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid input", details: parsed.error.flatten() },
        { status: 400 }
      )
    }
    
    const { workoutId, exerciseId, reps, weight, setNumber: providedSetNumber, isWarmup, notes } = parsed.data
    
    // Verify workout belongs to user
    const workout = await db.query.workouts.findFirst({
      where: and(
        eq(workouts.id, workoutId),
        eq(workouts.userId, user.id)
      ),
    })
    
    if (!workout) {
      return NextResponse.json(
        { error: "Workout not found" },
        { status: 404 }
      )
    }
    
    if (workout.completedAt) {
      return NextResponse.json(
        { error: "Cannot modify completed workout" },
        { status: 400 }
      )
    }
    
    // Calculate set number if not provided
    let setNumber = providedSetNumber
    if (!setNumber) {
      const existingSets = await db.query.workoutSets.findMany({
        where: and(
          eq(workoutSets.workoutId, workoutId),
          eq(workoutSets.exerciseId, exerciseId)
        ),
      })
      setNumber = existingSets.length + 1
    }
    
    // Create the set
    const [newSet] = await db.insert(workoutSets).values({
      workoutId,
      exerciseId,
      setNumber,
      reps,
      weight,
      isWarmup: isWarmup || false,
      notes,
    }).returning()
    
    return NextResponse.json({ set: newSet })
  } catch (error) {
    console.error("Error creating set:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}

export async function GET(request: NextRequest) {
  try {
    const supabase = await createServerSupabaseClient()
    const { data: { user } } = await supabase.auth.getUser()
    
    if (!user) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      )
    }
    
    const { searchParams } = new URL(request.url)
    const workoutId = searchParams.get("workoutId")
    
    if (!workoutId) {
      return NextResponse.json(
        { error: "workoutId required" },
        { status: 400 }
      )
    }
    
    // Verify workout belongs to user
    const workout = await db.query.workouts.findFirst({
      where: and(
        eq(workouts.id, workoutId),
        eq(workouts.userId, user.id)
      ),
    })
    
    if (!workout) {
      return NextResponse.json(
        { error: "Workout not found" },
        { status: 404 }
      )
    }
    
    const sets = await db.query.workoutSets.findMany({
      where: eq(workoutSets.workoutId, workoutId),
      with: {
        exercise: true,
      },
      orderBy: (workoutSets, { asc }) => [asc(workoutSets.setNumber)],
    })
    
    return NextResponse.json({ sets })
  } catch (error) {
    console.error("Error fetching sets:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}
