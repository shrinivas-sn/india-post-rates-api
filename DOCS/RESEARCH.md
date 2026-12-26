# India Post and Speed Post Rates API

Area: logistics and e-commerce. Researched 26/12/2026.
**Question answered:** what does India Post charge to send this weight from this PIN code to that PIN code, under which Gazette notification?

**Verdict: go, rank 16/21.** `validate` verdict: BUILD (`E:/validation-reports/validation-india-post-rates-api-2026-12-26.md`).

| # | Criterion | Result |
|---|---|---|
| 1 | Source and licence | pass: Gazette text, Copyright Act s.52(1)(q)(i) (`_shared/copyright-s52.md`) |
| 2 | Not well served | pass (differentiator: keyless and hosted; India Post's own rates API needs a business account, login and a whitelisted IP) |
| 3 | Cadence | pass: irregular Gazette amendments (25/09/2025, 23/07/2026, 31/07/2026); a weekly check of the Gazette list page is enough |
| 4 | Buildable v1 | pass: 5 rate tables read, 5 endpoints |
| 5 | Awesome-list fit | pass: static data, no key needed anywhere |

## Sources

Official list: https://www.indiapost.gov.in/documents/gazzettenotifications (HTTP 200, 26/12/2026). PDFs downloaded by script:

| Notification | In force | Covers | SHA-256 (start) |
|---|---|---|---|
| S.O. 4241(E), 31/07/2026, Post Office (Sixth Amendment) Regulations, 2026 | 01/08/2026 | India Post Parcel (retail, contractual), Parcel Last Mile, Speed Post Parcel (retail, contractual) | `898d51298591ec73` |
| S.O. 4053(E), 23/07/2026, Post Office (Fifth Amendment) Regulations, 2026 | 01/08/2026 | 24 Speed Post and 48 Speed Post documents (retail, contractual) | `c013c1afe0db37f5` |
| S.O. 4375(E), 25/09/2025 | 01/10/2025 | Speed Post documents | copy read from abcaus.in; fetch an official copy at build |

The rate tables were checked by eye on the rendered pages. `pdftotext` scrambles some columns, so a parser must be checked against the page image.

## Real records

- S.O. 4241(E), page 5, Table IV, Speed Post Parcel Retail, 501–1000 g: Local 48, Within State 101, Zone / Metro 137, Other States 143. The same figures are on https://www.indiapost.gov.in/mailproducts/domesticservices/speedpostparceldomestic.
- S.O. 4241(E), page 5, Table III, India Post Parcel Contractual, 1501–2000 g: 45, 80, 100, 115.
- S.O. 4053(E), page 5, Table IV E, 24 Speed Post contractual documents, 51–500 g: 48, 60, 94, 100.

GST is extra on every table.

## Competitor search (26/12/2026)

| Where | Query | Result |
|---|---|---|
| public-apis README | speed post, postage, india post | 0, 0, 0 |
| GitHub repositories | postage india calculator; india post rate api; indiapost rates; speed post calculator; india post mcp; indiapost api | 3, 3, 3, 8, 2, 12: calculators and trackers, no hosted rates API |
| npm | india post tariff, indiapost, speedpost | pincode, DIGIPIN and tracking packages only |
| Hugging Face | india post | post office lists only |
| RapidAPI, Postman | web search | no listing found; the marketplaces were not searched directly |
| Web | rate calculator API | calculators, plus India Post's own gated API |
| api.dharun.dev | full path list, 225 paths | no postage path |
| PyPI, Kaggle, Wikidata | not searched | not a likely home for rate tables |

| Rival | Free / keyless | Newest | Covers our v1 | Verified by |
|---|---|---|---|---|
| India Post customer API (`/v1/speed-post/tariffs`) | business account, 15-minute token, whitelisted IP | document updated 30/07/2026 | yes, for contract customers | described in Jaal-Yantra-Textiles/v2#2436; not called |
| commmerce.com calculator | free web page | cites S.O. 4241(E) | no API found; the user picks the zone | opened, HTTP 200 |
| trackindiapost.com calculator | free web page | 01/08/2026 rates | no API found; the user picks the zone | opened, HTTP 200 |
| Vitthal8/India-Post-Bulk-Postage-Calculator | free code, no licence | 25/11/2026 | an app to host yourself; it scrapes the India Post site | source read |

## Demand

Other developers working on India Post charges:

- https://github.com/imranmdl/fiveStar_POS/pull/54 (20/10/2026): the shop owner types in a rate card by hand.
- https://github.com/github-irshad/petals-commerce/pull/98 (19/12/2026): works out its own zones from PIN codes.
- https://github.com/sagar2923-siri/sagar-store/pull/36 (23/12/2026): the charge line stays empty until the India Post API connects.
- https://github.com/DurgaVentures/wellwith-os/pull/362 (24/12/2026): tariff lookup built, "CEPT whitelist pending".
- https://github.com/Jaal-Yantra-Textiles/v2/issues/2436 (19/10/2026): rates and booking through the gated API.

## Differentiator

Rates by PIN code pair and weight with no account, each answer naming its notification and date. Shops waiting for India Post's approval have no other free source to call.

## Scope for v1

1. `GET /v1/rates?from=&to=&weight=` : every service that can carry the item, before GST
2. `GET /v1/tariffs` and `/v1/tariffs/:service` : the full tables
3. `GET /v1/zones` : states by zone, and the metro cities
4. `GET /v1/notifications` : each Gazette notification with dates
5. `GET /v1/meta`

## Open points to settle in the build

1. **Zone / Metro.** The Gazette does not define it. The department's clarification of 05/08/2026 lists the states in each zone and six metros (Delhi, Mumbai, Kolkata, Chennai, Bengaluru, Hyderabad). It was read second-hand at https://www.dopkart.in/2026/08/india-post-parcel-speed-post-new-tariff-2026.html. Get an official copy before release.
2. **Local.** No definition found. Until there is one, a same-city answer must show both the Local and Within State rates and say why.
3. **Document rates use distance bands.** How India Post measures the distance is not published. v1 takes the band as an input for documents and does not guess it from PIN codes.
4. **PIN to state** comes from the GODL pincode directory already used in `indian-address-parser-api`.

## Gates

Dedupe: unavailable (free allowance used up); matched by hand against `IDEA-LOG.md`, no row on postage. Prescreen: not run, same reason.

## S.O. 3891(E): not read (26/12/2026)

S.O. 4053(E) says the Post Office Regulations, 2024 were "last amended vide notification number S.O.3891 (E), dated the 15th July 2026".

- indiapost.gov.in refused the request for the notifications page (HTTP 406, "blocked due to suspicious behavior"). It was not worked around. egazette.gov.in answered, but no copy was obtained.
- Secondary report only: https://teamleaseregtech.com/updates/article/57948/post-office-fourth-amendment-regulations-2026/ calls it the Post Office (Fourth Amendment) Regulations, 2026 (cancellation and refund of postage, international items, no rate table changed).
- Its effect on the served rates was **not checked** against the official text. It predates S.O. 4053(E) and S.O. 4241(E); of the served tables only Table IV A (S.O. 4375(E)) is older than it.
