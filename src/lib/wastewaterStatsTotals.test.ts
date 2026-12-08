import { describe, expect, it } from "vitest";
import { sumWastewaterStatsVolumes } from "./wastewaterStatsTotals";

describe("wastewater statistics volume totals", () => {
  it("adds water and wastewater volumes accurately to hundredths", () => {
    expect(sumWastewaterStatsVolumes([
      { water_usage: "0.1", wastewater_volume: "0.08" },
      { water_usage: 0.2, wastewater_volume: 0.16 },
    ])).toEqual({ water: 0.3, wastewater: 0.24 });
  });

  it("treats missing volumes as zero", () => {
    expect(sumWastewaterStatsVolumes([
      { water_usage: null, wastewater_volume: null },
      { water_usage: 0.25, wastewater_volume: 0.2 },
    ])).toEqual({ water: 0.25, wastewater: 0.2 });
  });
});
