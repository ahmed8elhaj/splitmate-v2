/** Display an accessible notification without blocking the interface. */
export function toast(message, kind = 'success') {
  const region = document.querySelector('#toast-region');
  if (!region) return;
  const item = document.createElement('p');
  item.className = 'rounded-xl border px-4 py-3 shadow-lg text-sm ' + (kind === 'error' ? 'border-rose-300 bg-rose-50 text-rose-900' : 'border-teal-300 bg-teal-50 text-teal-900');
  item.textContent = message;
  region.append(item);
  setTimeout(()=>item.remove(),4500);
}
