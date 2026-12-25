// A session starts at one instant, set by the clock in India, whatever zone the
// reader's device is on (rule 4). The dashboard countdown runs on it.
// Run: node --import ./tests/resolve-src.mjs --test tests/*.test.mjs
import assert from 'node:assert/strict';
import { afterEach, test } from 'node:test';
import { byStart, instantOf, sessionWindow } from '../src/lib/clock.ts';

const HOST_ZONE = process.env.TZ;
const ZONES = ['Asia/Kolkata', 'UTC', 'America/Los_Angeles', 'Pacific/Auckland'];

afterEach(() => {
  if (HOST_ZONE === undefined) delete process.env.TZ;
  else process.env.TZ = HOST_ZONE;
});

const inEveryZone = (check) => {
  for (const zone of ZONES) {
    process.env.TZ = zone;
    // Proves the zone really changed, or the test would pass for nothing.
    assert.equal(Intl.DateTimeFormat().resolvedOptions().timeZone.replace('Calcutta', 'Kolkata'), zone);
    check(zone);
  }
};

const iso = (ms) => new Date(ms).toISOString();

test('a session starts at the Indian clock time', () => {
  inEveryZone((zone) => {
    assert.equal(iso(instantOf('2026-12-25', 8 * 60)), '2026-12-25T02:30:00.000Z', zone);
    // Midnight in India is still the day before in UTC.
    assert.equal(iso(instantOf('2027-01-01', 0)), '2026-12-31T18:30:00.000Z', zone);
  });
});

test('a day the clocks change abroad is an ordinary day', () => {
  inEveryZone((zone) => {
    // 2:30 AM does not exist in Los Angeles on 08-03-2026.
    assert.equal(iso(instantOf('2026-03-08', 150)), '2026-03-07T21:00:00.000Z', zone);
  });
});

test('the window reads the minute columns, and may end after midnight', () => {
  inEveryZone((zone) => {
    const { start, end } = sessionWindow({ date: '2026-12-25', fromMinute: 1410, toMinute: 1470 });
    assert.deepEqual([iso(start), iso(end)], ['2026-12-25T18:00:00.000Z', '2026-12-25T19:00:00.000Z'], zone);
  });
});

test('the window reads the printed time when there are no minutes', () => {
  inEveryZone((zone) => {
    const { start, end } = sessionWindow({ date: '2026-12-25', time: '06:30 PM', duration: '45 min' });
    assert.deepEqual([iso(start), iso(end)], ['2026-12-25T13:00:00.000Z', '2026-12-25T13:45:00.000Z'], zone);
  });
});

test('sessions sort by day, then by time', () => {
  inEveryZone((zone) => {
    const rows = [
      { date: '2026-12-26', fromMinute: 420, toMinute: 480 },
      { date: '2026-12-25', fromMinute: 1080, toMinute: 1140 },
      { date: '2026-12-25', fromMinute: 480, toMinute: 540 },
    ];
    assert.deepEqual([...rows].sort(byStart), [rows[2], rows[1], rows[0]], zone);
  });
});
