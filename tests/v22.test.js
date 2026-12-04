import test from 'node:test';
import assert from 'node:assert/strict';
import { createDemoState } from '../js/services/demo.js';
import { setBudget, budgetSummary } from '../js/services/budgets.js';
import {
  nextOccurrence,
  createRecurring,
  generateDueExpenses,
  removeRecurring,
} from '../js/services/recurring.js';
import { parseBackup } from '../js/services/backup.js';
import { recordChange, undoChange, redoChange } from '../js/state/history.js';
import { memberReport, memberReportCsv } from '../js/services/reports.js';
import { savePreferences, loadPreferences } from '../js/state/preferences.js';
import { t } from '../js/utils/i18n.js';

test('budget warnings and removal', () => {
  const s = createDemoState(),
    g = s.groups[0];
  setBudget(s, g.id, '3000');
  assert.equal(budgetSummary(s, g.id).status, 'warning');
  setBudget(s, g.id, '2000');
  assert.equal(budgetSummary(s, g.id).status, 'exceeded');
  setBudget(s, g.id, '');
  assert.equal(budgetSummary(s, g.id).status, 'none');
});

test('monthly recurrence clamps dates and generates each due expense once', () => {
  assert.equal(nextOccurrence('2024-01-31', 'monthly', 31), '2024-02-29');
  assert.equal(nextOccurrence('2024-02-29', 'monthly', 31), '2024-03-31');
  const s = createDemoState();
  s.recurring = [];
  s.expenses[0].date = '2026-01-31';
  const r = createRecurring(s, s.expenses[0].id, 'monthly');
  assert.equal(generateDueExpenses(s, '2026-03-31').generated, 2);
  assert.equal(generateDueExpenses(s, '2026-03-31').generated, 0);
  assert.equal(r.nextDate, '2026-04-30');
  removeRecurring(s, r.id);
  assert.equal(s.recurring.length, 0);
});

test('backup rejects broken references and restores budgets', () => {
  const s = createDemoState();
  const wrap = (data) => JSON.stringify({ schemaVersion: 1, data });
  assert.deepEqual(parseBackup(wrap(s)).groups, s.groups);
  assert.throws(() =>
    parseBackup(wrap({ ...s, expenses: [{ ...s.expenses[0], paidBy: 'missing' }] })),
  );
  assert.throws(() => parseBackup('{"schemaVersion":2}'));
});

test('activity history supports undo and redo', () => {
  const previous = createDemoState(),
    next = structuredClone(previous);
  next.groups[0].name = 'Edited';
  recordChange(previous, next, 'Rename');
  assert.equal(next.activity.at(-1).action, 'Rename');
  const undo = undoChange(next);
  assert.equal(undo.groups[0].name, previous.groups[0].name);
  assert.equal(redoChange(undo).groups[0].name, 'Edited');
});

test('member report preserves group currency and accounting', () => {
  const s = createDemoState(),
    g = s.groups[0],
    m = s.members[0];
  const report = memberReport(s, g.id, m.id);
  assert.equal(report.paid, 150000);
  assert.equal(report.currency, 'MAD');
  assert.match(memberReportCsv(s, g.id, m.id), /Sara/);
});

test('preferences persist and locale translates', () => {
  const data = new Map();
  const storage = { getItem: (k) => data.get(k), setItem: (k, v) => data.set(k, v) };
  savePreferences(storage, { language: 'ar', defaultCurrency: 'EUR', showAnalytics: false });
  assert.equal(loadPreferences(storage).defaultCurrency, 'EUR');
  assert.equal(t('Settings'), 'الإعدادات');
  savePreferences(storage, { language: 'en', defaultCurrency: 'MAD', showAnalytics: true });
});

test('rich demo has diverse groups, expenses, schedules and settled history', () => {
  const s = createDemoState();
  assert.equal(s.groups.length, 5);
  assert.equal(s.members.length, 17);
  assert.equal(s.expenses.length, 25);
  assert.equal(s.recurring.length, 2);
  assert.ok(s.payments.length >= 3);
  assert.ok(s.groups.some((g) => g.closed));
  assert.ok(s.expenses.some((e) => e.splitType === 'percentage'));
  assert.ok(s.expenses.some((e) => e.splitType === 'custom'));
  assert.ok(s.isDemo);
  assert.equal(parseBackup(JSON.stringify({ schemaVersion: 1, data: s })).expenses.length, 25);
});
