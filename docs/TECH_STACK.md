# Technology Stack & Zero-Cost Verification — CloudWise

**Project:** CloudWise (Problem Statement 2 — Service-Model & Cost Advisor)  
**Student:** Mayank Chaudhary (`2500320100699`)  
**Course:** Fundamental Cloud Computing (`25VA302`) — Units 1–3

---

## 1. Selected Technology Stack

| Layer | Selected Technology | Purpose | Cloud Service Model |
|---|---|---|---|
| **Frontend UI** | **Next.js (App Router) + React + TypeScript** | SSR/CSR pages (`/`, `/how-we-decide`, `/scenario/[id]`, `/compare`), interactive forms, shareable URLs | Delivered via **PaaS** (Vercel) |
| **Styling** | **Tailwind CSS** | Clean, responsive UI layout across desktop and mobile without CSS bloat | Build-time styling |
| **Charts & Visualization** | **Recharts** | Interactive 24-hour elasticity chart, monthly cost bar chart, and break-even line chart | Client-side React SVG |
| **Backend / REST API** | **Next.js Route Handlers (TypeScript)** | Stateless API endpoints (`GET /health`, `POST /api/estimate`, `/api/scenarios/*`, `GET /api/config`) | **Serverless / PaaS** (Vercel Functions) |
| **Validation** | **Zod** | Single schema source of truth for request payloads, boundary checks, and typed errors | Shared TypeScript library |
| **Database** | **Supabase PostgreSQL** | Persistent cloud storage for saved scenarios (`/scenario/{id}`) and side-by-side comparison | **DBaaS / PaaS** (Supabase Free) |
| **PDF Export (Bonus)** | **jsPDF** (client-side) | Generates downloadable scenario PDF reports without server-side Chromium/disk overhead | Client-side library |
| **Hosting & CI/CD** | **Vercel (Hobby / Free Tier)** | Global CDN for static UI + serverless execution for API routes, auto-deployed from GitHub | **PaaS** |
| **Version Control** | **GitHub (Public Repo)** | Source control, commit history within 48h window, automatic `VERCEL_GIT_COMMIT_SHA` injection | **SaaS** |

---

## 2. Why This Stack (Justification & Alternatives Considered)

1. **Single Full-Stack Next.js App vs. Separate React + Render Backend:**
   - **Official PDF Alignment:** [Cloud Hackathon 2026 — Problem 2 CloudWise.pdf](file:///c:/Users/mayan/OneDrive/Desktop/Cloud%20Hackathon/Cloud%20Hackathon%202026%20%E2%80%94%20Problem%202%20CloudWise.pdf) (Page 2) explicitly lists *"Next.js on Vercel (pages plus API routes as serverless functions) · Neon or Supabase Postgres for saved scenarios"* as a recommended stack.
   - **Eliminates Cold-Sleep Delay:** Render Free Web Services sleep after 15 minutes of inactivity and take ~1 minute to wake up. Vercel serverless functions respond in milliseconds/seconds with zero 15-minute sleep penalty during evaluator testing.
   - **Shared TypeScript Business Logic:** Keeping frontend, API routes, Zod schemas, and the centralized `cloudwise.config.ts` in one TypeScript codebase guarantees **zero calculation duplication** and lets us change a parameter in **one file** during the 3-minute live viva.
   - **Clean `/health` Commit Verification:** Vercel automatically provides `process.env.VERCEL_GIT_COMMIT_SHA` in production, so `GET /health` always reports the exact Git commit SHA without needing a local `.git` folder inside the serverless container.
2. **Supabase PostgreSQL via `@supabase/supabase-js` vs. Raw `pg` TCP Pool / Render Postgres:**
   - Render's free Postgres expires and is deleted after 30 days (flagged on PDF Page 2).
   - Using `@supabase/supabase-js` over HTTPS (PostgREST + Supavisor pooler) prevents serverless connection exhaustion when multiple requests hit Vercel simultaneously—critical for the 800-user scalability architecture.
   - Local environment verified: Node.js `v24.14.1`, npm `11.19.0`, Git `2.56.0`.

---

## 3. Zero-Cost & Free-Tier Verification

Confirmed strictly **₹0 / \$0** across all layers. **No credit or debit card** is required or entered on any platform.

| Platform | Tier | Free Limits (Official PDF + Platform Rules) | Watch-outs & Mitigation |
|---|---|---|---|
| **Vercel** | Hobby (Free) | Personal non-commercial use; ~100 GB bandwidth/month, 100 GB-hours serverless functions, 100,000 invocations/month. | Project pauses if limit is hit—**never billed**. Keep responses compact and avoid polling loops. |
| **Supabase** | Free Tier | Up to 2 projects, **500 MB** PostgreSQL storage, **5 GB** egress/month, 1 GB file storage. | Pauses after **7 days** of zero activity—open the live app once daily during the 7-day evaluation window. |
| **GitHub** | Free (Public Repo) | Unlimited public repositories and commits. | Repository must remain **public**; zero secrets or `.env` files committed. |

### Optional AI Bonus Note
- If we add the optional plain-English workload parser in Phase 6, it will only use a **card-free** API (such as Hugging Face free inference token or client-provided/free-tier endpoint) with a graceful fallback so the app works 100% independently if no AI key is configured.

### Prohibited Services Avoided
- Personal AWS, Google Cloud, DigitalOcean, Railway, Render Free Postgres, and any pay-as-you-go / card-gated plans are **not used**.
