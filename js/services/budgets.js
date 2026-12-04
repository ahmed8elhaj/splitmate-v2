import { getGroup, requireActiveGroup } from './groups.js';
import { toCents } from '../utils/money.js';

/** Set a group budget in its own currency; blank removes it.
 * @param {{groups: Array<{id: string, closed: boolean, budgetCents?: number}>}} state
 * @param {string} groupId
 * @param {string|number|null|undefined} amount
 */
export function setBudget(state, groupId, amount) {
  const group = requireActiveGroup(state, groupId);
  const value = String(amount ?? '').trim();
  if (!value || value === '0') delete group.budgetCents;
  else group.budgetCents = toCents(value);
}

/** Return spent, remaining and warning status in integer cents.
 * @param {{groups: Array<{id: string, budgetCents?: number}>, expenses: Array<{groupId: string, cents: number}>}} state
 * @param {string} groupId
 * @returns {{budget: number, spent: number, remaining: number, ratio: number, status: string}}
 */
export function budgetSummary(state, groupId) {
  const group = getGroup(state, groupId);
  const spent = state.expenses
    .filter((e) => e.groupId === groupId)
    .reduce((sum, e) => sum + e.cents, 0);
  const budget = group.budgetCents || 0;
  return {
    budget,
    spent,
    remaining: budget ? budget - spent : 0,
    ratio: budget ? spent / budget : 0,
    status: !budget
      ? 'none'
      : spent >= budget
        ? 'exceeded'
        : spent >= budget * 0.8
          ? 'warning'
          : 'ok',
  };
}
