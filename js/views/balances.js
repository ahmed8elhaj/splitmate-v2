import * as M from '../model.js';
import { state } from '../state/session.js';
import { panel } from '../config/constants.js';
import { button, empty, escapeHTML } from '../ui/components.js';
import { memberName } from '../state/selectors.js';

export function renderBalances(g) {
  const rows = M.calculateBalances(state, g.id),
    suggestions = M.suggestPayments(state, g.id),
    payments = state.payments.filter((p) => p.groupId === g.id);
  return `<section class="${panel}"><h2 class="text-xl font-bold">Balances · ${escapeHTML(g.name)}</h2><p class="mt-1 text-sm text-slate-500 dark:text-slate-300">Outstanding: ${M.formatMoney(
    rows.reduce((a, m) => a + Math.max(m.cents, 0), 0),
    g.currency,
  )}</p><div class="mt-4">${rows.map((m) => `<div class="flex justify-between gap-2 border-b border-slate-100 dark:border-[#343b50] py-3"><div><p class="font-medium">${escapeHTML(m.name)}</p><p class="text-xs text-slate-500 dark:text-slate-300">Paid ${M.formatMoney(m.paid, g.currency)} · Share ${M.formatMoney(m.share, g.currency)}</p></div><strong class="${m.cents < 0 ? 'text-rose-700 dark:text-rose-300' : m.cents > 0 ? 'text-emerald-700 dark:text-emerald-300' : 'text-slate-500 dark:text-slate-300'}">${m.cents > 0 ? '+' : ''}${M.formatMoney(m.cents, g.currency)}</strong></div>`).join('') || empty('No balances', 'Add members and expenses first.')}</div><h3 class="mb-3 mt-6 font-semibold">Suggested settlements</h3>${suggestions.map((p) => `<div class="mb-2 flex flex-wrap items-center justify-between gap-2 rounded-xl bg-slate-50 dark:bg-[#111522] p-3 text-sm"><span>${escapeHTML(memberName(p.from))} → ${escapeHTML(memberName(p.to))} <strong>${M.formatMoney(p.cents, g.currency)}</strong></span>${g.closed ? '' : button('Settle', 'settle', g.id, 'secondary', `data-from="${escapeHTML(p.from)}" data-to="${escapeHTML(p.to)}" data-cents="${p.cents}"`)}</div>`).join('') || '<p class="text-sm text-emerald-700 dark:text-emerald-300">All settled.</p>'}<h3 class="mb-3 mt-6 font-semibold">Settlement history</h3>${
    payments
      .slice()
      .reverse()
      .map(
        (p) =>
          `<div class="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 dark:border-[#343b50] py-3 text-sm"><span>${escapeHTML(memberName(p.from))} paid ${escapeHTML(memberName(p.to))} · ${M.formatMoney(p.cents, g.currency)} · ${escapeHTML(p.date)}</span>${!g.closed && payments.at(-1).id === p.id ? button('Undo', 'delete-payment', p.id, 'danger') : ''}</div>`,
      )
      .join('') ||
    '<p class="text-sm text-slate-500 dark:text-slate-300">No recorded settlements.</p>'
  }</section>`;
}
