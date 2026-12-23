export interface FireCheckRecord {
  id: string;
  location?: string | null;
  checked_at?: string | null;
  inspection_details?: Record<string, unknown> | null;
  pressure_ok?: boolean | null;
  condition_ok?: boolean | null;
}

export interface FireExtinguisherLocationRecord {
  color?: string | null;
}

export interface FireExtinguisherLocationSummary {
  total: number;
  byColor: Array<{ color: string; count: number }>;
}

export function summarizeFireExtinguisherLocations(
  locations: FireExtinguisherLocationRecord[],
): FireExtinguisherLocationSummary {
  const counts = new Map<string, number>();

  for (const location of locations) {
    const color = location.color?.trim() || "ไม่ระบุสี";
    counts.set(color, (counts.get(color) || 0) + 1);
  }

  const preferredOrder = ["สีแดง", "สีเขียว"];
  const byColor = [...counts.entries()]
    .sort(([colorA], [colorB]) => {
      const orderA = preferredOrder.indexOf(colorA);
      const orderB = preferredOrder.indexOf(colorB);
      const rankA = orderA === -1 ? preferredOrder.length : orderA;
      const rankB = orderB === -1 ? preferredOrder.length : orderB;
      return rankA - rankB || colorA.localeCompare(colorB, "th");
    })
    .map(([color, count]) => ({ color, count }));

  return { total: locations.length, byColor };
}

export function isFireCheckNormal(check: FireCheckRecord): boolean {
  if (check.inspection_details) {
    return Object.values(check.inspection_details).every(Boolean);
  }
  return Boolean(check.pressure_ok && check.condition_ok);
}

export function getLatestFireCheckPerExtinguisher<T extends FireCheckRecord>(checks: T[]): T[] {
  const timestamp = (check: FireCheckRecord) => {
    const value = check.checked_at ? new Date(check.checked_at).getTime() : 0;
    return Number.isNaN(value) ? 0 : value;
  };

  const sorted = [...checks].sort((a, b) =>
    timestamp(b) - timestamp(a) || b.id.localeCompare(a.id),
  );
  const seenLocations = new Set<string>();

  return sorted.filter((check) => {
    const locationKey = check.location || check.id;
    if (seenLocations.has(locationKey)) return false;
    seenLocations.add(locationKey);
    return true;
  });
}