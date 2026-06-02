import { handleGetWeeklyCoiRevisionReport } from "@/lib/coi-revision/report-handler";
import { getCoiRevisionDb } from "@/lib/coi-revision/server-deps";

export async function GET(request: Request) {
  const db = await getCoiRevisionDb();
  const { searchParams } = new URL(request.url);
  const query = Object.fromEntries(searchParams.entries());
  const result = await handleGetWeeklyCoiRevisionReport(db, query);
  return Response.json(result.body, { status: result.status });
}
