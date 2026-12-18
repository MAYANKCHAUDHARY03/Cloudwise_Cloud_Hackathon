import type { ElasticOptionKey } from "@/config/cloudwise.config";
import type { ElasticitySimulationResult } from "@/types/cloudwise";
import { EngineNotImplementedError } from "@/engines/recommendation";

export interface ElasticitySimulationEngine {
  simulate(
    hourlyTraffic: number[],
    optionId: ElasticOptionKey
  ): ElasticitySimulationResult;
}

/**
 * Elasticity Simulation Engine boundary (Phase 3 foundation).
 * Deterministic 24-hour simulator (70% target utilisation, min=1, 1-hour scale-up
 * delay, and SLA breach tracking) will be implemented in Phase 4.
 */
export function simulateElasticity(
  _hourlyTraffic: number[],
  _optionId: ElasticOptionKey
): ElasticitySimulationResult {
  void _hourlyTraffic;
  void _optionId;
  throw new EngineNotImplementedError("Elasticity Simulation Engine", "Phase 4");
}
