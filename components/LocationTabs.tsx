"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import clsx from "clsx";

export default function LocationTabs({ locationId }: { locationId: string }) {
  const pathname = usePathname();
  const base = `/dashboard/locations/${locationId}`;

  const tabs = [
    { href: base, label: "Overview" },
    { href: `${base}/visits`, label: "Visits" },
    { href: `${base}/trade-area`, label: "Trade Area" },
    { href: `${base}/competitors`, label: "Competitors" },
  ];

  return (
    <div className="flex gap-1 border-b border-slate-200">
      {tabs.map((tab) => {
        const active = pathname === tab.href;
        return (
          <Link
            key={tab.href}
            href={tab.href}
            className={clsx(
              "border-b-2 px-4 py-2 text-sm font-medium transition-colors",
              active ? "border-sky-600 text-sky-700" : "border-transparent text-slate-500 hover:text-slate-800"
            )}
          >
            {tab.label}
          </Link>
        );
      })}
    </div>
  );
}
