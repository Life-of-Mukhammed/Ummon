import { getSession } from "@/lib/auth";
import { getLocation, getVisitSeries } from "@/lib/queries";
import { notFound } from "next/navigation";
import VisitTrendChart from "@/components/VisitTrendChart";
import LocationMap from "@/components/LocationMap";

export default async function LocationOverviewPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const session = await getSession();
  const location = await getLocation(id, session!.organizationId);
  if (!location) notFound();

  const series = await getVisitSeries(id, 7);
  const last7 = series.reduce((s, d) => s + d.visitCount, 0);
  const avgDwell = (() => {
    const withDwell = series.filter((d) => d.avgDwellMinutes !== null);
    if (withDwell.length === 0) return null;
    return Math.round(withDwell.reduce((s, d) => s + (d.avgDwellMinutes ?? 0), 0) / withDwell.length);
  })();

  const sensor = location.sensors[0];

  const kpis = [
    { label: "Tashriflar (7 kun)", value: last7.toLocaleString() },
    { label: "O'rtacha qolish vaqti", value: avgDwell !== null ? `${avgDwell} daq` : "—" },
    { label: "Maydon", value: location.areaSqm ? `${location.areaSqm} m²` : "—" },
    { label: "Sensor holati", value: sensor?.status === "active" ? "Faol" : "Offline", accent: sensor?.status === "active" ? "text-emerald-600" : "text-amber-600" },
  ];

  return (
    <div className="flex flex-col gap-6">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {kpis.map((kpi) => (
          <div key={kpi.label} className="rounded-xl border border-slate-200 bg-white p-4">
            <p className="text-xs font-medium uppercase tracking-wide text-slate-400">{kpi.label}</p>
            <p className={`mt-2 text-2xl font-semibold ${kpi.accent ?? "text-slate-900"}`}>{kpi.value}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-white p-4 lg:col-span-2">
          <h2 className="mb-2 text-sm font-semibold text-slate-900">Oxirgi 7 kunlik tashrif dinamikasi</h2>
          <VisitTrendChart data={series} />
        </div>
        <div>
          <h2 className="mb-2 text-sm font-semibold text-slate-900">Joylashuv</h2>
          <LocationMap
            points={[{ id: location.id, name: location.name, lat: location.lat, lng: location.lng, category: location.category }]}
            highlightId={location.id}
          />
        </div>
      </div>
    </div>
  );
}
