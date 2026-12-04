import { openEditor } from '../ui/dialogs.js';
import { field, selectField, option } from '../ui/components.js';
import { state } from '../state/session.js';

export function openBudgetEditor(id) {
  const group = state.groups.find(g=>g.id===id);
  openEditor('Set budget',field('Budget','amount',group?.budgetCents ? group.budgetCents/100 : '', 'number','min="0" step="0.01"')+'<p class="text-sm">Leave blank or enter zero to remove the budget.</p>','budget',id);
}

export function openScheduleEditor(id) {
  openEditor('Schedule expense',selectField('Frequency','frequency',[['weekly','Weekly'],['monthly','Monthly']].map(([v,l])=>option(v,l,'monthly')).join(''))+'<p class="text-sm">Repeat from the existing expense date. Generate due expenses from the group page.</p>','schedule',id);
}
