# Requirements Analysis — Problem 2: CloudWise

**Course:** Fundamental Cloud Computing (`25VA302`) — Units 1, 2 & 3 Only  
**Source Authority:** [Cloud Hackathon 2026 — Problem 2 CloudWise.pdf](file:///c:/Users/mayan/OneDrive/Desktop/Cloud%20Hackathon/Cloud%20Hackathon%202026%20%E2%80%94%20Problem%202%20CloudWise.pdf)

---

## 1. Problem Overview
Build a live, database-backed web application (**CloudWise**) that helps a startup (such as one from the ABES incubation cell) decide how to run its workload on the cloud by:
1. Recommending one **Service Model** (`IaaS`, `PaaS`, or `SaaS`) and one **Deployment Model** (`Public`, `Private`, `Hybrid`, or `Community`) with transparent, input-driven reasoning.
2. Comparing 30-day monthly costs across **On-Demand IaaS**, **Reserved IaaS**, **PaaS**, **SaaS**, and **On-Premise**, broken down by **Compute**, **Storage**, and **Data Transfer Out**.
3. Simulating 24-hour **Elastic Scaling** vs. fixed peak provisioning, reporting over-provisioning waste (`%`), money saved (`₹/month`), and every **SLA breach hour** caused by the `1-hour` scale-up delay.
4. Persisting scenarios in a free-tier cloud database with shareable `/scenario/{id}` URLs, side-by-side comparison of any two saved scenarios, and a documented `POST /api/estimate` + `GET /health` REST API.

---

## 2. Mandatory (Must-Have) Features Breakdown

| # | Feature | Detailed Functional Requirements | Validation & Edge Cases |
|---|---|---|---|
| **M1** | **Workload Form & Templates** | Inputs: `name` (optional label), `users` (integer ≥ 1), `hourlyTraffic` (24 integers in `req/s` for hours `0..23`), `storageGb` (number ≥ 0), `dataOutGb` (number ≥ 0), `needsOsControl` (boolean), `dataOnCampus` (boolean), plus optional workload context/type (`standard` vs. `shared/consortium` or `custom`). Built-in presets including **"College ERP"** and **"Food Delivery"** (plus e.g. **"Startup SaaS MVP"** / **"Exam Portal"**). | Reject `< 24` or `> 24` hourly entries; reject negative numbers or non-integers for users; enforce sensible upper bounds; show clear inline error messages. |
| **M2** | **Recommendation Engine + "How We Decide" Page** | Outputs **exactly 1 Service Model** (`IaaS` / `PaaS` / `SaaS`) and **exactly 1 Deployment Model** (`Public` / `Private` / `Hybrid` / `Community`) with explicit reasons derived directly from inputs (e.g., `dataOnCampus = true` → Private or Hybrid; `needsOsControl = true` → IaaS; low traffic + no OS control + ready-to-use collaboration/standard workflow → SaaS or PaaS). Dedicated `/how-we-decide` page listing every decision rule clearly. | Deterministic, testable ruleset; every rule displayed on "How we decide" must match the backend engine 1-to-1. |
| **M3** | **Monthly Cost Comparison (30-day = 720h)** | Compares **5 options**: On-Demand IaaS (Small/Medium/Large + best-fit VM size), Reserved IaaS (40% off × 720 hrs), PaaS, SaaS, and On-Premise. Shows **Compute**, **Storage** (`₹2/GB-mo`), and **Data Transfer Out** (`₹5/GB`) separately + Total Monthly Cost (`₹`). | Handle zero storage/egress cleanly; show exact breakdown formulas; verify On-Premise amortization (`2,40,000 / 36 + 3,000 = ₹9,666.67/server/mo`) and multi-server scaling if peak > 1 server's capacity. |
| **M4** | **24-Hour Elasticity Simulator** | For a chosen elastic compute option (e.g., IaaS Small/Medium/Large or PaaS): calculates hourly `needed[h] = max(1, ceil(req_s / (cap * 0.70)))`, simulates actual running instances `active[h]` under **1-hour scale-up delay**, compares against **Fixed Peak Provisioning** (`max(needed)` for all 24h), displays chart, **over-provisioning waste %**, **monthly savings (₹)**, and lists **every SLA breach hour** caused by the scale-up delay. | Clarify both **Target SLA Breach** (`traffic[h] > active[h] * cap * 0.70`, i.e., active < needed due to 1h delay) and **Hard Capacity Overload** (`traffic[h] > active[h] * cap`, >100% utilisation). Handle flat curves (0 breaches, 0% waste) cleanly. |
| **M5** | **Cloud DB Persistence & Shareable URLs** | Save scenarios to a cloud database (survives server restart/redeploy). Each saved scenario gets a unique ID and shareable route `/scenario/{id}` that loads inputs, recommendation, cost table, and elasticity chart from the DB. | Return HTTP `404` with clear UI state if `{id}` does not exist; never rely on in-memory arrays or local server disk. |
| **M6** | **Side-by-Side Scenario Comparison** | Select any two saved scenarios (e.g., `/compare?a={id1}&b={id2}` or interactive picker) and display inputs, recommended models, monthly cost breakdown deltas, and elasticity metrics side by side. | Handle `< 2` saved scenarios gracefully; prevent or warn if comparing identical IDs; validate missing IDs. |
| **M7** | **REST API (`POST /api/estimate` & `GET /health`)** | `POST /api/estimate` accepts workload JSON and returns full recommendation, cost breakdown (compute, storage, transfer, total for all 5 models), and 24-hour elasticity simulation JSON. `GET /health` returns `{ "roll_no": "2500320100699", "problem": 2, "commit": "<short_sha>" }`. | Validate JSON payload with clear `400 Bad Request` error schema; document exact request/response schemas in `README.md`. |

---

## 3. Bonus Features Scope (Innovation Marks — 10 Marks)
Implementing **all 3 official bonus features** (rubric requires ≥ 2 for full Innovation marks) + optional AI helper if time permits in Phase 6:

| # | Bonus Feature | Specification |
|---|---|---|
| **B1** | **Break-Even Chart (On-Premise vs. Cloud)** | Cumulative total cost curve over months `1..36` (or up to `48`), marking the exact **break-even month** where On-Premise (`₹2,40,000` upfront CapEx + `₹3,000/mo` upkeep + multi-server scaling if needed) becomes cheaper than Cloud monthly OpEx, or noting if Cloud stays cheaper over 36 months. |
| **B2** | **Mixed Plan Optimizer (Reserved Base + On-Demand Peak)** | Automatically evaluates `r = 0 .. peak_instances` Reserved IaaS instances (`40% off × 720 hrs`) paired with On-Demand IaaS instances for any hourly demand exceeding `r`, finding the mathematically cheapest `r*` and showing savings vs. 100% On-Demand and 100% Reserved. |
| **B3** | **PDF Scenario Report Export** | Clean, printable/downloadable PDF summary report for any estimated or saved `/scenario/{id}` containing workload inputs, recommendations, cost breakdown table, elasticity summary, and break-even/mixed-plan insights. |
| **B4** | **Optional AI Bonus (Time-permitting in Phase 6)** | Plain-English workload description → auto-fills form via a free, card-free AI API (e.g., Hugging Face Inference API) with graceful error handling and fallback so the core app never fails if an external API is rate-limited. |

---

## 4. Recommendation Engine Rules ("How We Decide" Specification)

To ensure deterministic, syllabus-aligned recommendations using **Units 1–3 concepts only**:

### A. Deployment Model Rules (Evaluated in Clear Priority Order)
1. **Private Cloud:** Selected when `dataOnCampus === true` AND workload does not require public elastic bursting (e.g., predictable/moderate traffic or peak fits private capacity, or user explicitly requires strict campus-only isolation for both data & compute).
2. **Hybrid Cloud:** Selected when `dataOnCampus === true` AND workload has bursty/elastic external traffic (e.g., peak-to-average traffic ratio ≥ `2.0` or peak `req/s` > `280 req/s` / high public access need), keeping sensitive data on campus (Private) while bursting web/compute to Public Cloud.
3. **Community Cloud:** Selected when workload is marked as shared across institutions/colleges with common compliance needs (e.g., university consortium template/option, without strict single-campus-only lock).
4. **Public Cloud:** Default when `dataOnCampus === false` — lowest upfront cost, high elasticity, pay-as-you-go OpEx, and zero hardware maintenance.

*(Note: Let's include an optional toggle or explicit workload category in the form so `Community` from Unit 1 is genuinely reachable and well-explained, while keeping `Public`, `Private`, and `Hybrid` primarily driven by `dataOnCampus` and traffic burstiness!)*

### B. Service Model Rules (Evaluated in Clear Priority Order)
1. **IaaS (Infrastructure as a Service):** Selected when `needsOsControl === true` (user requires OS-level control, custom kernel/packages, or VM management), OR when workload peak/custom infrastructure favors VM-level reserved/on-demand sizing.
2. **SaaS (Software as a Service):** Selected when `needsOsControl === false`, no custom application runtime/elastic scaling simulation is needed (or standard business/collaboration workload where per-user SaaS `₹150 × users` is cheaper than running dedicated PaaS/IaaS compute + ops overhead), delivering ready-to-use software with zero server/runtime management.
3. **PaaS (Platform as a Service):** Selected when `needsOsControl === false` and the startup is building/deploying its own custom web/API application with variable traffic that benefits from managed runtime + automatic `150 req/s` instance elasticity without OS administration.

Every recommendation returns:
- `serviceModel`: `"IaaS" | "PaaS" | "SaaS"`
- `deploymentModel`: `"Public" | "Private" | "Hybrid" | "Community"`
- `reasons`: Array of specific rule explanations citing the exact input values (e.g., `"OS-level control = Yes → IaaS required because PaaS/SaaS hide OS management"`).

---

## 5. Mathematical Formulas & Verification Checklist

Let:
- $U = 0.70$ (`TARGET_UTILISATION`)
- $M_{\min} = 1$ (`MIN_INSTANCES`)
- $D = 1$ (`SCALE_UP_DELAY_HOURS`)
- $H_{\text{month}} = 720$ (`30 days × 24 hours`)

1. **Hourly Needed Instances (for option with capacity $C$ req/s):**
   $$\text{needed}[h] = \max\left(M_{\min},\; \left\lceil \frac{\text{traffic}[h]}{C \times U} \right\rceil\right), \quad h \in \{0,\dots,23\}$$
2. **Elastic Active Instances with 1-Hour Scale-Up Delay:**
   - Hour `0`: $\text{active}[0] = \text{needed}[0]$ (warm start at initial hour demand; scale-down is immediate, scale-up takes 1 hour).
   - For $h = 1 \dots 23$:
     - If $\text{needed}[h] > \text{active}[h-1]$: scale-up is triggered, **but new instances only serve from hour $h+1$**, so $\text{active}[h] = \text{active}[h-1]$ (and pending target becomes $\text{needed}[h]$ for hour $h+1$, or $\text{active}[h] = \min(\text{needed}[h], \text{needed}[h-1])$ if scaling up sequentially). Specifically, using state `prevActive`:
       - Wait: if at $h-1$ we had $\text{active}[h-1]$, and $\text{needed}[h] > \text{active}[h-1]$, the autoscaler provisions $\text{needed}[h]$ during hour $h$, which comes online at hour $h+1$!
       - Meanwhile, if $\text{needed}[h] \le \text{active}[h-1]$, scale-in or steady state happens with no scale-up delay: $\text{active}[h] = \text{needed}[h]$ (or if a scale-up was already in-flight from $h-1$, $\text{active}[h] = \max(\text{needed}[h], \text{inFlightFromPrevHour})$? Even simpler and unambiguous: at hour $h$, the capacity available is whatever was requested by hour $h-1$: $\text{availableFromScaleUp} = \text{needed}[h-1]$, so $\text{active}[h] = \text{needed}[h] > \text{active}[h-1]\ ?\ \text{active}[h-1] : \text{needed}[h]$ when scaling down immediately, OR $\text{active}[h] = \max(M_{\min}, \text{needed}[h-1])$ if scale-up takes 1h and scale-down is immediate: $\text{active}[h] = \min(\text{needed}[h], \text{needed}[h-1])$ during upward ramps! Let's verify: if `needed` is `[1, 3, 3]`:
         - `h=0`: `active[0] = 1`
         - `h=1`: `needed[1]=3 > active[0]=1` → scale-up triggered, `active[1] = 1` (**SLA breach at h=1!**)
         - `h=2`: new instances from `h=1` arrive → `active[2] = 3`!
         - If `needed` is `[1, 3, 5, 5]`:
           - `h=0`: `active=1`
           - `h=1`: `needed=3` → `active=1` (requests `3` for `h=2`, breach)
           - `h=2`: `3` arrive (`active=3`), `needed=5 > 3` → requests `5` for `h=3`, `active[2]=3` (breach)
           - `h=3`: `5` arrive (`active=5`)!
         This state machine (`active[h]` starts with arrived instances from `h-1`, can scale down immediately if `needed[h] < arrived`, cannot scale up beyond `arrived` until `h+1`) is 100% physically faithful to *"a new instance serves traffic only from the next hour"*!
   - **SLA Breach Hour:** Hour $h$ where $\text{active}[h] < \text{needed}[h]$ (meaning target 70% utilisation SLA is breached due to scale-up delay; we also flag if $\text{traffic}[h] > \text{active}[h] \times C$ as a **Severe / >100% Overload**).
3. **Fixed Peak Provisioning & Elasticity Savings:**
   - $\text{peakInstances} = \max_{h=0..23} \text{needed}[h]$
   - $\text{fixedDailyInstanceHours} = 24 \times \text{peakInstances}$
   - $\text{elasticDailyInstanceHours} = \sum_{h=0}^{23} \text{needed}[h]$ (and also report billed active instance-hours with delay vs ideal)
   - $\text{wastePercent} = \frac{\text{fixedDailyInstanceHours} - \text{elasticDailyInstanceHours}}{\text{fixedDailyInstanceHours}} \times 100$
   - $\text{monthlyComputeCost}_{\text{elastic}} = 30 \times \sum_{h=0}^{23} \text{needed}[h] \times \text{hourlyRate}$ (using `needed` or `active` — we will use exact active/provisioned instance-hours clearly and document both!)
4. **Monthly Cost Comparison Formulas (30 days = 720 hours):**
   - `storageCost = storageGb * 2`
   - `transferCost = dataOutGb * 5`
   - **On-Demand IaaS (Small/Medium/Large):** `computeCost = 30 * sum(active_or_needed_h) * rate`
   - **Reserved IaaS (best VM size):** `computeCost = peakInstances * (rate * 0.60) * 720`
   - **PaaS:** `computeCost = 30 * sum(paas_instances_h) * 6`
   - **SaaS:** `computeCost = users * 150` *(Storage & transfer included/or shown separately if workload has custom storage/egress — we will display SaaS subscription `users × 150` as Compute/License and show Storage/Transfer clearly so comparison is apples-to-apples and transparent!)*
   - **On-Premise:**
     - Servers needed for peak: $S = \max\left(1,\; \left\lceil \frac{\max(\text{traffic})}{400 \times 0.70} \right\rceil\right)$
     - Monthly amortized CapEx: $S \times \frac{240000}{36} = S \times 6666.67$
     - Monthly power & upkeep: $S \times 3000$
     - Monthly Compute/Infra = $S \times 9666.67$ (plus `dataOutGb * 5` if internet egress applies, and `storageGb * 2` or on-prem storage note shown separately).
5. **Mixed Plan Optimizer (Bonus B2):**
   - For $r \in \{0, 1, \dots, \text{peakInstances}\}$ reserved instances of a VM type (rate $p$):
     $$\text{Cost}(r) = r \cdot (0.60 p) \cdot 720 + 30 \sum_{h=0}^{23} \max(0,\; \text{needed}[h] - r) \cdot p$$
   - Pick $r^* = \arg\min_r \text{Cost}(r)$.

---

## 6. Syllabus Mapping (Units 1–3 Only)

| Unit | Syllabus Topic | How CloudWise Demonstrates It |
|---|---|---|
| **Unit 1** | NIST 5 Essential Characteristics | **On-Demand Self-Service** (instant calculator & API), **Resource Pooling** (shared multi-tenant SaaS/PaaS vs dedicated), **Rapid Elasticity** (24h simulator), **Measured Service** (per-hour compute, per-GB storage & egress). |
| **Unit 1** | Service Models (`IaaS`, `PaaS`, `SaaS`) | Recommendation engine + cost comparison across VM sizes (IaaS), managed runtime (PaaS), and per-user app (SaaS), driven by OS control & workload needs. |
| **Unit 1** | Deployment Models (`Public`, `Private`, `Hybrid`, `Community`) | Recommendation engine maps `dataOnCampus`, burstiness, and shared-org constraints to Public/Private/Hybrid/Community with justifications on "How we decide". |
| **Unit 2** | Virtualization & Instance Sizing | Selecting Small (2 vCPU/4 GB), Medium (4 vCPU/8 GB), or Large (8 vCPU/16 GB) virtual machines and comparing against PaaS & physical On-Prem servers. |
| **Unit 2** | Cloud Cost Models & CapEx vs. OpEx | Comparing On-Demand, Reserved (`40% off`), Subscription (SaaS), and On-Premise CapEx (`₹2,40,000` over 36 months) vs. OpEx (`₹3,000/mo` + cloud pay-as-you-go), plus Break-Even Chart. |
| **Unit 2** | Elasticity vs. Scalability & Provisioning | Contrasting Static/Advance Provisioning (Fixed Peak / Reserved) with Dynamic Provisioning (Elastic Scaling), quantifying waste `%` and cost optimization. |
| **Unit 3** | Auto Scaling, Load Balancing & Cloud Monitoring | `70%` target utilisation threshold, `minimum = 1` instance, `1-hour` scale-up lag modeling, and SLA breach monitoring alerts over the 24-hour curve. |
| **Unit 3** | Cloud Networking & Egress | Explicit metering of outbound internet Data Transfer Out (`₹5/GB`) alongside compute and storage. |

---

## 7. Deployment, Non-Functional & Viva Requirements

- **Live Deployment:** Public frontend URL + public `GET /health` URL live for **7 days** after deadline (`20 Dec 2026 10:00 AM IST` → `27 Dec 2026 10:00 AM IST`), with **no commits/redeploys after deadline**.
- **Zero Cost:** Vercel + free-tier cloud DB (`Neon` or `Supabase` Postgres or `MongoDB Atlas M0`), **no credit/debit card**, **no paid plans**.
- **Stateless Architecture:** All saved scenarios stored in cloud DB; zero reliance on server disk/memory.
- **Security:** Secrets in platform environment variables only; `.env.example` committed with variable names only; strict input validation.
- **Viva Readiness (3 minutes):**
  - Be able to explain every file and the 800-concurrent-user scaling bottleneck + elasticity strategy.
  - All system parameters & ABES rate card in **one config file** so a live parameter change + redeploy takes < 2 minutes.
