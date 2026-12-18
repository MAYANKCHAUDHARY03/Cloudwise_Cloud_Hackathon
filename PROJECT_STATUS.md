# Project Status — CloudWise (Cloud Hackathon 2026)

- **Student:** Mayank Chaudhary (`2500320100699`) — B.Tech CSE, 2nd Year, 3rd Semester, Section `CSE 2`
- **College Email:** `mayank.25b01011025@abes.ac.in`
- **Problem Statement:** Problem 2 — CloudWise (A service-model and cost advisor)
- **GitHub Repository:** `https://github.com/MAYANKCHAUDHARY03/Cloudwise_Cloud_Hackathon.git` (Public, branch `main`, latest pushed commit `108c6b7`)
- **Hackathon Window:** 18 Dec 2026, 10:00 AM IST — 20 Dec 2026, 10:00 AM IST

## Phase Progress
- **Current Phase:** Phase 4 Core Feature Development — **`PARTIAL`** (M1–M4 & M7 complete & verified; M5 & M6 code complete & unit-tested with mock DB, awaiting live Supabase project credentials in Phase 5)
- **Completed Phases:**
  - [x] Phase 0: Workspace Inspection and Student Information
  - [x] Phase 1: Requirements Analysis and Personal Variant
  - [x] Phase 2: Technology Stack and Cloud Architecture
  - [~] Phase 3: Project Setup and Application Foundation (automated checks passed; Chrome DevTools console check unavailable)
  - [~] Phase 4: Core Feature Development (17/17 tests, typecheck, lint, build, and live API/UI checks passed; live Supabase round-trip pending Phase 5 credentials)
- **Pending Phases:**
  - [ ] Phase 5: Backend, Database and Cloud Integration
  - [ ] Phase 6: UI/UX and Bonus Features
  - [ ] Phase 7: Testing, Validation and Error Handling
  - [ ] Phase 8: Cloud Deployment and Production Verification
  - [ ] Phase 9: GitHub, README, Architecture Diagram and Demo Video
  - [ ] Phase 10: Final Submission Audit and Viva Preparation

## Feature & Deployment Metrics
- **Mandatory Feature Completion:** `86%` (`M1` Workload Form/Templates, `M2` Recommendation + `/how-we-decide`, `M3` 30-Day Cost Comparison, `M4` 24h Elasticity Simulator, `M7` REST API verified; `M5` & `M6` code complete awaiting live Supabase DB verification in Phase 5)
- **Bonus Features Implemented:** `0 / 3` (deferred to Phase 6 per plan)
- **Deployment Status:** Local production build & server verified; not deployed to Vercel yet
  - Frontend URL: *Pending (Vercel Hobby — Phase 8)*
  - Backend `/health` URL: *Local verified (`GET /health` -> `200 OK`)*
  - Cloud Database: *Pending Supabase provisioning & `.env.local` setup (Phase 5)*

## Outstanding Issues / Action Items
1. Provision free-tier Supabase project (no payment card), run `docs/DATABASE_SCHEMA.md` SQL migration, and add `.env.local` in Phase 5 to verify live M5 & M6 persistence.
2. Review proposed Phase 4 Git commit before pushing to `main`.
3. Automated Chrome DevTools console inspection remains pending/unrun (`DevToolsActivePort` inactive).

## Remaining Submission Requirements
- [x] Single config file (`src/config/cloudwise.config.ts`) with all official parameters & ABES Cloud rate card
- [x] Core engines M1–M4 & M7 verified (`17/17` automated tests passing)
- [ ] Live Supabase verification for M5 (`/scenario/{id}`) & M6 (`/compare`)
- [ ] ≥ 2 bonus features (Phase 6: Break-Even chart, Mixed Plan optimizer, PDF export)
- [ ] Public deployed frontend URL + `/health` URL (live for 7 days post-deadline)
- [ ] Meaningful Git commit history within 48h window
- [ ] README following exact 8-section official template
- [ ] Architecture diagram (`PNG` or `PDF`)
- [ ] 2–3 minute demo video (unlisted YouTube or Drive with view access)
- [ ] Submission form completed before hour 48
