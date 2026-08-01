import { projectToBox } from "@/lib/geo";

type ScorePoint = { id: string; name: string; lat: number; lng: number; score: number };

function colorForScore(score: number) {
  // red (low) -> amber -> emerald (high)
  if (score >= 70) return "#059669";
  if (score >= 45) return "#d97706";
  return "#dc2626";
}

export default function ScoreMap({ points, highlightId }: { points: ScorePoint[]; highlightId?: string }) {
  if (points.length === 0) {
    return <div className="flex h-64 items-center justify-center text-sm text-slate-400">Ma&apos;lumot yo&apos;q</div>;
  }

  const bounds = {
    minLat: Math.min(...points.map((p) => p.lat)) - 0.015,
    maxLat: Math.max(...points.map((p) => p.lat)) + 0.015,
    minLng: Math.min(...points.map((p) => p.lng)) - 0.015,
    maxLng: Math.max(...points.map((p) => p.lng)) + 0.015,
  };

  return (
    <svg viewBox="0 0 100 100" className="h-72 w-full rounded-xl border border-slate-200 bg-slate-50">
      <rect x="0" y="0" width="100" height="100" fill="#f8fafc" />
      {points.map((p) => {
        const { x, y } = projectToBox(p.lat, p.lng, bounds);
        const isHighlighted = p.id === highlightId;
        return (
          <g key={p.id}>
            <circle cx={x} cy={y} r={isHighlighted ? 6 : 5} fill={colorForScore(p.score)} opacity={isHighlighted ? 0.9 : 0.55} stroke="white" strokeWidth="0.5">
              <title>{`${p.name}: ${p.score} ball`}</title>
            </circle>
            <text x={x} y={y + 1.2} fontSize="2.6" textAnchor="middle" fill="white" fontWeight="600">
              {p.score}
            </text>
            <text x={x} y={y + 6.5} fontSize="2.4" textAnchor="middle" fill="#475569">
              {p.name}
            </text>
          </g>
        );
      })}
    </svg>
  );
}
