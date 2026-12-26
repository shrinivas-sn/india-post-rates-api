# India Post Rates API

Free, keyless REST API for India Post and Speed Post parcel and document rates, read from Gazette notifications.

Base URL: https://india-post-rates-api.vercel.app

```bash
curl "https://india-post-rates-api.vercel.app/v1/calculate?service=speed-post-parcel-retail&weight_g=750&distance=other_states"
curl "https://india-post-rates-api.vercel.app/v1/calculate?service=speed-post-parcel-retail&weight_g=750&from_pin=560001&to_pin=110001"
```

| Route | Returns |
|---|---|
| `/v1/services` | Service ids, distance classes, maximum weights |
| `/v1/rates` | Tariff rows |
| `/v1/calculate` | Price for a service and weight, by distance class or PIN codes |
| `/v1/notifications` | The Gazette notifications used |
| `/v1/meta` | Sources, attribution, counts |

Prices are in rupees, before GST. 100 requests per 15 minutes per IP address on each server instance.

## Limits

- A choice between Zone / Metro and Other States from PIN codes: A Department of Posts clarification of 5 August 2026 is reported to list the zones and six metro cities; only a second-hand copy was found, so it is not used to choose a price.
- A definition of Local: same-state PIN code requests return Within State and Local
- Pricing from PIN codes for services priced by kilometre bands
- A volumetric weight formula
- GST amounts
- Fees for registration, one-time password delivery, insurance, cash on delivery and other add-ons, and bulk discounts
- International, letter and other mail services
- Delivery time estimates, booking and tracking
- The effect of S.O. 3891(E) of 15/07/2026, which S.O. 4053(E) cites as the last amendment before it: its official text was not read
- Changes made by any notification other than S.O. 4241(E), S.O. 4053(E) and S.O. 4375(E)

The data was checked on 26/12/2026. S.O. 4375(E) (Speed Post documents) was read from third-party hosted copies.

## Run locally

```bash
npm ci
npm test
npm start
```

`npm run ingest` rebuilds `data/`. It needs poppler's `pdftotext` and the Gazette PDFs and PIN code files in `ingest/source/`, which are not committed.

## Licence and attribution

Code: MIT. Rates: The Gazette of India, Department of Posts notifications. PIN code states: All India Pincode Directory, data.gov.in (GODL-India). This project is not affiliated with India Post.

<!-- identity:start -->
## Built by

Built and maintained by [Shrinivas Nemagoudar](https://www.shrinivasn.com/) ([GitHub](https://github.com/shrinivas-sn)). Why this API exists, and how to report a bug, a data error or a feature request: [About page](https://india-post-rates-api.vercel.app/about).
More free India data APIs by Shrinivas Nemagoudar: [31 more on the About page](https://india-post-rates-api.vercel.app/about#more-apis).
<!-- identity:end -->
