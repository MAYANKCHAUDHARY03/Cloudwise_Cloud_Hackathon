# Implementation Roadmap — CloudWise (48-Hour Execution Plan)

**Hackathon Start:** 18 Dec 2026, 10:00 AM IST  
**Hackathon Deadline:** 20 Dec 2026, 10:00 AM IST  
**Current Time Reference:** ~18 Dec 2026, 11:30 AM IST (~46.5 hours remaining)

---

## Sequential Build Order & Module Dependencies

| Order | Phase / Milestone | Target Window | Dependencies | Deliverable & Verification |
|---:|---|---|---|---|
| **1** | **Project Foundation (Phase 3)** | Hours 1.5–4 | Approved Phase 2 docs | Initialize Next.js + TypeScript + Tailwind + Zod + Recharts + Supabase client; `.env.example`; `GET /health`; deploy early Hello World + `/health` to Vercel. |
| **2** | **Shared Config & Rate Card (Phase 3/4)** | Hours 4–5 | Foundation | Create single `src/config/cloudwise.config.ts` with all Page 1 system parameters, ABES rate card, and traffic presets (`College ERP`, `Food Delivery`, etc.) + `GET /api/config`. |
| **3** | **Recommendation Engine (Phase 4)** | Hours 5–7 | Config | Pure TypeScript `recommendation.ts` returning 1 Service Model + 1 Deployment Model + input-based reasons matching `/how-we-decide`. Unit tests. |
| **4** | **Elasticity Simulation Engine (Phase 4)** | Hours 7–10 | Config | Pure TypeScript `elasticity.ts` implementing `70%` target, `min=1`, `1h` scale-up delay, SLA breach detection, and peak-waste %. Unit tests on edge cases. |
| **5** | **Cost Calculation Engine (Phase 4)** | Hours 10–13 | Config + Elasticity | Pure TypeScript `cost.ts` computing 30-day costs (On-Demand IaaS S/M/L, Reserved IaaS, PaaS, SaaS, On-Premise) separated into Compute/Storage/Transfer, plus Mixed Plan & Break-Even calculations. Unit tests. |
| **6** | **REST API Layer (Phase 5)** | Hours 13–16 | Engines + Zod | `POST /api/estimate` with strict Zod validation and clear `400`/`500` error handling. |
| **7** | **Supabase Integration & Schema (Phase 5)** | Hours 16–19 | Supabase project (free, no card) | Create `scenarios` table, configure server-only `SUPABASE_URL` & `SUPABASE_SERVICE_ROLE_KEY`, verify persistence across redeploys. |
| **8** | **Scenario Management & Routes (Phase 5)** | Hours 19–22 | DB + Engines | Implement `GET/POST /api/scenarios`, `GET /api/scenarios/[id]`, `GET /api/scenarios/compare`, `/scenario/[id]` page, and `/compare` page. |
| **9** | **Dashboard, Visualizations & Bonuses (Phase 6)** | Hours 22–32 | All APIs | Build responsive Workload Form, Presets, Cost Breakdown Table + Chart, 24h Elasticity Chart with SLA breach markers, `/how-we-decide` page, Break-Even Chart (B1), Mixed Plan Optimizer UI (B2), PDF Export (B3), and optional AI helper (B4). |
| **10** | **Testing, Edge Cases & Production Deploy (Phases 7–8)** | Hours 32–40 | Full App | Automated tests + live production verification on Vercel URLs (`/`, `/health`, `/api/estimate`, `/scenario/{id}`, `/compare`, `/how-we-decide`). |
| **11** | **README, Diagram, Video & Submission (Phases 9–10)** | Hours 40–46 | Verified Prod Deploy | Export PNG/PDF architecture diagram, complete 8-section README, record 2–3 min demo video, run final submission audit & viva prep, submit Google Form early (by Hour 46). |

---

## Critical Dependency Rules
1. **Single Config First:** Engines (Steps 3–5) and UI labels must import from `src/config/cloudwise.config.ts`—never duplicate rate card numbers in JSX or tests.
2. **Elasticity Before Cost:** Monthly On-Demand IaaS and PaaS compute costs depend on hourly instance counts from the Elasticity Engine, so Step 4 feeds Step 5.
3. **Commit Rhythm:** Commit cleanly after every completed milestone inside the 48-hour window (after showing proposed commit diff/message for approval) so GitHub history shows steady individual progress.
4. **Early Freeze Buffer:** Aim to finish all code & deployments by **Hour 40** (`20 Dec, ~2:00 AM IST`), leaving **8 hours** for video recording, README polish, viva drills, and early form submission well before `10:00 AM IST`.
