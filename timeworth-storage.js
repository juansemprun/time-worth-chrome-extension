(function(global) {
  function getSyncStorage() {
    try {
      if (global.chrome && global.chrome.storage && global.chrome.storage.sync) {
        return global.chrome.storage.sync;
      }
    } catch (error) {
      // Extension context may be invalidated after reloads.
    }
    return null;
  }

  async function getSettings(defaults = {}) {
    const fallback = Object.assign({}, defaults);
    try {
      const syncStorage = getSyncStorage();
      if (!syncStorage) {
        return fallback;
      }
      const items = await syncStorage.get(fallback);
      return Object.assign({}, fallback, items || {});
    } catch (error) {
      return fallback;
    }
  }

  async function saveSettings(partialSettings) {
    try {
      const syncStorage = getSyncStorage();
      if (!syncStorage) {
        return { ok: false, error: new Error('chrome.storage.sync unavailable') };
      }
      await syncStorage.set(partialSettings);
      return { ok: true };
    } catch (error) {
      return { ok: false, error };
    }
  }

  function onSettingsChanged(listener) {
    if (typeof listener !== 'function') {
      return () => {};
    }

    try {
      const onChanged = global.chrome && global.chrome.storage && global.chrome.storage.onChanged;
      if (!onChanged || typeof onChanged.addListener !== 'function') {
        return () => {};
      }

      const handler = (changes, areaName) => {
        if (areaName === 'sync') {
          listener(changes, areaName);
        }
      };
      onChanged.addListener(handler);

      return () => {
        try {
          if (typeof onChanged.removeListener === 'function') {
            onChanged.removeListener(handler);
          }
        } catch (error) {
          // Ignore errors when extension context is already invalidated.
        }
      };
    } catch (error) {
      return () => {};
    }
  }

  const api = Object.freeze({
    getSettings,
    saveSettings,
    onSettingsChanged
  });

  global.TimeWorthStorage = api;

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  }
})(typeof globalThis !== 'undefined' ? globalThis : window);
