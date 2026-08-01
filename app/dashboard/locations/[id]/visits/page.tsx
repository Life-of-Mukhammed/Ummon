import { getSession } from "@/lib/auth";
import { getLocation, getVisitSeries, getHeatmap } from "@/lib/queries";
import { notFound } from "next/navigation";
import VisitTrendChart from "@/components/VisitTrendChart";
import HeatmapGrid from "@/components/HeatmapGrid";

export default async function LocationVisitsPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const session = await getSession();
  const location = await getLocation(id, session!.organizationId);
  if (!location) notFound();

  const [series, heatmap] = await Promise.all([getVisitSeries(id, 30), getHeatmap(id, 28)]);

  return (
    <div className="flex flex-col gap-6">
      <div className="rounded-xl border border-slate-200 bg-white p-4">
        <h2 className="mb-1 text-sm font-semibold text-slate-900">Oxirgi 30 kunlik tashrif dinamikasi</h2>
        <p className="mb-3 text-xs text-slate-400">Kunlik agregat tashriflar soni</p>
        <VisitTrendChart data={series} />
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-4">
        <h2 className="mb-1 text-sm font-semibold text-slate-900">Hafta / soat issiqlik xaritasi</h2>
        <p className="mb-3 text-xs text-slate-400">Oxirgi 28 kun bo&apos;yicha o&apos;rtacha soatlik tashriflar</p>
        <HeatmapGrid data={heatmap} />
      </div>
    </div>
  );
}
