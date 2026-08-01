"use client";

import { revokeApiKeyAction } from "@/app/actions/apiKeys";

export default function RevokeButton({ keyId }: { keyId: string }) {
  return (
    <form
      action={revokeApiKeyAction.bind(null, keyId)}
      onSubmit={(e) => {
        if (!confirm("Kalitni bekor qilishni tasdiqlaysizmi?")) e.preventDefault();
      }}
    >
      <button type="submit" className="text-xs font-medium text-red-600 hover:underline">
        Bekor qilish
      </button>
    </form>
  );
}
