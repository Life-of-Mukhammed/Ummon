"use client";

import { useActionState } from "react";
import { inviteMemberAction, type TeamFormState } from "@/app/actions/team";
import { ROLE_LABELS } from "@/lib/labels";

const initialState: TeamFormState = {};
const INVITABLE_ROLES = ["manager", "analyst", "api_integrator"];

export default function InviteForm() {
  const [state, formAction, pending] = useActionState(inviteMemberAction, initialState);

  return (
    <form action={formAction} className="flex flex-wrap items-end gap-4 rounded-xl border border-slate-200 bg-white p-4">
      <div>
        <label className="mb-1 block text-xs font-medium text-slate-500">Ism</label>
        <input name="name" required className="rounded-lg border border-slate-300 px-3 py-2 text-sm" />
      </div>
      <div>
        <label className="mb-1 block text-xs font-medium text-slate-500">Email</label>
        <input name="email" type="email" required className="rounded-lg border border-slate-300 px-3 py-2 text-sm" />
      </div>
      <div>
        <label className="mb-1 block text-xs font-medium text-slate-500">Rol</label>
        <select name="role" defaultValue="analyst" className="rounded-lg border border-slate-300 px-3 py-2 text-sm">
          {INVITABLE_ROLES.map((r) => (
            <option key={r} value={r}>
              {ROLE_LABELS[r]}
            </option>
          ))}
        </select>
      </div>
      {state.error && <p className="text-sm text-red-600">{state.error}</p>}
      <button type="submit" disabled={pending} className="rounded-lg bg-sky-600 px-4 py-2 text-sm font-medium text-white hover:bg-sky-700 disabled:opacity-60">
        {pending ? "Qo'shilmoqda..." : "Taklif qilish"}
      </button>
    </form>
  );
}
