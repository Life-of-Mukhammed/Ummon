import { getSession } from "@/lib/auth";
import { getLocationsWithStats, getVisitSeries } from "@/lib/queries";
import { CATEGORY_LABELS } from "@/lib/labels";
import CompareChart from "@/components/CompareChart";
import CompareTable from "@/components/CompareTable";

export default async function ComparePage({ searchParams }: { searchParams: Promise<{ ids?: string | string[] }> }) {
  const { ids } = await searchParams;
  const session = await getSession();
  const locations = await getLocationsWithStats(session!.organizationId);

  const idList = ids ? (Array.isArray(ids) ? ids : [ids]) : locations.slice(0, 3).map((l) => l.id);
  const selected = locations.filter((l) => idList.includes(l.id));

  const seriesByLocation = await Promise.all(selected.map((loc) => getVisitSeries(loc.id, 30)));

  const dateSet = new Set<string>();
  seriesByLocation.forEach((s) => s.forEach((d) => dateSet.add(d.date)));
  const dates = Array.from(dateSet).sort();

  const chartData = dates.map((date) => {
    const row: Record<string, number | string> = { date };
    selected.forEach((loc, i) => {
      const point = seriesByLocation[i].find((d) => d.date === date);
      row[loc.id] = point?.visitCount ?? 0;
    });
    return row;
  });

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-xl font-semibold text-slate-900">Obyektlarni solishtirish</h1>
        <p className="text-sm text-slate-500">Bir nechta obyektni tanlab, tashrif dinamikasini solishtiring</p>
      </div>

      <form className="flex flex-wrap gap-2 rounded-xl border border-slate-200 bg-white p-4">
        {locations.map((loc) => (
          <label
            key={loc.id}
            className="flex cursor-pointer items-center gap-2 rounded-lg border border-slate-200 px-3 py-1.5 text-sm has-[:checked]:border-sky-400 has-[:checked]:bg-sky-50"
          >
            <input type="checkbox" name="ids" value={loc.id} defaultChecked={idList.includes(loc.id)} className="accent-sky-600" />
            {loc.name}
            <span className="text-xs text-slate-400">({CATEGORY_LABELS[loc.category] ?? loc.category})</span>
          </label>
        ))}
        <button type="submit" className="rounded-lg bg-sky-600 px-4 py-1.5 text-sm font-medium text-white hover:bg-sky-700">
          Solishtirish
        </button>
      </form>

      <div className="rounded-xl border border-slate-200 bg-white p-4">
        <CompareChart
          data={chartData}
          series={selected.map((loc) => ({ key: loc.id, label: loc.name }))}
        />
      </div>

      <CompareTable rows={selected} />
    </div>
  );
}
