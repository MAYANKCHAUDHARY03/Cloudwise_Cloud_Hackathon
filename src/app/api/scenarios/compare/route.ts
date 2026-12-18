import { badRequest, notImplemented } from "@/lib/utils/api-response";
import { scenarioIdSchema } from "@/lib/validation/workload.schema";

export async function GET(request: Request) {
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

  return notImplemented(
    "Side-by-side scenario comparison is scheduled for Phase 5 (Supabase integration)."
  );
}
