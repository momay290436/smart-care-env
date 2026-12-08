export type WastewaterStatsVolumeRecord = {
  water_usage: number | string | null;
  wastewater_volume: number | string | null;
};

export function sumWastewaterStatsVolumes(records: WastewaterStatsVolumeRecord[]) {
  const totalsInHundredths = records.reduce((totals, record) => ({
    water: totals.water + Math.round(Number(record.water_usage ?? 0) * 100),
    wastewater: totals.wastewater + Math.round(Number(record.wastewater_volume ?? 0) * 100),
  }), { water: 0, wastewater: 0 });

  return {
    water: totalsInHundredths.water / 100,
    wastewater: totalsInHundredths.wastewater / 100,
  };
}
