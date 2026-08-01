import { estimateDemographics } from "@/lib/mockDemographics";
import { haversineKm } from "@/lib/geo";

type Competitor = { lat: number; lng: number; category: string };
type ExistingLocation = { lat: number; lng: number; category: string; last24h: number };

export function computeSiteScore(
  lat: number,
  lng: number,
  category: string,
  radiusKm: number,
  competitors: Competitor[],
  existingLocations: ExistingLocation[]
) {
  const demographics = estimateDemographics(lat, lng, radiusKm);

  const competitorCount = competitors.filter(
    (c) => c.category === category && haversineKm(lat, lng, c.lat, c.lng) <= radiusKm
  ).length;

  const sameCategory = existingLocations.filter((l) => l.category === category);
  const footTrafficEstimate =
    sameCategory.length > 0 ? Math.round(sameCategory.reduce((s, l) => s + l.last24h, 0) / sameCategory.length) : 20;

  // Normalize each factor to a 0-1 range with reasonable assumptions, then weight.
  const populationScore = Math.min(1, demographics.population / 40000);
  const incomeScore = Math.min(1, demographics.avgIncomeEstimate / 6_000_000);
  const competitorPenalty = Math.min(1, competitorCount / 6);
  const footTrafficScore = Math.min(1, footTrafficEstimate / 80);

  const raw = populationScore * 0.35 + incomeScore * 0.2 + footTrafficScore * 0.2 + (1 - competitorPenalty) * 0.25;
  const score = Math.round(raw * 100);

  return {
    score,
    factors: {
      population_density: demographics.population,
      avg_income_estimate: demographics.avgIncomeEstimate,
      competitor_count: competitorCount,
      foot_traffic_estimate: footTrafficEstimate,
    },
  };
}
