#!/usr/bin/env npx tsx
/**
 * RepQuest Verification Script
 * 
 * Validates that all services are running and accessible.
 * Use this to check your deployment or local dev setup.
 * 
 * Usage: npm run verify
 */

import { createClient } from "@supabase/supabase-js"

const checks: Array<{
  name: string
  check: () => Promise<{ success: boolean; message: string }>
}> = []

// Check: Environment Variables
checks.push({
  name: "Environment Variables",
  check: async () => {
    const required = [
      "NEXT_PUBLIC_SUPABASE_URL",
      "NEXT_PUBLIC_SUPABASE_ANON_KEY",
    ]
    
    const missing = required.filter(v => !process.env[v])
    
    if (missing.length > 0) {
      return {
        success: false,
        message: `Missing: ${missing.join(", ")}`,
      }
    }
    
    return { success: true, message: "All required variables present" }
  },
})

// Check: Supabase Connection
checks.push({
  name: "Supabase Connection",
  check: async () => {
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL
    const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
    
    if (!url || !key) {
      return { success: false, message: "Missing Supabase credentials" }
    }
    
    try {
      const supabase = createClient(url, key)
      const { error } = await supabase.from("users").select("count").limit(1)
      
      if (error) {
        // Table might not exist yet, but connection works
        if (error.message.includes("does not exist")) {
          return { success: true, message: "Connected (tables need migration)" }
        }
        return { success: false, message: error.message }
      }
      
      return { success: true, message: "Connected successfully" }
    } catch (error) {
      return { 
        success: false, 
        message: error instanceof Error ? error.message : "Connection failed" 
      }
    }
  },
})

// Check: Database Tables
checks.push({
  name: "Database Tables",
  check: async () => {
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL
    const key = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
    
    if (!url || !key) {
      return { success: false, message: "Missing credentials" }
    }
    
    try {
      const supabase = createClient(url, key)
      
      const tables = ["users", "exercises", "workouts", "workout_sets", "exercise_progress"]
      const missingTables: string[] = []
      
      for (const table of tables) {
        const { error } = await supabase.from(table).select("count").limit(1)
        if (error?.message.includes("does not exist")) {
          missingTables.push(table)
        }
      }
      
      if (missingTables.length > 0) {
        return { 
          success: false, 
          message: `Missing tables: ${missingTables.join(", ")}. Run: npm run db:push` 
        }
      }
      
      return { success: true, message: "All tables exist" }
    } catch (error) {
      return { 
        success: false, 
        message: error instanceof Error ? error.message : "Check failed" 
      }
    }
  },
})

// Check: Stripe (optional)
checks.push({
  name: "Stripe Configuration",
  check: async () => {
    const key = process.env.STRIPE_SECRET_KEY
    
    if (!key) {
      return { success: true, message: "Not configured (optional)" }
    }
    
    try {
      const response = await fetch("https://api.stripe.com/v1/balance", {
        headers: {
          Authorization: `Bearer ${key}`,
        },
      })
      
      if (response.ok) {
        return { success: true, message: "API key valid" }
      } else {
        return { success: false, message: "Invalid API key" }
      }
    } catch (error) {
      return { success: false, message: "Connection failed" }
    }
  },
})

// Check: Resend (optional)
checks.push({
  name: "Resend Email",
  check: async () => {
    const key = process.env.RESEND_API_KEY
    
    if (!key) {
      return { success: true, message: "Not configured (optional)" }
    }
    
    try {
      const response = await fetch("https://api.resend.com/domains", {
        headers: {
          Authorization: `Bearer ${key}`,
        },
      })
      
      if (response.ok) {
        return { success: true, message: "API key valid" }
      } else {
        return { success: false, message: "Invalid API key" }
      }
    } catch (error) {
      return { success: false, message: "Connection failed" }
    }
  },
})

// Check: Local Server
checks.push({
  name: "Local Dev Server",
  check: async () => {
    try {
      const response = await fetch("http://localhost:3000", { 
        method: "HEAD",
        signal: AbortSignal.timeout(3000),
      })
      
      if (response.ok) {
        return { success: true, message: "Running at http://localhost:3000" }
      } else {
        return { success: false, message: `Status: ${response.status}` }
      }
    } catch (error) {
      return { success: true, message: "Not running (start with: npm run dev)" }
    }
  },
})

// Run all checks
async function runVerification() {
  console.log("🔍 RepQuest Verification\n")
  console.log("=".repeat(60))
  
  let allPassed = true
  const results: Array<{ name: string; success: boolean; message: string }> = []
  
  for (const { name, check } of checks) {
    process.stdout.write(`Checking ${name}... `)
    
    try {
      const result = await check()
      results.push({ name, ...result })
      
      if (result.success) {
        console.log(`✅ ${result.message}`)
      } else {
        console.log(`❌ ${result.message}`)
        allPassed = false
      }
    } catch (error) {
      const message = error instanceof Error ? error.message : "Unknown error"
      results.push({ name, success: false, message })
      console.log(`❌ ${message}`)
      allPassed = false
    }
  }
  
  console.log("=".repeat(60))
  
  if (allPassed) {
    console.log("\n✅ All checks passed! RepQuest is ready to go.\n")
    process.exit(0)
  } else {
    console.log("\n⚠️  Some checks failed. Please review the issues above.\n")
    process.exit(1)
  }
}

runVerification().catch(console.error)
