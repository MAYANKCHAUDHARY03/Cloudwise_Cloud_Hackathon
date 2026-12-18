"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { CLOUDWISE_CONFIG } from "@/config/cloudwise.config";
import { CostComparisonSection } from "@/components/charts/CostComparisonSection";
import { ElasticitySimulatorSection } from "@/components/charts/ElasticitySimulatorSection";
import { ErrorAlert } from "@/components/common/ErrorAlert";
import { LoadingState } from "@/components/common/LoadingState";
import { StatusBadge } from "@/components/common/StatusBadge";
import { RecommendationCard } from "@/components/dashboard/RecommendationCard";
import { SavedScenariosList } from "@/components/dashboard/SavedScenariosList";
import { WorkloadForm } from "@/components/forms/WorkloadForm";
import type { EstimateResponse, SavedScenario, WorkloadInput } from "@/types/cloudwise";

const DEFAULT_PRESET = CLOUDWISE_CONFIG.presets[0];

const INITIAL_WORKLOAD: WorkloadInput = {
  name: DEFAULT_PRESET.label,
  users: DEFAULT_PRESET.users,
  hourlyTraffic: [...DEFAULT_PRESET.hourlyTraffic],
  storageGb: DEFAULT_PRESET.storageGb,
  dataOutGb: DEFAULT_PRESET.dataOutGb,
  needsOsControl: DEFAULT_PRESET.needsOsControl,
  dataOnCampus: DEFAULT_PRESET.dataOnCampus,
  sharedCommunity: DEFAULT_PRESET.sharedCommunity,
  elasticModel: DEFAULT_PRESET.elasticModel,
};

