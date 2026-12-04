import { t } from '../utils/i18n.js';
import { render } from '../views/render.js';

export function applyTheme(theme) {
  const dark = theme === 'dark';
  document.documentElement.classList.toggle('dark', dark);
  document.documentElement.style.colorScheme = dark ? 'dark' : 'light';
  const button = document.querySelector('#theme-toggle');
  if (button) {
    button.setAttribute('aria-pressed', String(dark));
    button.textContent = t(dark ? 'Light mode' : 'Dark mode');
    button.dataset.i18n = dark ? 'Light mode' : 'Dark mode';
  }
}

export function initializeTheme() {
  if (!document.documentElement) return;
  let saved;
  try {
    saved = localStorage.getItem('splitmate-theme');
  } catch {
    /* unavailable storage */
  }
  applyTheme(
    saved === 'dark' || saved === 'light'
      ? saved
      : window.matchMedia?.('(prefers-color-scheme: dark)').matches
        ? 'dark'
        : 'light',
  );
  document.querySelector('#theme-toggle')?.addEventListener('click', toggleTheme);
}

export function toggleTheme() {
  const theme = document.documentElement.classList.contains('dark') ? 'light' : 'dark';
  applyTheme(theme);
  try {
    localStorage.setItem('splitmate-theme', theme);
  } catch {
    /* unavailable storage */
  }
  render();
}
