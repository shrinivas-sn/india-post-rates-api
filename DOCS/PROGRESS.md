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
