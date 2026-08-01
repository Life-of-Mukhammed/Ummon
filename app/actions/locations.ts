"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { getSession } from "@/lib/auth";

export type LocationFormState = { error?: string };

export async function createLocationAction(_prevState: LocationFormState, formData: FormData): Promise<LocationFormState> {
  const session = await getSession();
  if (!session) redirect("/login");

  const name = String(formData.get("name") || "").trim();
  const category = String(formData.get("category") || "");
  const address = String(formData.get("address") || "").trim();
  const lat = Number(formData.get("lat"));
  const lng = Number(formData.get("lng"));
  const areaSqm = formData.get("areaSqm") ? Number(formData.get("areaSqm")) : null;

  if (!name || !category || !address || Number.isNaN(lat) || Number.isNaN(lng)) {
    return { error: "Barcha majburiy maydonlarni to'ldiring va xaritada joyni belgilang" };
  }

  const location = await db.location.create({
    data: { organizationId: session.organizationId, name, category, address, lat, lng, areaSqm },
  });

  revalidatePath("/dashboard/locations");
  redirect(`/dashboard/locations/${location.id}`);
}

export async function deleteLocationAction(locationId: string) {
  const session = await getSession();
  if (!session) redirect("/login");

  await db.location.deleteMany({ where: { id: locationId, organizationId: session.organizationId } });
  revalidatePath("/dashboard/locations");
  redirect("/dashboard/locations");
}
