import { setAnalyticsCurrency } from '../views/analytics.js';
import { gf, ef, setSelected } from '../state/session.js';
import { render } from '../views/render.js';

export function handleFilter(event) {
  if (event.target.id === 'analytics-currency' && event.type === 'change') {
    setAnalyticsCurrency(event.target.value);
    render();
    document.getElementById('analytics-currency')?.focus();
    return;
  }
  const map = {
    'group-query': [gf, 'query'],
    'group-status': [gf, 'status'],
    'group-sort': [gf, 'sort'],
    'expense-query': [ef, 'query'],
    'expense-category': [ef, 'category'],
    'expense-payer': [ef, 'payer'],
    'expense-sort': [ef, 'sort'],
  };
  const id = event.target.id,
    entry = map[id];
  if (!entry) return;
  if (event.type === 'input' && !id.endsWith('query')) return;
  if (event.type === 'change' && id.endsWith('query')) return;
  const cursor = event.target.selectionStart;
  entry[0][entry[1]] = event.target.value;
  render();
  if (id.endsWith('query')) {
    const el = document.getElementById(id);
    el.focus();
    el.setSelectionRange(cursor, cursor);
  }
}

export function handleNavigation() {
  if (location.hash !== '#groups') setSelected('');
  render();
}
