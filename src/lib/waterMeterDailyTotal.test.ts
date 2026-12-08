import { describe, expect, it } from "vitest";
import { getWaterMeterDailyTotalForEdit, resolveWaterMeterDailyTotal } from "./waterMeterDailyTotal";

describe("water meter daily totals", () => {
  it("uses the admin correction instead of the earlier calculated value", () => {
    expect(resolveWaterMeterDailyTotal([
      { daily_total: 142, daily_total_override: 150, usage_amount: 101 },
      { daily_total: null, daily_total_override: 150, usage_amount: 41 },
    ])).toBe(150);
  });

  it("keeps a corrected total of zero", () => {
    expect(resolveWaterMeterDailyTotal([
      { daily_total: 10, daily_total_override: 0, usage_amount: 10 },
    ])).toBe(0);
  });

  it("uses the sum of daily meter usages when no correction exists", () => {
    expect(resolveWaterMeterDailyTotal([
      { daily_total: null, daily_total_override: null, usage_amount: 101 },
      { daily_total: 142, daily_total_override: null, usage_amount: 41 },
    ])).toBe(142);
  });

  it("ignores a stale saved total when daily usage records have changed", () => {
    expect(resolveWaterMeterDailyTotal([
      { daily_total: 150, daily_total_override: null, usage_amount: 35 },
      { daily_total: 150, daily_total_override: null, usage_amount: 20 },
    ])).toBe(55);
  });

  it("uses the sum of recorded usages when no total was saved", () => {
    expect(getWaterMeterDailyTotalForEdit([
      { daily_total: null, daily_total_override: null, usage_amount: 35 },
      { daily_total: null, daily_total_override: null, usage_amount: 20 },
    ])).toBe(55);
  });
});