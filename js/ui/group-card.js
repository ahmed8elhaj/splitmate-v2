import { budgetMeter } from './budget-meter.js';
import { t } from '../utils/i18n.js';
import * as M from '../model.js';
import { state } from '../state/session.js';
import { panel } from '../config/constants.js';
import { escapeHTML, button } from '../ui/components.js';
import { budgetSummary } from '../services/budgets.js';
import { icon } from './icons.js';

export function groupCard(g) {
  const b = budgetSummary(state, g.id);
  const members = M.getMembers(state, g.id);
  const status = g.closed ? 'Closed' : 'Active';
  return `<article class="${panel} flex flex-col transition hover:border-violet-300 dark:hover:border-violet-800"><div class="flex items-center justify-between gap-3"><div class="flex h-11 w-11 items-center justify-center rounded-xl bg-violet-50 font-bold text-violet-800 dark:bg-violet-950 dark:text-violet-200">${escapeHTML(g.name.slice(0, 2).toUpperCase())}</div><span class="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ${g.closed ? 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300' : 'bg-emerald-50 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-200'}"><span class="h-1.5 w-1.5 rounded-full bg-current"></span>${t(status)}</span></div>
    <h2 class="mt-4 break-words text-base font-bold tracking-tight sm:text-lg">${escapeHTML(g.name)}</h2><p class="mt-1 line-clamp-2 min-h-8 break-words text-xs leading-relaxed text-slate-500 dark:text-slate-400">${escapeHTML(g.description || 'No description')}</p>
    <div class="my-4 flex items-end justify-between gap-2"><div><p class="text-xs text-slate-500 dark:text-slate-400">${t('Total spent')}</p><p class="mt-1 break-words text-xl font-bold tracking-tight tabular-nums">${M.formatMoney(b.spent, g.currency)}</p></div><div class="flex -space-x-1 rtl:space-x-reverse" aria-label="${members.length} members">${members
      .slice(0, 4)
      .map(
        (m) =>
          `<span aria-hidden="true" class="grid h-7 w-7 place-items-center rounded-full border-2 border-white bg-slate-100 text-[10px] font-bold text-slate-700 dark:border-slate-900 dark:bg-slate-800 dark:text-slate-200">${escapeHTML(m.name.slice(0, 1).toUpperCase())}</span>`,
      )
      .join('')}</div></div>
    ${b.budget ? `<div class="mb-4"><div class="mb-1.5 flex justify-between gap-2 text-xs text-slate-600 dark:text-slate-300"><span>${t('Budget')}</span><span class="font-semibold ${b.status === 'exceeded' ? 'text-rose-700 dark:text-rose-300' : b.status === 'warning' ? 'text-amber-700 dark:text-amber-300' : 'text-violet-700 dark:text-violet-300'}">${Math.round(b.ratio * 100)}%</span></div>${budgetMeter(b.ratio, b.status)}</div>` : '<div class="mb-4 text-xs text-slate-500 dark:text-slate-400">No budget set.</div>'}
    <div class="mt-auto flex items-center justify-between gap-2 border-t border-slate-100 pt-3 dark:border-[#292f42]"><span class="flex items-center gap-1 text-xs text-slate-500 dark:text-slate-400">${icon('groups', 'h-4 w-4')}${members.length}</span>${button('Open group', 'open-group', g.id)}</div></article>`;
}
