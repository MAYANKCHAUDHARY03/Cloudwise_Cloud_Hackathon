# Phase 1 Summary — Requirements Analysis and Personal Variant

## 1. Phase Number and Title
**Phase 1:** Requirements Analysis and Personal Variant

## 2. Objectives of the Phase
- Confirm personal variant / system parameter rules from the official Problem 2 specification and document them in `docs/PERSONAL_VARIANT.md`.
- Complete a comprehensive requirements breakdown of **Problem 2: CloudWise** (system parameters, ABES Cloud rate card, 7 mandatory features, 3+ bonus features, recommendation rules, mathematical formulas, REST API, and edge cases).
- Map every CloudWise feature to Units 1, 2, and 3 of *Fundamental Cloud Computing (25VA302)*.

## 3. Tasks Completed
1. Verified with the student that no separate circular exists and that [Cloud Hackathon 2026 — Problem 2 CloudWise.pdf](file:///c:/Users/mayan/OneDrive/Desktop/Cloud%20Hackathon/Cloud%20Hackathon%202026%20%E2%80%94%20Problem%202%20CloudWise.pdf) is the sole authoritative specification.
2. Created `docs/PERSONAL_VARIANT.md` recording roll number `2500320100699` (last two digits `99`), the official uniform-parameter rule (*"Every student builds with these same values"*), student-specific `/health` personalization, and the complete ABES Cloud rate card.
3. Created `docs/REQUIREMENTS_ANALYSIS.md` detailing:
   - All 7 mandatory features (`M1`–`M7`) and acceptance/validation criteria.
   - All 3 core bonus features (`B1` Break-Even Chart, `B2` Mixed Plan Optimizer, `B3` PDF Export) + optional `B4` AI workload autofill.
   - Deterministic Recommendation Engine rules for Service Model (`IaaS`, `PaaS`, `SaaS`) and Deployment Model (`Public`, `Private`, `Hybrid`, `Community`).
   - Exact mathematical formulas for hourly scaling, 1-hour scale-up delay SLA breaches, waste `%`, monthly costs, break-even month, and mixed-plan optimization.
   - Unit 1–3 syllabus mapping and viva/scaling readiness requirements.
4. Updated `PROJECT_STATUS.md`.

## 4. Files Created
- `docs/PERSONAL_VARIANT.md`
- `docs/REQUIREMENTS_ANALYSIS.md`
- `docs/PHASE_SUMMARIES/phase-01-summary.md`

## 5. Files Modified
- `PROJECT_STATUS.md`

## 6. Technologies or Concepts Implemented
- Documentation and engineering specification only (no application code written yet per phase rules).
- Cloud concepts formally mapped to features: NIST 5 essential characteristics, IaaS/PaaS/SaaS, Public/Private/Hybrid/Community clouds, CapEx vs. OpEx, Static vs. Dynamic provisioning, Auto Scaling (`70%` target utilisation, `min=1`, `1h` scale-up lag), and Cloud Monitoring (SLA breach detection).

## 7. Tests Performed
- Cross-checked every parameter, capacity, price, API endpoint, and rubric criterion directly against [Cloud Hackathon 2026 — Problem 2 CloudWise.pdf](file:///c:/Users/mayan/OneDrive/Desktop/Cloud%20Hackathon/Cloud%20Hackathon%202026%20%E2%80%94%20Problem%202%20CloudWise.pdf) (Pages 1–3).
- Sanity-checked unit pricing across IaaS Small/Medium/Large (`₹4/100`, `₹8/200`, `₹16/400` = `₹0.04` per req/s capacity-hour) and PaaS (`₹6/150` = `₹0.04` per req/s capacity-hour), Reserved (`40% off × 720h`), and On-Premise (`₹2,40,000 / 36 + ₹3,000 = ₹9,666.67/month/server`).

## 8. Test Results
- **Passed:** 100% of parameters, formulas, API routes, and submission criteria verified against the official PDF with zero invented values.

## 9. Problems Encountered
- Needed a clear, unambiguous state-machine definition for the `1-hour` scale-up delay in the 24-hour simulator and how SLA breach hours are detected.

## 10. Problems Resolved
- Defined an explicit state machine for the `1-hour` scale-up delay (scale-up requested at hour `h` takes effect at hour `h+1`; scale-down is immediate) and distinguished **Target SLA Breach** (`active[h] < needed[h]`, i.e., `> 70%` target utilisation) vs. **Hard Capacity Overload** (`traffic[h] > active[h] * capacity`, i.e., `> 100%`).

## 11. Outstanding Issues
- None blocking Phase 2. (Preferred demo video hosting platform can be confirmed before Phase 9.)

## 12. Current Project Status
- **Status:** Phase 1 Complete (awaiting user approval to proceed to Phase 2).
- **Mandatory Feature Completion:** `0%` (specification complete; implementation begins in Phase 3/4).
- **Deployment Status:** Not deployed yet.

## 13. Next Phase Objectives (Phase 2 — Technology Stack and Cloud Architecture)
- Select the optimal zero-cost, card-free technology stack (e.g., Next.js Full-Stack on Vercel + Neon or Supabase Postgres, or React + Node/FastAPI on Vercel/Render + Cloud DB — comparing trade-offs for cold starts, `/health` commit SHA, and 800-user scaling).
- Design the database schema, folder structure, centralized config module, API contract, and cloud architecture mapping (with IaaS/PaaS/SaaS classification per layer).
- Document the architecture blueprint before initializing the codebase in Phase 3.
