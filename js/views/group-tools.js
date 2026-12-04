import { budgetSummary } from '../services/budgets.js';
import { formatMoney } from '../utils/money.js';
import { button, escapeHTML } from '../ui/components.js';
import { state } from '../state/session.js';
import { t } from '../utils/i18n.js';

export function renderBudget(group) {
  const b = budgetSummary(state, group.id);
  const status =
    b.status === 'exceeded'
      ? 'Budget reached or exceeded'
      : b.status === 'warning'
        ? '80% of budget reached'
        : 'Within budget';
  return `<section class="min-w-0 rounded-2xl border border-slate-200 bg-white p-4 dark:bg-slate-900 dark:border-slate-800 sm:p-5"><div class="flex flex-wrap justify-between gap-2"><h2 class="text-lg font-bold tracking-tight">${t('Budget')}</h2>${group.closed ? '' : button('Set budget', 'budget', group.id)}</div>${b.budget ? `<p class="mt-2">${formatMoney(b.spent, group.currency)} / ${formatMoney(b.budget, group.currency)}</p><progress class="my-3 h-2 w-full ${b.status === 'exceeded' ? 'accent-rose-600' : b.status === 'warning' ? 'accent-amber-600' : 'accent-teal-700'}" aria-label="Budget usage" value="${Math.min(b.ratio, 1)}" max="1"></progress><p class="text-sm ${b.status === 'exceeded' ? 'text-rose-700 dark:text-rose-300' : 'text-slate-600 dark:text-slate-300'}">${escapeHTML(status)} · ${formatMoney(b.remaining, group.currency)} remaining</p>` : '<p class="mt-2 text-sm">No budget set.</p>'}</section>`;
}

export function renderSchedules(group) {
  const rules = (state.recurring || []).filter((r) => r.groupId === group.id);
  return `<section class="min-w-0 rounded-2xl border border-slate-200 bg-white p-4 dark:bg-slate-900 dark:border-slate-800 sm:p-5"><div class="flex flex-wrap justify-between gap-2"><h2 class="font-bold">${t('Recurring expenses')}</h2>${group.closed ? '' : button('Generate due expenses', 'generate-due')}</div>${rules.map((r) => `<div class="flex flex-wrap justify-between gap-2 border-b border-slate-200 py-2 dark:border-slate-700"><span>${escapeHTML(r.template.title)} · ${escapeHTML(r.frequency)} · ${escapeHTML(r.nextDate)}</span>${button('Remove schedule', 'remove-schedule', r.id, 'danger')}</div>`).join('') || '<p class="mt-2 text-sm">Schedule an existing expense to repeat weekly or monthly.</p>'}</section>`;
}
