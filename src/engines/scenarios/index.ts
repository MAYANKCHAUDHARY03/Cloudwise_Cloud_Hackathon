import type { SupabaseClient } from "@supabase/supabase-js";
import { z } from "zod";
import { runWorkloadEstimate } from "@/engines/estimate";
import {
  createSupabaseServerClient,
  SupabaseConfigurationError,
} from "@/lib/supabase/server";
import {
  scenarioIdSchema,
  workloadInputSchema,
} from "@/lib/validation/workload.schema";
import type {
  ScenarioComparisonDeltas,
  ScenarioComparisonResult,
  SavedScenario,
  WorkloadInput,
} from "@/types/cloudwise";

export class ScenarioValidationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "ScenarioValidationError";
  }
}

export class ScenarioNotFoundError extends Error {
  constructor(message = "Scenario not found.") {
    super(message);
    this.name = "ScenarioNotFoundError";
  }
}

export class ScenarioDatabaseError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "ScenarioDatabaseError";
  }
}

const storedRecommendationSchema = z.object({
  serviceModel: z.enum(["IaaS", "PaaS", "SaaS"]),
  deploymentModel: z.enum(["Public", "Private", "Hybrid", "Community"]),
  reasons: z.array(z.string()),
  serviceTradeOffs: z.object({
    advantages: z.array(z.string()),
    limitations: z.array(z.string()),
  }),
  deploymentTradeOffs: z.object({
    advantages: z.array(z.string()),
    limitations: z.array(z.string()),
  }),
});

const storedCostRowSchema = z.object({
  id: z.string(),
  label: z.string(),
  category: z.enum([
    "iaas_ondemand",
    "iaas_reserved",
    "paas",
    "saas",
    "on_premise",
  ]),
  computeCostInr: z.number(),
  storageCostInr: z.number(),
  transferCostInr: z.number(),
  totalCostInr: z.number(),
  notes: z.string().optional(),
});

const storedCostComparisonSchema = z.object({
  currency: z.string(),
  daysPerMonth: z.number(),
  hoursPerMonth: z.number(),
  models: z.array(storedCostRowSchema).min(1),
  cheapestCloudModelId: z.string(),
});

const storedSimulationSchema = z.object({
  optionId: z.enum(["iaas_small", "iaas_medium", "iaas_large", "paas"]),
  optionLabel: z.string(),
  capacityPerInstanceRps: z.number(),
  effectiveCapacityRps: z.number(),
  targetUtilisation: z.number(),
  minInstances: z.number(),
  scaleUpDelayHours: z.number(),
  fixedPeakInstances: z.number(),
  fixedDailyInstanceHours: z.number(),
  elasticDailyInstanceHours: z.number(),
  fixedMonthlyComputeCostInr: z.number(),
  elasticMonthlyComputeCostInr: z.number(),
  monthlySavingsInr: z.number(),
  overProvisioningWastePercent: z.number(),
  slaBreachHours: z.array(z.number()),
  hardOverloadHours: z.array(z.number()),
  hourly: z
    .array(
      z.object({
        hour: z.number(),
        trafficRps: z.number(),
        neededInstances: z.number(),
        activeInstances: z.number(),
        fixedPeakInstances: z.number(),
        utilisationPercent: z.number(),
        scalingEvent: z.enum([
          "steady",
          "scale_up_queued",
          "scale_up_ready",
          "scale_down",
        ]),
        isSlaBreach: z.boolean(),
        isHardOverload: z.boolean(),
      })
    )
    .length(24),
});

const storedScenarioRowSchema = z.object({
  id: scenarioIdSchema,
  name: z.string().min(1),
  inputs: workloadInputSchema,
  recommendation: storedRecommendationSchema,
  cost_breakdown: storedCostComparisonSchema,
  simulation: storedSimulationSchema,
  created_at: z.string().min(1),
});

function validateStoredScenario(row: unknown): SavedScenario {
  const parsed = storedScenarioRowSchema.safeParse(row);
  if (!parsed.success) {
    throw new ScenarioDatabaseError(
      "Saved scenario record in database failed integrity validation."
    );
  }
  return parsed.data;
}

function resolveClient(client?: SupabaseClient): SupabaseClient {
  return client ?? createSupabaseServerClient();
}

function round2(value: number): number {
  return Math.round(value * 100) / 100;
}

function getCheapestCloudTotal(scenario: SavedScenario): number {
  const match = scenario.cost_breakdown.models.find(
    (m) => m.id === scenario.cost_breakdown.cheapestCloudModelId
  );
  if (match) return match.totalCostInr;
  const cloudModels = scenario.cost_breakdown.models.filter(
    (m) => m.category !== "on_premise"
  );
  return Math.min(...cloudModels.map((m) => m.totalCostInr));
}

function getOnPremTotal(scenario: SavedScenario): number {
  const match = scenario.cost_breakdown.models.find(
    (m) => m.category === "on_premise"
  );
  return match ? match.totalCostInr : 0;
}

