import "dotenv/config";
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const db = new PrismaClient();

const LOCATIONS = [
  { name: "Ummon Market — Chilonzor", category: "retail", district: "Chilonzor", lat: 41.2789, lng: 69.2044, area: 320 },
  { name: "Ummon Market — Yunusobod", category: "retail", district: "Yunusobod", lat: 41.3547, lng: 69.2878, area: 410 },
  { name: "Ummon Cafe — Mirzo Ulug'bek", category: "restaurant", district: "Mirzo Ulug'bek", lat: 41.3392, lng: 69.3298, area: 180 },
  { name: "Ummon Pharmacy — Shayxontohur", category: "pharmacy", district: "Shayxontohur", lat: 41.3275, lng: 69.2287, area: 60 },
  { name: "Ummon Mall — Yakkasaroy", category: "mall", district: "Yakkasaroy", lat: 41.2887, lng: 69.2454, area: 5200 },
  { name: "Ummon Market — Sergeli", category: "retail", district: "Sergeli", lat: 41.2103, lng: 69.2074, area: 260 },
  { name: "Ummon Cafe — Mirobod", category: "restaurant", district: "Mirobod", lat: 41.3009, lng: 69.2801, area: 150 },
  { name: "Ummon Market — Bektemir", category: "retail", district: "Bektemir", lat: 41.2263, lng: 69.3346, area: 210 },
];

const COMPETITORS = [
  { name: "Korzinka — Chilonzor", category: "retail", lat: 41.2755, lng: 69.2101, source: "2gis", rating: 4.3 },
  { name: "Havas Mall", category: "mall", lat: 41.2912, lng: 69.2501, source: "2gis", rating: 4.1 },
  { name: "Makro Chilonzor", category: "retail", lat: 41.2823, lng: 69.1998, source: "yandex", rating: 4.0 },
  { name: "Oqtepa Pharmacy", category: "pharmacy", lat: 41.3251, lng: 69.2321, source: "2gis", rating: 3.9 },
  { name: "Chorsu Restaurant", category: "restaurant", lat: 41.3268, lng: 69.2384, source: "yandex", rating: 4.5 },
  { name: "Bek Market", category: "retail", lat: 41.2231, lng: 69.3299, source: "2gis", rating: 3.7 },
];

