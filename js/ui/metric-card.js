import { icon } from './icons.js';
import { escapeHTML } from '../utils/html.js';
import { t } from '../utils/i18n.js';

/** Compact dashboard metric with a consistent visual hierarchy. */
export function metricCard(label, value, symbol, detail = '') {
  return `<article class="min-w-0 rounded-2xl border border-slate-200 bg-white p-3.5 dark:border-slate-800 dark:bg-slate-900 sm:p-5"><div class="flex items-center justify-between gap-2"><p class="text-xs font-medium text-slate-600 dark:text-slate-300 sm:text-sm">${escapeHTML(t(label))}</p><span class="rounded-lg bg-teal-50 p-2 text-teal-700 dark:bg-teal-950 dark:text-teal-300">${icon(symbol, 'h-4 w-4')}</span></div><p class="mt-3 text-2xl font-bold tabular-nums tracking-tight sm:text-3xl">${escapeHTML(value)}</p>${detail ? `<p class="mt-1 text-xs text-slate-500 dark:text-slate-400">${escapeHTML(detail)}</p>` : ''}</article>`;
}
