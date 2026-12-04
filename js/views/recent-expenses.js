import { state } from '../state/session.js';
import { memberName } from '../state/selectors.js';
import { getGroup } from '../services/groups.js';
import { formatMoney } from '../utils/money.js';
import { panel } from '../config/constants.js';
import { escapeHTML, empty } from '../ui/components.js';
import { icon } from '../ui/icons.js';
import { t } from '../utils/i18n.js';

export function renderRecentExpenses() {
  const recent = [...state.expenses].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 3);
  return `<section class="${panel}"><div class="mb-2 flex items-center justify-between gap-2"><h2 class="text-base font-semibold tracking-tight">${t('Recent expenses')}</h2><a href="#expenses" class="text-xs font-semibold text-violet-700 hover:underline dark:text-violet-300">View all →</a></div>${
    recent
      .map((e) => {
        const g = getGroup(state, e.groupId);
        const symbol =
          {
            Food: 'food',
            Transport: 'transport',
            Accommodation: 'home',
            Shopping: 'shopping',
            Entertainment: 'spark',
            Utilities: 'bolt',
          }[e.category] || 'expenses';
        return `<article class="flex items-center gap-2.5 border-b border-slate-200 py-2.5 last:border-0 dark:border-slate-800"><span class="rounded-full bg-violet-100 p-2 text-violet-700 dark:bg-violet-500/15 dark:text-violet-300">${icon(symbol)}</span><div class="min-w-0 flex-1"><p class="truncate text-sm font-semibold">${escapeHTML(e.title)}</p><p class="truncate text-xs text-slate-500 dark:text-slate-400">${escapeHTML(g.name)} · ${escapeHTML(memberName(e.paidBy))}</p></div><strong class="shrink-0 text-sm tabular-nums">${formatMoney(e.cents, g.currency)}</strong></article>`;
      })
      .join('') || empty('No expenses found', 'Add your first shared expense.')
  }</section>`;
}
