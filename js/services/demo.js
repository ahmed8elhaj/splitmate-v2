import { demoGroups } from '../data/demo-fixtures.js';
import { createRecurring } from './recurring.js';
import { suggestPayments } from './balances.js';
import { recordPayment } from './payments.js';
import { toggleGroup } from './groups.js';
import { createState } from '../storage/storage.js';
import { createGroup } from './groups.js';
import { addMember } from './members.js';
import { addExpense } from './expenses.js';
import { setBudget } from './budgets.js';

/** Return a calendar date relative to the demo creation date. */
export function demoDate(today, daysAgo) {
  const date = new Date(today + 'T00:00:00Z');
  date.setUTCDate(date.getUTCDate() - daysAgo);
  return date.toISOString().slice(0, 10);
}

/** Create a fictional example workspace without touching the active data. */
export function createDemoState() {
  const s = createState();
  const date = new Date().toISOString().slice(0, 10);
  const group = createGroup(s, {
    name: 'Weekend Marrakech',
    description: 'Example trip with friends',
    currency: 'MAD',
    date,
  });
  const a = addMember(s, group.id, 'Sara'),
    b = addMember(s, group.id, 'Amine'),
    c = addMember(s, group.id, 'Lina');
  setBudget(s, group.id, '4000');
  for (const [title, amount, category, payer] of [
    ['Riad', '1500', 'Accommodation', a],
    ['Train', '600', 'Transport', b],
    ['Dinner', '360', 'Food', c],
  ])
    addExpense(s, group.id, {
      title,
      amount,
      category,
      date,
      paidBy: payer.id,
      participants: [a.id, b.id, c.id],
    });
  return s;
}
