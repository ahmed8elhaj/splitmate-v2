import * as M from '../model.js';
import { state, gf } from '../state/session.js';
import { panel, inputClass } from '../config/constants.js';
import { heading, button, option, empty, escapeHTML } from '../ui/components.js';
import { groupCard } from '../ui/group-card.js';

export function renderGroups() {
  const groups = M.filterGroups(state.groups, gf);
  return (
    heading(
      'My groups',
      'Manage trips, households and shared projects.',
      button('＋ New group', 'new-group', '', 'primary'),
    ) +
    `<section class="mb-5 ${panel} grid gap-3 sm:grid-cols-3"><label class="text-sm font-medium">Search<input id="group-query" class="${inputClass} mt-1" value="${escapeHTML(gf.query)}" placeholder="Search groups"></label><label class="text-sm font-medium">Status<select id="group-status" class="${inputClass} mt-1">${['all', 'active', 'closed'].map((v) => option(v, v, gf.status)).join('')}</select></label><label class="text-sm font-medium">Sort<select id="group-sort" class="${inputClass} mt-1">${option('recent', 'Newest first', gf.sort)}${option('name', 'Name A–Z', gf.sort)}</select></label></section><p class="mb-3 text-sm text-slate-500 dark:text-slate-300">${groups.length} group(s)</p><section class="grid gap-4 md:grid-cols-2 xl:grid-cols-3">${groups.map(groupCard).join('') || empty('No matching groups', 'Create a group or change your filters.')}</section>`
  );
}
