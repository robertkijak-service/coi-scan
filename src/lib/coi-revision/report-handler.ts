import { fetchWeeklyCoiRevisionBreakdown } from "@/lib/coi-revision/report";
import type { CoiRevisionDbClient } from "@/lib/coi-revision/db";

export async function handleGetWeeklyCoiRevisionReport(
  db: CoiRevisionDbClient,
  query: Record<string, string | string[] | undefined>
) {
  const weeksBack = query.weeksBack
    ? Number(query.weeksBack)
    : 8;

  if (!Number.isFinite(weeksBack) || weeksBack < 1 || weeksBack > 52) {
    return {
      status: 400 as const,
      body: { error: "weeksBack must be between 1 and 52" },
    };
  }

  const report = await fetchWeeklyCoiRevisionBreakdown(db, weeksBack);
  return { status: 200 as const, body: report };
}
