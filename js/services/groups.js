import { newId } from '../utils/id.js';

export function getGroup(state, id) {
  const group = state.groups.find((g) => g.id === id);
  if (!group) throw new Error('Group not found.');
  return group;
}

export function requireActiveGroup(state, id) {
  const group = getGroup(state, id);
  if (group.closed) throw new Error('Reopen this group before editing.');
  return group;
}

export function createGroup(state, data) {
  const name = String(data.name ?? '').trim();
  if (!name || !data.date || !['MAD', 'EUR', 'USD', 'GBP'].includes(data.currency))
    throw new Error('Name, date and currency are required.');
  const group = {
    id: newId(),
    name,
    description: String(data.description ?? '').trim(),
    currency: data.currency,
    date: data.date,
    closed: false,
  };
  state.groups.push(group);
  return group;
}

export function updateGroup(state, id, data) {
  const group = requireActiveGroup(state, id);
  const name = String(data.name ?? '').trim();
  if (!name || !data.date || !['MAD', 'EUR', 'USD', 'GBP'].includes(data.currency))
    throw new Error('Name, date and currency are required.');
  if (
    data.currency !== group.currency &&
    (state.expenses.some((e) => e.groupId === id) || state.payments.some((e) => e.groupId === id))
  )
    throw new Error('Currency cannot change after transactions.');
  Object.assign(group, {
    name,
    description: String(data.description ?? '').trim(),
    currency: data.currency,
    date: data.date,
  });
  return group;
}

export function deleteGroup(state, id) {
  getGroup(state, id);
  state.groups = state.groups.filter((g) => g.id !== id);
  if (state.recurring) state.recurring = state.recurring.filter((r) => r.groupId !== id);
  for (const key of ['members', 'expenses', 'payments'])
    state[key] = state[key].filter((x) => x.groupId !== id);
}

export function toggleGroup(state, id) {
  const group = getGroup(state, id);
  group.closed = !group.closed;
}
