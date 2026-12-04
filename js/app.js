import { initializeNetworkStatus } from './ui/network.js';
import { initializeTheme } from './ui/theme.js';
import { app, editor } from './ui/dom.js';
import { handleClick, handleSubmit } from './events/actions.js';
import { handleFilter, handleNavigation } from './events/navigation.js';
import { closeEditor } from './ui/dialogs.js';
import { render } from './views/render.js';

function initialize() {
  initializeTheme();
  initializeNetworkStatus();
  app.addEventListener('click', handleClick);
  app.addEventListener('input', handleFilter);
  app.addEventListener('change', handleFilter);
  editor.addEventListener('submit', handleSubmit);
  document.querySelector('#cancel').addEventListener('click', closeEditor);
  window.addEventListener('hashchange', handleNavigation);
  render();
}

initialize();
