// Builds data/*.json from ingest/source/.
// The tariff values below were transcribed by eye from the rendered Gazette pages. The build
// then checks every row against the PDF text layer and stops if a row is not found there.
// Needs poppler's pdftotext on PATH.
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync, readdirSync, mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const sourceDir = path.join(root, 'ingest', 'source');
const dataDir = path.join(root, 'data');
const FETCHED_AT = '2026-12-26';
const LIST_URL = 'https://www.indiapost.gov.in/documents/gazzettenotifications';

const distances = {
  parcel: [['local', 'Local'], ['within_state', 'Within State'], ['zone_metro', 'Zone / Metro'], ['other_states', 'Other States']],
  lastMile: [['delivery_office', 'Booked at the delivery office'], ['parcel_hub', 'Booked at an identified parcel hub or processing centre']],
  km: [['local', 'Local'], ['upto_200_km', 'Up to 200 km'], ['201_500_km', '201 to 500 km'], ['501_1000_km', '501 to 1000 km'], ['1001_2000_km', '1001 to 2000 km'], ['above_2000_km', 'Above 2000 km']],
  km48: [['local_upto_200_km', 'Local, up to 200 km'], ['201_500_km', '201 to 500 km'], ['501_1000_km', '501 to 1000 km'], ['1001_2000_km', '1001 to 2000 km'], ['above_2000_km', 'Above 2000 km']],
  bulk24: [['local', 'Local'], ['within_state', 'Within State'], ['between_metro_cities', 'Between Metro Cities'], ['rest_of_country', 'Rest of Country']],
  bulk48: [['within_state', 'Within State'], ['between_metro_cities', 'Between Metro Cities'], ['rest_of_country', 'Rest of Country']],
};

const SLABS_7 = [[1, 500, 'Upto 500 grams'], [501, 1000, '501 to 1000 grams'], [1001, 1500, '1001 to 1500 grams'], [1501, 2000, '1501 to 2000 grams'], [2001, 3000, '2001 to 3000 grams'], [3001, 4000, '3001 to 4000 grams'], [4001, 5000, '4001 to 5000 grams']];
const DOC_SLABS = [[1, 50, 'Up to 50 grams'], [51, 250, '51 to 250 grams'], [251, 500, '251 to 500 grams']];
const BULK_SLABS = [[1, 50, 'Up to 50 grams'], [51, 500, '51 to 500 grams']];
const LAST_MILE_SLABS = [[1, 2000, 'Upto 2000 grams'], [2001, 5000, '2001 to 5000 grams']];

const S4241 = 'SO-4241E-2026-07-31.pdf';
const S4053 = 'SO-4053E-2026-07-23.pdf';
const S4375 = 'SO-4375E-2025-09-25-dop-letter-copy.pdf';
const S4375B = 'SO-4375E-2025-09-25-abcaus-copy.pdf';

