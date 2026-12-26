'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const rates = require('../data/rates.json');
const services = require('../data/services.json');
const notifications = require('../data/notifications.json');
const pinStates = require('../data/pin-states.json');
const meta = require('../data/meta.json');

const row = (serviceId, grams) =>
  rates.find((r) => r.service_id === serviceId && r.type === 'slab' && grams >= r.min_g && grams <= r.max_g);
const values = (r) => Object.values(r.prices);

test('known values from the Gazette tables', () => {
  assert.deepEqual(values(row('speed-post-parcel-retail', 1000)), [48, 101, 137, 143]);
  assert.deepEqual(values(row('india-post-parcel-retail', 500)), [28, 65, 70, 72]);
  assert.deepEqual(values(row('india-post-parcel-retail', 5000)), [174, 324, 420, 515]);
  assert.deepEqual(values(row('speed-post-parcel-retail', 5000)), [174, 361, 539, 686]);
  assert.deepEqual(values(row('india-post-parcel-contractual', 1501)), [45, 80, 100, 115]);
});

// Second sources: the DoP circular copy and a second copy of S.O. 4375(E), and third-party
// reprints of the S.O. 4241(E) and 4053(E) figures.
test('five facts agree with a second source', () => {
  assert.deepEqual(values(row('speed-post-document-retail', 50)), [19, 47, 47, 47, 47, 47]);
  assert.deepEqual(values(row('speed-post-document-retail', 500)), [28, 70, 75, 82, 86, 93]);
  assert.deepEqual(values(row('india-post-parcel-retail', 1500)), [60, 117, 142, 171]);
  assert.deepEqual(values(row('india-post-parcel-retail', 2000)), [87, 160, 198, 239]);
  assert.deepEqual(values(row('speed-post-24-document-contractual', 51)), [48, 60, 94, 100]);
});

test('row counts per service', () => {
  const counts = {};
  for (const r of rates) counts[r.service_id] = (counts[r.service_id] ?? 0) + 1;
  assert.deepEqual(counts, {
    'india-post-parcel-retail': 8,
    'india-post-parcel-contractual': 8,
    'india-post-parcel-last-mile': 2,
    'speed-post-parcel-retail': 8,
    'speed-post-parcel-contractual': 8,
    'speed-post-document-retail': 3,
    'speed-post-24-document-retail': 3,
    'speed-post-48-document-retail': 3,
    'speed-post-24-document-contractual': 2,
    'speed-post-48-document-contractual': 2,
  });
  assert.equal(services.length, 10);
  assert.equal(notifications.length, 3);
});

test('no duplicate keys and no empty required field', () => {
  const keys = rates.map((r) => `${r.service_id}|${r.slab_label}`);
  assert.equal(new Set(keys).size, keys.length);
  assert.equal(new Set(services.map((s) => s.id)).size, services.length);
  for (const r of rates) {
    const service = services.find((s) => s.id === r.service_id);
    assert.ok(service, r.service_id);
    assert.deepEqual(Object.keys(r.prices), service.distances.map((d) => d.id));
    assert.ok(Object.values(r.prices).every((v) => Number.isInteger(v) && v > 0));
    assert.ok(r.slab_label && r.source.notification && r.source.table && r.source.page);
  }
});

test('slabs have no gaps', () => {
  for (const service of services) {
    const slabs = rates.filter((r) => r.service_id === service.id && r.type === 'slab');
    let next = 1;
    for (const s of slabs) {
      assert.equal(s.min_g, next, `${service.id} ${s.slab_label}`);
      next = s.max_g + 1;
    }
    const additional = rates.some((r) => r.service_id === service.id && r.type === 'additional_kg');
    assert.equal(service.max_weight_g, additional ? 35000 : next - 1);
  }
});

test('third-party copies are labelled', () => {
  const sep = notifications.find((n) => n.number === 'S.O. 4375(E)');
  assert.equal(sep.copy_type, 'third_party');
  assert.ok(sep.files.every((f) => /^[0-9a-f]{64}$/.test(f.sha256)));
});

test('PIN to state map', () => {
  assert.equal(pinStates['560001'], 'KARNATAKA');
  assert.equal(pinStates['110001'], 'DELHI');
  assert.ok(Object.keys(pinStates).length > 19000);
  assert.ok(Object.values(pinStates).every((s) => s && s !== 'NA'));
});

test('meta counts match the files', () => {
  assert.equal(meta.counts.rate_rows, rates.length);
  assert.equal(meta.counts.services, services.length);
  assert.equal(meta.counts.pin_codes, Object.keys(pinStates).length);
  for (const key of ['attribution', 'source_url', 'license', 'latest_fetched_at']) assert.ok(meta[key], key);
});
