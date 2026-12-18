import { describe, expect, it } from "vitest";
import { recommendWorkloadModels } from "@/engines/recommendation";
import type { WorkloadInput } from "@/types/cloudwise";

function makeInput(overrides: Partial<WorkloadInput> = {}): WorkloadInput {
  return {
    users: 500,
    hourlyTraffic: Array(24).fill(150),
    storageGb: 100,
    dataOutGb: 200,
    needsOsControl: false,
    dataOnCampus: false,
    sharedCommunity: false,
    elasticModel: "paas",
    ...overrides,
  };
}

describe("Recommendation Engine (M2)", () => {
  it("recommends IaaS when OS-level control is required", () => {
    const rec = recommendWorkloadModels(makeInput({ needsOsControl: true }));
    expect(rec.serviceModel).toBe("IaaS");
    expect(rec.deploymentModel).toBe("Public");
    expect(rec.reasons.length).toBeGreaterThanOrEqual(2);
  });

  it("recommends SaaS for small user counts without OS control when cheaper than PaaS", () => {
    const rec = recommendWorkloadModels(
      makeInput({ users: 20, hourlyTraffic: Array(24).fill(20), needsOsControl: false })
    );
    expect(rec.serviceModel).toBe("SaaS");
    expect(rec.deploymentModel).toBe("Public");
  });

  it("recommends PaaS when OS control is not needed and SaaS exceeds elastic PaaS cost", () => {
    const rec = recommendWorkloadModels(makeInput({ users: 500, needsOsControl: false }));
    expect(rec.serviceModel).toBe("PaaS");
  });

  it("recommends Private Cloud when data is on campus and traffic is steady within 1 server", () => {
    const rec = recommendWorkloadModels(
      makeInput({ dataOnCampus: true, hourlyTraffic: Array(24).fill(180) })
    );
    expect(rec.deploymentModel).toBe("Private");
  });

  it("recommends Hybrid Cloud when data is on campus and traffic is bursty or exceeds 280 req/s", () => {
    const burstyTraffic = Array(24).fill(20);
    burstyTraffic[10] = 350;
    const rec = recommendWorkloadModels(
      makeInput({ dataOnCampus: true, hourlyTraffic: burstyTraffic })
    );
    expect(rec.deploymentModel).toBe("Hybrid");
  });

  it("recommends Community Cloud when sharedCommunity is enabled and data is not campus-locked", () => {
    const rec = recommendWorkloadModels(
      makeInput({ dataOnCampus: false, sharedCommunity: true })
    );
    expect(rec.deploymentModel).toBe("Community");
  });
});
