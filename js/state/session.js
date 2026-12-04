import { loadState, createState } from '../storage/storage.js';

export let state;
export let storageError = '';
try {
  state = loadState(localStorage);
} catch (_error) {
  state = createState();
  storageError =
    'Saved data could not be loaded. No changes will be written until storage is restored.';
}

export let selected = '';
export let mode = '';
export let editing = '';
export let paymentPair = null;
export const gf = { query: '', status: 'all', sort: 'recent' };
export const ef = { query: '', category: '', payer: '', sort: 'recent' };

export function setState(next) {
  state = next;
}
export function setSelected(id) {
  selected = id;
}
export function setEditor(action, id) {
  mode = action;
  editing = id;
}
export function setPaymentPair(pair) {
  paymentPair = pair;
}
export function resetExpenseFilters() {
  Object.assign(ef, { query: '', category: '', payer: '', sort: 'recent' });
}
