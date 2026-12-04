export const preferences = { language: 'en', defaultCurrency: 'MAD', showAnalytics: true };

export function loadPreferences(storage) {
  try {
    const saved = JSON.parse(storage.getItem('splitmate-preferences') || '{}');
    if (['en', 'fr', 'ar'].includes(saved.language)) preferences.language = saved.language;
    if (['MAD', 'EUR', 'USD', 'GBP'].includes(saved.defaultCurrency))
      preferences.defaultCurrency = saved.defaultCurrency;
    if (typeof saved.showAnalytics === 'boolean') preferences.showAnalytics = saved.showAnalytics;
  } catch {
    /* keep defaults */
  }
  return preferences;
}

export function savePreferences(storage, data) {
  if (
    !['en', 'fr', 'ar'].includes(data.language) ||
    !['MAD', 'EUR', 'USD', 'GBP'].includes(data.defaultCurrency)
  )
    throw new Error('Invalid preferences.');
  const next = {
    language: data.language,
    defaultCurrency: data.defaultCurrency,
    showAnalytics: Boolean(data.showAnalytics),
  };
  storage.setItem('splitmate-preferences', JSON.stringify(next));
  Object.assign(preferences, next);
}
