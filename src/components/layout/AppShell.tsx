"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { CLOUDWISE_CONFIG } from "@/config/cloudwise.config";

const NAV_ITEMS = [
  { href: "/", label: "Overview" },
  { href: "/dashboard", label: "Dashboard" },
  { href: "/compare", label: "Compare Scenarios" },
  { href: "/how-we-decide", label: "How We Decide" },
] as const;

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      <header className="sticky top-0 z-20 border-b border-slate-200 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="flex items-center gap-2.5 text-slate-900 hover:opacity-90"
            >
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-600 text-sm font-bold text-white">
                CW
              </span>
              <div>
                <div className="text-base font-semibold leading-tight tracking-tight">
                  CloudWise
                </div>
                <div className="text-xs text-slate-500">
                  ABES Cloud Service-Model &amp; Cost Advisor
                </div>
              </div>
            </Link>
          </div>

          <nav aria-label="Primary" className="flex flex-wrap items-center gap-1.5">
            {NAV_ITEMS.map((item) => {
              const active =
                item.href === "/"
                  ? pathname === "/"
                  : pathname.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`rounded-md px-3 py-1.5 text-sm font-medium transition-colors ${
                    active
                      ? "bg-blue-50 text-blue-700"
                      : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
            <a
              href="/health"
              target="_blank"
              rel="noreferrer"
              className="ml-1 rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1.5 font-mono text-xs text-slate-700 hover:bg-slate-100"
            >
              GET /health
            </a>
          </nav>
        </div>
      </header>

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6">
        {children}
      </main>

      <footer className="border-t border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 px-4 py-4 text-xs text-slate-500 sm:px-6">
          <span>
            {CLOUDWISE_CONFIG.student.problemName} (Problem{" "}
            {CLOUDWISE_CONFIG.student.problemId}) · {CLOUDWISE_CONFIG.student.name}{" "}
            ({CLOUDWISE_CONFIG.student.rollNo}) · {CLOUDWISE_CONFIG.student.section}
          </span>
          <span>
            Course: 25VA302 (Units 1–3) · Foundation Phase 3 · Zero-Cost Stack
          </span>
        </div>
      </footer>
    </div>
  );
}
