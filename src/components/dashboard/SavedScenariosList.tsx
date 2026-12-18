"use client";

import React from "react";
import Link from "next/link";
import { EmptyState } from "@/components/common/EmptyState";
import { ErrorAlert } from "@/components/common/ErrorAlert";
import { LoadingState } from "@/components/common/LoadingState";
import { StatusBadge } from "@/components/common/StatusBadge";
import type { SavedScenario } from "@/types/cloudwise";

export function SavedScenariosList({
  scenarios,
  isLoading,
  dbError,
}: {
  scenarios: SavedScenario[];
  isLoading: boolean;
  dbError: string | null;
}) {
  return (
    <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-base font-semibold text-slate-900">
            Saved Scenarios (Supabase PostgreSQL)
          </h2>
          <p className="text-xs text-slate-500">
            Shareable /scenario/&#123;id&#125; links persisted in cloud database
          </p>
        </div>
        <Link
          href="/compare"
          className="rounded-md border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100"
        >
          Compare Two Scenarios →
        </Link>
      </div>

      {isLoading ? (
        <LoadingState label="Fetching saved scenarios from Supabase..." />
      ) : dbError ? (
        <ErrorAlert
          title="Cloud Database Notice"
          message={dbError}
        />
      ) : scenarios.length === 0 ? (
        <EmptyState
          title="No Saved Scenarios Yet"
          description="Enter a Scenario Name in the form above and click 'Save Scenario' to persist a shareable link to Supabase."
          badge="Empty"
        />
      ) : (
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
          {scenarios.map((scenario) => {
            const cheapest = scenario.cost_breakdown.models.find(
              (m) => m.id === scenario.cost_breakdown.cheapestCloudModelId
            );
            return (
              <div
                key={scenario.id}
                className="flex flex-col justify-between rounded-lg border border-slate-200 bg-slate-50/60 p-4 space-y-3"
              >
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <StatusBadge
                      label={scenario.recommendation.serviceModel}
                      variant="info"
                    />
                    <StatusBadge
                      label={scenario.recommendation.deploymentModel}
                      variant="success"
                    />
                  </div>
                  <h3 className="text-sm font-semibold text-slate-900">
                    {scenario.name}
                  </h3>
                  <p className="text-xs text-slate-500">
                    {scenario.inputs.users.toLocaleString("en-IN")} users ·{" "}
                    {scenario.inputs.storageGb} GB storage ·{" "}
                    {scenario.inputs.dataOutGb} GB out
                  </p>
                  {cheapest ? (
                    <p className="text-xs font-medium text-slate-700">
                      Best Cloud: ₹
                      {cheapest.totalCostInr.toLocaleString("en-IN")}/mo (
                      {cheapest.label})
                    </p>
                  ) : null}
                </div>

                <div className="flex items-center justify-between border-t border-slate-200 pt-2.5 text-xs">
                  <span className="text-slate-400">
                    {new Date(scenario.created_at).toLocaleDateString("en-IN", {
                      day: "2-digit",
                      month: "short",
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </span>
                  <Link
                    href={`/scenario/${scenario.id}`}
                    className="font-semibold text-blue-600 hover:underline"
                  >
                    Open Share Link →
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
