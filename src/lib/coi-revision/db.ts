import type { CoiRevisionBody } from "./validation";
import type { CoiRevisionRow, CoiRevisionWeeklyReportRow } from "./types";
import type { CoiCorrectionCategory } from "./taxonomy";

/** Minimal query interface — wire to bigbrother's existing pg pool / drizzle client. */
export interface CoiRevisionDbClient {
  query<T>(sql: string, params?: unknown[]): Promise<{ rows: T[] }>;
}

function rowToRevision(row: Record<string, unknown>): CoiRevisionRow {
  return {
    id: String(row.id),
    company_id: Number(row.company_id),
    deal_id: row.deal_id != null ? Number(row.deal_id) : null,
    service_ticket_id:
      row.service_ticket_id != null ? Number(row.service_ticket_id) : null,
    coi_edit_log_id:
      row.coi_edit_log_id != null ? Number(row.coi_edit_log_id) : null,
    certificate_ref:
      row.certificate_ref != null ? String(row.certificate_ref) : null,
    request_channel: row.request_channel as CoiRevisionRow["request_channel"],
    customer_contacted_us: Boolean(row.customer_contacted_us),
    customer_call_count:
      row.customer_call_count != null
        ? Number(row.customer_call_count)
        : null,
    call_count_source: row.call_count_source as CoiRevisionRow["call_count_source"],
    prior_copy_received: row.prior_copy_received as CoiRevisionRow["prior_copy_received"],
    prior_copy_not_received_reason:
      row.prior_copy_not_received_reason != null
        ? String(row.prior_copy_not_received_reason)
        : null,
    was_ai_error: Boolean(row.was_ai_error),
    was_intake_error: Boolean(row.was_intake_error),
    was_policy_data_error: Boolean(row.was_policy_data_error),
    correction_categories: (row.correction_categories as string[]).map(
      (c) => c as CoiCorrectionCategory
    ),
    correction_summary: String(row.correction_summary),
    created_by_agent_id: Number(row.created_by_agent_id),
    created_at: new Date(String(row.created_at)),
    updated_at: new Date(String(row.updated_at)),
  };
}

export async function insertCoiRevision(
  db: CoiRevisionDbClient,
  body: CoiRevisionBody
): Promise<CoiRevisionRow> {
  const wasAiError =
    body.wasAiError || Boolean(body.policyMatchOverrideAcknowledged);

  const result = await db.query<Record<string, unknown>>(
    `
    INSERT INTO insurance.coi_revision (
      company_id,
      deal_id,
      service_ticket_id,
      coi_edit_log_id,
      certificate_ref,
      request_channel,
      customer_contacted_us,
      customer_call_count,
      call_count_source,
      prior_copy_received,
      prior_copy_not_received_reason,
      was_ai_error,
      was_intake_error,
      was_policy_data_error,
      correction_categories,
      correction_summary,
      created_by_agent_id
    ) VALUES (
      $1, $2, $3, $4, $5, $6::insurance.coi_request_channel,
      $7, $8, $9::insurance.coi_call_count_source,
      $10::insurance.coi_prior_copy_received, $11,
      $12, $13, $14,
      $15::insurance.coi_correction_category[], $16, $17
    )
    RETURNING *
    `,
    [
      body.companyId,
      body.dealId ?? null,
      body.serviceTicketId ?? null,
      body.coiEditLogId ?? null,
      body.certificateRef ?? null,
      body.requestChannel,
      body.customerContactedUs,
      body.customerCallCount ?? null,
      body.callCountSource ?? null,
      body.priorCopyReceived,
      body.priorCopyNotReceivedReason ?? null,
      wasAiError,
      body.wasIntakeError,
      body.wasPolicyDataError ?? false,
      body.correctionCategories,
      body.correctionSummary,
      body.createdByAgentId,
    ]
  );

  return rowToRevision(result.rows[0]);
}

export async function listCoiRevisions(
  db: CoiRevisionDbClient,
  filters: { companyId?: number; ticketId?: number; revisionId?: string }
): Promise<CoiRevisionRow[]> {
  const clauses: string[] = [];
  const params: unknown[] = [];

  if (filters.revisionId) {
    params.push(filters.revisionId);
    clauses.push(`id = $${params.length}`);
  }
  if (filters.companyId) {
    params.push(filters.companyId);
    clauses.push(`company_id = $${params.length}`);
  }
  if (filters.ticketId) {
    params.push(filters.ticketId);
    clauses.push(`service_ticket_id = $${params.length}`);
  }

  const where = clauses.length ? `WHERE ${clauses.join(" AND ")}` : "";

  const result = await db.query<Record<string, unknown>>(
    `
    SELECT * FROM insurance.coi_revision
    ${where}
    ORDER BY created_at DESC
    LIMIT 100
    `,
    params
  );

  return result.rows.map(rowToRevision);
}

export async function getWeeklyCoiRevisionReport(
  db: CoiRevisionDbClient,
  weeksBack = 8
): Promise<CoiRevisionWeeklyReportRow[]> {
  const aggregates = await db.query<{
    week_start: string;
    revision_count: string;
    ai_error_count: string;
    intake_error_count: string;
    policy_data_error_count: string;
    avg_customer_call_count: string | null;
  }>(
    `
    SELECT
      date_trunc('week', created_at)::date AS week_start,
      COUNT(*)::text AS revision_count,
      COUNT(*) FILTER (WHERE was_ai_error)::text AS ai_error_count,
      COUNT(*) FILTER (WHERE was_intake_error)::text AS intake_error_count,
      COUNT(*) FILTER (WHERE was_policy_data_error)::text AS policy_data_error_count,
      AVG(customer_call_count)::text AS avg_customer_call_count
    FROM insurance.coi_revision
    WHERE created_at >= now() - ($1::int * interval '1 week')
    GROUP BY 1
    ORDER BY 1 DESC
    `,
    [weeksBack]
  );

  const categories = await db.query<{
    week_start: string;
    category: string;
    cat_count: string;
  }>(
    `
    SELECT
      date_trunc('week', r.created_at)::date AS week_start,
      cat AS category,
      COUNT(*)::text AS cat_count
    FROM insurance.coi_revision r
    CROSS JOIN LATERAL unnest(r.correction_categories) AS cat
    WHERE r.created_at >= now() - ($1::int * interval '1 week')
    GROUP BY 1, 2
    `,
    [weeksBack]
  );

  const catByWeek = new Map<string, Record<string, number>>();
  for (const row of categories.rows) {
    const week = String(row.week_start);
    if (!catByWeek.has(week)) catByWeek.set(week, {});
    const map = catByWeek.get(week)!;
    map[row.category] = Number(row.cat_count);
  }

  return aggregates.rows.map((row) => ({
    weekStart: String(row.week_start),
    revisionCount: Number(row.revision_count),
    aiErrorCount: Number(row.ai_error_count),
    intakeErrorCount: Number(row.intake_error_count),
    policyDataErrorCount: Number(row.policy_data_error_count),
    avgCustomerCallCount:
      row.avg_customer_call_count != null
        ? Number(row.avg_customer_call_count)
        : null,
    byCorrectionCategory: catByWeek.get(String(row.week_start)) ?? {},
  }));
}
