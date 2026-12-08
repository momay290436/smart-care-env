export type WaterMeterDayTotalRecord = {
  daily_total: number | string | null;
  daily_total_override: number | string | null;
  usage_amount: number | string | null;
};

export function resolveWaterMeterDailyTotal(records: WaterMeterDayTotalRecord[]): number | null {
  const overrideRecord = records.find((record) => record.daily_total_override !== null && record.daily_total_override !== undefined);
  if (overrideRecord) {
    const override = Number(overrideRecord.daily_total_override);
    return Number.isFinite(override) ? override : null;
  }

  const savedTotalRecord = records.find((record) => record.daily_total !== null && record.daily_total !== undefined);
  if (!savedTotalRecord) return null;

  const savedTotal = Number(savedTotalRecord.daily_total);
  return Number.isFinite(savedTotal) ? savedTotal : null;
}

export function getWaterMeterDailyTotalForEdit(records: WaterMeterDayTotalRecord[]): number {
  const savedTotal = resolveWaterMeterDailyTotal(records);
  if (savedTotal !== null) return savedTotal;

  return records.reduce((sum, record) => {
    const usage = Number(record.usage_amount ?? 0);
    return sum + (Number.isFinite(usage) ? usage : 0);
  }, 0);
}