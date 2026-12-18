# Project Status — CloudWise (Cloud Hackathon 2026)

- **Student:** Mayank Chaudhary (`2500320100699`) — B.Tech CSE, 2nd Year, 3rd Semester, Section `CSE 2`
- **College Email:** `mayank.25b01011025@abes.ac.in`
- **Problem Statement:** Problem 2 — CloudWise (A service-model and cost advisor)
- **GitHub Repository:** `https://github.com/MAYANKCHAUDHARY03/Cloudwise_Cloud_Hackathon.git` (Public, branch `main`, latest commit `0c37c4e` at `2026-12-18`)
- **Hackathon Window:** 18 Dec 2026, 10:00 AM IST — 20 Dec 2026, 10:00 AM IST

## Phase Progress
- **Current Phase:** Phase 3 Foundation Complete (PARTIAL only on automated Chrome DevTools console check; CLI/HTTP/Build/Lint/TS all passed) — Awaiting commit approval & go-ahead for **Phase 4: Core Feature Development**
- **Completed Phases:**
  - [x] Phase 0: Workspace Inspection and Student Information
  - [x] Phase 1: Requirements Analysis and Personal Variant
  - [x] Phase 2: Technology Stack and Cloud Architecture
  - [~] Phase 3: Project Setup and Application Foundation (all code, build, lint, TS, `/health`, and route checks passed; live Chrome console check pending user/remote-debugging)
- **Pending Phases:**
  - [ ] Phase 4: Core Feature Development
  - [ ] Phase 5: Backend, Database and Cloud Integration
  - [ ] Phase 6: UI/UX and Bonus Features
  - [ ] Phase 7: Testing, Validation and Error Handling
  - [ ] Phase 8: Cloud Deployment and Production Verification
  - [ ] Phase 9: GitHub, README, Architecture Diagram and Demo Video
  - [ ] Phase 10: Final Submission Audit and Viva Preparation

## Feature & Deployment Metrics
- **Mandatory Feature Completion:** `14%` (`GET /health` + centralized config + validation/UI shell complete; 6 core functional engines/DB workflows pending Phases 4–6)
- **Bonus Features Implemented:** `0 / 3`
- **Deployment Status:** Local dev & production build verified; not deployed to Vercel yet
  - Frontend URL: *Pending (Vercel Hobby)*
  - Backend `/health` URL: *Local verified (`GET /health` -> `200 OK`)*
  - Cloud Database: *Pending (Supabase Free Postgres — Phase 5)*

## Outstanding Issues / Action Items
1. Optional quick check: enable Chrome remote debugging (`chrome://inspect/#remote-debugging`) or open `npm run dev` in browser to confirm zero browser console errors.
2. Review proposed Phase 3 Git commit before pushing to `main` (and optionally deploy early foundation to Vercel).
3. Provision free-tier Supabase project before Phase 5 DB integration.

## Remaining Submission Requirements
- [x] Single config file (`src/config/cloudwise.config.ts`) with all official CloudWise parameters & ABES Cloud rate card
- [x] `GET /health` returning `{ "roll_no": "2500320100699", "problem": 2, "commit": "<sha>" }` (implemented; production Vercel deploy pending)
- [ ] All 7 mandatory CloudWise features
- [ ] ≥ 2 bonus features (targeting all 3 for full Innovation marks)
- [ ] Public deployed frontend URL + `/health` URL (live for 7 days post-deadline)
- [ ] Meaningful Git commit history within 48h window
- [ ] README following exact 8-section official template
- [ ] Architecture diagram (`PNG` or `PDF`)
- [ ] 2–3 minute demo video (unlisted YouTube or Drive with view access)
- [ ] Submission form completed before hour 48
