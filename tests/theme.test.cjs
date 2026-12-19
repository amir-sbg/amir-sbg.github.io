const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');
const source = fs.readFileSync(path.join(__dirname, '../assets/js/theme.js'), 'utf8');

function setup(saved, dark = false, blockedStorage = false) {
  const attrs = {};
  const button = { hidden: true, attrs: {}, setAttribute(k, v) { this.attrs[k] = v; },
    addEventListener(k, fn) { this[k] = fn; } };
  const events = {};
  const preference = { matches: dark, addEventListener(k, fn) { this[k] = fn; } };
  const storage = { value: saved, getItem() { if (blockedStorage) throw Error(); return this.value; },
    setItem(k, v) { if (blockedStorage) throw Error(); this.value = v; } };
  vm.runInNewContext(source, {
    window: { localStorage: storage, matchMedia: () => preference,
      addEventListener(k, fn) { events[k] = fn; } },
    document: { documentElement: { setAttribute(k, v) { attrs[k] = v; }, getAttribute(k) { return attrs[k]; } },
      querySelector: () => button, addEventListener(k, fn) { events[k] = fn; } }
  });
  return { attrs, button, events, preference, storage };
}

test('system preference is applied before DOM ready', () => {
  assert.equal(setup(null, true).attrs['data-theme'], 'dark');
  assert.equal(setup(null, false).attrs['data-theme'], 'light');
});
test('saved choice overrides system theme', () => {
  assert.equal(setup('light', true).attrs['data-theme'], 'light');
  assert.equal(setup('dark', false).attrs['data-theme'], 'dark');
});
test('toggle updates theme, accessible label and persisted choice', () => {
  const s = setup(null);
  s.events.DOMContentLoaded();
  assert.equal(s.button.hidden, false);
  s.button.click();
  assert.equal(s.attrs['data-theme'], 'dark');
  assert.equal(s.button.attrs['aria-label'], 'Switch to light mode');
  assert.equal(s.button.attrs['aria-pressed'], 'true');
  assert.equal(s.storage.value, 'dark');
  s.button.click();
  assert.equal(s.attrs['data-theme'], 'light');
});
test('unavailable storage does not break toggle', () => {
  const s = setup(null, false, true);
  s.events.DOMContentLoaded();
  s.button.click();
  assert.equal(s.attrs['data-theme'], 'dark');
});
test('system changes apply only until an explicit selection', () => {
  const s = setup('invalid');
  s.events.DOMContentLoaded();
  s.preference.matches = true;
  s.preference.change();
  assert.equal(s.attrs['data-theme'], 'dark');
  s.button.click();
  s.preference.change();
  assert.equal(s.attrs['data-theme'], 'light');
});
test('theme changes sync across tabs', () => {
  const s = setup(null);
  s.events.DOMContentLoaded();
  s.events.storage({ key: 'site-color-theme', newValue: 'dark' });
  assert.equal(s.attrs['data-theme'], 'dark');
  s.events.storage({ key: null, newValue: null });
  assert.equal(s.attrs['data-theme'], 'light');
});
