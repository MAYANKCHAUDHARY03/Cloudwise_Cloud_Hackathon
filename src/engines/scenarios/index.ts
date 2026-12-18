import type { SavedScenario, WorkloadInput } from "@/types/cloudwise";
import { EngineNotImplementedError } from "@/engines/recommendation";

export interface ScenarioComparisonResult {
  scenarioA: SavedScenario;
  scenarioB: SavedScenario;
}

export interface ScenarioManagementEngine {
  saveScenario(name: string, input: WorkloadInput): Promise<SavedScenario>;
  listScenarios(): Promise<SavedScenario[]>;
  getScenarioById(id: string): Promise<SavedScenario | null>;
  compareScenarios(idA: string, idB: string): Promise<ScenarioComparisonResult | null>;
}

/**
 * Scenario Management Engine boundary (Phase 3 foundation).
 * Supabase PostgreSQL persistence and comparison logic will be implemented in Phase 5.
 */
export async function saveScenario(
  _name: string,
  _input: WorkloadInput
): Promise<SavedScenario> {
  void _name;
  void _input;
  throw new EngineNotImplementedError("Scenario Management Engine", "Phase 5");
}

export async function listScenarios(): Promise<SavedScenario[]> {
  throw new EngineNotImplementedError("Scenario Management Engine", "Phase 5");
}

export async function getScenarioById(
  _id: string
): Promise<SavedScenario | null> {
  void _id;
  throw new EngineNotImplementedError("Scenario Management Engine", "Phase 5");
}

export async function compareScenarios(
  _idA: string,
  _idB: string
): Promise<ScenarioComparisonResult | null> {
  void _idA;
  void _idB;
  throw new EngineNotImplementedError("Scenario Management Engine", "Phase 5");
}
