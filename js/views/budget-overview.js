import { state } from '../state/session.js';
import { panel } from '../config/constants.js';
import { escapeHTML, empty } from '../ui/components.js';
import { budgetSummary } from '../services/budgets.js';
import { budgetMeter } from '../ui/budget-meter.js';
import { formatMoney } from '../utils/money.js';
import { t } from '../utils/i18n.js';

export function renderBudgetOverview() {
  const groups = state.groups
    .filter((g) => !g.closed && g.budgetCents)
    .map((g) => ({ group: g, ...budgetSummary(state, g.id) }))
    .sort((a, b) => b.ratio - a.ratio)
    .slice(0, 3);
  return `<section class="${panel}"><div class="mb-5 flex items-center justify-between gap-2"><h2 class="text-base font-semibold tracking-tight">${t('Budget overview')}</h2><a href="#groups" class="text-xs font-semibold text-violet-700 hover:underline dark:text-violet-300">View groups →</a></div><div class="space-y-5">${groups.map(({ group, budget, spent, ratio, status }) => `<div><div class="mb-2 flex items-start justify-between gap-2 text-sm"><span class="min-w-0 break-words font-medium">${escapeHTML(group.name)}</span><span class="shrink-0 text-xs font-semibold ${status === 'exceeded' ? 'text-rose-700 dark:text-rose-300' : status === 'warning' ? 'text-amber-700 dark:text-amber-300' : 'text-emerald-700 dark:text-emerald-300'}">${Math.round(ratio * 100)}%</span></div>${budgetMeter(ratio, status)}<p class="mt-2 text-xs text-slate-500 dark:text-slate-400">${formatMoney(spent, group.currency)} / ${formatMoney(budget, group.currency)}</p></div>`).join('') || empty('No budgets yet', 'Set a budget inside a group.')}</div></section>`;
}
