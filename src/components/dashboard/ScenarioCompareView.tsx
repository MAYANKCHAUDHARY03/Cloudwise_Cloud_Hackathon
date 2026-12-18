"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { EmptyState } from "@/components/common/EmptyState";
import { ErrorAlert } from "@/components/common/ErrorAlert";
import { LoadingState } from "@/components/common/LoadingState";
import { StatusBadge } from "@/components/common/StatusBadge";
import type { SavedScenario, ScenarioComparisonResult } from "@/types/cloudwise";

function formatInr(amount: number): string {
  return `₹${amount.toLocaleString("en-IN", {
    minimumFractionDigits: amount % 1 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  })}`;
}

export function ScenarioCompareView({
  initialA = "",
  initialB = "",
}: {
  initialA?: string;
  initialB?: string;
}) {
  const [scenarios, setScenarios] = useState<SavedScenario[]>([]);
  const [isLoadingList, setIsLoadingList] = useState(true);
  const [listError, setListError] = useState<string | null>(null);

  const [idA, setIdA] = useState(initialA);
  const [idB, setIdB] = useState(initialB);

  const [comparison, setComparison] = useState<ScenarioComparisonResult | null>(
    null
  );
  const [isComparing, setIsComparing] = useState(false);
  const [compareError, setCompareError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    async function fetchList() {
      try {
        const res = await fetch("/api/scenarios");
        const data = await res.json();
        if (!active) return;
        if (!res.ok) {
          setListError(data.error ?? "Unable to load saved scenarios.");
          return;
        }
        const rows = (data.scenarios ?? []) as SavedScenario[];
        setScenarios(rows);
        const nextA = initialA || rows[0]?.id || "";
        const nextB = initialB || rows[1]?.id || "";
        if (!initialA && rows[0]) setIdA(rows[0].id);
        if (!initialB && rows[1]) setIdB(rows[1].id);
        if (nextA && nextB && nextA !== nextB) {
          const cmpRes = await fetch(
            `/api/scenarios/compare?a=${encodeURIComponent(nextA)}&b=${encodeURIComponent(nextB)}`
          );
          const cmpData = await cmpRes.json();
          if (active && cmpRes.ok) {
            setComparison(cmpData as ScenarioComparisonResult);
          }
        }
      } catch {
        if (active) setListError("Network error while fetching saved scenarios.");
      } finally {
        if (active) setIsLoadingList(false);
      }
    }
    void fetchList();
    return () => {
      active = false;
    };
  }, [initialA, initialB]);

  const runCompare = useCallback(async (a: string, b: string) => {
    if (!a || !b) {
      setCompareError("Select two saved scenarios to compare.");
      return;
    }
    if (a === b) {
      setCompareError("Please select two different scenarios.");
      return;
    }

    setIsComparing(true);
    setCompareError(null);
    try {
      const res = await fetch(
        `/api/scenarios/compare?a=${encodeURIComponent(a)}&b=${encodeURIComponent(b)}`
      );
      const data = await res.json();
      if (!res.ok) {
        setCompareError(data.error ?? "Failed to compare scenarios.");
        setComparison(null);
        return;
      }
      setComparison(data as ScenarioComparisonResult);
    } catch {
      setCompareError("Network error while comparing scenarios.");
    } finally {
      setIsComparing(false);
    }
  }, []);

  const renderScenarioMetricColumn = (s: SavedScenario) => {
    const cheapest = s.cost_breakdown.models.find(
      (m) => m.id === s.cost_breakdown.cheapestCloudModelId
    );
    const onPrem = s.cost_breakdown.models.find(
      (m) => m.category === "on_premise"
    );
    return {
      cheapest,
      onPrem,
    };
  };

  return (
    <div className="space-y-6">
      <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">
              Side-by-Side Scenario Comparison
            </h1>
            <p className="text-sm text-slate-600">
              Select two persisted scenarios from Supabase PostgreSQL to compare
              workloads, architecture, monthly costs, and elasticity.
            </p>
          </div>
          <Link
            href="/"
            className="rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100"
          >
            ← Back to Advisor
          </Link>
        </div>

        {isLoadingList ? (
          <LoadingState label="Loading saved scenarios..." />
        ) : listError ? (
          <ErrorAlert title="Cloud Database Notice" message={listError} />
        ) : scenarios.length < 2 ? (
          <EmptyState
            title="At Least Two Saved Scenarios Required"
            description={`Currently ${scenarios.length} saved scenario(s) found. Save at least two scenarios from the main dashboard to compare them side by side.`}
            badge="Need 2 Scenarios"
          />
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3 items-end">
            <label className="block text-xs font-medium text-slate-700">
              Scenario A
              <select
                value={idA}
                onChange={(e) => setIdA(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
              >
                <option value="">Select Scenario A</option>
                {scenarios.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name} ({s.recommendation.serviceModel} /{" "}
                    {s.recommendation.deploymentModel})
                  </option>
                ))}
              </select>
            </label>

            <label className="block text-xs font-medium text-slate-700">
              Scenario B
              <select
                value={idB}
                onChange={(e) => setIdB(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
              >
                <option value="">Select Scenario B</option>
                {scenarios.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name} ({s.recommendation.serviceModel} /{" "}
                    {s.recommendation.deploymentModel})
                  </option>
                ))}
              </select>
            </label>

            <button
              type="button"
              disabled={isComparing}
              onClick={() => void runCompare(idA, idB)}
              className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
            >
              {isComparing ? "Comparing..." : "Compare Selected"}
            </button>
          </div>
        )}
      </section>

      {compareError ? (
        <ErrorAlert title="Comparison Error" message={compareError} />
      ) : null}

      {comparison ? (
        <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-base font-semibold text-slate-900">
              Comparison Matrix (Delta = Scenario B − Scenario A)
            </h2>
            <StatusBadge label="Persisted DB Records" variant="success" />
          </div>

          {(() => {
            const a = comparison.scenarioA;
            const b = comparison.scenarioB;
            const ma = renderScenarioMetricColumn(a);
            const mb = renderScenarioMetricColumn(b);
            const peakA = Math.max(...a.inputs.hourlyTraffic);
            const peakB = Math.max(...b.inputs.hourlyTraffic);

            const rows: Array<{
              metric: string;
              valA: string;
              valB: string;
              delta: string;
              highlight?: boolean;
            }> = [
              {
                metric: "Users",
                valA: a.inputs.users.toLocaleString("en-IN"),
                valB: b.inputs.users.toLocaleString("en-IN"),
                delta: `${b.inputs.users - a.inputs.users >= 0 ? "+" : ""}${b.inputs.users - a.inputs.users}`,
              },
              {
                metric: "Peak Traffic (req/s)",
                valA: `${peakA} req/s`,
                valB: `${peakB} req/s`,
                delta: `${peakB - peakA >= 0 ? "+" : ""}${peakB - peakA} req/s`,
              },
              {
                metric: "Storage / Data Out",
                valA: `${a.inputs.storageGb} GB / ${a.inputs.dataOutGb} GB`,
                valB: `${b.inputs.storageGb} GB / ${b.inputs.dataOutGb} GB`,
                delta: `${b.inputs.storageGb - a.inputs.storageGb} GB / ${b.inputs.dataOutGb - a.inputs.dataOutGb} GB`,
              },
              {
                metric: "Recommended Service Model",
                valA: a.recommendation.serviceModel,
                valB: b.recommendation.serviceModel,
                delta:
                  a.recommendation.serviceModel === b.recommendation.serviceModel
                    ? "Same"
                    : `${a.recommendation.serviceModel} → ${b.recommendation.serviceModel}`,
                highlight:
                  a.recommendation.serviceModel !== b.recommendation.serviceModel,
              },
              {
                metric: "Recommended Deployment Model",
                valA: a.recommendation.deploymentModel,
                valB: b.recommendation.deploymentModel,
                delta:
                  a.recommendation.deploymentModel ===
                  b.recommendation.deploymentModel
                    ? "Same"
                    : `${a.recommendation.deploymentModel} → ${b.recommendation.deploymentModel}`,
                highlight:
                  a.recommendation.deploymentModel !==
                  b.recommendation.deploymentModel,
              },
              {
                metric: "Cheapest Cloud Compute",
                valA: formatInr(ma.cheapest?.computeCostInr ?? 0),
                valB: formatInr(mb.cheapest?.computeCostInr ?? 0),
                delta: `${(mb.cheapest?.computeCostInr ?? 0) - (ma.cheapest?.computeCostInr ?? 0) >= 0 ? "+" : ""}${formatInr((mb.cheapest?.computeCostInr ?? 0) - (ma.cheapest?.computeCostInr ?? 0))}`,
              },
              {
                metric: "Storage + Transfer Cost",
                valA: formatInr(
                  (ma.cheapest?.storageCostInr ?? 0) +
                    (ma.cheapest?.transferCostInr ?? 0)
                ),
                valB: formatInr(
                  (mb.cheapest?.storageCostInr ?? 0) +
                    (mb.cheapest?.transferCostInr ?? 0)
                ),
                delta: formatInr(
                  (mb.cheapest?.storageCostInr ?? 0) +
                    (mb.cheapest?.transferCostInr ?? 0) -
                    ((ma.cheapest?.storageCostInr ?? 0) +
                      (ma.cheapest?.transferCostInr ?? 0))
                ),
              },
              {
                metric: "Cheapest Cloud Total / Month",
                valA: `${formatInr(ma.cheapest?.totalCostInr ?? 0)} (${ma.cheapest?.label ?? ""})`,
                valB: `${formatInr(mb.cheapest?.totalCostInr ?? 0)} (${mb.cheapest?.label ?? ""})`,
                delta: `${comparison.deltas.cheapestCloudDeltaInr >= 0 ? "+" : ""}${formatInr(comparison.deltas.cheapestCloudDeltaInr)}`,
                highlight: true,
              },
              {
                metric: "On-Premise Total / Month",
                valA: formatInr(ma.onPrem?.totalCostInr ?? 0),
                valB: formatInr(mb.onPrem?.totalCostInr ?? 0),
                delta: `${comparison.deltas.onPremDeltaInr >= 0 ? "+" : ""}${formatInr(comparison.deltas.onPremDeltaInr)}`,
              },
              {
                metric: "Over-Provisioning Waste (%)",
                valA: `${a.simulation.overProvisioningWastePercent}%`,
                valB: `${b.simulation.overProvisioningWastePercent}%`,
                delta: `${comparison.deltas.wastePercentDelta >= 0 ? "+" : ""}${comparison.deltas.wastePercentDelta}%`,
              },
              {
                metric: "Elastic Scaling Savings / Month",
                valA: formatInr(a.simulation.monthlySavingsInr),
                valB: formatInr(b.simulation.monthlySavingsInr),
                delta: `${comparison.deltas.elasticSavingsDeltaInr >= 0 ? "+" : ""}${formatInr(comparison.deltas.elasticSavingsDeltaInr)}`,
              },
              {
                metric: "SLA Breach Hours (1h delay)",
                valA:
                  a.simulation.slaBreachHours.length === 0
                    ? "0"
                    : `${a.simulation.slaBreachHours.length} (${a.simulation.slaBreachHours.join(", ")})`,
                valB:
                  b.simulation.slaBreachHours.length === 0
                    ? "0"
                    : `${b.simulation.slaBreachHours.length} (${b.simulation.slaBreachHours.join(", ")})`,
                delta: `${comparison.deltas.slaBreachCountDelta >= 0 ? "+" : ""}${comparison.deltas.slaBreachCountDelta}`,
                highlight: comparison.deltas.slaBreachCountDelta !== 0,
              },
            ];

            return (
              <div className="overflow-x-auto">
                <table className="w-full border-collapse text-left text-sm">
                  <thead>
                    <tr className="border-b border-slate-200 text-xs uppercase text-slate-500">
                      <th className="py-2.5 pr-4">Metric</th>
                      <th className="py-2.5 pr-4">{a.name}</th>
                      <th className="py-2.5 pr-4">{b.name}</th>
                      <th className="py-2.5">Difference (B − A)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {rows.map((row) => (
                      <tr
                        key={row.metric}
                        className={row.highlight ? "bg-blue-50/40" : undefined}
                      >
                        <td className="py-2.5 pr-4 font-medium text-slate-900">
                          {row.metric}
                        </td>
                        <td className="py-2.5 pr-4 text-slate-700">
                          {row.valA}
                        </td>
                        <td className="py-2.5 pr-4 text-slate-700">
                          {row.valB}
                        </td>
                        <td className="py-2.5 font-mono text-xs font-semibold text-slate-800">
                          {row.delta}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            );
          })()}
        </section>
      ) : null}
    </div>
  );
}
