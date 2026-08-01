"use server";

import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { getSession } from "@/lib/auth";

export async function upgradePlanAction(formData: FormData) {
  const session = await getSession();
  if (!session) return;

  const plan = String(formData.get("plan") || "pro");
  const paymentProvider = String(formData.get("paymentProvider") || "payme");

  await db.organization.update({ where: { id: session.organizationId }, data: { subscriptionPlan: plan } });

  const existing = await db.subscription.findFirst({ where: { organizationId: session.organizationId } });
  const periodEnd = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);

  if (existing) {
    await db.subscription.update({
      where: { id: existing.id },
      data: { plan, status: "active", paymentProvider, currentPeriodEnd: periodEnd },
    });
  } else {
    await db.subscription.create({
      data: { organizationId: session.organizationId, plan, status: "active", paymentProvider, currentPeriodEnd: periodEnd },
    });
  }

  revalidatePath("/dashboard/settings/billing");
  revalidatePath("/dashboard");
}
