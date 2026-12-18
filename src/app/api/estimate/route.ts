import { badRequest, notImplemented, serverError } from "@/lib/utils/api-response";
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

    return notImplemented(
      "Workload validated successfully. Estimation engines are scheduled for Phase 4."
    );
  } catch {
    return serverError("Unexpected error while handling /api/estimate.");
  }
}
