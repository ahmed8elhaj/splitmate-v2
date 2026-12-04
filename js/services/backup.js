import { calculateShares } from './splitting.js';
import { nextOccurrence } from './recurring.js';

/** Validate a backup without changing the current workspace. */
export function parseBackup(text) {
  if (text.length > 5_000_000) throw new Error('Backup exceeds 5 MB.');
  const input = JSON.parse(text);
  if (input.schemaVersion !== 1 || !input.data || typeof input.data !== 'object')
    throw new Error('Unsupported backup version.');
  const s = input.data;
  const keys = ['groups', 'members', 'expenses', 'payments'];
  for (const key of keys) {
    if (
      !Array.isArray(s[key]) ||
      s[key].length > 10000 ||
      s[key].some(
        (x) =>
          !x ||
          typeof x !== 'object' ||
          typeof x.id !== 'string' ||
          !/^[a-zA-Z0-9_-]{1,100}$/.test(x.id),
      ) ||
      new Set(s[key].map((x) => x.id)).size !== s[key].length
    )
      throw new Error('Invalid ' + key);
  }
  const groups = new Map(s.groups.map((g) => [g.id, g]));
  const members = new Map(s.members.map((m) => [m.id, m]));
  for (const g of s.groups) {
    if (
      typeof g.name !== 'string' ||
      !g.name.trim() ||
      typeof g.date !== 'string' ||
      !['MAD', 'EUR', 'USD', 'GBP'].includes(g.currency) ||
      typeof g.closed !== 'boolean' ||
      (g.budgetCents !== undefined && (!Number.isSafeInteger(g.budgetCents) || g.budgetCents <= 0))
    )
      throw new Error('Invalid group.');
  }
  for (const m of s.members)
    if (!groups.has(m.groupId) || typeof m.name !== 'string' || !m.name.trim())
      throw new Error('Invalid member.');
  for (const e of s.expenses) {
    if (
      !groups.has(e.groupId) ||
      members.get(e.paidBy)?.groupId !== e.groupId ||
      !Array.isArray(e.participants) ||
      e.participants.some((id) => members.get(id)?.groupId !== e.groupId) ||
      typeof e.title !== 'string' ||
      typeof e.category !== 'string' ||
      typeof e.date !== 'string' ||
      !/^\d{4}-\d{2}-\d{2}$/.test(e.date) ||
      !Number.isSafeInteger(e.cents) ||
      e.cents > 100000000000
    )
      throw new Error('Invalid expense.');
    calculateShares(e.cents, e.participants, e.splitType || 'equal', e.splitValues || {});
  }
  for (const p of s.payments)
    if (
      !groups.has(p.groupId) ||
      p.from === p.to ||
      members.get(p.from)?.groupId !== p.groupId ||
      members.get(p.to)?.groupId !== p.groupId ||
      !Number.isSafeInteger(p.cents) ||
      p.cents <= 0 ||
      p.cents > 100000000000 ||
      typeof p.date !== 'string'
    )
      throw new Error('Invalid settlement.');
  const recurring = s.recurring || [];
  if (!Array.isArray(recurring) || recurring.length > 1000) throw new Error('Invalid schedules.');
  for (const r of recurring) {
    if (
      !r ||
      typeof r.id !== 'string' ||
      !/^[a-zA-Z0-9_-]{1,100}$/.test(r.id) ||
      !groups.has(r.groupId) ||
      !r.template ||
      members.get(r.template.paidBy)?.groupId !== r.groupId ||
      !Array.isArray(r.template.participants) ||
      r.template.participants.some((id) => members.get(id)?.groupId !== r.groupId) ||
      !Number.isInteger(r.anchorDay) ||
      r.anchorDay < 1 ||
      r.anchorDay > 31
    )
      throw new Error('Invalid schedule.');
    nextOccurrence(r.nextDate, r.frequency, r.anchorDay);
    calculateShares(
      Math.round(Number(r.template.amount) * 100),
      r.template.participants,
      r.template.splitType || 'equal',
      r.template.splitValues || {},
    );
  }
  if (new Set(recurring.map((r) => r.id)).size !== recurring.length)
    throw new Error('Duplicate schedules.');
  const activity = Array.isArray(s.activity)
    ? s.activity
        .filter(
          (a) =>
            a &&
            typeof a.id === 'string' &&
            typeof a.action === 'string' &&
            typeof a.date === 'string',
        )
        .slice(-100)
    : [];
  return {
    groups: s.groups,
    members: s.members,
    expenses: s.expenses,
    payments: s.payments,
    recurring,
    activity,
    ...(s.isDemo === true ? { isDemo: true } : {}),
  };
}
