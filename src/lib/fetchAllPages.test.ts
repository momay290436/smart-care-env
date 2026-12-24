import { describe, expect, it, vi } from "vitest";
import { fetchAllPages } from "./fetchAllPages";

describe("fetchAllPages", () => {
  it("loads every row across multiple pages using the exact count", async () => {
    const source = Array.from({ length: 5 }, (_, id) => ({ id }));
    const fetchPage = vi.fn(async (offset: number, pageSize: number) => ({
      data: source.slice(offset, offset + pageSize),
      error: null,
      count: source.length,
    }));

    await expect(fetchAllPages(fetchPage, 2)).resolves.toEqual(source);
    expect(fetchPage.mock.calls.map(([offset]) => offset)).toEqual([0, 2, 4]);
  });

  it("continues when the server returns fewer rows than requested", async () => {
    const source = [{ id: 1 }, { id: 2 }, { id: 3 }];
    const fetchPage = vi.fn(async (offset: number) => ({
      data: source.slice(offset, offset + 1),
      error: null,
      count: source.length,
    }));

    await expect(fetchAllPages(fetchPage, 2)).resolves.toEqual(source);
    expect(fetchPage.mock.calls.map(([offset]) => offset)).toEqual([0, 1, 2]);
  });

  it("surfaces page errors instead of returning partial history", async () => {
    const fetchPage = vi.fn(async () => ({ data: null, error: new Error("read failed"), count: null }));

    await expect(fetchAllPages(fetchPage, 2)).rejects.toThrow("read failed");
  });
});