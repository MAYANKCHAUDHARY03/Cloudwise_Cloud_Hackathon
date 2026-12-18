import { CLOUDWISE_CONFIG } from "@/config/cloudwise.config";
import { simulateElasticity } from "@/engines/elasticity";
import type {
  DeploymentModel,
  ModelTradeOffs,
  RecommendationResult,
  ServiceModel,
  WorkloadInput,
} from "@/types/cloudwise";

export const RECOMMENDATION_RULES_CATALOG = {
  serviceModels: [
    {
      model: "IaaS" as ServiceModel,
      rule: "Selected when OS-level control is required (needsOsControl = true).",
      advantages: [
        "Full control over operating system, kernel parameters, and custom packages",
        "Supports On-Demand or Reserved VM sizing (Small, Medium, Large)",
      ],
      limitations: [
        "Customer must manage OS patching, security hardening, and runtime setup",
        "Higher operational overhead than PaaS or SaaS",
      ],
    },
    {
      model: "SaaS" as ServiceModel,
      rule: "Selected when OS-level control is not required and per-user SaaS subscription (₹150/user/month) is cheaper than or equal to elastic 24×7 PaaS compute.",
      advantages: [
        "Zero infrastructure, OS, or runtime management",
        "Predictable per-user subscription pricing with instant onboarding",
      ],
      limitations: [
        "No control over OS, runtime, or custom scaling architecture",
        "Per-user cost grows linearly when user counts scale into hundreds/thousands",
      ],
    },
    {
      model: "PaaS" as ServiceModel,
      rule: "Selected when OS-level control is not required and elastic PaaS app instances (₹6/hr, 150 req/s) are more economical than per-user SaaS licensing.",
      advantages: [
        "Provider manages OS, runtime, and patching while you focus on app code",
        "Fine-grained 1-instance-at-a-time auto scaling reduces idle night-time spend",
      ],
      limitations: [
        "No direct OS-level or kernel access",
        "1-hour scale-up delay can cause brief SLA breaches on sudden traffic spikes",
      ],
    },
  ],
  deploymentModels: [
    {
      model: "Hybrid" as DeploymentModel,
      rule: "Selected when data must stay on campus (dataOnCampus = true) AND traffic is bursty (peak-to-average ratio >= 2.0) or exceeds single on-premise server effective capacity (280 req/s at 70%).",
      advantages: [
        "Keeps sensitive campus databases on private infrastructure",
        "Bursts peak external traffic to public cloud without buying peak hardware",
      ],
      limitations: [
        "Requires VPN/networking integration and careful data boundary governance",
      ],
    },
    {
      model: "Private" as DeploymentModel,
      rule: "Selected when data must stay on campus (dataOnCampus = true) and traffic is steady within campus private capacity.",
      advantages: [
        "Maximum physical control, campus residency, and network isolation",
      ],
      limitations: [
        "High upfront CapEx (₹2,40,000/server) and limited rapid elasticity",
      ],
    },
    {
      model: "Community" as DeploymentModel,
      rule: "Selected when workload is shared across partner colleges/institutions (sharedCommunity = true) without strict single-campus lock-in.",
      advantages: [
        "Shared cost and standardized compliance across academic/institutional peers",
      ],
      limitations: [
        "Requires shared governance agreements and yields less isolation than Private",
      ],
    },
    {
      model: "Public" as DeploymentModel,
      rule: "Default deployment model when data does not need to stay on campus (dataOnCampus = false and sharedCommunity = false).",
      advantages: [
        "Pay-as-you-go OpEx with zero upfront hardware investment",
        "High elasticity and managed availability across cloud regions",
      ],
      limitations: [
        "Shared multi-tenant infrastructure and recurring data-transfer egress costs",
      ],
    },
  ],
} as const;

function getServiceTradeOffs(model: ServiceModel): ModelTradeOffs {
  const entry = RECOMMENDATION_RULES_CATALOG.serviceModels.find(
    (item) => item.model === model
  )!;
  return {
    advantages: [...entry.advantages],
    limitations: [...entry.limitations],
  };
}

