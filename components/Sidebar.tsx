"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import clsx from "clsx";

const NAV_SECTIONS: { title?: string; items: { href: string; label: string; icon: string }[] }[] = [
  {
    items: [
      { href: "/dashboard", label: "Dashboard", icon: "📊" },
      { href: "/dashboard/locations", label: "Obyektlar", icon: "📍" },
      { href: "/dashboard/compare", label: "Solishtirish", icon: "🔀" },
      { href: "/dashboard/site-selection", label: "Joy tanlash (AI)", icon: "🎯" },
      { href: "/dashboard/reports", label: "Hisobotlar", icon: "📄" },
      { href: "/dashboard/alerts", label: "Bildirishnomalar", icon: "🔔" },
    ],
  },
  {
    title: "Sozlamalar",
    items: [
      { href: "/dashboard/settings/team", label: "Jamoa", icon: "👥" },
      { href: "/dashboard/settings/billing", label: "Billing", icon: "💳" },
      { href: "/dashboard/settings/api-keys", label: "API kalitlar", icon: "🔑" },
    ],
  },
];

export default function Sidebar({ alertCount }: { alertCount: number }) {
  const pathname = usePathname();

  return (
    <aside className="hidden w-64 shrink-0 border-r border-slate-200 bg-white md:flex md:flex-col">
      <div className="flex items-center gap-2 border-b border-slate-200 px-5 py-4">
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-sky-600 text-sm font-bold text-white">U</div>
        <span className="text-base font-semibold text-slate-900">Ummon Location</span>
      </div>

      <nav className="flex-1 space-y-6 overflow-y-auto px-3 py-4">
        {NAV_SECTIONS.map((section, i) => (
          <div key={i}>
            {section.title && (
              <p className="mb-2 px-3 text-xs font-semibold uppercase tracking-wide text-slate-400">{section.title}</p>
            )}
            <div className="space-y-1">
              {section.items.map((item) => {
                const active = pathname === item.href || (item.href !== "/dashboard" && pathname.startsWith(item.href));
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={clsx(
                      "flex items-center justify-between gap-2 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                      active ? "bg-sky-50 text-sky-700" : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                    )}
                  >
                    <span className="flex items-center gap-2">
                      <span>{item.icon}</span>
                      {item.label}
                    </span>
                    {item.href === "/dashboard/alerts" && alertCount > 0 && (
                      <span className="rounded-full bg-red-100 px-2 py-0.5 text-xs font-semibold text-red-600">
                        {alertCount}
                      </span>
                    )}
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </nav>
    </aside>
  );
}
