import {
  compareScenarios,
  ScenarioDatabaseError,
  ScenarioNotFoundError,
  ScenarioValidationError,
  SupabaseConfigurationError,
} from "@/engines/scenarios";
import {
  badRequest,
  notFound,
  ok,
  serverError,
  serviceUnavailable,
} from "@/lib/utils/api-response";
import { scenarioIdSchema } from "@/lib/validation/workload.schema";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const idA = searchParams.get("a") ?? "";
    const idB = searchParams.get("b") ?? "";

    const parsedA = scenarioIdSchema.safeParse(idA);
    if (!parsedA.success) {
      return badRequest("Query parameter 'a' must be a valid UUID.", parsedA.error);
    }

    const parsedB = scenarioIdSchema.safeParse(idB);
    if (!parsedB.success) {
      return badRequest("Query parameter 'b' must be a valid UUID.", parsedB.error);
    }

    if (parsedA.data === parsedB.data) {
      return badRequest("Select two distinct scenario IDs to compare.");
    }

    const comparison = await compareScenarios(parsedA.data, parsedB.data);
    return ok(comparison);
  } catch (error) {
    if (error instanceof ScenarioValidationError) {
      return badRequest(error.message);
    }
    if (error instanceof ScenarioNotFoundError) {
      return notFound(error.message);
    }
    if (error instanceof SupabaseConfigurationError) {
      return serviceUnavailable(error.message);
    }
    if (error instanceof ScenarioDatabaseError) {
      return serverError(error.message);
    }
    return serverError("Unexpected error while comparing scenarios.");
  }
}
