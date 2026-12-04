import { t } from '../utils/i18n.js';
import { inputClass, primary, secondary, danger } from '../config/constants.js';
import { escapeHTML } from '../utils/html.js';
export { escapeHTML } from '../utils/html.js';

export function button(label, action, id = '', kind = 'secondary', extra = '') {
  return `<button type="button" data-action="${escapeHTML(action)}" data-id="${escapeHTML(id)}" ${extra} class="${kind === 'primary' ? primary : kind === 'danger' ? danger : secondary}">${escapeHTML(t(label))}</button>`;
}

export function option(value, label, current) {
  return `<option value="${escapeHTML(value)}" ${value === current ? 'selected' : ''}>${escapeHTML(t(label))}</option>`;
}

export function field(label, name, value = '', type = 'text', extra = '') {
  return `<label class="block text-sm font-medium">${escapeHTML(t(label))}<input class="${inputClass} mt-1" name="${escapeHTML(name)}" type="${type}" value="${escapeHTML(value)}" ${extra}></label>`;
}

export function selectField(label, name, options) {
  return `<label class="block text-sm font-medium">${escapeHTML(t(label))}<select aria-label="${escapeHTML(t(label))}" name="${escapeHTML(name)}" class="${inputClass} mt-1">${options}</select></label>`;
}

export function empty(title, description) {
  return `<div class="rounded-2xl border border-dashed border-slate-300 dark:border-slate-600 p-10 text-center"><p class="font-semibold">${escapeHTML(t(title))}</p><p class="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">${escapeHTML(t(description))}</p></div>`;
}

export function heading(title, description, action = '') {
  return `<div class="mb-7 flex flex-wrap items-end justify-between gap-4"><div><p class="mb-2 text-[11px] font-semibold uppercase tracking-[.14em] text-slate-500 dark:text-slate-400">Workspace / SplitMate</p><h1 class="text-2xl font-bold tracking-tight sm:text-3xl">${escapeHTML(t(title))}</h1><p class="mt-2 text-sm text-slate-500 dark:text-slate-300">${escapeHTML(t(description))}</p></div>${action}</div>`;
}
