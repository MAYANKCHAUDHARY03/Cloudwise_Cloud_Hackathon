import type { RecommendationResult, WorkloadInput } from "@/types/cloudwise";

export interface RecommendationEngine {
  recommend(input: WorkloadInput): RecommendationResult;
}

export class EngineNotImplementedError extends Error {
  constructor(engineName: string, phaseTarget: string) {
    super(`${engineName} logic is scheduled for ${phaseTarget}.`);
    this.name = "EngineNotImplementedError";
  }
}

/**
 * Recommendation Engine boundary (Phase 3 foundation).
 * Full deterministic Service & Deployment Model rules will be implemented in Phase 4.
 */
export function recommendWorkloadModels(
  _input: WorkloadInput
): RecommendationResult {
  void _input;
  throw new EngineNotImplementedError("Recommendation Engine", "Phase 4");
}
