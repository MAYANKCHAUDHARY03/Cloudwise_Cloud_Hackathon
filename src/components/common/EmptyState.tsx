import React from "react";
import { StatusBadge } from "@/components/common/StatusBadge";

export function EmptyState({
  title,
  description,
  badge = "Pending Implementation",
  action,
}: {
  title: string;
  description: string;
  badge?: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col items-start justify-between gap-3 rounded-lg border border-dashed border-slate-300 bg-slate-50/70 p-5">
      <div className="space-y-1.5">
        <StatusBadge label={badge} variant="warning" />
        <h3 className="text-sm font-semibold text-slate-900">{title}</h3>
        <p className="text-sm leading-relaxed text-slate-600">{description}</p>
      </div>
      {action ? <div className="pt-1">{action}</div> : null}
    </div>
  );
}
