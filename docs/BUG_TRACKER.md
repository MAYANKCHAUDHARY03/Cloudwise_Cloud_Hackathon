# Bug Tracker — CloudWise

| ID | Phase Found | Severity | Description | Status | Resolution / Next Action |
|---|---|---|---|---|---|
| **BUG-001** | Phase 4 | Medium | `vitest@5.1.2` failed peer dependency resolution with `@types/node@^20`. | **Resolved** | Installed `vitest@^3.2.4` which resolves cleanly with existing `@types/node@^20`. |
| **BUG-002** | Phase 4 | Medium | ESLint React 19 compiler rules flagged JSX inside `try/catch` (`src/app/scenario/[id]/page.tsx`) and synchronous `setState` in `useEffect` (`CostComparisonSection`, `ElasticitySimulatorSection`, `CloudWiseWorkspace`, `ScenarioCompareView`). | **Resolved** | Moved JSX construction outside `try/catch`, replaced mount detection with `useSyncExternalStore`, and moved initial async fetches cleanly inside `useEffect` callbacks. |
| **OBS-001** | Phase 3 & 4 | Low (Env) | Chrome DevTools MCP (`DevToolsActivePort`) unavailable on host for automated console checks. | **Open (Non-Blocking)** | User can verify console interactively via `npm run dev` or enable `chrome://inspect/#remote-debugging`. |
| **DEP-001** | Phase 4 | High (Pending Phase 5) | Live Supabase PostgreSQL persistence & comparison (`M5`/`M6`) cannot run end-to-end until `.env.local` is populated and `scenarios` table is created in Supabase. | **Open (Scheduled Phase 5)** | Provision free-tier Supabase project, execute SQL migration from `docs/DATABASE_SCHEMA.md`, and verify live round-trip in Phase 5. |
