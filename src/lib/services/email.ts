import { Resend } from 'resend'

const resend = new Resend(process.env.RESEND_API_KEY)
const fromEmail = process.env.EMAIL_FROM || 'noreply@repquest.app'

interface EmailResult {
  success: boolean
  messageId?: string
  error?: string
}

/**
 * Send a welcome email to a new user
 */
export async function sendWelcomeEmail(
  to: string,
  name?: string
): Promise<EmailResult> {
  try {
    const { data, error } = await resend.emails.send({
      from: fromEmail,
      to,
      subject: 'Welcome to RepQuest! 🏋️',
      html: `
        <h1>Welcome to RepQuest${name ? `, ${name}` : ''}!</h1>
        <p>You're on your way to making consistent progress in the gym.</p>
        <p>Here's how to get started:</p>
        <ol>
          <li>Log your first workout</li>
          <li>See your progression recommendations</li>
          <li>Build your streak!</li>
        </ol>
        <p>Let's get stronger together! 💪</p>
        <p>— The RepQuest Team</p>
      `,
    })

    if (error) {
      return { success: false, error: error.message }
    }

    return { success: true, messageId: data?.id }
  } catch (error) {
    console.error('Email send error:', error)
    return { success: false, error: 'Failed to send email' }
  }
}

/**
 * Send a workout summary email
 */
export async function sendWorkoutSummaryEmail(
  to: string,
  workoutData: {
    name?: string
    exerciseCount: number
    setCount: number
    xpEarned: number
    streak: number
    progressions: Array<{
      exerciseName: string
      recommendation: string
    }>
  }
): Promise<EmailResult> {
  try {
    const progressionHtml = workoutData.progressions
      .map(p => `<li><strong>${p.exerciseName}</strong>: ${p.recommendation}</li>`)
      .join('')

    const { data, error } = await resend.emails.send({
      from: fromEmail,
      to,
      subject: `Workout Complete! +${workoutData.xpEarned} XP 🎉`,
      html: `
        <h1>Great workout${workoutData.name ? `, ${workoutData.name}` : ''}!</h1>
        
        <h2>Session Summary</h2>
        <ul>
          <li>Exercises: ${workoutData.exerciseCount}</li>
          <li>Sets: ${workoutData.setCount}</li>
          <li>XP Earned: ${workoutData.xpEarned}</li>
          <li>Current Streak: ${workoutData.streak} days 🔥</li>
        </ul>
        
        <h2>What's Next</h2>
        <ul>
          ${progressionHtml}
        </ul>
        
        <p>Keep up the great work! See you next session.</p>
        <p>— The RepQuest Team</p>
      `,
    })

    if (error) {
      return { success: false, error: error.message }
    }

    return { success: true, messageId: data?.id }
  } catch (error) {
    console.error('Email send error:', error)
    return { success: false, error: 'Failed to send email' }
  }
}

/**
 * Send a streak reminder email
 */
export async function sendStreakReminderEmail(
  to: string,
  streakDays: number,
  daysRemaining: number
): Promise<EmailResult> {
  try {
    const { data, error } = await resend.emails.send({
      from: fromEmail,
      to,
      subject: `Don't break your ${streakDays}-day streak! 🔥`,
      html: `
        <h1>Your ${streakDays}-day streak is at risk!</h1>
        <p>You have <strong>${daysRemaining} day${daysRemaining === 1 ? '' : 's'}</strong> to log a workout and keep your streak alive.</p>
        <p><a href="${process.env.NEXT_PUBLIC_APP_URL}/app">Log a workout now →</a></p>
        <p>Even a quick session counts!</p>
        <p>— The RepQuest Team</p>
      `,
    })

    if (error) {
      return { success: false, error: error.message }
    }

    return { success: true, messageId: data?.id }
  } catch (error) {
    console.error('Email send error:', error)
    return { success: false, error: 'Failed to send email' }
  }
}

/**
 * Send a subscription confirmation email
 */
export async function sendSubscriptionEmail(
  to: string,
  planName: string
): Promise<EmailResult> {
  try {
    const { data, error } = await resend.emails.send({
      from: fromEmail,
      to,
      subject: 'Welcome to RepQuest Pro! 🌟',
      html: `
        <h1>You're now a RepQuest Pro member!</h1>
        <p>Thank you for upgrading to <strong>${planName}</strong>.</p>
        <h2>What's unlocked:</h2>
        <ul>
          <li>Unlimited workouts</li>
          <li>Advanced progression tracking</li>
          <li>Detailed analytics</li>
          <li>Priority support</li>
        </ul>
        <p><a href="${process.env.NEXT_PUBLIC_APP_URL}/app">Start your next workout →</a></p>
        <p>— The RepQuest Team</p>
      `,
    })

    if (error) {
      return { success: false, error: error.message }
    }

    return { success: true, messageId: data?.id }
  } catch (error) {
    console.error('Email send error:', error)
    return { success: false, error: 'Failed to send email' }
  }
}
