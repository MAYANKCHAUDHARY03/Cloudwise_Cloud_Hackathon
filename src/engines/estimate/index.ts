import { calculateMonthlyCosts } from "@/engines/cost";
import { simulateElasticity } from "@/engines/elasticity";
import { recommendWorkloadModels } from "@/engines/recommendation";
import type { EstimateResponse, WorkloadInput } from "@/types/cloudwise";

/**
 * Orchestrates Recommendation (M2), Elasticity Simulation (M4), and
 * 30-Day Cost Comparison (M3) from a validated WorkloadInput.
 */
export function runWorkloadEstimate(input: WorkloadInput): EstimateResponse {
  const recommendation = recommendWorkloadModels(input);
  const elasticitySimulation = simulateElasticity(
    input.hourlyTraffic,
    input.elasticModel
  );
  const costComparison = calculateMonthlyCosts(input, elasticitySimulation);

  return {
    inputs: input,
    recommendation,
    costComparison,
    elasticitySimulation,
  };
}