const tables = [
  {
    id: 'india-post-parcel-retail', name: 'India Post Parcel, retail', category: 'parcel', customer: 'retail',
    notification: 'so-4241e-2026', table: 'III', page: 5, file: S4241, distances: distances.parcel, slabs: SLABS_7,
    rows: [[28, 65, 70, 72], [48, 91, 106, 114], [60, 117, 142, 171], [87, 160, 198, 239], [116, 219, 277, 337], [145, 268, 344, 420], [174, 324, 420, 515]],
    additional: [30, 50, 70, 90],
  },
  {
    id: 'india-post-parcel-contractual', name: 'India Post Parcel, contractual', category: 'parcel', customer: 'contractual',
    notification: 'so-4241e-2026', table: 'III', page: 5, file: S4241, distances: distances.parcel, slabs: SLABS_7,
    rows: [[27, 31, 34, 35], [31, 44, 51, 57], [36, 58, 70, 80], [45, 80, 100, 115], [57, 100, 125, 145], [69, 120, 150, 175], [81, 140, 175, 205]],
    additional: [15, 20, 25, 30],
  },
  {
    id: 'india-post-parcel-last-mile', name: 'India Post Parcel Last Mile', category: 'parcel', customer: 'contractual',
    notification: 'so-4241e-2026', table: 'III A', page: 5, file: S4241, distances: distances.lastMile, slabs: LAST_MILE_SLABS,
    rows: [[15, 20], [22, 35]],
  },
  {
    id: 'speed-post-parcel-retail', name: 'Speed Post Parcel, retail', category: 'parcel', customer: 'retail',
    notification: 'so-4241e-2026', table: 'IV', page: 5, file: S4241, distances: distances.parcel, slabs: SLABS_7,
    rows: [[28, 76, 82, 90], [48, 101, 137, 143], [60, 130, 182, 228], [87, 178, 254, 319], [116, 243, 355, 450], [145, 298, 441, 560], [174, 361, 539, 686]],
    additional: [35, 60, 95, 120],
  },
  {
    id: 'speed-post-parcel-contractual', name: 'Speed Post Parcel, contractual', category: 'parcel', customer: 'contractual',
    notification: 'so-4241e-2026', table: 'IV', page: 6, file: S4241, distances: distances.parcel, slabs: SLABS_7,
    rows: [[28, 36, 40, 47], [31, 49, 65, 71], [36, 64, 110, 150], [45, 89, 140, 190], [57, 111, 190, 250], [69, 133, 235, 305], [81, 156, 275, 350]],
    additional: [15, 25, 60, 65],
  },
  {
    id: 'speed-post-document-retail', name: 'Speed Post Document', category: 'document', customer: 'retail',
    notification: 'so-4375e-2025', table: 'IV A', page: 5, file: S4375B, distances: distances.km, slabs: DOC_SLABS,
    rows: [[19, 47, 47, 47, 47, 47], [24, 59, 63, 68, 72, 77], [28, 70, 75, 82, 86, 93]],
  },
  {
    id: 'speed-post-24-document-retail', name: '24 Speed Post Document, retail', category: 'document', customer: 'retail',
    notification: 'so-4053e-2026', table: 'IV B', page: 4, file: S4053, distances: distances.km, slabs: DOC_SLABS,
    rows: [[38, 94, 94, 94, 94, 94], [48, 118, 126, 136, 144, 154], [56, 140, 150, 164, 172, 186]],
  },
  {
    id: 'speed-post-48-document-retail', name: '48 Speed Post Document, retail', category: 'document', customer: 'retail',
    notification: 'so-4053e-2026', table: 'IV C', page: 5, file: S4053, distances: distances.km48, slabs: DOC_SLABS,
    rows: [[61, 61, 61, 61, 61], [77, 82, 88, 94, 100], [91, 98, 107, 112, 121]],
  },
  {
    id: 'speed-post-24-document-contractual', name: '24 Speed Post Document, contractual bulk', category: 'document', customer: 'contractual',
    notification: 'so-4053e-2026', table: 'IV E', page: 5, file: S4053, distances: distances.bulk24, slabs: BULK_SLABS,
    rows: [[38, 50, 68, 70], [48, 60, 94, 100]],
  },
  {
    id: 'speed-post-48-document-contractual', name: '48 Speed Post Document, contractual bulk', category: 'document', customer: 'contractual',
    notification: 'so-4053e-2026', table: 'IV F', page: 5, file: S4053, distances: distances.bulk48, slabs: BULK_SLABS,
    rows: [[48, 56, 60], [59, 70, 72]],
  },
];

const sha256 = (file) => createHash('sha256').update(readFileSync(path.join(sourceDir, file))).digest('hex');

const textCache = new Map();
function pdfLines(file) {
  if (!textCache.has(file)) {
    const text = execFileSync('pdftotext', ['-raw', path.join(sourceDir, file), '-'], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] });
    textCache.set(file, text.split(/\r?\n/).map((line) => ` ${line.trim().replace(/\s+/g, ' ')}`));
  }
  return textCache.get(file);
}

// Each row's figures must appear, in order, at the end of one line of the PDF text.
function checkAgainstPdf(table, prices) {
  const files = table.file === S4375B ? [S4375B, S4375] : [table.file];
  for (const file of files) {
    const lines = pdfLines(file);
    const found = lines.some((line) => line.endsWith(` ${prices.join(' ')}`));
    if (!found) throw new Error(`${table.id}: ${prices.join(' ')} not found in the text of ${file}`);
  }
}

const rates = [];
const services = [];
for (const table of tables) {
  const make = (type, minG, maxG, label, values) => {
    if (values.length !== table.distances.length) throw new Error(`${table.id} ${label}: wrong number of columns`);
    checkAgainstPdf(table, values);
    rates.push({
      service_id: table.id,
      type,
      slab_label: label,
      min_g: minG,
      max_g: maxG,
      prices: Object.fromEntries(table.distances.map(([id], i) => [id, values[i]])),
      source: { notification: table.notification, table: table.table, page: table.page },
    });
  };
  table.rows.forEach((values, i) => make('slab', table.slabs[i][0], table.slabs[i][1], table.slabs[i][2], values));
  if (table.additional) make('additional_kg', 5001, 35000, 'Every additional 1 kilogram', table.additional);
  services.push({
    id: table.id,
    name: table.name,
    category: table.category,
    customer: table.customer,
    max_weight_g: table.additional ? 35000 : table.slabs.at(-1)[1],
    distances: table.distances.map(([id, label]) => ({ id, label })),
    notification: table.notification,
    table: table.table,
    gst: 'extra',
  });
}

