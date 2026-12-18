import { describe, expect, it } from "vitest";
import { calculateMonthlyCosts } from "@/engines/cost";
import type { WorkloadInput } from "@/types/cloudwise";

function baseWorkload(overrides: Partial<WorkloadInput> = {}): WorkloadInput {
  return {
    name: "Test Workload",
    users: 100,
    hourlyTraffic: Array(24).fill(50),
    storageGb: 0,
    dataOutGb: 0,
    needsOsControl: false,
    dataOnCampus: false,
    sharedCommunity: false,
    elasticModel: "paas",
    ...overrides,
  };
}

describe("Cost Calculation Engine (M3)", () => {
  it("calculates exact minimum-instance 30-day costs across all options with zero storage/egress", () => {
    const result = calculateMonthlyCosts(baseWorkload({ users: 10, hourlyTraffic: Array(24).fill(0) }));
    const byId = Object.fromEntries(result.models.map((m) => [m.id, m]));

    // 720 hours × ₹4, ₹8, ₹16, ₹6
    expect(byId["iaas_ondemand_small"].computeCostInr).toBe(2880);
    expect(byId["iaas_ondemand_medium"].computeCostInr).toBe(5760);
    expect(byId["iaas_ondemand_large"].computeCostInr).toBe(11520);
    expect(byId["paas"].computeCostInr).toBe(4320);

    // Reserved IaaS Small: 40% off ₹4 = ₹2.40/hr × 720h = ₹1,728
    expect(byId["iaas_reserved_small"].computeCostInr).toBe(1728);

    // SaaS: 10 users × ₹150 = ₹1,500
    expect(byId["saas"].computeCostInr).toBe(1500);

    // On-Premise: ₹2,40,000 / 36 + ₹3,000 = ₹9,666.67
    expect(byId["on_premise"].computeCostInr).toBe(9666.67);
    expect(result.cheapestCloudModelId).toBe("saas");
  });

  it("separates storage (₹2/GB-mo) and data transfer out (₹5/GB) cleanly", () => {
    const result = calculateMonthlyCosts(
      baseWorkload({
        users: 20,
        storageGb: 100,
        dataOutGb: 40,
      })
    );

    for (const row of result.models) {
      expect(row.storageCostInr).toBe(200);
      expect(row.transferCostInr).toBe(200);
      expect(row.totalCostInr).toBe(
        Math.round((row.computeCostInr + 200 + 200) * 100) / 100
      );
    }
  });

  it("scales On-Premise server count when peak exceeds 1 server's 70% capacity (280 req/s)", () => {
    const traffic = Array(24).fill(50);
    traffic[12] = 500; // > 280 req/s -> needs 2 on-prem servers
    const result = calculateMonthlyCosts(baseWorkload({ hourlyTraffic: traffic }));
    const onPrem = result.models.find((m) => m.id === "on_premise")!;
    expect(onPrem.computeCostInr).toBe(19333.33);
  });
});
