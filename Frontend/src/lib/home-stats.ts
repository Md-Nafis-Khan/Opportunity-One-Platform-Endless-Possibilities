export type HomeBoardStats = {
  openJobs: number | null;
  openBriefs: number | null;
  organizations: number | null;
};

const API_BASE_URL = (
  process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:5001"
).replace(/\/+$/, "");

const API_PREFIX = /\/api$/i.test(API_BASE_URL) ? "" : "/api";

function readTotal(body: unknown): unknown {
  if (typeof body !== "object" || body === null) return null;
  const record = body as Record<string, unknown>;

  if (typeof record.total === "number") return record.total;

  const meta = record.meta;
  if (typeof meta === "object" && meta !== null) {
    const metaTotal = (meta as Record<string, unknown>).total;
    if (typeof metaTotal === "number") return metaTotal;
  }

  return null;
}

async function fetchBoardCount(path: string): Promise<number | null> {
  try {
    const response = await fetch(`${API_BASE_URL}${API_PREFIX}${path}`, {
      cache: "no-store",
      headers: { Accept: "application/json" },
      signal: AbortSignal.timeout(4000),
    });

    if (!response.ok) return null;

    const total = readTotal(await response.json());
    if (typeof total !== "number" || !Number.isFinite(total) || total < 0) {
      return null;
    }

    return Math.trunc(total);
  } catch {
    return null;
  }
}

export async function getHomeBoardStats(): Promise<HomeBoardStats> {
  const [openJobs, openBriefs, organizations] = await Promise.all([
    fetchBoardCount("/jobs?page=1&limit=1"),
    fetchBoardCount("/projects?page=1&limit=1&status=OPEN"),
    fetchBoardCount("/organizations?page=1&limit=1"),
  ]);

  return { openJobs, openBriefs, organizations };
}

export function formatBoardCount(value: number | null): string {
  return value === null ? "—" : value.toLocaleString("en-US");
}
