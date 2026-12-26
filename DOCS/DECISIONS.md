# Decisions

| Date | Decision | Reason |
|---|---|---|
| 26/12/2026 | Tariff values are typed into `ingest/build-data.mjs` and checked against the PDF text | `pdftotext -layout` scrambles the columns of these tables |
| 26/12/2026 | S.O. 4375(E) is recorded as a third-party copy (two copies agree) | No official copy was at hand |
| 26/12/2026 | PIN states copied from `indian-address-parser-api` (GODL); 100 PINs with state `NA` are dropped | An unknown state must not produce a price |
| 26/12/2026 | Look: one flat main colour (#c8102e, darker #9c0c24 on hover) for the header bar, active nav item, links, main button, table header text and rule, and focus ring. Text #1f2328, muted #57606a, lines #d8dce1, neutral fill #f4f5f7 behind code and results, white page, errors #b3261e. System sans everywhere, monospace only for code. One 64rem width and left edge. The layout is shared with the sister portals; only the main colour differs | The owner called the earlier paper theme AI slop: tinted page, serif and mono mix, eyebrow, big buttons, loose padding |
| 26/12/2026 | Manifest category `Transportation` | Closest public-apis category for postal charges |
| 26/12/2026 | A part kilogram above 5 kg is charged as a full kilogram, and the answer says so | The table says only "every additional 1 kilogram" |
| 26/12/2026 | NCR states, different-state pairs: Local added as a third possible price | A second-hand copy of the 05/08/2026 clarification is reported to treat NCR municipal areas as Local |
| 26/12/2026 | Unknown query parameters answer 400 | A typo returned the whole table |
