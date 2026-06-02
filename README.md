# COI revision reason tracking

Structured capture of **why** a certificate of insurance is being revised: contact channel, call volume, prior copy delivery, AI/intake/policy attribution, and correction requested.

See [INTEGRATION.md](./INTEGRATION.md) for merging into Tatch-AI/bigbrother.

## Quick start (this package)

```bash
npm install
npm test
npm run typecheck
```

## APIs (after merge + DB wire-up)

- `POST /api/coi-revisions`
- `GET /api/coi-revisions/suggestions?companyId=`
- `GET /api/coi-revisions/report/weekly`

## Related Linear

- [PRD-341](https://linear.app/harpers/issue/PRD-341) — portal holder change
- [PRD-336](https://linear.app/harpers/issue/PRD-336) — AI verify / policy-match override
- [ENG-901](https://linear.app/harpers/issue/ENG-901) — `service.coi.revision_recorded` event
- [BUILD-652](https://linear.app/harpers/issue/BUILD-652) — reason field must reach API
