# Feature Traceability Matrix — CloudWise (Problem 2)

**Student:** Mayank Chaudhary (`2500320100699`)  
**Authoritative Spec:** [Cloud Hackathon 2026 — Problem 2 CloudWise.pdf](file:///c:/Users/mayan/OneDrive/Desktop/Cloud%20Hackathon/Cloud%20Hackathon%202026%20%E2%80%94%20Problem%202%20CloudWise.pdf)

| ID | Feature | Units 1–3 Concept | Source Files | Automated Tests | Status |
|---|---|---|---|---|---|
| **M1** | Workload Form & Templates (`College ERP`, `Food Delivery`, `Startup SaaS MVP`) | On-Demand Self-Service (Unit 1), Provisioning Inputs (Unit 2) | `src/components/forms/WorkloadForm.tsx`, `src/config/cloudwise.config.ts`, `src/lib/validation/workload.schema.ts` | Zod validation tested via `tests/api-and-scenarios.test.ts` | Implemented & Verified |
| **M2** | Recommendation Engine & `/how-we-decide` Page | IaaS/PaaS/SaaS & Public/Private/Hybrid/Community Models (Unit 1) | `src/engines/recommendation/index.ts`, `src/components/dashboard/RecommendationCard.tsx`, `src/app/how-we-decide/page.tsx` | `tests/recommendation.test.ts` (6 tests) | Implemented & Verified |
| **M3** | 30-Day Monthly Cost Comparison (Compute, Storage, Transfer separated) | Cloud Cost Models, Pay-as-you-go, Reserved, CapEx vs OpEx (Unit 2), Egress (Unit 3) | `src/engines/cost/index.ts`, `src/components/charts/CostComparisonSection.tsx` | `tests/cost.test.ts` (3 tests) | Implemented & Verified |
| **M4** | 24-Hour Elasticity Simulator (`70%` target, `min=1`, `1h` scale-up delay, SLA breaches) | Rapid Elasticity (Unit 1–2), Auto Scaling & Cloud Monitoring (Unit 3) | `src/engines/elasticity/index.ts`, `src/components/charts/ElasticitySimulatorSection.tsx` | `tests/elasticity.test.ts` (5 tests) | Implemented & Verified |
| **M5** | Cloud DB Persistence & Shareable `/scenario/{id}` | Stateless PaaS + Managed DBaaS (Unit 1–3) | `src/engines/scenarios/index.ts`, `src/app/api/scenarios/route.ts`, `src/app/api/scenarios/[id]/route.ts`, `src/app/scenario/[id]/page.tsx`, `src/components/dashboard/SavedScenariosList.tsx` | `tests/api-and-scenarios.test.ts` (mocked Supabase); live DB pending Phase 5 `.env.local` | Code Complete (Live DB Pending Phase 5) |
| **M6** | Side-by-Side Scenario Comparison | Cost Optimization & Architectural Trade-Offs (Unit 2) | `src/engines/scenarios/index.ts`, `src/app/api/scenarios/compare/route.ts`, `src/app/compare/page.tsx`, `src/components/dashboard/ScenarioCompareView.tsx` | `tests/api-and-scenarios.test.ts` (mocked Supabase); live compare pending Phase 5 | Code Complete (Live DB Pending Phase 5) |
| **M7** | REST API (`POST /api/estimate` & `GET /health`) | Broad Network Access & Monitoring Probes (Unit 1 & 3) | `src/app/api/estimate/route.ts`, `src/app/health/route.ts`, `src/app/api/config/route.ts` | `tests/api-and-scenarios.test.ts` + live `next start` curl/HTTP checks | Implemented & Verified |
| **B1** | Break-Even Chart (On-Premise vs Cloud) | CapEx vs OpEx Amortization (Unit 2) | *Scheduled for Phase 6* | – | Not Started (Deferred to Phase 6) |
| **B2** | Mixed Plan Optimizer (Reserved Base + On-Demand Peak) | Hybrid/Commitment Cost Optimization (Unit 2) | *Scheduled for Phase 6* | – | Not Started (Deferred to Phase 6) |
| **B3** | PDF Scenario Report Export | Measured Service Reporting (Unit 1) | *Scheduled for Phase 6* | – | Not Started (Deferred to Phase 6) |
