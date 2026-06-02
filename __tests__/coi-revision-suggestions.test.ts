import { describe, expect, it, vi } from "vitest";
import { getCoiRevisionSuggestions } from "@/lib/coi-revision/suggestions";

describe("getCoiRevisionSuggestions", () => {
  it("returns call count and delivery hints", async () => {
    const db = {
      query: vi
        .fn()
        .mockResolvedValueOnce({ rows: [{ call_count: "5" }] })
        .mockResolvedValueOnce({
          rows: [
            {
              last_delivered_at: "2026-05-01T12:00:00Z",
              last_emailed_at: "2026-05-01T12:00:00Z",
            },
          ],
        }),
    };

    const s = await getCoiRevisionSuggestions(db, 100, 14);
    expect(s.suggestedCallCount).toBe(5);
    expect(s.suggestedPriorCopyReceived).toBe("yes");
    expect(s.lastCoiDeliveredAt).toBe("2026-05-01T12:00:00Z");
  });
});
