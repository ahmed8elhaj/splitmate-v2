import { t } from '../utils/i18n.js';
import { state } from '../state/session.js';
import { getMembers } from '../services/members.js';
import { budgetSummary } from '../services/budgets.js';
import { formatMoney } from '../utils/money.js';
import { escapeHTML } from './components.js';
import { budgetMeter } from './budget-meter.js';
import { icon } from './icons.js';

export function dashboardGroupRow(g) {
  const b = budgetSummary(state, g.id);
  const members = getMembers(state, g.id).length;
  const tone =
    b.status === 'exceeded'
      ? 'text-rose-700 dark:text-rose-300'
      : b.status === 'warning'
        ? 'text-amber-700 dark:text-amber-300'
        : 'text-emerald-700 dark:text-emerald-300';
  return `<article class="flex items-center gap-2.5 border-b border-slate-200 py-2.5 last:border-0 dark:border-[#292f42]"><span class="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-violet-100 text-violet-700 dark:bg-violet-500/15 dark:text-violet-300">${icon('groups')}</span><div class="min-w-0 flex-1"><h3 class="truncate text-sm font-semibold" title="${escapeHTML(g.name)}">${escapeHTML(g.name)}</h3><p class="mt-1 truncate text-xs text-slate-500 dark:text-slate-400">${members} ${t('Members').toLowerCase()} · ${formatMoney(b.budget || b.spent, g.currency)}</p></div>${b.budget ? `<div class="w-[25%] max-w-28 shrink-0"><p class="mb-1 text-end text-xs font-semibold tabular-nums ${tone}">${Math.round(b.ratio * 100)}%</p>${budgetMeter(b.ratio, b.status)}</div>` : ''}<button type="button" data-action="open-group" data-id="${escapeHTML(g.id)}" aria-label="${escapeHTML(t('Open group'))}" class="grid h-9 w-9 shrink-0 place-items-center rounded-lg text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-violet-500/20">${icon('arrow', 'h-4 w-4')}</button></article>`;
}
