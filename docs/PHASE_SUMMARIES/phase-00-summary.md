# Phase 0 Summary — Workspace Inspection and Student Information

## 1. Phase Number and Title
**Phase 0:** Workspace Inspection and Student Information

## 2. Objectives of the Phase
- Recursively inspect the project workspace and read all official problem statements, unit notes, and supporting documents in full.
- Build a complete resource inventory covering mandatory features, bonus features, system parameters, technical restrictions, deployment/submission rules, and evaluation rubric.
- Identify any contradictions or gaps across source documents.
- Inspect existing Git state and collect all missing student, hackathon, technical preference, and declaration details without re-asking already-known facts.

## 3. Tasks Completed
1. Recursively listed all files in `c:\Users\mayan\OneDrive\Desktop\Cloud Hackathon` (excluding `.git`).
2. Verified SHA-256 hashes and extracted full text from all 11 workspace documents:
   - 3 Problem Statement PDFs (`NimbusLab`, `CloudWise`, `CampusDrive` — 3 pages each).
   - Unit 1 materials (`Unit-1.pdf`, duplicate `Unit-1 .pptx.pdf`, `Unit-1.docx`).
   - Unit 2 materials (`Unit-2.pdf`, `Unit-2_Virtualization and Cloud Management.pdf`, `FCC NOTES-2.doc`).
   - Unit 3 materials (`Unit-3_Cloud Resource Management & Security.pdf`, `FCC NOTES-3.doc`).
3. Inspected Git repository status, branches, remote URL, and commit log.
4. Presented the complete resource inventory, reported the contradiction regarding roll-number personal variants, and collected student/hackathon questionnaire answers.
5. Confirmed student selection of **Problem Statement 2: CloudWise**.

## 4. Files Created
- `docs/PHASE_SUMMARIES/phase-00-summary.md` (this summary)
- `PROJECT_STATUS.md` (project tracking dashboard)

## 5. Files Modified
- None (no application code, config, or existing resource files were modified).

## 6. Technologies or Concepts Implemented
- No application code implemented in Phase 0 (documentation and discovery phase only).
- Mapped syllabus scope to **Units 1–3** of *Fundamental Cloud Computing (25VA302)*:
  - **Unit 1:** NIST characteristics (On-Demand Self-Service, Broad Network Access, Resource Pooling, Rapid Elasticity, Measured Service), Service Models (IaaS, PaaS, SaaS), Deployment Models (Public, Private, Hybrid, Community).
  - **Unit 2:** Virtualization, Resource Provisioning, Elasticity vs. Scalability, Cloud Cost Models (Pay-as-you-go, On-Demand, Reserved, CapEx vs. OpEx), Cloud Adoption & Cost Optimization.
  - **Unit 3:** Cloud Networking, Public vs. Private Networks, Load Balancing, Auto Scaling, Cloud Monitoring & SLA Metrics.

## 7. Tests Performed
- Workspace file discovery and SHA-256 integrity/duplicate check across all 11 files.
- PDF page-by-page text coverage verification (`low_text_pages = []` across all 8 PDFs, confirming zero unreadable/scanned pages).
- Git repository state verification (`git status`, `git log --format=fuller --stat`, `git remote -v`).

## 8. Test Results
- **Passed:** All 11 workspace documents read and verified completely.
- **Passed:** Git repository verified on branch `main`, remote `https://github.com/MAYANKCHAUDHARY03/Cloudwise_Cloud_Hackathon.git`, single commit `38c9963` (`Initial Commit`) timestamped `2026-12-18 11:02:12 +0530` (within the official 48-hour hackathon window starting 18 Dec 2026, 10:00 AM IST).
- **Passed:** Student questionnaire answered and Problem 2 (`CloudWise`) confirmed.

## 9. Problems Encountered
1. **Documentation Contradiction on Personal Variant:** Section 4 of the project workflow specifies calculating a roll-number-based personal variant from the official problem statement, whereas [Cloud Hackathon 2026 — Problem 2 CloudWise.pdf](file:///c:/Users/mayan/OneDrive/Desktop/Cloud%20Hackathon/Cloud%20Hackathon%202026%20%E2%80%94%20Problem%202%20CloudWise.pdf) (Page 1) explicitly states: *"Every student builds with these same values. Keep them in one config file so they are easy to find and change."* No roll-number formula exists in any workspace document.
2. **Missing Cloud Database Account:** Student currently has access to `Vercel` only; a card-free cloud database (`Neon Postgres`, `Supabase Postgres`, or `MongoDB Atlas M0`) is mandatory for saved scenarios (`/scenario/{id}`).
3. **Git Author Email vs. College Email:** Local Git commit `38c9963` uses `mayankchaudhary03012008@gmail.com`, while the official college email is `mayank.25b01011025@abes.ac.in` (required for the submission form and Azure for Students if used).
4. **Two Minor Questionnaire Items Left Unspecified:** (a) Confirmation of whether any separate circular/email gave a roll-number variant formula, and (b) preferred demo video hosting platform (unlisted YouTube vs. Google Drive).

## 10. Problems Resolved
- Extracted `.doc` files (`FCC NOTES-2.doc`, `FCC NOTES-3.doc`) cleanly via Word COM automation after confirming no `olefile` package was installed.
- Confirmed problem statement choice (**Problem 2: CloudWise**), student roll number (`2500320100699`), section (`CSE 2`), college email (`mayank.25b01011025@abes.ac.in`), public GitHub repo, experience level (`Intermediate`), IDE (`Antigravity IDE`), and AI tools used (`ChatGPT`, `Claude`, `Antigravity IDE`).

## 11. Outstanding Issues
1. Confirm before finalizing `docs/PERSONAL_VARIANT.md` in Phase 1 that no separate external circular/email added a roll-number variant formula (otherwise officially record the PDF rule: uniform parameters + roll-number personalization in `/health` and viva).
2. Confirm preferred demo video hosting platform (unlisted YouTube or Google Drive) before Phase 9.
3. Provision a free-tier cloud database (`Neon` or `Supabase` Postgres or `MongoDB Atlas`) in Phase 2/3 without entering any payment card.
4. Confirm exact full name spelling (`Mayank Chaudhary`) as per ABES college records if different from Git author name.

## 12. Current Project Status
- **Status:** Phase 0 Complete (awaiting user approval to proceed to Phase 1).
- **Selected Problem:** Problem 2 — CloudWise (Service-Model & Cost Advisor).
- **Code / Deployment:** Not started yet (per workflow rules).

## 13. Next Phase Objectives (Phase 1 — Requirements Analysis and Personal Variant)
- Perform a complete line-by-line requirements breakdown of **Problem 2: CloudWise** (all system parameters, ABES Cloud rate card, must-have features, bonus features, recommendation rules, REST API contract, `/health` specification, and hidden edge cases).
- Map every CloudWise feature directly to Unit 1–3 syllabus concepts.
- Resolve and document the Personal Variant / System Parameters specification in `docs/PERSONAL_VARIANT.md`.
- Complete `docs/PHASE_SUMMARIES/phase-01-summary.md` and update `PROJECT_STATUS.md`.
