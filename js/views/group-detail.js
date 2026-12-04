import { renderBudget, renderSchedules } from './group-tools.js';
import * as M from '../model.js';
import { state } from '../state/session.js';
import { panel } from '../config/constants.js';
import { button, heading } from '../ui/components.js';
import { groupTotal } from '../state/selectors.js';
import { renderExpenses } from './expenses.js';
import { renderMembers } from './members.js';
import { renderBalances } from './balances.js';

export function renderGroupDetail(g) {
  return `${button('← All groups', 'back')}<div class="mt-5">${heading(g.name, g.description || 'Manage your shared expenses', `<div class="flex flex-wrap gap-2">${g.closed ? '' : button('Edit group', 'edit-group', g.id)}${button(g.closed ? 'Reopen' : 'Close group', 'toggle-group', g.id)}${button('Delete group', 'delete-group', g.id, 'danger')}</div>`)}</div><div class="mb-6 grid gap-3 sm:grid-cols-3">${[
    ['Total spent', M.formatMoney(groupTotal(g.id), g.currency)],
    ['Members', M.getMembers(state, g.id).length],
    ['Status', g.closed ? 'Closed' : 'Active'],
  ]
    .map(
      ([l, v]) =>
        `<div class="${panel}"><p class="text-sm text-slate-500 dark:text-slate-300">${l}</p><p class="mt-2 text-xl font-bold">${v}</p></div>`,
    )
    .join(
      '',
    )}</div><div class="grid items-start gap-5 xl:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]"><div class="min-w-0 space-y-5">${renderExpenses(g)}${renderBalances(g)}</div><div class="min-w-0 space-y-5">${renderBudget(g)}${renderMembers(g)}${renderSchedules(g)}</div></div>`;
}
