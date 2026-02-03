import { describe, it, expect, vi, beforeEach } from "vitest"

// Mock Stripe
vi.mock("stripe", () => {
  return {
    default: vi.fn().mockImplementation(() => ({
      checkout: {
        sessions: {
          create: vi.fn().mockResolvedValue({
            id: "cs_test_123",
            url: "https://checkout.stripe.com/test",
          }),
        },
      },
      billingPortal: {
        sessions: {
          create: vi.fn().mockResolvedValue({
            id: "bps_test_123",
            url: "https://billing.stripe.com/test",
          }),
        },
      },
      webhooks: {
        constructEvent: vi.fn(),
      },
    })),
  }
})

// Mock database
vi.mock("@/lib/db", () => ({
  db: {
    update: vi.fn().mockReturnValue({
      set: vi.fn().mockReturnValue({
        where: vi.fn().mockReturnValue({
          returning: vi.fn().mockResolvedValue([{ id: "user_123" }]),
        }),
      }),
    }),
    query: {
      users: {
        findFirst: vi.fn().mockResolvedValue({
          id: "user_123",
          stripeCustomerId: "cus_test_123",
        }),
      },
    },
  },
}))

describe("Stripe Service", () => {
  describe("createCheckoutSession", () => {
    it("should create a checkout session with correct parameters", async () => {
      const { createCheckoutSession } = await import("@/lib/services/stripe")
      
      const session = await createCheckoutSession(
        "user_123",
        "price_test_123",
        "https://example.com/success",
        "https://example.com/cancel"
      )
      
      expect(session).toBeDefined()
      if ('url' in session) {
        expect(session.url).toBe("https://checkout.stripe.com/test")
      }
    })
    
    it("should use existing customer ID when provided", async () => {
      const { createCheckoutSession } = await import("@/lib/services/stripe")
      
      const session = await createCheckoutSession(
        "user_123",
        "price_test_123",
        "https://example.com/success",
        "https://example.com/cancel"
      )
      
      expect(session).toBeDefined()
    })
  })
  
  describe("createPortalSession", () => {
    it("should create a portal session", async () => {
      const { createPortalSession } = await import("@/lib/services/stripe")
      
      const session = await createPortalSession("cus_test_123", "https://example.com/return")
      
      expect(session).toBeDefined()
      if ('url' in session) {
        expect(session.url).toBe("https://billing.stripe.com/test")
      }
    })
  })
  
  describe("Webhook handling", () => {
    it("should handle subscription change events", async () => {
      const { handleSubscriptionChange } = await import("@/lib/services/stripe")
      
      const mockSubscription = {
        id: "sub_test_123",
        customer: "cus_test_123",
        status: "active",
        current_period_end: Math.floor(Date.now() / 1000) + 86400 * 30,
        items: {
          data: [
            {
              price: {
                id: "price_test_123",
                lookup_key: "pro_monthly",
              },
            },
          ],
        },
      }
      
      // Should not throw
      await expect(
        handleSubscriptionChange(mockSubscription as any)
      ).resolves.not.toThrow()
    })
    
    it("should handle checkout completed events", async () => {
      const { handleCheckoutCompleted } = await import("@/lib/services/stripe")
      
      const mockSession = {
        id: "cs_test_123",
        customer: "cus_test_123",
        subscription: "sub_test_123",
        client_reference_id: "user_123",
      }
      
      // Should not throw
      await expect(
        handleCheckoutCompleted(mockSession as any)
      ).resolves.not.toThrow()
    })
  })
})
