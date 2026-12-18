import React from "react";
import Link from "next/link";
import { CostComparisonSection } from "@/components/charts/CostComparisonSection";
import { ElasticitySimulatorSection } from "@/components/charts/ElasticitySimulatorSection";
import { StatusBadge } from "@/components/common/StatusBadge";
import { RecommendationCard } from "@/components/dashboard/RecommendationCard";
import type { SavedScenario } from "@/types/cloudwise";

export function ScenarioReportView({ scenario }: { scenario: SavedScenario }) {
  return (
    <div className="space-y-6">
      <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <StatusBadge label="Saved Scenario" variant="info" />
              <span className="font-mono text-xs text-slate-400">
                {scenario.id}
              </span>
            </div>
            <h1 className="mt-2 text-2xl font-bold text-slate-900">
              {scenario.name}
            </h1>
            <p className="mt-1 text-xs text-slate-500">
              Saved on{" "}
              {new Date(scenario.created_at).toLocaleString("en-IN", {
                dateStyle: "medium",
                timeStyle: "short",
              })}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link
              href={`/compare?a=${scenario.id}`}
              className="rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100"
            >
              Compare With Another →
            </Link>
            <Link
              href="/"
              className="rounded-lg bg-blue-600 px-3.5 py-2 text-sm font-medium text-white hover:bg-blue-700"
            >
              New Analysis
            </Link>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3 border-t border-slate-100 pt-4 sm:grid-cols-5 text-xs">
          <div className="rounded-md bg-slate-50 p-2.5 border border-slate-200">
            <div className="text-slate-500">Users</div>
            <div className="mt-0.5 font-semibold text-slate-900">
              {scenario.inputs.users.toLocaleString("en-IN")}
            </div>
          </div>
          <div className="rounded-md bg-slate-50 p-2.5 border border-slate-200">
            <div className="text-slate-500">Storage</div>
            <div className="mt-0.5 font-semibold text-slate-900">
              {scenario.inputs.storageGb} GB
            </div>
          </div>
          <div className="rounded-md bg-slate-50 p-2.5 border border-slate-200">
            <div className="text-slate-500">Data Out</div>
            <div className="mt-0.5 font-semibold text-slate-900">
              {scenario.inputs.dataOutGb} GB
            </div>
          </div>
          <div className="rounded-md bg-slate-50 p-2.5 border border-slate-200">
            <div className="text-slate-500">OS Control</div>
            <div className="mt-0.5 font-semibold text-slate-900">
              {scenario.inputs.needsOsControl ? "Yes" : "No"}
            </div>
          </div>
          <div className="rounded-md bg-slate-50 p-2.5 border border-slate-200">
            <div className="text-slate-500">Data On Campus</div>
            <div className="mt-0.5 font-semibold text-slate-900">
              {scenario.inputs.dataOnCampus ? "Yes" : "No"}
            </div>
          </div>
        </div>
      </section>

      <RecommendationCard recommendation={scenario.recommendation} />
      <CostComparisonSection costComparison={scenario.cost_breakdown} />
      <ElasticitySimulatorSection simulation={scenario.simulation} />
    </div>
  );
}
