import type { CoiRevisionDbClient } from "./db";
import type { CoiRevisionSuggestions } from "./types";
import type { CoiPriorCopyReceived } from "./taxonomy";

const DEFAULT_WINDOW_DAYS = 14;

export async function getCoiRevisionSuggestions(
  db: CoiRevisionDbClient,
  companyId: number,
  windowDays = DEFAULT_WINDOW_DAYS
): Promise<CoiRevisionSuggestions> {
  const [callResult, deliveryResult] = await Promise.all([
    db.query<{ call_count: string }>(
      `
      SELECT COUNT(DISTINCT pcs.id)::text AS call_count
      FROM communications.phone_call_silver pcs
      WHERE pcs.matched_company_id = $1
        AND pcs.direction = 'inbound'
        AND pcs.started_at >= now() - ($2::int * interval '1 day')
      `,
      [companyId, windowDays]
    ),
    db.query<{
      last_delivered_at: string | null;
      last_emailed_at: string | null;
    }>(
      `
      SELECT
        MAX(sl.created_at) FILTER (
          WHERE sl.event_type = 'service.coi.delivered'
        ) AS last_delivered_at,
        MAX(sl.created_at) FILTER (
          WHERE sl.event_type IN ('service.coi.delivered', 'service.coi.generated')
            AND sl.metadata->>'channel' = 'email'
        ) AS last_emailed_at
      FROM insurance.service_logs sl
      WHERE sl.company_id = $1
        AND sl.event_type LIKE 'service.coi.%'
      `,
      [companyId]
    ),
  ]);

  const suggestedCallCount = Number(callResult.rows[0]?.call_count ?? 0);
  const lastDelivered = deliveryResult.rows[0]?.last_delivered_at ?? null;
  const lastEmailed = deliveryResult.rows[0]?.last_emailed_at ?? null;

  let suggestedPriorCopyReceived: CoiPriorCopyReceived | null = null;
  if (lastDelivered || lastEmailed) {
    suggestedPriorCopyReceived = "yes";
  }

  return {
    suggestedCallCount,
    callCountWindowDays: windowDays,
    suggestedPriorCopyReceived,
    lastCoiDeliveredAt: lastDelivered,
    lastCoiEmailedAt: lastEmailed,
  };
}
