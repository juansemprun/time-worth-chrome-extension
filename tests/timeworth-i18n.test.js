const test = require('node:test');
const assert = require('node:assert/strict');
const i18n = require('../timeworth-i18n.js');

function withGlobals({ chrome, navigator }, fn) {
  const origChrome = Object.getOwnPropertyDescriptor(globalThis, 'chrome');
  const origNavigator = Object.getOwnPropertyDescriptor(globalThis, 'navigator');

  if (chrome !== undefined) {
    const desc = typeof chrome === 'object' && chrome !== null && ('get' in chrome || 'value' in chrome)
      ? chrome
      : { value: chrome, configurable: true, writable: true };
    Object.defineProperty(globalThis, 'chrome', { configurable: true, ...desc });
  } else {
    delete globalThis.chrome;
  }

  if (navigator !== undefined) {
    Object.defineProperty(globalThis, 'navigator', {
      value: navigator,
      configurable: true,
      writable: true
    });
  }

  try {
    return fn();
  } finally {
    if (origChrome) {
      Object.defineProperty(globalThis, 'chrome', origChrome);
    } else {
      delete globalThis.chrome;
    }

    if (origNavigator) {
      Object.defineProperty(globalThis, 'navigator', origNavigator);
    } else {
      delete globalThis.navigator;
    }
  }
}

test('getBrowserLanguage uses chrome.i18n.getUILanguage and falls back when context is invalidated', () => {
  const uiLang = withGlobals({
    chrome: { i18n: { getUILanguage: () => 'es-MX' } },
    navigator: { language: 'en-US' }
  }, () => i18n.getBrowserLanguage());
  assert.equal(uiLang, 'es-MX');

  const fallbackLang = withGlobals({
    chrome: {
      get i18n() {
        throw new Error('Extension context invalidated.');
      }
    },
    navigator: { language: 'es-ES' }
  }, () => i18n.getBrowserLanguage());
  assert.equal(fallbackLang, 'es-ES');
});

test('getLanguageCode normalizes Spanish variants to es and defaults to en', () => {
  assert.equal(i18n.getLanguageCode('es-ES'), 'es');
  assert.equal(i18n.getLanguageCode('es'), 'es');
  assert.equal(i18n.getLanguageCode('en-US'), 'en');
  assert.equal(i18n.getLanguageCode(''), 'en');
});

test('translate handles EN, ES, unknown keys, and $ replacement patterns safely', () => {
  withGlobals({
    chrome: { i18n: { getUILanguage: () => 'en-US' } },
    navigator: { language: 'en-US' }
  }, () => {
    assert.equal(i18n.translate('saveButton'), 'Save settings');
    assert.equal(i18n.translate('unknownKey'), 'unknownKey');
    assert.equal(
      i18n.translate('weeklyHoursValidation', { min: '$$', max: '$&' }),
      'Please enter work hours between $$ and $& hours per week.'
    );
  });

  withGlobals({
    chrome: { i18n: { getUILanguage: () => 'es-ES' } },
    navigator: { language: 'es-ES' }
  }, () => {
    assert.equal(i18n.translate('saveButton'), 'Guardar ajustes');
    const tooltip = i18n.translate('badgeTooltip', {
      currency: 'MX$',
      price: '100',
      hourlyRate: '20.00',
      hourUnit: 'h',
      salaryType: 'anual',
      salaryAmount: '40000',
      weeklyHours: '40',
      hoursUnit: 'h'
    });
    assert.ok(tooltip.includes('MX$100'));
  });
});

test('translate prefers chrome.i18n.getMessage and falls back when empty or throwing', () => {
  withGlobals({
    chrome: {
      i18n: {
        getUILanguage: () => 'en-US',
        getMessage: (key) => (key === 'saveButton' ? 'Save from Chrome i18n' : '')
      }
    },
    navigator: { language: 'en-US' }
  }, () => {
    assert.equal(i18n.translate('saveButton'), 'Save from Chrome i18n');
    assert.equal(i18n.translate('annual'), 'Annual');
  });

  withGlobals({
    chrome: {
      i18n: {
        getUILanguage: () => 'es-ES',
        getMessage: () => {
          throw new Error('Extension context invalidated.');
        }
      }
    },
    navigator: { language: 'es-ES' }
  }, () => {
    assert.equal(i18n.translate('saveButton'), 'Guardar ajustes');
  });
});
