(function(global) {
  const STORAGE_KEY = 'timeworth-color-scheme';

  function getStoredScheme() {
    try {
      const value = global.localStorage && global.localStorage.getItem(STORAGE_KEY);
      return value === 'light' || value === 'dark' ? value : null;
    } catch (error) {
      return null;
    }
  }

  function applyMetaScheme(scheme) {
    if (typeof document === 'undefined') return;
    const meta = document.querySelector('meta[name="color-scheme"]');
    if (meta) {
      meta.content = scheme || 'light dark';
    }
  }

  function toggleScheme() {
    const systemScheme = global.matchMedia && global.matchMedia('(prefers-color-scheme: dark)').matches
      ? 'dark'
      : 'light';
    const stored = getStoredScheme();
    const rendered = stored || systemScheme;
    const target = rendered === 'dark' ? 'light' : 'dark';

    try {
      if (target === systemScheme) {
        global.localStorage.removeItem(STORAGE_KEY);
      } else {
        global.localStorage.setItem(STORAGE_KEY, target);
      }
    } catch (error) {
      // Still apply to the current page even if localStorage is unavailable.
    }

    applyMetaScheme(target === systemScheme ? null : target);
    return target;
  }

  if (typeof document !== 'undefined') {
    applyMetaScheme(getStoredScheme());
  }

  const api = Object.freeze({
    STORAGE_KEY,
    getStoredScheme,
    toggleScheme
  });

  global.TimeWorthTheme = api;

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  }
})(typeof globalThis !== 'undefined' ? globalThis : window);
