import { getCoiRevisionSuggestions } from "@/lib/coi-revision/suggestions";
import { coiRevisionSuggestionsQuerySchema } from "@/lib/coi-revision/validation";
import type { CoiRevisionDbClient } from "@/lib/coi-revision/db";

export async function handleGetCoiRevisionSuggestions(
  db: CoiRevisionDbClient,
  query: Record<string, string | string[] | undefined>
) {
  const parsed = coiRevisionSuggestionsQuerySchema.safeParse({
    companyId: query.companyId,
    windowDays: query.windowDays,
  });

  if (!parsed.success) {
    return {
      status: 400 as const,
      body: { error: "Invalid query", details: parsed.error.flatten() },
    };
  }

  const suggestions = await getCoiRevisionSuggestions(
    db,
    parsed.data.companyId,
    parsed.data.windowDays
  );

  return { status: 200 as const, body: { suggestions } };
}
