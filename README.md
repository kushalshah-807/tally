# Tally

Invoicing for independents. See what's outstanding, catch what's overdue, and watch cash flow - all in one place.

**Stack:** Next.js 15 (App Router), TypeScript, Supabase (Postgres + Auth), Tailwind CSS

---

## Running locally

```bash
npm install
```

Create a Supabase project at [supabase.com](https://supabase.com), then run `supabase/schema.sql` in the SQL editor to set up tables and RLS policies.

```bash
cp .env.example .env.local
```

Fill in your project URL and anon key from Supabase -> Settings -> API, then:

```bash
npm run dev
```

Sign up at `/register`. To see the app with realistic data, run `supabase/seed.sql` in the SQL editor after signing up.

---

## Project layout

```
src/
  app/
    (auth)/        login, register, auth actions
    (app)/         dashboard, invoices, clients + all server actions
  components/
    ui/            button, field, status pill
    dashboard/     metric card, cash flow chart
    invoices/      list, form, detail actions
    layout/        sidebar, mobile nav
  lib/
    supabase/      server, browser, and middleware clients
    validations/   Zod schemas (shared between form and server action)
    invoices.ts    domain logic - totals, status resolution, metrics
    types.ts       shared types
supabase/
  schema.sql       tables, enum, indexes, RLS policies
  seed.sql         demo data
  migrations/      applied after initial deploy
```

---

## A few decisions

**Money as integer cents.** Every amount is stored and computed as cents. The UI converts to dollars only at the formatting layer. Eliminates float drift when summing line items.

**Overdue is derived, not stored.** The database only knows `draft`, `sent`, `paid`. Whether a sent invoice is overdue depends on today's date, so `resolveStatus` computes it at read time. No cron job needed, the dashboard is always current.

**RLS does the authorization.** Every table has a row-level security policy scoped to `auth.uid()`. Middleware handles routing; the database handles data access. A bug in app code can't expose another user's invoices.

**One schema, both sides.** The Zod schemas in `lib/validations/schemas.ts` run client-side for instant feedback and again inside the server action. The server never trusts form input.
