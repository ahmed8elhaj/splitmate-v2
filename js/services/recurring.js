import { requireActiveGroup } from './groups.js';
import { addExpense, validateExpense } from './expenses.js';
import { newId } from '../utils/id.js';

/** Advance from the scheduled date, clamping monthly dates to month end. */
export function nextOccurrence(date, frequency, anchorDay = Number(date.slice(8,10))) {
  const d = new Date(date + 'T00:00:00Z');
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !Number.isFinite(d.getTime()) || d.toISOString().slice(0,10) !== date) throw new Error('Invalid recurrence date.');
  if (frequency === 'weekly') d.setUTCDate(d.getUTCDate()+7);
  else if (frequency === 'monthly') {
    d.setUTCDate(1); d.setUTCMonth(d.getUTCMonth()+1);
    const last = new Date(Date.UTC(d.getUTCFullYear(),d.getUTCMonth()+1,0)).getUTCDate();
    d.setUTCDate(Math.min(anchorDay,last));
  } else throw new Error('Invalid recurrence frequency.');
  return d.toISOString().slice(0,10);
}
