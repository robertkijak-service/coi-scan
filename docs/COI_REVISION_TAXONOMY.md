# COI revision taxonomy (locked for v1)

Aligned with COI ops workflow. Source of truth for Postgres enums: `src/lib/coi-revision/taxonomy.ts`.

## Request channel

| Value | When to use |
|-------|-------------|
| `phone` | Inbound/outbound call drove the revision |
| `email` | Email thread |
| `portal` | Customer portal self-service (holder change, etc.) |
| `internal` | Ops-initiated correction without customer contact |
| `unknown` | Cannot determine |

## Prior copy received

| Value | When to use |
|-------|-------------|
| `yes` | Customer or cert holder received the prior COI |
| `no` | They did not — capture reason |
| `unknown` | Not confirmed |
| `not_applicable` | First issuance / no prior COI |

## Call count source

| Value | When to use |
|-------|-------------|
| `suggested` | Pre-filled from `phone_call_silver` (14d inbound) |
| `confirmed` | Operator accepted suggestion |
| `manual` | Operator entered or overrode count |

## Correction categories (multi-select)

- `cert_holder` — Certificate holder block
- `additional_insured` — AI wording / schedule
- `limits` — Limit amounts
- `dates` — Effective / expiration
- `description_of_operations` — Desc of ops / project
- `coverage_line` — Missing or wrong line (GL, WC, auto, etc.)
- `waiver_subrogation` — Waiver / subrogation boxes
- `other` — Does not fit above

## Error attribution (checkboxes)

- **AI error** — COI verify, generation, or policy-match failure (auto-set when override acknowledged per PRD-336)
- **Intake error** — Wrong data at bind / intake
- **Policy data error** — Policy or endorsement data wrong on carrier side

## Required free text

`correction_summary` — One or two sentences describing the requested change.
