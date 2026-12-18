import React from "react";
import Link from "next/link";
import { CLOUDWISE_CONFIG } from "@/config/cloudwise.config";
import { EmptyState } from "@/components/common/EmptyState";
import { StatusBadge } from "@/components/common/StatusBadge";

export function DashboardOverview() {
  const { systemParameters, rateCard, presets } = CLOUDWISE_CONFIG;

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="max-w-2xl space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <StatusBadge label="Phase 3 Foundation" variant="info" />
              <StatusBadge label="Problem 2 · CloudWise" variant="neutral" />
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">
              Cloud Service-Model &amp; Cost Advisor
            </h1>
            <p className="text-sm leading-relaxed text-slate-600">
              Analyze startup and campus workloads against the official ABES Cloud
              rate card. Compare IaaS, PaaS, SaaS, and On-Premise models, simulate
              24-hour elastic scaling, and persist shareable scenarios.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link
              href="/how-we-decide"
              className="rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              View Decision Rules &amp; Rate Card
            </Link>
            <Link
              href="/compare"
              className="rounded-lg border border-slate-200 bg-slate-900 px-3.5 py-2 text-sm font-medium text-white hover:bg-slate-800"
            >
              Compare Scenarios
            </Link>
          </div>
        </div>

        {/* Live Official System Parameters from single config */}
        <div className="mt-5 grid grid-cols-2 gap-3 border-t border-slate-100 pt-5 sm:grid-cols-4">
          <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
            <div className="text-xs font-medium text-slate-500">
              Target Utilisation
            </div>
            <div className="mt-1 text-lg font-semibold text-slate-900">
              {Math.round(systemParameters.targetUtilisation * 100)}%
            </div>
          </div>
          <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
            <div className="text-xs font-medium text-slate-500">
              Minimum Instances
            </div>
            <div className="mt-1 text-lg font-semibold text-slate-900">
              {systemParameters.minInstances} / hour
            </div>
          </div>
          <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
            <div className="text-xs font-medium text-slate-500">
              Scale-Up Delay
            </div>
            <div className="mt-1 text-lg font-semibold text-slate-900">
              {systemParameters.scaleUpDelayHours} hour
            </div>
          </div>
          <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
            <div className="text-xs font-medium text-slate-500">
              Billing Cycle
            </div>
            <div className="mt-1 text-lg font-semibold text-slate-900">
              {systemParameters.daysPerMonth} days ({systemParameters.hoursPerMonth}h)
            </div>
          </div>
        </div>
      </section>

      {/* Main 2x2 Structural Modules Grid */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* 1. Workload Advisor */}
        <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs">
          <div className="mb-4 flex items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-semibold text-slate-900">
                1. Workload Advisor
              </h2>
              <p className="text-xs text-slate-500">
                Inputs, presets ({presets.map((p) => p.label).join(", ")}), and
                Service/Deployment recommendation
              </p>
            </div>
            <StatusBadge label="Phase 4" variant="warning" />
          </div>
          <EmptyState
            title="Workload Form &amp; Recommendation Engine Ready for Phase 4"
            description="No simulated recommendations are shown yet. In Phase 4, this panel will connect the Zod-validated workload form and presets to the deterministic Recommendation Engine (IaaS / PaaS / SaaS and Public / Private / Hybrid / Community)."
            badge="Awaiting Phase 4 Engine"
          />
        </section>

        {/* 2. Monthly Cost Comparison */}
        <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs">
          <div className="mb-4 flex items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-semibold text-slate-900">
                2. Monthly Cost Comparison (30 Days)
              </h2>
              <p className="text-xs text-slate-500">
                Compute, Storage ({systemParameters.currencySymbol}
                {rateCard.storagePerGbMonthInr}/GB-mo), and Data Transfer Out (
                {systemParameters.currencySymbol}
                {rateCard.dataTransferOutPerGbInr}/GB)
              </p>
            </div>
            <StatusBadge label="Phase 4" variant="warning" />
          </div>
          <EmptyState
            title="Cost Comparison Engine Ready for Phase 4"
            description="No placeholder currency figures are displayed. In Phase 4, this section will calculate 30-day costs across On-Demand IaaS, Reserved IaaS (40% off / 720h), PaaS, SaaS, and On-Premise using src/config/cloudwise.config.ts."
            badge="Awaiting Phase 4 Engine"
          />
        </section>

        {/* 3. Elasticity Simulator */}
        <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs">
          <div className="mb-4 flex items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-semibold text-slate-900">
                3. 24-Hour Elasticity Simulator
              </h2>
              <p className="text-xs text-slate-500">
                Active vs. fixed-peak instances, waste %, savings, and 1-hour delay
                SLA breaches
              </p>
            </div>
            <StatusBadge label="Phase 4 &amp; 6" variant="warning" />
          </div>
          <EmptyState
            title="Elasticity Simulation &amp; Recharts Canvas Ready"
            description="No mock traffic chart is rendered in Phase 3. In Phase 4 and Phase 6, this panel will run the deterministic 24-hour state machine and visualize active vs. peak instances and SLA breach hours."
            badge="Awaiting Phase 4 & 6"
          />
        </section>

        {/* 4. Saved Scenarios */}
        <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs">
          <div className="mb-4 flex items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-semibold text-slate-900">
                4. Saved Scenarios &amp; Cloud Persistence
              </h2>
              <p className="text-xs text-slate-500">
                Supabase PostgreSQL storage, shareable /scenario/&#123;id&#125; links,
                and side-by-side compare
              </p>
            </div>
            <StatusBadge label="Phase 5" variant="warning" />
          </div>
          <EmptyState
            title="Supabase Database Integration Scheduled for Phase 5"
            description="Server-side Supabase scaffolding is configured in src/lib/supabase/server.ts. Saved scenarios and shareable /scenario/{id} pages will go live once the Supabase schema is provisioned in Phase 5."
            badge="Awaiting Phase 5 DB"
          />
        </section>
      </div>
    </div>
  );
}
