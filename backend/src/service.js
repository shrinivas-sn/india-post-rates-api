'use strict';

const fs = require('node:fs');
const path = require('node:path');

const DEFAULT_DATA_DIR = path.resolve(__dirname, '..', '..', 'data');
const MAX_PARAM_LENGTH = 100;
const UNREAD_NOTE =
  'S.O. 3891(E) of 15 July 2026 amended the regulations after this table was notified. Its official text was not read, so its effect on this rate was not checked.';
// Tables notified before 15 July 2026 that nothing later has replaced.
const predatesUnread = (service) => service.notification === 'so-4375e-2025';
const NCR_STATES = new Set(['DELHI', 'HARYANA', 'UTTAR PRADESH', 'RAJASTHAN']);

class ApiError extends Error {
  constructor(status, code, message, extra = {}) {
    super(message);
    this.status = status;
    this.code = code;
    this.extra = extra;
  }
}

// One query value as trimmed text, or null when absent or blank.
function scalar(value, name) {
  if (value === undefined || value === null) return null;
  if (typeof value !== 'string') {
    throw new ApiError(400, 'INVALID_PARAM', `Parameter "${name}" must be given only once.`);
  }
  if (value.length > MAX_PARAM_LENGTH) {
    throw new ApiError(400, 'INVALID_PARAM', `Parameter "${name}" is too long.`);
  }
  return value.trim() || null;
}

const slug = (text, separator) =>
  text.toLowerCase().replace(/[^a-z0-9]+/g, separator).replace(new RegExp(`^${separator}|${separator}$`, 'g'), '');

