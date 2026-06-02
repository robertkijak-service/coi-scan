import { z } from "zod";
import {
  COI_CALL_COUNT_SOURCES,
  COI_CORRECTION_CATEGORIES,
  COI_PRIOR_COPY_RECEIVED,
  COI_REQUEST_CHANNELS,
} from "./taxonomy";

export const coiRevisionBodySchema = z.object({
  companyId: z.number().int().positive(),
  dealId: z.number().int().positive().nullable().optional(),
  serviceTicketId: z.number().int().positive().nullable().optional(),
  coiEditLogId: z.number().int().positive().nullable().optional(),
  certificateRef: z.string().max(512).nullable().optional(),
  requestChannel: z.enum(COI_REQUEST_CHANNELS),
  customerContactedUs: z.boolean(),
  customerCallCount: z.number().int().min(0).nullable().optional(),
  callCountSource: z.enum(COI_CALL_COUNT_SOURCES).nullable().optional(),
  priorCopyReceived: z.enum(COI_PRIOR_COPY_RECEIVED),
  priorCopyNotReceivedReason: z.string().max(2000).nullable().optional(),
  wasAiError: z.boolean(),
  wasIntakeError: z.boolean(),
  wasPolicyDataError: z.boolean().optional().default(false),
  correctionCategories: z
    .array(z.enum(COI_CORRECTION_CATEGORIES))
    .min(1, "Select at least one correction category"),
  correctionSummary: z
    .string()
    .trim()
    .min(1, "Correction summary is required")
    .max(8000),
  createdByAgentId: z.number().int().positive(),
  policyMatchOverrideAcknowledged: z.boolean().optional(),
});

export type CoiRevisionBody = z.infer<typeof coiRevisionBodySchema>;

export const coiRevisionQuerySchema = z.object({
  companyId: z.coerce.number().int().positive().optional(),
  ticketId: z.coerce.number().int().positive().optional(),
  revisionId: z.string().uuid().optional(),
});

export const coiRevisionSuggestionsQuerySchema = z.object({
  companyId: z.coerce.number().int().positive(),
  windowDays: z.coerce.number().int().min(1).max(90).optional().default(14),
});

/** Ensures every UI field maps to persisted payload (BUILD-652 guard). */
export const COI_REVISION_PERSISTED_FIELD_KEYS = [
  "companyId",
  "dealId",
  "serviceTicketId",
  "coiEditLogId",
  "certificateRef",
  "requestChannel",
  "customerContactedUs",
  "customerCallCount",
  "callCountSource",
  "priorCopyReceived",
  "priorCopyNotReceivedReason",
  "wasAiError",
  "wasIntakeError",
  "wasPolicyDataError",
  "correctionCategories",
  "correctionSummary",
  "createdByAgentId",
] as const;

export function applyPolicyMatchOverride(
  body: CoiRevisionBody
): CoiRevisionBody {
  if (body.policyMatchOverrideAcknowledged && !body.wasAiError) {
    return { ...body, wasAiError: true };
  }
  return body;
}
