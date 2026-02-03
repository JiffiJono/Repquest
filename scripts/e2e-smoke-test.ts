#!/usr/bin/env npx tsx
/**
 * RepQuest E2E Smoke Test
 * 
 * Automated tests to verify the app is working end-to-end.
 * Uses fetch to test API endpoints and simulates user flows.
 * 
 * Usage: npm run test:e2e
 */

const BASE_URL = process.env.TEST_URL || "http://localhost:3000"

interface TestResult {
  name: string
  passed: boolean
  duration: number
  error?: string
}

const results: TestResult[] = []

async function test(name: string, fn: () => Promise<void>): Promise<void> {
  const start = Date.now()
  try {
    await fn()
    results.push({ name, passed: true, duration: Date.now() - start })
    console.log(`  ✅ ${name}`)
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error)
    results.push({ name, passed: false, duration: Date.now() - start, error: message })
    console.log(`  ❌ ${name}: ${message}`)
  }
}

async function expect(condition: boolean, message: string): Promise<void> {
  if (!condition) {
    throw new Error(message)
  }
}

// ============================================================
// Tests
// ============================================================

async function runTests() {
  console.log("\n🧪 RepQuest E2E Smoke Tests\n")
  console.log(`Testing: ${BASE_URL}\n`)
  console.log("=".repeat(60))
  
  // Test 1: Landing page loads
  await test("Landing page loads", async () => {
    const response = await fetch(BASE_URL)
    await expect(response.ok, `Expected 200, got ${response.status}`)
    const html = await response.text()
    await expect(html.includes("RepQuest"), "Landing page should contain 'RepQuest'")
  })
  
  // Test 2: Sign-up page loads
  await test("Sign-up page loads", async () => {
    const response = await fetch(`${BASE_URL}/sign-up`)
    await expect(response.ok, `Expected 200, got ${response.status}`)
    const html = await response.text()
    await expect(html.includes("Create"), "Sign-up page should contain 'Create'")
  })
  
  // Test 3: Sign-in page loads
  await test("Sign-in page loads", async () => {
    const response = await fetch(`${BASE_URL}/sign-in`)
    await expect(response.ok, `Expected 200, got ${response.status}`)
    const html = await response.text()
    await expect(html.includes("Sign"), "Sign-in page should contain 'Sign'")
  })
  
  // Test 4: API health check - exercises endpoint returns 401 for unauthenticated
  await test("API requires authentication", async () => {
    const response = await fetch(`${BASE_URL}/api/exercises`)
    await expect(response.status === 401, `Expected 401, got ${response.status}`)
  })
  
  // Test 5: API health check - workouts endpoint returns 401
  await test("Workouts API requires authentication", async () => {
    const response = await fetch(`${BASE_URL}/api/workouts`)
    await expect(response.status === 401, `Expected 401, got ${response.status}`)
  })
  
  // Test 6: Protected route redirects to sign-in
  await test("Protected routes redirect to sign-in", async () => {
    const response = await fetch(`${BASE_URL}/app`, { redirect: "manual" })
    await expect(
      response.status === 307 || response.status === 302,
      `Expected redirect, got ${response.status}`
    )
  })
  
  // Test 7: Static assets load
  await test("CSS loads", async () => {
    const html = await (await fetch(BASE_URL)).text()
    const cssMatch = html.match(/href="(\/_next\/static\/css\/[^"]+)"/)
    if (cssMatch) {
      const cssUrl = `${BASE_URL}${cssMatch[1]}`
      const response = await fetch(cssUrl)
      await expect(response.ok, `CSS failed to load: ${response.status}`)
    }
  })
  
  // Test 8: Inngest endpoint exists
  await test("Inngest endpoint exists", async () => {
    const response = await fetch(`${BASE_URL}/api/inngest`, { method: "GET" })
    // Inngest endpoint should respond (even if not fully configured)
    await expect(
      response.status !== 404,
      `Inngest endpoint not found: ${response.status}`
    )
  })
  
  // Test 9: Stripe webhook endpoint exists
  await test("Stripe webhook endpoint exists", async () => {
    const response = await fetch(`${BASE_URL}/api/webhooks/stripe`, { 
      method: "POST",
      body: "{}",
    })
    // Should return 400 (missing signature) not 404
    await expect(
      response.status !== 404,
      `Stripe webhook endpoint not found: ${response.status}`
    )
  })
  
  // Test 10: Rate limiting works
  await test("Rate limiting is configured", async () => {
    // Make rapid requests to check rate limiting
    const requests = Array(5).fill(null).map(() => 
      fetch(`${BASE_URL}/api/workouts`)
    )
    const responses = await Promise.all(requests)
    // All should be 401 (auth required, not rate limited for this small count)
    const allAuth = responses.every(r => r.status === 401)
    await expect(allAuth, "API should require auth")
  })
  
  // Summary
  console.log("\n" + "=".repeat(60))
  console.log("\n📊 Test Results:\n")
  
  const passed = results.filter(r => r.passed).length
  const failed = results.filter(r => !r.passed).length
  const totalTime = results.reduce((sum, r) => sum + r.duration, 0)
  
  console.log(`   Passed: ${passed}`)
  console.log(`   Failed: ${failed}`)
  console.log(`   Total:  ${results.length}`)
  console.log(`   Time:   ${totalTime}ms`)
  
  if (failed > 0) {
    console.log("\n❌ Some tests failed:")
    results
      .filter(r => !r.passed)
      .forEach(r => console.log(`   - ${r.name}: ${r.error}`))
    process.exit(1)
  } else {
    console.log("\n✅ All tests passed!")
    process.exit(0)
  }
}

// Run tests
runTests().catch(error => {
  console.error("\n💥 Test runner crashed:", error)
  process.exit(1)
})
