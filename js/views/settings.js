import { preferences } from '../state/preferences.js';
import { state } from '../state/session.js';
import { historyAvailability } from '../state/history.js';
import { button, heading, selectField, option, escapeHTML } from '../ui/components.js';
import { t } from '../utils/i18n.js';
import { panel } from '../config/constants.js';

export function renderSettings() {
  const availability = historyAvailability();
  return (
    heading('Settings', 'Manage your workspace and local data.') +
    `<div class="grid items-start gap-5 xl:grid-cols-2"><section class="${panel}"><h2 class="mb-4 text-lg font-bold">${t('Preferences')}</h2><form id="preferences-form" class="space-y-4">${selectField(
      'Language',
      'language',
      [
        ['en', 'English'],
        ['fr', 'Français'],
        ['ar', 'العربية'],
      ]
        .map(([v, l]) => option(v, l, preferences.language))
        .join(''),
    )}${selectField('Default currency', 'defaultCurrency', ['MAD', 'EUR', 'USD', 'GBP'].map((v) => option(v, v, preferences.defaultCurrency)).join(''))}<label class="flex items-center gap-2"><input name="showAnalytics" type="checkbox" class="h-4 w-4 accent-violet-700" ${preferences.showAnalytics ? 'checked' : ''}>${t('Show analytics')}</label><button class="rounded-lg bg-violet-700 px-4 py-2 text-white">${t('Save preferences')}</button></form></section>
  <section class="${panel}"><h2 class="mb-4 text-lg font-bold">${t('Data and backup')}</h2><div class="flex flex-wrap gap-2">${button('Export JSON', 'export-report', 'json')}${button('Import JSON', 'import-backup')}${button('Load demo', 'load-demo')}${button('Help', 'show-help')}</div><p class="mt-3 text-sm text-slate-600 dark:text-slate-300">Backups include financial records, not attached receipt files. Import replaces the workspace after confirmation.</p></section>
  <section class="xl:col-span-2 ${panel}"><h2 class="mb-4 text-lg font-bold">${t('Activity log')}</h2><div class="mb-4 flex gap-2">${button('Undo', 'undo', '', 'secondary', availability.undo ? '' : 'disabled')}${button('Redo', 'redo', '', 'secondary', availability.redo ? '' : 'disabled')}</div><p class="mb-3 text-sm text-slate-500 dark:text-slate-300">Undo/redo lasts for this session; receipt files and preferences are not included.</p><ul class="space-y-2">${
    (state.activity || [])
      .slice()
      .reverse()
      .map(
        (a) =>
          `<li class="flex flex-wrap justify-between gap-2 border-b border-slate-200 py-2 dark:border-[#343b50]"><span>${escapeHTML(a.action)}</span><time>${escapeHTML(a.date.slice(0, 16).replace('T', ' '))}</time></li>`,
      )
      .join('') || '<li>No activity yet.</li>'
  }</ul></section></div>`
  );
}
