import { getSession } from "@/lib/auth";
import { getLocation, getCompetitors } from "@/lib/queries";
import { notFound } from "next/navigation";
import LocationMap from "@/components/LocationMap";
import { estimateDemographics } from "@/lib/mockDemographics";
import { haversineKm } from "@/lib/geo";

const RADIUS_OPTIONS = [1, 2, 3, 5];

export default async function TradeAreaPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ radius_km?: string }>;
}) {
  const { id } = await params;
  const { radius_km } = await searchParams;
  const session = await getSession();
  const location = await getLocation(id, session!.organizationId);
  if (!location) notFound();

  const radiusKm = RADIUS_OPTIONS.includes(Number(radius_km)) ? Number(radius_km) : 2;
  const demographics = estimateDemographics(location.lat, location.lng, radiusKm);
  const competitors = await getCompetitors(session!.organizationId);
  const nearbyCompetitors = competitors.filter((c) => haversineKm(location.lat, location.lng, c.lat, c.lng) <= radiusKm);

  return (
    <div className="flex flex-col gap-6">
      <div className="rounded-xl border border-slate-200 bg-white p-4">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-sm font-semibold text-slate-900">Trade area (taxminiy catchment)</h2>
          <form className="flex items-center gap-2 text-sm">
            <span className="text-slate-500">Radius:</span>
            {RADIUS_OPTIONS.map((r) => (
              <a
                key={r}
                href={`?radius_km=${r}`}
                className={`rounded-full px-3 py-1 text-xs font-medium ${
                  r === radiusKm ? "bg-sky-600 text-white" : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                }`}
              >
                {r} km
              </a>
            ))}
          </form>
        </div>
        <LocationMap
          points={[{ id: location.id, name: location.name, lat: location.lat, lng: location.lng, category: location.category }]}
          highlightId={location.id}
          radiusPoint={{ lat: location.lat, lng: location.lng }}
          radiusKm={radiusKm}
        />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <p className="text-xs font-medium uppercase tracking-wide text-slate-400">Taxminiy aholi soni ({radiusKm} km)</p>
          <p className="mt-2 text-2xl font-semibold text-slate-900">{demographics.population.toLocaleString()}</p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <p className="text-xs font-medium uppercase tracking-wide text-slate-400">O&apos;rtacha oylik daromad</p>
          <p className="mt-2 text-2xl font-semibold text-slate-900">{demographics.avgIncomeEstimate.toLocaleString()} so&apos;m</p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <p className="text-xs font-medium uppercase tracking-wide text-slate-400">Radius ichidagi raqobatchilar</p>
          <p className="mt-2 text-2xl font-semibold text-slate-900">{nearbyCompetitors.length}</p>
        </div>
      </div>

      <p className="text-xs text-slate-400">
        * Demografik ko&apos;rsatkichlar ochiq ma&apos;lumotlar asosidagi taxminiy baho — TZ bo&apos;limi 2 (demographics_estimates) uchun namunaviy hisoblash.
      </p>
    </div>
  );
}
