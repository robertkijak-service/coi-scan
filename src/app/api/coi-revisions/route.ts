/**
 * Next.js App Router route — copy into Tatch-AI/bigbrother:
 * src/app/api/coi-revisions/route.ts
 *
 * Wire `getDb()` and `getEventEmitter()` to existing bigbrother infrastructure.
 */
import {
  handleGetCoiRevisions,
  handlePostCoiRevision,
} from "@/lib/coi-revision/api-handlers";
import { getCoiRevisionApiDeps } from "@/lib/coi-revision/server-deps";

export async function POST(request: Request) {
  const deps = await getCoiRevisionApiDeps();
  const body = await request.json();
  const result = await handlePostCoiRevision(deps, body);
  return Response.json(result.body, { status: result.status });
}

export async function GET(request: Request) {
  const deps = await getCoiRevisionApiDeps();
  const { searchParams } = new URL(request.url);
  const query = Object.fromEntries(searchParams.entries());
  const result = await handleGetCoiRevisions(deps, query);
  return Response.json(result.body, { status: result.status });
}
