"use client";

import { removeMemberAction } from "@/app/actions/team";

export default function RemoveButton({ userId }: { userId: string }) {
  return (
    <form
      action={removeMemberAction.bind(null, userId)}
      onSubmit={(e) => {
        if (!confirm("A'zoni o'chirishni tasdiqlaysizmi?")) e.preventDefault();
      }}
    >
      <button type="submit" className="text-xs font-medium text-red-600 hover:underline">
        O&apos;chirish
      </button>
    </form>
  );
}
