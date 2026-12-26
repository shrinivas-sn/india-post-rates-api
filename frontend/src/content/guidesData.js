export const GUIDES = [
  {
    id: 'speed-post-parcel-charges-by-weight',
    title: 'How much does a Speed Post parcel cost by weight?',
    pageTitle: 'Speed Post Parcel Charges by Weight | India Post Rates API',
    summary: 'Retail Speed Post parcel charges by weight slab and distance class, from S.O. 4241(E), in force from 1 August 2026.',
    date: '2026-12-26',
    modified: '2026-12-26',
    sections: [
      {
        heading: 'A 750 gram parcel',
        body: 'A 750 g parcel falls in the 501 to 1000 gram slab. The retail charge is Rs 48 Local, Rs 101 Within State, Rs 137 Zone / Metro and Rs 143 to Other States. Goods and Services Tax is extra.',
      },
      {
        heading: 'Above 5 kilograms',
        body: 'The table gives the price up to 5 kg and then a charge for every additional 1 kilogram: Rs 35, 60, 95 and 120 for the four distance classes. It says nothing about part of a kilogram. This API counts a part as a full kilogram and says so in the answer. The maximum is 35 kg.',
      },
      {
        heading: 'Which weight to use',
        body: 'The Post Office Regulations, 2024 define weight as the higher of gross and volumetric weight. They give no volumetric formula, so send the chargeable weight yourself.',
      },
    ],
    sample: '/v1/calculate?service=speed-post-parcel-retail&weight_g=750&distance=within_state',
  },
  {
    id: 'india-post-charges-by-pin-code',
    title: 'How do I calculate India Post charges between two PIN codes?',
    pageTitle: 'India Post Charges by PIN Code | India Post Rates API',
    summary: 'What two PIN codes can and cannot tell you about the India Post distance class, and how the API reports it.',
    date: '2026-12-26',
    modified: '2026-12-26',
    sections: [
      {
        heading: 'Same state',
        body: 'When both PIN codes are in one state, Within State applies unless the item counts as Local. No definition of Local was found in the Gazette, so the answer lists both prices and sets decided to false.',
      },
      {
        heading: 'Different states',
        body: 'Across states the price is Zone / Metro or Other States, and both are returned. A Department of Posts clarification of 5 August 2026 is reported to list the zones and six metro cities; only a second-hand copy was found, so it is not used to choose a price. Between Delhi, Haryana, Uttar Pradesh and Rajasthan, Local is added as a third possibility.',
      },
      {
        heading: 'Documents',
        body: 'Retail Speed Post documents are priced by kilometre bands. PIN codes do not give the distance India Post uses, so pass distance yourself.',
      },
    ],
    sample: '/v1/calculate?service=speed-post-parcel-retail&weight_g=750&from_pin=560001&to_pin=110001',
  },
  {
    id: 'india-post-parcel-vs-speed-post-parcel',
    title: 'Is India Post Parcel cheaper than Speed Post Parcel?',
    pageTitle: 'India Post Parcel vs Speed Post | India Post Rates API',
    summary: 'India Post Parcel goes by surface and Speed Post Parcel by air. Compare their retail charges for the same weight.',
    date: '2026-12-26',
    modified: '2026-12-26',
    sections: [
      {
        heading: 'The difference in the regulations',
        body: 'Regulation 96 says an India Post parcel is ordinarily sent by surface only. Regulation 100 says a Speed Post parcel is sent by air, or by surface where that is faster.',
      },
      {
        heading: 'Retail charge for 5 kilograms',
        body: 'India Post Parcel: Rs 174 Local, Rs 324 Within State, Rs 420 Zone / Metro, Rs 515 Other States. Speed Post Parcel: Rs 174, Rs 361, Rs 539 and Rs 686. GST is extra.',
      },
    ],
    sample: '/v1/rates?service=india-post-parcel-retail',
  },
];
