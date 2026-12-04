import { getGroup } from './groups.js';
import { calculateBalances } from './balances.js';
import { escapeCsvCell } from './exports.js';

/** Produce a per-member report in the original group currency. */
export function memberReport(state, groupId, memberId) {
  const group = getGroup(state, groupId);
  const balance = calculateBalances(state, groupId).find((row) => row.id === memberId);
  if (!balance) throw new Error('Member not found.');
  return {
    group: group.name,
    currency: group.currency,
    member: balance.name,
    paid: balance.paid,
    share: balance.share,
    balance: balance.cents,
  };
}

export function memberReportCsv(state, groupId, memberId) {
  const report = memberReport(state, groupId, memberId);
  return [
    ['Group', 'Currency', 'Member', 'Paid', 'Share', 'Balance'],
    [
      report.group,
      report.currency,
      report.member,
      (report.paid / 100).toFixed(2),
      (report.share / 100).toFixed(2),
      (report.balance / 100).toFixed(2),
    ],
  ]
    .map((row) => row.map(escapeCsvCell).join(','))
    .join('\r\n');
}
