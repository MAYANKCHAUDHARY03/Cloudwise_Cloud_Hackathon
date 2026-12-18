import { CLOUDWISE_CONFIG } from "@/config/cloudwise.config";
import { ok } from "@/lib/utils/api-response";

export const dynamic = "force-dynamic";

export async function GET() {
  return ok({
    student: {
      rollNo: CLOUDWISE_CONFIG.student.rollNo,
      problemId: CLOUDWISE_CONFIG.student.problemId,
      problemName: CLOUDWISE_CONFIG.student.problemName,
    },
    systemParameters: CLOUDWISE_CONFIG.systemParameters,
    rateCard: CLOUDWISE_CONFIG.rateCard,
    presets: CLOUDWISE_CONFIG.presets,
  });
}
