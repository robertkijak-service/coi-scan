/**
 * Locked COI revision taxonomy (Phase 0).
 * Mirror these values in the Postgres migration enums.
 */

export const COI_REQUEST_CHANNELS = [
  "phone",
  "email",
  "portal",
  "internal",
  "unknown",
] as const;
export type CoiRequestChannel = (typeof COI_REQUEST_CHANNELS)[number];

export const COI_CALL_COUNT_SOURCES = [
  "manual",
  "suggested",
  "confirmed",
] as const;
export type CoiCallCountSource = (typeof COI_CALL_COUNT_SOURCES)[number];

export const COI_PRIOR_COPY_RECEIVED = [
  "yes",
  "no",
  "unknown",
  "not_applicable",
] as const;
export type CoiPriorCopyReceived = (typeof COI_PRIOR_COPY_RECEIVED)[number];

export const COI_CORRECTION_CATEGORIES = [
  "cert_holder",
  "additional_insured",
  "limits",
  "dates",
  "description_of_operations",
  "coverage_line",
  "waiver_subrogation",
  "other",
] as const;
export type CoiCorrectionCategory = (typeof COI_CORRECTION_CATEGORIES)[number];

export const COI_REVISION_CHANNEL_LABELS: Record<CoiRequestChannel, string> = {
  phone: "Phone",
  email: "Email",
  portal: "Customer portal",
  internal: "Internal / proactive",
  unknown: "Unknown",
};

export const COI_CORRECTION_CATEGORY_LABELS: Record<
  CoiCorrectionCategory,
  string
> = {
  cert_holder: "Certificate holder",
  additional_insured: "Additional insured",
  limits: "Limits",
  dates: "Policy dates",
  description_of_operations: "Description of operations",
  coverage_line: "Coverage line",
  waiver_subrogation: "Waiver / subrogation",
  other: "Other",
};

export const COI_PRIOR_COPY_LABELS: Record<CoiPriorCopyReceived, string> = {
  yes: "Yes — they received a copy",
  no: "No — they did not receive a copy",
  unknown: "Unknown",
  not_applicable: "Not applicable (first issuance)",
};
