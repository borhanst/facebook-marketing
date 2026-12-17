# PLAN.md — From demo to sellable SaaS

> Goal: turn SocialSell (Next.js + Prisma + NextAuth dashboard) from a
> single-user demo into a product people can pay for.

---

## 1. Where the app stands today

Audit snapshot of the current codebase:

| Area | State | Evidence |
|---|---|---|
| UI / features | Good demo | Dashboard, products, posts, orders, revenue, comments, marketing AI, AI chat |
| Auth | **Broken for API** | NextAuth exists in `src/lib/auth.ts`, but **no API route checks the session** |
| Multi-tenancy | **Not real** | Every route hardcodes `admin@socialsell.com` (15 places across `orders`, `posts`, `comments`, `dashboard`, `products`, `marketing`, `pages`) |
| Facebook integration | **Mock** | No Graph API calls. Page fan counts use `Math.random()`. Posts/comments are local data |
| Billing | **Missing** | No Stripe/Paddle/bKash, no plans, no limits |
| Database | Demo-grade | SQLite in `prisma/schema.prisma` |
| Tests / CI | Missing | No test files |

**Verdict:** demo-ready, not customer-ready. Two customers would share the same
data, and anyone can call the API without logging in.

---

## 2. Definition of "sellable"

A build is sellable when all of these are true:

- [ ] A stranger can sign up, connect one Facebook Page, and get their first real order without help
- [ ] Every API request is authenticated and scoped to the logged-in user
- [ ] Data from one customer is never visible to another (tested)
- [ ] Plans are enforced server-side and billed through a payment provider
- [ ] Meta API failures (expired token, rate limit) show a useful message, not a crash
- [ ] Deploys to Postgres with migrations, backups and monitoring
- [ ] There is a pricing page, terms/privacy policy and a support channel

---

## 3. Phases

### Phase 0 — Foundations (blocking, do first) ✅ IN PROGRESS
**Goal:** a deployable, multi-user skeleton.

1. **Move to Postgres** ✅
   - `datasource` switched to `postgresql`; migration history in `prisma/migrations/`
   - Local Postgres via `docker-compose.yml` (port 5433)
2. **Environment hygiene** ✅
   - `.env.example` added
   - Default secret fallback removed from `src/lib/auth.ts`
3. **Auth middleware** ✅
   - `getCurrentUser()` in `src/lib/session.ts`
   - `src/proxy.ts` rejects unauthenticated API calls (Next 16 renamed middleware to proxy)


**Done when:** `next build` + `prisma migrate deploy` works against Postgres, and unauthenticated API calls return 401.

---

### Phase 1 — Multi-tenancy & security (blocking) ✅ IN PROGRESS
**Goal:** every row belongs to a user, every request is scoped.

1. Replace **all 15** `db.user.findFirst({ where: { email: 'admin@socialsell.com' } })` lookups with the session user ✅
2. Add `userId` to every query's `where` (reads **and** writes, including update/delete by `id`) ✅
3. Stop auto-creating the admin user on demand ✅
4. Validate input on every route (zod schemas; reject unknown fields) ✅
5. Encrypt stored Facebook `accessToken` (`FbPage.accessToken`) at rest ✅ (`src/lib/crypto.ts`)
6. Seed script with a real demo account instead of the hardcoded admin ✅ (`prisma/seed.mjs`)

**Done when:** an integration test proves user A cannot read/update/delete user B's products, orders, pages or posts. ✅ `scripts/test-tenancy.sh`

---

### Phase 2 — Real Facebook integration (product core)
**Goal:** the promise in the UI is actually true.

1. **Meta app setup**
   - Create a Meta app, request pages permissions (`pages_manage_posts`, `pages_read_engagement`, `pages_messaging` as needed)
   - Complete App Review + business verification early; it takes time
2. **Connect pages for real**
   - `src/app/api/pages/route.ts`: fetch pages via Graph API using the OAuth token, store real `pageId`, name, category, fan count
   - Handle token expiry and re-connect flow
