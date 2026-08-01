"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { getSession } from "@/lib/auth";

export async function generateReportAction(formData: FormData) {
  const session = await getSession();
  if (!session) redirect("/login");

  const type = String(formData.get("type") || "monthly");

  const report = await db.report.create({
    data: { organizationId: session.organizationId, type, status: "processing" },
  });

  // Demo: mock generation completes immediately instead of a real PDF pipeline (Puppeteer/WeasyPrint per TZ 9).
  await db.report.update({
    where: { id: report.id },
    data: { status: "ready", fileUrl: `/reports/${report.id}.pdf` },
  });

  revalidatePath("/dashboard/reports");
}
