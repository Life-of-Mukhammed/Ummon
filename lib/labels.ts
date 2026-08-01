export const CATEGORY_LABELS: Record<string, string> = {
  retail: "Retail",
  restaurant: "Restoran/kafe",
  mall: "Savdo markazi",
  pharmacy: "Dorixona",
};

export const ALERT_TYPE_LABELS: Record<string, string> = {
  visit_drop: "Tashrif pasaydi",
  visit_spike: "Tashrif oshdi",
  sensor_offline: "Sensor offline",
};

export const ALERT_TYPE_STYLES: Record<string, string> = {
  visit_drop: "bg-red-100 text-red-700",
  visit_spike: "bg-emerald-100 text-emerald-700",
  sensor_offline: "bg-amber-100 text-amber-700",
};

export const ROLE_LABELS: Record<string, string> = {
  super_admin: "Super Admin",
  owner: "Egasi",
  manager: "Menejer",
  analyst: "Tahlilchi",
  api_integrator: "API integrator",
};

export const WEEKDAY_LABELS = ["Yak", "Dush", "Sesh", "Chor", "Pay", "Jum", "Shan"];
