"use server";

import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { getSession } from "@/lib/auth";

export async function resolveAlertAction(alertId: string) {
  const session = await getSession();
  if (!session) return;

  await db.alert.updateMany({
    where: { id: alertId, location: { organizationId: session.organizationId } },
    data: { resolved: true },
  });

  revalidatePath("/dashboard/alerts");
  revalidatePath("/dashboard");
}
