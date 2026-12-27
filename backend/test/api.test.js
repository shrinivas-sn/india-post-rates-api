'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { createApp } = require('../src/app');
const vercel = require('../../vercel.json');

let server;
let base;
test.before(async () => {
  const { app } = createApp({ rateLimit: false, quiet: true });
  server = app.listen(0);
  await new Promise((resolve) => server.once('listening', resolve));
  base = `http://127.0.0.1:${server.address().port}`;
});
test.after(() => server.close());

const get = async (path) => {
  const res = await fetch(base + path, { headers: { accept: 'application/json' } });
  return { status: res.status, headers: res.headers, body: await res.json() };
};
const calc = (query) => get(`/v1/calculate?${query}`);

test('root and health answer 200', async () => {
  for (const path of ['/', '/health']) {
    const { status, body } = await get(path);
    assert.equal(status, 200);
    assert.equal(body.success, true);
  }
});

test('list routes', async () => {
  assert.equal((await get('/v1/services')).body.meta.count, 10);
  assert.equal((await get('/v1/services?category=DOCUMENT')).body.meta.count, 5);
  assert.equal((await get('/v1/rates')).body.meta.count, 47);
  assert.equal((await get('/v1/rates?service=speed-post-parcel-retail')).body.meta.count, 8);
  assert.equal((await get('/v1/notifications')).body.meta.count, 3);
  assert.equal((await get('/v1/meta')).status, 200);
  assert.equal((await get('/v1/services?category=bogus')).status, 404);
});

test('price by distance', async () => {
  const { body } = await calc('service=speed-post-parcel-retail&weight_g=750&distance=other_states');
  assert.equal(body.data.price_inr, 143);
  assert.equal(body.data.decided, true);
  assert.equal(body.data.notification.number, 'S.O. 4241(E)');
  assert.equal(body.data.gst, 'extra');
});

test('slab edges', async () => {
  const price = async (w) => (await calc(`service=india-post-parcel-retail&weight_g=${w}&distance=local`)).body.data.price_inr;
  assert.equal(await price(1), 28);
  assert.equal(await price(500), 28);
  assert.equal(await price(501), 48);
  assert.equal(await price(5000), 174);
  assert.equal(await price(5001), 204);
  assert.equal(await price(6000), 204);
  assert.equal(await price(6001), 234);
  assert.equal(await price(35000), 1074);
});

test('same state gives Within State and Local, undecided', async () => {
  const { body } = await calc('service=speed-post-parcel-retail&weight_g=750&from_pin=560001&to_pin=570001');
  assert.equal(body.data.decided, false);
  assert.equal(body.data.price_inr, undefined);
  assert.deepEqual(body.data.results.map((r) => [r.distance, r.price_inr]), [['within_state', 101], ['local', 48]]);
});

test('different states give Zone / Metro and Other States, undecided', async () => {
  const { body } = await calc('service=speed-post-parcel-retail&weight_g=750&from_pin=560001&to_pin=110001');
  assert.equal(body.data.decided, false);
  assert.equal(body.data.from.state, 'KARNATAKA');
  assert.equal(body.data.to.state, 'DELHI');
  assert.deepEqual(body.data.results.map((r) => [r.distance, r.price_inr]), [['zone_metro', 137], ['other_states', 143]]);
  const bulk = await calc('service=speed-post-48-document-contractual&weight_g=20&from_pin=560001&to_pin=110001');
  assert.deepEqual(bulk.body.data.results.map((r) => r.price_inr), [56, 60]);
  const same = await calc('service=speed-post-48-document-contractual&weight_g=20&from_pin=560001&to_pin=570001');
  assert.equal(same.body.data.price_inr, 48);
});

test('odd capitals, spaces and labels are accepted', async () => {
  const { body } = await calc('service=%20Speed%20Post%20Parcel%20Retail%20&weight_g=%20750%20&distance=Zone%20%2F%20Metro');
  assert.equal(body.data.price_inr, 137);
  const pins = await calc('service=SPEED-POST-PARCEL-RETAIL&weight_g=750&from_pin=560%20001&to_pin=110001');
  assert.equal(pins.status, 200);
});

test('bad input', async () => {
  const ok = 'service=speed-post-parcel-retail&weight_g=750';
  const cases = [
    ['', 400],
    ['weight_g=750&distance=local', 400],
    ['service=speed-post-parcel-retail&distance=local', 400],
    [ok, 400],
    ['service=&weight_g=750&distance=local', 400],
    ['service=pigeon&weight_g=750&distance=local', 404],
    ['service=%E0%A4%A1%E0%A4%BE%E0%A4%95&weight_g=750&distance=local', 404],
    [`service=${'a'.repeat(500)}&weight_g=750&distance=local`, 400],
    ['service=speed-post-parcel-retail&weight_g=abc&distance=local', 400],
    ['service=speed-post-parcel-retail&weight_g=-5&distance=local', 400],
    ['service=speed-post-parcel-retail&weight_g=0&distance=local', 400],
    ['service=speed-post-parcel-retail&weight_g=1.5&distance=local', 400],
    ['service=speed-post-parcel-retail&weight_g=1e3&distance=local', 400],
    ['service=speed-post-parcel-retail&weight_g=35001&distance=local', 400],
    ['service=speed-post-parcel-retail&weight_g=%ZZ&distance=local', 400],
    ['service=speed-post-document-retail&weight_g=501&distance=local', 400],
    [`${ok}&weight_g=800&distance=local`, 400],
    [`${ok}&distance=mars`, 404],
    [`${ok}&distance=local&from_pin=560001&to_pin=110001`, 400],
    [`${ok}&from_pin=560001`, 400],
    [`${ok}&from_pin=56000&to_pin=110001`, 400],
    [`${ok}&from_pin=abcdef&to_pin=110001`, 400],
    [`${ok}&from_pin=999999&to_pin=110001`, 404],
    ['service=speed-post-document-retail&weight_g=20&from_pin=560001&to_pin=110001', 400],
    ['service=india-post-parcel-last-mile&weight_g=20&from_pin=560001&to_pin=110001', 400],
  ];
  for (const [query, status] of cases) {
    const res = await calc(query);
    assert.equal(res.status, status, query);
    assert.equal(res.body.success, false, query);
    assert.ok(res.body.error.message, query);
    assert.equal(res.headers.get('cache-control'), 'no-store', query);
  }
  assert.ok((await calc(`${ok}&from_pin=560199&to_pin=110001`)).body.error.closest_pins.length > 0);
});

