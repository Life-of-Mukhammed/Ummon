// Deterministic pseudo-estimates standing in for `demographics_estimates` (Davstat/open data), per TZ section 2.
function hash(lat: number, lng: number) {
  const s = Math.sin(lat * 12.9898 + lng * 78.233) * 43758.5453;
  return s - Math.floor(s);
}

export function estimateDemographics(lat: number, lng: number, radiusKm: number) {
  const densityFactor = 0.6 + hash(lat, lng) * 0.8; // 0.6 - 1.4
  const areaKm2 = Math.PI * radiusKm * radiusKm;
  const basePopulationPerKm2 = 9000; // rough Tashkent urban average
  const population = Math.round(areaKm2 * basePopulationPerKm2 * densityFactor);

  const avgIncomeEstimate = Math.round((2_800_000 + hash(lng, lat) * 3_200_000) / 10000) * 10000; // UZS/month, rounded

  return { population, avgIncomeEstimate, densityFactor: Math.round(densityFactor * 100) / 100 };
}
