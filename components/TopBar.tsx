import { logoutAction } from "@/app/actions/auth";
import PlanBadge from "./PlanBadge";
import type { SessionPayload } from "@/lib/auth";

const ROLE_LABELS: Record<string, string> = {
  super_admin: "Super Admin",
  owner: "Egasi",
  manager: "Menejer",
  analyst: "Tahlilchi",
  api_integrator: "API integrator",
};

export default function TopBar({ session, plan }: { session: SessionPayload; plan: string }) {
  return (
    <header className="flex items-center justify-between border-b border-slate-200 bg-white px-6 py-3">
      <div className="flex items-center gap-3">
        <span className="text-sm font-semibold text-slate-900">{session.organizationName}</span>
        <PlanBadge plan={plan} />
      </div>

      <div className="flex items-center gap-4">
        <div className="text-right">
          <p className="text-sm font-medium text-slate-900">{session.name}</p>
          <p className="text-xs text-slate-500">{ROLE_LABELS[session.role] ?? session.role}</p>
        </div>
        <div className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-200 text-sm font-semibold text-slate-600">
          {session.name.slice(0, 1).toUpperCase()}
        </div>
        <form action={logoutAction}>
          <button
            type="submit"
            className="rounded-lg border border-slate-200 px-3 py-1.5 text-sm font-medium text-slate-600 transition-colors hover:bg-slate-50"
          >
            Chiqish
          </button>
        </form>
      </div>
    </header>
  );
}
