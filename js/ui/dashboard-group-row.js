import { t } from '../utils/i18n.js';
import { state } from '../state/session.js';
import { getMembers } from '../services/members.js';
import { budgetSummary } from '../services/budgets.js';
import { formatMoney } from '../utils/money.js';
import { escapeHTML, button } from './components.js';
import { budgetMeter } from './budget-meter.js';
import { icon } from './icons.js';

export function dashboardGroupRow(g) {
  const b = budgetSummary(state, g.id);
  const members = getMembers(state, g.id).length;
  return `<article class="border-b border-slate-200 py-4 last:border-0 dark:border-slate-800"><div class="flex items-center gap-3"><span class="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-violet-100 text-violet-700 dark:bg-violet-500/15 dark:text-violet-300">${icon('groups')}</span><div class="min-w-0 flex-1"><h3 class="break-words text-sm font-semibold">${escapeHTML(g.name)}</h3><p class="mt-1 text-xs text-slate-500 dark:text-slate-400">${members} ${t('Members').toLowerCase()} · ${formatMoney(b.spent, g.currency)}</p></div>${button('Open group', 'open-group', g.id)}</div>${b.budget ? `<div class="mt-3 flex items-center gap-3"><div class="flex-1">${budgetMeter(b.ratio, b.status)}</div><span class="text-xs tabular-nums text-slate-600 dark:text-slate-300">${Math.round(b.ratio * 100)}%</span></div>` : ''}</article>`;
}
