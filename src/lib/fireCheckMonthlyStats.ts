export interface FireCheckRecord {
  id: string;
  location?: string | null;
  checked_at?: string | null;
  inspection_details?: Record<string, unknown> | null;
  pressure_ok?: boolean | null;
  condition_ok?: boolean | null;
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