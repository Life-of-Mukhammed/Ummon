import { getSession } from "@/lib/auth";
import { getCompetitors, getLocationsWithStats } from "@/lib/queries";
import { CATEGORY_LABELS } from "@/lib/labels";
import { DISTRICTS } from "@/lib/districts";
import { computeSiteScore } from "@/lib/siteSelection";
import ScoreMap from "@/components/ScoreMap";

const RADIUS_OPTIONS = [1, 2, 3];

export default async function SiteSelectionPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string; district?: string; radius_km?: string }>;
}) {
  const { category = "retail", district, radius_km } = await searchParams;
  const radiusKm = RADIUS_OPTIONS.includes(Number(radius_km)) ? Number(radius_km) : 1;

  const session = await getSession();
  const [competitors, locations] = await Promise.all([
    getCompetitors(session!.organizationId),
    getLocationsWithStats(session!.organizationId),
  ]);

  const scored = DISTRICTS.map((d) => {
    const { score, factors } = computeSiteScore(d.lat, d.lng, category, radiusKm, competitors, locations);
    return { ...d, score, factors };
  }).sort((a, b) => b.score - a.score);

  const selectedDistrict = district ? scored.find((d) => d.name === district) : scored[0];

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-xl font-semibold text-slate-900">Joy tanlash (Site Selection)</h1>
        <p className="text-sm text-slate-500">Kategoriya va tumanni tanlab, AI tavsiya ballini ko&apos;ring</p>
      </div>

      <form className="flex flex-wrap items-end gap-4 rounded-xl border border-slate-200 bg-white p-4">
        <div>
          <label className="mb-1 block text-xs font-medium text-slate-500">Kategoriya</label>
          <select name="category" defaultValue={category} className="rounded-lg border border-slate-300 px-3 py-2 text-sm">
            {Object.entries(CATEGORY_LABELS).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium text-slate-500">Tuman</label>
          <select name="district" defaultValue={district ?? scored[0]?.name} className="rounded-lg border border-slate-300 px-3 py-2 text-sm">
            {DISTRICTS.map((d) => (
              <option key={d.name} value={d.name}>
                {d.name}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium text-slate-500">Radius</label>
          <select name="radius_km" defaultValue={String(radiusKm)} className="rounded-lg border border-slate-300 px-3 py-2 text-sm">
            {RADIUS_OPTIONS.map((r) => (
              <option key={r} value={r}>
                {r} km
              </option>
            ))}
          </select>
        </div>
        <button type="submit" className="rounded-lg bg-sky-600 px-4 py-2 text-sm font-medium text-white hover:bg-sky-700">
          Hisoblash
        </button>
      </form>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <div className="rounded-xl border border-slate-200 bg-white p-4">
            <h2 className="mb-3 text-sm font-semibold text-slate-900">Tumanlar bo&apos;yicha ball xaritasi</h2>
            <ScoreMap points={scored.map((d) => ({ id: d.name, name: d.name, lat: d.lat, lng: d.lng, score: d.score }))} highlightId={selectedDistrict?.name} />
          </div>
        </div>

        {selectedDistrict && (
          <div className="rounded-xl border border-slate-200 bg-white p-4">
            <p className="text-xs font-medium uppercase tracking-wide text-slate-400">{selectedDistrict.name}</p>
            <p className="mt-1 text-4xl font-bold text-slate-900">{selectedDistrict.score}</p>
            <p className="mb-4 text-xs text-slate-400">0-100 ball, yuqori = yaxshi tavsiya</p>
            <dl className="space-y-2 text-sm">
              <div className="flex justify-between">
                <dt className="text-slate-500">Taxminiy aholi zichligi</dt>
                <dd className="font-medium text-slate-900">{selectedDistrict.factors.population_density.toLocaleString()}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-500">O&apos;rtacha daromad</dt>
                <dd className="font-medium text-slate-900">{selectedDistrict.factors.avg_income_estimate.toLocaleString()} so&apos;m</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-500">Raqobatchilar soni</dt>
                <dd className="font-medium text-slate-900">{selectedDistrict.factors.competitor_count}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-500">Taxminiy tashrif (kunlik)</dt>
                <dd className="font-medium text-slate-900">{selectedDistrict.factors.foot_traffic_estimate}</dd>
              </div>
            </dl>
          </div>
        )}
      </div>

      <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50 text-left text-xs uppercase tracking-wide text-slate-500">
              <th className="px-4 py-3">Tuman</th>
              <th className="px-4 py-3 text-right">Ball</th>
              <th className="px-4 py-3 text-right">Aholi</th>
              <th className="px-4 py-3 text-right">Raqobatchilar</th>
              <th className="px-4 py-3 text-right">Taxminiy tashrif</th>
            </tr>
          </thead>
          <tbody>
            {scored.map((d) => (
              <tr key={d.name} className="border-b border-slate-100 last:border-0">
                <td className="px-4 py-3 font-medium text-slate-900">{d.name}</td>
                <td className="px-4 py-3 text-right font-semibold text-slate-900">{d.score}</td>
                <td className="px-4 py-3 text-right text-slate-700">{d.factors.population_density.toLocaleString()}</td>
                <td className="px-4 py-3 text-right text-slate-700">{d.factors.competitor_count}</td>
                <td className="px-4 py-3 text-right text-slate-700">{d.factors.foot_traffic_estimate}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <p className="text-xs text-slate-400">
        * Ball hisoblash taxminiy modelga asoslangan (aholi zichligi, daromad, raqobat, tashrif taxminlari) — TZ 3.6 bo&apos;limidagi Site Selection API konsepsiyasi asosida.
      </p>
    </div>
  );
}
