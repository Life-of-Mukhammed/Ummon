import Link from "next/link";
import { getSession } from "@/lib/auth";
import { getAlerts } from "@/lib/queries";
import { ALERT_TYPE_LABELS, ALERT_TYPE_STYLES } from "@/lib/labels";
import { resolveAlertAction } from "@/app/actions/alerts";

export default async function AlertsPage({ searchParams }: { searchParams: Promise<{ resolved?: string }> }) {
  const { resolved } = await searchParams;
  const session = await getSession();
  const filter = resolved === "true" ? true : resolved === "false" ? false : undefined;
  const alerts = await getAlerts(session!.organizationId, filter);

  const tabs = [
    { href: "/dashboard/alerts", label: "Barchasi", active: resolved === undefined },
    { href: "/dashboard/alerts?resolved=false", label: "Faol", active: resolved === "false" },
    { href: "/dashboard/alerts?resolved=true", label: "Hal qilingan", active: resolved === "true" },
  ];

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-xl font-semibold text-slate-900">Bildirishnomalar</h1>
        <p className="text-sm text-slate-500">Anomaliya va sensor holati haqida ogohlantirishlar</p>
      </div>

      <div className="flex gap-2">
        {tabs.map((tab) => (
          <Link
            key={tab.label}
            href={tab.href}
            className={`rounded-full px-3 py-1.5 text-sm font-medium ${
              tab.active ? "bg-sky-600 text-white" : "bg-slate-100 text-slate-600 hover:bg-slate-200"
            }`}
          >
            {tab.label}
          </Link>
        ))}
      </div>

      <div className="space-y-2">
        {alerts.length === 0 && (
          <p className="rounded-xl border border-slate-200 bg-white p-4 text-sm text-slate-400">Bildirishnomalar topilmadi</p>
        )}
        {alerts.map((alert) => (
          <div key={alert.id} className="flex items-start justify-between gap-4 rounded-xl border border-slate-200 bg-white p-4">
            <div className="flex items-start gap-3">
              <span className={`mt-0.5 rounded-full px-2 py-0.5 text-xs font-medium ${ALERT_TYPE_STYLES[alert.type] ?? "bg-slate-100 text-slate-600"}`}>
                {ALERT_TYPE_LABELS[alert.type] ?? alert.type}
              </span>
              <div>
                <Link href={`/dashboard/locations/${alert.location.id}`} className="text-sm font-medium text-slate-900 hover:text-sky-600">
                  {alert.location.name}
                </Link>
                <p className="text-sm text-slate-500">{alert.message}</p>
                <p className="mt-1 text-xs text-slate-400">
                  {new Date(alert.triggeredAt).toLocaleString("uz-UZ", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" })}
                </p>
              </div>
            </div>
            {alert.resolved ? (
              <span className="shrink-0 rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-500">Hal qilingan</span>
            ) : (
              <form action={resolveAlertAction.bind(null, alert.id)}>
                <button
                  type="submit"
                  className="shrink-0 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-50"
                >
                  Hal qilindi deb belgilash
                </button>
              </form>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
