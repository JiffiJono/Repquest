import { NextRequest, NextResponse } from "next/server"
import { createServerSupabaseClient } from "@/lib/supabase/server"
import { createCheckoutSession } from "@/lib/services/stripe"
import { db } from "@/lib/db"
import { users } from "@/lib/db/schema"
import { eq } from "drizzle-orm"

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
    const { priceId } = body
    
    if (!priceId) {
      return NextResponse.json(
        { error: "Price ID required" },
        { status: 400 }
      )
    }
    
    // Get user from database
    const dbUser = await db.query.users.findFirst({
      where: eq(users.id, user.id),
    })
    
    const successUrl = `${process.env.NEXT_PUBLIC_APP_URL}/app/settings?checkout=success`
    const cancelUrl = `${process.env.NEXT_PUBLIC_APP_URL}/app/settings?checkout=canceled`
    
    const session = await createCheckoutSession(
      user.id,
      priceId,
      successUrl,
      cancelUrl
    )
    
    if ('error' in session) {
      return NextResponse.json(
        { error: session.error },
        { status: 400 }
      )
    }
    
    return NextResponse.json({ url: session.url })
  } catch (error) {
    console.error("Error creating checkout session:", error)
    return NextResponse.json(
      { error: "Failed to create checkout session" },
      { status: 500 }
    )
  }
}
