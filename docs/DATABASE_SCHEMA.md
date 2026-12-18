# Database Schema — CloudWise

**Database Engine:** Supabase PostgreSQL (Free Tier — 500 MB limit, no payment card)  
**Access Pattern:** Server-side only via `@supabase/supabase-js` using `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY`

---

## 1. Authentication Design Decision

- **Does CloudWise require user authentication?** **No.**
  - [Cloud Hackathon 2026 — Problem 2 CloudWise.pdf](file:///c:/Users/mayan/OneDrive/Desktop/Cloud%20Hackathon/Cloud%20Hackathon%202026%20%E2%80%94%20Problem%202%20CloudWise.pdf) requires:
    - Open workload estimator & `POST /api/estimate`
    - Saved scenarios in a cloud database with shareable `/scenario/{id}` URLs
    - Side-by-side comparison of any two saved scenarios
  - Unlike Problem 1 (NimbusLab) and Problem 3 (CampusDrive), Problem 2 does **not** require multi-tenant login or role-based isolation.
  - Keeping CloudWise login-free eliminates unnecessary `users`/`sessions` tables and allows evaluators to open `/`, `/scenario/{id}`, `/compare`, and `POST /api/estimate` immediately without auth friction. (For the submission form's *"Test login for evaluators"* short-text field, we will state: `"No login required — public access"`.)

---

## 2. Minimum Schema: `scenarios` Table

One single table stores all saved scenarios with both raw inputs and authoritative server-computed snapshots (so shareable `/scenario/{id}` links remain reproducible even if presets change later).

| Column | PostgreSQL Type | Constraints | Description |
|---|---|---|---|
| `id` | `uuid` | `PRIMARY KEY DEFAULT gen_random_uuid()` | Unique scenario identifier used in `/scenario/{id}` |
| `name` | `text` | `NOT NULL` (trimmed, 1–120 chars) | User-supplied or auto-generated scenario label (e.g., `"College ERP - Peak"`) |
| `inputs` | `jsonb` | `NOT NULL` | Validated `WorkloadInput` JSON (`users`, `hourlyTraffic[24]`, `storageGb`, `dataOutGb`, `needsOsControl`, `dataOnCampus`, etc.) |
| `recommendation` | `jsonb` | `NOT NULL` | Output of Recommendation Engine (`serviceModel`, `deploymentModel`, `reasons[]`) |
| `cost_breakdown` | `jsonb` | `NOT NULL` | Output of Cost Calculation Engine (all 5 models separated into compute/storage/transfer/total, plus mixed plan & break-even summary) |
| `simulation` | `jsonb` | `NOT NULL` | Output of 24-hour Elasticity Simulation Engine (hourly series, waste %, savings, SLA breach hours) |
| `created_at` | `timestamptz` | `NOT NULL DEFAULT now()` | UTC creation timestamp |

### Why `JSONB` for Computed Snapshots?
1. Eliminates complex multi-table joins (`scenarios` ↔ `hourly_points` ↔ `cost_rows`)—a single `SELECT` retrieves an entire `/scenario/{id}` page in one round trip.
2. Keeps storage ultra-compact (~3–5 KB per scenario, fitting > 50,000 scenarios inside Supabase's 500 MB free tier).
3. Guarantees every saved `/scenario/{id}` loads fast for side-by-side comparison.

---

## 3. SQL Migration Script

```sql
-- CloudWise (Problem 2) - Minimum Supabase PostgreSQL Schema
CREATE EXTENSION IF NOT EXISTS pgcrypto;

CREATE TABLE IF NOT EXISTS public.scenarios (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL CHECK (char_length(trim(name)) BETWEEN 1 AND 120),
  inputs jsonb NOT NULL,
  recommendation jsonb NOT NULL,
  cost_breakdown jsonb NOT NULL,
  simulation jsonb NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_scenarios_created_at
  ON public.scenarios (created_at DESC);

-- Enable Row Level Security (defense in depth)
ALTER TABLE public.scenarios ENABLE ROW LEVEL SECURITY;

-- Public read policy if anon key were ever used; writes go through server-only service role
DROP POLICY IF EXISTS "Allow public read scenarios" ON public.scenarios;
CREATE POLICY "Allow public read scenarios"
  ON public.scenarios
  FOR SELECT
  USING (true);
```

---

## 4. Credential & Security Rules

1. **Server-Only Keys:** `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` are stored **only** in `.env.local` (local dev, gitignored) and Vercel Environment Variables (production).
2. **Never Expose Service Key:** No `NEXT_PUBLIC_SUPABASE_SERVICE_ROLE_KEY` variable may ever exist. Browser components call Next.js API routes (`/api/scenarios`), never Supabase directly with privileged keys.
3. **Environment Template:** `.env.example` lists variable names only (no secrets).
4. **Server-Side Authority:** When `POST /api/scenarios` is called, the server validates `inputs` with Zod and **recomputes** `recommendation`, `cost_breakdown`, and `simulation` on the backend before inserting—never trusting client-submitted totals.
