import {
  applyPolicyMatchOverride,
  coiRevisionBodySchema,
  coiRevisionQuerySchema,
} from "@/lib/coi-revision/validation";
import { insertCoiRevision, listCoiRevisions } from "@/lib/coi-revision/db";
import { emitCoiRevisionRecorded } from "@/lib/coi-revision/telemetry";
import type { CoiRevisionDbClient } from "@/lib/coi-revision/db";
import type { CoiRevisionEventEmitter } from "@/lib/coi-revision/telemetry";

export interface CoiRevisionApiDeps {
  db: CoiRevisionDbClient;
  events: CoiRevisionEventEmitter;
}

export async function handlePostCoiRevision(
  deps: CoiRevisionApiDeps,
  body: unknown
) {
  const parsed = coiRevisionBodySchema.safeParse(body);
  if (!parsed.success) {
    return {
      status: 400 as const,
      body: { error: "Validation failed", details: parsed.error.flatten() },
    };
  }

  const normalized = applyPolicyMatchOverride(parsed.data);
  const revision = await insertCoiRevision(deps.db, normalized);
  await emitCoiRevisionRecorded(deps.events, revision);

  return { status: 201 as const, body: { revision } };
}

export async function handleGetCoiRevisions(
  deps: CoiRevisionApiDeps,
  query: Record<string, string | string[] | undefined>
) {
  const parsed = coiRevisionQuerySchema.safeParse({
    companyId: query.companyId,
    ticketId: query.ticketId,
    revisionId: query.revisionId,
  });

  if (!parsed.success) {
    return {
      status: 400 as const,
      body: { error: "Invalid query", details: parsed.error.flatten() },
    };
  }

  if (
    !parsed.data.companyId &&
    !parsed.data.ticketId &&
    !parsed.data.revisionId
  ) {
    return {
      status: 400 as const,
      body: { error: "Provide companyId, ticketId, or revisionId" },
    };
  }

  const revisions = await listCoiRevisions(deps.db, {
    companyId: parsed.data.companyId,
    ticketId: parsed.data.ticketId,
    revisionId: parsed.data.revisionId,
  });

  return { status: 200 as const, body: { revisions } };
}
