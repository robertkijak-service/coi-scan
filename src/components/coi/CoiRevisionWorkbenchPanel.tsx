"use client";

import {
  CoiRevisionContextForm,
  persistCoiRevisionContext,
} from "@/components/coi/CoiRevisionContextForm";
import type { CoiRevisionBody } from "@/lib/coi-revision/validation";

export interface CoiRevisionWorkbenchPanelProps {
  companyId: number;
  dealId?: number | null;
  serviceTicketId: number;
  ticketType: string;
  createdByAgentId: number;
  certificateRef?: string | null;
  onRecorded?: () => void;
}

const COI_TICKET_TYPES = new Set([
  "coi_request",
  "coi_template_build",
  "CERTIFICATE_HOLDER_CHANGE",
  "IQ_COI_SEND",
]);

export function CoiRevisionWorkbenchPanel({
  companyId,
  dealId,
  serviceTicketId,
  ticketType,
  createdByAgentId,
  certificateRef,
  onRecorded,
}: CoiRevisionWorkbenchPanelProps) {
  if (!COI_TICKET_TYPES.has(ticketType)) {
    return null;
  }

  const handleSubmit = async (body: CoiRevisionBody) => {
    await persistCoiRevisionContext({
      ...body,
      serviceTicketId,
      companyId,
      dealId,
      certificateRef,
      createdByAgentId,
    });
    onRecorded?.();
  };

  return (
    <section
      className="coi-revision-workbench-panel border-t pt-4 mt-4"
      data-testid="coi-revision-workbench-panel"
    >
      <CoiRevisionContextForm
        companyId={companyId}
        dealId={dealId}
        serviceTicketId={serviceTicketId}
        certificateRef={certificateRef}
        createdByAgentId={createdByAgentId}
        isRevision
        onSubmit={handleSubmit}
      />
    </section>
  );
}

/**
 * Merge into CERTIFICATE_HOLDER_CHANGE handler (bigbrother PR #1052):
 *
 * ```tsx
 * import { CoiRevisionWorkbenchPanel } from '@/components/coi/CoiRevisionWorkbenchPanel';
 *
 * // Inside ticket detail / resolve flow:
 * <CoiRevisionWorkbenchPanel
 *   companyId={ticket.companyId}
 *   serviceTicketId={ticket.id}
 *   ticketType={ticket.workbenchType ?? ticket.requestType}
 *   createdByAgentId={session.agentId}
 *   onRecorded={() => refetchTicket()}
 * />
 * ```
 */
