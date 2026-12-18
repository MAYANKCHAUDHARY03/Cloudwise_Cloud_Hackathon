import { badRequest, notImplemented, serverError } from "@/lib/utils/api-response";
import { scenarioCreateSchema } from "@/lib/validation/workload.schema";

export async function GET() {
  return notImplemented(
    "Scenario listing endpoint is scheduled for Phase 5 (Supabase integration)."
  );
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

    return notImplemented(
      "Scenario payload validated. Persistence is scheduled for Phase 5 (Supabase integration)."
    );
  } catch {
    return serverError("Unexpected error while handling /api/scenarios.");
  }
}
