"use client";

import { deleteLocationAction } from "@/app/actions/locations";

export default function DeleteLocationButton({ locationId }: { locationId: string }) {
  return (
    <form
      action={deleteLocationAction.bind(null, locationId)}
      onSubmit={(e) => {
        if (!confirm("Obyektni o'chirishni tasdiqlaysizmi?")) e.preventDefault();
      }}
    >
      <button
        type="submit"
        className="rounded-lg border border-red-200 px-3 py-1.5 text-sm font-medium text-red-600 transition-colors hover:bg-red-50"
      >
        O&apos;chirish
      </button>
    </form>
  );
}
