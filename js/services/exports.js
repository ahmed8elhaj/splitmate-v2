import { jsPDF } from 'jspdf';

export function expenseRows(state) {
  const groups = new Map(state.groups.map(group => [group.id, group]));
  const members = new Map(state.members.map(member => [member.id, member.name]));
  return state.expenses.map(e => [e.date, groups.get(e.groupId)?.name || '', e.title, e.category, members.get(e.paidBy) || '', (e.cents / 100).toFixed(2), groups.get(e.groupId)?.currency || '', e.splitType || 'equal']);
}
