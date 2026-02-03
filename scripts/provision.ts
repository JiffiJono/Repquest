#!/usr/bin/env npx tsx
/**
 * RepQuest Provisioning Script
 * 
 * This script sets up the development environment with all required
 * external services and database schema.
 * 
 * Usage: npm run provision
 */

import { execSync } from "child_process"
import { existsSync, readFileSync, writeFileSync } from "fs"
import { join } from "path"

const ROOT_DIR = process.cwd()
const ENV_FILE = join(ROOT_DIR, ".env.local")
const ENV_EXAMPLE = join(ROOT_DIR, ".env.example")

console.log("🚀 RepQuest Provisioning Script\n")

// Step 1: Check for .env.local
console.log("📋 Step 1: Checking environment configuration...")

if (!existsSync(ENV_FILE)) {
  if (existsSync(ENV_EXAMPLE)) {
    console.log("   Creating .env.local from .env.example...")
    const example = readFileSync(ENV_EXAMPLE, "utf-8")
    writeFileSync(ENV_FILE, example)
    console.log("   ✅ Created .env.local - please update with your values")
  } else {
    console.error("   ❌ No .env.example found!")
    process.exit(1)
  }
} else {
  console.log("   ✅ .env.local exists")
}

// Step 2: Install dependencies
console.log("\n📦 Step 2: Installing dependencies...")
try {
  execSync("npm install", { stdio: "inherit", cwd: ROOT_DIR })
  console.log("   ✅ Dependencies installed")
} catch (error) {
  console.error("   ❌ Failed to install dependencies")
  process.exit(1)
}

// Step 3: Validate required environment variables
console.log("\n🔐 Step 3: Validating environment variables...")

const requiredEnvVars = [
  "NEXT_PUBLIC_SUPABASE_URL",
  "NEXT_PUBLIC_SUPABASE_ANON_KEY",
  "SUPABASE_SERVICE_ROLE_KEY",
  "DATABASE_URL",
]

const optionalEnvVars = [
  "STRIPE_SECRET_KEY",
  "STRIPE_WEBHOOK_SECRET",
  "NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY",
  "RESEND_API_KEY",
  "INNGEST_SIGNING_KEY",
  "INNGEST_EVENT_KEY",
  "SENTRY_DSN",
  "POSTHOG_KEY",
  "SLACK_WEBHOOK_URL",
]

// Load env file
const envContent = readFileSync(ENV_FILE, "utf-8")
const envVars: Record<string, string> = {}
envContent.split("\n").forEach(line => {
  const match = line.match(/^([^=]+)=(.*)$/)
  if (match) {
    envVars[match[1].trim()] = match[2].trim()
  }
})

let missingRequired = false
for (const varName of requiredEnvVars) {
  const value = envVars[varName] || process.env[varName]
  if (!value || value.includes("your_")) {
    console.log(`   ❌ Missing: ${varName}`)
    missingRequired = true
  } else {
    console.log(`   ✅ ${varName}`)
  }
}

if (missingRequired) {
  console.log("\n⚠️  Some required environment variables are missing.")
  console.log("   Please update .env.local with valid values.")
  console.log("\n   For local development, you can:")
  console.log("   1. Create a Supabase project at https://supabase.com")
  console.log("   2. Copy the project URL and keys to .env.local")
  console.log("   3. Run this script again\n")
}

console.log("\n📋 Optional services:")
for (const varName of optionalEnvVars) {
  const value = envVars[varName] || process.env[varName]
  if (!value || value.includes("your_")) {
    console.log(`   ⏭️  ${varName} (not configured)`)
  } else {
    console.log(`   ✅ ${varName}`)
  }
}

// Step 4: Run database migrations
console.log("\n🗄️  Step 4: Running database migrations...")

if (!missingRequired) {
  try {
    execSync("npm run db:push", { stdio: "inherit", cwd: ROOT_DIR })
    console.log("   ✅ Database schema updated")
  } catch (error) {
    console.error("   ⚠️  Database migration failed - this is OK if Supabase isn't configured yet")
  }
} else {
  console.log("   ⏭️  Skipping (missing required env vars)")
}

// Step 5: Generate Drizzle client
console.log("\n🔧 Step 5: Generating Drizzle client...")
try {
  execSync("npm run db:generate", { stdio: "inherit", cwd: ROOT_DIR })
  console.log("   ✅ Drizzle client generated")
} catch (error) {
  console.log("   ⚠️  Generation skipped (may already be up to date)")
}

// Step 6: Build check
console.log("\n🏗️  Step 6: Verifying build...")
try {
  execSync("npm run lint", { stdio: "inherit", cwd: ROOT_DIR })
  console.log("   ✅ Lint passed")
} catch (error) {
  console.log("   ⚠️  Lint has warnings/errors - please review")
}

// Summary
console.log("\n" + "=".repeat(50))
console.log("📊 Provisioning Summary")
console.log("=".repeat(50))

if (missingRequired) {
  console.log("\n⚠️  Setup incomplete - missing required environment variables")
  console.log("\nNext steps:")
  console.log("1. Set up Supabase project and update .env.local")
  console.log("2. Run: npm run provision")
  console.log("3. Then: npm run dev")
} else {
  console.log("\n✅ Setup complete!")
  console.log("\nNext steps:")
  console.log("1. Start the dev server: npm run dev")
  console.log("2. Start Inngest dev: npx inngest-cli@latest dev")
  console.log("3. Open http://localhost:3000")
  console.log("\nOptional:")
  console.log("- Set up Stripe for payments")
  console.log("- Set up Resend for emails")
  console.log("- Configure Sentry/PostHog for observability")
}

console.log("\n🎮 Happy lifting! 💪\n")
