// "Total spent" on My Bookings (26-12-2026).
// Run: node --import ./tests/resolve-src.mjs --test tests/*.test.mjs
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { totalSpent } from '../src/lib/total-spent.ts';

const row = (payment, status, price) => ({ payment, status, price });

test('counts what was paid, coming up or done', () => {
  assert.equal(totalSpent([row('Paid', 'upcoming', 944), row('Paid', 'completed', 500)]), 1444);
});

test('leaves out an unpaid booking', () => {
  assert.equal(totalSpent([row('Paid', 'upcoming', 944), row('Unpaid', 'upcoming', 600)]), 944);
});

test('leaves out a cancelled and a refunded one', () => {
  assert.equal(totalSpent([row('Paid', 'cancelled', 944), row('Refunded', 'completed', 600)]), 0);
});

test('is exact to the paisa', () => {
  assert.equal(totalSpent([row('Paid', 'upcoming', 0.1), row('Paid', 'upcoming', 0.2)]), 0.3);
  assert.equal(totalSpent([]), 0);
});
