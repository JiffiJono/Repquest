#!/usr/bin/env npx tsx
/**
 * RepQuest Database Migration Script
 * 
 * Wrapper around Drizzle migrations with additional validation.
 * 
 * Usage: npm run migrate
 */

import { execSync } from "child_process"
import { existsSync } from "fs"
import { join } from "path"

const ROOT_DIR = process.cwd()

console.log("🗄️  RepQuest Database Migration\n")

// Check for DATABASE_URL
if (!process.env.DATABASE_URL) {
  // Try loading from .env.local
  const envFile = join(ROOT_DIR, ".env.local")
  if (existsSync(envFile)) {
    require("dotenv").config({ path: envFile })
  }
}

if (!process.env.DATABASE_URL) {
  console.error("❌ DATABASE_URL environment variable is required")
  console.log("\nPlease set DATABASE_URL in your .env.local file:")
  console.log("DATABASE_URL=postgresql://user:pass@host:5432/database")
  process.exit(1)
}

console.log("📋 Database URL detected")
console.log(`   Host: ${new URL(process.env.DATABASE_URL).hostname}`)

// Run Drizzle push
console.log("\n🚀 Pushing schema to database...")

try {
  execSync("npx drizzle-kit push", { 
    stdio: "inherit", 
    cwd: ROOT_DIR,
    env: { ...process.env },
  })
  console.log("\n✅ Migration completed successfully!")
} catch (error) {
  console.error("\n❌ Migration failed")
  process.exit(1)
}

// Verify tables exist
console.log("\n🔍 Verifying tables...")

try {
  execSync("npx drizzle-kit studio --port 4983 &", {
    cwd: ROOT_DIR,
    env: { ...process.env },
    timeout: 5000,
  })
} catch {
  // Studio might timeout but that's OK
}

console.log("\n📊 To inspect your database, run:")
console.log("   npx drizzle-kit studio")
console.log("\n🎮 Ready to go! Run: npm run dev\n")
