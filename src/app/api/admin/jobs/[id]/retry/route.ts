import { NextRequest, NextResponse } from "next/server"
import { createServerSupabaseClient } from "@/lib/supabase/server"
import { db } from "@/lib/db"
import { jobs } from "@/lib/db/schema"
import { eq } from "drizzle-orm"

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: jobId } = await params
    
    const supabase = await createServerSupabaseClient()
    const { data: { user } } = await supabase.auth.getUser()
    
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }
    
    // In production, verify admin role here
    
    const job = await db.query.jobs.findFirst({
      where: eq(jobs.id, jobId),
    })
    
    if (!job) {
      return NextResponse.json({ error: "Job not found" }, { status: 404 })
    }
    
    if (job.status !== "failed") {
      return NextResponse.json(
        { error: "Can only retry failed jobs" },
        { status: 400 }
      )
    }
    
    if (job.attempts >= job.maxAttempts) {
      return NextResponse.json(
        { error: "Job has reached max retry attempts" },
        { status: 400 }
      )
    }
    
    // Reset job status to queued for retry
    const [updatedJob] = await db
      .update(jobs)
      .set({
        status: "queued",
        error: null,
      })
      .where(eq(jobs.id, jobId))
      .returning()
    
    return NextResponse.json({ job: updatedJob })
  } catch (error) {
    console.error("Error retrying job:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}
