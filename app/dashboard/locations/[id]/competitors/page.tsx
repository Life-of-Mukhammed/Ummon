import { getSession } from "@/lib/auth";
import { getLocation, getCompetitors } from "@/lib/queries";
import { notFound } from "next/navigation";
import LocationMap from "@/components/LocationMap";
import { haversineKm } from "@/lib/geo";
import { CATEGORY_LABELS } from "@/lib/labels";

export default async function CompetitorsPage({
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

  const radiusKm = Number(radius_km) > 0 ? Number(radius_km) : 1;
  const allCompetitors = await getCompetitors(session!.organizationId);
  const nearby = allCompetitors
    .map((c) => ({ ...c, distanceKm: haversineKm(location.lat, location.lng, c.lat, c.lng) }))
    .filter((c) => c.distanceKm <= radiusKm)
    .sort((a, b) => a.distanceKm - b.distanceKm);

  return (
    <div className="flex flex-col gap-6">
      <div className="rounded-xl border border-slate-200 bg-white p-4">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-sm font-semibold text-slate-900">Raqobatchilar</h2>
          <form className="flex items-center gap-2 text-sm">
            <span className="text-slate-500">Radius:</span>
            {[0.5, 1, 2, 3].map((r) => (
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
          points={[
            { id: location.id, name: location.name, lat: location.lat, lng: location.lng, category: location.category },
            ...nearby.map((c) => ({ id: c.id, name: c.name, lat: c.lat, lng: c.lng, kind: "competitor" as const })),
          ]}
          highlightId={location.id}
          radiusPoint={{ lat: location.lat, lng: location.lng }}
          radiusKm={radiusKm}
        />
      </div>

      <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50 text-left text-xs uppercase tracking-wide text-slate-500">
              <th className="px-4 py-3">Nomi</th>
              <th className="px-4 py-3">Kategoriya</th>
              <th className="px-4 py-3 text-right">Masofa</th>
              <th className="px-4 py-3">Manba</th>
              <th className="px-4 py-3 text-right">Reyting</th>
            </tr>
          </thead>
          <tbody>
            {nearby.length === 0 && (
              <tr>
                <td colSpan={5} className="px-4 py-6 text-center text-sm text-slate-400">
                  Berilgan radiusda raqobatchilar topilmadi
                </td>
              </tr>
            )}
            {nearby.map((c) => (
              <tr key={c.id} className="border-b border-slate-100 last:border-0">
                <td className="px-4 py-3 font-medium text-slate-900">{c.name}</td>
                <td className="px-4 py-3 text-slate-500">{CATEGORY_LABELS[c.category] ?? c.category}</td>
                <td className="px-4 py-3 text-right text-slate-700">{c.distanceKm.toFixed(2)} km</td>
                <td className="px-4 py-3 text-slate-500 uppercase">{c.externalSource}</td>
                <td className="px-4 py-3 text-right text-slate-700">{c.rating ?? "—"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
