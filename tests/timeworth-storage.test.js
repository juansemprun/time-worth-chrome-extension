const test = require('node:test');
const assert = require('node:assert/strict');
const storage = require('../timeworth-storage.js');

function withChrome(chromeValueOrDescriptor, fn) {
  const originalDescriptor = Object.getOwnPropertyDescriptor(globalThis, 'chrome');
  const descriptor = typeof chromeValueOrDescriptor === 'object' &&
    chromeValueOrDescriptor !== null &&
    ('get' in chromeValueOrDescriptor || 'value' in chromeValueOrDescriptor)
    ? chromeValueOrDescriptor
    : { value: chromeValueOrDescriptor, configurable: true, writable: true };

  Object.defineProperty(globalThis, 'chrome', {
    configurable: true,
    ...descriptor
  });

  return Promise.resolve()
    .then(fn)
    .finally(() => {
      if (originalDescriptor) {
        Object.defineProperty(globalThis, 'chrome', originalDescriptor);
      } else {
        delete globalThis.chrome;
      }
    });
}

test('getSettings returns a shallow copy of defaults when chrome is unavailable', async () => {
  const defaults = { currencySymbol: '$', salaryAmount: 50000 };
  await withChrome(undefined, async () => {
    const result = await storage.getSettings(defaults);
    assert.deepEqual(result, defaults);
    assert.notEqual(result, defaults);
  });
});

test('getSettings delegates to async chrome.storage.sync.get and merges with defaults', async () => {
  let receivedDefaults = null;
  await withChrome({
    storage: {
      sync: {
        async get(defaults) {
          receivedDefaults = defaults;
          return { currencySymbol: '€' };
        }
      }
    }
  }, async () => {
    const defaults = { currencySymbol: '$', salaryAmount: 50000 };
    const result = await storage.getSettings(defaults);
    assert.deepEqual(receivedDefaults, defaults);
    assert.deepEqual(result, { currencySymbol: '€', salaryAmount: 50000 });
  });
});

test('getSettings falls back to defaults when sync.get rejects or chrome.storage getter throws', async () => {
  const defaults = { currencySymbol: '$', salaryAmount: 50000 };

  await withChrome({
    storage: {
      sync: {
        async get() {
          throw new Error('storage error');
        }
      }
    }
  }, async () => {
    const result = await storage.getSettings(defaults);
    assert.deepEqual(result, defaults);
  });

  await withChrome({
    get() {
      throw new Error('Extension context invalidated.');
    }
  }, async () => {
    const result = await storage.getSettings(defaults);
    assert.deepEqual(result, defaults);
  });
});

test('saveSettings returns { ok: true } on success and { ok: false, error } on failure', async () => {
  let savedPayload = null;
  await withChrome({
    storage: {
      sync: {
        async set(payload) {
          savedPayload = payload;
        }
      }
    }
  }, async () => {
    const result = await storage.saveSettings({ currencySymbol: '£' });
    assert.deepEqual(savedPayload, { currencySymbol: '£' });
    assert.deepEqual(result, { ok: true });
  });

  await withChrome(undefined, async () => {
    const result = await storage.saveSettings({ currencySymbol: '£' });
    assert.equal(result.ok, false);
    assert.ok(result.error instanceof Error);
  });

  await withChrome({
    storage: {
      sync: {
        async set() {
          throw new Error('Quota exceeded');
        }
      }
    }
  }, async () => {
    const result = await storage.saveSettings({ currencySymbol: '£' });
    assert.equal(result.ok, false);
    assert.equal(result.error.message, 'Quota exceeded');
  });
});

test('onSettingsChanged filters to sync area and unsubscribe removes the listener', async () => {
  const listeners = new Set();
  await withChrome({
    storage: {
      onChanged: {
        addListener(fn) {
          listeners.add(fn);
        },
        removeListener(fn) {
          listeners.delete(fn);
        }
      }
    }
  }, async () => {
    const received = [];
    const unsubscribe = storage.onSettingsChanged((changes, area) => {
      received.push({ changes, area });
    });

    assert.equal(listeners.size, 1);
    for (const fn of listeners) {
      fn({ foo: { newValue: 1 } }, 'local');
      fn({ salaryAmount: { newValue: 60000 } }, 'sync');
    }

    assert.deepEqual(received, [
      { changes: { salaryAmount: { newValue: 60000 } }, area: 'sync' }
    ]);

    unsubscribe();
    assert.equal(listeners.size, 0);
  });
});
