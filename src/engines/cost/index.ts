import { CLOUDWISE_CONFIG, type IaasSizeKey } from "@/config/cloudwise.config";
import { simulateElasticity } from "@/engines/elasticity";
import type {
  CostComparisonResult,
  ElasticitySimulationResult,
  MonthlyCostRow,
  WorkloadInput,
} from "@/types/cloudwise";

function round2(value: number): number {
  return Math.round(value * 100) / 100;
}

/**
 * Computes 30-day monthly costs across On-Demand IaaS (Small/Medium/Large),
 * Reserved IaaS (best-fit 40% off × 720h), PaaS, SaaS, and On-Premise,
 * breaking out Compute, Storage, and Data Transfer Out separately.
 */
export function calculateMonthlyCosts(
  input: WorkloadInput,
  precomputedSimulation?: ElasticitySimulationResult
): CostComparisonResult {
  const { daysPerMonth, hoursPerMonth, currency, targetUtilisation, minInstances } =
    CLOUDWISE_CONFIG.systemParameters;
  const {
    iaas,
    reservedIaaS,
    paas,
    saas,
    onPremise,
    storagePerGbMonthInr,
    dataTransferOutPerGbInr,
  } = CLOUDWISE_CONFIG.rateCard;

  const storageCostInr = round2(input.storageGb * storagePerGbMonthInr);
  const transferCostInr = round2(input.dataOutGb * dataTransferOutPerGbInr);

  const getSim = (optionId: "iaas_small" | "iaas_medium" | "iaas_large" | "paas") =>
    precomputedSimulation && precomputedSimulation.optionId === optionId
      ? precomputedSimulation
      : simulateElasticity(input.hourlyTraffic, optionId);

  const smallSim = getSim("iaas_small");
  const mediumSim = getSim("iaas_medium");
  const largeSim = getSim("iaas_large");
  const paasSim = getSim("paas");

  const models: MonthlyCostRow[] = [
    {
      id: "iaas_ondemand_small",
      label: `On-Demand ${iaas.small.label}`,
      category: "iaas_ondemand",
      computeCostInr: smallSim.elasticMonthlyComputeCostInr,
      storageCostInr,
      transferCostInr,
      totalCostInr: round2(
        smallSim.elasticMonthlyComputeCostInr + storageCostInr + transferCostInr
      ),
      notes: `${smallSim.elasticDailyInstanceHours} instance-hrs/day (peak ${smallSim.fixedPeakInstances})`,
    },
    {
      id: "iaas_ondemand_medium",
      label: `On-Demand ${iaas.medium.label}`,
      category: "iaas_ondemand",
      computeCostInr: mediumSim.elasticMonthlyComputeCostInr,
      storageCostInr,
      transferCostInr,
      totalCostInr: round2(
        mediumSim.elasticMonthlyComputeCostInr + storageCostInr + transferCostInr
      ),
      notes: `${mediumSim.elasticDailyInstanceHours} instance-hrs/day (peak ${mediumSim.fixedPeakInstances})`,
    },
    {
      id: "iaas_ondemand_large",
      label: `On-Demand ${iaas.large.label}`,
      category: "iaas_ondemand",
      computeCostInr: largeSim.elasticMonthlyComputeCostInr,
      storageCostInr,
      transferCostInr,
      totalCostInr: round2(
        largeSim.elasticMonthlyComputeCostInr + storageCostInr + transferCostInr
      ),
      notes: `${largeSim.elasticDailyInstanceHours} instance-hrs/day (peak ${largeSim.fixedPeakInstances})`,
    },
  ];

  // Reserved IaaS: 40% off hourly rate, charged for all 720 hours/month at peak capacity.
  const reservedCandidates: {
    size: IaasSizeKey;
    label: string;
    peakInstances: number;
    computeCostInr: number;
  }[] = (
    [
      { size: "small", sim: smallSim, tier: iaas.small },
      { size: "medium", sim: mediumSim, tier: iaas.medium },
      { size: "large", sim: largeSim, tier: iaas.large },
    ] as const
  ).map(({ size, sim, tier }) => {
    const discountedHourly = tier.hourlyRateInr * (1 - reservedIaaS.discountFraction);
    const computeCostInr = round2(
      sim.fixedPeakInstances * discountedHourly * reservedIaaS.billedHoursPerMonth
    );
    return {
      size,
      label: tier.label,
      peakInstances: sim.fixedPeakInstances,
      computeCostInr,
    };
  });

  reservedCandidates.sort((a, b) => a.computeCostInr - b.computeCostInr);
  const bestReserved = reservedCandidates[0];

  models.push({
    id: `iaas_reserved_${bestReserved.size}`,
    label: `Reserved ${bestReserved.label} (40% off, 720h)`,
    category: "iaas_reserved",
    computeCostInr: bestReserved.computeCostInr,
    storageCostInr,
    transferCostInr,
    totalCostInr: round2(
      bestReserved.computeCostInr + storageCostInr + transferCostInr
    ),
    notes: `${bestReserved.peakInstances} reserved instance(s) × ${reservedIaaS.billedHoursPerMonth}h`,
  });

  models.push({
    id: "paas",
    label: paas.label,
    category: "paas",
    computeCostInr: paasSim.elasticMonthlyComputeCostInr,
    storageCostInr,
    transferCostInr,
    totalCostInr: round2(
      paasSim.elasticMonthlyComputeCostInr + storageCostInr + transferCostInr
    ),
    notes: `${paasSim.elasticDailyInstanceHours} instance-hrs/day (peak ${paasSim.fixedPeakInstances})`,
  });

  const saasComputeInr = round2(input.users * saas.monthlyPerUserInr);
  models.push({
    id: "saas",
    label: saas.label,
    category: "saas",
    computeCostInr: saasComputeInr,
    storageCostInr,
    transferCostInr,
    totalCostInr: round2(saasComputeInr + storageCostInr + transferCostInr),
    notes: `${input.users} users × ₹${saas.monthlyPerUserInr}/user/mo`,
  });

  // On-Premise Server (= VM Large, 400 req/s): ₹2,40,000 over 36 months + ₹3,000/mo upkeep.
  const peakRps = Math.max(...input.hourlyTraffic, 0);
  const onPremEffectiveCapacity = onPremise.capacityRps * targetUtilisation;
  const onPremServersNeeded = Math.max(
    minInstances,
    Math.ceil(peakRps / onPremEffectiveCapacity)
  );
  const monthlyAmortizedCapex =
    onPremise.capexOneTimeInr / onPremise.amortizationMonths;
  const onPremComputeInr = round2(
    onPremServersNeeded * (monthlyAmortizedCapex + onPremise.monthlyPowerUpkeepInr)
  );

  models.push({
    id: "on_premise",
    label: onPremise.label,
    category: "on_premise",
    computeCostInr: onPremComputeInr,
    storageCostInr,
    transferCostInr,
    totalCostInr: round2(onPremComputeInr + storageCostInr + transferCostInr),
    notes: `${onPremServersNeeded} server(s) amortized over ${onPremise.amortizationMonths} mo + upkeep`,
  });

  const cloudModels = models.filter((row) => row.category !== "on_premise");
  const cheapestCloud = cloudModels.reduce((best, curr) =>
    curr.totalCostInr < best.totalCostInr ? curr : best
  );

  return {
    currency,
    daysPerMonth,
    hoursPerMonth,
    models,
    cheapestCloudModelId: cheapestCloud.id,
  };
}
