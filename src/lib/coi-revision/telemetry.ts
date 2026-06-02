import type { CoiRevisionRow } from "./types";

export const COI_REVISION_RECORDED_EVENT = "service.coi.revision_recorded";

export interface CoiRevisionRecordedPayload {
  revisionId: string;
  companyId: number;
  serviceTicketId: number | null;
  requestChannel: string;
  customerContactedUs: boolean;
  customerCallCount: number | null;
  callCountSource: string | null;
  priorCopyReceived: string;
  wasAiError: boolean;
  wasIntakeError: boolean;
  wasPolicyDataError: boolean;
  correctionCategories: string[];
}

export interface CoiRevisionEventEmitter {
  emit(eventType: string, payload: CoiRevisionRecordedPayload): void | Promise<void>;
}

/** No PII — enum dimensions only (ENG-901 extension). */
export function buildRevisionRecordedPayload(
  revision: CoiRevisionRow
): CoiRevisionRecordedPayload {
  return {
    revisionId: revision.id,
    companyId: revision.company_id,
    serviceTicketId: revision.service_ticket_id,
    requestChannel: revision.request_channel,
    customerContactedUs: revision.customer_contacted_us,
    customerCallCount: revision.customer_call_count,
    callCountSource: revision.call_count_source,
    priorCopyReceived: revision.prior_copy_received,
    wasAiError: revision.was_ai_error,
    wasIntakeError: revision.was_intake_error,
    wasPolicyDataError: revision.was_policy_data_error,
    correctionCategories: revision.correction_categories,
  };
}

export async function emitCoiRevisionRecorded(
  emitter: CoiRevisionEventEmitter,
  revision: CoiRevisionRow
): Promise<void> {
  await emitter.emit(
    COI_REVISION_RECORDED_EVENT,
    buildRevisionRecordedPayload(revision)
  );
}