test('caching, CORS and unknown routes', async () => {
  const good = await get('/v1/services');
  assert.equal(good.headers.get('cache-control'), 'public, max-age=0, s-maxage=86400, stale-while-revalidate=604800, stale-if-error=604800');
  assert.equal(good.headers.get('access-control-allow-origin'), '*');
  assert.equal((await get('/health')).headers.get('cache-control'), 'no-store');
  const missing = await get('/v1/nothing');
  assert.equal(missing.status, 404);
  assert.equal(missing.headers.get('cache-control'), 'no-store');
  // vercel.json must not override the cache header the function sets on /v1
  assert.ok(!vercel.headers.some((h) => h.source.startsWith('/v1')));
});

test('rate limit is 100 requests', async () => {
  const { app } = createApp({ quiet: true });
  const limited = app.listen(0);
  await new Promise((resolve) => limited.once('listening', resolve));
  let last;
  for (let i = 0; i < 101; i += 1) last = await fetch(`http://127.0.0.1:${limited.address().port}/v1/meta`);
  assert.equal(last.status, 429);
  limited.close();
});

test('across states inside the NCR states, Local is a third possible price', async () => {
  for (const to of ['121001', '201301']) {
    const { body } = await calc(`service=speed-post-parcel-retail&weight_g=750&from_pin=110001&to_pin=${to}`);
    assert.equal(body.data.decided, false);
    assert.deepEqual(body.data.results.map((r) => [r.distance, r.price_inr]), [['zone_metro', 137], ['other_states', 143], ['local', 48]]);
    assert.ok(body.data.notes.some((n) => n.includes('National Capital Region')));
  }
  const far = await calc('service=speed-post-parcel-retail&weight_g=750&from_pin=560001&to_pin=110001');
  assert.deepEqual(far.body.data.results.map((r) => r.distance), ['zone_metro', 'other_states']);
  assert.ok(far.body.data.notes.some((n) => n.includes('crosses a state border')));
});

test('the unread notification S.O. 3891(E) is declared', async () => {
  const notifications = (await get('/v1/notifications')).body.meta.unread_notifications;
  assert.equal(notifications[0].number, 'S.O. 3891(E)');
  assert.match(notifications[0].cited_words, /last amended vide notification number S\.O\.3891 \(E\)/);
  assert.equal((await get('/v1/meta')).body.data.unread_notifications[0].number, 'S.O. 3891(E)');
  const affected = await calc('service=speed-post-document-retail&weight_g=20&distance=local');
  assert.ok(affected.body.data.notes.some((n) => n.includes('S.O. 3891(E)')));
  const rates = await get('/v1/rates?service=speed-post-document-retail');
  assert.ok(rates.body.meta.notes.some((n) => n.includes('S.O. 3891(E)')));
  const later = await calc('service=speed-post-parcel-retail&weight_g=20&distance=local');
  assert.ok(!later.body.data.notes.some((n) => n.includes('3891')));
  assert.ok(require('../../api.json').not_provided.some((n) => n.includes('S.O. 3891(E)')));
});

test('unknown query parameters are refused on every /v1 route', async () => {
  const cases = [
    ['/v1/rates?categroy=parcel', ['service', 'category', 'customer']],
    ['/v1/services?type=parcel', ['category', 'customer']],
    ['/v1/calculate?service=speed-post-parcel-retail&weight=750&distance=local', ['service', 'weight_g', 'distance', 'from_pin', 'to_pin']],
    ['/v1/notifications?x=1', []],
    ['/v1/meta?x=1', []],
  ];
  for (const [path, valid] of cases) {
    const res = await get(path);
    assert.equal(res.status, 400, path);
    assert.equal(res.body.error.code, 'UNKNOWN_PARAM', path);
    assert.deepEqual(res.body.error.valid_params, valid, path);
    assert.equal(res.headers.get('cache-control'), 'no-store', path);
  }
});

test('Army Postal Service PIN codes leave the class unsettled', async () => {
  for (const query of ['from_pin=560001&to_pin=900099', 'from_pin=900056&to_pin=226001']) {
    const { body } = await calc(`service=speed-post-parcel-retail&weight_g=750&${query}`);
    assert.equal(body.data.decided, false, query);
    assert.ok(body.data.results.some((r) => r.distance === 'other_states'), query);
    assert.ok(body.data.notes.some((n) => n.includes('Army Postal Service')), query);
  }
  const bulk = await calc('service=speed-post-48-document-contractual&weight_g=20&from_pin=226001&to_pin=900056');
  assert.equal(bulk.body.data.decided, false);
});
