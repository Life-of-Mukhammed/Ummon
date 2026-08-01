import { getSession } from "@/lib/auth";
import { getTeam } from "@/lib/queries";
import { ROLE_LABELS } from "@/lib/labels";
import InviteForm from "./invite-form";
import RemoveButton from "./remove-button";

export default async function TeamPage() {
  const session = await getSession();
  const team = await getTeam(session!.organizationId);

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-xl font-semibold text-slate-900">Jamoa</h1>
        <p className="text-sm text-slate-500">Tashkilotingiz a&apos;zolarini boshqaring</p>
      </div>

      <InviteForm />

      <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50 text-left text-xs uppercase tracking-wide text-slate-500">
              <th className="px-4 py-3">Ism</th>
              <th className="px-4 py-3">Email</th>
              <th className="px-4 py-3">Rol</th>
              <th className="px-4 py-3 text-right">Amal</th>
            </tr>
          </thead>
          <tbody>
            {team.map((member) => (
              <tr key={member.id} className="border-b border-slate-100 last:border-0">
                <td className="px-4 py-3 font-medium text-slate-900">{member.name}</td>
                <td className="px-4 py-3 text-slate-500">{member.email}</td>
                <td className="px-4 py-3 text-slate-500">{ROLE_LABELS[member.role] ?? member.role}</td>
                <td className="px-4 py-3 text-right">
                  {member.id !== session!.userId && <RemoveButton userId={member.id} />}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
