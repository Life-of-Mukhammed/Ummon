import { notFound } from "next/navigation";
import { getSession } from "@/lib/auth";
import { getLocation } from "@/lib/queries";
import { CATEGORY_LABELS } from "@/lib/labels";
import LocationTabs from "@/components/LocationTabs";
import DeleteLocationButton from "@/components/DeleteLocationButton";

export default async function LocationDetailLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const session = await getSession();
  const location = await getLocation(id, session!.organizationId);
  if (!location) notFound();

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
            {CATEGORY_LABELS[location.category] ?? location.category}
          </p>
          <h1 className="text-xl font-semibold text-slate-900">{location.name}</h1>
          <p className="text-sm text-slate-500">{location.address}</p>
        </div>
        <DeleteLocationButton locationId={location.id} />
      </div>

      <LocationTabs locationId={location.id} />

      {children}
    </div>
  );
}
