"use server";

import bcrypt from "bcryptjs";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { getSession } from "@/lib/auth";

export type TeamFormState = { error?: string };

function randomTempPassword() {
  return Math.random().toString(36).slice(-10);
}

export async function inviteMemberAction(_prevState: TeamFormState, formData: FormData): Promise<TeamFormState> {
  const session = await getSession();
  if (!session) redirect("/login");

  const name = String(formData.get("name") || "").trim();
  const email = String(formData.get("email") || "").trim().toLowerCase();
  const role = String(formData.get("role") || "analyst");

  if (!name || !email) return { error: "Ism va emailni kiriting" };

  const existing = await db.user.findUnique({ where: { email } });
  if (existing) return { error: "Bu email allaqachon mavjud" };

  await db.user.create({
    data: {
      organizationId: session.organizationId,
      name,
      email,
      role,
      passwordHash: bcrypt.hashSync(randomTempPassword(), 10),
    },
  });

  revalidatePath("/dashboard/settings/team");
  return {};
}

export async function removeMemberAction(userId: string) {
  const session = await getSession();
  if (!session) return;
  if (userId === session.userId) return;

  await db.user.deleteMany({ where: { id: userId, organizationId: session.organizationId } });
  revalidatePath("/dashboard/settings/team");
}
