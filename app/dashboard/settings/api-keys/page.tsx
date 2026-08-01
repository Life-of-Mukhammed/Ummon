import { getSession } from "@/lib/auth";
import { getApiKeys } from "@/lib/queries";
import { createApiKeyAction } from "@/app/actions/apiKeys";
import RevokeButton from "./revoke-button";

export default async function ApiKeysPage({ searchParams }: { searchParams: Promise<{ created?: string }> }) {
  const { created } = await searchParams;
  const session = await getSession();
  const keys = await getApiKeys(session!.organizationId);

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-xl font-semibold text-slate-900">API kalitlar</h1>
        <p className="text-sm text-slate-500">Tashqi integratsiyalar uchun API kalitlarini boshqaring</p>
      </div>

      {created && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800">
          <p className="mb-1 font-medium">Yangi kalit yaratildi — uni hozir saqlab qo&apos;ying, qayta ko&apos;rsatilmaydi:</p>
          <code className="block break-all rounded-lg bg-white px-3 py-2 text-xs text-emerald-900">{created}</code>
        </div>
      )}

      <form action={createApiKeyAction} className="flex flex-wrap items-end gap-4 rounded-xl border border-slate-200 bg-white p-4">
        <div>
          <label className="mb-1 block text-xs font-medium text-slate-500">Kalit nomi</label>
          <input name="name" required placeholder="masalan: POS integratsiya" className="rounded-lg border border-slate-300 px-3 py-2 text-sm" />
        </div>
        <button type="submit" className="rounded-lg bg-sky-600 px-4 py-2 text-sm font-medium text-white hover:bg-sky-700">
          + Yangi kalit
        </button>
      </form>

      <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50 text-left text-xs uppercase tracking-wide text-slate-500">
              <th className="px-4 py-3">Nomi</th>
              <th className="px-4 py-3">Prefiks</th>
              <th className="px-4 py-3 text-right">Rate limit</th>
              <th className="px-4 py-3">Yaratilgan</th>
              <th className="px-4 py-3 text-right">Amal</th>
            </tr>
          </thead>
          <tbody>
            {keys.map((key) => (
              <tr key={key.id} className="border-b border-slate-100 last:border-0">
                <td className="px-4 py-3 font-medium text-slate-900">{key.name}</td>
                <td className="px-4 py-3">
                  <code className="text-xs text-slate-500">{key.keyPrefix}...</code>
                </td>
                <td className="px-4 py-3 text-right text-slate-700">{key.rateLimitPerMin}/min</td>
                <td className="px-4 py-3 text-slate-500">{new Date(key.createdAt).toLocaleDateString("uz-UZ")}</td>
                <td className="px-4 py-3 text-right">
                  <RevokeButton keyId={key.id} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
