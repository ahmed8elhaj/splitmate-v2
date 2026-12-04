import * as M from '../model.js';
import { state } from '../state/session.js';
import { panel } from '../config/constants.js';
import { button, empty, escapeHTML } from '../ui/components.js';

export function renderMembers(g) {
  return `<section class="${panel}"><div class="mb-4 flex flex-wrap items-center justify-between gap-3"><h2 class="text-lg font-bold tracking-tight">Members</h2>${g.closed ? '' : button('＋ Add member', 'new-member', g.id, 'primary')}</div>${
    M.getMembers(state, g.id)
      .map(
        (m) =>
          `<div class="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 dark:border-[#343b50] py-3 last:border-0"><span class="flex min-w-0 items-center gap-2 text-sm font-semibold"><span class="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-violet-50 text-xs font-bold text-violet-800 dark:bg-violet-950 dark:text-violet-200" aria-hidden="true">${escapeHTML(m.name.slice(0, 1).toUpperCase())}</span><span class="break-words">${escapeHTML(m.name)}</span></span><div class="flex flex-wrap gap-1">${g.closed ? '' : button('Member report', 'member-report', m.id) + button('Edit', 'edit-member', m.id) + button('Delete', 'delete-member', m.id, 'danger')}</div></div>`,
      )
      .join('') || empty('No members', 'Add your first group member.')
  }</section>`;
}
