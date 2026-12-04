import { calculateShares } from './splitting.js';
import { requireActiveGroup } from './groups.js';
import { getMembers } from './members.js';
import { newId } from '../utils/id.js';
import { toCents } from '../utils/money.js';

export function getExpenses(state, id) {
  return state.expenses.filter((e) => e.groupId === id);
}

export function validateExpense(state, groupId, data) {
  requireActiveGroup(state, groupId);
  const title = String(data.title ?? '').trim();
  const ids = getMembers(state, groupId).map((m) => m.id);
  const participants = [...new Set(data.participants ?? [])];
  if (
    !title ||
    !data.date ||
    !ids.includes(data.paidBy) ||
    !participants.length ||
    participants.some((id) => !ids.includes(id))
  )
    throw new Error('Enter title, date, payer and at least one valid participant.');
  const cents = toCents(data.amount);
  const splitType = data.splitType || 'equal';
  const splitValues = data.splitValues || {};
  const shares = calculateShares(cents, participants, splitType, splitValues);
  return {
    title,
    cents,
    splitType,
    splitValues,
    shares,
    date: data.date,
    category: String(data.category || 'Other'),
    paidBy: data.paidBy,
    participants,
  };
}

export function addExpense(state, groupId, data) {
  const expense = { id: newId(), groupId, ...validateExpense(state, groupId, data) };
  state.expenses.push(expense);
  return expense;
}

export function updateExpense(state, id, data) {
  const expense = state.expenses.find((e) => e.id === id);
  if (!expense) throw new Error('Expense not found.');
  if (state.payments.some((p) => p.groupId === expense.groupId))
    throw new Error('Delete recorded settlements before editing expenses.');
  Object.assign(expense, validateExpense(state, expense.groupId, data));
}

export function deleteExpense(state, id) {
  const expense = state.expenses.find((e) => e.id === id);
  if (!expense) throw new Error('Expense not found.');
  requireActiveGroup(state, expense.groupId);
  if (state.payments.some((p) => p.groupId === expense.groupId))
    throw new Error('Delete recorded settlements before deleting expenses.');
  state.expenses = state.expenses.filter((e) => e.id !== id);
}
