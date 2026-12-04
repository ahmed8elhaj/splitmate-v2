import { preferences } from '../state/preferences.js';
import { t } from '../utils/i18n.js';
import * as M from '../model.js';
import { state, setEditor, setPaymentPair } from '../state/session.js';
import { dialog, fields, error } from '../ui/dom.js';
import { categories } from '../config/constants.js';
import { field, selectField, option, escapeHTML } from '../ui/components.js';
import { memberName } from '../state/selectors.js';

export function openEditor(title, markup, action, id = '') {
  setEditor(action, id);
  document.querySelector('#dialog-title').textContent = t(title);
  fields.innerHTML = markup;
  error.textContent = '';
  dialog.showModal();
}

export function openGroupEditor(id = '') {
  const g = id ? M.getGroup(state, id) : {};
  openEditor(
    id ? 'Edit group' : 'Create group',
    field('Group name', 'name', g.name, 'text', 'required maxlength="80"') +
      field('Description', 'description', g.description, 'text', 'maxlength="300"') +
      selectField(
        'Currency',
        'currency',
        ['MAD', 'EUR', 'USD', 'GBP']
          .map((c) => option(c, c, g.currency || preferences.defaultCurrency))
          .join(''),
      ) +
      field('Date', 'date', g.date || new Date().toISOString().slice(0, 10), 'date', 'required'),
    id ? 'edit-group' : 'new-group',
    id,
  );
}

export function openMemberEditor(groupId, id = '') {
  const m = state.members.find((m) => m.id === id);
  openEditor(
    id ? 'Edit member' : 'Add member',
    field('Name', 'name', m?.name, 'text', 'required maxlength="80"'),
    id ? 'edit-member' : 'new-member',
    id || groupId,
  );
}

export function openExpenseEditor(groupId, id = '') {
  const e = state.expenses.find((e) => e.id === id);
  const members = M.getMembers(state, groupId);
  if (!members.length) throw new Error('Add members before creating an expense.');
  openEditor(
    id ? 'Edit expense' : 'Add expense',
    field('Title', 'title', e?.title, 'text', 'required maxlength="100"') +
      field(
        'Amount',
        'amount',
        e ? e.cents / 100 : '',
        'number',
        'required min="0.01" step="0.01"',
      ) +
      field('Date', 'date', e?.date || new Date().toISOString().slice(0, 10), 'date', 'required') +
      selectField(
        'Category',
        'category',
        categories.map((c) => option(c, c, e?.category || 'Food')).join(''),
      ) +
      selectField(
        'Paid by',
        'paidBy',
        members.map((m) => option(m.id, m.name, e?.paidBy)).join(''),
      ) +
      selectField(
        'Split method',
        'splitType',
        [
          ['equal', 'Equal'],
          ['percentage', 'Percentage'],
          ['custom', 'Custom amount'],
        ]
          .map(([value, label]) => option(value, label, e?.splitType || 'equal'))
          .join(''),
      ) +
      `<p class="text-xs text-slate-500 dark:text-slate-300">For percentage or custom splits, enter values beside selected members (total 100% or the exact amount). Leave blank for equal splits.</p><fieldset><legend class="mb-2 text-sm font-medium">Participants and shares</legend><div class="max-h-32 space-y-2 overflow-auto">${members.map((m) => `<label class="flex items-center gap-2 text-sm"><input type="checkbox" name="participants" value="${escapeHTML(m.id)}" class="h-4 w-4 accent-violet-700" ${!e || e.participants.includes(m.id) ? 'checked' : ''}>${escapeHTML(m.name)}</label><label class="block text-xs text-slate-600 dark:text-slate-300">Share for ${escapeHTML(m.name)}<input class="w-full rounded-lg border border-slate-300 dark:border-slate-600 px-2 py-1" type="number" min="0" step="0.01" name="share-${escapeHTML(m.id)}" value="${escapeHTML(e?.splitValues?.[m.id] ?? '')}"></label>`).join('')}</div></fieldset>`,
    id ? 'edit-expense' : 'new-expense',
    id || groupId,
  );
}

export function openPaymentEditor(groupId, from, to, cents) {
  setPaymentPair({ from, to });
  openEditor(
    'Record settlement',
    `<p class="text-sm text-slate-600 dark:text-slate-300">${escapeHTML(memberName(from))} pays ${escapeHTML(memberName(to))}. You can settle all or part of the amount.</p>` +
      field(
        'Amount',
        'amount',
        cents / 100,
        'number',
        `required min="0.01" max="${cents / 100}" step="0.01"`,
      ),
    'settle',
    groupId,
  );
}

export function closeEditor() {
  dialog.close();
}

/** Pick an existing group before adding a new expense from the dashboard. */
export function openExpenseGroupPicker() {
  const groups = state.groups.filter((g) => !g.closed && M.getMembers(state, g.id).length);
  if (!groups.length) throw new Error('Create an active group and add members first.');
  openEditor(
    'Add expense',
    selectField('Group', 'groupId', groups.map((g) => option(g.id, g.name, '')).join('')),
    'choose-expense-group',
  );
}
