import { t } from '../utils/i18n.js';
import { preferences } from '../state/preferences.js';
import { renderAnalytics } from './analytics.js';
import * as M from '../model.js';
import { state } from '../state/session.js';
import { panel } from '../config/constants.js';
import { heading, button, empty } from '../ui/components.js';
import { groupTotal } from '../state/selectors.js';
import { metricCard } from '../ui/metric-card.js';
import { dashboardGroupRow } from '../ui/dashboard-group-row.js';
import { renderBudgetOverview } from './budget-overview.js';
import { renderRecentExpenses } from './recent-expenses.js';

export function renderDashboard() {
  const totals = state.groups.reduce((out, g) => {
    out[g.currency] = (out[g.currency] || 0) + groupTotal(g.id);
    return out;
  }, {});
  const outstanding = state.groups.reduce((out, g) => {
    out[g.currency] =
      (out[g.currency] || 0) +
      M.calculateBalances(state, g.id).reduce((sum, m) => sum + Math.max(0, m.cents), 0);
    return out;
  }, {});
  const totalValues = Object.entries(totals).map(([currency, cents]) =>
    M.formatMoney(cents, currency),
  );
  const balanceValues = Object.entries(outstanding).map(([currency, cents]) =>
    M.formatMoney(cents, currency),
  );
  const groupList = M.filterGroups(state.groups).slice(0, 3);
  return (
    heading(
      'Dashboard',
      'Overview of your groups, expenses and balances.',
      `<div class="flex items-center gap-2"><span class="dashboard-demo lg:hidden">${button('Load demo', 'load-demo')}</span>${button('Help', 'show-help')}</div>`,
    ) +
    `<section aria-label="Key metrics" class="mb-4 grid grid-cols-2 gap-3 lg:grid-cols-4">
    ${metricCard('Total expenses', totalValues.length ? totalValues : '—', 'wallet')}
    ${metricCard('Active groups', state.groups.filter((g) => !g.closed).length, 'groups', state.groups.length + ' total groups')}
    ${metricCard('Total members', state.members.length, 'check')}
    ${metricCard('Outstanding balances', balanceValues.length ? balanceValues : '—', 'balances')}
  </section>
  <div class="mb-4 grid items-stretch gap-4 lg:grid-cols-[minmax(0,1.65fr)_minmax(0,1fr)]">${preferences.showAnalytics ? renderAnalytics() : ''}${renderBudgetOverview()}</div>
  <div class="grid items-stretch gap-4 lg:grid-cols-2"><section class="${panel}"><div class="mb-2 flex items-center justify-between gap-2"><h2 class="text-base font-semibold tracking-tight">${t('Your groups')}</h2><a href="#groups" class="text-xs font-semibold text-violet-700 hover:underline dark:text-violet-300">View all →</a></div>${groupList.map(dashboardGroupRow).join('') || empty('No groups yet', 'Create your first group to get started.')}</section>${renderRecentExpenses()}</div>
  <section aria-label="Quick actions" class="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4"><div class="grid [&>button]:w-full">${button('＋ Add expense', 'choose-expense-group', '', 'primary')}</div><div class="grid [&>button]:w-full">${button('＋ New group', 'new-group')}</div><a href="#groups" class="flex min-h-10 items-center justify-center rounded-xl border border-slate-200 bg-white px-3 text-sm font-medium dark:border-[#343b50] dark:bg-[#171c2b]">Groups & schedules</a><details class="relative rounded-xl border border-slate-200 bg-white dark:border-[#343b50] dark:bg-[#171c2b]"><summary class="flex min-h-10 cursor-pointer items-center justify-center px-3 text-sm font-medium">Export report</summary><div class="absolute bottom-full end-0 z-20 mb-1 grid min-w-40 gap-1 rounded-xl border border-slate-200 bg-white p-2 shadow-lg dark:border-[#343b50] dark:bg-[#171c2b]">${button('Export PDF', 'export-report', 'pdf')}${button('Export CSV', 'export-report', 'csv')}${button('Export JSON', 'export-report', 'json')}</div></details></section>`
  );
}
