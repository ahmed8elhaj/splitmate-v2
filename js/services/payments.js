import { requireActiveGroup } from './groups.js';
import { calculateBalances } from './balances.js';
import { newId } from '../utils/id.js';
import { toCents } from '../utils/money.js';

export function recordPayment(state, groupId, from, to, amount) {
  requireActiveGroup(state, groupId);
  const cents = toCents(amount);
  const rows = calculateBalances(state, groupId);
  const sender = rows.find((m) => m.id === from),
    receiver = rows.find((m) => m.id === to);
  if (!sender || !receiver || from === to || cents > Math.min(-sender.cents, receiver.cents))
    throw new Error('Payment exceeds the outstanding debt.');
  const payment = {
    id: newId(),
    groupId,
    from,
    to,
    cents,
    date: new Date().toISOString().slice(0, 10),
  };
  state.payments.push(payment);
  return payment;
}

export function deletePayment(state, id) {
  const payment = state.payments.find((p) => p.id === id);
  if (!payment) throw new Error('Payment not found.');
  requireActiveGroup(state, payment.groupId);
  if (state.payments.filter((p) => p.groupId === payment.groupId).at(-1)?.id !== id)
    throw new Error('Undo the most recent settlement first.');
  state.payments = state.payments.filter((p) => p.id !== id);
}
