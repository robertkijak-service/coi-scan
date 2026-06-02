"use client";

import { useCallback, useEffect, useState } from "react";
import {
  COI_CORRECTION_CATEGORIES,
  COI_CORRECTION_CATEGORY_LABELS,
  COI_PRIOR_COPY_LABELS,
  COI_PRIOR_COPY_RECEIVED,
  COI_REQUEST_CHANNELS,
  COI_REVISION_CHANNEL_LABELS,
  type CoiCallCountSource,
  type CoiCorrectionCategory,
  type CoiPriorCopyReceived,
  type CoiRequestChannel,
} from "@/lib/coi-revision/taxonomy";
import type { CoiRevisionBody } from "@/lib/coi-revision/validation";
import type { CoiRevisionSuggestions } from "@/lib/coi-revision/types";

export interface CoiRevisionContextFormProps {
  companyId: number;
  dealId?: number | null;
  serviceTicketId?: number | null;
  coiEditLogId?: number | null;
  certificateRef?: string | null;
  createdByAgentId: number;
  /** PRD-336: auto-check AI error when operator acknowledged policy-match failure */
  policyMatchOverrideAcknowledged?: boolean;
  isRevision?: boolean;
  onSubmit: (body: CoiRevisionBody) => Promise<void>;
  onCancel?: () => void;
}

export interface CoiRevisionFormState {
  requestChannel: CoiRequestChannel;
  customerContactedUs: boolean;
  customerCallCount: number | null;
  callCountSource: CoiCallCountSource | null;
  priorCopyReceived: CoiPriorCopyReceived;
  priorCopyNotReceivedReason: string;
  wasAiError: boolean;
  wasIntakeError: boolean;
  wasPolicyDataError: boolean;
  correctionCategories: CoiCorrectionCategory[];
  correctionSummary: string;
}

const defaultState = (): CoiRevisionFormState => ({
  requestChannel: "unknown",
  customerContactedUs: false,
  customerCallCount: null,
  callCountSource: null,
  priorCopyReceived: "unknown",
  priorCopyNotReceivedReason: "",
  wasAiError: false,
  wasIntakeError: false,
  wasPolicyDataError: false,
  correctionCategories: [],
  correctionSummary: "",
});

