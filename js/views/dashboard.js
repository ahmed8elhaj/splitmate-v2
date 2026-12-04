import { t } from '../utils/i18n.js';
import { preferences } from '../state/preferences.js';
import { renderAnalytics } from './analytics.js';
import * as M from '../model.js';
import { state } from '../state/session.js';
import { panel } from '../config/constants.js';
import { heading, button, empty } from '../ui/components.js';
import { groupTotal } from '../state/selectors.js';
import { groupCard } from '../ui/group-card.js';

export function renderDashboard() {
  const totals = state.groups.reduce((out, g) => {
    out[g.currency] = (out[g.currency] || 0) + groupTotal(g.id);
    return out;
  }, {});
  return (
    heading(
      'Your shared expenses',
      'Keep every group, payment and balance organized.',
      `<div class="flex flex-wrap gap-2">${button('＋ New group', 'new-group', '', 'primary')}${button('Export PDF', 'export-report', 'pdf')}${button('Export CSV', 'export-report', 'csv')}${button('Export JSON', 'export-report', 'json')}</div>`,
    ) +
    `<section class="mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">${[
      ['Groups', state.groups.length],
      ['Active groups', state.groups.filter((g) => !g.closed).length],
      ['Expenses', state.expenses.length],
      ['Members', state.members.length],
    ]
      .map(
        ([label, value]) =>
          `<article class="${panel}"><p class="text-sm text-slate-500 dark:text-slate-300">${t(label)}</p><p class="mt-3 text-3xl font-bold">${value}</p></article>`,
      )
      .join(
        '',
      )}</section><section class="mb-8 ${panel}"><p class="text-sm font-medium text-slate-500 dark:text-slate-300">${t('Total spending by currency')}</p><div class="mt-3 flex flex-wrap gap-4">${
      Object.entries(totals)
        .map(
          ([currency, cents]) =>
            `<strong class="text-2xl">${M.formatMoney(cents, currency)}</strong>`,
        )
        .join('') || t('No spending yet')
    }</div></section>${preferences.showAnalytics ? renderAnalytics() : ''}<h2 class="mb-4 text-xl font-bold">${t('Recent groups')}</h2><section class="grid gap-4 md:grid-cols-2 xl:grid-cols-3">${M.filterGroups(state.groups).slice(0, 3).map(groupCard).join('') || empty('No groups yet', 'Create your first group to get started.') + `<div class="flex flex-wrap items-start gap-2">${button('Help', 'show-help')}${button('Load demo', 'load-demo')}</div>`}</section>`
  );
}
