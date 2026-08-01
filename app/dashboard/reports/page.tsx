import { getSession } from "@/lib/auth";
import { getReports } from "@/lib/queries";
import { generateReportAction } from "@/app/actions/reports";

const TYPE_LABELS: Record<string, string> = { weekly: "Haftalik", monthly: "Oylik", custom: "Maxsus" };
const STATUS_STYLES: Record<string, string> = {
  ready: "bg-emerald-100 text-emerald-700",
  processing: "bg-amber-100 text-amber-700",
};

export default async function ReportsPage() {
  const session = await getSession();
  const reports = await getReports(session!.organizationId);

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-xl font-semibold text-slate-900">Hisobotlar</h1>
        <p className="text-sm text-slate-500">Avtomatik va qo&apos;lda generatsiya qilingan hisobotlar</p>
      </div>

      <form action={generateReportAction} className="flex flex-wrap items-end gap-4 rounded-xl border border-slate-200 bg-white p-4">
        <div>
          <label className="mb-1 block text-xs font-medium text-slate-500">Hisobot turi</label>
          <select name="type" defaultValue="monthly" className="rounded-lg border border-slate-300 px-3 py-2 text-sm">
            <option value="weekly">Haftalik</option>
            <option value="monthly">Oylik</option>
            <option value="custom">Maxsus</option>
          </select>
        </div>
        <button type="submit" className="rounded-lg bg-sky-600 px-4 py-2 text-sm font-medium text-white hover:bg-sky-700">
          Hisobot yaratish
        </button>
      </form>

      <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50 text-left text-xs uppercase tracking-wide text-slate-500">
              <th className="px-4 py-3">Turi</th>
              <th className="px-4 py-3">Holati</th>
              <th className="px-4 py-3">Yaratilgan sana</th>
              <th className="px-4 py-3 text-right">Fayl</th>
            </tr>
          </thead>
          <tbody>
            {reports.map((r) => (
              <tr key={r.id} className="border-b border-slate-100 last:border-0">
                <td className="px-4 py-3 font-medium text-slate-900">{TYPE_LABELS[r.type] ?? r.type}</td>
                <td className="px-4 py-3">
                  <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${STATUS_STYLES[r.status] ?? "bg-slate-100 text-slate-600"}`}>
                    {r.status === "ready" ? "Tayyor" : "Jarayonda"}
                  </span>
                </td>
                <td className="px-4 py-3 text-slate-500">
                  {new Date(r.generatedAt).toLocaleString("uz-UZ", { day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit" })}
                </td>
                <td className="px-4 py-3 text-right">
                  {r.fileUrl ? (
                    <span className="text-sky-600">{r.fileUrl}</span>
                  ) : (
                    <span className="text-slate-300">—</span>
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
