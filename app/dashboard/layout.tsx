import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { db } from "@/lib/db";
import Sidebar from "@/components/Sidebar";
import TopBar from "@/components/TopBar";

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const session = await getSession();
  if (!session) redirect("/login");

  const [alertCount, org] = await Promise.all([
    db.alert.count({ where: { resolved: false, location: { organizationId: session.organizationId } } }),
    db.organization.findUnique({ where: { id: session.organizationId } }),
  ]);

  return (
    <div className="flex min-h-screen bg-slate-50">
      <Sidebar alertCount={alertCount} />
      <div className="flex min-w-0 flex-1 flex-col">
        <TopBar session={session} plan={org?.subscriptionPlan ?? "trial"} />
        <main className="flex-1 overflow-x-hidden p-6">{children}</main>
      </div>
    </div>
  );
}
