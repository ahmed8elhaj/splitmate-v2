export function updateNetworkStatus() {
  const status = document.querySelector('#network-status');
  if (status)
    status.textContent = navigator.onLine ? 'Online' : 'Offline — local changes are saved';
}

export function initializeNetworkStatus() {
  if (!document.documentElement) return;
  updateNetworkStatus();
  window.addEventListener('online', updateNetworkStatus);
  window.addEventListener('offline', updateNetworkStatus);
}
