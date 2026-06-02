import type {
  CoiCallCountSource,
  CoiCorrectionCategory,
  CoiPriorCopyReceived,
  CoiRequestChannel,
} from "./taxonomy";

export interface CoiRevisionRow {
  id: string;
  company_id: number;
  deal_id: number | null;
  service_ticket_id: number | null;
  coi_edit_log_id: number | null;
  certificate_ref: string | null;
  request_channel: CoiRequestChannel;
  customer_contacted_us: boolean;
  customer_call_count: number | null;
  call_count_source: CoiCallCountSource | null;
  prior_copy_received: CoiPriorCopyReceived;
  prior_copy_not_received_reason: string | null;
  was_ai_error: boolean;
  was_intake_error: boolean;
  was_policy_data_error: boolean;
  correction_categories: CoiCorrectionCategory[];
  correction_summary: string;
  created_by_agent_id: number;
  created_at: Date;
  updated_at: Date;
}

export interface CoiRevisionInput {
  companyId: number;
  dealId?: number | null;
  serviceTicketId?: number | null;
  coiEditLogId?: number | null;
  certificateRef?: string | null;
  requestChannel: CoiRequestChannel;
  customerContactedUs: boolean;
  customerCallCount?: number | null;
  callCountSource?: CoiCallCountSource | null;
  priorCopyReceived: CoiPriorCopyReceived;
  priorCopyNotReceivedReason?: string | null;
  wasAiError: boolean;
  wasIntakeError: boolean;
  wasPolicyDataError?: boolean;
  correctionCategories: CoiCorrectionCategory[];
  correctionSummary: string;
  createdByAgentId: number;
  /** When true, pre-fill wasAiError from policy-match override (PRD-336). */
  policyMatchOverrideAcknowledged?: boolean;
}

export interface CoiRevisionSuggestions {
  suggestedCallCount: number;
  callCountWindowDays: number;
  suggestedPriorCopyReceived: CoiPriorCopyReceived | null;
  lastCoiDeliveredAt: string | null;
  lastCoiEmailedAt: string | null;
}

export interface CoiRevisionWeeklyReportRow {
  weekStart: string;
  revisionCount: number;
  aiErrorCount: number;
  intakeErrorCount: number;
  policyDataErrorCount: number;
  avgCustomerCallCount: number | null;
  byCorrectionCategory: Record<string, number>;
}
