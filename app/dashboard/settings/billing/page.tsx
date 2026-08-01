import { getSession } from "@/lib/auth";
import { getSubscription } from "@/lib/queries";
import { upgradePlanAction } from "@/app/actions/billing";
import PlanBadge from "@/components/PlanBadge";

const PLANS = [
  { id: "trial", name: "Trial", price: "Bepul", features: ["1 obyekt", "7 kunlik tarix", "Email qo'llab-quvvatlash"] },
  { id: "basic", name: "Basic", price: "990,000 so'm/oy", features: ["5 obyektgacha", "30 kunlik tarix", "Asosiy hisobotlar"] },
  { id: "pro", name: "Pro", price: "2,490,000 so'm/oy", features: ["Cheksiz obyekt", "Trade area + raqobatchi tahlili", "Site Selection AI"] },
  { id: "enterprise", name: "Enterprise", price: "Individual", features: ["White-label", "API + SLA", "Shaxsiy menejer"] },
];

export default async function BillingPage() {
  const session = await getSession();
  const subscription = await getSubscription(session!.organizationId);

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-xl font-semibold text-slate-900">Billing</h1>
        <p className="text-sm text-slate-500">Obuna rejasi va to&apos;lov holati</p>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-4">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs font-medium uppercase tracking-wide text-slate-400">Joriy reja</p>
            <div className="mt-1 flex items-center gap-2">
              <PlanBadge plan={subscription?.plan ?? "trial"} />
              <span className="text-sm text-slate-500">
                {subscription?.status === "active" ? "Faol" : subscription?.status ?? "—"}
              </span>
            </div>
          </div>
          {subscription?.currentPeriodEnd && (
            <div className="text-right text-sm text-slate-500">
              <p>Keyingi to&apos;lov sanasi</p>
              <p className="font-medium text-slate-900">
                {new Date(subscription.currentPeriodEnd).toLocaleDateString("uz-UZ")}
              </p>
            </div>
          )}
        </div>
        {subscription?.paymentProvider && (
          <p className="mt-2 text-xs text-slate-400">To&apos;lov provayderi: {subscription.paymentProvider.toUpperCase()}</p>
        )}
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {PLANS.map((plan) => (
          <form key={plan.id} action={upgradePlanAction} className="flex flex-col rounded-xl border border-slate-200 bg-white p-4">
            <input type="hidden" name="plan" value={plan.id} />
            <input type="hidden" name="paymentProvider" value="payme" />
            <p className="text-sm font-semibold text-slate-900">{plan.name}</p>
            <p className="mt-1 text-lg font-bold text-slate-900">{plan.price}</p>
            <ul className="mt-3 flex-1 space-y-1 text-xs text-slate-500">
              {plan.features.map((f) => (
                <li key={f}>• {f}</li>
              ))}
            </ul>
            <button
              type="submit"
              disabled={subscription?.plan === plan.id}
              className="mt-4 rounded-lg bg-sky-600 px-3 py-2 text-sm font-medium text-white transition-colors hover:bg-sky-700 disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-400"
            >
              {subscription?.plan === plan.id ? "Joriy reja" : "Tanlash"}
            </button>
          </form>
        ))}
      </div>

      <div className="flex gap-3 rounded-xl border border-slate-200 bg-white p-4 text-sm text-slate-500">
        <span className="rounded-lg bg-slate-100 px-3 py-1.5 font-medium">Payme</span>
        <span className="rounded-lg bg-slate-100 px-3 py-1.5 font-medium">Click</span>
        <span className="self-center text-xs">— demo integratsiya, real to&apos;lov amalga oshirilmaydi</span>
      </div>
    </div>
  );
}
