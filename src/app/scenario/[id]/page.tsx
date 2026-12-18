import Link from "next/link";
import { ErrorAlert } from "@/components/common/ErrorAlert";
import { ScenarioReportView } from "@/components/dashboard/ScenarioReportView";
import {
  getScenarioById,
  ScenarioDatabaseError,
  ScenarioValidationError,
  SupabaseConfigurationError,
} from "@/engines/scenarios";
import { scenarioIdSchema } from "@/lib/validation/workload.schema";
import type { SavedScenario } from "@/types/cloudwise";

export const dynamic = "force-dynamic";

export default async function ScenarioDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const parsed = scenarioIdSchema.safeParse(id);

  if (!parsed.success) {
    return (
      <div className="space-y-4">
        <ErrorAlert
          title="Invalid Scenario ID"
          message={`"${id}" is not a valid scenario UUID.`}
        />
        <Link href="/" className="text-sm font-medium text-blue-600 hover:underline">
          ← Return to CloudWise Advisor
        </Link>
      </div>
    );
  }

  let scenario: SavedScenario | null = null;
  let errorTitle = "";
  let errorMessage: string | null = null;

  try {
    scenario = await getScenarioById(parsed.data);
    if (!scenario) {
      errorTitle = "Scenario Not Found";
      errorMessage = `No saved scenario exists with ID "${parsed.data}".`;
    }
  } catch (error) {
    errorTitle = "Unable to Load Scenario";
    errorMessage =
      error instanceof SupabaseConfigurationError ||
      error instanceof ScenarioValidationError ||
      error instanceof ScenarioDatabaseError
        ? error.message
        : "Unexpected error while loading saved scenario.";
  }

  if (errorMessage || !scenario) {
    return (
      <div className="space-y-4">
        <ErrorAlert
          title={errorTitle || "Scenario Unavailable"}
          message={errorMessage ?? "Unable to display scenario."}
        />
        <Link href="/" className="text-sm font-medium text-blue-600 hover:underline">
          ← Return to CloudWise Advisor
        </Link>
      </div>
    );
  }

  return <ScenarioReportView scenario={scenario} />;
}
