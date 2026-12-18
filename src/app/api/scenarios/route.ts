import {
  listScenarios,
  saveScenario,
  ScenarioDatabaseError,
  ScenarioValidationError,
  SupabaseConfigurationError,
} from "@/engines/scenarios";
import {
  badRequest,
  created,
  ok,
  serverError,
  serviceUnavailable,
} from "@/lib/utils/api-response";
import { scenarioCreateSchema } from "@/lib/validation/workload.schema";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const scenarios = await listScenarios();
    return ok({ scenarios });
  } catch (error) {
    if (error instanceof SupabaseConfigurationError) {
      return serviceUnavailable(error.message);
    }
    if (error instanceof ScenarioDatabaseError) {
      return serverError(error.message);
    }
    return serverError("Unexpected error while fetching saved scenarios.");
  }
}

export async function POST(request: Request) {
  try {
    const rawBody: unknown = await request.json().catch(() => null);
    if (!rawBody || typeof rawBody !== "object") {
      return badRequest("Request body must be valid JSON.");
    }

    const parsed = scenarioCreateSchema.safeParse(rawBody);
    if (!parsed.success) {
      return badRequest("Scenario payload validation failed.", parsed.error);
    }

    const scenario = await saveScenario(parsed.data.name, parsed.data);
    return created({
      id: scenario.id,
      shareUrl: `/scenario/${scenario.id}`,
      scenario,
    });
  } catch (error) {
    if (error instanceof ScenarioValidationError) {
      return badRequest(error.message);
    }
    if (error instanceof SupabaseConfigurationError) {
      return serviceUnavailable(error.message);
    }
    if (error instanceof ScenarioDatabaseError) {
      return serverError(error.message);
    }
    return serverError("Unexpected error while saving scenario.");
  }
}
