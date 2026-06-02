# COI revision tracking — merge into Tatch-AI/bigbrother

This directory contains a complete COI revision reason tracking feature ready to merge into the production **bigbrother** repo.

## Files to copy

| Path here | Target in bigbrother |
|-----------|----------------------|
| `migrations/20260602000000_create_coi_revision.sql` | Your migrations folder |
| `src/lib/coi-revision/**` | `src/lib/coi-revision/**` |
| `src/app/api/coi-revisions/**` | `src/app/api/coi-revisions/**` |
| `src/components/coi/**` | `src/components/coi/**` |
| `src/components/company/GenerateCoiModalRevisionSection.tsx` | Import from `generate-coi-modal.tsx` |

## Wiring (required)

### 1. Database

Run the migration against the insurance schema.

### 2. `server-deps.ts`

Replace stubs with your pg pool:

```ts
import { getPool } from '@/lib/db'; // your module

export async function getCoiRevisionDb() {
  return {
    query: (sql, params) => getPool().query(sql, params),
  };
}
```

Wire `emit` to your `service_logs` / eventbus writer for `service.coi.revision_recorded`.

### 3. Service workbench

In the `CERTIFICATE_HOLDER_CHANGE` handler ([PR #1052](https://github.com/Tatch-AI/bigbrother/pull/1052)):

```tsx
import { CoiRevisionWorkbenchPanel } from '@/components/coi/CoiRevisionWorkbenchPanel';
```

Render the panel on COI ticket detail before resolve.

### 4. `generate-coi-modal.tsx`

```tsx
import { GenerateCoiModalRevisionSection } from '@/components/company/GenerateCoiModalRevisionSection';

<GenerateCoiModalRevisionSection
  companyId={companyId}
  isRevision={Boolean(existingCoi)}
  createdByAgentId={agentId}
  policyMatchOverrideAcknowledged={policyMatchAcknowledged}
/>
```

### 5. Portal stub (PRD-341)

On customer holder submit:

```ts
import { createPortalHolderChangeRevisionStub } from '@/lib/coi-revision/portal-stub';
await createPortalHolderChangeRevisionStub(db, { companyId, serviceTicketId, ... });
```

## API

- `POST /api/coi-revisions` — create revision record
- `GET /api/coi-revisions?companyId=&ticketId=` — list
- `GET /api/coi-revisions/suggestions?companyId=` — hybrid call count + delivery
- `GET /api/coi-revisions/report/weekly?weeksBack=8` — internal breakdown

## Tests

```bash
npm install
npm test
```

## Taxonomy

Locked enums in `src/lib/coi-revision/taxonomy.ts` — align with ops if categories need adjustment before production migration.
