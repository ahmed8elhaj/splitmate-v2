import { jsPDF } from 'jspdf';

export function expenseRows(state) {
  const groups = new Map(state.groups.map(group => [group.id, group]));
  const members = new Map(state.members.map(member => [member.id, member.name]));
  return state.expenses.map(e => [e.date, groups.get(e.groupId)?.name || '', e.title, e.category, members.get(e.paidBy) || '', (e.cents / 100).toFixed(2), groups.get(e.groupId)?.currency || '', e.splitType || 'equal']);
}

export function escapeCsvCell(value) {
  let text = String(value ?? '');
  if (/^[\s\u0000-\u001f]*[=+\-@]/.test(text) || /^[\t\r\n]/.test(text)) text = "'" + text;
  return '"' + text.replaceAll('"', '""') + '"';
}

export function buildCsv(state) {
  const headers = ['Date', 'Group', 'Title', 'Category', 'Paid by', 'Amount', 'Currency', 'Split method'];
  return [headers, ...expenseRows(state)].map(row => row.map(escapeCsvCell).join(',')).join('\r\n');
}

export function buildJson(state) {
  return JSON.stringify({ schemaVersion: 1, exportedAt: new Date().toISOString(), data: state }, null, 2);
}
