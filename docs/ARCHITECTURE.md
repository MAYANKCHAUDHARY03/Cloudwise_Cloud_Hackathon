# System Architecture — CloudWise

**Problem Statement:** Problem 2 — CloudWise (Service-Model & Cost Advisor)  
**Syllabus Scope:** Units 1, 2, and 3 (*Fundamental Cloud Computing — 25VA302*)

---

## 1. High-Level Architecture Diagram

```mermaid
flowchart TD
    U["User / Evaluator Browser"] -->|"HTTPS Request"| VCDN["Vercel Edge Network & CDN (Public UI + Static Assets)"]
    VCDN -->|"Page Navigation"| FE["Presentation Layer: Next.js App Router + React + Tailwind + Recharts"]
    FE -->|"REST JSON Calls"| API["Application / API Layer: Next.js Route Handlers + Zod Validation"]
    U -->|"Direct API / Evaluator Check (GET /health, POST /api/estimate)"| API

    subgraph BLL ["Business Logic Layer (Pure TypeScript, Stateless)"]
        CFG["Central Config: cloudwise.config.ts (Parameters & ABES Rate Card)"]
        REC["A. Recommendation Engine (Service & Deployment Models)"]
        COST["B. Cost Calculation Engine (30-Day Costs, Mixed Plan, Break-Even)"]
        ELAS["C. Elasticity Simulation Engine (24h, 70% Target, 1h Delay, SLA Breaches)"]
        SCEN["D. Scenario Management Engine (Save, Fetch, Side-by-Side Compare)"]
    end

    API -->|"Validates & Delegates"| BLL
    CFG --> REC
    CFG --> COST
    CFG --> ELAS

    SCEN -->|"HTTPS / PostgREST (Server-Only Env Keys)"| DB[("Supabase PostgreSQL: scenarios table")]
    API -->|"JSON Response"| U
    API -->|"JSON Response"| FE
```

---

## 2. Five Architectural Layers & Cloud Mapping

1. **Presentation Layer (Next.js App Router + React + Tailwind CSS + Recharts):**
   - Renders `/` (Workload Form, Presets, Recommendation, Cost Comparison, Elasticity Simulator, Bonus Break-Even & Mixed Plan), `/how-we-decide` (transparent decision rules), `/scenario/[id]` (persisted shareable scenario view), and `/compare` (side-by-side comparison of two saved scenarios).
   - **Zero duplicated business math:** All cost, recommendation, and elasticity numbers come from the shared TypeScript engines / `POST /api/estimate` and `GET /api/config`.
2. **Application / API Layer (Next.js Route Handlers + Zod):**
   - Stateless serverless HTTP endpoints: `GET /health`, `GET /api/config`, `POST /api/estimate`, `GET /api/scenarios`, `POST /api/scenarios`, `GET /api/scenarios/[id]`, and `GET /api/scenarios/compare`.
   - Enforces strict Zod schema validation and returns clean structured HTTP `400`, `404`, and `500` JSON errors.
3. **Business Logic Layer (Pure TypeScript Modules + Single Config File):**
   - Completely decoupled from React UI and HTTP transport.
   - Reads every threshold, capacity, and price from **one file** (`src/config/cloudwise.config.ts`).
4. **Data Persistence Layer (Supabase PostgreSQL):**
   - Stores saved scenarios (`id`, `name`, `inputs`, `recommendation`, `cost_breakdown`, `simulation`, `created_at`) in a single `scenarios` table.
   - Accessed **only from server-side Route Handlers / Server Components** using server-only environment variables (`SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`).
5. **Cloud Hosting Infrastructure (Vercel Hobby + Supabase Cloud + GitHub):**
   - **Vercel (PaaS):** Serves static/edge pages via CDN and runs API routes as stateless serverless functions. Automatically injects `VERCEL_GIT_COMMIT_SHA` for `/health`.
   - **Supabase (DBaaS / PaaS):** Managed PostgreSQL database with built-in HTTPS PostgREST API and connection pooling.

---

## 3. Core Module Design & Inter-Module Communication

### Shared Input Contract (`WorkloadInput`)
- `name?: string`
- `users: number` (integer ≥ 1)
- `hourlyTraffic: number[]` (exact length `24`, each ≥ 0 req/s)
- `storageGb: number` (≥ 0)
- `dataOutGb: number` (≥ 0)
- `needsOsControl: boolean`
- `dataOnCampus: boolean`
- `sharedCommunity?: boolean` *(optional toggle to support Community Cloud from Unit 1)*
- `elasticModel?: "iaas_small" | "iaas_medium" | "iaas_large" | "paas"` *(selects which option to chart in the 24h simulator; defaults to best-fit or user selection)*

### Module A — Recommendation Engine (`src/lib/engines/recommendation.ts`)
- **Input:** `WorkloadInput` + `cloudwise.config.ts`
- **Responsibility:**
  - Evaluates **Service Model** (`IaaS`, `PaaS`, or `SaaS`) using deterministic rules (OS-level control → IaaS; custom elastic web/API without OS control → PaaS; standard multi-user software with no OS control and cost-effective SaaS fit → SaaS).
  - Evaluates **Deployment Model** (`Public`, `Private`, `Hybrid`, or `Community`) using `dataOnCampus`, traffic burstiness (peak-to-average ratio), and `sharedCommunity`.
  - Produces an ordered list of human-readable `reasons[]` referencing the exact input values, matching `/how-we-decide` 1-to-1.