export function CloudWiseWorkspace() {
  const { systemParameters } = CLOUDWISE_CONFIG;

  const [estimate, setEstimate] = useState<EstimateResponse | null>(null);
  const [isEstimating, setIsEstimating] = useState(true);
  const [estimateError, setEstimateError] = useState<string | null>(null);

  const [scenarios, setScenarios] = useState<SavedScenario[]>([]);
  const [isLoadingScenarios, setIsLoadingScenarios] = useState(true);
  const [scenariosError, setScenariosError] = useState<string | null>(null);

  const [isSaving, setIsSaving] = useState(false);
  const [saveNotice, setSaveNotice] = useState<{
    type: "success" | "error";
    message: string;
    shareUrl?: string;
  } | null>(null);

  const runEstimate = useCallback(async (input: WorkloadInput) => {
    setIsEstimating(true);
    setEstimateError(null);
    try {
      const res = await fetch("/api/estimate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(input),
      });
      const data = await res.json();
      if (!res.ok) {
        setEstimateError(data.error ?? "Failed to estimate workload.");
        return;
      }
      setEstimate(data as EstimateResponse);
    } catch {
      setEstimateError("Network error while calling POST /api/estimate.");
    } finally {
      setIsEstimating(false);
    }
  }, []);

  const loadScenarios = useCallback(async () => {
    setIsLoadingScenarios(true);
    setScenariosError(null);
    try {
      const res = await fetch("/api/scenarios");
      const data = await res.json();
      if (!res.ok) {
        setScenariosError(data.error ?? "Could not load saved scenarios.");
        setScenarios([]);
        return;
      }
      setScenarios((data.scenarios ?? []) as SavedScenario[]);
    } catch {
      setScenariosError("Network error while fetching saved scenarios.");
    } finally {
      setIsLoadingScenarios(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    async function initWorkspace() {
      try {
        const [estRes, scenRes] = await Promise.all([
          fetch("/api/estimate", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(INITIAL_WORKLOAD),
          }),
          fetch("/api/scenarios"),
        ]);

        const estData = await estRes.json();
        const scenData = await scenRes.json();
        if (!active) return;

        if (!estRes.ok) {
          setEstimateError(estData.error ?? "Failed to estimate workload.");
        } else {
          setEstimate(estData as EstimateResponse);
        }

        if (!scenRes.ok) {
          setScenariosError(scenData.error ?? "Could not load saved scenarios.");
          setScenarios([]);
        } else {
          setScenarios((scenData.scenarios ?? []) as SavedScenario[]);
        }
      } catch {
        if (!active) return;
        setEstimateError("Network error while initializing workspace.");
      } finally {
        if (active) {
          setIsEstimating(false);
          setIsLoadingScenarios(false);
        }
      }
    }
    void initWorkspace();
    return () => {
      active = false;
    };
  }, []);

  async function handleSaveScenario(name: string, input: WorkloadInput) {
    setIsSaving(true);
    setSaveNotice(null);
    try {
      const res = await fetch("/api/scenarios", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...input, name }),
      });
      const data = await res.json();
      if (!res.ok) {
        setSaveNotice({
          type: "error",
          message: data.error ?? "Failed to save scenario.",
        });
        return;
      }
      setSaveNotice({
        type: "success",
        message: `Scenario "${name}" saved to Supabase PostgreSQL.`,
        shareUrl: data.shareUrl as string,
      });
      await loadScenarios();
    } catch {
      setSaveNotice({
        type: "error",
        message: "Network error while saving scenario.",
      });
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="max-w-2xl space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <StatusBadge label="Phase 4 · Core Engines Active" variant="success" />
              <StatusBadge label="Problem 2 · CloudWise" variant="neutral" />
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">
              Cloud Service-Model &amp; Cost Advisor
            </h1>
            <p className="text-sm leading-relaxed text-slate-600">
              Evaluate workloads on the official ABES Cloud rate card, compare
              30-day IaaS/PaaS/SaaS/On-Premise costs, simulate 24-hour elastic
              scaling with 1-hour scale-up lag, and save shareable scenarios.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link
              href="/how-we-decide"
              className="rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Decision Rules &amp; Rate Card
            </Link>
            <Link
              href="/compare"
              className="rounded-lg bg-slate-900 px-3.5 py-2 text-sm font-medium text-white hover:bg-slate-800"
            >
              Compare Scenarios
            </Link>
          </div>
        </div>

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
            <div className="text-xs font-medium text-slate-500">Scale-Up Delay</div>
            <div className="mt-1 text-lg font-semibold text-slate-900">
              {systemParameters.scaleUpDelayHours} hour
            </div>
          </div>
          <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
            <div className="text-xs font-medium text-slate-500">Billing Cycle</div>
            <div className="mt-1 text-lg font-semibold text-slate-900">
              {systemParameters.daysPerMonth} days ({systemParameters.hoursPerMonth}h)
            </div>
          </div>
        </div>
      </section>

      {/* M1: Workload Form & Presets */}
      <WorkloadForm
        initialValue={INITIAL_WORKLOAD}
        isEstimating={isEstimating}
        isSaving={isSaving}
        onEstimate={runEstimate}
        onSaveScenario={handleSaveScenario}
      />

      {saveNotice ? (
        saveNotice.type === "error" ? (
          <ErrorAlert title="Save Scenario Failed" message={saveNotice.message} />
        ) : (
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-900">
            <span>{saveNotice.message}</span>
            {saveNotice.shareUrl ? (
              <Link
                href={saveNotice.shareUrl}
                className="font-semibold text-emerald-800 underline"
              >
                Open {saveNotice.shareUrl} →
              </Link>
            ) : null}
          </div>
        )
      ) : null}

      {estimateError ? (
        <ErrorAlert title="Estimation Error" message={estimateError} />
      ) : null}

      {isEstimating && !estimate ? (
        <LoadingState label="Running Recommendation, Cost & Elasticity Engines..." />
      ) : estimate ? (
        <div className="space-y-6">
          <RecommendationCard recommendation={estimate.recommendation} />
          <CostComparisonSection costComparison={estimate.costComparison} />
          <ElasticitySimulatorSection
            simulation={estimate.elasticitySimulation}
          />
        </div>
      ) : null}

      <SavedScenariosList
        scenarios={scenarios}
        isLoading={isLoadingScenarios}
        dbError={scenariosError}
      />
    </div>
  );
}
