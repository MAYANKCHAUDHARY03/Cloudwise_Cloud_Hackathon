import { describe, expect, it } from "vitest";
import { simulateElasticity } from "@/engines/elasticity";

function make24(fill: number, overrides: Record<number, number> = {}): number[] {
  return Array.from({ length: 24 }, (_, hour) => overrides[hour] ?? fill);
}

describe("Elasticity Simulation Engine (M4)", () => {
  it("enforces minimum 1 instance at zero traffic", () => {
    const result = simulateElasticity(make24(0), "iaas_small");
    expect(result.minInstances).toBe(1);
    expect(result.fixedPeakInstances).toBe(1);
    expect(result.elasticDailyInstanceHours).toBe(24);
    expect(result.slaBreachHours).toEqual([]);
    expect(result.overProvisioningWastePercent).toBe(0);
    expect(result.monthlySavingsInr).toBe(0);
  });

  it("applies ceiling division at 70% target utilisation boundary", () => {
    // IaaS Small capacity = 100 req/s -> 70% effective = 70 req/s
    const traffic = make24(70, { 5: 71, 6: 140, 7: 141 });
    const result = simulateElasticity(traffic, "iaas_small");
    expect(result.effectiveCapacityRps).toBe(70);
    expect(result.hourly[4].neededInstances).toBe(1);
    expect(result.hourly[5].neededInstances).toBe(2);
    expect(result.hourly[6].neededInstances).toBe(2);
    expect(result.hourly[7].neededInstances).toBe(3);
  });

  it("models the 1-hour scale-up delay as a state transition and detects SLA breaches", () => {
    // Hours 0..23 at 50 req/s (1 instance), sudden spike at hour 10 & 11 to 200 req/s (needs 3)
    const traffic = make24(50, { 10: 200, 11: 200 });
    const result = simulateElasticity(traffic, "iaas_small");

    // Hour 9: steady at 1
    expect(result.hourly[9].activeInstances).toBe(1);
    // Hour 10: spike demands 3, scale-up queued, active remains 1 -> SLA breach & hard overload
    expect(result.hourly[10].neededInstances).toBe(3);
    expect(result.hourly[10].activeInstances).toBe(1);
    expect(result.hourly[10].scalingEvent).toBe("scale_up_queued");
    expect(result.hourly[10].isSlaBreach).toBe(true);
    expect(result.hourly[10].isHardOverload).toBe(true);
    expect(result.hourly[10].utilisationPercent).toBe(200);

    // Hour 11: queued instances arrive, active becomes 3 -> no SLA breach
    expect(result.hourly[11].activeInstances).toBe(3);
    expect(result.hourly[11].scalingEvent).toBe("scale_up_ready");
    expect(result.hourly[11].isSlaBreach).toBe(false);

    // Hour 12: load drops back to 50 req/s -> immediate scale-down to 1
    expect(result.hourly[12].activeInstances).toBe(1);
    expect(result.hourly[12].scalingEvent).toBe("scale_down");
    expect(result.slaBreachHours).toEqual([10]);
  });

  it("tracks multi-step sequential scale-ups across consecutive hours", () => {
    // PaaS capacity = 150, 70% = 105 req/s
    // h=1: 210 (needs 2), h=2: 420 (needs 4), h=3: 420 (needs 4)
    const traffic = make24(50, { 1: 210, 2: 420, 3: 420 });
    const result = simulateElasticity(traffic, "paas");

    expect(result.hourly[1].activeInstances).toBe(1);
    expect(result.hourly[2].activeInstances).toBe(2);
    expect(result.hourly[3].activeInstances).toBe(4);
    expect(result.slaBreachHours).toEqual([1, 2]);
  });

  it("computes over-provisioning waste and monthly savings against fixed peak", () => {
    // 23 hours at 50 req/s (1 instance) + 2 hours peak at 280 req/s (4 small instances)
    const traffic = make24(50, { 12: 280, 13: 280 });
    const result = simulateElasticity(traffic, "iaas_small");

    expect(result.fixedPeakInstances).toBe(4);
    expect(result.fixedDailyInstanceHours).toBe(96); // 4 * 24
    // h=12 stays 1 (delay), h=13 becomes 4, others 1 -> 23*1 + 4 = 27
    expect(result.elasticDailyInstanceHours).toBe(27);
    expect(result.overProvisioningWastePercent).toBe(71.88);
    expect(result.monthlySavingsInr).toBe((96 - 27) * 30 * 4);
  });
});
