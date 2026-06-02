import type { CoiRevisionDbClient } from "./db";
import type { CoiRevisionApiDeps } from "./api-handlers";
import type { CoiRevisionEventEmitter } from "./telemetry";

/**
 * Replace stubs with bigbrother's pg pool and service_logs emitter when merging.
 */
let dbOverride: CoiRevisionDbClient | null = null;
let eventsOverride: CoiRevisionEventEmitter | null = null;

export function setCoiRevisionDbForTests(client: CoiRevisionDbClient) {
  dbOverride = client;
}

export function setCoiRevisionEventsForTests(emitter: CoiRevisionEventEmitter) {
  eventsOverride = emitter;
}

export async function getCoiRevisionDb(): Promise<CoiRevisionDbClient> {
  if (dbOverride) return dbOverride;
  throw new Error(
    "getCoiRevisionDb: wire to bigbrother pg pool — see INTEGRATION.md"
  );
}

export async function getCoiRevisionEventEmitter(): Promise<CoiRevisionEventEmitter> {
  if (eventsOverride) return eventsOverride;
  return {
    async emit(eventType, payload) {
      console.info("[coi-revision-event]", eventType, payload);
    },
  };
}

export async function getCoiRevisionApiDeps(): Promise<CoiRevisionApiDeps> {
  return {
    db: await getCoiRevisionDb(),
    events: await getCoiRevisionEventEmitter(),
  };
}
