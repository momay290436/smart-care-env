export type WaterMeterDayTotalRecord = {
  daily_total: number | string | null;
  daily_total_override: number | string | null;
  usage_amount: number | string | null;
};

export function resolveWaterMeterDailyTotal(records: WaterMeterDayTotalRecord[]): number | null {
  const overrideRecord = records.find((record) => record.daily_total_override !== null && record.daily_total_override !== undefined);
  if (overrideRecord) {
    const override = Number(overrideRecord.daily_total_override);
    if (Number.isFinite(override)) return override;
  }

  if (records.length === 0) return null;
  return records.reduce((sum, record) => {
    const usage = Number(record.usage_amount ?? 0);
    return sum + (Number.isFinite(usage) ? usage : 0);
  }, 0);
}

export function getWaterMeterDailyTotalForEdit(records: WaterMeterDayTotalRecord[]): number {
  return resolveWaterMeterDailyTotal(records) ?? 0;
}