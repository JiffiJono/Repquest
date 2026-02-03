import { NextRequest, NextResponse } from "next/server"
import { createServerSupabaseClient } from "@/lib/supabase/server"
import { db } from "@/lib/db"
import { exercises } from "@/lib/db/schema"
import { eq } from "drizzle-orm"
import { exerciseSchema } from "@/lib/validations"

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
    const parsed = exerciseSchema.safeParse(body)
    
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid input", details: parsed.error.flatten() },
        { status: 400 }
      )
    }
    
    const { name, category, equipment } = parsed.data
    
    // Create custom exercise for user
    const [exercise] = await db.insert(exercises).values({
      name,
      category,
      equipment: equipment || null,
      isCustom: true,
      userId: user.id,
    }).returning()
    
    return NextResponse.json({ exercise })
  } catch (error) {
    console.error("Error creating exercise:", error)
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
    
    // Get all default exercises plus user's custom exercises
    const allExercises = await db.query.exercises.findMany({
      orderBy: (exercises, { asc }) => [asc(exercises.name)],
    })
    
    // Filter to show only default exercises or user's own custom exercises
    const filteredExercises = allExercises.filter(
      e => !e.isCustom || e.userId === user.id
    )
    
    return NextResponse.json({ exercises: filteredExercises })
  } catch (error) {
    console.error("Error fetching exercises:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}
