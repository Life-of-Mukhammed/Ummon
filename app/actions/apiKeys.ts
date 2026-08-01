"use server";

import crypto from "crypto";
import bcrypt from "bcryptjs";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { getSession } from "@/lib/auth";

export async function createApiKeyAction(formData: FormData) {
  const session = await getSession();
  if (!session) redirect("/login");

  const name = String(formData.get("name") || "Yangi kalit").trim();
  const secret = crypto.randomBytes(24).toString("hex");
  const prefix = `ul_live_${secret.slice(0, 8)}`;
  const fullKey = `${prefix}_${secret.slice(8)}`;

  await db.apiKey.create({
    data: {
      organizationId: session.organizationId,
      name,
      keyPrefix: prefix,
      keyHash: bcrypt.hashSync(fullKey, 10),
      rateLimitPerMin: 60,
    },
  });

  revalidatePath("/dashboard/settings/api-keys");
  redirect(`/dashboard/settings/api-keys?created=${encodeURIComponent(fullKey)}`);
}

export async function revokeApiKeyAction(keyId: string) {
  const session = await getSession();
  if (!session) return;

  await db.apiKey.deleteMany({ where: { id: keyId, organizationId: session.organizationId } });
  revalidatePath("/dashboard/settings/api-keys");
}
