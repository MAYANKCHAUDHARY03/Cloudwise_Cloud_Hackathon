# Phase 4 Summary — Core Feature Development (`PARTIAL`)

## 1. Phase Objectives
- Implement all seven mandatory CloudWise features (**M1** through **M7**) using the centralized `src/config/cloudwise.config.ts` and official ABES Cloud rate card.
- Build deterministic, UI-independent engines for Recommendation (**M2**), 30-day Monthly Cost Comparison (**M3**), 24-hour Elasticity Simulation with 1-hour scale-up delay (**M4**), and Supabase Scenario Management (**M5** & **M6**).
- Expose and validate `POST /api/estimate` and scenario REST endpoints (**M7**).
- Write automated tests covering calculations, state transitions, edge cases, and API validation.

## 2. Tasks Completed
1. Refined `src/types/cloudwise.ts` for mandatory Phase 4 features (leaving bonus outputs optional for Phase 6).
2. Implemented **M4 (`src/engines/elasticity/index.ts`)**: `needed[h] = max(1, ceil(traffic / (cap * 0.70)))`, state-machine queue for `scaleUpDelayHours = 1`, immediate scale-down, utilisation `%`, SLA breach hours (`active < needed`), hard overload hours (`>100%`), over-provisioning waste `%`, and monthly savings.
3. Implemented **M3 (`src/engines/cost/index.ts`)**: 30-day (`720h`) monthly cost calculation across On-Demand IaaS (Small/Medium/Large), best-fit Reserved IaaS (`40% off × 720h`), PaaS, SaaS (`₹150/user/mo`), and On-Premise (`₹2,40,000/36 + ₹3,000/mo` per server), separating Compute, Storage (`₹2/GB-mo`), and Data Transfer Out (`₹5/GB`).
4. Implemented **M2 (`src/engines/recommendation/index.ts`)**: deterministic Service Model (`IaaS`, `PaaS`, `SaaS`) and Deployment Model (`Public`, `Private`, `Hybrid`, `Community`) rules with input-specific reasons, advantages, and limitations, plus exported `RECOMMENDATION_RULES_CATALOG` shared with `/how-we-decide`.
5. Implemented **M7 (`src/engines/estimate/index.ts` & `src/app/api/estimate/route.ts`)**: Zod-validated `POST /api/estimate` orchestrating M2 + M3 + M4, alongside existing `GET /health` and `GET /api/config`.
6. Implemented **M5 & M6 (`src/engines/scenarios/index.ts`, API routes, `/scenario/[id]`, `/compare`)**: server-side Supabase PostgreSQL persistence, Zod validation of stored records, error handling (`400`/`404`/`503`/`500`), and side-by-side comparison deltas.
7. Built **M1 & Dashboard UI**: `WorkloadForm` with presets (`College ERP`, `Food Delivery`, `Startup SaaS MVP`), 24-hour curve editor + CSV quick-apply + reset, `RecommendationCard`, `CostComparisonSection` (Recharts stacked bar chart + table), `ElasticitySimulatorSection` (Recharts workload/utilisation & instance-step charts + 24-hour transition audit table), `SavedScenariosList`, `ScenarioReportView`, `ScenarioCompareView`, and full `/how-we-decide` page.
8. Added Vitest (`vitest@^3.2.4`) and wrote 17 automated unit & API tests across 4 test files; updated `docs/FEATURE_TRACEABILITY.md`, `docs/TEST_REPORT.md`, `docs/BUG_TRACKER.md`, and `PROJECT_STATUS.md`.

