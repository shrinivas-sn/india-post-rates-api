# Decisions

| Date | Decision | Reason |
|---|---|---|
| 26/12/2026 | Tariff values are typed into `ingest/build-data.mjs` and checked against the PDF text | `pdftotext -layout` scrambles the columns of these tables |
| 26/12/2026 | S.O. 4375(E) is recorded as a third-party copy (two copies agree) | No official copy was at hand |
| 26/12/2026 | PIN states copied from `indian-address-parser-api` (GODL); 100 PINs with state `NA` are dropped | An unknown state must not produce a price |
| 26/12/2026 | Portal look: paper, ink and pillar-box red, Georgia headings, tariff tables on the home page | Subject is post; differs from the reference's teal ledger with number cards |
| 26/12/2026 | Manifest category `Transportation` | Closest public-apis category for postal charges |
| 26/12/2026 | A part kilogram above 5 kg is charged as a full kilogram, and the answer says so | The table says only "every additional 1 kilogram" |
| 26/12/2026 | NCR states, different-state pairs: Local added as a third possible price | A second-hand copy of the 05/08/2026 clarification is reported to treat NCR municipal areas as Local |
| 26/12/2026 | Unknown query parameters answer 400 | A typo returned the whole table |
