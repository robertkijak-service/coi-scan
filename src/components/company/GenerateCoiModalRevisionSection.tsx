"use client";

import { useState } from "react";
import {
  CoiRevisionContextForm,
  persistCoiRevisionContext,
} from "@/components/coi/CoiRevisionContextForm";
import type { CoiRevisionBody } from "@/lib/coi-revision/validation";

export interface GenerateCoiModalRevisionSectionProps {
  companyId: number;
  dealId?: number | null;
  coiEditLogId?: number | null;
  certificateRef?: string | null;
  createdByAgentId: number;
  /** True when regenerating an existing COI (not first issuance). */
  isRevision: boolean;
  policyMatchOverrideAcknowledged?: boolean;
  /** Call before Save & Send / Regenerate after revision context saved. */
  onRevisionRecorded?: () => void;
}

/**
 * Embed in generate-coi-modal.tsx before Save & Send when isRevision is true.
 */
export function GenerateCoiModalRevisionSection({
  companyId,
  dealId,
  coiEditLogId,
  certificateRef,
  createdByAgentId,
  isRevision,
  policyMatchOverrideAcknowledged,
  onRevisionRecorded,
}: GenerateCoiModalRevisionSectionProps) {
  const [recorded, setRecorded] = useState(false);

  if (!isRevision) return null;

  const handleSubmit = async (body: CoiRevisionBody) => {
    await persistCoiRevisionContext({
      ...body,
      companyId,
      dealId,
      coiEditLogId,
      certificateRef,
      createdByAgentId,
      policyMatchOverrideAcknowledged,
    });
    setRecorded(true);
    onRevisionRecorded?.();
  };

  return (
    <div
      className="generate-coi-revision-section"
      data-testid="generate-coi-revision-section"
    >
      {recorded && (
        <p className="mb-2 text-sm text-green-700">
          Revision context saved. You can regenerate or send the COI.
        </p>
      )}
      <CoiRevisionContextForm
        companyId={companyId}
        dealId={dealId}
        coiEditLogId={coiEditLogId}
        certificateRef={certificateRef}
        createdByAgentId={createdByAgentId}
        isRevision
        policyMatchOverrideAcknowledged={policyMatchOverrideAcknowledged}
        onSubmit={handleSubmit}
      />
    </div>
  );
}

/**
 * Example integration in generate-coi-modal.tsx:
 *
 * ```tsx
 * const isRevision = Boolean(existingCoiId);
 * const [policyMatchAcknowledged, setPolicyMatchAcknowledged] = useState(false);
 *
 * <GenerateCoiModalRevisionSection
 *   companyId={companyId}
 *   dealId={dealId}
 *   isRevision={isRevision}
 *   createdByAgentId={agentId}
 *   policyMatchOverrideAcknowledged={policyMatchAcknowledged}
 * />
 * ```
 */
