"use client";

import { useActionState } from "react";
import { createLocationAction, type LocationFormState } from "@/app/actions/locations";
import LocationPicker from "@/components/LocationPicker";
import { CATEGORY_LABELS } from "@/lib/labels";

const initialState: LocationFormState = {};

export default function NewLocationForm() {
  const [state, formAction, pending] = useActionState(createLocationAction, initialState);

  return (
    <form action={formAction} className="grid grid-cols-1 gap-6 lg:grid-cols-2">
      <div className="flex flex-col gap-4">
        <div>
          <label className="mb-1 block text-sm font-medium text-slate-700">Obyekt nomi</label>
          <input
            name="name"
            required
            placeholder="Masalan: Ummon Market — Chilonzor"
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-sky-500 focus:ring-1 focus:ring-sky-500"
          />
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium text-slate-700">Kategoriya</label>
          <select
            name="category"
            required
            defaultValue=""
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-sky-500 focus:ring-1 focus:ring-sky-500"
          >
            <option value="" disabled>
              Tanlang
            </option>
            {Object.entries(CATEGORY_LABELS).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium text-slate-700">Manzil</label>
          <input
            name="address"
            required
            placeholder="Tuman, ko'cha"
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-sky-500 focus:ring-1 focus:ring-sky-500"
          />
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium text-slate-700">Maydon (m², ixtiyoriy)</label>
          <input
            name="areaSqm"
            type="number"
            min="0"
            placeholder="masalan 250"
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-sky-500 focus:ring-1 focus:ring-sky-500"
          />
        </div>

        {state.error && <p className="text-sm text-red-600">{state.error}</p>}

        <button
          type="submit"
          disabled={pending}
          className="mt-2 self-start rounded-lg bg-sky-600 px-5 py-2 text-sm font-medium text-white transition-colors hover:bg-sky-700 disabled:opacity-60"
        >
          {pending ? "Saqlanmoqda..." : "Obyektni saqlash"}
        </button>
      </div>

      <div>
        <label className="mb-1 block text-sm font-medium text-slate-700">Xaritada joy</label>
        <LocationPicker />
      </div>
    </form>
  );
}
