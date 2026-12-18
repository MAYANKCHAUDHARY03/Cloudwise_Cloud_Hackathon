import {
  getScenarioById,
  ScenarioDatabaseError,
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

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const parsed = scenarioIdSchema.safeParse(id);
    if (!parsed.success) {
      return badRequest("Invalid scenario ID format.", parsed.error);
    }

    const scenario = await getScenarioById(parsed.data);
    if (!scenario) {
      return notFound("Scenario not found.");
    }

    return ok({ scenario });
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
    return serverError("Unexpected error while retrieving scenario.");
  }
}
