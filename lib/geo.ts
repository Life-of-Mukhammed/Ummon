export function haversineKm(lat1: number, lng1: number, lat2: number, lng2: number) {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLng = ((lng2 - lng1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) * Math.cos((lat2 * Math.PI) / 180) * Math.sin(dLng / 2) ** 2;
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

// Projects lat/lng into a 0..100 x/y box for simple SVG map rendering, given a bounding box.
export function projectToBox(
  lat: number,
  lng: number,
  bounds: { minLat: number; maxLat: number; minLng: number; maxLng: number },
  padding = 8
) {
  const { minLat, maxLat, minLng, maxLng } = bounds;
  const latSpan = maxLat - minLat || 0.01;
  const lngSpan = maxLng - minLng || 0.01;
  const x = padding + ((lng - minLng) / lngSpan) * (100 - padding * 2);
  const y = padding + ((maxLat - lat) / latSpan) * (100 - padding * 2);
  return { x, y };
}

export const TASHKENT_BOUNDS = { minLat: 41.18, maxLat: 41.4, minLng: 69.15, maxLng: 69.42 };

export function unprojectFromBox(
  x: number,
  y: number,
  bounds: { minLat: number; maxLat: number; minLng: number; maxLng: number },
  padding = 8
) {
  const { minLat, maxLat, minLng, maxLng } = bounds;
  const latSpan = maxLat - minLat || 0.01;
  const lngSpan = maxLng - minLng || 0.01;
  const lng = minLng + ((x - padding) / (100 - padding * 2)) * lngSpan;
  const lat = maxLat - ((y - padding) / (100 - padding * 2)) * latSpan;
  return { lat, lng };
}
