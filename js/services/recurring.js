import { requireActiveGroup } from './groups.js';
import { addExpense, validateExpense } from './expenses.js';
import { newId } from '../utils/id.js';

/** Advance from the scheduled date, clamping monthly dates to month end. */
export function nextOccurrence(date, frequency, anchorDay = Number(date.slice(8, 10))) {
  const d = new Date(date + 'T00:00:00Z');
  if (
    !/^\d{4}-\d{2}-\d{2}$/.test(date) ||
    !Number.isFinite(d.getTime()) ||
    d.toISOString().slice(0, 10) !== date
  )
    throw new Error('Invalid recurrence date.');
  if (frequency === 'weekly') d.setUTCDate(d.getUTCDate() + 7);
  else if (frequency === 'monthly') {
    d.setUTCDate(1);
    d.setUTCMonth(d.getUTCMonth() + 1);
    const last = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 0)).getUTCDate();
    d.setUTCDate(Math.min(anchorDay, last));
  } else throw new Error('Invalid recurrence frequency.');
  return d.toISOString().slice(0, 10);
}

export function createRecurring(state, expenseId, frequency) {
  const expense = state.expenses.find((e) => e.id === expenseId);
  if (!expense) throw new Error('Expense not found.');
  requireActiveGroup(state, expense.groupId);
  if ((state.recurring || []).some((r) => r.sourceId === expenseId))
    throw new Error('A schedule already exists for this expense.');
  const anchorDay = Number(expense.date.slice(8, 10));
  const rule = {
    id: newId(),
    sourceId: expenseId,
    groupId: expense.groupId,
    frequency,
    anchorDay,
    nextDate: nextOccurrence(expense.date, frequency, anchorDay),
    template: {
      title: expense.title,
      amount: (expense.cents / 100).toFixed(2),
      category: expense.category,
      paidBy: expense.paidBy,
      participants: [...expense.participants],
      splitType: expense.splitType || 'equal',
      splitValues: { ...expense.splitValues },
    },
  };
  (state.recurring ||= []).push(rule);
  return rule;
}

export function removeRecurring(state, id) {
  state.recurring = (state.recurring || []).filter((rule) => rule.id !== id);
}

/** Generate due expenses once, with a per-rule cap and invalid-rule reporting. */
export function generateDueExpenses(state, today) {
  const result = { generated: 0, skipped: [] };
  for (const rule of state.recurring || []) {
    const group = state.groups.find((g) => g.id === rule.groupId);
    if (!group || group.closed) continue;
    let count = 0;
    while (rule.nextDate <= today && count < 60) {
      try {
        const data = { ...rule.template, date: rule.nextDate };
        validateExpense(state, rule.groupId, data);
        const next = nextOccurrence(rule.nextDate, rule.frequency, rule.anchorDay);
        addExpense(state, rule.groupId, data);
        rule.nextDate = next;
        result.generated++;
        count++;
      } catch (error) {
        result.skipped.push(rule.id + ': ' + error.message);
        break;
      }
    }
  }
  return result;
}