## 3. Files Created
- `vitest.config.ts`
- `src/engines/estimate/index.ts`
- `src/components/forms/WorkloadForm.tsx`
- `src/components/dashboard/RecommendationCard.tsx`
- `src/components/dashboard/CloudWiseWorkspace.tsx`
- `src/components/dashboard/SavedScenariosList.tsx`
- `src/components/dashboard/ScenarioReportView.tsx`
- `src/components/dashboard/ScenarioCompareView.tsx`
- `src/components/charts/CostComparisonSection.tsx`
- `src/components/charts/ElasticitySimulatorSection.tsx`
- `tests/elasticity.test.ts`
- `tests/cost.test.ts`
- `tests/recommendation.test.ts`
- `tests/api-and-scenarios.test.ts`
- `docs/FEATURE_TRACEABILITY.md`
- `docs/TEST_REPORT.md`
- `docs/BUG_TRACKER.md`
- `docs/PHASE_SUMMARIES/phase-04-summary.md`

## 4. Files Modified
- `package.json` & `package-lock.json` (added `vitest@^3.2.4` and `"test": "vitest run"`)
- `src/types/cloudwise.ts`
- `src/lib/utils/api-response.ts` (added `serviceUnavailable` 503 helper)
- `src/engines/elasticity/index.ts`
- `src/engines/cost/index.ts`
- `src/engines/recommendation/index.ts`
- `src/engines/scenarios/index.ts`
- `src/app/api/estimate/route.ts`
- `src/app/api/scenarios/route.ts`
- `src/app/api/scenarios/[id]/route.ts`
- `src/app/api/scenarios/compare/route.ts`
- `src/app/page.tsx`
- `src/app/dashboard/page.tsx`
- `src/app/how-we-decide/page.tsx`
- `src/app/scenario/[id]/page.tsx`
- `src/app/compare/page.tsx`
- `PROJECT_STATUS.md`

## 5. Tests Performed & Results
- `npm test` (`vitest run`): **17 / 17 passed** (`elasticity.test.ts`: 5, `cost.test.ts`: 3, `recommendation.test.ts`: 6, `api-and-scenarios.test.ts`: 3).
- `npm run typecheck` (`tsc --noEmit`): **PASSED** (0 errors).
- `npm run lint` (`eslint`): **PASSED** (0 errors, 0 warnings).
- `npm run build` (`next build`): **PASSED** cleanly.
- Live `next start -p 3005` HTTP verification: All routes returned `200`, `GET /health` returned `{"roll_no":"2500320100699","problem":2,"commit":"108c6b7"}`, `POST /api/estimate` validated `400` and computed `200` accurately, `GET /api/scenarios` returned clean `503` without `.env.local`, and `SUPABASE_SERVICE_ROLE_KEY` had `0` client-bundle matches.

## 6. Problems Encountered & Resolved
- `vitest@5.1.2` conflicted with `@types/node@^20` → resolved cleanly by installing `vitest@^3.2.4`.
- ESLint React 19 compiler rules flagged JSX inside `try/catch` and synchronous `setState` in `useEffect` → resolved cleanly via `useSyncExternalStore` for client mount detection, moving JSX outside `try/catch`, and async `useEffect` fetchers.

## 7. Why Phase 4 Status is `PARTIAL` (Outstanding Issues)
- **M1, M2, M3, M4, M7** are 100% implemented and live-verified.
- **M5 & M6** code and mocked-client tests are complete, **but live Supabase PostgreSQL persistence & side-by-side comparison cannot be verified end-to-end until a free-tier Supabase project is provisioned and `.env.local` is configured** (scheduled for **Phase 5: Backend, Database and Cloud Integration**).
- Automated Chrome DevTools console check remains an open non-blocking check (`DevToolsActivePort` inactive).

## 8. Next Phase Objectives (Phase 5 — Backend, Database and Cloud Integration)
- Create a free-tier Supabase project (college email, zero card) and apply the SQL migration from `docs/DATABASE_SCHEMA.md`.
- Populate `.env.local` locally (never committed) with `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, and `SUPABASE_SERVICE_ROLE_KEY`.
- Verify end-to-end live database saving (`POST /api/scenarios`), retrieval (`/scenario/{id}`), listing (`GET /api/scenarios`), and side-by-side comparison (`/compare` & `GET /api/scenarios/compare`) against real Supabase PostgreSQL.
