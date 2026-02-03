import { NextRequest, NextResponse } from "next/server"
import { createServerSupabaseClient } from "@/lib/supabase/server"
import { db } from "@/lib/db"
import { exerciseProgress } from "@/lib/db/schema"
import { eq } from "drizzle-orm"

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
    
    // Get all exercise progress for user
    const progress = await db.query.exerciseProgress.findMany({
      where: eq(exerciseProgress.userId, user.id),
      with: {
        exercise: true,
      },
      orderBy: (ep, { desc }) => [desc(ep.updatedAt)],
    })
    
    return NextResponse.json({ progress })
  } catch (error) {
    console.error("Error fetching progress:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}