const official = (file) => ({ file, sha256: sha256(file), obtained_from: LIST_URL, copy: 'official' });
const notifications = [
  {
    id: 'so-4241e-2026', number: 'S.O. 4241(E)', date: '2026-07-31', in_force: '2026-08-01',
    title: 'Post Office (Sixth Amendment) Regulations, 2026', tables: ['III', 'III A', 'IV'],
    copy_type: 'official', source_url: LIST_URL, files: [official(S4241)],
  },
  {
    id: 'so-4053e-2026', number: 'S.O. 4053(E)', date: '2026-07-23', in_force: '2026-08-01',
    title: 'Post Office (Fifth Amendment) Regulations, 2026', tables: ['IV B', 'IV C', 'IV E', 'IV F'],
    copy_type: 'official', source_url: LIST_URL, files: [official(S4053)],
  },
  {
    id: 'so-4375e-2025', number: 'S.O. 4375(E)', date: '2025-09-25', in_force: '2025-10-01',
    title: 'Post Office (Fourth Amendment) Regulations, 2025', tables: ['IV A'],
    copy_type: 'third_party', source_url: LIST_URL,
    note: 'Read from two third-party hosted copies (abcaus.in and a scanned Department of Posts circular), which agree. Not downloaded from an official server.',
    files: [
      { file: S4375B, sha256: sha256(S4375B), obtained_from: 'abcaus.in', copy: 'third_party' },
      { file: S4375, sha256: sha256(S4375), obtained_from: 'third-party host of the Department of Posts circular dated 26.09.2025', copy: 'third_party' },
    ],
  },
];

// Cited by S.O. 4053(E) but not obtained from an official source.
const unread = [
  {
    number: 'S.O. 3891(E)',
    date: '2026-07-15',
    cited_by: 'S.O. 4053(E), closing note',
    cited_words: 'last amended vide notification number S.O.3891 (E), dated the 15th July 2026',
    effect_checked: false,
    secondary_report: 'TeamLease RegTech describes it as the Post Office (Fourth Amendment) Regulations, 2026, on cancellation and refund of postage and on international items, with no change to a rate table. The official text was not read.',
    secondary_url: 'https://teamleaseregtech.com/updates/article/57948/post-office-fourth-amendment-regulations-2026/',
  },
];

const pinStates = {};
const pinDir = path.join(sourceDir, 'pincodes');
const pinHash = createHash('sha256');
for (const file of readdirSync(pinDir).sort()) {
  const raw = readFileSync(path.join(pinDir, file));
  pinHash.update(raw);
  for (const [pin, entry] of Object.entries(JSON.parse(raw))) {
    if (entry.state && entry.state !== 'NA') pinStates[pin] = entry.state;
  }
}

const meta = {
  attribution: 'Rates: The Gazette of India (Department of Posts notifications). PIN code states: India Post All India Pincode Directory, data.gov.in, Government Open Data License - India (GODL).',
  source_name: 'The Gazette of India, Department of Posts notifications',
  source_url: LIST_URL,
  license: 'Gazette text: free to reproduce under section 52(1)(q)(i) of the Copyright Act, 1957. PIN code directory: GODL-India.',
  latest_fetched_at: FETCHED_AT,
  checked_on: FETCHED_AT,
  unread_notifications: unread,
  currency: 'INR',
  gst: 'Goods and Services Tax is charged extra, as applicable.',
  counts: {
    services: services.length,
    rate_rows: rates.length,
    prices: rates.reduce((n, r) => n + Object.keys(r.prices).length, 0),
    notifications: notifications.length,
    pin_codes: Object.keys(pinStates).length,
  },
  sources: [
    ...notifications.flatMap((n) => n.files.map((f) => ({ name: n.number, date: n.date, url: LIST_URL, file: f.file, copy: f.copy, sha256: f.sha256 }))),
    {
      name: 'All India Pincode Directory (via the indian-address-parser-api data files)',
      date: FETCHED_AT,
      url: 'https://data.gov.in/resource/all-india-pincode-directory-till-last-month',
      file: 'pincodes/*.json',
      copy: 'derived',
      sha256: pinHash.digest('hex'),
    },
  ],
};

mkdirSync(dataDir, { recursive: true });
const write = (name, value, indent = 1) => writeFileSync(path.join(dataDir, name), `${JSON.stringify(value, null, indent)}\n`);
write('rates.json', rates);
write('services.json', services);
write('notifications.json', notifications);
write('pin-states.json', pinStates, 0);
write('meta.json', meta);
console.log(meta.counts);
