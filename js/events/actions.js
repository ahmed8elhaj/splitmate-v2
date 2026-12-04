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
} from '../ui/dialogs.js';
import { render } from '../views/render.js';

export function persist(previous) {
  try {
    if (storageError) throw new Error(storageError);
    M.saveState(localStorage, state);
  } catch (e) {
    setState(previous);
    throw e;
  }
  render();
}

export function handleSubmit(event) {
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
    persist(previous);
    dialog.close();
  } catch (e) {
    setState(previous);
    error.textContent = e.message;
  }
}

export function handleClick(event) {
  const target = event.target.closest('[data-action]');
  if (!target) return;
  const { action, id, from, to, cents } = target.dataset;
  const previous = structuredClone(state);
  try {
    switch (action) {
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
        if (!confirm('Delete this group and all its members, expenses and settlements?')) return;
        M.deleteGroup(state, id);
        setSelected('');
        break;
      case 'delete-member':
        if (!confirm('Delete this member?')) return;
        M.deleteMember(state, id);
        break;
      case 'delete-expense':
        if (!confirm('Delete this expense?')) return;
        M.deleteExpense(state, id);
        break;
      case 'delete-payment':
        if (!confirm('Undo this settlement?')) return;
        M.deletePayment(state, id);
        break;
      default:
        return;
    }
    persist(previous);
  } catch (e) {
    setState(previous);
    alert(e.message);
  }
}
