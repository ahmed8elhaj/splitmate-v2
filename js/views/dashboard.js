import { t } from '../utils/i18n.js';
import { preferences } from '../state/preferences.js';
import { renderAnalytics } from './analytics.js';
import * as M from '../model.js';
import { state } from '../state/session.js';
import { panel } from '../config/constants.js';
import { heading, button, empty, escapeHTML } from '../ui/components.js';
import { groupTotal } from '../state/selectors.js';
import { groupCard } from '../ui/group-card.js';
import { metricCard } from '../ui/metric-card.js';
import { icon } from '../ui/icons.js';
import { memberName } from '../state/selectors.js';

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
  const recent = [...state.expenses].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 5);
  const groupList = M.filterGroups(state.groups).slice(0, 3);
  return (
    heading(
      'Your shared expenses',
      'A clear view of your groups, spending and settlements.',
      `<div class="flex flex-wrap gap-2">${button('Load demo', 'load-demo')}${button('＋ New group', 'new-group', '', 'primary')}</div>`,
    ) +
    `<section class="mb-5 grid gap-4 md:grid-cols-[1.4fr_1fr]">
      <article class="relative overflow-hidden rounded-3xl bg-slate-950 p-5 text-white sm:p-7"><div class="absolute -end-12 -top-20 h-52 w-52 rounded-full border-[34px] border-teal-400/10" aria-hidden="true"></div><div class="relative"><div class="flex items-center gap-2 text-sm text-teal-200">${icon('wallet')} ${t('Total spending by currency')}</div><div class="mt-4 flex flex-wrap items-baseline gap-x-6 gap-y-2">${
        Object.entries(totals)
          .map(
            ([currency, cents]) =>
              `<div><p class="text-xs font-semibold uppercase tracking-widest text-slate-300">${currency}</p><p class="mt-1 break-words text-3xl font-bold tabular-nums tracking-tight sm:text-4xl">${M.formatMoney(cents, currency)}</p></div>`,
          )
          .join('') || '<p class="text-4xl font-bold">—</p>'
      }</div><p class="mt-4 text-xs text-slate-300">Combined spending, kept separate by currency.</p></div></article>
      <article class="${panel} flex flex-col justify-center"><div class="flex items-center gap-2 text-sm font-semibold text-slate-600 dark:text-slate-300">${icon('balances')} Outstanding balances</div><div class="mt-3 flex flex-wrap gap-x-5 gap-y-1">${
        Object.entries(outstanding)
          .map(
            ([currency, cents]) =>
              `<span class="text-2xl font-bold tracking-tight tabular-nums text-teal-700 dark:text-teal-300">${M.formatMoney(cents, currency)}</span>`,
          )
          .join('') || '<span class="text-2xl font-bold">—</span>'
      }</div><a href="#balances" class="mt-4 inline-flex w-fit items-center gap-2 text-sm font-semibold text-teal-700 hover:underline dark:text-teal-300">View balances ${icon('arrow', 'h-4 w-4')}</a></article>
    </section>
    <section aria-label="Key metrics" class="mb-8 grid grid-cols-2 gap-3 xl:grid-cols-4">${[
      ['Groups', state.groups.length, 'dashboard'],
      ['Active groups', state.groups.filter((g) => !g.closed).length, 'check'],
      ['Expenses', state.expenses.length, 'expenses'],
      ['Members', state.members.length, 'groups'],
    ]
      .map(([label, value, symbol]) => metricCard(label, value, symbol))
      .join('')}</section>
    <div class="mb-4 flex items-center justify-between gap-3"><h2 class="text-lg font-bold tracking-tight">${t('Recent groups')}</h2><a href="#groups" class="text-sm font-semibold text-teal-700 hover:underline dark:text-teal-300">View all groups</a></div>
    <section class="mb-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">${groupList.map(groupCard).join('') || empty('No groups yet', 'Create your first group to get started.')}</section>
    ${preferences.showAnalytics ? renderAnalytics() : ''}
    <section class="${panel} mt-8"><div class="mb-3 flex items-center justify-between gap-3"><h2 class="text-lg font-bold">Recent expenses</h2><a href="#expenses" class="text-sm font-semibold text-teal-700 hover:underline dark:text-teal-300">View all</a></div>${
      recent
        .map((e) => {
          const g = M.getGroup(state, e.groupId);
          return `<div class="flex items-center gap-3 border-b border-slate-100 py-3 last:border-0 dark:border-slate-800"><span class="rounded-xl bg-slate-100 p-2.5 text-slate-600 dark:bg-slate-800 dark:text-slate-300">${icon('expenses')}</span><div class="min-w-0 flex-1"><p class="truncate text-sm font-semibold">${escapeHTML(e.title)}</p><p class="truncate text-xs text-slate-500 dark:text-slate-400">${escapeHTML(g.name)} · ${escapeHTML(memberName(e.paidBy))}</p></div><strong class="shrink-0 text-sm tabular-nums">${M.formatMoney(e.cents, g.currency)}</strong></div>`;
        })
        .join('') || empty('No expenses found', 'Add your first shared expense.')
    }</section>
    <section class="mt-5 flex flex-wrap items-center gap-2"><span class="me-auto text-xs font-medium text-slate-500 dark:text-slate-400">Download your records</span>${button('Export PDF', 'export-report', 'pdf')}${button('Export CSV', 'export-report', 'csv')}${button('Export JSON', 'export-report', 'json')}${button('Help', 'show-help')}</section>`
  );
}
