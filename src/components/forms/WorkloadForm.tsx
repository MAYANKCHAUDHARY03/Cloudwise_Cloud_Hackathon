"use client";

import React, { useState } from "react";
import { CLOUDWISE_CONFIG, type ElasticOptionKey } from "@/config/cloudwise.config";
import { workloadInputSchema } from "@/lib/validation/workload.schema";
import type { WorkloadInput } from "@/types/cloudwise";

interface WorkloadFormProps {
  initialValue: WorkloadInput;
  isEstimating: boolean;
  isSaving: boolean;
  onEstimate: (input: WorkloadInput) => Promise<void>;
  onSaveScenario: (name: string, input: WorkloadInput) => Promise<void>;
}

export function WorkloadForm({
  initialValue,
  isEstimating,
  isSaving,
  onEstimate,
  onSaveScenario,
}: WorkloadFormProps) {
  const [form, setForm] = useState<WorkloadInput>(initialValue);
  const [csvInput, setCsvInput] = useState<string>(
    initialValue.hourlyTraffic.join(", ")
  );
  const [validationErrors, setValidationErrors] = useState<string[]>([]);

  function applyPreset(presetId: string) {
    const preset = CLOUDWISE_CONFIG.presets.find((p) => p.id === presetId);
    if (!preset) return;

    const next: WorkloadInput = {
      name: preset.label,
      users: preset.users,
      hourlyTraffic: [...preset.hourlyTraffic],
      storageGb: preset.storageGb,
      dataOutGb: preset.dataOutGb,
      needsOsControl: preset.needsOsControl,
      dataOnCampus: preset.dataOnCampus,
      sharedCommunity: preset.sharedCommunity,
      elasticModel: preset.elasticModel,
    };
    setForm(next);
    setCsvInput(next.hourlyTraffic.join(", "));
    setValidationErrors([]);
  }

  function handleReset() {
    setForm(initialValue);
    setCsvInput(initialValue.hourlyTraffic.join(", "));
    setValidationErrors([]);
  }

  function handleHourChange(hourIndex: number, raw: string) {
    const num = raw === "" ? 0 : Number(raw);
    const updated = [...form.hourlyTraffic];
    updated[hourIndex] = Number.isNaN(num) ? 0 : num;
    setForm((prev) => ({ ...prev, hourlyTraffic: updated }));
    setCsvInput(updated.join(", "));
  }

  function handleApplyCsv() {
    const parts = csvInput
      .split(/[,\s]+/)
      .map((s) => s.trim())
      .filter(Boolean)
      .map(Number);
    if (parts.length !== 24 || parts.some((n) => !Number.isFinite(n) || n < 0)) {
      setValidationErrors([
        "Comma-separated traffic curve must contain exactly 24 non-negative numbers.",
      ]);
      return;
    }
    setForm((prev) => ({ ...prev, hourlyTraffic: parts }));
    setValidationErrors([]);
  }

  function validateCurrent(): WorkloadInput | null {
    const parsed = workloadInputSchema.safeParse(form);
    if (!parsed.success) {
      setValidationErrors(
        parsed.error.issues.map(
          (issue) => `${issue.path.join(".") || "input"}: ${issue.message}`
        )
      );
      return null;
    }
    setValidationErrors([]);
    return parsed.data;
  }

  async function handleSubmitEstimate(e: React.FormEvent) {
    e.preventDefault();
    const valid = validateCurrent();
    if (!valid) return;
    await onEstimate(valid);
  }

  async function handleSaveClick() {
    const valid = validateCurrent();
    if (!valid) return;
    const scenarioName = (valid.name ?? "").trim();
    if (!scenarioName) {
      setValidationErrors([
        "Please enter a Scenario Name before saving to the cloud database.",
      ]);
      return;
    }
    await onSaveScenario(scenarioName, valid);
  }

  return (
    <form
      onSubmit={handleSubmitEstimate}
      className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs space-y-5"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold text-slate-900">
            Workload Configuration
          </h2>
          <p className="text-xs text-slate-500">
            Enter workload parameters or load an official template, then run
            backend estimation.
          </p>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {CLOUDWISE_CONFIG.presets.map((preset) => (
            <button
              key={preset.id}
              type="button"
              onClick={() => applyPreset(preset.id)}
              title={preset.description}
              className="rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-blue-50 hover:border-blue-200 hover:text-blue-700 transition-colors"
            >
              {preset.label}
            </button>
          ))}
          <button
            type="button"
            onClick={handleReset}
            className="rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-600 hover:bg-slate-100"
          >
            Reset
          </button>
        </div>
      </div>

      {validationErrors.length > 0 ? (
        <div
          role="alert"
          className="rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-red-800 space-y-1"
        >
          <p className="font-semibold">Please fix the following input issues:</p>
          <ul className="list-disc pl-4 space-y-0.5">
            {validationErrors.map((err, idx) => (
              <li key={idx}>{err}</li>
            ))}
          </ul>
        </div>
      ) : null}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <label className="block text-xs font-medium text-slate-700">
          Scenario Name (for saving)
          <input
            type="text"
            value={form.name ?? ""}
            onChange={(e) =>
              setForm((prev) => ({ ...prev, name: e.target.value }))
            }
            placeholder="e.g. College ERP Peak"
            className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-500 focus:outline-none"
          />
        </label>

        <label className="block text-xs font-medium text-slate-700">
          Active Users
          <input
            type="number"
            min={1}
            step={1}
            value={form.users}
            onChange={(e) =>
              setForm((prev) => ({ ...prev, users: Number(e.target.value) }))
            }
            className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-500 focus:outline-none"
          />
        </label>

        <label className="block text-xs font-medium text-slate-700">
          Storage (GB / month)
          <input
            type="number"
            min={0}
            step="any"
            value={form.storageGb}
            onChange={(e) =>
              setForm((prev) => ({
                ...prev,
                storageGb: Number(e.target.value),
              }))
            }
            className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-500 focus:outline-none"
          />
        </label>

        <label className="block text-xs font-medium text-slate-700">
          Data Transfer Out (GB / month)
          <input
            type="number"
            min={0}
            step="any"
            value={form.dataOutGb}
            onChange={(e) =>
              setForm((prev) => ({
                ...prev,
                dataOutGb: Number(e.target.value),
              }))
            }
            className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-500 focus:outline-none"
          />
        </label>
      </div>

      {/* Constraints & Simulator Model */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4 items-center">
        <label className="flex items-center gap-2.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2.5 text-xs font-medium text-slate-700 cursor-pointer">
          <input
            type="checkbox"
            checked={form.needsOsControl}
            onChange={(e) =>
              setForm((prev) => ({ ...prev, needsOsControl: e.target.checked }))
            }
            className="h-4 w-4 rounded border-slate-300 text-blue-600"
          />
          <span>OS-level control needed</span>
        </label>

        <label className="flex items-center gap-2.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2.5 text-xs font-medium text-slate-700 cursor-pointer">
          <input
            type="checkbox"
            checked={form.dataOnCampus}
            onChange={(e) =>
              setForm((prev) => ({ ...prev, dataOnCampus: e.target.checked }))
            }
            className="h-4 w-4 rounded border-slate-300 text-blue-600"
          />
          <span>Data must stay on campus</span>
        </label>

        <label className="flex items-center gap-2.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2.5 text-xs font-medium text-slate-700 cursor-pointer">
          <input
            type="checkbox"
            checked={form.sharedCommunity}
            onChange={(e) =>
              setForm((prev) => ({
                ...prev,
                sharedCommunity: e.target.checked,
              }))
            }
            className="h-4 w-4 rounded border-slate-300 text-blue-600"
          />
          <span>Shared multi-college workload</span>
        </label>

        <label className="block text-xs font-medium text-slate-700">
          Simulator Compute Tier
          <select
            value={form.elasticModel}
            onChange={(e) =>
              setForm((prev) => ({
                ...prev,
                elasticModel: e.target.value as ElasticOptionKey,
              }))
            }
            className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 focus:border-blue-500 focus:outline-none"
          >
            <option value="paas">PaaS App Instance (150 req/s, ₹6/hr)</option>
            <option value="iaas_small">IaaS Small (100 req/s, ₹4/hr)</option>
            <option value="iaas_medium">IaaS Medium (200 req/s, ₹8/hr)</option>
            <option value="iaas_large">IaaS Large (400 req/s, ₹16/hr)</option>
          </select>
        </label>
      </div>

      {/* 24-Hour Traffic Curve */}
      <div className="space-y-3 border-t border-slate-100 pt-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-700">
              24-Hour Traffic Curve (req/s for Hours 00–23)
            </h3>
          </div>
          <div className="flex items-center gap-2">
            <input
              type="text"
              aria-label="Comma-separated 24-hour traffic values"
              value={csvInput}
              onChange={(e) => setCsvInput(e.target.value)}
              className="w-64 sm:w-80 rounded-md border border-slate-300 px-2.5 py-1 font-mono text-xs text-slate-700"
            />
            <button
              type="button"
              onClick={handleApplyCsv}
              className="rounded-md border border-slate-200 bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-200"
            >
              Apply 24 Values
            </button>
          </div>
        </div>

        <div className="grid grid-cols-4 gap-2 sm:grid-cols-6 md:grid-cols-8 lg:grid-cols-12">
          {form.hourlyTraffic.map((val, hour) => (
            <label
              key={hour}
              className="flex flex-col rounded-md border border-slate-200 bg-slate-50 px-2 py-1 text-[11px] text-slate-500"
            >
              <span className="font-mono">{String(hour).padStart(2, "0")}:00</span>
              <input
                type="number"
                min={0}
                step={1}
                value={val}
                onChange={(e) => handleHourChange(hour, e.target.value)}
                className="mt-0.5 w-full rounded border border-slate-200 bg-white px-1.5 py-0.5 font-mono text-xs text-slate-900 focus:border-blue-500 focus:outline-none"
              />
            </label>
          ))}
        </div>
      </div>

      {/* Actions */}
      <div className="flex flex-wrap items-center justify-end gap-3 border-t border-slate-100 pt-4">
        <button
          type="button"
          disabled={isSaving || isEstimating}
          onClick={handleSaveClick}
          className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
        >
          {isSaving ? "Saving..." : "Save Scenario"}
        </button>
        <button
          type="submit"
          disabled={isEstimating || isSaving}
          className="rounded-lg bg-blue-600 px-5 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
        >
          {isEstimating ? "Calculating..." : "Analyze Workload"}
        </button>
      </div>
    </form>
  );
}
