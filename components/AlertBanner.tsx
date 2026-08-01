import Link from "next/link";
import { ALERT_TYPE_LABELS, ALERT_TYPE_STYLES } from "@/lib/labels";

type AlertItem = {
  id: string;
  type: string;
  message: string;
  triggeredAt: Date;
  location: { id: string; name: string };
};

export default function AlertBanner({ alerts }: { alerts: AlertItem[] }) {
  if (alerts.length === 0) {
    return <p className="rounded-xl border border-slate-200 bg-white p-4 text-sm text-slate-400">Faol bildirishnomalar yo&apos;q</p>;
  }

  return (
    <div className="space-y-2">
      {alerts.map((alert) => (
        <Link
          key={alert.id}
          href={`/dashboard/locations/${alert.location.id}`}
          className="flex items-start justify-between gap-4 rounded-xl border border-slate-200 bg-white p-4 transition-colors hover:border-sky-200 hover:bg-sky-50/40"
        >
          <div className="flex items-start gap-3">
            <span className={`mt-0.5 rounded-full px-2 py-0.5 text-xs font-medium ${ALERT_TYPE_STYLES[alert.type] ?? "bg-slate-100 text-slate-600"}`}>
              {ALERT_TYPE_LABELS[alert.type] ?? alert.type}
            </span>
            <div>
              <p className="text-sm font-medium text-slate-900">{alert.location.name}</p>
              <p className="text-sm text-slate-500">{alert.message}</p>
            </div>
          </div>
          <span className="shrink-0 text-xs text-slate-400">
            {new Date(alert.triggeredAt).toLocaleString("uz-UZ", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" })}
          </span>
        </Link>
      ))}
    </div>
  );
}
