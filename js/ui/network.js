export function updateNetworkStatus() {
  const status = document.querySelector('#network-status');
  if (status) status.textContent = navigator.onLine ? 'Online' : 'Offline — local changes are saved';
}
