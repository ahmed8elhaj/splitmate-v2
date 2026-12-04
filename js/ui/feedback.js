import { t } from '../utils/i18n.js';
/** Display an accessible notification without blocking the interface. */
export function toast(message, kind = 'success') {
  const region = document.querySelector('#toast-region');
  if (!region) return;
  const item = document.createElement('p');
  item.className =
    'rounded-xl border px-4 py-3 shadow-lg text-sm ' +
    (kind === 'error'
      ? 'border-rose-300 bg-rose-50 text-rose-900'
      : 'border-teal-300 bg-teal-50 text-teal-900');
  item.textContent = t(message);
  region.append(item);
  setTimeout(() => item.remove(), 4500);
}

/** Resolve an explicit confirmation; Escape and cancel resolve false. */
export function confirmAction(message) {
  const modal = document.querySelector('#confirm-dialog');
  if (!modal || modal.open) return Promise.resolve(false);
  modal.querySelector('[data-confirm-message]').textContent = t(message);
  modal.returnValue = '';
  return new Promise((resolve) => {
    modal.addEventListener('close', () => resolve(modal.returnValue === 'yes'), { once: true });
    modal.showModal();
  });
}
