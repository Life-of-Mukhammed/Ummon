"use server";

import bcrypt from "bcryptjs";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { createSession, destroySession } from "@/lib/auth";

export type AuthState = { error?: string };

export async function loginAction(_prevState: AuthState, formData: FormData): Promise<AuthState> {
  const email = String(formData.get("email") || "").trim().toLowerCase();
  const password = String(formData.get("password") || "");

  if (!email || !password) {
    return { error: "Email va parolni kiriting" };
  }

  const user = await db.user.findUnique({ where: { email }, include: { organization: true } });
  if (!user) return { error: "Email yoki parol noto'g'ri" };

  const valid = await bcrypt.compare(password, user.passwordHash);
  if (!valid) return { error: "Email yoki parol noto'g'ri" };

  await createSession({
    userId: user.id,
    organizationId: user.organizationId,
    organizationName: user.organization.name,
    name: user.name,
    email: user.email,
    role: user.role,
  });

  redirect("/dashboard");
}

export async function registerAction(_prevState: AuthState, formData: FormData): Promise<AuthState> {
  const orgName = String(formData.get("orgName") || "").trim();
  const name = String(formData.get("name") || "").trim();
  const email = String(formData.get("email") || "").trim().toLowerCase();
  const password = String(formData.get("password") || "");

  if (!orgName || !name || !email || !password) {
    return { error: "Barcha maydonlarni to'ldiring" };
  }
  if (password.length < 6) {
    return { error: "Parol kamida 6 belgidan iborat bo'lishi kerak" };
  }

  const existing = await db.user.findUnique({ where: { email } });
  if (existing) return { error: "Bu email allaqachon ro'yxatdan o'tgan" };

  const org = await db.organization.create({ data: { name: orgName, subscriptionPlan: "trial" } });
  const passwordHash = bcrypt.hashSync(password, 10);
  const user = await db.user.create({
    data: { organizationId: org.id, name, email, passwordHash, role: "owner" },
  });

  await createSession({
    userId: user.id,
    organizationId: org.id,
    organizationName: org.name,
    name: user.name,
    email: user.email,
    role: user.role,
  });

  redirect("/dashboard");
}

export async function logoutAction() {
  await destroySession();
  redirect("/login");
}
