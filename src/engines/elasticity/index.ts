import { CLOUDWISE_CONFIG, type ElasticOptionKey } from "@/config/cloudwise.config";
import type {
  ElasticitySimulationResult,
  HourlyElasticityPoint,
  ScalingEventType,
} from "@/types/cloudwise";

function round2(value: number): number {
  return Math.round(value * 100) / 100;
}

export interface ComputeOptionSpec {
  id: ElasticOptionKey;
  label: string;
  hourlyRateInr: number;
  capacityRps: number;
}

export function getElasticOptionSpec(optionId: ElasticOptionKey): ComputeOptionSpec {
  const { iaas, paas } = CLOUDWISE_CONFIG.rateCard;
  switch (optionId) {
    case "iaas_small":
      return {
        id: "iaas_small",
        label: iaas.small.label,
        hourlyRateInr: iaas.small.hourlyRateInr,
        capacityRps: iaas.small.capacityRps,
      };
    case "iaas_medium":
      return {
        id: "iaas_medium",
        label: iaas.medium.label,
        hourlyRateInr: iaas.medium.hourlyRateInr,
        capacityRps: iaas.medium.capacityRps,
      };
    case "iaas_large":
      return {
        id: "iaas_large",
        label: iaas.large.label,
        hourlyRateInr: iaas.large.hourlyRateInr,
        capacityRps: iaas.large.capacityRps,
      };
    case "paas":
      return {
        id: "paas",
        label: paas.label,
        hourlyRateInr: paas.hourlyRateInr,
        capacityRps: paas.capacityRps,
      };
  }
}

/**
 * Deterministic 24-hour Elasticity Simulator.
 *
 * Official formula:
 *   needed[h] = max(minInstances, ceil(traffic[h] / (capacity * targetUtilisation)))
 *
 * Scale-up delay state machine:
 *   - Hour 0 starts warm at needed[0] (never below minInstances).
 *   - When needed[h] > currentActive, new instances are queued and serve traffic
 *     only from hour h + scaleUpDelayHours.
 *   - When needed[h] < currentActive, scale-down happens immediately (and cancels
 *     higher pending scale-up requests).
 *   - An SLA breach hour occurs whenever activeInstances < neededInstances
 *     (exceeding the 70% target utilisation threshold due to scale-up delay).
 */
export function simulateElasticity(
  hourlyTraffic: readonly number[],
  optionId: ElasticOptionKey = "paas"
): ElasticitySimulationResult {
  if (hourlyTraffic.length !== 24) {
    throw new Error("hourlyTraffic must contain exactly 24 hourly values.");
  }

  const {
    targetUtilisation,
    minInstances,
    scaleUpDelayHours,
    daysPerMonth,
  } = CLOUDWISE_CONFIG.systemParameters;

  const spec = getElasticOptionSpec(optionId);
  const effectiveCapacityRps = round2(spec.capacityRps * targetUtilisation);

  const neededByHour = hourlyTraffic.map((rps) => {
    const safeRps = Math.max(0, rps);
    return Math.max(minInstances, Math.ceil(safeRps / effectiveCapacityRps));
  });

  const fixedPeakInstances = Math.max(...neededByHour);

  interface PendingScaleUp {
    readyAtHour: number;
    targetCount: number;
  }

  let currentActive = neededByHour[0];
  let pendingQueue: PendingScaleUp[] = [];

  const hourly: HourlyElasticityPoint[] = [];
  const slaBreachHours: number[] = [];
  const hardOverloadHours: number[] = [];

  for (let hour = 0; hour < 24; hour++) {
    const trafficRps = Math.max(0, hourlyTraffic[hour]);
    const needed = neededByHour[hour];
    let scalingEvent: ScalingEventType = "steady";

    if (hour > 0) {
      // 1. Apply any instances whose scale-up delay has completed by this hour.
      const readyItems = pendingQueue.filter((item) => item.readyAtHour <= hour);
      if (readyItems.length > 0) {
        const arrivedMax = Math.max(...readyItems.map((item) => item.targetCount));
        if (arrivedMax > currentActive) {
          currentActive = arrivedMax;
          scalingEvent = "scale_up_ready";
        }
        pendingQueue = pendingQueue.filter((item) => item.readyAtHour > hour);
      }

      // 2. Compare desired instances against currently active capacity.
      if (needed < currentActive) {
        currentActive = Math.max(minInstances, needed);
        // Cancel any pending scale-up above current target since load dropped.
        pendingQueue = pendingQueue.filter((item) => item.targetCount <= currentActive);
        scalingEvent = "scale_down";
      } else if (needed > currentActive) {
        if (scaleUpDelayHours <= 0) {
          currentActive = needed;
          scalingEvent = "scale_up_ready";
        } else {
          const alreadyPendingMax = pendingQueue.reduce(
            (max, item) => Math.max(max, item.targetCount),
            currentActive
          );
          if (needed > alreadyPendingMax) {
            pendingQueue.push({
              readyAtHour: hour + scaleUpDelayHours,
              targetCount: needed,
            });
          }
          if (scalingEvent === "steady") {
            scalingEvent = "scale_up_queued";
          }
        }
      }
    }

    const totalCapacityRps = currentActive * spec.capacityRps;
    const utilisationPercent =
      totalCapacityRps > 0 ? round2((trafficRps / totalCapacityRps) * 100) : 0;

    const isSlaBreach = currentActive < needed;
    const isHardOverload = trafficRps > totalCapacityRps;

    if (isSlaBreach) {
      slaBreachHours.push(hour);
    }
    if (isHardOverload) {
      hardOverloadHours.push(hour);
    }

    hourly.push({
      hour,
      trafficRps,
      neededInstances: needed,
      activeInstances: currentActive,
      fixedPeakInstances,
      utilisationPercent,
      scalingEvent,
      isSlaBreach,
      isHardOverload,
    });
  }

  const fixedDailyInstanceHours = fixedPeakInstances * 24;
  const elasticDailyInstanceHours = hourly.reduce(
    (sum, point) => sum + point.activeInstances,
    0
  );

  const fixedMonthlyComputeCostInr = round2(
    fixedDailyInstanceHours * daysPerMonth * spec.hourlyRateInr
  );
  const elasticMonthlyComputeCostInr = round2(
    elasticDailyInstanceHours * daysPerMonth * spec.hourlyRateInr
  );
  const monthlySavingsInr = round2(
    fixedMonthlyComputeCostInr - elasticMonthlyComputeCostInr
  );
  const overProvisioningWastePercent =
    fixedDailyInstanceHours > 0
      ? round2(
          ((fixedDailyInstanceHours - elasticDailyInstanceHours) /
            fixedDailyInstanceHours) *
            100
        )
      : 0;

  return {
    optionId,
    optionLabel: spec.label,
    capacityPerInstanceRps: spec.capacityRps,
    effectiveCapacityRps,
    targetUtilisation,
    minInstances,
    scaleUpDelayHours,
    fixedPeakInstances,
    fixedDailyInstanceHours,
    elasticDailyInstanceHours,
    fixedMonthlyComputeCostInr,
    elasticMonthlyComputeCostInr,
    monthlySavingsInr,
    overProvisioningWastePercent,
    slaBreachHours,
    hardOverloadHours,
    hourly,
  };
}
