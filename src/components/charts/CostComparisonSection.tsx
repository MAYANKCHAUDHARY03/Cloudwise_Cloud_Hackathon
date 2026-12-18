"use client";

import React, { useSyncExternalStore } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { StatusBadge } from "@/components/common/StatusBadge";
import type { CostComparisonResult } from "@/types/cloudwise";

function formatInr(amount: number): string {
  return `₹${amount.toLocaleString("en-IN", {
    minimumFractionDigits: amount % 1 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  })}`;
}

const subscribeNoop = () => () => {};

export function CostComparisonSection({
  costComparison,
}: {
  costComparison: CostComparisonResult;
}) {
  const mounted = useSyncExternalStore(
    subscribeNoop,
    () => true,
    () => false
  );

  const chartData = costComparison.models.map((row) => ({
    name: row.label
      .replace("On-Demand ", "")
      .replace(" (2 vCPU, 4 GB)", "")
      .replace(" (4 vCPU, 8 GB)", "")
      .replace(" (8 vCPU, 16 GB)", "")
      .replace(" (40% off, 720h)", " Res.")
      .replace(" (= VM Large)", ""),
    Compute: row.computeCostInr,
    Storage: row.storageCostInr,
    Transfer: row.transferCostInr,
  }));

  return (
    <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-base font-semibold text-slate-900">
            30-Day Monthly Cost Comparison ({costComparison.hoursPerMonth} hours)
          </h2>
          <p className="text-xs text-slate-500">
            Compute, Storage, and Data Transfer Out calculated separately from
            the ABES Cloud rate card
          </p>
        </div>
        <StatusBadge label="30-Day OpEx / Amortized CapEx" variant="info" />
      </div>

      {/* Stacked Cost Breakdown Chart */}
      <div className="h-72 w-full rounded-lg border border-slate-100 bg-slate-50/50 p-3">
        {mounted ? (
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={chartData}
              margin={{ top: 10, right: 16, left: 8, bottom: 8 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="name" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} />
              <Tooltip
                formatter={(value) => formatInr(Number(value ?? 0))}
              />
              <Legend wrapperStyle={{ fontSize: 12 }} />
              <Bar dataKey="Compute" stackId="cost" fill="#2563eb" />
              <Bar dataKey="Storage" stackId="cost" fill="#0ea5e9" />
              <Bar dataKey="Transfer" stackId="cost" fill="#f59e0b" />
            </BarChart>
          </ResponsiveContainer>
        ) : (
          <div className="flex h-full items-center justify-center text-xs text-slate-500">
            Preparing cost chart...
          </div>
        )}
      </div>

      {/* Detailed Cost Table */}
      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-slate-200 text-xs uppercase text-slate-500">
              <th className="py-2.5 pr-4">Model</th>
              <th className="py-2.5 pr-4 text-right">Compute</th>
              <th className="py-2.5 pr-4 text-right">Storage</th>
              <th className="py-2.5 pr-4 text-right">Transfer Out</th>
              <th className="py-2.5 pr-4 text-right">Total / Month</th>
              <th className="py-2.5">Sizing Notes</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {costComparison.models.map((row) => {
              const isCheapestCloud = row.id === costComparison.cheapestCloudModelId;
              return (
                <tr
                  key={row.id}
                  className={isCheapestCloud ? "bg-emerald-50/50" : undefined}
                >
                  <td className="py-2.5 pr-4 font-medium text-slate-900">
                    <div className="flex flex-wrap items-center gap-2">
                      <span>{row.label}</span>
                      {isCheapestCloud ? (
                        <StatusBadge label="Cheapest Cloud" variant="success" />
                      ) : null}
                    </div>
                  </td>
                  <td className="py-2.5 pr-4 text-right font-mono text-slate-700">
                    {formatInr(row.computeCostInr)}
                  </td>
                  <td className="py-2.5 pr-4 text-right font-mono text-slate-700">
                    {formatInr(row.storageCostInr)}
                  </td>
                  <td className="py-2.5 pr-4 text-right font-mono text-slate-700">
                    {formatInr(row.transferCostInr)}
                  </td>
                  <td className="py-2.5 pr-4 text-right font-mono font-semibold text-slate-900">
                    {formatInr(row.totalCostInr)}
                  </td>
                  <td className="py-2.5 text-xs text-slate-500">{row.notes}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
}
