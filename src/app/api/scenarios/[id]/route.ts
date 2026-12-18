import { badRequest, notImplemented } from "@/lib/utils/api-response";
import { scenarioIdSchema } from "@/lib/validation/workload.schema";

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const parsed = scenarioIdSchema.safeParse(id);
  if (!parsed.success) {
    return badRequest("Invalid scenario ID format.", parsed.error);
  }

  return notImplemented(
    "Scenario retrieval by ID is scheduled for Phase 5 (Supabase integration)."
  );
}
