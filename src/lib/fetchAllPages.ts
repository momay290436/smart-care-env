export interface PageResult<T> {
  data: T[] | null;
  error: unknown;
  count: number | null;
}

export async function fetchAllPages<T>(
  fetchPage: (offset: number, pageSize: number) => Promise<PageResult<T>>,
  pageSize = 1000,
): Promise<T[]> {
  if (!Number.isInteger(pageSize) || pageSize <= 0) {
    throw new Error("Page size must be a positive integer");
  }

  const rows: T[] = [];
  let expectedCount: number | null = null;
  let offset = 0;

  while (expectedCount === null || rows.length < expectedCount) {
    const { data, error, count } = await fetchPage(offset, pageSize);
    if (error) throw error;
    if (offset === 0) expectedCount = count;

    const page = data ?? [];
    if (page.length === 0) {
      if (expectedCount !== null && rows.length < expectedCount) {
        throw new Error("The requested records could not all be loaded");
      }
      break;
    }

    rows.push(...page);
    offset += page.length;

    // Keep going on a short page when an exact count is available. The API may
    // apply a lower row cap than the requested page size.
    if (expectedCount === null && page.length < pageSize) break;
  }

  return rows;
}