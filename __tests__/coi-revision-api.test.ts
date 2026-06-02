import { describe, expect, it, vi } from "vitest";
import {
  COI_REVISION_PERSISTED_FIELD_KEYS,
  applyPolicyMatchOverride,
  coiRevisionBodySchema,
} from "@/lib/coi-revision/validation";
import { handlePostCoiRevision } from "@/lib/coi-revision/api-handlers";
import type { CoiRevisionDbClient } from "@/lib/coi-revision/db";

const validBody = {
  companyId: 100,
  dealId: 200,
  serviceTicketId: 300,
  coiEditLogId: 400,
  certificateRef: "email-abc",
  requestChannel: "phone" as const,
  customerContactedUs: true,
  customerCallCount: 2,
  callCountSource: "confirmed" as const,
  priorCopyReceived: "no" as const,
  priorCopyNotReceivedReason: "Wrong email on file",
  wasAiError: false,
  wasIntakeError: true,
  wasPolicyDataError: false,
  correctionCategories: ["cert_holder" as const],
  correctionSummary: "Update certificate holder address",
  createdByAgentId: 1,
};

describe("coiRevisionBodySchema", () => {
  it("accepts a complete revision payload", () => {
    const result = coiRevisionBodySchema.safeParse(validBody);
    expect(result.success).toBe(true);
  });

  it("rejects empty correction summary", () => {
    const result = coiRevisionBodySchema.safeParse({
      ...validBody,
      correctionSummary: "   ",
    });
    expect(result.success).toBe(false);
  });

  it("rejects empty correction categories", () => {
    const result = coiRevisionBodySchema.safeParse({
      ...validBody,
      correctionCategories: [],
    });
    expect(result.success).toBe(false);
  });
});

describe("BUILD-652 guard: persisted field keys", () => {
  it("schema keys cover all persisted API fields", () => {
    const schemaKeys = Object.keys(coiRevisionBodySchema.shape).filter(
      (k) => k !== "policyMatchOverrideAcknowledged"
    );
    for (const key of COI_REVISION_PERSISTED_FIELD_KEYS) {
      expect(schemaKeys).toContain(key);
    }
  });
});

describe("applyPolicyMatchOverride", () => {
  it("sets wasAiError when policy match override acknowledged", () => {
    const out = applyPolicyMatchOverride({
      ...validBody,
      wasAiError: false,
      policyMatchOverrideAcknowledged: true,
    });
    expect(out.wasAiError).toBe(true);
  });
});

describe("handlePostCoiRevision", () => {
  it("persists all fields and emits event", async () => {
    const emit = vi.fn();
    const db: CoiRevisionDbClient = {
      query: vi.fn().mockResolvedValue({
        rows: [
          {
            id: "uuid-1",
            company_id: 100,
            deal_id: 200,
            service_ticket_id: 300,
            coi_edit_log_id: 400,
            certificate_ref: "email-abc",
            request_channel: "phone",
            customer_contacted_us: true,
            customer_call_count: 2,
            call_count_source: "confirmed",
            prior_copy_received: "no",
            prior_copy_not_received_reason: "Wrong email on file",
            was_ai_error: false,
            was_intake_error: true,
            was_policy_data_error: false,
            correction_categories: ["cert_holder"],
            correction_summary: "Update certificate holder address",
            created_by_agent_id: 1,
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
          },
        ],
      }),
    };

    const result = await handlePostCoiRevision(
      { db, events: { emit } },
      validBody
    );

    expect(result.status).toBe(201);
    expect(emit).toHaveBeenCalledWith(
      "service.coi.revision_recorded",
      expect.objectContaining({
        companyId: 100,
        wasIntakeError: true,
        correctionCategories: ["cert_holder"],
      })
    );

    const insertCall = (db.query as ReturnType<typeof vi.fn>).mock.calls[0];
    expect(insertCall[1]).toEqual(
      expect.arrayContaining([
        100,
        200,
        300,
        400,
        "email-abc",
        "phone",
        true,
        2,
        "confirmed",
        "no",
        "Wrong email on file",
        false,
        true,
        false,
        ["cert_holder"],
        "Update certificate holder address",
        1,
      ])
    );
  });
});
