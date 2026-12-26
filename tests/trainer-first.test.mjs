// A trainer chosen before the service stays chosen on the way back to the
// packages page (26-12-2026).
// Run: node --import ./tests/resolve-src.mjs --test tests/*.test.mjs
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { backToBooking, bookingLink, readBookingLink } from '../src/app/booking/bookingLink.ts';
import { checkoutQuery, resolveDraft } from '../src/app/booking/resolveDraft.ts';
import { packagesHref } from '../src/lib/category-flow.ts';

const data = { services: [{ id: 's' }], packages: [{ id: 'p' }], addresses: [{ id: 'a' }], addressId: 'a' };
const read = (link) => readBookingLink(new URLSearchParams(link.split('?')[1] ?? ''));
const back = (raw) => packagesHref(raw.categoryId, undefined, resolveDraft(raw, data).packagesTrainerId);

test('the trainer chosen first is kept, with and without a service', () => {
  assert.equal(back(read('/booking?trainer=t')), '/packages?trainer=t');
  assert.equal(back(read('/booking?trainer=t&first=trainer&service=s&package=p&category=c')), '/packages?category=c&trainer=t');
});

test('one chosen after the service is not', () => {
  assert.equal(back(read('/booking?trainer=t&service=s&package=p&category=c')), '/packages?category=c');
});

test('it survives a reload and the trip to checkout', () => {
  const raw = {
    ...read('/booking?trainer=t&first=trainer&service=s&package=p&category=c&date=2026-12-30&from=540&to=600'),
  };
  assert.equal(read(bookingLink(raw)).trainerFirst, true);
  const query = checkoutQuery(raw, resolveDraft(raw, data));
  assert.equal(back(read(backToBooking(query))), '/packages?category=c&trainer=t');
});
