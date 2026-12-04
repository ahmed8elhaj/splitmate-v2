import { savePreferences } from '../state/preferences.js';
import { render } from '../views/render.js';
import { toast } from '../ui/feedback.js';

export function handlePreferences(event) {
  if (event.target.id !== 'preferences-form') return;
  event.preventDefault();
  try {
    const data = new FormData(event.target);
    savePreferences(localStorage, {
      language: data.get('language'),
      defaultCurrency: data.get('defaultCurrency'),
      showAnalytics: data.has('showAnalytics'),
    });
    render();
    toast('Preferences saved.');
  } catch (error) {
    toast(error.message, 'error');
  }
}
