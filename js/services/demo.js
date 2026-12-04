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

/** Populate one example group using the same domain functions as the application. */
export function populateDemoGroup(state, fixture, today) {
  const group = createGroup(state, {
    name: fixture.name,
    description: fixture.description,
    currency: fixture.currency,
    date: demoDate(today, fixture.daysAgo),
  });
  const members = fixture.names.map((name) => addMember(state, group.id, name));
  setBudget(state, group.id, fixture.budget);
  const expenses = fixture.expenses.map(([title, amount, category, payer, days], index) => {
    const participants = members.map((m) => m.id);
    const data = {
      title,
      amount,
      category,
      paidBy: members[payer].id,
      participants,
      date: demoDate(today, days),
    };
    if (index === 2 && members.length === 4) {
      data.splitType = 'percentage';
      data.splitValues = Object.fromEntries(
        participants.map((id, i) => [id, ['40', '30', '20', '10'][i]]),
      );
    }
    if (index === 3 && members.length === 3) {
      data.splitType = 'custom';
      const cents = Math.round(Number(amount) * 100);
      const share = Math.floor(cents / 3);
      data.splitValues = Object.fromEntries(
        participants.map((id, i) => [id, ((share + (i === 0 ? cents % 3 : 0)) / 100).toFixed(2)]),
      );
    }
    return addExpense(state, group.id, data);
  });
  for (const index of fixture.recurring || [])
    createRecurring(state, expenses[index].id, 'monthly');
  if (fixture.payment || fixture.settle) {
    for (const payment of suggestPayments(state, group.id)) {
      const amount = fixture.settle ? payment.cents : Math.max(1, Math.floor(payment.cents / 2));
      recordPayment(state, group.id, payment.from, payment.to, (amount / 100).toFixed(2));
      if (!fixture.settle) break;
    }
  }
  if (fixture.settle) toggleGroup(state, group.id);
  return group;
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
  for (const fixture of demoGroups) populateDemoGroup(s, fixture, date);
  s.isDemo = true;
  return s;
}
