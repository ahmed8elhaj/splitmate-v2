import { requireActiveGroup } from './groups.js';
import { newId } from '../utils/id.js';

export function getMembers(state, id) {
  return state.members.filter((m) => m.groupId === id);
}

export function addMember(state, groupId, name) {
  requireActiveGroup(state, groupId);
  name = String(name ?? '').trim();
  if (!name || getMembers(state, groupId).some((m) => m.name.toLowerCase() === name.toLowerCase()))
    throw new Error('Enter a unique member name.');
  const member = { id: newId(), groupId, name };
  state.members.push(member);
  return member;
}

export function updateMember(state, id, name) {
  const member = state.members.find((m) => m.id === id);
  if (!member) throw new Error('Member not found.');
  requireActiveGroup(state, member.groupId);
  name = String(name ?? '').trim();
  if (
    !name ||
    getMembers(state, member.groupId).some(
      (m) => m.id !== id && m.name.toLowerCase() === name.toLowerCase(),
    )
  )
    throw new Error('Enter a unique member name.');
  member.name = name;
}

export function deleteMember(state, id) {
  const member = state.members.find((m) => m.id === id);
  if (!member) throw new Error('Member not found.');
  requireActiveGroup(state, member.groupId);
  if (
    state.expenses.some((e) => e.paidBy === id || e.participants.includes(id)) ||
    state.payments.some((p) => p.from === id || p.to === id)
  )
    throw new Error('Remove related transactions before deleting this member.');
  state.members = state.members.filter((m) => m.id !== id);
}
