import { describe, expect, it } from "vitest";
import type { SupabaseClient } from "@supabase/supabase-js";
import { GET as getHealth } from "@/app/health/route";
import { POST as postEstimate } from "@/app/api/estimate/route";
import { CLOUDWISE_CONFIG } from "@/config/cloudwise.config";
import {
  compareScenarios,
  getScenarioById,
  listScenarios,
  saveScenario,
  ScenarioNotFoundError,
  ScenarioValidationError,
} from "@/engines/scenarios";
import type { SavedScenario, WorkloadInput } from "@/types/cloudwise";

const VALID_INPUT: WorkloadInput = {
  name: "College ERP Test",
  users: 800,
  hourlyTraffic: [...CLOUDWISE_CONFIG.presets[0].hourlyTraffic],
  storageGb: 250,
  dataOutGb: 400,
  needsOsControl: false,
  dataOnCampus: true,
  sharedCommunity: false,
  elasticModel: "paas",
};

function createMockSupabase(initialRows: SavedScenario[] = []): SupabaseClient {
  const store = [...initialRows];

  const mock = {
    from() {
      return {
        insert(payload: Omit<SavedScenario, "id" | "created_at">) {
          const created: SavedScenario = {
            id:
              store.length === 0
                ? "11111111-1111-4111-8111-111111111111"
                : "22222222-2222-4222-8222-222222222222",
            created_at: new Date().toISOString(),
            ...payload,
          };
          store.push(created);
          return {
            select() {
              return {
                async single() {
                  return { data: created, error: null };
                },
              };
            },
          };
        },
        select() {
          return {
            order() {
              return {
                async limit() {
                  return { data: [...store].reverse(), error: null };
                },
              };
            },
            eq(_col: string, val: string) {
              return {
                async maybeSingle() {
                  const found = store.find((row) => row.id === val) ?? null;
                  return { data: found, error: null };
                },
              };
            },
            async in(_col: string, ids: string[]) {
              return {
                data: store.filter((row) => ids.includes(row.id)),
                error: null,
              };
            },
          };
        },
      };
    },
  };

  return mock as unknown as SupabaseClient;
}

describe("REST API & Scenario Persistence/Comparison (M5, M6, M7)", () => {
  it("GET /health returns exact roll_no, problem=2, and non-empty commit", async () => {
    const res = await getHealth();
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body.roll_no).toBe(CLOUDWISE_CONFIG.student.rollNo);
    expect(body.problem).toBe(2);
    expect(typeof body.commit).toBe("string");
    expect(body.commit.length).toBeGreaterThan(0);
  });

  it("POST /api/estimate validates payloads and returns full recommendation, cost, and simulation", async () => {
    const badReq = new Request("http://localhost/api/estimate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ users: 0 }),
    });
    const badRes = await postEstimate(badReq);
    expect(badRes.status).toBe(400);

    const goodReq = new Request("http://localhost/api/estimate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(VALID_INPUT),
    });
    const goodRes = await postEstimate(goodReq);
    expect(goodRes.status).toBe(200);
    const data = await goodRes.json();
    expect(data.recommendation.serviceModel).toBe("PaaS");
    expect(data.recommendation.deploymentModel).toBe("Hybrid");
    expect(data.costComparison.models.length).toBe(7);
    expect(data.elasticitySimulation.hourly.length).toBe(24);
  });

  it("saves, lists, retrieves, and compares scenarios using the Supabase client", async () => {
    const client = createMockSupabase();

    const savedA = await saveScenario("ERP Campus", VALID_INPUT, client);
    const savedB = await saveScenario(
      "Delivery App",
      {
        ...VALID_INPUT,
        name: "Delivery App",
        users: 1200,
        dataOnCampus: false,
        hourlyTraffic: [...CLOUDWISE_CONFIG.presets[1].hourlyTraffic],
      },
      client
    );

    const all = await listScenarios(client);
    expect(all.length).toBe(2);

    const fetchedA = await getScenarioById(savedA.id, client);
    expect(fetchedA?.name).toBe("ERP Campus");

    const missing = await getScenarioById(
      "33333333-3333-4333-8333-333333333333",
      client
    );
    expect(missing).toBeNull();

    await expect(getScenarioById("invalid-uuid", client)).rejects.toBeInstanceOf(
      ScenarioValidationError
    );

    const cmp = await compareScenarios(savedA.id, savedB.id, client);
    expect(cmp.scenarioA.id).toBe(savedA.id);
    expect(cmp.scenarioB.id).toBe(savedB.id);
    expect(typeof cmp.deltas.cheapestCloudDeltaInr).toBe("number");

    await expect(
      compareScenarios(
        savedA.id,
        "33333333-3333-4333-8333-333333333333",
        client
      )
    ).rejects.toBeInstanceOf(ScenarioNotFoundError);
  });
});
