import Link from "next/link";
import { getSession } from "@/lib/auth";
import { getLocationsWithStats, getAlerts } from "@/lib/queries";
import CompareTable from "@/components/CompareTable";
import AlertBanner from "@/components/AlertBanner";
import LocationMap from "@/components/LocationMap";

export default async function DashboardPage() {
  const session = await getSession();
  const locations = await getLocationsWithStats(session!.organizationId);
  const alerts = (await getAlerts(session!.organizationId, false)).slice(0, 5);

  const totalLast24h = locations.reduce((s, l) => s + l.last24h, 0);
  const totalWeek = locations.reduce((s, l) => s + l.week, 0);
  const avgChange = (() => {
    const withChange = locations.filter((l) => l.changePct !== null);
    if (withChange.length === 0) return null;
    return Math.round(withChange.reduce((s, l) => s + (l.changePct ?? 0), 0) / withChange.length);
  })();
  const offlineSensors = locations.filter((l) => l.sensorStatus === "offline").length;

  const kpis = [
    { label: "Obyektlar soni", value: locations.length.toLocaleString() },
    { label: "Tashriflar (24 soat)", value: totalLast24h.toLocaleString() },
    { label: "Tashriflar (7 kun)", value: totalWeek.toLocaleString() },
    {
      label: "O'rtacha o'zgarish",
      value: avgChange === null ? "—" : `${avgChange >= 0 ? "+" : ""}${avgChange}%`,
      accent: avgChange !== null && avgChange < 0 ? "text-red-600" : "text-emerald-600",
    },
  ];

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-xl font-semibold text-slate-900">Dashboard</h1>
        <p className="text-sm text-slate-500">Barcha obyektlar bo&apos;yicha umumiy holat</p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {kpis.map((kpi) => (
          <div key={kpi.label} className="rounded-xl border border-slate-200 bg-white p-4">
            <p className="text-xs font-medium uppercase tracking-wide text-slate-400">{kpi.label}</p>
            <p className={`mt-2 text-2xl font-semibold ${kpi.accent ?? "text-slate-900"}`}>{kpi.value}</p>
          </div>
        ))}
      </div>

      {offlineSensors > 0 && (
        <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
          {offlineSensors} ta sensor offline holatida. Batafsil ma&apos;lumot uchun{" "}
          <Link href="/dashboard/alerts" className="font-medium underline">
            bildirishnomalar
          </Link>{" "}
          sahifasiga o&apos;ting.
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-sm font-semibold text-slate-900">Obyektlar</h2>
            <Link href="/dashboard/locations" className="text-sm font-medium text-sky-600 hover:underline">
              Barchasi →
            </Link>
          </div>
          <CompareTable rows={locations.slice(0, 8)} />
        </div>

        <div>
          <h2 className="mb-3 text-sm font-semibold text-slate-900">Xarita</h2>
          <LocationMap points={locations.map((l) => ({ id: l.id, name: l.name, lat: l.lat, lng: l.lng, category: l.category }))} />
        </div>
      </div>

      <div>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-sm font-semibold text-slate-900">So&apos;nggi bildirishnomalar</h2>
          <Link href="/dashboard/alerts" className="text-sm font-medium text-sky-600 hover:underline">
            Barchasi →
          </Link>
        </div>
        <AlertBanner alerts={alerts} />
      </div>
    </div>
  );
}
