"use client";

import React, { useSyncExternalStore } from "react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { StatusBadge } from "@/components/common/StatusBadge";
import type { ElasticitySimulationResult, ScalingEventType } from "@/types/cloudwise";

const EVENT_LABELS: Record<ScalingEventType, string> = {
  steady: "Steady",
  scale_up_queued: "Scale-Up Queued (1h lag)",
  scale_up_ready: "Scale-Up Ready",
  scale_down: "Scale-Down",
};

const subscribeNoop = () => () => {};

export function ElasticitySimulatorSection({
  simulation,
}: {
  simulation: ElasticitySimulationResult;
}) {
  const mounted = useSyncExternalStore(
    subscribeNoop,
    () => true,
    () => false
  );

  const chartData = simulation.hourly.map((point) => ({
    label: `${String(point.hour).padStart(2, "0")}:00`,
    trafficRps: point.trafficRps,
    activeInstances: point.activeInstances,
    neededInstances: point.neededInstances,
    fixedPeakInstances: point.fixedPeakInstances,
    utilisationPercent: point.utilisationPercent,
  }));

  return (
    <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-base font-semibold text-slate-900">
            24-Hour Elasticity Simulator — {simulation.optionLabel}
          </h2>
          <p className="text-xs text-slate-500">
            Target utilisation {Math.round(simulation.targetUtilisation * 100)}% (
            {simulation.effectiveCapacityRps} req/s effective / instance) · Min{" "}
            {simulation.minInstances} instance · {simulation.scaleUpDelayHours}-hour
            scale-up delay
          </p>
        </div>
        <StatusBadge
          label={
            simulation.slaBreachHours.length === 0
              ? "0 SLA Breaches"
              : `${simulation.slaBreachHours.length} SLA Breach Hour(s)`
          }
          variant={simulation.slaBreachHours.length === 0 ? "success" : "warning"}
        />
      </div>

      {/* KPI Metrics */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
          <div className="text-xs text-slate-500">Fixed Peak Provisioning</div>
          <div className="mt-1 text-lg font-semibold text-slate-900">
            {simulation.fixedPeakInstances} instance(s)
          </div>
          <div className="text-[11px] text-slate-500">
            {simulation.fixedDailyInstanceHours} inst-hrs / day
          </div>
        </div>
        <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
          <div className="text-xs text-slate-500">Over-Provisioning Waste</div>
          <div className="mt-1 text-lg font-semibold text-slate-900">
            {simulation.overProvisioningWastePercent}%
          </div>
          <div className="text-[11px] text-slate-500">
            Elastic uses {simulation.elasticDailyInstanceHours} inst-hrs / day
          </div>
        </div>
        <div className="rounded-lg border border-emerald-200 bg-emerald-50/70 p-3">
          <div className="text-xs text-emerald-700">Monthly Scaling Savings</div>
          <div className="mt-1 text-lg font-semibold text-emerald-900">
            ₹{simulation.monthlySavingsInr.toLocaleString("en-IN")}
          </div>
          <div className="text-[11px] text-emerald-700">
            vs. ₹{simulation.fixedMonthlyComputeCostInr.toLocaleString("en-IN")} fixed
          </div>
        </div>
        <div className="rounded-lg border border-amber-200 bg-amber-50/70 p-3">
          <div className="text-xs text-amber-800">SLA Breach Hours</div>
          <div className="mt-1 text-lg font-semibold text-amber-900">
            {simulation.slaBreachHours.length === 0
              ? "None"
              : simulation.slaBreachHours
                  .map((h) => `${String(h).padStart(2, "0")}:00`)
                  .join(", ")}
          </div>
          <div className="text-[11px] text-amber-700">
            {simulation.hardOverloadHours.length} severe (&gt;100% cap)
          </div>
        </div>
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div className="rounded-lg border border-slate-100 bg-slate-50/50 p-3">
          <h3 className="mb-2 text-xs font-semibold text-slate-700">
            Workload Curve (req/s) &amp; Utilisation (%)
          </h3>
          <div className="h-64 w-full">
            {mounted ? (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="label" tick={{ fontSize: 10 }} />
                  <YAxis yAxisId="left" tick={{ fontSize: 10 }} />
                  <YAxis yAxisId="right" orientation="right" tick={{ fontSize: 10 }} />
                  <Tooltip />
                  <Legend wrapperStyle={{ fontSize: 11 }} />
                  <ReferenceLine
                    yAxisId="right"
                    y={Math.round(simulation.targetUtilisation * 100)}
                    stroke="#dc2626"
                    strokeDasharray="4 4"
                    label={{ value: "70% Target", fontSize: 10, fill: "#dc2626" }}
                  />
                  <Area
                    yAxisId="left"
                    type="monotone"
                    dataKey="trafficRps"
                    name="Traffic (req/s)"
                    stroke="#2563eb"
                    fill="#bfdbfe"
                  />
                  <Line
                    yAxisId="right"
                    type="monotone"
                    dataKey="utilisationPercent"
                    name="Utilisation (%)"
                    stroke="#d97706"
                    dot={false}
                  />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex h-full items-center justify-center text-xs text-slate-500">
                Preparing workload chart...
              </div>
            )}
          </div>
        </div>

        <div className="rounded-lg border border-slate-100 bg-slate-50/50 p-3">
          <h3 className="mb-2 text-xs font-semibold text-slate-700">
            Active Instances vs. Needed vs. Fixed Peak
          </h3>
          <div className="h-64 w-full">
            {mounted ? (
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="label" tick={{ fontSize: 10 }} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 10 }} />
                  <Tooltip />
                  <Legend wrapperStyle={{ fontSize: 11 }} />
                  <Line
                    type="stepAfter"
                    dataKey="fixedPeakInstances"
                    name="Fixed Peak"
                    stroke="#94a3b8"
                    strokeDasharray="5 5"
                    dot={false}
                  />
                  <Line
                    type="stepAfter"
                    dataKey="neededInstances"
                    name="Needed (Ideal)"
                    stroke="#0ea5e9"
                    strokeWidth={2}
                  />
                  <Line
                    type="stepAfter"
                    dataKey="activeInstances"
                    name="Active (1h Delay)"
                    stroke="#16a34a"
                    strokeWidth={2.5}
                  />
                </LineChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex h-full items-center justify-center text-xs text-slate-500">
                Preparing instance chart...
              </div>
            )}
          </div>
        </div>
      </div>

      {/* 24-Hour Transition Table */}
      <details className="rounded-lg border border-slate-200 bg-slate-50/60 p-3">
        <summary className="cursor-pointer text-xs font-semibold text-slate-700">
          View Hourly Scaling State Transitions &amp; SLA Audit (24 Hours)
        </summary>
        <div className="mt-3 overflow-x-auto">
          <table className="w-full border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 text-slate-500">
                <th className="py-1.5 pr-3">Hour</th>
                <th className="py-1.5 pr-3 text-right">Traffic (req/s)</th>
                <th className="py-1.5 pr-3 text-right">Needed</th>
                <th className="py-1.5 pr-3 text-right">Active</th>
                <th className="py-1.5 pr-3 text-right">Utilisation</th>
                <th className="py-1.5 pr-3">Scaling Event</th>
                <th className="py-1.5">SLA Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {simulation.hourly.map((point) => (
                <tr
                  key={point.hour}
                  className={point.isSlaBreach ? "bg-amber-50/70" : undefined}
                >
                  <td className="py-1.5 pr-3 font-mono">
                    {String(point.hour).padStart(2, "0")}:00
                  </td>
                  <td className="py-1.5 pr-3 text-right font-mono">
                    {point.trafficRps}
                  </td>
                  <td className="py-1.5 pr-3 text-right font-mono">
                    {point.neededInstances}
                  </td>
                  <td className="py-1.5 pr-3 text-right font-mono font-semibold">
                    {point.activeInstances}
                  </td>
                  <td className="py-1.5 pr-3 text-right font-mono">
                    {point.utilisationPercent}%
                  </td>
                  <td className="py-1.5 pr-3 text-slate-600">
                    {EVENT_LABELS[point.scalingEvent]}
                  </td>
                  <td className="py-1.5">
                    {point.isHardOverload ? (
                      <StatusBadge label="Overload (>100%)" variant="warning" />
                    ) : point.isSlaBreach ? (
                      <StatusBadge label="SLA Breach (>70%)" variant="warning" />
                    ) : (
                      <StatusBadge label="Healthy" variant="success" />
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </section>
  );
}
