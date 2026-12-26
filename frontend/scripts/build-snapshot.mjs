import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const OUT_DIR = join(ROOT, 'frontend', 'src', 'generated');
const read = (name) => JSON.parse(readFileSync(join(ROOT, 'data', name), 'utf8'));

const meta = read('meta.json');
const services = read('services.json');
const rates = read('rates.json');
const notifications = read('notifications.json');

const homeTables = ['speed-post-parcel-retail', 'india-post-parcel-retail'].map((id) => {
  const s = services.find((x) => x.id === id);
  return {
    id,
    name: s.name,
    table: s.table,
    notification: notifications.find((n) => n.id === s.notification).number,
    distances: s.distances,
    rows: rates.filter((r) => r.service_id === id).map(({ slab_label, prices }) => ({ slab_label, prices })),
  };
});

mkdirSync(OUT_DIR, { recursive: true });
writeFileSync(join(OUT_DIR, 'snapshot.json'), `${JSON.stringify({ meta, services, notifications, homeTables }, null, 2)}\n`, 'utf8');
console.log(`[snapshot] wrote ${services.length} services`);
