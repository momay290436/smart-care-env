import { describe, expect, it } from "vitest";
import {
  getLatestFireCheckPerExtinguisher,
  isFireCheckNormal,
  summarizeFireExtinguisherLocations,
} from "./fireCheckMonthlyStats";

describe("monthly fire extinguisher statistics", () => {
  it("counts each extinguisher once using its latest inspection result", () => {
    const latestChecks = getLatestFireCheckPerExtinguisher([
      { id: "old-a", location: "tank-a", checked_at: "2026-12-01T08:00:00Z", pressure_ok: false, condition_ok: true },
      { id: "new-a", location: "tank-a", checked_at: "2026-12-15T08:00:00Z", inspection_details: { body_ok: true, hose_ok: true } },
      { id: "new-b", location: "tank-b", checked_at: "2026-12-14T08:00:00Z", pressure_ok: false, condition_ok: true },
    ]);

    expect(latestChecks.map((check) => check.id)).toEqual(["new-a", "new-b"]);
    expect(latestChecks.filter(isFireCheckNormal)).toHaveLength(1);
    expect(latestChecks.filter((check) => !isFireCheckNormal(check))).toHaveLength(1);
  });

  it("uses legacy pressure and condition fields when inspection details are absent", () => {
    expect(isFireCheckNormal({ id: "legacy-ok", pressure_ok: true, condition_ok: true })).toBe(true);
    expect(isFireCheckNormal({ id: "legacy-issue", pressure_ok: false, condition_ok: true })).toBe(false);
  });

  it("returns no extinguishers when the month has no inspection records", () => {
    expect(getLatestFireCheckPerExtinguisher([])).toEqual([]);
  });

  it("keeps inventory and color totals aligned with registered extinguishers", () => {
    const summary = summarizeFireExtinguisherLocations([
      { color: "สีแดง" },
      { color: "สีแดง" },
      { color: "สีเขียว" },
      { color: "สีบอร์น" },
      { color: " " },
    ]);

    expect(summary.total).toBe(5);
    expect(summary.byColor).toEqual([
      { color: "สีแดง", count: 2 },
      { color: "สีเขียว", count: 1 },
      { color: "สีบอร์น", count: 1 },
      { color: "ไม่ระบุสี", count: 1 },
    ]);
    expect(summary.byColor.reduce((total, item) => total + item.count, 0)).toBe(summary.total);
  });
});