import { CLOUDWISE_CONFIG } from "@/config/cloudwise.config";
import { RECOMMENDATION_RULES_CATALOG } from "@/engines/recommendation";
import { StatusBadge } from "@/components/common/StatusBadge";

export default function HowWeDecidePage() {
  const { systemParameters, rateCard } = CLOUDWISE_CONFIG;
  const iaasTiers = Object.values(rateCard.iaas);

  return (
    <div className="space-y-6">
      <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs">
        <div className="flex flex-wrap items-center gap-2">
          <StatusBadge label="Transparent Rules & Rate Card" variant="info" />
          <StatusBadge label="Units 1–3 Aligned" variant="neutral" />
        </div>
        <h1 className="mt-2 text-2xl font-bold tracking-tight text-slate-900">
          How We Decide — Criteria, Rules &amp; ABES Cloud Rate Card
        </h1>
        <p className="mt-2 max-w-3xl text-sm leading-relaxed text-slate-600">
          Every recommendation, monthly cost figure, and scaling step in CloudWise
          is generated deterministically from{" "}
          <code>src/config/cloudwise.config.ts</code> and the rules documented
          below.
        </p>

        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3 text-xs">
          <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
            <div className="text-slate-500">Target Utilisation</div>
            <div className="mt-1 font-semibold text-slate-900">
              {Math.round(systemParameters.targetUtilisation * 100)}% per instance
            </div>
          </div>
          <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
            <div className="text-slate-500">Minimum Instances</div>
            <div className="mt-1 font-semibold text-slate-900">
              {systemParameters.minInstances} active every hour
            </div>
          </div>
          <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
            <div className="text-slate-500">Scale-Up Delay</div>
            <div className="mt-1 font-semibold text-slate-900">
              {systemParameters.scaleUpDelayHours} hour lag before serving traffic
            </div>
          </div>
        </div>
      </section>

      {/* Service Model Decision Rules */}
      <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs space-y-4">
        <h2 className="text-base font-semibold text-slate-900">
          1. Service Model Selection Rules (IaaS vs. PaaS vs. SaaS)
        </h2>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {RECOMMENDATION_RULES_CATALOG.serviceModels.map((item) => (
            <div
              key={item.model}
              className="rounded-lg border border-slate-200 bg-slate-50 p-4 space-y-2.5 text-xs"
            >
              <div className="text-sm font-bold text-slate-900">{item.model}</div>
              <p className="text-slate-700 leading-relaxed">{item.rule}</p>
              <div>
                <div className="font-semibold text-emerald-800">Advantages</div>
                <ul className="mt-1 list-disc space-y-0.5 pl-4 text-slate-600">
                  {item.advantages.map((adv, idx) => (
                    <li key={idx}>{adv}</li>
                  ))}
                </ul>
              </div>
              <div>
                <div className="font-semibold text-amber-800">Limitations</div>
                <ul className="mt-1 list-disc space-y-0.5 pl-4 text-slate-600">
                  {item.limitations.map((lim, idx) => (
                    <li key={idx}>{lim}</li>
                  ))}
                </ul>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Deployment Model Decision Rules */}
      <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs space-y-4">
        <h2 className="text-base font-semibold text-slate-900">
          2. Deployment Model Selection Rules (Public, Private, Hybrid, Community)
        </h2>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {RECOMMENDATION_RULES_CATALOG.deploymentModels.map((item) => (
            <div
              key={item.model}
              className="rounded-lg border border-slate-200 bg-slate-50 p-4 space-y-2.5 text-xs"
            >
              <div className="text-sm font-bold text-slate-900">
                {item.model} Cloud
              </div>
              <p className="text-slate-700 leading-relaxed">{item.rule}</p>
              <div>
                <div className="font-semibold text-emerald-800">Advantages</div>
                <ul className="mt-1 list-disc space-y-0.5 pl-4 text-slate-600">
                  {item.advantages.map((adv, idx) => (
                    <li key={idx}>{adv}</li>
                  ))}
                </ul>
              </div>
              <div>
                <div className="font-semibold text-amber-800">Limitations</div>
                <ul className="mt-1 list-disc space-y-0.5 pl-4 text-slate-600">
                  {item.limitations.map((lim, idx) => (
                    <li key={idx}>{lim}</li>
                  ))}
                </ul>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Rate Card */}
      <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs">
        <h2 className="text-base font-semibold text-slate-900">
          3. Official ABES Cloud Rate Card (30-Day Billing)
        </h2>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-xs uppercase text-slate-500">
                <th className="py-2.5 pr-4">Option</th>
                <th className="py-2.5 pr-4">Price</th>
                <th className="py-2.5">Capacity</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700">
              {iaasTiers.map((tier) => (
                <tr key={tier.id}>
                  <td className="py-2.5 pr-4 font-medium text-slate-900">
                    {tier.label}
                  </td>
                  <td className="py-2.5 pr-4">
                    {systemParameters.currencySymbol}
                    {tier.hourlyRateInr} / hour
                  </td>
                  <td className="py-2.5">{tier.capacityRps} req/s</td>
                </tr>
              ))}
              <tr>
                <td className="py-2.5 pr-4 font-medium text-slate-900">
                  Reserved IaaS (any size)
                </td>
                <td className="py-2.5 pr-4">
                  {Math.round(rateCard.reservedIaaS.discountFraction * 100)}% off,
                  charged for all {rateCard.reservedIaaS.billedHoursPerMonth} hours/month
                </td>
                <td className="py-2.5">Same as on-demand</td>
              </tr>
              <tr>
                <td className="py-2.5 pr-4 font-medium text-slate-900">
                  {rateCard.paas.label}
                </td>
                <td className="py-2.5 pr-4">
                  {systemParameters.currencySymbol}
                  {rateCard.paas.hourlyRateInr} / hour
                </td>
                <td className="py-2.5">{rateCard.paas.capacityRps} req/s</td>
              </tr>
              <tr>
                <td className="py-2.5 pr-4 font-medium text-slate-900">
                  {rateCard.saas.label}
                </td>
                <td className="py-2.5 pr-4">
                  {systemParameters.currencySymbol}
                  {rateCard.saas.monthlyPerUserInr} / user / month
                </td>
                <td className="py-2.5">{rateCard.saas.capacityLabel}</td>
              </tr>
              <tr>
                <td className="py-2.5 pr-4 font-medium text-slate-900">
                  {rateCard.onPremise.label}
                </td>
                <td className="py-2.5 pr-4">
                  {systemParameters.currencySymbol}
                  {rateCard.onPremise.capexOneTimeInr.toLocaleString("en-IN")} over{" "}
                  {rateCard.onPremise.amortizationMonths} months +{" "}
                  {systemParameters.currencySymbol}
                  {rateCard.onPremise.monthlyPowerUpkeepInr.toLocaleString("en-IN")}
                  /month upkeep
                </td>
                <td className="py-2.5">{rateCard.onPremise.capacityRps} req/s</td>
              </tr>
              <tr>
                <td className="py-2.5 pr-4 font-medium text-slate-900">Storage</td>
                <td className="py-2.5 pr-4">
                  {systemParameters.currencySymbol}
                  {rateCard.storagePerGbMonthInr} / GB-month
                </td>
                <td className="py-2.5">–</td>
              </tr>
              <tr>
                <td className="py-2.5 pr-4 font-medium text-slate-900">
                  Data Transfer Out
                </td>
                <td className="py-2.5 pr-4">
                  {systemParameters.currencySymbol}
                  {rateCard.dataTransferOutPerGbInr} / GB
                </td>
                <td className="py-2.5">–</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
