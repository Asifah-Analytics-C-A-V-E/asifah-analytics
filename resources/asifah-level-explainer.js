/*
 * asifah-level-explainer.js -- Asifah Analytics
 * v1.3.0 -- 1 January 2027 (a page whose Bottom Line already gives the level and the
 *           reason marks a place with data-level-line, and the sentence goes there.
 *           The Bottom Line then leads the page)
 * v1.2.0 -- 27 December 2026 (the sentence always sits below the page header;
 *           36 pages with no h1 showed it above; Lebanon showed none, because its
 *           trend-chart request was read in place of its level)
 * v1.1.1 -- 26 December 2026 (reads the backend's answer, never the analytics beacon)
 * v1.1.0 -- 24 December 2026 (a country with no healthy scan for 48 hours shows
 *           "No reading", not L0)
 * v1.0.0 -- 23 December 2026
 *
 * "Country X is at L3, which means a confrontation posture, and it's
 *  because of Y" -- Rachel, Dec 23 2026.
 *
 * Every rhetoric tracker now sends a `level_explainer` with its result (the
 * shared level_gate.py writes it). This file finds that sentence and shows it
 * directly below the page header. The "How to read levels" guide says what the
 * levels mean in general; this says what THIS page's level means and why.
 *
 * It never asks a backend for anything new. It listens to the request the
 * page already makes; only if that request finished before this file loaded
 * does it read the same address once more (a cached reading, no new scan).
 *
 * Loaded by asifah-standard-shell.js on rhetoric-<country>.html pages only.
 */
(function () {
  'use strict';
  if (window.__asifahLevelExplainer) return;
  window.__asifahLevelExplainer = true;

  var file = (location.pathname.split('/').pop() || '').toLowerCase();
  var m = file.match(/^rhetoric-([a-z_]+)\.html$/);
  if (!m) return;
  var page = m[1];
  if (['index', 'europe', 'asia', 'africa', 'wha', 'middle-east'].indexOf(page) >= 0) return;

  var shown = false;
  var COLORS = ['#6b7280', '#3b82f6', '#f59e0b', '#f97316', '#ef4444', '#991b1b', '#3b0764'];

  function findExplainer(d) {
    if (!d || typeof d !== 'object') return null;
    var ex = d.level_explainer || (d.data && d.data.level_explainer) || (d.result && d.result.level_explainer);
    if (!ex || typeof ex !== 'object' || !ex.sentence) return null;
    if (ex.tracker && String(ex.tracker).toLowerCase() !== page) return null;
    return ex;
  }

  function box(ex) {
    var el = document.getElementById('asifahLevelExplainer');
    if (!el) {
      el = document.createElement('div');
      el.id = 'asifahLevelExplainer';
      el.className = 'asifah-level-explainer';
      el.setAttribute('role', 'note');
    }
    var lv = Math.max(0, Math.min(6, parseInt(ex.level, 10) || 0));
    var color = ex.no_reading ? '#6b7280' : COLORS[lv];
    el.style.cssText = 'margin:0 0 12px 0;padding:10px 12px;border-radius:8px;' +
      'border-left:4px solid ' + color + ';background:rgba(127,127,127,0.10);' +
      'font-size:0.86rem;line-height:1.5;color:inherit;';
    el.innerHTML = '';
    var chip = document.createElement('span');
    chip.textContent = ex.no_reading ? 'No reading' : 'L' + lv + ' · ' + (ex.label || '');
    chip.style.cssText = 'display:inline-block;margin:0 8px 4px 0;padding:1px 8px;border-radius:999px;' +
      'font-size:0.72rem;font-weight:700;letter-spacing:0.4px;color:#fff;background:' + color + ';';
    var text = document.createElement('span');
    text.textContent = ex.sentence;
    el.appendChild(chip);
    el.appendChild(text);
    return el;
  }

  // Directly below the page header, on every page. The anchor is the header
  // itself (the shell rebuilds what is inside it, never the element), so the
  // place holds whichever script runs first, with or without an h1.
  function place(el) {
    var slot = document.querySelector('[data-level-line]');
    if (slot) { slot.appendChild(el); return; }
    var header = document.querySelector('header, .header');
    var column = document.querySelector('main, .container');
    if (header && header.parentNode && (!column || column.contains(header))) {
      header.parentNode.insertBefore(el, header.nextSibling);
      return;
    }
    // A full-width header above a separate column: top of that column.
    column = column || document.body;
    column.insertBefore(el, column.firstChild);
  }

  function show(ex) {
    if (document.readyState === 'loading') {     // no header to sit under yet
      document.addEventListener('DOMContentLoaded', function () { show(ex); });
      return;
    }
    try {
      var el = box(ex);
      place(el);
      shown = true;
      // The sentence pushes the page down: let the levels guide line up again.
      window.dispatchEvent(new Event('scroll'));
    } catch (e) { /* the page works without it */ }
  }

  function inspect(resp) {
    try {
      if (!resp || !resp.ok) return;
      var ct = (resp.headers && resp.headers.get('content-type')) || '';
      if (ct.indexOf('json') < 0) return;
      resp.clone().json().then(function (d) {
        var ex = findExplainer(d);
        if (ex) show(ex);
      }).catch(function () {});
    } catch (e) { /* ignore */ }
  }

  // 1. Requests the page makes from now on (first load, refresh buttons).
  var origFetch = typeof window.fetch === 'function' ? window.fetch : null;
  if (origFetch) {
    window.fetch = function () {
      var p = origFetch.apply(window, arguments);
      try { p.then(inspect, function () {}); } catch (e) { /* ignore */ }
      return p;
    };
  }

  // 2. A request that finished before this file loaded: read it once more.
  // v1.1.1 (Dec 26 2026): only a backend address counts. The analytics beacon carries the
  // page's own address ("...rhetoric-el_salvador.html"), and when it came last it was read instead.
  function looksLikeRhetoric(url) {
    var u = String(url || '').toLowerCase().split('?')[0];
    if (u.indexOf('/api/') < 0) return false;
    return u.indexOf('rhetoric') >= 0 && u.indexOf(page.replace(/_/g, '')) >= 0 ||
           u.indexOf('rhetoric') >= 0 && u.indexOf(page) >= 0;
  }
  var caughtUp = false;
  function catchUp() {
    if (shown || caughtUp || !origFetch || !window.performance || !performance.getEntriesByType) return;
    var entries = performance.getEntriesByType('resource').filter(function (e) {
      return looksLikeRhetoric(e.name) && !/history|\/trends|refresh=true|force=/.test(e.name);
    });
    if (!entries.length) return;
    caughtUp = true;
    var url = entries[entries.length - 1].name;
    origFetch.call(window, url).then(inspect, function () {});
  }
  window.addEventListener('load', function () { setTimeout(catchUp, 2500); });
  setTimeout(catchUp, 9000);
})();