function seededRandom(seed: number) {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

// Business-hour-shaped hourly visit pattern with weekday/weekend and category variance
function baseVisitsForHour(category: string, dayOfWeek: number, hour: number) {
  const isWeekend = dayOfWeek === 0 || dayOfWeek === 6;
  const openHours: Record<string, [number, number]> = {
    retail: [9, 21],
    restaurant: [10, 23],
    pharmacy: [8, 22],
    mall: [10, 22],
  };
  const [open, close] = openHours[category] ?? [9, 21];
  if (hour < open || hour >= close) return 0;

  const peakBoost: Record<string, number[]> = {
    // relative weight by hour offset from open, simplistic bell-ish curve via sin
    retail: [],
    restaurant: [],
    pharmacy: [],
    mall: [],
  };
  const span = close - open;
  const t = (hour - open) / span; // 0..1
  const curve = Math.sin(Math.PI * t); // bell shape peaking mid-day

  const baseByCategory: Record<string, number> = {
    retail: 18,
    restaurant: 14,
    pharmacy: 9,
    mall: 55,
  };
  const weekendMultiplier: Record<string, number> = {
    retail: 1.3,
    restaurant: 1.5,
    pharmacy: 1.0,
    mall: 1.7,
  };

  const base = baseByCategory[category] ?? 15;
  const mult = isWeekend ? weekendMultiplier[category] ?? 1.2 : 1;
  return base * mult * (0.4 + curve);
}

async function main() {
  console.log("Seeding Ummon Location demo data...");

  await db.alert.deleteMany();
  await db.visitEvent.deleteMany();
  await db.sensor.deleteMany();
  await db.competitor.deleteMany();
  await db.report.deleteMany();
  await db.subscription.deleteMany();
  await db.apiKey.deleteMany();
  await db.location.deleteMany();
  await db.user.deleteMany();
  await db.organization.deleteMany();

  const org = await db.organization.create({
    data: { name: "Ummon Location", subscriptionPlan: "pro" },
  });

  const passwordHash = (pw: string) => bcrypt.hashSync(pw, 10);

  await db.user.createMany({
    data: [
      { organizationId: org.id, name: "Aziz Karimov", email: "admin@ummon.uz", passwordHash: passwordHash("admin123"), role: "owner" },
      { organizationId: org.id, name: "Dilnoza Yusupova", email: "manager@ummon.uz", passwordHash: passwordHash("manager123"), role: "manager" },
      { organizationId: org.id, name: "Bekzod Rashidov", email: "analyst@ummon.uz", passwordHash: passwordHash("analyst123"), role: "analyst" },
    ],
  });

  const createdLocations = [];
  for (const loc of LOCATIONS) {
    const location = await db.location.create({
      data: {
        organizationId: org.id,
        name: loc.name,
        category: loc.category,
        address: `${loc.district} tumani, Toshkent`,
        lat: loc.lat,
        lng: loc.lng,
        areaSqm: loc.area,
      },
    });
    createdLocations.push({ ...loc, id: location.id });

    await db.sensor.create({
      data: {
        locationId: location.id,
        deviceSerial: `SN-${location.id.slice(-6).toUpperCase()}`,
        status: Math.random() < 0.15 ? "offline" : "active",
        lastHeartbeat: new Date(Date.now() - Math.floor(Math.random() * 20) * 60 * 1000),
      },
    });
  }

  // 30 days of hourly aggregated visit events per location
  const now = new Date();
  now.setMinutes(0, 0, 0);
  const days = 30;
  const visitRows: { locationId: string; bucketTime: Date; visitCount: number; avgDwellMinutes: number }[] = [];

  for (const loc of createdLocations) {
    const rand = seededRandom(loc.id.length + loc.name.length * 7);
    // pick one recent day for a visible "visit_drop" anomaly, for variety
    const anomalyDayOffset = 1 + Math.floor(rand() * 3);

    for (let d = days; d >= 0; d--) {
      const date = new Date(now);
      date.setDate(date.getDate() - d);
      const dayOfWeek = date.getDay();

      for (let hour = 0; hour < 24; hour++) {
        const bucket = new Date(date);
        bucket.setHours(hour, 0, 0, 0);
        if (bucket > now) continue;

        const base = baseVisitsForHour(loc.category, dayOfWeek, hour);
        if (base <= 0) continue;

        const noise = 0.8 + rand() * 0.4;
        let visitCount = Math.round(base * noise);

        if (d === anomalyDayOffset && hour >= 12 && hour <= 18) {
          visitCount = Math.round(visitCount * 0.4); // sensor/anomaly dip
        }

        const avgDwell = Math.round((loc.category === "mall" ? 45 : loc.category === "restaurant" ? 35 : 12) * (0.7 + rand() * 0.6));

        visitRows.push({ locationId: loc.id, bucketTime: bucket, visitCount: Math.max(visitCount, 0), avgDwellMinutes: avgDwell });
      }
    }
  }

  // batch insert
  const chunkSize = 500;
  for (let i = 0; i < visitRows.length; i += chunkSize) {
    await db.visitEvent.createMany({ data: visitRows.slice(i, i + chunkSize) });
  }
  console.log(`Inserted ${visitRows.length} visit_event rows`);

  await db.competitor.createMany({
    data: COMPETITORS.map((c) => ({
      organizationId: org.id,
      name: c.name,
      category: c.category,
      lat: c.lat,
      lng: c.lng,
      externalSource: c.source,
      externalId: `${c.source}-${Math.floor(Math.random() * 100000)}`,
      rating: c.rating,
    })),
  });

  // Alerts derived loosely from the seeded anomaly + a sensor_offline example
  const offlineSensorLocation = createdLocations[3];
  const dropLocation = createdLocations[0];
  const spikeLocation = createdLocations[4];

  await db.alert.createMany({
    data: [
      {
        locationId: dropLocation.id,
        type: "visit_drop",
        message: `${dropLocation.name}: soatlik tashrif oxirgi 4 haftalik o'rtachadan 30%+ past (12:00-18:00)`,
        resolved: false,
      },
      {
        locationId: offlineSensorLocation.id,
        type: "sensor_offline",
        message: `${offlineSensorLocation.name}: sensordan 30 daqiqadan ortiq heartbeat kelmadi`,
        resolved: false,
      },
      {
        locationId: spikeLocation.id,
        type: "visit_spike",
        message: `${spikeLocation.name}: dam olish kuni tashrif kutilganidan 45% yuqori`,
        resolved: true,
      },
    ],
  });

  await db.subscription.create({
    data: {
      organizationId: org.id,
      plan: "pro",
      status: "active",
      paymentProvider: "payme",
      currentPeriodEnd: new Date(Date.now() + 20 * 24 * 60 * 60 * 1000),
    },
  });

  await db.report.createMany({
    data: [
      { organizationId: org.id, type: "monthly", status: "ready", fileUrl: "/reports/2026-07-monthly.pdf", generatedAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000) },
      { organizationId: org.id, type: "weekly", status: "ready", fileUrl: "/reports/2026-w30-weekly.pdf", generatedAt: new Date(Date.now() - 6 * 24 * 60 * 60 * 1000) },
      { organizationId: org.id, type: "custom", status: "processing", generatedAt: new Date() },
    ],
  });

  await db.apiKey.create({
    data: {
      organizationId: org.id,
      name: "Default integration key",
      keyPrefix: "ul_live_8f3a",
      keyHash: bcrypt.hashSync("ul_live_8f3a_demo_secret", 10),
      rateLimitPerMin: 60,
    },
  });

  console.log("Seed complete.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await db.$disconnect();
  });
