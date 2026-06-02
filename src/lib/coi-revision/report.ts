import type { CoiRevisionDbClient } from "./db";
import { getWeeklyCoiRevisionReport } from "./db";

export async function fetchWeeklyCoiRevisionBreakdown(
  db: CoiRevisionDbClient,
  weeksBack = 8
) {
  const rows = await getWeeklyCoiRevisionReport(db, weeksBack);
  const totals = rows.reduce(
    (acc, row) => ({
      revisionCount: acc.revisionCount + row.revisionCount,
      aiErrorCount: acc.aiErrorCount + row.aiErrorCount,
      intakeErrorCount: acc.intakeErrorCount + row.intakeErrorCount,
      policyDataErrorCount: acc.policyDataErrorCount + row.policyDataErrorCount,
    }),
    {
      revisionCount: 0,
      aiErrorCount: 0,
      intakeErrorCount: 0,
      policyDataErrorCount: 0,
    }
  );

  return {
    weeksBack,
    totals,
    weeks: rows,
  };
}
