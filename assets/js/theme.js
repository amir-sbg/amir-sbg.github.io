(function () {
  'use strict';
  var key = 'site-color-theme';
  var root = document.documentElement;
  var preference = window.matchMedia('(prefers-color-scheme: dark)');
  var saved = null;
  var button;
  try { saved = window.localStorage.getItem(key); } catch (_) {}
  if (saved !== 'dark' && saved !== 'light') saved = null;

  function apply(theme) {
    root.setAttribute('data-theme', theme);
    if (button) {
      var label = theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode';
      button.setAttribute('aria-label', label);
      button.setAttribute('title', label);
      button.setAttribute('aria-pressed', String(theme === 'dark'));
    }
  }

  // Run in the head so returning visitors do not see a flash of the wrong theme.
  apply(saved || (preference.matches ? 'dark' : 'light'));
  document.addEventListener('DOMContentLoaded', function () {
    button = document.querySelector('.theme-toggle');
    if (!button) return;
    button.hidden = false;
    apply(root.getAttribute('data-theme'));
    button.addEventListener('click', function () {
      saved = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      apply(saved);
      try { window.localStorage.setItem(key, saved); } catch (_) {}
    });
  });
  preference.addEventListener('change', function () {
    if (!saved) apply(preference.matches ? 'dark' : 'light');
  });
  window.addEventListener('storage', function (event) {
    if (event.key !== key && event.key !== null) return;
    saved = event.newValue === 'dark' || event.newValue === 'light' ? event.newValue : null;
    apply(saved || (preference.matches ? 'dark' : 'light'));
  });
})();
