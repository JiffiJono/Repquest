import { describe, it, expect, vi } from 'vitest'
import { verifyWebhookSignature } from './stripe'

// Mock Stripe
vi.mock('stripe', () => {
  return {
    default: vi.fn().mockImplementation(() => ({
      webhooks: {
        constructEvent: vi.fn((payload, sig, secret) => {
          if (sig === 'valid_signature') {
            return { type: 'checkout.session.completed', data: { object: {} } }
          }
          throw new Error('Invalid signature')
        }),
      },
    })),
  }
})

describe('stripe service', () => {
  describe('verifyWebhookSignature', () => {
    it('should return event for valid signature', () => {
      const event = verifyWebhookSignature(
        'payload',
        'valid_signature',
        'secret'
      )
      expect(event).not.toBeNull()
      expect(event?.type).toBe('checkout.session.completed')
    })

    it('should return null for invalid signature', () => {
      const event = verifyWebhookSignature(
        'payload',
        'invalid_signature',
        'secret'
      )
      expect(event).toBeNull()
    })
  })
})
