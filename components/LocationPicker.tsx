"use client";

import { useState } from "react";
import { TASHKENT_BOUNDS, unprojectFromBox, projectToBox } from "@/lib/geo";

export default function LocationPicker() {
  const [point, setPoint] = useState<{ lat: number; lng: number } | null>(null);

  function handleClick(e: React.MouseEvent<SVGSVGElement>) {
    const svg = e.currentTarget;
    const rect = svg.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    setPoint(unprojectFromBox(x, y, TASHKENT_BOUNDS));
  }

  const marker = point ? projectToBox(point.lat, point.lng, TASHKENT_BOUNDS) : null;

  return (
    <div>
      <svg
        viewBox="0 0 100 100"
        onClick={handleClick}
        className="h-64 w-full cursor-crosshair rounded-xl border border-slate-200 bg-slate-50"
      >
        <rect x="0" y="0" width="100" height="100" fill="#f8fafc" />
        {Array.from({ length: 9 }, (_, i) => (
          <line key={`v${i}`} x1={i * 12.5} y1="0" x2={i * 12.5} y2="100" stroke="#e2e8f0" strokeWidth="0.3" />
        ))}
        {Array.from({ length: 9 }, (_, i) => (
          <line key={`h${i}`} x1="0" y1={i * 12.5} x2="100" y2={i * 12.5} stroke="#e2e8f0" strokeWidth="0.3" />
        ))}
        {marker && <circle cx={marker.x} cy={marker.y} r={2} fill="#0284c7" stroke="white" strokeWidth="0.6" />}
      </svg>
      <p className="mt-2 text-xs text-slate-500">
        Toshkent xaritasi (taxminiy) — obyekt joyini belgilash uchun bosing.{" "}
        {point ? (
          <span className="font-medium text-slate-700">
            Tanlangan: {point.lat.toFixed(4)}, {point.lng.toFixed(4)}
          </span>
        ) : (
          "Hali joy tanlanmagan."
        )}
      </p>
      <input type="hidden" name="lat" value={point?.lat ?? ""} readOnly />
      <input type="hidden" name="lng" value={point?.lng ?? ""} readOnly />
    </div>
  );
}
