import React from "react";
import Link from "next/link";
import { StatusBadge } from "@/components/common/StatusBadge";
import type { RecommendationResult } from "@/types/cloudwise";

export function RecommendationCard({
  recommendation,
}: {
  recommendation: RecommendationResult;
}) {
  return (
    <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h2 className="text-base font-semibold text-slate-900">
            Recommended Cloud Architecture
          </h2>
          <p className="text-xs text-slate-500">
            Deterministic recommendation based on Units 1–3 rules
          </p>
        </div>
        <Link
          href="/how-we-decide"
          className="text-xs font-medium text-blue-600 hover:underline"
        >
          How we decide →
        </Link>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div className="rounded-lg border border-blue-200 bg-blue-50/70 p-4">
          <div className="text-xs font-medium text-blue-700">Service Model</div>
          <div className="mt-1 text-2xl font-bold text-slate-900">
            {recommendation.serviceModel}
          </div>
        </div>
        <div className="rounded-lg border border-emerald-200 bg-emerald-50/70 p-4">
          <div className="text-xs font-medium text-emerald-700">
            Deployment Model
          </div>
          <div className="mt-1 text-2xl font-bold text-slate-900">
            {recommendation.deploymentModel}
          </div>
        </div>
      </div>

      <div className="space-y-2">
        <div className="text-xs font-semibold uppercase tracking-wide text-slate-600">
          Decision Reasons
        </div>
        <ul className="space-y-1.5 text-sm text-slate-700">
          {recommendation.reasons.map((reason, idx) => (
            <li
              key={idx}
              className="rounded-md border border-slate-200 bg-slate-50 px-3 py-2"
            >
              {reason}
            </li>
          ))}
        </ul>
      </div>

      <div className="grid grid-cols-1 gap-4 border-t border-slate-100 pt-4 sm:grid-cols-2 text-xs">
        <div>
          <div className="mb-1.5 flex items-center gap-1.5 font-semibold text-slate-800">
            <StatusBadge label="Advantages" variant="success" />
          </div>
          <ul className="list-disc space-y-1 pl-4 text-slate-600">
            {recommendation.serviceTradeOffs.advantages.map((item, i) => (
              <li key={`sa-${i}`}>{item}</li>
            ))}
            {recommendation.deploymentTradeOffs.advantages.map((item, i) => (
              <li key={`da-${i}`}>{item}</li>
            ))}
          </ul>
        </div>
        <div>
          <div className="mb-1.5 flex items-center gap-1.5 font-semibold text-slate-800">
            <StatusBadge label="Limitations" variant="warning" />
          </div>
          <ul className="list-disc space-y-1 pl-4 text-slate-600">
            {recommendation.serviceTradeOffs.limitations.map((item, i) => (
              <li key={`sl-${i}`}>{item}</li>
            ))}
            {recommendation.deploymentTradeOffs.limitations.map((item, i) => (
              <li key={`dl-${i}`}>{item}</li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