export function CoiRevisionContextForm({
  companyId,
  dealId,
  serviceTicketId,
  coiEditLogId,
  certificateRef,
  createdByAgentId,
  policyMatchOverrideAcknowledged,
  isRevision = true,
  onSubmit,
  onCancel,
}: CoiRevisionContextFormProps) {
  const [state, setState] = useState<CoiRevisionFormState>(defaultState);
  const [suggestions, setSuggestions] = useState<CoiRevisionSuggestions | null>(
    null
  );
  const [loadingSuggestions, setLoadingSuggestions] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (policyMatchOverrideAcknowledged) {
      setState((s) => ({ ...s, wasAiError: true }));
    }
  }, [policyMatchOverrideAcknowledged]);

  useEffect(() => {
    let cancelled = false;
    setLoadingSuggestions(true);
    fetch(
      `/api/coi-revisions/suggestions?companyId=${companyId}&windowDays=14`
    )
      .then((r) => r.json())
      .then((data) => {
        if (cancelled) return;
        const s = data.suggestions as CoiRevisionSuggestions | undefined;
        if (!s) return;
        setSuggestions(s);
        setState((prev) => ({
          ...prev,
          customerCallCount: s.suggestedCallCount,
          callCountSource: "suggested",
          priorCopyReceived:
            s.suggestedPriorCopyReceived ?? prev.priorCopyReceived,
        }));
      })
      .catch(() => {})
      .finally(() => {
        if (!cancelled) setLoadingSuggestions(false);
      });
    return () => {
      cancelled = true;
    };
  }, [companyId]);

  const toggleCategory = useCallback((cat: CoiCorrectionCategory) => {
    setState((s) => {
      const has = s.correctionCategories.includes(cat);
      return {
        ...s,
        correctionCategories: has
          ? s.correctionCategories.filter((c) => c !== cat)
          : [...s.correctionCategories, cat],
      };
    });
  }, []);

  const confirmCallCount = useCallback(() => {
    setState((s) => ({
      ...s,
      callCountSource: s.callCountSource === "suggested" ? "confirmed" : s.callCountSource ?? "manual",
    }));
  }, []);

  const buildBody = useCallback((): CoiRevisionBody => {
    return {
      companyId,
      dealId: dealId ?? null,
      serviceTicketId: serviceTicketId ?? null,
      coiEditLogId: coiEditLogId ?? null,
      certificateRef: certificateRef ?? null,
      requestChannel: state.requestChannel,
      customerContactedUs: state.customerContactedUs,
      customerCallCount: state.customerContactedUs
        ? state.customerCallCount
        : null,
      callCountSource: state.customerContactedUs
        ? state.callCountSource ?? "manual"
        : null,
      priorCopyReceived: state.priorCopyReceived,
      priorCopyNotReceivedReason:
        state.priorCopyReceived === "no"
          ? state.priorCopyNotReceivedReason || null
          : null,
      wasAiError: state.wasAiError,
      wasIntakeError: state.wasIntakeError,
      wasPolicyDataError: state.wasPolicyDataError,
      correctionCategories: state.correctionCategories,
      correctionSummary: state.correctionSummary.trim(),
      createdByAgentId,
      policyMatchOverrideAcknowledged,
    };
  }, [
    companyId,
    dealId,
    serviceTicketId,
    coiEditLogId,
    certificateRef,
    createdByAgentId,
    policyMatchOverrideAcknowledged,
    state,
  ]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (state.correctionCategories.length === 0) {
      setError("Select at least one correction category.");
      return;
    }
    if (!state.correctionSummary.trim()) {
      setError("Describe the correction being requested.");
      return;
    }
    setSubmitting(true);
    try {
      await onSubmit(buildBody());
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save");
    } finally {
      setSubmitting(false);
    }
  };

  if (!isRevision) return null;

  return (
    <form
      onSubmit={handleSubmit}
      className="coi-revision-context-form"
      data-testid="coi-revision-context-form"
    >
      <h3 className="text-lg font-semibold">Why is this COI being revised?</h3>

      <fieldset className="mt-4 space-y-2">
        <legend className="font-medium">How did this come in?</legend>
        <label className="block">
          Channel
          <select
            value={state.requestChannel}
            onChange={(e) =>
              setState((s) => ({
                ...s,
                requestChannel: e.target.value as CoiRequestChannel,
              }))
            }
            className="mt-1 w-full rounded border px-2 py-1"
          >
            {COI_REQUEST_CHANNELS.map((ch) => (
              <option key={ch} value={ch}>
                {COI_REVISION_CHANNEL_LABELS[ch]}
              </option>
            ))}
          </select>
        </label>
        <label className="flex items-center gap-2">
          <input
            type="checkbox"
            checked={state.customerContactedUs}
            onChange={(e) =>
              setState((s) => ({
                ...s,
                customerContactedUs: e.target.checked,
                customerCallCount: e.target.checked ? s.customerCallCount : null,
              }))
            }
          />
          Customer contacted us (call, email, or portal request)
        </label>
        {state.customerContactedUs && (
          <label className="block">
            Call count
            {loadingSuggestions && (
              <span className="ml-2 text-sm text-gray-500">Loading suggestion…</span>
            )}
            {suggestions && !loadingSuggestions && (
              <span className="ml-2 text-sm text-blue-600">
                Suggested: {suggestions.suggestedCallCount} inbound calls (
                {suggestions.callCountWindowDays}d)
              </span>
            )}
            <input
              type="number"
              min={0}
              value={state.customerCallCount ?? ""}
              onChange={(e) =>
                setState((s) => ({
                  ...s,
                  customerCallCount:
                    e.target.value === "" ? null : Number(e.target.value),
                  callCountSource: "manual",
                }))
              }
              onBlur={confirmCallCount}
              className="mt-1 w-full rounded border px-2 py-1"
            />
          </label>
        )}
      </fieldset>

      <fieldset className="mt-4 space-y-2">
        <legend className="font-medium">Prior COI</legend>
        <label className="block">
          Did they receive a copy?
          <select
            value={state.priorCopyReceived}
            onChange={(e) =>
              setState((s) => ({
                ...s,
                priorCopyReceived: e.target.value as CoiPriorCopyReceived,
              }))
            }
            className="mt-1 w-full rounded border px-2 py-1"
          >
            {COI_PRIOR_COPY_RECEIVED.map((v) => (
              <option key={v} value={v}>
                {COI_PRIOR_COPY_LABELS[v]}
              </option>
            ))}
          </select>
        </label>
        {state.priorCopyReceived === "no" && (
          <label className="block">
            Why not?
            <textarea
              value={state.priorCopyNotReceivedReason}
              onChange={(e) =>
                setState((s) => ({
                  ...s,
                  priorCopyNotReceivedReason: e.target.value,
                }))
              }
              rows={2}
              className="mt-1 w-full rounded border px-2 py-1"
              placeholder="Wrong email, never sent, spam folder, etc."
            />
          </label>
        )}
      </fieldset>

      <fieldset className="mt-4 space-y-2">
        <legend className="font-medium">Root cause</legend>
        <label className="flex items-center gap-2">
          <input
            type="checkbox"
            checked={state.wasAiError}
            onChange={(e) =>
              setState((s) => ({ ...s, wasAiError: e.target.checked }))
            }
          />
          AI error (verify / generation)
        </label>
        <label className="flex items-center gap-2">
          <input
            type="checkbox"
            checked={state.wasIntakeError}
            onChange={(e) =>
              setState((s) => ({ ...s, wasIntakeError: e.target.checked }))
            }
          />
          Intake error
        </label>
        <label className="flex items-center gap-2">
          <input
            type="checkbox"
            checked={state.wasPolicyDataError}
            onChange={(e) =>
              setState((s) => ({ ...s, wasPolicyDataError: e.target.checked }))
            }
          />
          Policy data error (limits, endorsements, etc.)
        </label>
      </fieldset>

      <fieldset className="mt-4 space-y-2">
        <legend className="font-medium">Correction requested</legend>
        <div className="flex flex-wrap gap-2">
          {COI_CORRECTION_CATEGORIES.map((cat) => (
            <label
              key={cat}
              className={`cursor-pointer rounded border px-2 py-1 text-sm ${
                state.correctionCategories.includes(cat)
                  ? "border-blue-600 bg-blue-50"
                  : ""
              }`}
            >
              <input
                type="checkbox"
                className="sr-only"
                checked={state.correctionCategories.includes(cat)}
                onChange={() => toggleCategory(cat)}
              />
              {COI_CORRECTION_CATEGORY_LABELS[cat]}
            </label>
          ))}
        </div>
        <label className="block">
          Summary (required)
          <textarea
            required
            value={state.correctionSummary}
            onChange={(e) =>
              setState((s) => ({ ...s, correctionSummary: e.target.value }))
            }
            rows={3}
            className="mt-1 w-full rounded border px-2 py-1"
            placeholder="What needs to change on the certificate?"
          />
        </label>
      </fieldset>

      {error && (
        <p className="mt-2 text-sm text-red-600" role="alert">
          {error}
        </p>
      )}

      <div className="mt-4 flex gap-2">
        <button
          type="submit"
          disabled={submitting}
          className="rounded bg-blue-600 px-4 py-2 text-white disabled:opacity-50"
        >
          {submitting ? "Saving…" : "Save revision context"}
        </button>
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="rounded border px-4 py-2"
          >
            Cancel
          </button>
        )}
      </div>
    </form>
  );
}

/** POST helper — persists full body (BUILD-652 guard). */
export async function persistCoiRevisionContext(
  body: CoiRevisionBody
): Promise<void> {
  const res = await fetch("/api/coi-revisions", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error ?? `HTTP ${res.status}`);
  }
}
