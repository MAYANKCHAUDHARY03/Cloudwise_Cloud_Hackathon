import { runWorkloadEstimate } from "@/engines/estimate";
import { badRequest, ok, serverError } from "@/lib/utils/api-response";
import { workloadInputSchema } from "@/lib/validation/workload.schema";

export async function POST(request: Request) {
  try {
    const rawBody: unknown = await request.json().catch(() => null);
    if (!rawBody || typeof rawBody !== "object") {
      return badRequest("Request body must be valid JSON.");
    }

    const parsed = workloadInputSchema.safeParse(rawBody);
    if (!parsed.success) {
      return badRequest("Workload input validation failed.", parsed.error);
    }

    const result = runWorkloadEstimate(parsed.data);
    return ok(result);
  } catch {
    return serverError("Unexpected error while estimating workload.");
  }
}
