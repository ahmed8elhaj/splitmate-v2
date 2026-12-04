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
      'Your shared expenses',
      'Overview of your groups, expenses and balances.',
      `<div class="flex flex-wrap gap-2">${button('Load demo', 'load-demo')}${button('＋ New group', 'new-group')}${button('＋ Add expense', 'choose-expense-group', '', 'primary')}</div>`,
    ) +
    `<section aria-label="Key metrics" class="mb-5 grid grid-cols-2 gap-3 xl:grid-cols-4">
    ${metricCard('Total spending by currency', totalValues.length ? totalValues : '—', 'wallet', 'Currencies kept separate')}
    ${metricCard('Active groups', state.groups.filter((g) => !g.closed).length, 'groups', state.groups.length + ' total groups')}
    ${metricCard('Members', state.members.length, 'check', 'Across all groups')}
    ${metricCard('Outstanding balances', balanceValues.length ? balanceValues : '—', 'balances', 'All unsettled debts')}
  </section>
  <div class="mb-5 grid items-start gap-5 xl:grid-cols-[minmax(0,1.65fr)_minmax(0,1fr)]">${preferences.showAnalytics ? renderAnalytics() : ''}${renderBudgetOverview()}</div>
  <div class="grid items-start gap-5 xl:grid-cols-2"><section class="${panel}"><div class="mb-2 flex items-center justify-between gap-2"><h2 class="text-base font-semibold tracking-tight">${t('Recent groups')}</h2><a href="#groups" class="text-xs font-semibold text-violet-700 hover:underline dark:text-violet-300">View all →</a></div>${groupList.map(dashboardGroupRow).join('') || empty('No groups yet', 'Create your first group to get started.')}</section>${renderRecentExpenses()}</div>
  <section class="mt-5 flex flex-wrap items-center gap-2"><span class="me-auto text-xs font-medium text-slate-500 dark:text-slate-400">Download your records</span>${button('Export PDF', 'export-report', 'pdf')}${button('Export CSV', 'export-report', 'csv')}${button('Export JSON', 'export-report', 'json')}${button('Help', 'show-help')}</section>`
  );
}
