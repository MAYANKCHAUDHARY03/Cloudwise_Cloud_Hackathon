# REST API Design — CloudWise

**Base URL (Local):** `http://localhost:3000`  
**Base URL (Production):** `https://<your-vercel-domain>.vercel.app`  
**Format:** JSON (`Content-Type: application/json`)

---

## 1. Mandatory Health Check — `GET /health`

Specified in [Cloud Hackathon 2026 — Problem 2 CloudWise.pdf](file:///c:/Users/mayan/OneDrive/Desktop/Cloud%20Hackathon/Cloud%20Hackathon%202026%20%E2%80%94%20Problem%202%20CloudWise.pdf) (Page 2).

- **Method & Path:** `GET /health` *(Note: implemented via Next.js App Router `src/app/health/route.ts` so exact path `/health` returns pure JSON, NOT `/api/health`.)*
- **Request:** None
- **Database Interaction:** None (fast, lightweight liveness check; optional `dbStatus` NOT needed in required keys, or keep exact clean keys as shown in PDF).
- **Success Response (`200 OK`):**
  ```json
  {
    "roll_no": "2500320100699",
    "problem": 2,
    "commit": "38c9963"
  }
  ```
- **Commit Resolution Order:**
  1. `process.env.VERCEL_GIT_COMMIT_SHA?.slice(0, 7)` (automatically set by Vercel on every deploy)
  2. `process.env.GIT_COMMIT_SHA?.slice(0, 7)` (optional env fallback)
  3. Local `git rev-parse --short HEAD` fallback during local dev only (with safe try/catch returning `"local"` if unavailable).

---

## 2. Config Inspection — `GET /api/config`

Exposes the active parameters and ABES Cloud rate card directly from the single config file (`src/config/cloudwise.config.ts`) so the UI and evaluators can verify active values without duplication.

- **Method & Path:** `GET /api/config`
- **Database Interaction:** None
- **Success Response (`200 OK`):**
  ```json
  {
    "systemParameters": {
      "targetUtilisation": 0.7,
      "minInstances": 1,
      "scaleUpDelayHours": 1,
      "hoursPerMonth": 720,
      "daysPerMonth": 30
    },
    "rateCard": {
      "iaas": { "small": { "vcpu": 2, "ramGb": 4, "hourlyRate": 4, "capacityRps": 100 }, "..." : "..." },
      "reservedDiscount": 0.4,
      "paas": { "hourlyRate": 6, "capacityRps": 150 },
      "saas": { "monthlyPerUser": 150 },
      "onPremise": { "capexOneTime": 240000, "amortizationMonths": 36, "monthlyUpkeep": 3000, "capacityRps": 400 },
      "storagePerGbMonth": 2,
      "dataTransferOutPerGb": 5
    },
    "presets": [ "..." ]
  }
  ```

---

## 3. Workload Estimation — `POST /api/estimate`

Required by Page 1 of the official PDF (*"`POST /api/estimate` takes the workload as JSON and returns the full cost breakdown as JSON, documented in the README"*).

- **Method & Path:** `POST /api/estimate`
- **Database Interaction:** None (stateless pure computation)
- **Request Body:**
  ```json
  {
    "name": "College ERP Portal",
    "users": 500,
    "hourlyTraffic": [20, 15, 10, 10, 15, 30, 80, 160, 260, 320, 340, 310, 250, 280, 300, 270, 220, 180, 120, 90, 70, 50, 35, 25],
    "storageGb": 250,
    "dataOutGb": 400,
    "needsOsControl": false,
    "dataOnCampus": false,
    "sharedCommunity": false,
    "elasticModel": "paas"
  }
  ```
- **Zod Validation Rules:**
  - `name`: optional string, max 120 chars
  - `users`: integer, `1 <= users <= 1000000`
  - `hourlyTraffic`: array of **exact length 24**, each finite number `0 <= v <= 1000000`
  - `storageGb`: finite number, `0 <= storageGb <= 10000000`
  - `dataOutGb`: finite number, `0 <= dataOutGb <= 10000000`
  - `needsOsControl`: boolean
  - `dataOnCampus`: boolean
  - `sharedCommunity`: optional boolean (defaults `false`)
  - `elasticModel`: optional enum `"iaas_small" | "iaas_medium" | "iaas_large" | "paas"` (defaults to recommended elastic option or `"iaas_medium"`)
- **Success Response (`200 OK`):**
  ```json
  {
    "inputs": { "..." : "..." },
    "recommendation": {
      "serviceModel": "PaaS",
      "deploymentModel": "Public",
      "reasons": [
        "OS-level control is not required, so PaaS eliminates OS patching and hypervisor management.",
        "Data does not need to stay on campus, making Public Cloud optimal for low upfront cost and elasticity."
      ]
    },
    "costComparison": {
      "currency": "INR",
      "daysPerMonth": 30,
      "hoursPerMonth": 720,
      "models": [
        {
          "id": "iaas_ondemand_small",
          "label": "On-Demand IaaS (Small)",
          "computeCost": 8640,
          "storageCost": 500,
          "transferCost": 2000,
          "totalCost": 11140,
          "details": { "dailyInstanceHours": 72, "peakInstances": 5 }
        }
      ],
      "cheapestCloudModel": "iaas_reserved_...",
      "mixedPlan": {
        "vmSize": "small",
        "optimalReservedCount": 2,
        "monthlyCost": 8120,
        "savingsVsOnDemand": 520
      },
      "breakEven": {
        "breakEvenMonth": 28,
        "onPremUpfront": 240000,
        "series": [ { "month": 1, "onPremCumulative": 245500, "cloudCumulative": 11140 } ]
      }
    },
    "elasticitySimulation": {
      "optionId": "paas",
      "capacityPerInstanceRps": 150,
      "effectiveCapacityRps": 105,
      "targetUtilisation": 0.7,
      "minInstances": 1,
      "scaleUpDelayHours": 1,
      "fixedPeakInstances": 4,
      "fixedMonthlyComputeCost": 17280,
      "elasticMonthlyComputeCost": 10440,
      "monthlySavings": 6840,
      "overProvisioningWastePercent": 39.58,
      "slaBreachHours": [7, 8, 9],
      "hourly": [
        {
          "hour": 0,
          "trafficRps": 20,
          "neededInstances": 1,
          "activeInstances": 1,
          "fixedPeakInstances": 4,
          "utilisationPercent": 13.33,
          "isSlaBreach": false,
          "isHardOverload": false
        }
      ]
    }
  }
  ```
- **Error Responses:**
  - `400 Bad Request`: Invalid JSON or Zod validation failure (`{ "error": "Validation failed", "issues": [ { "field": "hourlyTraffic", "message": "Must contain exactly 24 hourly values" } ] }`)
  - `500 Internal Server Error`: Unexpected error (`{ "error": "Internal server error" }`)

---

## 4. Scenario Management Endpoints

### A. `GET /api/scenarios` — List Saved Scenarios
- **Database Interaction:** `SELECT id, name, inputs, recommendation, cost_breakdown, simulation, created_at FROM scenarios ORDER BY created_at DESC LIMIT 50`
- **Success Response (`200 OK`):** `{ "scenarios": [ ... ] }`
- **Error Response (`500`):** `{ "error": "Failed to fetch scenarios" }`

### B. `POST /api/scenarios` — Create & Persist Scenario
- **Request Body:** Same as `POST /api/estimate`, with `name` required (1–120 chars).
- **Validation & Processing:** Validates via Zod, runs Recommendation + Cost + Elasticity engines **on the server**, inserts into Supabase `scenarios` table.
- **Success Response (`201 Created`):**
  ```json
  {
    "id": "550e8400-e29b-41d4-a716-446655440000",
    "shareUrl": "/scenario/550e8400-e29b-41d4-a716-446655440000",
    "scenario": { "..." : "..." }
  }
  ```
- **Error Responses:** `400` (validation error), `500` (DB error).

### C. `GET /api/scenarios/[id]` — Get Single Scenario
- **Validation:** `id` must be a valid UUID (`z.string().uuid()`).
- **Database Interaction:** `SELECT * FROM scenarios WHERE id = $1 LIMIT 1`
- **Success Response (`200 OK`):** `{ "scenario": { "..." : "..." } }`
- **Error Responses:**
  - `400 Bad Request`: Invalid scenario ID format
  - `404 Not Found`: `{ "error": "Scenario not found" }`

### D. `GET /api/scenarios/compare?a={id1}&b={id2}` — Side-by-Side Comparison
- **Validation:** Both `a` and `b` must be valid UUIDs and `a !== b`.
- **Database Interaction:** Fetches both rows from `scenarios` in a single `IN (a, b)` query.
- **Success Response (`200 OK`):** Returns both scenarios plus computed cost and elasticity deltas (`costDelta`, `wastePercentDelta`, `breachCountDelta`).
- **Error Responses:** `400` (missing/invalid/identical IDs), `404` (one or both scenarios not found).
