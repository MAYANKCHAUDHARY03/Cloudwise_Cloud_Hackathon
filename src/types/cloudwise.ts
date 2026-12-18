import type { ElasticOptionKey, IaasSizeKey } from "@/config/cloudwise.config";

export type ServiceModel = "IaaS" | "PaaS" | "SaaS";
export type DeploymentModel = "Public" | "Private" | "Hybrid" | "Community";

export interface WorkloadInput {
  name?: string;
  users: number;
  hourlyTraffic: number[];
  storageGb: number;
  dataOutGb: number;
  needsOsControl: boolean;
  dataOnCampus: boolean;
  sharedCommunity: boolean;
  elasticModel: ElasticOptionKey;
}

export interface RecommendationResult {
  serviceModel: ServiceModel;
  deploymentModel: DeploymentModel;
  reasons: string[];
}

export interface MonthlyCostRow {
  id: string;
  label: string;
  category: "iaas_ondemand" | "iaas_reserved" | "paas" | "saas" | "on_premise";
  computeCostInr: number;
  storageCostInr: number;
  transferCostInr: number;
  totalCostInr: number;
  notes?: string;
}

export interface MixedPlanResult {
  vmSize: IaasSizeKey;
  optimalReservedCount: number;
  peakInstances: number;
  monthlyComputeCostInr: number;
  monthlyTotalCostInr: number;
  savingsVsOnDemandInr: number;
}

export interface BreakEvenPoint {
  month: number;
  onPremCumulativeInr: number;
  cloudCumulativeInr: number;
}

export interface BreakEvenResult {
  referenceCloudModelLabel: string;
  breakEvenMonth: number | null;
  onPremUpfrontInr: number;
  series: BreakEvenPoint[];
}

export interface CostComparisonResult {
  currency: string;
  daysPerMonth: number;
  hoursPerMonth: number;
  models: MonthlyCostRow[];
  cheapestCloudModelId: string;
  mixedPlan: MixedPlanResult;
  breakEven: BreakEvenResult;
}

export interface HourlyElasticityPoint {
  hour: number;
  trafficRps: number;
  neededInstances: number;
  activeInstances: number;
  fixedPeakInstances: number;
  utilisationPercent: number;
  isSlaBreach: boolean;
  isHardOverload: boolean;
}

export interface ElasticitySimulationResult {
  optionId: ElasticOptionKey;
  optionLabel: string;
  capacityPerInstanceRps: number;
  effectiveCapacityRps: number;
  targetUtilisation: number;
  minInstances: number;
  scaleUpDelayHours: number;
  fixedPeakInstances: number;
  fixedMonthlyComputeCostInr: number;
  elasticMonthlyComputeCostInr: number;
  monthlySavingsInr: number;
  overProvisioningWastePercent: number;
  slaBreachHours: number[];
  hourly: HourlyElasticityPoint[];
}

export interface EstimateResponse {
  inputs: WorkloadInput;
  recommendation: RecommendationResult;
  costComparison: CostComparisonResult;
  elasticitySimulation: ElasticitySimulationResult;
}

export interface SavedScenario {
  id: string;
  name: string;
  inputs: WorkloadInput;
  recommendation: RecommendationResult;
  cost_breakdown: CostComparisonResult;
  simulation: ElasticitySimulationResult;
  created_at: string;
}

export interface HealthResponse {
  roll_no: string;
  problem: number;
  commit: string;
}