/**
 * Computes Recommendation, Cost Breakdown, and Elasticity Simulation server-side
 * and persists the scenario in Supabase PostgreSQL.
 */
export async function saveScenario(
  name: string,
  input: WorkloadInput,
  client?: SupabaseClient
): Promise<SavedScenario> {
  const trimmedName = name.trim();
  if (!trimmedName || trimmedName.length > 120) {
    throw new ScenarioValidationError(
      "Scenario name must be between 1 and 120 characters."
    );
  }

  const estimate = runWorkloadEstimate({ ...input, name: trimmedName });
  const supabase = resolveClient(client);

  const { data, error } = await supabase
    .from("scenarios")
    .insert({
      name: trimmedName,
      inputs: estimate.inputs,
      recommendation: estimate.recommendation,
      cost_breakdown: estimate.costComparison,
      simulation: estimate.elasticitySimulation,
    })
    .select("*")
    .single();

  if (error) {
    throw new ScenarioDatabaseError(`Failed to save scenario: ${error.message}`);
  }

  return validateStoredScenario(data);
}

/**
 * Lists the most recent saved scenarios (up to 50) from Supabase PostgreSQL.
 */
export async function listScenarios(
  client?: SupabaseClient
): Promise<SavedScenario[]> {
  const supabase = resolveClient(client);

  const { data, error } = await supabase
    .from("scenarios")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(50);

  if (error) {
    throw new ScenarioDatabaseError(
      `Failed to fetch saved scenarios: ${error.message}`
    );
  }

  if (!Array.isArray(data)) {
    return [];
  }

  const valid: SavedScenario[] = [];
  for (const row of data) {
    const parsed = storedScenarioRowSchema.safeParse(row);
    if (parsed.success) {
      valid.push(parsed.data);
    }
  }
  return valid;
}

/**
 * Retrieves a single saved scenario by UUID.
 */
export async function getScenarioById(
  id: string,
  client?: SupabaseClient
): Promise<SavedScenario | null> {
  const parsedId = scenarioIdSchema.safeParse(id);
  if (!parsedId.success) {
    throw new ScenarioValidationError("Scenario ID must be a valid UUID.");
  }

  const supabase = resolveClient(client);
  const { data, error } = await supabase
    .from("scenarios")
    .select("*")
    .eq("id", parsedId.data)
    .maybeSingle();

  if (error) {
    throw new ScenarioDatabaseError(
      `Failed to fetch scenario: ${error.message}`
    );
  }

  if (!data) {
    return null;
  }

  return validateStoredScenario(data);
}

/**
 * Retrieves two distinct saved scenarios and computes comparison deltas (B - A).
 */
export async function compareScenarios(
  idA: string,
  idB: string,
  client?: SupabaseClient
): Promise<ScenarioComparisonResult> {
  const parsedA = scenarioIdSchema.safeParse(idA);
  const parsedB = scenarioIdSchema.safeParse(idB);

  if (!parsedA.success || !parsedB.success) {
    throw new ScenarioValidationError(
      "Both scenario IDs must be valid UUIDs."
    );
  }

  if (parsedA.data === parsedB.data) {
    throw new ScenarioValidationError(
      "Select two distinct scenarios to compare."
    );
  }

  const supabase = resolveClient(client);
  const { data, error } = await supabase
    .from("scenarios")
    .select("*")
    .in("id", [parsedA.data, parsedB.data]);

  if (error) {
    throw new ScenarioDatabaseError(
      `Failed to load scenarios for comparison: ${error.message}`
    );
  }

  const rows = Array.isArray(data) ? data : [];
  const rawA = rows.find((r) => r && typeof r === "object" && "id" in r && r.id === parsedA.data);
  const rawB = rows.find((r) => r && typeof r === "object" && "id" in r && r.id === parsedB.data);

  if (!rawA || !rawB) {
    throw new ScenarioNotFoundError(
      "One or both selected scenarios could not be found."
    );
  }

  const scenarioA = validateStoredScenario(rawA);
  const scenarioB = validateStoredScenario(rawB);

  const deltas: ScenarioComparisonDeltas = {
    cheapestCloudDeltaInr: round2(
      getCheapestCloudTotal(scenarioB) - getCheapestCloudTotal(scenarioA)
    ),
    onPremDeltaInr: round2(getOnPremTotal(scenarioB) - getOnPremTotal(scenarioA)),
    elasticSavingsDeltaInr: round2(
      scenarioB.simulation.monthlySavingsInr -
        scenarioA.simulation.monthlySavingsInr
    ),
    wastePercentDelta: round2(
      scenarioB.simulation.overProvisioningWastePercent -
        scenarioA.simulation.overProvisioningWastePercent
    ),
    slaBreachCountDelta:
      scenarioB.simulation.slaBreachHours.length -
      scenarioA.simulation.slaBreachHours.length,
  };

  return { scenarioA, scenarioB, deltas };
}

export { SupabaseConfigurationError };
