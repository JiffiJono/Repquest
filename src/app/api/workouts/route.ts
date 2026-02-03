import { NextRequest, NextResponse } from "next/server"
import { createServerSupabaseClient } from "@/lib/supabase/server"
import { db } from "@/lib/db"
import { workouts } from "@/lib/db/schema"
import { eq, and } from "drizzle-orm"
import { workoutSchema } from "@/lib/validations"

export async function POST(request: NextRequest) {
  try {
    const supabase = await createServerSupabaseClient()
    const { data: { user } } = await supabase.auth.getUser()
    
    if (!user) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      )
    }
    
    const body = await request.json()
    const parsed = workoutSchema.safeParse(body)
    
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid input", details: parsed.error.flatten() },
        { status: 400 }
      )
    }
    
    const { name } = parsed.data
    
    // Create new workout
    const [workout] = await db.insert(workouts).values({
      userId: user.id,
      name: name || `Workout ${new Date().toLocaleDateString()}`,
    }).returning()
    
    return NextResponse.json({ workout })
  } catch (error) {
    console.error("Error creating workout:", error)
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
    const limit = parseInt(searchParams.get("limit") || "20")
    const offset = parseInt(searchParams.get("offset") || "0")
    const completed = searchParams.get("completed")
    
    let query = db.query.workouts.findMany({
      where: eq(workouts.userId, user.id),
      with: {
        sets: {
          with: {
            exercise: true,
          },
        },
      },
      orderBy: (workouts, { desc }) => [desc(workouts.createdAt)],
      limit,
      offset,
    })
    
    const userWorkouts = await query
    
    // Filter by completion status if specified
    let filteredWorkouts = userWorkouts
    if (completed === "true") {
      filteredWorkouts = userWorkouts.filter(w => w.completedAt !== null)
    } else if (completed === "false") {
      filteredWorkouts = userWorkouts.filter(w => w.completedAt === null)
    }
    
    return NextResponse.json({ workouts: filteredWorkouts })
  } catch (error) {
    console.error("Error fetching workouts:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}
