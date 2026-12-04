import test from 'node:test';
import assert from 'node:assert/strict';

test('application entry point and all views load after modular refactor', async () => {
  // Load the PDF dependency before installing lightweight browser stubs.
  await import('../js/services/exports.js');
  const elements = new Map();
  globalThis.document = {
    querySelector(selector) {
      if (!elements.has(selector)) {
        elements.set(selector, {
          innerHTML: '',
          textContent: '',
          addEventListener() {},
          classList: { toggle() {} },
        });
      }
      return elements.get(selector);
    },
    querySelectorAll() {
      return [];
    },
  };
  globalThis.window = { addEventListener() {} };
  globalThis.location = { hash: '#dashboard' };
  Object.defineProperty(globalThis, 'localStorage', {
    configurable: true,
    value: { getItem: () => null, setItem() {} },
  });

  await import('../js/app.js');
  const M = await import('../js/model.js');
  const { state, setSelected } = await import('../js/state/session.js');
  const { render } = await import('../js/views/render.js');
  const group = M.createGroup(state, {
    name: 'Smoke test group',
    date: '2026-12-04',
    currency: 'MAD',
  });
  const a = M.addMember(state, group.id, 'Sara');
  const b = M.addMember(state, group.id, 'Ali');
  M.addExpense(state, group.id, {
    title: 'Dinner',
    amount: '30.00',
    date: '2026-12-04',
    category: 'Food',
    paidBy: a.id,
    participants: [a.id, b.id],
  });

  for (const route of ['dashboard', 'groups', 'expenses', 'balances']) {
    globalThis.location.hash = '#' + route;
    render();
    assert.ok(elements.get('#app').innerHTML.length > 0);
  }
  globalThis.location.hash = '#groups';
  setSelected(group.id);
  render();
  assert.match(elements.get('#app').innerHTML, /Dinner/);
  assert.match(elements.get('#app').innerHTML, /Suggested settlements/);
});
