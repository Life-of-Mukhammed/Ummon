import Link from "next/link";
import { getSession } from "@/lib/auth";
import { getLocationsWithStats } from "@/lib/queries";
import { CATEGORY_LABELS } from "@/lib/labels";
import LocationMap from "@/components/LocationMap";

export default async function LocationsPage() {
  const session = await getSession();
  const locations = await getLocationsWithStats(session!.organizationId);

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold text-slate-900">Obyektlar</h1>
          <p className="text-sm text-slate-500">{locations.length} ta obyekt ro&apos;yxatdan o&apos;tgan</p>
        </div>
        <Link
          href="/dashboard/locations/new"
          className="rounded-lg bg-sky-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-sky-700"
        >
          + Yangi obyekt
        </Link>
      </div>

      <LocationMap points={locations.map((l) => ({ id: l.id, name: l.name, lat: l.lat, lng: l.lng, category: l.category }))} />

      <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50 text-left text-xs uppercase tracking-wide text-slate-500">
              <th className="px-4 py-3">Nomi</th>
              <th className="px-4 py-3">Kategoriya</th>
              <th className="px-4 py-3">Manzil</th>
              <th className="px-4 py-3 text-right">24 soat</th>
              <th className="px-4 py-3">Sensor</th>
              <th className="px-4 py-3 text-right">Alertlar</th>
            </tr>
          </thead>
          <tbody>
            {locations.map((loc) => (
              <tr key={loc.id} className="border-b border-slate-100 last:border-0 hover:bg-slate-50">
                <td className="px-4 py-3">
                  <Link href={`/dashboard/locations/${loc.id}`} className="font-medium text-slate-900 hover:text-sky-600">
                    {loc.name}
                  </Link>
                </td>
                <td className="px-4 py-3 text-slate-500">{CATEGORY_LABELS[loc.category] ?? loc.category}</td>
                <td className="px-4 py-3 text-slate-500">{loc.address}</td>
                <td className="px-4 py-3 text-right text-slate-700">{loc.last24h.toLocaleString()}</td>
                <td className="px-4 py-3">
                  <span
                    className={`inline-flex items-center gap-1.5 text-xs font-medium ${
                      loc.sensorStatus === "active" ? "text-emerald-600" : "text-amber-600"
                    }`}
                  >
                    <span
                      className={`h-1.5 w-1.5 rounded-full ${loc.sensorStatus === "active" ? "bg-emerald-500" : "bg-amber-500"}`}
                    />
                    {loc.sensorStatus === "active" ? "Faol" : "Offline"}
                  </span>
                </td>
                <td className="px-4 py-3 text-right">
                  {loc.activeAlerts > 0 ? (
                    <span className="rounded-full bg-red-100 px-2 py-0.5 text-xs font-semibold text-red-600">{loc.activeAlerts}</span>
                  ) : (
                    <span className="text-slate-300">0</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