function createRatesService(options = {}) {
  const dataDir = options.dataDir ?? DEFAULT_DATA_DIR;
  const read = (name) => JSON.parse(fs.readFileSync(path.join(dataDir, name), 'utf8'));
  const meta = read('meta.json');
  let cache;
  // `/` and `/health` need only meta.json, so the tables load on first use.
  const data = () =>
    (cache ??= {
      services: read('services.json'),
      rates: read('rates.json'),
      notifications: read('notifications.json'),
      pinStates: read('pin-states.json'),
    });

  function findService(raw) {
    const text = scalar(raw, 'service');
    if (!text) return null;
    const { services } = data();
    const service = services.find((s) => s.id === slug(text, '-'));
    if (!service) {
      throw new ApiError(404, 'UNKNOWN_SERVICE', 'No such service. Use one of the ids in "valid_services".', {
        valid_services: services.map((s) => s.id),
      });
    }
    return service;
  }

  function oneOf(raw, name, allowed) {
    const text = scalar(raw, name);
    if (!text) return null;
    const value = text.toLowerCase();
    if (!allowed.includes(value)) {
      throw new ApiError(404, 'UNKNOWN_VALUE', `Unknown ${name}. Valid values: ${allowed.join(', ')}.`, { valid_values: allowed });
    }
    return value;
  }

  const notificationFor = (service) => {
    const n = data().notifications.find((x) => x.id === service.notification);
    return { number: n.number, date: n.date, in_force: n.in_force, table: service.table, copy_type: n.copy_type };
  };

  function listServices(query = {}) {
    const category = oneOf(query.category, 'category', ['parcel', 'document']);
    const customer = oneOf(query.customer, 'customer', ['retail', 'contractual']);
    return data()
      .services.filter((s) => (!category || s.category === category) && (!customer || s.customer === customer))
      .map((s) => ({ ...s, notification: notificationFor(s) }));
  }

  function listRates(query = {}) {
    const service = findService(query.service);
    const ids = new Set((service ? [service] : listServices(query)).map((s) => s.id));
    return data().rates.filter((r) => ids.has(r.service_id));
  }

  const rateNotes = (rows) => {
    const affected = data().services.filter((s) => predatesUnread(s) && rows.some((r) => r.service_id === s.id));
    return affected.map((s) => `${s.id}: ${UNREAD_NOTE}`);
  };

  function lookupPin(raw, name) {
    const pin = raw.replace(/\s+/g, '');
    if (!/^[1-9][0-9]{5}$/.test(pin)) {
      throw new ApiError(400, 'INVALID_PARAM', `Parameter "${name}" must be a 6 digit PIN code.`);
    }
    const { pinStates } = data();
    if (!Object.hasOwn(pinStates, pin)) {
      const closest = Object.keys(pinStates)
        .filter((p) => p.startsWith(pin.slice(0, 3)))
        .sort((a, b) => Math.abs(a - pin) - Math.abs(b - pin))
        .slice(0, 5);
      throw new ApiError(404, 'UNKNOWN_PIN', `PIN code ${pin} has no recorded state in the directory used here.`, {
        closest_pins: closest,
      });
    }
    return { pin, state: pinStates[pin] };
  }

  function price(service, weight, distance) {
    const rows = data().rates.filter((r) => r.service_id === service.id);
    const slab = rows.find((r) => r.type === 'slab' && weight >= r.min_g && weight <= r.max_g);
    const label = service.distances.find((d) => d.id === distance).label;
    if (slab) {
      return { distance, distance_label: label, price_inr: slab.prices[distance], weight_slab: slab.slab_label };
    }
    const extra = rows.find((r) => r.type === 'additional_kg');
    const top = rows.filter((r) => r.type === 'slab').at(-1);
    const units = Math.ceil((weight - top.max_g) / 1000);
    return {
      distance,
      distance_label: label,
      price_inr: top.prices[distance] + units * extra.prices[distance],
      weight_slab: `Above ${top.max_g} grams`,
      breakdown: {
        price_up_to_5000_g_inr: top.prices[distance],
        additional_kg: units,
        per_additional_kg_inr: extra.prices[distance],
      },
    };
  }

  function distancesFromPins(service, from, to) {
    const has = (id) => service.distances.some((d) => d.id === id);
    const same = from.state === to.state;
    if (same && has('within_state')) {
      if (!has('local')) return { ids: ['within_state'], notes: ['Both PIN codes are in the same state.'] };
      return {
        ids: ['within_state', 'local'],
        notes: [
          'Both PIN codes are in the same state, so Within State applies unless the item counts as Local. No definition of Local was found in the Gazette, so both prices are given.',
        ],
      };
    }
    const ids = has('zone_metro') ? ['zone_metro', 'other_states'] : ['between_metro_cities', 'rest_of_country'];
    const notes = [
      'The PIN codes are in different states, so more than one price is possible and none is chosen. A Department of Posts clarification of 5 August 2026 is reported to list the zones and six metro cities; only a second-hand copy was found, so it is not used to choose a price.',
    ];
    if (has('local')) {
      if (NCR_STATES.has(from.state) && NCR_STATES.has(to.state)) {
        ids.push('local');
        notes.push(
          'Local is also possible: a department clarification of 5 August 2026, read second-hand, is reported to treat the municipal areas of the National Capital Region (Delhi, Faridabad, Ghaziabad, Gurgaon and Gautam Buddh Nagar) as Local. The PIN code state does not show whether both addresses are in those areas.',
        );
      } else {
        notes.push('Local might also apply if both addresses are in one metro area that crosses a state border.');
      }
    }
    return { ids, notes };
  }

  // Army Postal Service PIN codes start with 9; the state in the directory is only where the office sits.
  function withArmyPost(service, from, to, result) {
    if (!from.pin.startsWith('9') && !to.pin.startsWith('9')) return result;
    const far = service.distances.some((d) => d.id === 'other_states') ? 'other_states' : 'rest_of_country';
    return {
      ids: result.ids.includes(far) ? result.ids : [...result.ids, far],
      notes: [
        ...result.notes,
        'One PIN code belongs to the Army Postal Service, so the distance class is not settled. The same second-hand copy of the clarification says items addressed to APS offices may be classed as Other States.',
      ],
    };
  }

  function calculate(query = {}) {
    const service = findService(query.service);
    const weightText = scalar(query.weight_g, 'weight_g');
    const distanceText = scalar(query.distance, 'distance');
    const fromText = scalar(query.from_pin, 'from_pin');
    const toText = scalar(query.to_pin, 'to_pin');

    if (!service) {
      throw new ApiError(400, 'MISSING_PARAM', 'Parameter "service" is required. See /v1/services.');
    }
    if (!weightText) throw new ApiError(400, 'MISSING_PARAM', 'Parameter "weight_g" (weight in grams) is required.');
    if (!/^[0-9]+$/.test(weightText) || Number(weightText) < 1) {
      throw new ApiError(400, 'INVALID_PARAM', 'Parameter "weight_g" must be a whole number of grams, 1 or more.');
    }
    const weight = Number(weightText);
    if (weight > service.max_weight_g) {
      throw new ApiError(400, 'WEIGHT_OUT_OF_RANGE', `${service.name} takes at most ${service.max_weight_g} grams.`, {
        max_weight_g: service.max_weight_g,
      });
    }

    const usesPins = Boolean(fromText || toText);
    if (distanceText && usesPins) {
      throw new ApiError(400, 'INVALID_PARAM', 'Give either "distance" or "from_pin" and "to_pin", not both.');
    }
    const validDistances = service.distances.map((d) => d.id);
    if (!distanceText && !usesPins) {
      throw new ApiError(400, 'MISSING_PARAM', 'Give "distance", or both "from_pin" and "to_pin".', {
        valid_distances: validDistances,
      });
    }

    const notes = [];
    let ids;
    let pins = {};
    if (distanceText) {
      const id = slug(distanceText, '_');
      if (!validDistances.includes(id)) {
        throw new ApiError(404, 'UNKNOWN_DISTANCE', `No such distance for ${service.id}. Use one of "valid_distances".`, {
          valid_distances: validDistances,
        });
      }
      ids = [id];
    } else {
      if (!fromText || !toText) {
        throw new ApiError(400, 'MISSING_PARAM', 'Give both "from_pin" and "to_pin".');
      }
      const has = (id) => validDistances.includes(id);
      if (!has('within_state')) {
        throw new ApiError(
          400,
          'DISTANCE_REQUIRED',
          `${service.name} is priced by distance classes that cannot be worked out from PIN codes. Give "distance" instead.`,
          { valid_distances: validDistances },
        );
      }
      const from = lookupPin(fromText, 'from_pin');
      const to = lookupPin(toText, 'to_pin');
      const result = withArmyPost(service, from, to, distancesFromPins(service, from, to));
      ids = result.ids;
      notes.push(...result.notes);
      pins = { from, to };
    }

    const results = ids.map((id) => price(service, weight, id));
    if (results[0].breakdown) {
      notes.push(
        'The table gives a charge for "every additional 1 kilogram" and says nothing about part of a kilogram. A part is counted here as a full kilogram.',
      );
    }
    if (service.category === 'parcel') {
      notes.push(
        'The regulations charge the higher of gross and volumetric weight. No volumetric formula is given there, so pass the chargeable weight.',
      );
    }
    if (service.customer === 'contractual') notes.push('Contractual rates apply only to customers with an agreement with India Post.');
    if (predatesUnread(service)) notes.push(UNREAD_NOTE);
    notes.push('Goods and Services Tax is extra.');

    const decided = results.length === 1;
    return {
      service: { id: service.id, name: service.name },
      weight_g: weight,
      ...pins,
      decided,
      ...(decided ? { price_inr: results[0].price_inr } : {}),
      results,
      currency: 'INR',
      gst: 'extra',
      notification: notificationFor(service),
      notes,
    };
  }

  return { meta, listServices, listRates, rateNotes, calculate, listNotifications: () => data().notifications };
}

module.exports = { ApiError, createRatesService };
