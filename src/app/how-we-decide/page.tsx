import { CLOUDWISE_CONFIG } from "@/config/cloudwise.config";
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
          How We Decide — Rules &amp; ABES Cloud Rate Card
        </h1>
        <p className="mt-2 max-w-3xl text-sm leading-relaxed text-slate-600">
          All parameters below are loaded directly from the single centralized
          configuration file (<code>src/config/cloudwise.config.ts</code>).
        </p>
      </section>

      <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs">
        <h2 className="text-base font-semibold text-slate-900">
          Official ABES Cloud Rate Card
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

      <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs">
        <h2 className="text-base font-semibold text-slate-900">
          Decision Rule Framework (To Be Wired in Phase 4)
        </h2>
        <div className="mt-3 grid grid-cols-1 gap-4 md:grid-cols-2 text-sm text-slate-700">
          <div className="rounded-lg border border-slate-200 bg-slate-50 p-4">
            <h3 className="font-semibold text-slate-900">Service Model Rules</h3>
            <ul className="mt-2 list-disc space-y-1.5 pl-5">
              <li>
                <strong>IaaS:</strong> OS-level control is required or custom VM
                infrastructure sizing is needed.
              </li>
              <li>
                <strong>PaaS:</strong> Custom application runtime with variable
                traffic and no OS administration required.
              </li>
              <li>
                <strong>SaaS:</strong> Standard turnkey workload without OS control
                where per-user subscription fits best.
              </li>
            </ul>
          </div>
          <div className="rounded-lg border border-slate-200 bg-slate-50 p-4">
            <h3 className="font-semibold text-slate-900">Deployment Model Rules</h3>
            <ul className="mt-2 list-disc space-y-1.5 pl-5">
              <li>
                <strong>Private:</strong> Data must stay on campus with steady/bounded
                demand.
              </li>
              <li>
                <strong>Hybrid:</strong> Data stays on campus while peak/burst traffic
                overflows to public cloud.
              </li>
              <li>
                <strong>Community:</strong> Shared multi-institution academic/consortium
                compliance requirements.
              </li>
              <li>
                <strong>Public:</strong> Default when campus residency is not required.
              </li>
            </ul>
          </div>
        </div>
      </section>
    </div>
  );
}
