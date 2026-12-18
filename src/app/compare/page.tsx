import { EmptyState } from "@/components/common/EmptyState";
import { StatusBadge } from "@/components/common/StatusBadge";

export default function ComparePage() {
  return (
    <div className="space-y-6">
      <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs">
        <div className="flex items-center gap-2">
          <StatusBadge label="Phase 5 Module" variant="warning" />
        </div>
        <h1 className="mt-2 text-2xl font-bold tracking-tight text-slate-900">
          Side-by-Side Scenario Comparison
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Compare inputs, recommended service/deployment models, monthly cost
          breakdowns, and elasticity metrics across any two saved scenarios.
        </p>
      </section>

      <EmptyState
        title="Comparison Picker Scheduled for Phase 5"
        description="Once Supabase PostgreSQL persistence is connected in Phase 5, this page will load saved scenarios and display side-by-side deltas."
        badge="Awaiting Phase 5 DB"
      />
    </div>
  );
}
