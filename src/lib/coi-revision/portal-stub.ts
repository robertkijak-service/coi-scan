import type { CoiRevisionDbClient } from "@/lib/coi-revision/db";
import { insertCoiRevision } from "@/lib/coi-revision/db";
import type { CoiRequestChannel } from "@/lib/coi-revision/taxonomy";

/**
 * PRD-341: create a stub revision when customer submits portal holder change.
 * Operator completes attribution on workbench approval.
 */
export async function createPortalHolderChangeRevisionStub(
  db: CoiRevisionDbClient,
  params: {
    companyId: number;
    dealId?: number | null;
    serviceTicketId: number;
    certificateRef?: string | null;
    createdByAgentId: number;
  }
) {
  return insertCoiRevision(db, {
    companyId: params.companyId,
    dealId: params.dealId ?? null,
    serviceTicketId: params.serviceTicketId,
    certificateRef: params.certificateRef ?? null,
    requestChannel: "portal" as CoiRequestChannel,
    customerContactedUs: true,
    customerCallCount: null,
    callCountSource: null,
    priorCopyReceived: "unknown",
    priorCopyNotReceivedReason: null,
    wasAiError: false,
    wasIntakeError: false,
    wasPolicyDataError: false,
    correctionCategories: ["cert_holder"],
    correctionSummary:
      "[Portal self-service] Customer submitted certificate holder change — complete revision context at approval.",
    createdByAgentId: params.createdByAgentId,
  });
}
