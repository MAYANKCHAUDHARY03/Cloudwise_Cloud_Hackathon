# Personal Variant & System Parameters Specification

## 1. Student Identification
- **Student Name:** Mayank Chaudhary
- **University Roll Number:** `2500320100699`
- **Last Two Digits of Roll Number:** `99`
- **Branch / Year / Semester / Section:** B.Tech CSE, 2nd Year, 3rd Semester, Section `CSE 2`
- **College Email:** `mayank.25b01011025@abes.ac.in`
- **Selected Problem Statement:** Problem 2 — **CloudWise** (A Service-Model and Cost Advisor)

---

## 2. Official Personal Variant Rule Verification
- **Source Document:** [Cloud Hackathon 2026 — Problem 2 CloudWise.pdf](file:///c:/Users/mayan/OneDrive/Desktop/Cloud%20Hackathon/Cloud%20Hackathon%202026%20%E2%80%94%20Problem%202%20CloudWise.pdf)
- **Page References:** Page 1 (*System parameters* & *ABES Cloud rate card*), Page 2 (*Deployment rules* — `GET /health`), Page 3 (*Viva and penalties*).
- **Rule Confirmed:**
  > *"System parameters: Every student builds with these same values. Keep them in one config file so they are easy to find and change."* (Page 1)

There is **no** roll-number mathematical modification formula in the official Problem 2 specification (confirmed with the student that no separate circular was issued). All calculation parameters and rate-card prices use the exact official values below, centralized in **one single config file** so any parameter can be updated and redeployed live during the 3-minute viva.

### Student-Specific Personalization in the Application
Even though pricing and scaling parameters are uniform, the application actively embeds student-specific identity and verification data:
1. **`GET /health` Endpoint (Page 2):**
   ```json
   {
     "roll_no": "2500320100699",
     "problem": 2,
     "commit": "<git_short_sha>"
   }
   ```
2. **Metadata / Footer / Config Attribution:** Displays roll number `2500320100699`, Problem `2 (CloudWise)`, and active configuration values loaded directly from the single config file (never hardcoded separately in UI vs. API).
3. **Viva Live-Change Readiness:** Single centralized configuration file enables changing any parameter (e.g., `TARGET_UTILISATION`, `SCALE_UP_DELAY_HOURS`, or a rate card price) in one place and redeploying live within 3 minutes.

---

## 3. Official System Parameters (Uniform Baseline — Page 1)

| Parameter | Official Value | Notes / Formula |
|---|---:|---|
| **Target utilisation** | `70%` (`0.70`) | Applied per instance |
| **Minimum instances** | `1` | Enforced at every hour (`0..23`) |
| **Scale-up delay** | `1 hour` | A newly launched instance serves traffic only from the **next** hour |
| **Billing period** | `30 days` (`720 hours`) | Used for monthly cost & reserved instance calculations |

### Instance Sizing Formula (Page 1)
$$\text{Instances needed in hour } h = \max\left(\text{Minimum instances},\; \left\lceil \frac{\text{requests per second}_h}{\text{instance capacity} \times \text{target utilisation}} \right\rceil \right)$$

For Mayank Chaudhary (`2500320100699`, last two digits `99`), with no variant offset:
- $\text{Target utilisation} = 0.70$
- $\text{Minimum instances} = 1$
- $\text{Scale-up delay} = 1\text{ hour}$

---

## 4. Official ABES Cloud Rate Card (Page 1)

| Option | Specs / Notes | Official Price | Capacity | Effective Capacity @ 70% |
|---|---|---|---:|---:|
| **IaaS VM Small** | 2 vCPU, 4 GB RAM | `₹4 / hour` | `100 req/s` | `70 req/s` |
| **IaaS VM Medium** | 4 vCPU, 8 GB RAM | `₹8 / hour` | `200 req/s` | `140 req/s` |
| **IaaS VM Large** | 8 vCPU, 16 GB RAM | `₹16 / hour` | `400 req/s` | `280 req/s` |
| **Reserved IaaS** | Any VM size (S/M/L) | `40% off` on-demand hourly rate, charged for all `720 hours/month` | Same as on-demand | Same as on-demand |
| **PaaS app instance** | Scales 1 instance at a time | `₹6 / hour` | `150 req/s` | `105 req/s` |
| **SaaS subscription** | Per-user licensing | `₹150 / user / month` | Unlimited | Unlimited |
| **On-premise server** | Equivalent to VM Large | `₹2,40,000` one-time over `36 months` (`₹6,666.67/month`) + `₹3,000/month` power & upkeep | `400 req/s` | `280 req/s` |
| **Storage** | Cloud / workload storage | `₹2 / GB-month` | – | – |
| **Data transfer out** | Outbound internet egress | `₹5 / GB` | – | – |
