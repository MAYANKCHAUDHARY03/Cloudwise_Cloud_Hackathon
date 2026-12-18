# Test Report — Phase 4 (Core Feature Development)

**Date:** 18 December 2026  
**Environment:** Windows, Node.js `v24.14.1`, Next.js `16.5.3`, Vitest `3.2.7`

---

## 1. Automated Unit & API Test Suite (`npm test`)

| Test File | Tests | Passed | Failed | Scope Covered |
|---|---:|---:|---:|---|
| `tests/elasticity.test.ts` | 5 | 5 | 0 | Min 1 instance, `70%` ceiling boundaries, 1-hour scale-up delay state transition & SLA breach detection, multi-step sequential scale-up, waste `%` & monthly savings |
| `tests/cost.test.ts` | 3 | 3 | 0 | Minimum 720h costs across IaaS S/M/L, Reserved (`40% off`), PaaS, SaaS, On-Premise (`240000/36 + 3000`); separated Storage (`₹2/GB-mo`) & Transfer (`₹5/GB`); multi-server On-Premise scaling |
| `tests/recommendation.test.ts` | 6 | 6 | 0 | `IaaS`, `SaaS`, `PaaS` service model selection; `Public`, `Private`, `Hybrid`, `Community` deployment model rules |
| `tests/api-and-scenarios.test.ts` | 3 | 3 | 0 | `GET /health` schema, `POST /api/estimate` (`400` validation & `200` calculation), `saveScenario`/`listScenarios`/`getScenarioById`/`compareScenarios` (mocked Supabase client) |
| **Total** | **17** | **17** | **0** | **100% pass rate on local automated suite** |

---

## 2. Static & Build Checks
- `npm run typecheck` (`tsc --noEmit`): **PASSED** (0 errors)
- `npm run lint` (`eslint`): **PASSED** (0 errors, 0 warnings)
- `npm run build` (`next build`): **PASSED** (compiled in 4.8s; all 12 static & dynamic routes generated cleanly)

---

## 3. Live Local Production Server Checks (`npm run start -- -p 3005`)
- `GET /` -> `200 OK` (27,385 bytes)
- `GET /dashboard` -> `200 OK` (27,898 bytes)
- `GET /how-we-decide` -> `200 OK` (35,475 bytes)
- `GET /compare` -> `200 OK` (9,806 bytes)
- `GET /scenario/00000000-0000-0000-0000-000000000000` -> `200 OK` (renders clean unconfigured DB notice without crashing)
- `GET /scenario/not-a-uuid` -> `200 OK` (renders clean invalid UUID alert)
- `GET /health` -> `200 OK`: `{"roll_no":"2500320100699","problem":2,"commit":"108c6b7"}`
- `GET /api/config` -> `200 OK` (2,281 bytes)
- `POST /api/estimate` (Food Delivery preset) -> `200 OK` (`PaaS / Public`, cheapest `iaas_ondemand_small`, waste `60.42%`, SLA breach hours `8,10,11,12,17,18,19`)
- `POST /api/estimate` (invalid `{users:0}`) -> `400 Bad Request` with Zod field issues
- `GET /api/scenarios` (without `.env.local`) -> `503 Service Unavailable` (clean configuration notice)
- `GET /api/scenarios/compare?a=bad&b=bad` -> `400 Bad Request`
- `GET /api/scenarios/compare` (identical UUIDs) -> `400 Bad Request`
- Security bundle scan (`.next/static/**/*.js` for `SUPABASE_SERVICE_ROLE_KEY`): **0 matches**

---

## 4. Checks Not Yet Executed (Deferred to Phase 5 / Manual Browser)
- **Live Supabase PostgreSQL Round-Trip (`M5` & `M6`):** Not executed yet because `.env.local` and the Supabase `scenarios` table have not been provisioned yet (scheduled for Phase 5).
- **Interactive Browser Console Inspection:** Chrome DevTools MCP could not attach (`DevToolsActivePort` not active).
