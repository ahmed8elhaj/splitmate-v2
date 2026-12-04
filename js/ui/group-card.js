import { t } from '../utils/i18n.js';
import * as M from '../model.js';
import { state } from '../state/session.js';
import { panel } from '../config/constants.js';
import { escapeHTML, button } from '../ui/components.js';
import { groupTotal } from '../state/selectors.js';

export function groupCard(g) {
  return `<article class="${panel}"><div class="flex items-start justify-between gap-3"><div class="grid h-12 w-12 place-items-center rounded-xl bg-teal-50 text-lg font-bold text-teal-800">${escapeHTML(g.name.slice(0, 2).toUpperCase())}</div><span class="rounded-full px-3 py-1 text-xs font-semibold ${g.closed ? 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300' : 'bg-emerald-50 text-emerald-800'}">${t(g.closed ? 'Closed' : 'Active')}</span></div><h2 class="mt-4 text-xl font-bold">${escapeHTML(g.name)}</h2><p class="mt-1 min-h-5 text-sm text-slate-500 dark:text-slate-300 break-words">${escapeHTML(g.description || 'No description')}</p><div class="my-5 flex justify-between gap-2 border-y border-slate-100 dark:border-slate-700 py-4 text-sm"><span class="text-slate-500 dark:text-slate-300">${M.getMembers(state, g.id).length} members<br>${escapeHTML(g.date)}</span><strong class="text-end">${M.formatMoney(groupTotal(g.id), g.currency)}<span class="block text-xs font-normal text-slate-500 dark:text-slate-300">${t('Total spent')}</span></strong></div>${button('Open group', 'open-group', g.id, 'primary')}</article>`;
}
