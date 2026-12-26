# Progress

Newest at the bottom. One entry per finished step: what is done, the command and its real output, the exact next step.

## 1. Data (26/12/2026 21:40)
Done: `ingest/build-data.mjs` writes `data/`. Values read from page images; every row re-checked against the PDF text layer.
`node ingest/build-data.mjs` -> `{ services: 10, rate_rows: 47, prices: 197, notifications: 3, pin_codes: 19486 }`; `node --test test/data.test.js` -> pass 8, fail 0.
Next: API (`backend/src/service.js`, `app.js`).

## 2. API (26/12/2026)
Done: `backend/src/service.js`, `app.js`, `backend/test/api.test.js`; `/v1` header rule removed from `vercel.json` so errors are not cached.
`npm test` -> pass 18, fail 0.
Next: portal, guides, `about.json`, `api.json`.

## 3. Portal, guides, manifest (26/12/2026)
Done: pages, 3 guides, `about.json`, `api.json`, README, favicon, og-image. All guide, docs and manifest examples returned 200 on port 4101.
`node pipeline/manifest/manifest.js validate` -> valid; `verify` -> exit 0.
Next: remaining checks, then prove 3 records.

## 4. Checks (26/12/2026)
- real-data-gate -> exit 0; `verify` -> exit 0 (18 + 2 + 1 tests, SEO 0 errors); `ui-audit` -> exit 0; manifest validate -> valid.
- `run-checks --stage pre-pr` -> exit 3: only `row-urls-live`, `live-fields`, `routes-live` FAIL, all 404 because nothing is deployed yet. Re-run after deploy.
- Leftover-text grep: only the generated portfolio link to the ports API in `identity.json`. Secret grep: nothing.

## 5. Data proved (port 4101)
| API answer | Source line (`pdftotext -raw`) |
|---|---|
| speed-post-parcel-contractual, 2500 g, zone_metro -> 190 | S.O. 4241(E) Table IV: `2001 - 3000 grams 57 111 190 250` |
| india-post-parcel-retail, 3500 g, other_states -> 420 | S.O. 4241(E) Table III: `3001 - 4000 grams 145 268 344 420` |
| speed-post-48-document-retail, 400 g, above_2000_km -> 121 | S.O. 4053(E) Table IV C: `251 grams to 500 grams 91 98 107 112 121` |

Next: lead publishes (`swarm/PUBLISH.md`), then re-run pre-pr and production checks.

## 6. Four checker faults fixed (26/12/2026 21:46)
NCR Local, clarification wording, S.O. 3891(E) declared as not read, unknown parameters 400 and APS note.
`verify` -> exit 0 (23 + 2 + 1 tests, SEO 0 errors); real-data-gate 0; `ui-audit` 0; manifest valid.
Next: lead publishes.
