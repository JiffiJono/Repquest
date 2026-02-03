# Security Documentation

## Overview

RepQuest implements security best practices across authentication, data handling, and API design. This document outlines our security measures and guidelines.

## Authentication

### Supabase Auth

- **Method**: Email/password authentication via Supabase
- **Session Management**: Secure HTTP-only cookies
- **Token Refresh**: Automatic via Supabase SSR client
- **Password Requirements**: Minimum 6 characters (Supabase default)

### Session Security

```typescript
// Sessions are managed via Supabase SSR
// Cookies are HTTP-only and secure in production
const supabase = createServerClient(url, key, {
  cookies: {
    // Secure cookie handling
  },
})
```

### Route Protection

All `/app/*` and `/admin/*` routes are protected via middleware:

```typescript
// middleware.ts
if (request.nextUrl.pathname.startsWith("/app")) {
  if (!user) {
    return NextResponse.redirect("/sign-in")
  }
}
```

## Data Protection

### Database Security

- **Row Level Security (RLS)**: Enabled on all Supabase tables
- **Service Role**: Only used server-side, never exposed to client
- **Connection**: TLS encrypted

### Sensitive Data Handling

| Data Type | Storage | Protection |
|-----------|---------|------------|
| Passwords | Supabase Auth | bcrypt hashed |
| Stripe Customer IDs | Database | Access controlled |
| API Keys | Environment only | Never in code |
| User Email | Database | RLS protected |

### Environment Variables

```bash
# NEVER commit these to version control
SUPABASE_SERVICE_ROLE_KEY=...  # Server-only
STRIPE_SECRET_KEY=...           # Server-only
STRIPE_WEBHOOK_SECRET=...       # Server-only
```

## API Security

### Authentication

All API routes verify authentication:

```typescript
const { data: { user } } = await supabase.auth.getUser()
if (!user) {
  return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
}
```

### Authorization

Resource access is verified:

```typescript
// Verify workout belongs to user
const workout = await db.query.workouts.findFirst({
  where: and(
    eq(workouts.id, workoutId),
    eq(workouts.userId, user.id)  // Ownership check
  ),
})
```

### Rate Limiting

In-memory rate limiting on sensitive endpoints:

```typescript
// 60 requests per minute per IP
if (!checkRateLimit(`sets:${ip}`, 60, 60000)) {
  return NextResponse.json({ error: "Too many requests" }, { status: 429 })
}
```

**Note**: Current rate limiting is in-memory. For production at scale, consider Redis-based rate limiting.

### Input Validation

All inputs validated with Zod:

```typescript
const parsed = setSchema.safeParse(body)
if (!parsed.success) {
  return NextResponse.json(
    { error: "Invalid input", details: parsed.error.flatten() },
    { status: 400 }
  )
}
```

## Payment Security

### Stripe Integration

- **Checkout**: Hosted by Stripe (PCI compliant)
- **Webhooks**: Signature verification required
- **Customer Portal**: Hosted by Stripe

```typescript
// Webhook signature verification
const event = stripe.webhooks.constructEvent(body, signature, webhookSecret)
```

### Sensitive Payment Data

- No card numbers stored in our database
- Customer IDs and subscription IDs only
- All payment UI is Stripe-hosted

## Third-Party Services

| Service | Data Shared | Security Measure |
|---------|-------------|------------------|
| Supabase | User data, workouts | RLS, TLS, SOC2 |
| Stripe | Email, payment | PCI DSS compliant |
| Resend | Email addresses | TLS, GDPR compliant |
| Inngest | Job payloads | Signed requests |
| Sentry | Error data | Data scrubbing |

## Vulnerability Management

### Dependencies

```bash
# Check for vulnerabilities
npm audit

# Update dependencies
npm update
```

### Security Headers

Recommended Vercel configuration:

```json
{
  "headers": [
    {
      "source": "/(.*)",
      "headers": [
        { "key": "X-Frame-Options", "value": "DENY" },
        { "key": "X-Content-Type-Options", "value": "nosniff" },
        { "key": "Referrer-Policy", "value": "strict-origin-when-cross-origin" }
      ]
    }
  ]
}
```

## Incident Response

### Severity Levels

| Level | Description | Response Time |
|-------|-------------|---------------|
| Critical | Data breach, auth bypass | Immediate |
| High | Payment issues, data exposure | < 4 hours |
| Medium | Feature bypass, minor leaks | < 24 hours |
| Low | Security improvements | Next sprint |

### Response Process

1. **Identify**: Detect via monitoring/reports
2. **Contain**: Limit exposure immediately
3. **Assess**: Determine scope and impact
4. **Remediate**: Fix vulnerability
5. **Notify**: Inform affected users if required
6. **Review**: Post-incident analysis

## Compliance Considerations

### GDPR

- User data export: Available via API
- Data deletion: Cascade delete on account removal
- Consent: Required for marketing emails

### Data Retention

| Data Type | Retention | Justification |
|-----------|-----------|---------------|
| Workouts | Indefinite | User value |
| Auth logs | 90 days | Security |
| Job logs | 30 days | Debugging |

## Security Checklist

### Development

- [ ] No secrets in code
- [ ] Input validation on all endpoints
- [ ] SQL injection prevention (Drizzle ORM)
- [ ] XSS prevention (React escaping)
- [ ] CSRF protection (same-site cookies)

### Deployment

- [ ] Environment variables set securely
- [ ] HTTPS enforced
- [ ] Security headers configured
- [ ] Rate limiting active
- [ ] Monitoring enabled

### Ongoing

- [ ] Regular dependency updates
- [ ] Security audit reviews
- [ ] Access log monitoring
- [ ] Credential rotation schedule

## Reporting Vulnerabilities

If you discover a security vulnerability, please report it to:

- Email: security@repquest.app
- Do NOT create public GitHub issues for security vulnerabilities

We appreciate responsible disclosure and will acknowledge your contribution.
