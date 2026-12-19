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

test('light is the default before DOM ready even on a dark system', () => {
  assert.equal(setup(null, true).attrs['data-theme'], 'light');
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
test('invalid preferences fall back to light and system changes are not observed', () => {
  const s = setup('invalid', true);
  s.events.DOMContentLoaded();
  s.preference.matches = true;
  assert.equal(s.preference.change, undefined);
  assert.equal(s.attrs['data-theme'], 'light');
});
test('theme changes sync across tabs', () => {
  const s = setup(null, true);
  s.events.DOMContentLoaded();
  s.events.storage({ key: 'site-color-theme', newValue: 'dark' });
  assert.equal(s.attrs['data-theme'], 'dark');
  s.events.storage({ key: null, newValue: null });
  assert.equal(s.attrs['data-theme'], 'light');
});
test('back/forward restored pages pick up the latest saved selection', () => {
  const s = setup('light');
  s.events.DOMContentLoaded();
  s.storage.value = 'dark';
  s.events.pageshow();
  assert.equal(s.attrs['data-theme'], 'dark');
  assert.equal(s.button.attrs['aria-pressed'], 'true');
  s.storage.value = null;
  s.events.pageshow();
  assert.equal(s.attrs['data-theme'], 'light');
});
test('education, experience and research activities share the theme layout', () => {
  const root = path.join(__dirname, '..');
  for (const page of ['education', 'experiences', 'research-activities']) {
    assert.match(fs.readFileSync(path.join(root, '_pages', page + '.md'), 'utf8'), /layout: default/);
  }
  const layout = fs.readFileSync(path.join(root, '_layouts/default.html'), 'utf8');
  assert.match(layout, /include head.html/);
  assert.match(layout, /include masthead.html/);
  const head = fs.readFileSync(path.join(root, '_includes/head.html'), 'utf8');
  assert.match(head, /theme.js\?v=2/);
  assert.match(head, /theme.css\?v=2/);
});
