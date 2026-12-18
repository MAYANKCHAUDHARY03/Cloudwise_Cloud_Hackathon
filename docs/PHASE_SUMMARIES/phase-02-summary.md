# Phase 2 Summary — Technology Stack and Cloud Architecture

## 1. Phase Number and Title
**Phase 2:** Technology Stack and Cloud Architecture

## 2. Objectives of the Phase
- Evaluate and finalize a zero-cost, card-free technology stack aligned with Problem 2 (`CloudWise`).
- Design the multi-layer application architecture, independent business logic modules, REST API contracts, and minimum Supabase PostgreSQL schema.
- Verify Vercel and Supabase free-tier limits, security boundaries, and realistic 800-user scalability characteristics.
- Establish a dependency-ordered implementation roadmap within the 48-hour deadline.

## 3. Tasks Completed
1. Verified local development environment (`Node.js v24.14.1`, `npm 11.19.0`, `Git 2.56.0`).
2. Evaluated and finalized the full-stack Next.js (App Router, React, TypeScript, Tailwind CSS, Zod, Recharts, jsPDF) + Supabase PostgreSQL + Vercel Hobby stack (`docs/TECH_STACK.md`).
3. Designed the 5-layer architecture, Mermaid flowchart, 4 independent TypeScript engines (Recommendation, Cost Calculation, Elasticity Simulation, Scenario Management), and 800-user bottleneck analysis (`docs/ARCHITECTURE.md`).
4. Designed the minimum single-table `scenarios` PostgreSQL schema with `JSONB` snapshots, RLS policy, and server-only credential isolation (`docs/DATABASE_SCHEMA.md`).
5. Designed and documented all REST API endpoints (`GET /health`, `GET /api/config`, `POST /api/estimate`, `GET/POST /api/scenarios`, `GET /api/scenarios/[id]`, `GET /api/scenarios/compare`) with exact Zod validation and error contracts (`docs/API_DESIGN.md`).
6. Created a 11-step dependency-aware implementation roadmap with an 8-hour pre-deadline freeze buffer (`docs/IMPLEMENTATION_ROADMAP.md`).
7. Updated `PROJECT_STATUS.md`.

## 4. Files Created
- `docs/TECH_STACK.md`
- `docs/ARCHITECTURE.md`
- `docs/DATABASE_SCHEMA.md`
- `docs/API_DESIGN.md`
- `docs/IMPLEMENTATION_ROADMAP.md`
- `docs/PHASE_SUMMARIES/phase-02-summary.md`

## 5. Files Modified
- `PROJECT_STATUS.md`

## 6. Technologies or Concepts Implemented
- Architecture and design specification only (no application code written yet).
- Cloud architecture concepts integrated into the design:
  - **Stateless PaaS Execution:** Next.js serverless Route Handlers on Vercel without in-memory or local-disk state.
  - **Managed DBaaS & Connection Pooling:** Supabase PostgreSQL over HTTPS/PostgREST to prevent raw TCP connection exhaustion under serverless scale-out.
  - **Edge CDN Caching:** Static UI assets served from Vercel Edge Network.
  - **Security & Shared Responsibility:** Server-only environment variables (`SUPABASE_SERVICE_ROLE_KEY` never exposed to browser), Zod input validation, and `.env.example` template.

## 7. Tests Performed
- Verified local runtime versions (`node -v`, `npm -v`, `git --version`).
- Cross-checked stack, `/health` JSON contract, `/scenario/{id}` route, `POST /api/estimate`, and free-tier watch-outs against [Cloud Hackathon 2026 — Problem 2 CloudWise.pdf](file:///c:/Users/mayan/OneDrive/Desktop/Cloud%20Hackathon/Cloud%20Hackathon%202026%20%E2%80%94%20Problem%202%20CloudWise.pdf) (Pages 1–3).

## 8. Test Results
- **Passed:** Local Node `v24.14.1`, npm `11.19.0`, and Git `2.56.0` confirmed ready for Phase 3.
- **Passed:** All official Problem 2 routes (`/health`, `/api/estimate`, `/scenario/{id}`), zero-cost rules, and single-config viva requirement satisfied by the architecture.

## 9. Problems Encountered
1. **Commit SHA in Vercel Serverless Runtime:** Vercel serverless functions do not bundle `.git/`, so running `git rev-parse` at runtime fails in production.
2. **Serverless DB Connection Exhaustion Risk:** Direct TCP `pg` connections from serverless functions can hit Postgres connection limits under high concurrency (e.g., 800 users).

## 10. Problems Resolved
1. Designed `GET /health` to read `process.env.VERCEL_GIT_COMMIT_SHA?.slice(0, 7)` first (automatically injected by Vercel), with a local-dev fallback.
2. Selected `@supabase/supabase-js` over HTTPS/PostgREST (backed by Supabase's Supavisor pooler) instead of raw `pg` TCP connections, plus strict server-only env keys.

## 11. Outstanding Issues
- **Supabase Account Setup:** Student currently has Vercel access and will create a free-tier Supabase project (with college email, no card) during Phase 3/5.
- **Preferred Demo Video Platform:** To be confirmed before Phase 9 (unlisted YouTube or Google Drive).
- **Pending Git Commits:** Phase 0–2 docs are local and uncommitted; will propose first Phase 3 foundation commit once Phase 3 starts and user approves.

## 12. Current Project Status
- **Status:** Phase 2 Complete (awaiting user approval to proceed to Phase 3).
- **Mandatory Feature Completion:** `0%` (architecture & API contracts finalized; coding starts in Phase 3).
- **Deployment Status:** Not deployed yet.

## 13. Next Phase Objectives (Phase 3 — Project Setup and Application Foundation)
- Scaffold the Next.js (App Router, TypeScript, Tailwind CSS) project cleanly inside the repository.
- Install core dependencies (`zod`, `recharts`, `@supabase/supabase-js`, `jspdf`, and test runner e.g. `vitest`).
- Create `.env.example`, `.gitignore` rules, the centralized `src/config/cloudwise.config.ts`, `GET /health`, and minimal landing shell.
- Verify local build & `/health`, prepare our first milestone Git commit (with user approval), and verify early Vercel deployment + `/health`.
