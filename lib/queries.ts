import { db } from "@/lib/db";
import { WEEKDAY_LABELS } from "@/lib/labels";

const DAY_MS = 24 * 60 * 60 * 1000;

export async function getLocationsWithStats(organizationId: string) {
  const locations = await db.location.findMany({ where: { organizationId }, orderBy: { name: "asc" } });
  const since = new Date(Date.now() - 7 * DAY_MS);

  const [visits, alerts, sensors] = await Promise.all([
    db.visitEvent.findMany({
      where: { location: { organizationId }, bucketTime: { gte: since } },
      select: { locationId: true, bucketTime: true, visitCount: true },
    }),
    db.alert.groupBy({
      by: ["locationId"],
      where: { resolved: false, location: { organizationId } },
      _count: { _all: true },
    }),
    db.sensor.findMany({ where: { location: { organizationId } } }),
  ]);

  const alertMap = new Map(alerts.map((a) => [a.locationId, a._count._all]));
  const sensorMap = new Map(sensors.map((s) => [s.locationId, s]));
  const now = Date.now();

  return locations.map((loc) => {
    const locVisits = visits.filter((v) => v.locationId === loc.id);
    const last24h = locVisits
      .filter((v) => now - v.bucketTime.getTime() <= DAY_MS)
      .reduce((s, v) => s + v.visitCount, 0);
    const prev24h = locVisits
      .filter((v) => now - v.bucketTime.getTime() > DAY_MS && now - v.bucketTime.getTime() <= 2 * DAY_MS)
      .reduce((s, v) => s + v.visitCount, 0);
    const changePct = prev24h > 0 ? Math.round(((last24h - prev24h) / prev24h) * 100) : null;
    const week = locVisits.reduce((s, v) => s + v.visitCount, 0);
    const sensor = sensorMap.get(loc.id);

    return {
      ...loc,
      last24h,
      changePct,
      week,
      activeAlerts: alertMap.get(loc.id) ?? 0,
      sensorStatus: sensor?.status ?? "unknown",
    };
  });
}

export async function getLocation(id: string, organizationId: string) {
  return db.location.findFirst({
    where: { id, organizationId },
    include: { sensors: true },
  });
}

export async function getVisitSeries(locationId: string, days = 30) {
  const since = new Date(Date.now() - days * DAY_MS);
  const rows = await db.visitEvent.findMany({
    where: { locationId, bucketTime: { gte: since } },
    orderBy: { bucketTime: "asc" },
  });

  const byDay = new Map<string, { visitCount: number; dwellSum: number; dwellN: number }>();
  for (const row of rows) {
    const key = row.bucketTime.toISOString().slice(0, 10);
    const entry = byDay.get(key) ?? { visitCount: 0, dwellSum: 0, dwellN: 0 };
    entry.visitCount += row.visitCount;
    if (row.avgDwellMinutes != null) {
      entry.dwellSum += row.avgDwellMinutes;
      entry.dwellN += 1;
    }
    byDay.set(key, entry);
  }

  return Array.from(byDay.entries())
    .sort(([a], [b]) => (a < b ? -1 : 1))
    .map(([date, v]) => ({
      date,
      visitCount: v.visitCount,
      avgDwellMinutes: v.dwellN > 0 ? Math.round((v.dwellSum / v.dwellN) * 10) / 10 : null,
    }));
}

export async function getHeatmap(locationId: string, days = 28) {
  const since = new Date(Date.now() - days * DAY_MS);
  const rows = await db.visitEvent.findMany({
    where: { locationId, bucketTime: { gte: since } },
  });

  const grid: { sum: number; n: number }[][] = Array.from({ length: 7 }, () =>
    Array.from({ length: 24 }, () => ({ sum: 0, n: 0 }))
  );

  for (const row of rows) {
    const day = row.bucketTime.getDay();
    const hour = row.bucketTime.getHours();
    grid[day][hour].sum += row.visitCount;
    grid[day][hour].n += 1;
  }

  return WEEKDAY_LABELS.map((label, day) => ({
    day: label,
    hours: grid[day].map((cell) => (cell.n > 0 ? Math.round(cell.sum / cell.n) : 0)),
  }));
}

export async function getAlerts(organizationId: string, resolved?: boolean) {
  return db.alert.findMany({
    where: {
      location: { organizationId },
      ...(resolved !== undefined ? { resolved } : {}),
    },
    include: { location: true },
    orderBy: { triggeredAt: "desc" },
  });
}

export async function getCompetitors(organizationId: string) {
  return db.competitor.findMany({ where: { organizationId } });
}

export async function getTeam(organizationId: string) {
  return db.user.findMany({ where: { organizationId }, orderBy: { createdAt: "asc" } });
}

export async function getReports(organizationId: string) {
  return db.report.findMany({ where: { organizationId }, orderBy: { generatedAt: "desc" } });
}

export async function getApiKeys(organizationId: string) {
  return db.apiKey.findMany({ where: { organizationId }, orderBy: { createdAt: "desc" } });
}

export async function getSubscription(organizationId: string) {
  return db.subscription.findFirst({ where: { organizationId }, orderBy: { currentPeriodEnd: "desc" } });
}
