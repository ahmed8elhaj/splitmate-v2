import { icon } from '../ui/icons.js';
import * as M from '../model.js';
import { state, ef } from '../state/session.js';
import { panel, inputClass, categories } from '../config/constants.js';
import { button, option, empty, escapeHTML } from '../ui/components.js';
import { memberName } from '../state/selectors.js';

export function expenseCard(e, group) {
  const symbol =
    {
      Food: 'food',
      Transport: 'transport',
      Accommodation: 'home',
      Shopping: 'shopping',
      Entertainment: 'spark',
      Utilities: 'bolt',
    }[e.category] || 'expenses';
  return `<article class="grid grid-cols-[auto_minmax(0,1fr)_auto] items-start gap-3 border-b border-slate-100 py-4 last:border-0 dark:border-[#292f42]"><span class="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-50 text-violet-800 dark:bg-violet-950 dark:text-violet-200">${icon(symbol)}</span><div class="min-w-0"><p class="break-words text-sm font-bold">${escapeHTML(e.title)}</p><p class="mt-1 break-words text-xs leading-relaxed text-slate-500 dark:text-slate-400">${escapeHTML(group.name)} · ${escapeHTML(e.category)} · ${escapeHTML(e.date)}</p><p class="mt-1 break-words text-xs text-slate-500 dark:text-slate-400">Paid by ${escapeHTML(memberName(e.paidBy))} · ${escapeHTML(e.splitType || 'equal')} · ${e.participants.length} member(s)</p></div><div class="text-end"><strong class="block text-sm tabular-nums">${M.formatMoney(e.cents, group.currency)}</strong>${group.closed ? '' : `<details class="mt-2"><summary class="inline-flex cursor-pointer list-none items-center gap-1 rounded-lg border border-slate-200 px-2 py-2 text-xs font-medium dark:border-[#343b50]">${icon('more', 'h-4 w-4')} Actions</summary><div class="mt-2 grid max-w-[140px] gap-1 text-start sm:max-w-none">${button('Edit', 'edit-expense', e.id)}${button('Schedule expense', 'schedule-expense', e.id)}${button('Attach receipt', 'attach-receipt', e.id)}${button('Download receipt', 'download-receipt', e.id)}${button('Remove receipt', 'remove-receipt', e.id)}${button('Delete', 'delete-expense', e.id, 'danger')}</div></details>`}</div></article>`;
}

export function renderExpenses(group = null) {
  const list = group ? M.getExpenses(state, group.id) : state.expenses;
  const members = group ? M.getMembers(state, group.id) : state.members;
  const expenses = M.filterExpenses(list, ef);
  return `<section class="${panel}"><div class="mb-4 flex flex-wrap items-center justify-between gap-3"><h2 class="text-lg font-bold tracking-tight">${group ? 'Group expenses' : 'All expenses'}</h2>${group && !group.closed ? button('＋ Add expense', 'new-expense', group.id, 'primary') : ''}</div><div class="mb-4 grid gap-3 sm:grid-cols-2 2xl:grid-cols-4"><label class="text-sm">Search<input id="expense-query" class="${inputClass}" value="${escapeHTML(ef.query)}" placeholder="Search expenses"></label><label class="text-sm">Category<select id="expense-category" class="${inputClass}">${option('', 'All categories', ef.category)}${categories.map((c) => option(c, c, ef.category)).join('')}</select></label><label class="text-sm">Payer<select id="expense-payer" class="${inputClass}">${option('', 'All payers', ef.payer)}${members.map((m) => option(m.id, m.name, ef.payer)).join('')}</select></label><label class="text-sm">Sort<select id="expense-sort" class="${inputClass}">${[
    ['recent', 'Newest'],
    ['oldest', 'Oldest'],
    ['highest', 'Highest amount'],
    ['lowest', 'Lowest amount'],
  ]
    .map(([v, l]) => option(v, l, ef.sort))
    .join(
      '',
    )}</select></label></div><p class="mb-2 text-xs font-medium text-slate-500 dark:text-slate-300">${expenses.length} expense(s)</p>${expenses.map((e) => expenseCard(e, M.getGroup(state, e.groupId))).join('') || empty('No expenses found', 'Add an expense from an active group or change filters.')}</section>`;
}
