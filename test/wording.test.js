'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const read = (file) => fs.readFileSync(path.join(__dirname, '..', file), 'utf8');

test('the zone clarification is described, not denied', () => {
  const files = [
    'backend/src/service.js',
    'api.json',
    'README.md',
    'frontend/src/pages/HomePage.jsx',
    'frontend/src/content/guidesData.js',
    'frontend/src/content/apiReference.js', // feeds llms.txt and llms-full.txt
    'frontend/src/content/identity.json',
  ];
  for (const file of files) {
    const text = read(file).replace(/\s+/g, ' ');
    assert.ok(!/no official list/i.test(text), `${file} still says no official list`);
    assert.ok(text.includes('5 August 2026 is reported to list the zones and six metro cities'), file);
  }
});
