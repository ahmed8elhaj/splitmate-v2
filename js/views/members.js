import * as M from '../model.js';
import { state } from '../state/session.js';
import { panel } from '../config/constants.js';
import { button, empty, escapeHTML } from '../ui/components.js';

export function renderMembers(g) {
  return `<section class="${panel}"><div class="mb-4 flex flex-wrap items-center justify-between gap-3"><h2 class="text-xl font-bold">Members</h2>${g.closed ? '' : button('＋ Add member', 'new-member', g.id, 'primary')}</div>${
    M.getMembers(state, g.id)
      .map(
        (m) =>
          `<div class="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 dark:border-slate-700 py-3 last:border-0"><span class="font-medium">${escapeHTML(m.name)}</span><div>${g.closed ? '' : button('Member report', 'member-report', m.id) + button('Edit', 'edit-member', m.id) + button('Delete', 'delete-member', m.id, 'danger')}</div></div>`,
      )
      .join('') || empty('No members', 'Add your first group member.')
  }</section>`;
}
