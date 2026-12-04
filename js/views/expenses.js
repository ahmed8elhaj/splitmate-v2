import * as M from '../model.js';
import { state, ef } from '../state/session.js';
import { panel, inputClass, categories } from '../config/constants.js';
import { button, option, empty, escapeHTML } from '../ui/components.js';
import { memberName } from '../state/selectors.js';

export function expenseCard(e, group) {
  return `<article class="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 dark:border-slate-700 py-4 last:border-0"><div class="min-w-0"><p class="font-semibold break-words">${escapeHTML(e.title)}</p><p class="mt-1 text-xs text-slate-500 dark:text-slate-300">${escapeHTML(group.name)} · ${escapeHTML(e.category)} · ${escapeHTML(e.date)} · Paid by ${escapeHTML(memberName(e.paidBy))}</p><p class="mt-1 text-xs text-slate-500 dark:text-slate-300">${escapeHTML(e.splitType || 'equal')} split · ${e.participants.length} member(s)</p></div><div class="flex flex-wrap items-center gap-2"><strong>${M.formatMoney(e.cents, group.currency)}</strong>${group.closed ? '' : button('Edit', 'edit-expense', e.id) + button('Delete', 'delete-expense', e.id, 'danger') + button('Schedule expense', 'schedule-expense', e.id) + button('Attach receipt', 'attach-receipt', e.id) + button('Download receipt', 'download-receipt', e.id) + button('Remove receipt', 'remove-receipt', e.id)}</div></article>`;
}

export function renderExpenses(group = null) {
  const list = group ? M.getExpenses(state, group.id) : state.expenses;
  const members = group ? M.getMembers(state, group.id) : state.members;
  const expenses = M.filterExpenses(list, ef);
  return `<section class="${panel}"><div class="mb-4 flex flex-wrap items-center justify-between gap-3"><h2 class="text-xl font-bold">${group ? 'Group expenses' : 'All expenses'}</h2>${group && !group.closed ? button('＋ Add expense', 'new-expense', group.id, 'primary') : ''}</div><div class="mb-4 grid gap-3 sm:grid-cols-2 2xl:grid-cols-4"><label class="text-sm">Search<input id="expense-query" class="${inputClass}" value="${escapeHTML(ef.query)}" placeholder="Search expenses"></label><label class="text-sm">Category<select id="expense-category" class="${inputClass}">${option('', 'All categories', ef.category)}${categories.map((c) => option(c, c, ef.category)).join('')}</select></label><label class="text-sm">Payer<select id="expense-payer" class="${inputClass}">${option('', 'All payers', ef.payer)}${members.map((m) => option(m.id, m.name, ef.payer)).join('')}</select></label><label class="text-sm">Sort<select id="expense-sort" class="${inputClass}">${[
    ['recent', 'Newest'],
    ['oldest', 'Oldest'],
    ['highest', 'Highest amount'],
    ['lowest', 'Lowest amount'],
  ]
    .map(([v, l]) => option(v, l, ef.sort))
    .join(
      '',
    )}</select></label></div><p class="text-xs text-slate-500 dark:text-slate-300">${expenses.length} expense(s)</p>${expenses.map((e) => expenseCard(e, M.getGroup(state, e.groupId))).join('') || empty('No expenses found', 'Add an expense from an active group or change filters.')}</section>`;
}
