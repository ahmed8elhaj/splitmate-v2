import { getGroup } from './groups.js';
import { calculateBalances } from './balances.js';
import { escapeCsvCell } from './exports.js';

/** Produce a per-member report in the original group currency. */
export function memberReport(state, groupId, memberId) {
  const group = getGroup(state,groupId);
  const balance = calculateBalances(state,groupId).find(row=>row.id===memberId);
  if (!balance) throw new Error('Member not found.');
  return {group:group.name,currency:group.currency,member:balance.name,paid:balance.paid,share:balance.share,balance:balance.cents};
}
