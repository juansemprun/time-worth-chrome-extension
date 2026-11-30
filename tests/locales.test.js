const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const i18n = require('../timeworth-i18n.js');

const ROOT = path.resolve(__dirname, '..');

function extractPlaceholders(message) {
  return [...message.matchAll(/\{([a-zA-Z0-9_]+)\}/g)]
    .map((match) => match[1])
    .sort();
}

test('manifest.json configures default_locale and localized description within CWS limits', () => {
  const manifest = JSON.parse(fs.readFileSync(path.join(ROOT, 'manifest.json'), 'utf8'));
  assert.equal(manifest.default_locale, 'en');
  assert.equal(manifest.description, '__MSG_extDescription__');

  const enMessages = JSON.parse(fs.readFileSync(path.join(ROOT, '_locales/en/messages.json'), 'utf8'));
  const esMessages = JSON.parse(fs.readFileSync(path.join(ROOT, '_locales/es/messages.json'), 'utf8'));
  assert.ok(enMessages.extDescription.message.length <= 132, 'EN extDescription exceeds 132 chars');
  assert.ok(esMessages.extDescription.message.length <= 132, 'ES extDescription exceeds 132 chars');
});

test('_locales/en, _locales/es, and bundled dictionaries share identical keys and placeholders', () => {
  const enMessages = JSON.parse(fs.readFileSync(path.join(ROOT, '_locales/en/messages.json'), 'utf8'));
  const esMessages = JSON.parse(fs.readFileSync(path.join(ROOT, '_locales/es/messages.json'), 'utf8'));

  const enLocaleKeys = Object.keys(enMessages).sort();
  const esLocaleKeys = Object.keys(esMessages).sort();
  const enDictKeys = Object.keys(i18n.dictionaries.en).sort();
  const esDictKeys = Object.keys(i18n.dictionaries.es).sort();

  assert.deepEqual(enLocaleKeys, esLocaleKeys);
  assert.deepEqual(enLocaleKeys, enDictKeys);
  assert.deepEqual(esLocaleKeys, esDictKeys);

  for (const key of enLocaleKeys) {
    assert.equal(typeof enMessages[key].message, 'string');
    assert.ok(enMessages[key].message.trim().length > 0, `Empty EN message for ${key}`);
    assert.equal(typeof esMessages[key].message, 'string');
    assert.ok(esMessages[key].message.trim().length > 0, `Empty ES message for ${key}`);

    assert.deepEqual(
      extractPlaceholders(enMessages[key].message),
      extractPlaceholders(esMessages[key].message),
      `Placeholder mismatch between EN and ES locales for key "${key}"`
    );
    assert.deepEqual(
      extractPlaceholders(enMessages[key].message),
      extractPlaceholders(i18n.dictionaries.en[key]),
      `Placeholder mismatch between EN locale and dictionary for key "${key}"`
    );
  }
});
