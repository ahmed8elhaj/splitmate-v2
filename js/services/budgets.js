import { getGroup, requireActiveGroup } from './groups.js';
import { toCents } from '../utils/money.js';

/** Set a group budget in its own currency; blank removes it. */
export function setBudget(state, groupId, amount) {
  const group = requireActiveGroup(state, groupId);
  const value = String(amount ?? '').trim();
  if (!value || value === '0') delete group.budgetCents;
  else group.budgetCents = toCents(value);
}
