import Stripe from 'stripe'
import { getUserById, updateUser } from '@/lib/db/queries/users'
import { createOrder, getOrderByStripeSessionId, completeOrder } from '@/lib/db/queries/orders'

// Initialize Stripe
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY || '', {
  apiVersion: '2023-10-16',
})

export { stripe }

/**
 * Create a Stripe Checkout session for subscription
 */
export async function createCheckoutSession(
  userId: string,
  priceId: string,
  successUrl: string,
  cancelUrl: string
): Promise<{ sessionId: string; url: string } | { error: string }> {
  const user = await getUserById(userId)
  if (!user) {
    return { error: 'User not found' }
  }
  
  try {
    // Get or create Stripe customer
    let customerId = user.stripeCustomerId
    
    if (!customerId) {
      const customer = await stripe.customers.create({
        email: user.email,
        metadata: {
          userId: user.id,
        },
      })
      customerId = customer.id
      await updateUser(userId, { stripeCustomerId: customerId })
    }
    
    // Create checkout session
    const session = await stripe.checkout.sessions.create({
      customer: customerId,
      mode: 'subscription',
      payment_method_types: ['card'],
      line_items: [
        {
          price: priceId,
          quantity: 1,
        },
      ],
      success_url: successUrl,
      cancel_url: cancelUrl,
      metadata: {
        userId: user.id,
      },
    })
    
    // Create pending order
    await createOrder({
      userId: user.id,
      stripeSessionId: session.id,
      status: 'pending',
      amount: 0, // Will be updated from webhook
      metadata: { priceId },
    })
    
    return {
      sessionId: session.id,
      url: session.url || '',
    }
  } catch (error) {
    console.error('Stripe checkout error:', error)
    return { error: 'Failed to create checkout session' }
  }
}

/**
 * Verify Stripe webhook signature
 */
export function verifyWebhookSignature(
  payload: string | Buffer,
  signature: string,
  secret: string
): Stripe.Event | null {
  try {
    return stripe.webhooks.constructEvent(payload, signature, secret)
  } catch (error) {
    console.error('Webhook signature verification failed:', error)
    return null
  }
}

/**
 * Handle Stripe webhook events
 */
export async function handleStripeWebhook(
  event: Stripe.Event
): Promise<{ success: boolean; message: string }> {
  switch (event.type) {
    case 'checkout.session.completed': {
      const session = event.data.object as Stripe.Checkout.Session
      return handleCheckoutCompleted(session)
    }
    
    case 'customer.subscription.created':
    case 'customer.subscription.updated': {
      const subscription = event.data.object as Stripe.Subscription
      return handleSubscriptionChange(subscription)
    }
    
    case 'customer.subscription.deleted': {
      const subscription = event.data.object as Stripe.Subscription
      return handleSubscriptionCanceled(subscription)
    }
    
    case 'invoice.payment_failed': {
      const invoice = event.data.object as Stripe.Invoice
      return handlePaymentFailed(invoice)
    }
    
    default:
      return { success: true, message: `Unhandled event type: ${event.type}` }
  }
}

export async function handleCheckoutCompleted(
  session: Stripe.Checkout.Session
): Promise<{ success: boolean; message: string }> {
  const userId = session.metadata?.userId
  if (!userId) {
    return { success: false, message: 'No userId in session metadata' }
  }
  
  // Update order status
  const order = await getOrderByStripeSessionId(session.id)
  if (order) {
    await completeOrder(order.id, session.payment_intent as string)
  }
  
  return { success: true, message: 'Checkout completed' }
}

export async function handleSubscriptionChange(
  subscription: Stripe.Subscription
): Promise<{ success: boolean; message: string }> {
  const customerId = subscription.customer as string
  
  // Find user by Stripe customer ID
  const { getUserByStripeCustomerId } = await import('@/lib/db/queries/users')
  const user = await getUserByStripeCustomerId(customerId)
  
  if (!user) {
    return { success: false, message: 'User not found for customer' }
  }
  
  // Map Stripe status to our status
  const statusMap: Record<string, typeof user.subscriptionStatus> = {
    active: 'active',
    canceled: 'canceled',
    past_due: 'past_due',
    trialing: 'trialing',
    unpaid: 'unpaid',
  }
  
  await updateUser(user.id, {
    subscriptionStatus: statusMap[subscription.status] || 'active',
    subscriptionId: subscription.id,
    subscriptionPriceId: subscription.items.data[0]?.price.id,
    subscriptionCurrentPeriodEnd: new Date(subscription.current_period_end * 1000),
  })
  
  return { success: true, message: 'Subscription updated' }
}

async function handleSubscriptionCanceled(
  subscription: Stripe.Subscription
): Promise<{ success: boolean; message: string }> {
  const customerId = subscription.customer as string
  
  const { getUserByStripeCustomerId } = await import('@/lib/db/queries/users')
  const user = await getUserByStripeCustomerId(customerId)
  
  if (!user) {
    return { success: false, message: 'User not found for customer' }
  }
  
  await updateUser(user.id, {
    subscriptionStatus: 'canceled',
    subscriptionCurrentPeriodEnd: new Date(subscription.current_period_end * 1000),
  })
  
  return { success: true, message: 'Subscription canceled' }
}

async function handlePaymentFailed(
  invoice: Stripe.Invoice
): Promise<{ success: boolean; message: string }> {
  const customerId = invoice.customer as string
  
  const { getUserByStripeCustomerId } = await import('@/lib/db/queries/users')
  const user = await getUserByStripeCustomerId(customerId)
  
  if (!user) {
    return { success: false, message: 'User not found for customer' }
  }
  
  await updateUser(user.id, {
    subscriptionStatus: 'past_due',
  })
  
  return { success: true, message: 'Payment failed handled' }
}

/**
 * Create a customer portal session for managing subscription
 */
export async function createPortalSession(
  customerId: string,
  returnUrl: string
): Promise<{ url: string } | { error: string }> {
  try {
    const session = await stripe.billingPortal.sessions.create({
      customer: customerId,
      return_url: returnUrl,
    })
    
    return { url: session.url }
  } catch (error) {
    console.error('Portal session error:', error)
    return { error: 'Failed to create portal session' }
  }
}