function getDeploymentTradeOffs(model: DeploymentModel): ModelTradeOffs {
  const entry = RECOMMENDATION_RULES_CATALOG.deploymentModels.find(
    (item) => item.model === model
  )!;
  return {
    advantages: [...entry.advantages],
    limitations: [...entry.limitations],
  };
}

/**
 * Deterministic CloudWise Recommendation Engine (M2).
 *
 * Uses Units 1–3 decision criteria and official ABES Cloud parameters.
 */
export function recommendWorkloadModels(
  input: WorkloadInput
): RecommendationResult {
  const { targetUtilisation } = CLOUDWISE_CONFIG.systemParameters;
  const { onPremise, saas } = CLOUDWISE_CONFIG.rateCard;

  const peakRps = Math.max(...input.hourlyTraffic, 0);
  const totalTraffic = input.hourlyTraffic.reduce((sum, v) => sum + Math.max(0, v), 0);
  const avgRps = totalTraffic / 24;
  const burstRatio = avgRps > 0 ? peakRps / avgRps : 1;
  const onPremEffectiveCapacity = onPremise.capacityRps * targetUtilisation;

  const reasons: string[] = [];

  // 1. Service Model selection
  let serviceModel: ServiceModel;
  const paasSim = simulateElasticity(input.hourlyTraffic, "paas");
  const saasComputeCost = input.users * saas.monthlyPerUserInr;

  if (input.needsOsControl) {
    serviceModel = "IaaS";
    reasons.push(
      `OS-level control is required (needsOsControl = true), so IaaS is chosen because PaaS and SaaS restrict OS/kernel access.`
    );
  } else if (saasComputeCost <= paasSim.elasticMonthlyComputeCostInr) {
    serviceModel = "SaaS";
    reasons.push(
      `No OS-level control is needed and SaaS per-user pricing (₹${saasComputeCost.toLocaleString("en-IN")}/mo for ${input.users} users) is lower than or equal to 24×7 elastic PaaS compute (₹${paasSim.elasticMonthlyComputeCostInr.toLocaleString("en-IN")}/mo).`
    );
  } else {
    serviceModel = "PaaS";
    reasons.push(
      `No OS-level control is needed and elastic PaaS instances (₹${paasSim.elasticMonthlyComputeCostInr.toLocaleString("en-IN")}/mo) cost significantly less than SaaS per-user licensing (₹${saasComputeCost.toLocaleString("en-IN")}/mo for ${input.users} users) while automating runtime scaling.`
    );
  }

  // 2. Deployment Model selection
  let deploymentModel: DeploymentModel;
  if (input.dataOnCampus) {
    const isBursty = burstRatio >= 2.0;
    const exceedsSingleOnPrem = peakRps > onPremEffectiveCapacity;
    if (isBursty || exceedsSingleOnPrem) {
      deploymentModel = "Hybrid";
      reasons.push(
        `Data must remain on campus (dataOnCampus = true), while peak demand (${peakRps} req/s, burst ratio ${burstRatio.toFixed(2)}×) ${exceedsSingleOnPrem ? `exceeds 1 private server's ${onPremEffectiveCapacity} req/s effective capacity` : "is highly bursty"} — Hybrid keeps sensitive data private and bursts compute to Public Cloud.`
      );
    } else {
      deploymentModel = "Private";
      reasons.push(
        `Data must remain on campus (dataOnCampus = true) and peak traffic (${peakRps} req/s, burst ratio ${burstRatio.toFixed(2)}×) fits steadily within private campus server capacity (${onPremEffectiveCapacity} req/s at 70% target).`
      );
    }
  } else if (input.sharedCommunity) {
    deploymentModel = "Community";
    reasons.push(
      `Workload is marked as shared across partner institutions (sharedCommunity = true) without strict single-campus residency, matching the Community Cloud model.`
    );
  } else {
    deploymentModel = "Public";
    reasons.push(
      `Data does not have to stay on campus (dataOnCampus = false), so Public Cloud minimizes upfront CapEx and provides pay-as-you-go elasticity.`
    );
  }

  return {
    serviceModel,
    deploymentModel,
    reasons,
    serviceTradeOffs: getServiceTradeOffs(serviceModel),
    deploymentTradeOffs: getDeploymentTradeOffs(deploymentModel),
  };
}
