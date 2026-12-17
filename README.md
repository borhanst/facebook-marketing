# SocialSell

Facebook-seller dashboard: products, posts, comments, orders, revenue and AI assistance.

## Stack

- Next.js 16 (App Router) + React 19 + Tailwind
- Prisma + PostgreSQL
- NextAuth (credentials + Facebook)
- AI SDK (Groq)

## Getting started

1. **Install dependencies**

   ```bash
   npm install
   ```

2. **Start Postgres**

   ```bash
   docker compose up -d
   ```

3. **Configure env**

   ```bash
   cp .env.example .env
   # fill NEXTAUTH_SECRET and TOKEN_ENCRYPTION_KEY:
   #   openssl rand -hex 32
   ```

4. **Migrate and seed**

   ```bash
   npx prisma migrate deploy
   npm run db:seed
   ```

   The seed creates a demo account:
   - email: `demo@socialsell.com`
   - password: `demo12345` (override with `SEED_DEMO_PASSWORD`)

5. **Run**

   ```bash
   npm run dev
   ```

## Tenancy & security

All API routes require a session and scope every query to the logged-in user.
`scripts/test-tenancy.sh` verifies that one tenant cannot read, update or delete
another tenant's data (run it against a running dev server).

## Project plan

See [PLAN.md](./PLAN.md) for the roadmap from demo to sellable SaaS.
