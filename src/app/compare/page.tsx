import { ScenarioCompareView } from "@/components/dashboard/ScenarioCompareView";

export const dynamic = "force-dynamic";

export default async function ComparePage({
  searchParams,
}: {
  searchParams: Promise<{ a?: string; b?: string }>;
}) {
  const resolved = await searchParams;
  return (
    <ScenarioCompareView
      initialA={resolved.a ?? ""}
      initialB={resolved.b ?? ""}
    />
  );
}
