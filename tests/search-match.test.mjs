import assert from 'node:assert/strict';
import { test } from 'node:test';
import { toPlaces } from '../src/lib/places.ts';
import { labelServices, matchPlace, matchService } from '../src/lib/search-match.ts';
import { readSearchLink } from '../src/app/find-a-trainer/search-link.ts';

const places = toPlaces(
  [
    { id: 'pune', name: 'Pune', state: 'Maharashtra' },
    { id: 'nashik', name: 'Nashik', state: 'Maharashtra' },
  ],
  [
    { id: 'kothrud', name: 'Kothrud', cityId: 'pune' },
    { id: 'viman', name: 'Viman Nagar', cityId: 'pune' },
    { id: 'camp-p', name: 'Camp', cityId: 'pune' },
    { id: 'camp-n', name: 'Camp', cityId: 'nashik' },
  ],
);
const place = (typed) => {
  const match = matchPlace(typed, places);
  return match.kind === 'found' ? match.row.id : match.kind;
};

test('a place is found whatever its letters, spaces and commas', () => {
  for (const typed of ['Kothrud', 'KOTHRUD', '  kothrud ', 'Kothrud, Pune', 'kothrud pune', 'koth']) {
    assert.equal(place(typed), 'kothrud', typed);
  }
  assert.equal(place('nagar'), 'viman');
});

test('a city wins over the areas inside it', () => {
  assert.equal(place('pune'), 'pune');
  assert.equal(place('pun'), 'pune');
});

test('two areas with one name are never guessed', () => {
  assert.equal(place('camp'), 'several');
  assert.equal(place('Camp, Nashik'), 'camp-n');
});

test('an unserved place, or only signs, is unknown', () => {
  for (const typed of ['Goa', 'othrud', '???', '<b>Pune']) assert.equal(place(typed), 'unknown', typed);
});

test('cities that share a name are told apart by state', () => {
  const rows = toPlaces(
    [
      { id: 'a', name: 'Aurangabad', state: 'Maharashtra' },
      { id: 'b', name: 'Aurangabad', state: 'Bihar' },
    ],
    [],
  );
  assert.equal(matchPlace('aurangabad', rows).kind, 'several');
  assert.equal(matchPlace('Aurangabad, Bihar', rows).row.id, 'b');
});

const categories = [
  { id: 'yoga', name: 'Yoga' },
  { id: 'power', name: 'Power Yoga' },
  { id: 'garbha', name: 'Garbha Sanskar' },
];
const services = labelServices([
  { id: 'y1', name: 'Yoga – Basic Trainer', category: categories[0] },
  { id: 'y2', name: 'Vinyasa Flow', category: categories[0] },
  { id: 'p1', name: 'Power Yoga', category: categories[1] },
  { id: 'g1', name: 'Garbha Sanskar – Basic Trainer', category: categories[2] },
  { id: 'g2', name: 'Garbha Sanskar – Elite Trainer', category: categories[2] },
]);
const service = (typed, rows = services, cats = categories) => {
  const match = matchService(typed, rows, cats);
  return match.kind === 'found' ? `${match.row.type}:${match.row.id}` : match.kind;
};

test('a service or a whole category is found', () => {
  assert.equal(service('vinyasa'), 'service:y2');
  assert.equal(service('yoga basic trainer'), 'service:y1');
  assert.equal(service('YOGA'), 'category:yoga');
  assert.equal(service('power yoga'), 'service:p1');
  assert.equal(service('garbha'), 'category:garbha');
});

test('unclear and unknown services say so', () => {
  assert.equal(service('basic'), 'several');
  assert.equal(service('swimming'), 'unknown');
  assert.equal(service('vinyasa', services.slice(2, 3), [categories[1]]), 'unknown');
});

test('services that share a name can still be picked', () => {
  const rows = labelServices([
    { id: '1', name: 'Personal Training', category: { id: 'a', name: 'Gym' } },
    { id: '2', name: 'Personal Training', category: { id: 'b', name: 'Yoga' } },
  ]);
  assert.equal(service('personal training', rows, []), 'several');
  assert.equal(service('Personal Training (Yoga)', rows, []), 'service:2');
});

const known = { services, categories, places };

test('a good link becomes filters', () => {
  assert.deepEqual(readSearchLink({ serviceId: 'y2', categoryId: 'yoga', areaId: 'kothrud' }, known), {
    filters: { serviceId: 'y2', cityId: 'pune', areaId: 'kothrud' },
    notices: [],
  });
  assert.deepEqual(readSearchLink({}, known), { filters: {}, notices: [] });
});

test('a link to something not offered is said and not applied', () => {
  const read = readSearchLink({ categoryId: 'old', cityId: 'old' }, known);
  assert.deepEqual(read.filters, {});
  assert.equal(read.notices.length, 2);
});

test('nothing is judged against a list that did not load', () => {
  const read = readSearchLink(
    { serviceId: 'x', cityId: 'c', areaId: 'a' },
    { services: null, categories: null, places: null },
  );
  assert.deepEqual(read, { filters: { serviceId: 'x', cityId: 'c', areaId: 'a' }, notices: [] });
});
