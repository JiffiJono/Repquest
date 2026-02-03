import { db } from '../index'
import { orders } from '../schema'
import { eq, desc } from 'drizzle-orm'

export async function getOrderById(id: string) {
  const result = await db.select().from(orders).where(eq(orders.id, id)).limit(1)
  return result[0] || null
}

export async function getOrderByStripeSessionId(sessionId: string) {
  const result = await db.select().from(orders).where(eq(orders.stripeSessionId, sessionId)).limit(1)
  return result[0] || null
}

export async function getOrdersByUserId(userId: string, limit = 20) {
  const result = await db.select().from(orders)
    .where(eq(orders.userId, userId))
    .orderBy(desc(orders.createdAt))
    .limit(limit)
  return result
}

export async function createOrder(data: {
  userId: string
  stripeSessionId?: string
  stripePaymentIntentId?: string
  status: string
  amount: number
  currency?: string
  metadata?: Record<string, unknown>
}) {
  const result = await db.insert(orders).values({
    userId: data.userId,
    stripeSessionId: data.stripeSessionId,
    stripePaymentIntentId: data.stripePaymentIntentId,
    status: data.status,
    amount: data.amount,
    currency: data.currency ?? 'aud',
    metadata: data.metadata,
  }).returning()
  return result[0]
}

export async function updateOrder(id: string, data: Partial<{
  stripePaymentIntentId: string
  status: string
  completedAt: Date
  metadata: Record<string, unknown>
}>) {
  const result = await db.update(orders)
    .set(data)
    .where(eq(orders.id, id))
    .returning()
  return result[0]
}

export async function completeOrder(id: string, paymentIntentId?: string) {
  return updateOrder(id, {
    status: 'completed',
    stripePaymentIntentId: paymentIntentId,
    completedAt: new Date(),
  })
}
