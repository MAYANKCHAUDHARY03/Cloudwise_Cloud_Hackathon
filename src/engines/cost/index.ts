import type {
  CostComparisonResult,
  ElasticitySimulationResult,
  WorkloadInput,
} from "@/types/cloudwise";
import { EngineNotImplementedError } from "@/engines/recommendation";

export interface CostCalculationEngine {
  calculateMonthlyCosts(
    input: WorkloadInput,
    simulation?: ElasticitySimulationResult
  ): CostComparisonResult;
}

/**
 * Cost Calculation Engine boundary (Phase 3 foundation).
 * Full 30-day rate card math, Mixed Plan Optimizer, and Break-Even analysis
 * will be implemented in Phase 4.
 */
export function calculateMonthlyCosts(
  _input: WorkloadInput,
  _simulation?: ElasticitySimulationResult
): CostComparisonResult {
  void _input;
  void _simulation;
  throw new EngineNotImplementedError("Cost Calculation Engine", "Phase 4");
}
