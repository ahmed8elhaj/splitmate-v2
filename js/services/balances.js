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
    const base = Math.floor(e.cents / e.participants.length);
    const remainder = e.cents % e.participants.length;
    e.participants.forEach((member, i) => {
      const row = byId.get(member);
      const share = base + (i < remainder ? 1 : 0);
      row.cents -= share;
      row.share += share;
    });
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
