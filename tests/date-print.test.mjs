// Every date a person reads is dd-mm-yyyy, on the Indian calendar (rule 4).
// Run: node --import ./tests/resolve-src.mjs --test tests/*.test.mjs
import assert from 'node:assert/strict';
import { afterEach, test } from 'node:test';
import { dateParts, ddMmYyyy, ddMmYyyyOfInstant } from '../src/lib/clock.ts';

const HOST_ZONE = process.env.TZ;
const ZONES = ['Asia/Kolkata', 'UTC', 'America/Los_Angeles', 'Pacific/Auckland'];

afterEach(() => {
  if (HOST_ZONE === undefined) delete process.env.TZ;
  else process.env.TZ = HOST_ZONE;
});

/** The same answer whatever zone the browser or the server sits in. */
const inEveryZone = (check) => {
  for (const zone of ZONES) {
    process.env.TZ = zone;
    check(zone);
  }
};

test('a calendar day is printed as the day it names', () => {
  inEveryZone((zone) => {
    assert.equal(ddMmYyyy('2026-12-17'), '17-12-2026', zone);
    assert.equal(ddMmYyyy('2026-01-05'), '05-01-2026', zone);
  });
});

test('no day to print gives an empty text', () => {
  assert.equal(ddMmYyyy(''), '');
  assert.equal(ddMmYyyyOfInstant(''), '');
  assert.equal(ddMmYyyyOfInstant('not a date'), '');
});

test('an instant turns to the next day at midnight in India', () => {
  inEveryZone((zone) => {
    // 11:59:59 PM on 24-12-2026, then 12:00:00 AM on 25-12-2026.
    assert.equal(ddMmYyyyOfInstant('2026-12-24T18:29:59.999Z'), '24-12-2026', zone);
    assert.equal(ddMmYyyyOfInstant('2026-12-24T18:30:00.000Z'), '25-12-2026', zone);
    // 05:29 AM in India: UTC is still on the day before.
    assert.equal(ddMmYyyyOfInstant('2026-12-24T23:59:00.000Z'), '25-12-2026', zone);
  });
});

test('the year turns in India, not in UTC', () => {
  assert.equal(ddMmYyyyOfInstant('2026-12-31T18:30:00.000Z'), '01-01-2027');
});

test('the booking pages keep the weekday in front of the date', () => {
  inEveryZone((zone) => {
    const { weekday, day, monthName, long } = dateParts('2026-11-21');
    assert.deepEqual([weekday, day, monthName, long], ['SAT', '21', 'NOV', 'SAT, 21-11-2026'], zone);
  });
});
