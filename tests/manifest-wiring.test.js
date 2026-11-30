const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.resolve(__dirname, '..');

test('manifest.json is MV3, references existing icons, and loads content scripts in dependency order', () => {
  const manifest = JSON.parse(fs.readFileSync(path.join(ROOT, 'manifest.json'), 'utf8'));
  assert.equal(manifest.manifest_version, 3);

  for (const iconPath of Object.values(manifest.icons || {})) {
    assert.equal(fs.existsSync(path.join(ROOT, iconPath)), true, `Missing manifest icon: ${iconPath}`);
  }
  for (const iconPath of Object.values((manifest.action && manifest.action.default_icon) || {})) {
    assert.equal(fs.existsSync(path.join(ROOT, iconPath)), true, `Missing action icon: ${iconPath}`);
  }

  const scripts = manifest.content_scripts[0].js;
  for (const scriptPath of scripts) {
    assert.equal(fs.existsSync(path.join(ROOT, scriptPath)), true, `Missing content script: ${scriptPath}`);
  }

  const expectedOrder = [
    'timeworth-calculations.js',
    'timeworth-storage.js',
    'timeworth-i18n.js',
    'content.js'
  ];
  assert.deepEqual(scripts, expectedOrder);

  const cssFiles = manifest.content_scripts[0].css;
  assert.deepEqual(cssFiles, ['content.css']);
  for (const cssPath of cssFiles) {
    assert.equal(fs.existsSync(path.join(ROOT, cssPath)), true, `Missing content CSS: ${cssPath}`);
  }

  for (const matchPattern of manifest.content_scripts[0].matches) {
    assert.equal(matchPattern.startsWith('https://www.amazon.'), true, `Unexpected match pattern: ${matchPattern}`);
  }
});

test('popup.html loads scripts in dependency order before popup.js', () => {
  const html = fs.readFileSync(path.join(ROOT, 'popup.html'), 'utf8');
  const scriptSrcs = [...html.matchAll(/<script\s+src="([^"]+)"/g)].map((match) => match[1]);

  for (const scriptPath of scriptSrcs) {
    assert.equal(fs.existsSync(path.join(ROOT, scriptPath)), true, `Missing popup script: ${scriptPath}`);
  }

  assert.deepEqual(scriptSrcs, [
    'popup-theme.js',
    'timeworth-calculations.js',
    'timeworth-storage.js',
    'timeworth-i18n.js',
    'popup.js'
  ]);
});

test('content.js calls calculations.parsePrice and calculations.formatHours safely without innerHTML or style injection', () => {
  const contentSource = fs.readFileSync(path.join(ROOT, 'content.js'), 'utf8');
  assert.match(contentSource, /\bcalculations\.parsePrice\(/);
  assert.match(contentSource, /\bcalculations\.formatHours\(/);
  assert.equal(/(?<!\.)\bparsePrice\s*\(/.test(contentSource), false);
  assert.equal(/(?<!\.)\bformatHours\s*\(/.test(contentSource), false);
  assert.equal(contentSource.includes('.innerHTML'), false);
  assert.equal(contentSource.includes("createElement('style')"), false);
});

test('popup.js uses inline validation instead of blocking window.alert', () => {
  const popupSource = fs.readFileSync(path.join(ROOT, 'popup.js'), 'utf8');
  assert.equal(/(?<!\.)\balert\s*\(/.test(popupSource), false);
});
