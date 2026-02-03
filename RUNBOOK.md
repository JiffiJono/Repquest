# RepQuest Runbook

Operations guide for running RepQuest in production.

## Table of Contents

1. [Architecture Overview](#architecture-overview)
2. [Deployment](#deployment)
3. [Monitoring](#monitoring)
4. [Common Issues](#common-issues)
5. [Emergency Procedures](#emergency-procedures)

---

## Architecture Overview

```
┌─────────────────┐     ┌─────────────────┐     ┌─────────────────┐
│   Vercel Edge   │────▶│   Next.js API   │────▶│    Supabase     │
│   (CDN + SSR)   │     │    (Backend)    │     │  (Auth + DB)    │
└─────────────────┘     └─────────────────┘     └─────────────────┘
                               │
                               ▼
                        ┌─────────────────┐
                        │     Inngest     │
                        │ (Background Jobs)│
                        └─────────────────┘
                               │
              ┌────────────────┼────────────────┐
              ▼                ▼                ▼
       ┌───────────┐    ┌───────────┐    ┌───────────┐
       │   Stripe  │    │   Resend  │    │   Sentry  │
       │ (Payments)│    │  (Email)  │    │ (Errors)  │
       └───────────┘    └───────────┘    └───────────┘
```

### Key Components

| Component | Purpose | Health Check |
|-----------|---------|--------------|
| Next.js | Web app & API | `GET /` returns 200 |
| Supabase | Auth, Database, Storage | Dashboard status |
| Stripe | Payments | `GET /api/webhooks/stripe` |
| Inngest | Background jobs | Inngest dashboard |
| Resend | Transactional email | Email delivery logs |

---

## Deployment

### Pre-deployment Checklist

- [ ] All tests pass: `npm run test`
- [ ] Build succeeds: `npm run build`
- [ ] Environment variables set
- [ ] Database migrations applied
- [ ] Stripe webhook configured

### Vercel Deployment

```bash
# Deploy to preview
vercel

# Deploy to production
vercel --prod
```

### Environment Variables

Required in production:

```
NEXT_PUBLIC_SUPABASE_URL
NEXT_PUBLIC_SUPABASE_ANON_KEY
SUPABASE_SERVICE_ROLE_KEY
DATABASE_URL
STRIPE_SECRET_KEY
STRIPE_WEBHOOK_SECRET
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY
RESEND_API_KEY
INNGEST_SIGNING_KEY
INNGEST_EVENT_KEY
```

### Post-deployment Verification

```bash
npm run verify
```

---

## Monitoring

### Key Metrics

| Metric | Alert Threshold | Action |
|--------|-----------------|--------|
| API Error Rate | > 1% | Check Sentry |
| API Latency (p95) | > 2s | Check DB queries |
| Failed Jobs | > 10/hr | Check Inngest |
| Stripe Webhook Failures | Any | Check logs |

### Dashboards

- **Vercel**: Deployment logs, function metrics
- **Supabase**: Database stats, auth events
- **Inngest**: Job queue, failures, retries
- **Sentry**: Error tracking, performance
- **PostHog**: User analytics

### Log Locations

| Log Type | Location |
|----------|----------|
| Application | Vercel Functions tab |
| Database | Supabase Logs |
| Auth | Supabase Auth logs |
| Jobs | Inngest dashboard |
| Errors | Sentry Issues |

---

## Common Issues

### 1. Users Can't Sign In

**Symptoms**: 401 errors, redirect loops

**Diagnosis**:
```bash
# Check Supabase auth settings
# Verify redirect URLs are configured
# Check cookie settings
```

**Resolution**:
1. Verify `NEXT_PUBLIC_SUPABASE_URL` is correct
2. Check Supabase Auth > URL Configuration
3. Ensure redirect URLs include your domain

### 2. Payments Not Processing

**Symptoms**: Checkout fails, webhooks not received

**Diagnosis**:
```bash
# Check Stripe dashboard for webhook deliveries
# Verify webhook secret
```

**Resolution**:
1. Verify `STRIPE_WEBHOOK_SECRET` matches Stripe dashboard
2. Check webhook endpoint is accessible
3. Review Stripe webhook logs

### 3. Background Jobs Failing

**Symptoms**: XP not updating, emails not sending

**Diagnosis**:
```bash
# Check Inngest dashboard
# Review job failure messages
```

**Resolution**:
1. Check Inngest dashboard for errors
2. Verify `INNGEST_SIGNING_KEY` is set
3. Manual retry via admin panel or Inngest UI

### 4. Database Connection Issues

**Symptoms**: 500 errors, timeouts

**Diagnosis**:
```bash
# Check Supabase status
# Verify connection string
```

**Resolution**:
1. Check Supabase dashboard for outages
2. Verify `DATABASE_URL` is correct
3. Check connection pool limits

### 5. High Latency

**Symptoms**: Slow page loads, API timeouts

**Diagnosis**:
```bash
# Check Vercel function logs
# Review database query times
```

**Resolution**:
1. Add database indexes
2. Implement caching
3. Optimize queries

---

## Emergency Procedures

### Service Outage

1. **Identify scope**: Check all dashboards
2. **Communicate**: Update status page
3. **Triage**: Prioritize user-facing issues
4. **Resolve**: Apply fix or rollback
5. **Post-mortem**: Document incident

### Database Issues

```bash
# Read-only mode (if needed)
# Disable writes at app level

# Rollback migration
npm run db:rollback

# Point-in-time recovery
# Use Supabase dashboard
```

### Stripe Outage

1. Queue checkout attempts locally
2. Display maintenance message
3. Process queue when restored

### Security Incident

1. **Contain**: Revoke compromised credentials
2. **Assess**: Determine scope of breach
3. **Notify**: Inform affected users if required
4. **Remediate**: Fix vulnerability
5. **Document**: Full incident report

---

## Maintenance Windows

### Recommended Schedule

- **Database migrations**: Weekdays 2-4 AM UTC
- **Major releases**: Weekdays, avoid Mondays/Fridays
- **Security patches**: Immediate, any time

### Migration Procedure

1. Announce maintenance window
2. Enable maintenance mode (optional)
3. Create database backup
4. Apply migrations
5. Verify functionality
6. Disable maintenance mode
7. Monitor for 30 minutes

---

## Contacts

| Role | Contact | Escalation |
|------|---------|------------|
| On-call Engineer | Slack #repquest-oncall | PagerDuty |
| Database Admin | Supabase Support | support@supabase.io |
| Payment Issues | Stripe Support | dashboard.stripe.com |

---

## Appendix

### Useful Commands

```bash
# Check deployment status
vercel ls

# View recent logs
vercel logs

# Database shell
npx drizzle-kit studio

# Test webhook locally
stripe listen --forward-to localhost:3000/api/webhooks/stripe

# Run specific job manually
# Use Inngest dashboard "Replay" feature
```

### Health Check Endpoints

- `GET /` - Landing page (basic health)
- `GET /api/inngest` - Inngest health

### SLA Targets

| Service | Target Uptime | Response Time |
|---------|---------------|---------------|
| Web App | 99.9% | < 500ms |
| API | 99.9% | < 1s |
| Webhooks | 99.5% | < 5s |
| Background Jobs | 99% | < 30s |
