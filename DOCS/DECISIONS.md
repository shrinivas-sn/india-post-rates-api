# Decisions

| Date | Decision | Reason |
|---|---|---|
| 26/12/2026 | Tariff values are typed into `ingest/build-data.mjs` and checked against the PDF text | `pdftotext -layout` scrambles the columns of these tables |
| 26/12/2026 | S.O. 4375(E) is recorded as a third-party copy (two copies agree) | No official copy was at hand |
| 26/12/2026 | PIN states copied from `indian-address-parser-api` (GODL); 100 PINs with state `NA` are dropped | An unknown state must not produce a price |
