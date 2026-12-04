import { openEditor } from '../ui/dialogs.js';
import { field, selectField, option } from '../ui/components.js';
import { state } from '../state/session.js';

export function openBudgetEditor(id) {
  const group = state.groups.find((g) => g.id === id);
  openEditor(
    'Set budget',
    field(
      'Budget',
      'amount',
      group?.budgetCents ? group.budgetCents / 100 : '',
      'number',
      'min="0" step="0.01"',
    ) + '<p class="text-sm">Leave blank or enter zero to remove the budget.</p>',
    'budget',
    id,
  );
}

export function openScheduleEditor(id) {
  openEditor(
    'Schedule expense',
    selectField(
      'Frequency',
      'frequency',
      [
        ['weekly', 'Weekly'],
        ['monthly', 'Monthly'],
      ]
        .map(([v, l]) => option(v, l, 'monthly'))
        .join(''),
    ) +
      '<p class="text-sm">Repeat from the existing expense date. Generate due expenses from the group page.</p>',
    'schedule',
    id,
  );
}

export function openBackupEditor() {
  openEditor(
    'Import JSON',
    '<label class="block text-sm font-medium">Backup JSON<input type="file" name="backup" accept=".json,application/json" required class="mt-2 block w-full"></label><p class="text-sm">The imported records will replace the current workspace. Export a backup first.</p>',
    'import-backup',
  );
}

export function openReceiptEditor(id) {
  openEditor(
    'Attach receipt',
    '<label class="block text-sm font-medium">Receipt file<input type="file" name="receipt" accept="image/jpeg,image/png,image/webp,application/pdf" required class="mt-2 block w-full"></label><p class="text-sm">JPEG, PNG, WebP or PDF; maximum 5 MB. Replaces any previous receipt for this expense.</p>',
    'attach-receipt',
    id,
  );
}

export function openHelp() {
  openEditor(
    'Help',
    '<ol class="list-decimal space-y-2 ps-5 text-sm"><li>Create a group and choose its currency.</li><li>Add the members who share expenses.</li><li>Record expenses with equal, percentage or custom shares.</li><li>Use Balances to settle debts. Set a budget and schedule recurring expenses if needed.</li><li>Export your backup in Settings. Your data is stored locally.</li></ol>',
    'help',
  );
}
