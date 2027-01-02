/* Asifah Analytics -- READABLE INK  v1.0.0  (Jan 2 2027)
 *
 * The rhetoric pages were drawn for the dark theme. In the light theme, many of their bright colors (sky blue, amber,
 * mint) put pale text on a white card. This file finds that text and makes its color darker until it is easy to read
 * (contrast 4.5 to 1, the WCAG AA rule). The color stays the same color: amber stays amber, only deeper.
 *
 * It runs in the light theme only, on a pale and plain background only. Badges with a colored background, pictures and
 * the dark theme stay as they are. asifah-standard-shell.js loads it on every rhetoric page.
 */
(function () {
  'use strict';
  if (window.__asifahReadableInk) return;
  window.__asifahReadableInk = true;

  var GOAL = 4.5, root = document.documentElement;
  // A Map from element to [color we set, the color and priority it had before].
  var mine = new Map();

  function rgba(c) {
    var m = /rgba?\(([^)]+)\)/.exec(c || '');
    if (!m) return null;
    var p = m[1].split(/[ ,\/]+/).map(parseFloat);
    return [p[0], p[1], p[2], p.length > 3 && !isNaN(p[3]) ? p[3] : 1];
  }
  function light(c) {
    var v = [0, 1, 2].map(function (i) { var x = c[i] / 255; return x <= 0.03928 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4); });
    return 0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2];
  }
  function over(top, under) {
    return [0, 1, 2].map(function (i) { return top[i] * top[3] + under[i] * (1 - top[3]); }).concat(1);
  }
  function contrast(a, b) { var x = light(a), y = light(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); }

  // The color behind an element, or null where a picture or a gradient with strong color is there.
  function behind(el, seen) {
    if (!el || el === document) return [255, 255, 255, 1];
    if (seen.has(el)) return seen.get(el);
    var s = getComputedStyle(el), own = rgba(s.backgroundColor) || [0, 0, 0, 0], out;
    if (own[3] >= 0.99) out = own;
    else {
      out = behind(el.parentElement, seen);
      if (out && own[3] > 0) out = over(own, out);
    }
    if (out && s.backgroundImage !== 'none') {
      if (/url\(/.test(s.backgroundImage)) { if (el !== document.body && el !== root) out = null; }
      else {
        // the darkest color of the gradient counts
        var worst = null;
        (s.backgroundImage.match(/rgba?\([^)]+\)/g) || []).forEach(function (g) {
          var c = over(rgba(g), out);
          if (!worst || light(c) < light(worst)) worst = c;
        });
        if (worst) out = worst;
      }
    }
    seen.set(el, out);
    return out;
  }

  function hasText(el) {
    for (var n = el.firstChild; n; n = n.nextSibling) if (n.nodeType === 3 && /[\p{L}\p{N}]/u.test(n.nodeValue)) return true;
    return false;
  }

  function undo() {
    mine.forEach(function (was, el) {
      if (el.style.color === was[0]) {          // the page has not set its own color since
        if (was[1]) el.style.setProperty('color', was[1], was[2]); else el.style.removeProperty('color');
      }
    });
    mine.clear();
  }

  function run() {
    if (root.getAttribute('data-theme') !== 'light') { undo(); return; }
    var seen = new Map(), list = document.body.querySelectorAll('*'), todo = [];
    // First read every element, then write, so that the browser lays the page out once.
    for (var i = 0; i < list.length; i++) {
      var el = list[i];
      if (!hasText(el) || /^(SCRIPT|STYLE|OPTION|NOSCRIPT)$/.test(el.tagName) || el.closest('svg, header, .asifah-footer, .leaflet-container, [data-ink="off"]')) continue;
      var s = getComputedStyle(el), ink = rgba(s.color);
      if (!ink || ink[3] === 0) continue;
      var clip = s.webkitBackgroundClip === 'text' || s.backgroundClip === 'text';
      var back = clip ? null : behind(el, seen);
      if (!back || light(back) < 0.6) continue;
      var big = parseFloat(s.fontSize) >= 24 || (parseFloat(s.fontSize) >= 18.6 && parseInt(s.fontWeight, 10) >= 700);
      var goal = big ? 3 : GOAL, shown = over(ink, back);
      if (contrast(shown, back) >= goal) continue;
      var c = shown.slice(0, 3);
      for (var k = 0; k < 40 && contrast(c, back) < goal; k++) c = c.map(function (x) { return x * 0.93; });
      todo.push([el, 'rgb(' + c.map(Math.round).join(', ') + ')']);
    }
    todo.forEach(function (t) {
      var el = t[0], was = mine.get(el);
      var old = was && el.style.color === was[0] ? was : [0, el.style.getPropertyValue('color'), el.style.getPropertyPriority('color')];
      el.style.setProperty('color', t[1], 'important');
      mine.set(el, [el.style.color, old[1], old[2]]);
    });
    mine.forEach(function (was, el) { if (!el.isConnected) mine.delete(el); });
  }

  var timer = null;
  function soon() {
    clearTimeout(timer);
    timer = setTimeout(function () {
      if (window.requestIdleCallback) requestIdleCallback(run, { timeout: 1500 }); else run();
    }, 250);
  }

  function start() {
    soon();
    new MutationObserver(soon).observe(root, { attributes: true, attributeFilter: ['data-theme'] });
    new MutationObserver(function () {
      if (root.getAttribute('data-theme') === 'light') soon();
    }).observe(document.body, { childList: true, subtree: true });
  }
  if (document.body) start(); else document.addEventListener('DOMContentLoaded', start);
})();