### Module B — Cost Calculation Engine (`src/lib/engines/cost.ts`)
- **Input:** `WorkloadInput`, `ElasticityResult` (for elastic hourly instance sums), and `cloudwise.config.ts`
- **Responsibility:**
  - Computes 30-day (`720` hours) monthly costs for:
    1. **On-Demand IaaS** (Small `₹4/hr`, Medium `₹8/hr`, Large `₹16/hr`, plus auto-selected cheapest/recommended IaaS tier)
    2. **Reserved IaaS** (`40% off` × `720 hours` × `peakInstances`)
    3. **PaaS** (`₹6/hr` × elastic instance hours)
    4. **SaaS** (`₹150 × users`)
    5. **On-Premise** (`₹2,40,000 / 36` amortized CapEx + `₹3,000/month` upkeep per server needed for peak)
  - Breaks every model into separate `computeCost`, `storageCost` (`₹2/GB-mo`), `transferCost` (`₹5/GB`), and `totalCost`.
  - **(Bonus B1) Break-Even Analysis:** Computes cumulative cost for months `1..36` comparing On-Premise (`₹2,40,000` Day-0 CapEx + monthly upkeep + storage/egress) against Cloud monthly OpEx to pinpoint the exact break-even month (if any within 36 months).
  - **(Bonus B2) Mixed Plan Optimizer:** Loops `r = 0 .. peakInstances` Reserved IaaS instances + On-Demand overflow for hours where `needed[h] > r`, returning the cheapest mix `r*` and savings.

### Module C — Elasticity Simulation Engine (`src/lib/engines/elasticity.ts`)
- **Input:** `hourlyTraffic[24]`, target instance config (`capacity`, `hourlyRate`), and `cloudwise.config.ts` (`targetUtilisation = 0.70`, `minInstances = 1`, `scaleUpDelayHours = 1`)
- **Responsibility:**
  - Deterministic hour-by-hour (`0..23`) state machine:
    1. Computes `needed[h] = max(1, ceil(traffic[h] / (capacity * 0.70)))`.
    2. Tracks `active[h]` respecting `1-hour` scale-up delay (scale-up triggered at hour `h` comes online at hour `h+1`; scale-down is immediate down to `minInstances = 1`).
    3. Computes `fixedPeakInstances = max(needed[0..23])`.
    4. Flags every hour where `active[h] < needed[h]` as an **SLA Breach Hour** (exceeding 70% target utilisation due to delay) and flags if `traffic[h] > active[h] * capacity` (severe >100% overload).
    5. Returns hourly series, `wastePercent`, `monthlySavings`, `breachHours[]`, and `dailyInstanceHours`.

### Module D — Scenario Management Engine (`src/lib/engines/scenarios.ts`)
- **Input:** Validated scenario payload or UUID
- **Responsibility:**
  - Server-only persistence layer using the Supabase client (`src/lib/supabase/server.ts`).
  - `saveScenario(name, input)`: runs Modules A, B, C server-side so stored outputs are always authoritative and consistent with `cloudwise.config.ts`, then inserts into `scenarios` and returns the created record (`id` → `/scenario/{id}`).
  - `listScenarios()`, `getScenarioById(id)`, and `compareScenarios(idA, idB)` (computes side-by-side cost/metric deltas).

---

## 4. Scalability & Cloud Concepts (800-User Hackathon Analysis)

To demonstrate Units 1–3 concepts honestly without fabricating load-test claims:
- **Stateless Compute (Unit 1 & 2):** API route handlers store zero session or scenario state in Node.js memory or local filesystem. Every Vercel serverless function invocation is independent, allowing horizontal scale-out across multiple function instances.
- **CDN & Broad Network Access (Unit 1 & 3):** Static pages, Tailwind CSS, and client bundles are cached at Vercel Edge nodes, so 800 students loading the UI do not hit the database for static assets.
- **Connection Pooling via HTTPS/PostgREST (Unit 3):** Using `@supabase/supabase-js` avoids opening 800 raw PostgreSQL TCP sockets from ephemeral serverless workers; requests flow over HTTPS to Supabase's managed pooler (Supavisor).
- **What Fails First Under 800 Simultaneous Users (Realistic Bottleneck Analysis):**
  1. **Simultaneous DB Writes / Cold Starts:** If 800 users call `POST /api/scenarios` or `POST /api/estimate` at the exact same second, Vercel Hobby concurrent function execution limits / cold starts and Supabase Free tier API throughput / connection queue would become the first bottleneck (increasing latency or returning `429`/`503`).
  2. **Pure Calculation Offloading:** `POST /api/estimate` touches **zero** database rows—it runs purely in-memory in O(24) time—so estimation scales horizontally far better than DB-backed `/api/scenarios` writes.
  3. **Mitigation:** Client-side caching/debouncing, `GET /api/scenarios` pagination/limit (e.g., latest 50), and serverless elasticity (Unit 2 & 3).
