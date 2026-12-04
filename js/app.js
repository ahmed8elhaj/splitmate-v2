import { initializeSidebar } from './ui/sidebar.js';
import { handlePreferences } from './events/preferences.js';
import { loadPreferences } from './state/preferences.js';
import { initializeNetworkStatus } from './ui/network.js';
import { initializeTheme } from './ui/theme.js';
import { app, editor } from './ui/dom.js';
import { handleClick, handleSubmit } from './events/actions.js';
import { handleFilter, handleNavigation } from './events/navigation.js';
import { closeEditor } from './ui/dialogs.js';
import { render } from './views/render.js';

function skipToContent(event) {
  event.preventDefault();
  app.focus();
}

function initialize() {
  document.querySelector('#skip-link')?.addEventListener('click', skipToContent);
  loadPreferences(localStorage);
  initializeTheme();
  initializeSidebar();
  initializeNetworkStatus();
  app.addEventListener('click', handleClick);
  document.querySelector('#sidebar')?.addEventListener('click', handleClick);
  app.addEventListener('submit', handlePreferences);
  app.addEventListener('input', handleFilter);
  app.addEventListener('change', handleFilter);
  editor.addEventListener('submit', handleSubmit);
  document.querySelector('#cancel').addEventListener('click', closeEditor);
  window.addEventListener('hashchange', handleNavigation);
  render();
}

initialize();
