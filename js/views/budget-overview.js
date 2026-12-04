import { state } from '../state/session.js';
import { panel } from '../config/constants.js';
import { escapeHTML, empty } from '../ui/components.js';
import { budgetSummary } from '../services/budgets.js';
import { budgetMeter } from '../ui/budget-meter.js';
import { formatMoney } from '../utils/money.js';
import { t } from '../utils/i18n.js';

export function renderBudgetOverview() {
  const currencies = new Map();
  for (const group of state.groups.filter((g) => !g.closed && g.budgetCents)) {
    const summary = budgetSummary(state, group.id);
    const total = currencies.get(group.currency) || { budget: 0, spent: 0 };
    total.budget += summary.budget;
    total.spent += summary.spent;
    currencies.set(group.currency, total);
  }
  return `<section class="${panel}"><div class="mb-2 flex items-center justify-between gap-2"><h2 class="text-base font-semibold tracking-tight">${t('Budget overview')}</h2><a href="#groups" class="text-xs font-semibold text-violet-700 hover:underline dark:text-violet-300">View groups →</a></div><div class="space-y-2">${
    [...currencies]
      .map(([currency, { budget, spent }]) => {
        const ratio = spent / budget;
        const status = ratio >= 1 ? 'exceeded' : ratio >= 0.8 ? 'warning' : 'ok';
        return `<div><div class="mb-1 flex items-center justify-between gap-2 text-xs"><span class="font-medium text-slate-600 dark:text-slate-300">${escapeHTML(currency)} budget</span><strong class="tabular-nums">${formatMoney(budget, currency)}</strong></div>${budgetMeter(ratio, status)}<div class="mt-1 flex items-center justify-between gap-2 text-xs"><span class="text-slate-500 dark:text-slate-400">${formatMoney(spent, currency)} spent</span><span class="font-semibold ${status === 'exceeded' ? 'text-rose-700 dark:text-rose-300' : 'text-teal-700 dark:text-teal-300'}">${Math.round(ratio * 100)}%</span></div><p class="text-xs text-slate-500 dark:text-slate-400">${formatMoney(Math.abs(budget - spent), currency)} ${budget >= spent ? 'remaining' : 'over budget'}</p></div>`;
      })
      .join('') || empty('No budgets yet', 'Set a budget inside a group.')
  }</div></section>`;
}
