import { setBudget } from '../services/budgets.js';
import { createRecurring, removeRecurring, generateDueExpenses } from '../services/recurring.js';
import { parseBackup } from '../services/backup.js';
import { createDemoState } from '../services/demo.js';
import { memberReportCsv } from '../services/reports.js';
import { saveReceipt, getReceipt, deleteReceipt } from '../storage/receipts.js';
import { recordChange, undoChange, redoChange } from '../state/history.js';
import { toast, confirmAction } from '../ui/feedback.js';
import {
  openBudgetEditor,
  openScheduleEditor,
  openBackupEditor,
  openReceiptEditor,
  openHelp,
} from '../ui/extra-dialogs.js';
import { downloadBlob } from '../services/exports.js';
import * as M from '../model.js';
import { exportReport } from '../services/exports.js';
import {
  state,
  mode,
  editing,
  paymentPair,
  storageError,
  setState,
  setSelected,
  resetExpenseFilters,
} from '../state/session.js';
import { editor, dialog, error } from '../ui/dom.js';
import {
  openGroupEditor,
  openMemberEditor,
  openExpenseEditor,
  openPaymentEditor,
  openExpenseGroupPicker,
} from '../ui/dialogs.js';
import { render } from '../views/render.js';

export function persist(previous, action = 'Update workspace') {
  try {
    if (storageError) throw new Error(storageError);
    recordChange(previous, state, action, (next) => M.saveState(localStorage, next));
  } catch (e) {
    setState(previous);
    throw e;
  }
  render();
  toast('Changes saved.');
}

export async function handleSubmit(event) {
  event.preventDefault();
  const previous = structuredClone(state);
  try {
    const form = new FormData(editor);
    const data = Object.fromEntries(form);
    data.participants = form.getAll('participants');
    data.splitValues = Object.fromEntries(
      data.participants.map((id) => [id, form.get('share-' + id)]),
    );
    switch (mode) {
      case 'help':
        dialog.close();
        return;
      case 'budget':
        setBudget(state, editing, data.amount);
        break;
      case 'schedule':
        createRecurring(state, editing, data.frequency);
        break;
      case 'attach-receipt':
        if (!state.expenses.some((e) => e.id === editing)) throw new Error('Expense not found.');
        await saveReceipt(editing, form.get('receipt'));
        dialog.close();
        toast('Receipt saved.');
        return;
      case 'import-backup': {
        const file = form.get('backup');
        if (!file || file.size > 5000000) throw new Error('Choose a JSON backup up to 5 MB.');
        const imported = parseBackup(await file.text());
        if (!(await confirmAction('Replace current financial records? Export a backup first.')))
          return;
        setState(imported);
        setSelected('');
        break;
      }
      case 'new-group':
        M.createGroup(state, data);
        break;
      case 'edit-group':
        M.updateGroup(state, editing, data);
        break;
      case 'new-member':
        M.addMember(state, editing, data.name);
        break;
      case 'edit-member':
        M.updateMember(state, editing, data.name);
        break;
      case 'choose-expense-group':
        dialog.close();
        openExpenseEditor(data.groupId);
        return;
      case 'new-expense':
        M.addExpense(state, editing, data);
        break;
      case 'edit-expense':
        M.updateExpense(state, editing, data);
        break;
      case 'settle':
        M.recordPayment(state, editing, paymentPair.from, paymentPair.to, data.amount);
        break;
      default:
        throw new Error('Unknown action');
    }
    persist(previous, mode);
    dialog.close();
  } catch (e) {
    setState(previous);
    error.textContent = e.message;
  }
}

export async function handleClick(event) {
  const target = event.target.closest('[data-action]');
  if (!target) return;
  const { action, id, from, to, cents } = target.dataset;
  const previous = structuredClone(state);
  try {
    switch (action) {
      case 'budget':
        openBudgetEditor(id);
        return;
      case 'schedule-expense':
        openScheduleEditor(id);
        return;
      case 'import-backup':
        openBackupEditor();
        return;
      case 'attach-receipt':
        openReceiptEditor(id);
        return;
      case 'show-help':
        openHelp();
        return;
      case 'remove-schedule':
        if (!(await confirmAction('Remove this schedule?'))) return;
        removeRecurring(state, id);
        break;
      case 'generate-due': {
        const result = generateDueExpenses(state, new Date().toISOString().slice(0, 10));
        if (!result.generated) {
          toast(
            result.skipped.length ? 'Some schedules are invalid.' : 'No expenses due.',
            result.skipped.length ? 'error' : 'success',
          );
          return;
        }
        persist(previous, action);
        toast(
          result.generated +
            ' expenses generated; ' +
            result.skipped.length +
            ' invalid schedules.',
        );
        return;
      }
      case 'load-demo':
        if (
          !(await confirmAction(
            'Replace the workspace with fictional demo data? Export your records first.',
          ))
        )
          return;
        setState(createDemoState());
        setSelected('');
        break;
      case 'undo':
      case 'redo': {
        if (storageError) throw new Error(storageError);
        const next = (action === 'undo' ? undoChange : redoChange)(state, (value) =>
          M.saveState(localStorage, value),
        );
        setState(next);
        setSelected('');
        render();
        toast('History updated.');
        return;
      }
      case 'member-report': {
        const member = state.members.find((m) => m.id === id);
        if (!member) throw new Error('Member not found.');
        downloadBlob(
          new Blob([memberReportCsv(state, member.groupId, id)], {
            type: 'text/csv;charset=utf-8',
          }),
          'splitmate-member-report.csv',
        );
        return;
      }
      case 'download-receipt': {
        const receipt = await getReceipt(id);
        if (!receipt) throw new Error('No receipt attached.');
        downloadBlob(receipt.blob, receipt.name);
        return;
      }
      case 'remove-receipt':
        if (!(await confirmAction('Permanently remove this receipt file?'))) return;
        await deleteReceipt(id);
        toast('Receipt removed.');
        return;
      case 'export-report':
        exportReport(state, id);
        return;
      case 'open-group':
        setSelected(id);
        resetExpenseFilters();
        location.hash = 'groups';
        render();
        return;
      case 'back':
        setSelected('');
        render();
        return;
      case 'new-group':
        openGroupEditor();
        return;
      case 'edit-group':
        openGroupEditor(id);
        return;
      case 'new-member':
        openMemberEditor(id);
        return;
      case 'edit-member':
        openMemberEditor('', id);
        return;
      case 'choose-expense-group':
        openExpenseGroupPicker();
        return;
      case 'new-expense':
        openExpenseEditor(id);
        return;
      case 'edit-expense':
        openExpenseEditor(state.expenses.find((e) => e.id === id).groupId, id);
        return;
      case 'settle':
        openPaymentEditor(id, from, to, Number(cents));
        return;
      case 'toggle-group':
        M.toggleGroup(state, id);
        break;
      case 'delete-group':
        if (
          !(await confirmAction('Delete this group and all its members, expenses and settlements?'))
        )
          return;
        M.deleteGroup(state, id);
        setSelected('');
        break;
      case 'delete-member':
        if (!(await confirmAction('Delete this member?'))) return;
        M.deleteMember(state, id);
        break;
      case 'delete-expense':
        if (!(await confirmAction('Delete this expense?'))) return;
        M.deleteExpense(state, id);
        break;
      case 'delete-payment':
        if (!(await confirmAction('Undo this settlement?'))) return;
        M.deletePayment(state, id);
        break;
      default:
        return;
    }
    persist(previous, action);
  } catch (e) {
    setState(previous);
    toast(e.message, 'error');
  }
}
