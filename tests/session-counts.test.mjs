// Counting a booking's sessions, and which one its row shows (client,
// 24-12-2026). Run: node --import ./tests/resolve-src.mjs --test tests/*.test.mjs
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { shownSession } from '../src/lib/bookings.ts';
import { countSessions, sumSessions } from '../src/lib/session-counts.ts';

const count = (...statuses) => countSessions(statuses.map((status) => ({ status })));
const counts = (pending, completed, cancelled) => ({
  pending,
  completed,
  cancelled,
  total: pending + completed + cancelled,
});

test('one session', () => {
  assert.deepEqual(count('ASSIGNED'), counts(1, 0, 0));
  assert.deepEqual(count('COMPLETED'), counts(0, 1, 0));
});

test('part done', () => {
  assert.deepEqual(count('COMPLETED', 'COMPLETED', 'ASSIGNED', 'CONFIRMED'), counts(2, 2, 0));
});

test('all done', () => {
  assert.deepEqual(count('COMPLETED', 'COMPLETED'), counts(0, 2, 0));
});

test('some cancelled, all cancelled', () => {
  assert.deepEqual(count('COMPLETED', 'CANCELLED_BY_TEACHER', 'ASSIGNED'), counts(1, 1, 1));
  assert.deepEqual(count('CANCELLED_BY_CUSTOMER', 'CANCELLED_BY_ADMIN'), counts(0, 0, 2));
});

test('a no-show on either side is cancelled', () => {
  assert.deepEqual(count('COMPLETED', 'NO_SHOW_CUSTOMER', 'NO_SHOW_TEACHER'), counts(0, 1, 2));
});

test('every other status is pending', () => {
  const left = ['PENDING_PAYMENT', 'CONFIRMED', 'ASSIGNED', 'REASSIGNMENT_NEEDED', 'EN_ROUTE', 'IN_PROGRESS', 'RESCHEDULE_REQUESTED'];
  assert.deepEqual(count(...left), counts(left.length, 0, 0));
});

test('the tiles add up sessions, not bookings', () => {
  const rows = [
    { sessionCounts: counts(4, 2, 0) },
    { sessionCounts: counts(1, 3, 2) },
    { sessionCounts: counts(1, 0, 0) },
    {},
  ];
  assert.deepEqual(sumSessions(rows), { total: 13, completed: 5 });
  assert.deepEqual(sumSessions([]), { total: 0, completed: 0 });
});

// 24-12-2026, 03:00 PM in India. In UTC it is still the morning.
const NOW = Date.UTC(2026, 11, 24, 9, 30);
const at = (id, day, fromMinute, status) => ({
  id,
  status,
  sessionDate: `2026-12-${day}T00:00:00.000Z`,
  fromMinute,
  toMinute: fromMinute + 60,
});
const shown = (t, sessions, until) => {
  t.mock.timers.enable({ apis: ['Date'], now: NOW });
  return shownSession(sessions, until)?.id;
};

test('a package shows its next session, whatever the order they came in', (t) => {
  const sessions = [
    at('later', 28, 420, 'ASSIGNED'),
    at('done', 22, 420, 'COMPLETED'),
    at('next', 26, 420, 'ASSIGNED'),
    at('cancelled', 25, 420, 'CANCELLED_BY_CUSTOMER'),
  ];
  assert.equal(shown(t, sessions), 'next');
});

test('a session today that has ended: the dashboard moves on, My Bookings waits', (t) => {
  const sessions = [at('ended', 24, 420, 'ASSIGNED'), at('tomorrow', 25, 420, 'ASSIGNED')];
  assert.equal(shown(t, sessions, 'end'), 'tomorrow');
  assert.equal(shownSession(sessions)?.id, 'ended');
});

test('with none left, the last one', (t) => {
  const sessions = [at('last', 23, 420, 'COMPLETED'), at('first', 21, 420, 'COMPLETED')];
  assert.equal(shown(t, sessions), 'last');
});
