// Slack webhook integration for alerts
// Only sends alerts for critical errors

const SLACK_WEBHOOK_URL = process.env.SLACK_WEBHOOK_URL

interface SlackMessage {
  text: string
  blocks?: Array<{
    type: string
    text?: { type: string; text: string }
    fields?: Array<{ type: string; text: string }>
  }>
}

/**
 * Send an alert to Slack
 */
export async function sendSlackAlert(message: SlackMessage): Promise<boolean> {
  if (!SLACK_WEBHOOK_URL) {
    console.warn('SLACK_WEBHOOK_URL not configured, skipping alert')
    return false
  }
  
  try {
    const response = await fetch(SLACK_WEBHOOK_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(message),
    })
    
    return response.ok
  } catch (error) {
    console.error('Failed to send Slack alert:', error)
    return false
  }
}

/**
 * Alert for webhook processing failure
 */
export async function alertWebhookFailure(
  webhookType: string,
  error: string,
  eventId?: string
): Promise<void> {
  await sendSlackAlert({
    text: `🚨 Webhook Processing Failed: ${webhookType}`,
    blocks: [
      {
        type: 'header',
        text: { type: 'plain_text', text: '🚨 Webhook Processing Failed' },
      },
      {
        type: 'section',
        fields: [
          { type: 'mrkdwn', text: `*Type:*\n${webhookType}` },
          { type: 'mrkdwn', text: `*Event ID:*\n${eventId || 'N/A'}` },
        ],
      },
      {
        type: 'section',
        text: { type: 'mrkdwn', text: `*Error:*\n\`\`\`${error}\`\`\`` },
      },
    ],
  })
}

/**
 * Alert for job failure after retries exhausted
 */
export async function alertJobFailure(
  jobType: string,
  jobId: string,
  error: string,
  attempts: number
): Promise<void> {
  await sendSlackAlert({
    text: `🚨 Job Failed After ${attempts} Attempts: ${jobType}`,
    blocks: [
      {
        type: 'header',
        text: { type: 'plain_text', text: '🚨 Job Failed (Retries Exhausted)' },
      },
      {
        type: 'section',
        fields: [
          { type: 'mrkdwn', text: `*Job Type:*\n${jobType}` },
          { type: 'mrkdwn', text: `*Job ID:*\n${jobId}` },
          { type: 'mrkdwn', text: `*Attempts:*\n${attempts}` },
        ],
      },
      {
        type: 'section',
        text: { type: 'mrkdwn', text: `*Error:*\n\`\`\`${error}\`\`\`` },
      },
    ],
  })
}

/**
 * Alert for email send failure
 */
export async function alertEmailFailure(
  emailType: string,
  recipient: string,
  error: string
): Promise<void> {
  // Mask email for privacy
  const maskedEmail = recipient.replace(/(.{2}).*(@.*)/, '$1***$2')
  
  await sendSlackAlert({
    text: `📧 Email Send Failed: ${emailType}`,
    blocks: [
      {
        type: 'header',
        text: { type: 'plain_text', text: '📧 Email Send Failed' },
      },
      {
        type: 'section',
        fields: [
          { type: 'mrkdwn', text: `*Email Type:*\n${emailType}` },
          { type: 'mrkdwn', text: `*Recipient:*\n${maskedEmail}` },
        ],
      },
      {
        type: 'section',
        text: { type: 'mrkdwn', text: `*Error:*\n\`\`\`${error}\`\`\`` },
      },
    ],
  })
}

/**
 * Alert for critical system error
 */
export async function alertCriticalError(
  context: string,
  error: string
): Promise<void> {
  await sendSlackAlert({
    text: `🔥 Critical Error: ${context}`,
    blocks: [
      {
        type: 'header',
        text: { type: 'plain_text', text: '🔥 Critical System Error' },
      },
      {
        type: 'section',
        text: { type: 'mrkdwn', text: `*Context:*\n${context}` },
      },
      {
        type: 'section',
        text: { type: 'mrkdwn', text: `*Error:*\n\`\`\`${error}\`\`\`` },
      },
    ],
  })
}

/**
 * Test Slack connection (for verification)
 */
export async function testSlackConnection(): Promise<boolean> {
  return sendSlackAlert({
    text: '✅ RepQuest Slack integration test successful',
  })
}
