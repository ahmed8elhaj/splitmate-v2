import { calculateShares } from './splitting.js';
import { getMembers } from './members.js';
import { getExpenses } from './expenses.js';

export function calculateBalances(state, id) {
  const rows = getMembers(state, id).map((m) => ({
    id: m.id,
    name: m.name,
    cents: 0,
    paid: 0,
    share: 0,
  }));
  const byId = new Map(rows.map((m) => [m.id, m]));
  for (const e of getExpenses(state, id)) {
    const payer = byId.get(e.paidBy);
    payer.cents += e.cents;
    payer.paid += e.cents;
    for (const { id: member, cents: share } of calculateShares(
      e.cents,
      e.participants,
      e.splitType || 'equal',
      e.splitValues || {},
    )) {
      const row = byId.get(member);
      row.cents -= share;
      row.share += share;
    }
  }
  for (const p of state.payments.filter((p) => p.groupId === id)) {
    byId.get(p.from).cents += p.cents;
    byId.get(p.to).cents -= p.cents;
  }
  return rows;
}

export function suggestPayments(state, id) {
  const balances = calculateBalances(state, id);
  const debtors = balances.filter((m) => m.cents < 0).map((m) => ({ ...m, cents: -m.cents }));
  const creditors = balances.filter((m) => m.cents > 0).map((m) => ({ ...m }));
  const result = [];
  let i = 0,
    j = 0;
  while (i < debtors.length && j < creditors.length) {
    const d = debtors[i],
      c = creditors[j],
      cents = Math.min(d.cents, c.cents);
    result.push({ from: d.id, to: c.id, cents });
    d.cents -= cents;
    c.cents -= cents;
    if (!d.cents) i++;
    if (!c.cents) j++;
  }
  return result;
}
