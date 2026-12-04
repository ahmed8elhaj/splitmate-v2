import { renderSettings } from './settings.js';
import { applyLocale, t } from '../utils/i18n.js';
import { destroyCharts, mountCharts } from './analytics.js';
import { state, selected, storageError } from '../state/session.js';
import { app } from '../ui/dom.js';
import { heading, empty, escapeHTML } from '../ui/components.js';
import { renderDashboard } from './dashboard.js';
import { renderGroups } from './groups.js';
import { renderGroupDetail } from './group-detail.js';
import { renderExpenses } from './expenses.js';
import { renderBalances } from './balances.js';

export function render() {
  destroyCharts();
  const page = location.hash.slice(1) || 'dashboard';
  app.classList.toggle('compact-dashboard', page === 'dashboard');
  let markup;
  const group = state.groups.find((g) => g.id === selected);
  if (page === 'groups') markup = group ? renderGroupDetail(group) : renderGroups();
  else if (page === 'expenses')
    markup = heading('Expenses', 'Search and review every shared purchase.') + renderExpenses();
  else if (page === 'balances')
    markup =
      heading('Balances', 'Review debts independently for each currency and group.') +
      `<div class="grid gap-5 lg:grid-cols-2">${state.groups.map(renderBalances).join('') || empty('No groups', 'Create a group to track balances.')}</div>`;
  else if (page === 'settings') markup = renderSettings();
  else markup = renderDashboard();
  const demoBanner = state.isDemo
    ? `<p class="mb-2 w-fit rounded-full border border-amber-300 bg-amber-50 px-2.5 py-1 text-[11px] font-medium text-amber-900 dark:border-amber-500/40 dark:bg-amber-500/10 dark:text-amber-200" role="note">${t('Demo workspace — fictional data')}</p>`
    : '';
  app.innerHTML =
    demoBanner +
    (storageError
      ? `<p role="alert" class="mb-4 rounded-lg bg-rose-100 p-4 text-rose-900">${escapeHTML(storageError)}</p>`
      : '') +
    markup;
  applyLocale();
  if (page === 'dashboard') mountCharts();
  document.querySelectorAll('#nav a').forEach((a) => {
    const active = a.hash === '#' + page;
    const label = a.querySelector('[data-i18n]');
    if (label) a.setAttribute('aria-label', label.textContent);
    a.classList.toggle('bg-violet-50', active);
    a.classList.toggle('text-violet-800', active);
    a.classList.toggle('dark:bg-violet-500/20', active);
    a.classList.toggle('dark:text-violet-200', active);
    a.classList.toggle('font-semibold', active);
    if (active) a.setAttribute('aria-current', 'page');
    else a.removeAttribute('aria-current');
  });
}
