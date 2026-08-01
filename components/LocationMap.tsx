import { projectToBox } from "@/lib/geo";
import { CATEGORY_LABELS } from "@/lib/labels";

type MapPoint = { id: string; name: string; lat: number; lng: number; category?: string; kind?: "location" | "competitor" };

const CATEGORY_COLORS: Record<string, string> = {
  retail: "#0284c7",
  restaurant: "#d97706",
  mall: "#7c3aed",
  pharmacy: "#059669",
};

export default function LocationMap({
  points,
  highlightId,
  radiusPoint,
  radiusKm,
}: {
  points: MapPoint[];
  highlightId?: string;
  radiusPoint?: { lat: number; lng: number };
  radiusKm?: number;
}) {
  if (points.length === 0) {
    return <div className="flex h-64 items-center justify-center text-sm text-slate-400">Xaritada ko&apos;rsatish uchun ma&apos;lumot yo&apos;q</div>;
  }

  const lats = points.map((p) => p.lat).concat(radiusPoint ? [radiusPoint.lat] : []);
  const lngs = points.map((p) => p.lng).concat(radiusPoint ? [radiusPoint.lng] : []);
  const bounds = {
    minLat: Math.min(...lats) - 0.01,
    maxLat: Math.max(...lats) + 0.01,
    minLng: Math.min(...lngs) - 0.01,
    maxLng: Math.max(...lngs) + 0.01,
  };

  // Approximate radius circle size relative to bounding box degree-span (rough, for visual only)
  const kmPerDegLat = 111;
  let radiusPct: number | null = null;
  if (radiusPoint && radiusKm) {
    const latSpanKm = (bounds.maxLat - bounds.minLat) * kmPerDegLat;
    radiusPct = (radiusKm / (latSpanKm || 1)) * 84;
  }

  return (
    <svg viewBox="0 0 100 100" className="h-72 w-full rounded-xl border border-slate-200 bg-slate-50">
      <rect x="0" y="0" width="100" height="100" fill="#f8fafc" />
      {Array.from({ length: 9 }, (_, i) => (
        <line key={`v${i}`} x1={i * 12.5} y1="0" x2={i * 12.5} y2="100" stroke="#e2e8f0" strokeWidth="0.3" />
      ))}
      {Array.from({ length: 9 }, (_, i) => (
        <line key={`h${i}`} x1="0" y1={i * 12.5} x2="100" y2={i * 12.5} stroke="#e2e8f0" strokeWidth="0.3" />
      ))}

      {radiusPoint && radiusPct && (
        <circle
          cx={projectToBox(radiusPoint.lat, radiusPoint.lng, bounds).x}
          cy={projectToBox(radiusPoint.lat, radiusPoint.lng, bounds).y}
          r={radiusPct}
          fill="#0284c71a"
          stroke="#0284c7"
          strokeDasharray="1.5 1"
          strokeWidth="0.4"
        />
      )}

      {points.map((p) => {
        const { x, y } = projectToBox(p.lat, p.lng, bounds);
        const isCompetitor = p.kind === "competitor";
        const color = isCompetitor ? "#dc2626" : CATEGORY_COLORS[p.category ?? ""] ?? "#0284c7";
        const isHighlighted = p.id === highlightId;

        return (
          <g key={p.id}>
            <circle
              cx={x}
              cy={y}
              r={isHighlighted ? 2.4 : isCompetitor ? 1.3 : 1.7}
              fill={color}
              stroke="white"
              strokeWidth="0.5"
            >
              <title>{`${p.name}${p.category ? ` — ${CATEGORY_LABELS[p.category] ?? p.category}` : ""}`}</title>
            </circle>
            {isHighlighted && (
              <circle cx={x} cy={y} r="3.6" fill="none" stroke={color} strokeWidth="0.4" opacity="0.6" />
            )}
          </g>
        );
      })}
    </svg>
  );
}
