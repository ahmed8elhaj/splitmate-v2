import test from 'node:test';
import assert from 'node:assert/strict';
import { calculateShares } from '../js/services/splitting.js';
import { summarizeSpending } from '../js/services/analytics.js';
import { buildCsv, buildJson, buildPdf } from '../js/services/exports.js';
import { createState, createGroup, addMember, addExpense, calculateBalances } from '../js/model.js';

test('all three split types preserve exact cents', () => {
  assert.deepEqual(
    calculateShares(100, ['a', 'b', 'c']).map((x) => x.cents),
    [34, 33, 33],
  );
  assert.deepEqual(
    calculateShares(101, ['a', 'b'], 'percentage', { a: '50', b: '50' }).map((x) => x.cents),
    [51, 50],
  );
  assert.deepEqual(
    calculateShares(1234, ['a', 'b'], 'custom', { a: '2.34', b: '10' }).map((x) => x.cents),
    [234, 1000],
  );
  assert.throws(() => calculateShares(100, ['a', 'b'], 'percentage', { a: '50', b: '49' }));
  assert.throws(() => calculateShares(100, ['a', 'b'], 'custom', { a: '1.01', b: '0' }));
});
test('advanced shares affect balances without changing currencies', () => {
  const s = createState();
  const g = createGroup(s, { name: 'Trip', currency: 'MAD', date: '2026-12-04' });
  const a = addMember(s, g.id, 'A'),
    b = addMember(s, g.id, 'B');
  addExpense(s, g.id, {
    title: 'Hotel',
    amount: '100',
    date: '2026-12-04',
    category: 'Other',
    paidBy: a.id,
    participants: [a.id, b.id],
    splitType: 'percentage',
    splitValues: { [a.id]: '30', [b.id]: '70' },
  });
  assert.deepEqual(
    calculateBalances(s, g.id).map((x) => x.cents),
    [7000, -7000],
  );
  assert.deepEqual(summarizeSpending(s), [
    { currency: 'MAD', categories: [['Other', 10000]], months: [['2026-12', 10000]] },
  ]);
});
test('exports preserve data, protect spreadsheet cells and produce a PDF', async () => {
  const s = {
    groups: [{ id: 'g', name: 'Group', currency: 'MAD' }],
    members: [{ id: 'a', name: 'Alice' }],
    expenses: [
      {
        groupId: 'g',
        paidBy: 'a',
        date: '2026-12-04',
        title: '=1+1',
        category: 'Food',
        cents: 100,
      },
    ],
    payments: [],
  };
  assert.match(buildCsv(s), /"'=1\+1"/);
  assert.deepEqual(JSON.parse(buildJson(s)).data, s);
  const pdf = buildPdf(s);
  assert.equal((await pdf.text()).slice(0, 4), '%PDF');
});
