import { icon } from './icons.js';
import { escapeHTML } from '../utils/html.js';
import { t } from '../utils/i18n.js';
import { panel } from '../config/constants.js';

/** Financial metric with one or more currency-separated values. */
export function metricCard(label, value, symbol, detail = '') {
  const values = Array.isArray(value) ? value : [value];
  const tones = {
    wallet: 'bg-violet-100 text-violet-700 dark:bg-violet-500/20 dark:text-violet-300',
    groups: 'bg-blue-100 text-blue-700 dark:bg-blue-500/20 dark:text-blue-300',
    check: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300',
    balances: 'bg-rose-100 text-rose-700 dark:bg-rose-500/20 dark:text-rose-300',
  };
  return `<article class="${panel} !p-3"><div class="flex items-start gap-2.5 sm:gap-3"><span class="flex h-9 w-9 shrink-0 items-center justify-center rounded-full sm:h-10 sm:w-10 ${tones[symbol] || tones.wallet}">${icon(symbol, 'h-5 w-5')}</span><div class="min-w-0 flex-1"><p class="text-xs font-medium text-slate-600 dark:text-slate-300">${escapeHTML(t(label))}</p>${values.map((v, i) => `<p class="mt-1 break-words font-bold tabular-nums tracking-tight ${i === 0 ? 'text-lg sm:text-xl' : 'text-xs text-slate-600 dark:text-slate-300'}">${escapeHTML(v)}</p>`).join('')}${detail ? `<p class="mt-1 text-[11px] text-slate-500 dark:text-slate-400">${escapeHTML(detail)}</p>` : ''}</div></div></article>`;
}