3. **Publish posts**
   - `src/app/api/posts/route.ts`: publish via `/{page-id}/feed`; store the real `fbPostId` and status
4. **Fetch comments**
   - `src/app/api/comments/route.ts`: pull comments from Graph API (or webhook), keep the AI auto-reply
5. **Webhooks**
   - Endpoint for `feed` (comments) and `messages` events
   - Verify `X-Hub-Signature`, handle the GET challenge, make it idempotent
6. **Orders**
   - Either import from Messenger webhook (parse delivery details) or keep manual entry but make it real per-user data
7. Error surfaces: rate limit, revoked permission, invalid token → toast + settings fix link

**Done when:** a test Page can connect, publish a post, receive a comment, and get an AI reply stored in the DB.

**Risk:** Meta policy is the make-or-break of this category. Build compliant, keep a fallback channel (WhatsApp), and never scrape or automate logins.

---

### Phase 3 — Billing & plans (sellable gate)
**Goal:** take money and enforce limits.

1. Choose payments:
   - Global: Stripe or Paddle (Paddle handles tax)
   - Bangladesh: bKash / SSLCommerz (add later if needed)
2. Prisma models: `Subscription` (plan, status, provider ids, period) and `Usage` counters.
3. Plans (draft):
   - Trial (14 days) → Starter (1 page, limited AI credits) → Growth (more pages, AI) → Agency (multi-client)
4. Enforce limits **server-side** in routes, not just the UI.
5. Webhook handler for subscription events (created, renewed, canceled).
6. Billing screens: pricing page, upgrade/cancel, invoices, usage meter.

**Done when:** a test card can subscribe, limits change immediately, and a canceled plan is downgraded at period end.

---

### Phase 4 — Onboarding & product polish
1. Onboarding wizard: sign up → connect page → import products → first order (target < 10 min).
2. Empty states that guide the next action.
3. Settings: profile, page management, AI preferences, billing.
4. Replace the two AI backends (`ZAI` in posts/comments/marketing, Groq in `ai/chat`) with one provider + a single API-key config.
5. Mobile pass on the main flows (sellers live on phones).

---

### Phase 5 — Reliability & operations
1. Tests: unit for money/order logic, integration for auth scoping, one e2e happy path (Playwright).
2. Error tracking (Sentry), structured logs, uptime check.
3. Backups + restore drill for Postgres.
4. CI: typecheck, lint, tests, migration check on every PR.
5. Rate limiting on public endpoints; cap AI spend per user.

---

### Phase 6 — Launch prep
1. Landing page with pricing, screenshots and a clear one-line value prop.
2. Terms, privacy policy, refund policy, data-deletion flow.
3. Support: docs + email/chat; the AI assistant can be tier-1.
4. Pricing page live; trial email sequence.
5. Launch in Facebook seller groups, not LinkedIn. Partner with agencies.
6. Metrics dashboard: activation, WAU, churn, MRR, AI cost per customer.

---

## 4. Milestones

| Milestone | Definition | Phases required |
|---|---|---|
| M1 Demo | Current state | 0 |
| M2 Design partner | One real seller uses it daily, real FB data | 0–2 |
| M3 Paid beta | 5–10 paying customers, billing works | 0–4 |
| M4 Self-serve SaaS | Signup without help, launch-ready | 0–6 |

---

## 5. Top risks

1. **Meta platform policy** (highest): App Review delays, permission revocations. Mitigation: compliant APIs only, early review, fallback channels.
2. **AI cost**: per-message inference can erase margin. Mitigation: usage caps per plan, cheaper models for routine replies.
3. **Data leakage**: the current hardcoded-admin pattern is one mistake from a breach. Mitigation: Phase 1 first, tested.
4. **Churn**: sellers leave if orders are missed. Mitigation: reliability of webhooks + notifications.

---

## 6. Immediate next steps (this week)

1. Phase 0: Postgres + `.env.example` + `getCurrentUser()` helper
2. Phase 1: fix all 15 hardcoded admin lookups
3. Add the scoping integration test
4. Start the Meta app / App Review paperwork in parallel (it's the long pole)
