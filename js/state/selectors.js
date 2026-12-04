import * as M from '../model.js';
import { state } from '../state/session.js';

export function memberName(id) {
  return state.members.find((m) => m.id === id)?.name ?? 'Unknown';
}

export function groupName(id) {
  return state.groups.find((g) => g.id === id)?.name ?? 'Unknown';
}

export function groupTotal(id) {
  return M.getExpenses(state, id).reduce((sum, e) => sum + e.cents, 0);
}
