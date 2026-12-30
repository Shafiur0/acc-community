# ACC Community — Digital Platform & Financial Transparency Portal

Production full-stack web application and management platform for **ACC Community**, a student-led social welfare and volunteer community in Bangladesh.

- **Production Target:** `https://acccommunity.vercel.app`
- **Currency & Timezone:** Bangladeshi Taka (`BDT / ৳`) · `Asia/Dhaka`
- **Languages:** English (`EN`) and Bangla (`বাংলা`)

---

## Core Features

1. **Public Nonprofit Website (11+ Pages)**
   - Home, About Us, Projects Directory & Detail Pages, Photo Gallery (with lightbox & dignity-first approval), YouTube Videos (privacy-enhanced embeds), Leadership Hierarchy, Privacy-Safe Member Directory & Profiles, Financial Transparency Dashboard, Become a Volunteer, Contact, AI Assistant, Privacy Policy, Terms & Conditions.
   - Zero fabricated statistics or stock-photo claims: displays live verified figures from Supabase or honest empty states.
2. **Auditable Financial Transparency System**
   - Append-only `financial_transactions` ledger protected by PostgreSQL triggers (`UPDATE`/`DELETE` forbidden).
   - Corrections require explicit `reversal` or `adjustment` entries referencing `original_transaction_id`.
   - Two-person approval workflow for high-value expenses (`HIGH_VALUE_EXPENSE_THRESHOLD_BDT`).
   - Private Supabase Storage bucket (`private-receipts`) with signed URL access strictly for authorized officers.
   - Interactive Recharts visualizations, live `pdf-lib` downloadable PDF financial reports (Monthly, Ramadan, Project, Annual), and formula-safe administrator CSV exports.
3. **Protected Admin Dashboard (`/admin`) & 7-Role RBAC**
   - 17 modules: Dashboard, Projects, Gallery, YouTube Videos, Leadership, Members, Applications (with one-click convert to member), Donations, Expenses, Financial Ledger, Reports, Events, Announcements, AI Knowledge, Website Settings, Users & Roles, and Immutable Audit Logs.
   - Enforced at both Next.js Server Action/Route Handler layer and PostgreSQL Row Level Security (RLS) + column-level `GRANT`s.
4. **ACC AI Assistant (OpenRouter RAG)**
   - Server-side `/api/ai/chat` route with structured SQL retrieval strictly over published records, prompt-injection guardrails, sliding-window rate limiting, and graceful fallback.

---

## Tech Stack

- **Frontend:** Next.js (App Router), React 19, TypeScript (strict), Tailwind CSS v4, Lucide React, Recharts, Framer Motion
- **Backend & Database:** Next.js Server Actions & Route Handlers, Supabase PostgreSQL, Supabase Auth (`@supabase/ssr`), Supabase Storage, Row Level Security (RLS)
- **PDF Generation:** `pdf-lib`
- **AI:** OpenRouter API (server-side only, configurable free/paid models)
- **Validation & Testing:** Zod, Vitest, ESLint, TypeScript

---

## Local Setup Instructions

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Environment Variables

Copy `.env.example` to `.env.local` and fill in your Supabase and OpenRouter credentials:

```bash
cp .env.example .env.local
```

Required variables:

- `NEXT_PUBLIC_SITE_URL` — e.g. `https://acccommunity.vercel.app`
- `NEXT_PUBLIC_SUPABASE_URL` — Supabase Project URL
- `NEXT_PUBLIC_SUPABASE_ANON_KEY` — Supabase publishable/anon key
- `SUPABASE_SERVICE_ROLE_KEY` — **Server-only** service role key (never prefix with `NEXT_PUBLIC_`)
- `OPENROUTER_API_KEY` — **Server-only** OpenRouter API key
- `OPENROUTER_MODEL` — e.g. `meta-llama/llama-3.3-70b-instruct:free`
- `HIGH_VALUE_EXPENSE_THRESHOLD_BDT` — default `10000`

### 3. Apply Database Migrations & Base Seed

Run the SQL migrations in order inside your Supabase SQL Editor or via Supabase CLI:

1. `supabase/migrations/20260501000001_initial_schema.sql`
2. `supabase/migrations/20260501000002_rls_and_security.sql`
3. `supabase/migrations/20260501000003_storage_buckets.sql`
4. `supabase/seed.sql` (seeds only RBAC roles, editable settings defaults, and core AI knowledge—no fake financial records)

### 4. Bootstrap First Super Admin

1. Create your first admin user in **Supabase Auth → Users**.
2. Assign the `super_admin` role in SQL Editor:

```sql
INSERT INTO public.member_roles (profile_id, role_id)
SELECT u.id, r.id
FROM auth.users u
JOIN public.roles r ON r.code = 'super_admin'
WHERE u.email = 'your-admin-email@example.com'
ON CONFLICT DO NOTHING;
```

### 5. Run Locally

```bash
npm run dev
```

Visit `http://localhost:3000` for the public website and `http://localhost:3000/admin` for the admin dashboard.

---

## Testing & Verification

```bash
npm run typecheck   # Strict TypeScript verification
npm run lint        # ESLint checks
npm run test        # Vitest unit tests (financial calculations & RBAC)
npm run build       # Production Next.js build verification
```

---

## Deployment on Vercel

1. Push the repository to GitHub.
2. Import the repository in **Vercel** (`https://vercel.com/new`).
3. Add all environment variables from `.env.example` under **Project Settings → Environment Variables**.
4. Set your production domain to `acccommunity.vercel.app`.
5. In Supabase **Authentication → URL Configuration**, add `https://acccommunity.vercel.app` as Site URL and redirect URL.
6. Deploy!

See [docs/SECURITY_AND_BACKUP.md](./docs/SECURITY_AND_BACKUP.md) for security controls and backup runbooks.
