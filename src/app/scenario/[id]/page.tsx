import { EmptyState } from "@/components/common/EmptyState";
import { ErrorAlert } from "@/components/common/ErrorAlert";
import { scenarioIdSchema } from "@/lib/validation/workload.schema";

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
        <h1 className="text-xl font-bold text-slate-900">Saved Scenario</h1>
        <ErrorAlert
          title="Invalid Scenario ID"
          message={`"${id}" is not a valid scenario UUID.`}
        />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs">
        <h1 className="text-xl font-bold text-slate-900">
          Saved Scenario: <span className="font-mono text-base">{parsed.data}</span>
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Shareable scenario view backed by Supabase PostgreSQL.
        </p>
      </section>

      <EmptyState
        title="Scenario Persistence Scheduled for Phase 5"
        description="Database retrieval by scenario UUID will be enabled in Phase 5 after Supabase integration."
        badge="Awaiting Phase 5 DB"
      />
    </div>
  );
}
