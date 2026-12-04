import { jsPDF } from 'jspdf';

export function expenseRows(state) {
  const groups = new Map(state.groups.map((group) => [group.id, group]));
  const members = new Map(state.members.map((member) => [member.id, member.name]));
  return state.expenses.map((e) => [
    e.date,
    groups.get(e.groupId)?.name || '',
    e.title,
    e.category,
    members.get(e.paidBy) || '',
    (e.cents / 100).toFixed(2),
    groups.get(e.groupId)?.currency || '',
    e.splitType || 'equal',
  ]);
}

export function escapeCsvCell(value) {
  let text = String(value ?? '');
  if (/^[=+\-@]/.test(text.trimStart()) || /^[\t\r\n]/.test(text)) text = "'" + text;
  return '"' + text.replaceAll('"', '""') + '"';
}

export function buildCsv(state) {
  const headers = [
    'Date',
    'Group',
    'Title',
    'Category',
    'Paid by',
    'Amount',
    'Currency',
    'Split method',
  ];
  return [headers, ...expenseRows(state)]
    .map((row) => row.map(escapeCsvCell).join(','))
    .join('\r\n');
}

export function buildJson(state) {
  return JSON.stringify(
    { schemaVersion: 1, exportedAt: new Date().toISOString(), data: state },
    null,
    2,
  );
}

export function buildPdf(state) {
  const pdf = new jsPDF({ unit: 'mm', format: 'a4' });
  pdf.setFontSize(20);
  pdf.text('SplitMate | Expense report', 15, 20);
  pdf.setFontSize(10);
  pdf.text(new Date().toISOString().slice(0, 10), 15, 28);
  let y = 40;
  for (const row of expenseRows(state)) {
    const lines = pdf.splitTextToSize(row.join(' | '), 180);
    for (const line of lines) {
      if (y > 280) {
        pdf.addPage();
        y = 20;
      }
      pdf.text(line, 15, y);
      y += 5;
    }
    y += 4;
  }
  if (!state.expenses.length) pdf.text('No expenses recorded.', 15, y);
  return pdf.output('blob');
}

export function downloadBlob(blob, filename) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function exportReport(state, type) {
  const date = new Date().toISOString().slice(0, 10);
  if (type === 'pdf') downloadBlob(buildPdf(state), 'splitmate-' + date + '.pdf');
  else if (type === 'csv')
    downloadBlob(
      new Blob(['\uFEFF', buildCsv(state)], { type: 'text/csv;charset=utf-8' }),
      'splitmate-' + date + '.csv',
    );
  else if (type === 'json')
    downloadBlob(
      new Blob([buildJson(state)], { type: 'application/json' }),
      'splitmate-' + date + '.json',
    );
  else throw new Error('Unknown export format.');
}
