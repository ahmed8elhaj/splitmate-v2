import { icon } from './icons.js';
import { escapeHTML } from '../utils/html.js';
import { t } from '../utils/i18n.js';
import { panel } from '../config/constants.js';

/** Financial metric with one or more currency-separated values. */
export function metricCard(label, value, symbol, detail = '') {
  const values = Array.isArray(value) ? value : [value];
  return `<article class="${panel} flex flex-col gap-3 sm:gap-4"><div class="flex items-center gap-2.5"><span class="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-violet-100 text-violet-700 dark:bg-violet-500/15 dark:text-violet-300">${icon(symbol, 'h-5 w-5')}</span><p class="text-xs font-medium text-slate-600 dark:text-slate-300 sm:text-sm">${escapeHTML(t(label))}</p></div><div class="flex flex-wrap items-baseline gap-x-3 gap-y-1">${values.map((v, i) => `<p class="break-words font-bold tabular-nums tracking-tight ${i === 0 ? 'text-xl sm:text-2xl' : 'text-sm text-slate-600 dark:text-slate-300'}">${escapeHTML(v)}</p>`).join('')}</div>${detail ? `<p class="text-xs text-slate-500 dark:text-slate-400">${escapeHTML(detail)}</p>` : ''}</article>`;
}
