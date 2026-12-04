/** Apply the desktop sidebar preference without affecting the mobile navigation. */
export function applySidebar(collapsed) {
  const root = document.documentElement;
  if (!root) return;
  root.classList.toggle('sidebar-collapsed', collapsed);
  const toggle = document.querySelector('#sidebar-toggle');
  if (toggle) {
    toggle.setAttribute('aria-expanded', String(!collapsed));
    toggle.setAttribute('aria-label', collapsed ? 'Expand sidebar' : 'Collapse sidebar');
  }
}

export function toggleSidebar() {
  const collapsed = !document.documentElement.classList.contains('sidebar-collapsed');
  applySidebar(collapsed);
  try { localStorage.setItem('splitmate-sidebar',String(collapsed)); } catch { /* preference is optional */ }
}
