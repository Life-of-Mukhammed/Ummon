import { CATEGORY_LABELS } from "@/lib/labels";

type Row = {
  id: string;
  name: string;
  category: string;
  week: number;
  last24h: number;
  changePct: number | null;
  activeAlerts: number;
};

export default function CompareTable({ rows }: { rows: Row[] }) {
  return (
    <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-slate-200 bg-slate-50 text-left text-xs uppercase tracking-wide text-slate-500">
            <th className="px-4 py-3">Obyekt</th>
            <th className="px-4 py-3">Kategoriya</th>
            <th className="px-4 py-3 text-right">Oxirgi 24 soat</th>
            <th className="px-4 py-3 text-right">Oxirgi 7 kun</th>
            <th className="px-4 py-3 text-right">O&apos;zgarish</th>
            <th className="px-4 py-3 text-right">Faol alertlar</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.id} className="border-b border-slate-100 last:border-0">
              <td className="px-4 py-3 font-medium text-slate-900">{row.name}</td>
              <td className="px-4 py-3 text-slate-500">{CATEGORY_LABELS[row.category] ?? row.category}</td>
              <td className="px-4 py-3 text-right text-slate-700">{row.last24h.toLocaleString()}</td>
              <td className="px-4 py-3 text-right text-slate-700">{row.week.toLocaleString()}</td>
              <td className="px-4 py-3 text-right">
                {row.changePct === null ? (
                  <span className="text-slate-400">—</span>
                ) : (
                  <span className={row.changePct >= 0 ? "text-emerald-600" : "text-red-600"}>
                    {row.changePct >= 0 ? "+" : ""}
                    {row.changePct}%
                  </span>
                )}
              </td>
              <td className="px-4 py-3 text-right">
                {row.activeAlerts > 0 ? (
                  <span className="rounded-full bg-red-100 px-2 py-0.5 text-xs font-semibold text-red-600">
                    {row.activeAlerts}
                  </span>
                ) : (
                  <span className="text-slate-300">0</span>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
