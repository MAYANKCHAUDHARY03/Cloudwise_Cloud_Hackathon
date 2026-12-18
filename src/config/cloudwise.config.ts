/**
 * Single Source of Truth for CloudWise (Problem 2)
 *
 * All system parameters and ABES Cloud rate card values are sourced verbatim from:
 * "Cloud Hackathon 2026 — Problem 2 CloudWise.pdf" (Page 1 & Page 2).
 *
 * Keeping every parameter here ensures zero duplication across engines/UI and
 * enables single-file live updates during the viva.
 */

export type IaasSizeKey = "small" | "medium" | "large";
export type ElasticOptionKey = "iaas_small" | "iaas_medium" | "iaas_large" | "paas";

export interface IaasTierSpec {
  readonly id: `iaas_${IaasSizeKey}`;
  readonly size: IaasSizeKey;
  readonly label: string;
  readonly vcpu: number;
  readonly ramGb: number;
  readonly hourlyRateInr: number;
  readonly capacityRps: number;
}

export interface WorkloadPreset {
  readonly id: string;
  readonly label: string;
  readonly description: string;
  readonly users: number;
  readonly storageGb: number;
  readonly dataOutGb: number;
  readonly needsOsControl: boolean;
  readonly dataOnCampus: boolean;
  readonly sharedCommunity: boolean;
  readonly elasticModel: ElasticOptionKey;
  readonly hourlyTraffic: readonly number[];
}

export const CLOUDWISE_CONFIG = {
  student: {
    name: "Mayank Chaudhary",
    rollNo: "2500320100699",
    branch: "CSE",
    year: 2,
    semester: "3rd Semester",
    section: "CSE 2",
    problemId: 2,
    problemName: "CloudWise",
  },
  systemParameters: {
    targetUtilisation: 0.7,
    minInstances: 1,
    scaleUpDelayHours: 1,
    daysPerMonth: 30,
    hoursPerMonth: 720,
    currency: "INR",
    currencySymbol: "₹",
  },
  rateCard: {
    iaas: {
      small: {
        id: "iaas_small",
        size: "small",
        label: "IaaS VM Small (2 vCPU, 4 GB)",
        vcpu: 2,
        ramGb: 4,
        hourlyRateInr: 4,
        capacityRps: 100,
      },
      medium: {
        id: "iaas_medium",
        size: "medium",
        label: "IaaS VM Medium (4 vCPU, 8 GB)",
        vcpu: 4,
        ramGb: 8,
        hourlyRateInr: 8,
        capacityRps: 200,
      },
      large: {
        id: "iaas_large",
        size: "large",
        label: "IaaS VM Large (8 vCPU, 16 GB)",
        vcpu: 8,
        ramGb: 16,
        hourlyRateInr: 16,
        capacityRps: 400,
      },
    } satisfies Record<IaasSizeKey, IaasTierSpec>,
    reservedIaaS: {
      discountFraction: 0.4,
      billedHoursPerMonth: 720,
    },
    paas: {
      id: "paas" as const,
      label: "PaaS App Instance",
      hourlyRateInr: 6,
      capacityRps: 150,
      scalingStep: 1,
    },
    saas: {
      id: "saas" as const,
      label: "SaaS Subscription",
      monthlyPerUserInr: 150,
      capacityLabel: "Unlimited",
    },
    onPremise: {
      id: "on_premise" as const,
      label: "On-Premise Server (= VM Large)",
      capexOneTimeInr: 240000,
      amortizationMonths: 36,
      monthlyPowerUpkeepInr: 3000,
      capacityRps: 400,
    },
    storagePerGbMonthInr: 2,
    dataTransferOutPerGbInr: 5,
  },
  presets: [
    {
      id: "college-erp",
      label: "College ERP",
      description: "Daytime academic portal with campus attendance and lab peaks.",
      users: 800,
      storageGb: 250,
      dataOutGb: 400,
      needsOsControl: false,
      dataOnCampus: true,
      sharedCommunity: false,
      elasticModel: "paas",
      hourlyTraffic: [
        15, 10, 10, 10, 15, 25, 60, 140, 260, 340, 380, 350,
        290, 320, 360, 330, 250, 180, 120, 90, 65, 45, 30, 20,
      ],
    },
    {
      id: "food-delivery",
      label: "Food Delivery",
      description: "Dual lunch and dinner spikes typical of campus/city delivery apps.",
      users: 1200,
      storageGb: 180,
      dataOutGb: 650,
      needsOsControl: false,
      dataOnCampus: false,
      sharedCommunity: false,
      elasticModel: "paas",
      hourlyTraffic: [
        30, 20, 15, 10, 15, 25, 45, 90, 140, 180, 240, 420,
        520, 460, 260, 180, 210, 290, 440, 600, 620, 480, 240, 90,
      ],
    },
    {
      id: "startup-saas-mvp",
      label: "Startup SaaS MVP",
      description: "Steady daytime B2B startup workload with custom runtime needs.",
      users: 150,
      storageGb: 100,
      dataOutGb: 200,
      needsOsControl: true,
      dataOnCampus: false,
      sharedCommunity: false,
      elasticModel: "iaas_medium",
      hourlyTraffic: [
        20, 20, 15, 15, 20, 35, 65, 110, 175, 220, 240, 235,
        210, 225, 230, 215, 185, 140, 95, 70, 50, 40, 30, 25,
      ],
    },
  ] satisfies readonly WorkloadPreset[],
} as const;
