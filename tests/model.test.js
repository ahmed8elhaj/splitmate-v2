import test from 'node:test';
import assert from 'node:assert/strict';
import * as M from '../js/model.js';
const gdata = { name: 'Weekend', description: 'Trip', currency: 'MAD', date: '2026-12-04' };
const setup = () => {
  const s = M.createState();
  const g = M.createGroup(s, gdata);
  const a = M.addMember(s, g.id, 'Sara');
  const b = M.addMember(s, g.id, 'Amine');
  const c = M.addMember(s, g.id, 'Ali');
  return { s, g, a, b, c };
};
const expense = (a, participants, amount = '100.00') => ({
  title: 'Food',
  amount,
  date: '2026-12-04',
  category: 'Food',
  paidBy: a.id,
  participants: participants.map((m) => m.id),
});
test('group CRUD and status', () => {
  const { s, g } = setup();
  M.updateGroup(s, g.id, { ...gdata, name: 'New' });
  assert.equal(g.name, 'New');
  M.toggleGroup(s, g.id);
  assert.throws(() => M.addMember(s, g.id, 'X'));
  M.toggleGroup(s, g.id);
  M.deleteGroup(s, g.id);
  assert.deepEqual(s, M.createState());
});
test('member validation and rename', () => {
  const { s, g, a } = setup();
  assert.throws(() => M.addMember(s, g.id, 'sara'));
  M.updateMember(s, a.id, 'Sarah');
  assert.equal(a.name, 'Sarah');
  M.deleteMember(s, a.id);
  assert.equal(s.members.length, 2);
});
test('expense CRUD and invalid references', () => {
  const { s, g, a, b } = setup();
  assert.throws(() => M.addExpense(s, g.id, expense(a, [])));
  assert.throws(() => M.addExpense(s, g.id, expense(a, [{ id: 'invalid' }])));
  const e = M.addExpense(s, g.id, expense(a, [a, b]));
  assert.throws(() => M.deleteMember(s, b.id));
  assert.throws(() => M.updateGroup(s, g.id, { ...gdata, currency: 'USD' }));
  M.updateExpense(s, e.id, expense(a, [a, b], '90'));
  assert.equal(e.cents, 9000);
  M.deleteExpense(s, e.id);
  assert.equal(s.expenses.length, 0);
});
test('equal split allocates remainder precisely', () => {
  const { s, g, a, b, c } = setup();
  M.addExpense(s, g.id, expense(a, [a, b, c]));
  const balances = M.calculateBalances(s, g.id);
  assert.deepEqual(
    balances.map((m) => m.cents),
    [6666, -3333, -3333],
  );
  assert.equal(
    balances.reduce((sum, m) => sum + m.cents, 0),
    0,
  );
});
test('partial and full settlement persist and undo safely', () => {
  const { s, g, a, b } = setup();
  M.addExpense(s, g.id, expense(a, [a, b]));
  const p = M.recordPayment(s, g.id, b.id, a.id, '20');
  assert.equal(M.suggestPayments(s, g.id)[0].cents, 3000);
  assert.throws(() => M.recordPayment(s, g.id, b.id, a.id, '31'));
  const last = M.recordPayment(s, g.id, b.id, a.id, '30');
  assert.equal(M.suggestPayments(s, g.id).length, 0);
  assert.throws(() => M.deletePayment(s, p.id));
  M.deletePayment(s, last.id);
  assert.equal(M.suggestPayments(s, g.id)[0].cents, 3000);
  const store = new Map();
  const storage = { getItem: (k) => store.get(k), setItem: (k, v) => store.set(k, v) };
  M.saveState(storage, s);
  assert.deepEqual(M.loadState(storage), s);
});
test('currencies and groups remain independent', () => {
  const { s, g, a, b } = setup();
  M.addExpense(s, g.id, expense(a, [a, b]));
  const other = M.createGroup(s, { ...gdata, currency: 'EUR' });
  assert.deepEqual(M.calculateBalances(s, other.id), []);
  assert.equal(M.suggestPayments(s, g.id)[0].cents, 5000);
});
test('group and expense filtering', () => {
  const { s, g, a, b } = setup();
  M.addExpense(s, g.id, expense(a, [a, b]));
  assert.equal(M.filterGroups(s.groups, { query: 'week' }).length, 1);
  assert.equal(M.filterGroups(s.groups, { status: 'closed' }).length, 0);
  assert.equal(M.filterExpenses(s.expenses, { payer: a.id, category: 'Food' }).length, 1);
  assert.equal(M.filterExpenses(s.expenses, { query: 'train' }).length, 0);
});
test('invalid money rejected', () => {
  for (const v of ['0', '-1', '1.001', 'Infinity', 'abc', '1e2']) assert.throws(() => M.toCents(v));
  assert.equal(M.toCents('0.01'), 1);
});
