import { describe, expect, it } from "vitest";
import { coiRevisionBodySchema } from "@/lib/coi-revision/validation";

/**
 * Regression: UI must send the same keys the API validates and DB inserts.
 * Mirrors ManualGatePicker fix (BUILD-652).
 */
describe("UI → API payload parity", () => {
  const uiPayload = {
    companyId: 42,
    dealId: null,
    serviceTicketId: 99,
    coiEditLogId: null,
    certificateRef: "conn-1",
    requestChannel: "email",
    customerContactedUs: true,
    customerCallCount: 3,
    callCountSource: "manual",
    priorCopyReceived: "yes",
    priorCopyNotReceivedReason: null,
    wasAiError: true,
    wasIntakeError: false,
    wasPolicyDataError: true,
    correctionCategories: ["limits", "dates"],
    correctionSummary: "Fix GL limits and expiration",
    createdByAgentId: 7,
  };

  it("JSON round-trip preserves every field", () => {
    const serialized = JSON.stringify(uiPayload);
    const parsed = JSON.parse(serialized);
    const result = coiRevisionBodySchema.safeParse(parsed);
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data).toMatchObject(uiPayload);
    }
  });
});
