/* Asifah Analytics -- ACTOR MATRIX FOLD  v1.0.0  (Dec 27 2026)
 *
 * Keeps the Actor Matrix box on the regional landing pages short.
 *   closed (the default): title, the "Highest:" line, the five highest pairs,
 *                         one line that counts the rest, and "Show all N pairs"
 *   open:                 everything the page drew, with "Show fewer" at the
 *                         top and at the bottom
 *
 * Each page still draws its own matrix. After it does, it calls
 *   window.AsifahMatrixFold(panel, pairs, rowHtml)
 *     panel    the #actorMatrixPanel element, already filled in
 *     pairs    the pairs array from the backend
 *     rowHtml  the page's own function that draws one pair (it does the escaping)
 * If this file does not load, the page shows the full matrix as before.
 *
 * A pair with no reading is a gap: it never takes one of the five places, and
 * the count line says how many there are. A gap is never shown as L0.
 */
(function () {
  'use strict';
  var TOP = 5;

  var css = '.amx-fold[hidden]{display:none !important}' +
    '.amx-count{font-size:12px;line-height:1.5;opacity:.8;margin:10px 0 0}' +
    '.amx-role{display:block;font-size:11px;font-weight:700;color:#b45309}[data-theme="dark"] .amx-role{color:#fbbf24}' +
    '.amx-more{display:block;width:100%;min-height:44px;margin:12px 0 0;padding:10px 16px;box-sizing:border-box;' +
      'font:inherit;font-size:13px;font-weight:700;color:#6d28d9;background:rgba(167,139,250,.12);' +
      'border:1.5px solid rgba(124,58,237,.55);border-radius:8px;cursor:pointer}' +
    '.amx-more:hover{background:rgba(167,139,250,.24)}' +
    '.amx-more:focus-visible{outline:3px solid #a78bfa;outline-offset:2px}' +
    '[data-theme="dark"] .amx-more{color:#c4b5fd;border-color:rgba(167,139,250,.6)}' +
    '@media (min-width:700px){.amx-more{width:auto;min-width:220px}}';

  function isRead(c) { return !!c && c.state === 'read'; }
  function level(c) { var n = parseInt(c && c.level, 10); return isNaN(n) ? 0 : n; }
  function count(n, one, many) { return n + ' ' + (n === 1 ? one : many); }

  function countLine(pairs, read, shown) {
    var gaps = pairs.length - read.length, out = [];
    if (read.length > shown.length) {
      out.push('These are the ' + shown.length + ' highest of ' + pairs.length + ' pairs.');
      var last = level(shown[shown.length - 1]);
      var tied = read.slice(shown.length).filter(function (c) { return level(c) === last; }).length;
      if (tied) out.push(count(tied, 'more pair is', 'more pairs are') + ' also at L' + last + '.');
    }
    if (gaps) out.push(count(gaps, 'pair has', 'pairs have') + ' no reading now. No reading does not mean calm.');
    return out.join(' ');
  }

  function button(id) {
    var b = document.createElement('button');
    b.type = 'button'; b.className = 'amx-more'; b.setAttribute('aria-controls', id);
    return b;
  }

  window.AsifahMatrixFold = function (panel, pairs, rowHtml) {
    if (!panel || !Array.isArray(pairs) || typeof rowHtml !== 'function') return;
    if (pairs.length <= TOP) return;                         // already short
    if (!document.getElementById('amxFoldCss')) {
      var st = document.createElement('style'); st.id = 'amxFoldCss'; st.textContent = css;
      document.head.appendChild(st);
    }
    // Same order as the page: highest level first, ties in the backend's order.
    var read = pairs.filter(isRead).sort(function (a, b) { return level(b) - level(a); });
    var shown = read.slice(0, TOP);

    // Everything after the title and the "Highest:" line goes into the fold.
    var heads = panel.querySelectorAll('.amx-title, .amx-q');
    var lastHead = heads[heads.length - 1];
    if (!lastHead || lastHead.parentNode !== panel) return;
    var full = document.createElement('div');
    full.className = 'amx-fold'; full.id = 'amxFull'; full.hidden = true;
    while (lastHead.nextSibling) full.appendChild(lastHead.nextSibling);

    var brief = document.createElement('div');
    brief.className = 'amx-fold';
    brief.innerHTML = shown.length ? '<div class="amx-grid">' + shown.map(rowHtml).join('') + '</div>' : '';
    // The full list groups the pairs under headings. The short list has none, so a
    // backer (A supports B) carries its heading's words and does not read as pressure.
    var backing = full.querySelector('.amx-kind.patron');
    if (backing) Array.prototype.forEach.call(brief.querySelectorAll('.amx-row.patron .amx-pair'), function (el) {
      var role = document.createElement('span'); role.className = 'amx-role'; role.textContent = backing.textContent;
      el.insertBefore(role, el.querySelector('.amx-src'));
    });
    var line = countLine(pairs, read, shown);
    if (line) {
      var p = document.createElement('div'); p.className = 'amx-count'; p.textContent = line;
      brief.appendChild(p);
    }

    var main = button(full.id), end = button(full.id);
    end.textContent = 'Show fewer';
    end.setAttribute('aria-expanded', 'true');
    full.appendChild(end);
    panel.appendChild(brief); panel.appendChild(main); panel.appendChild(full);

    function set(open) {
      full.hidden = !open; brief.hidden = open;
      main.textContent = open ? 'Show fewer' : 'Show all ' + pairs.length + ' pairs';
      main.setAttribute('aria-expanded', open ? 'true' : 'false');
    }
    function toggle(open) {
      set(open);
      main.focus({preventScroll: true});
      // The box just changed height. If its top is off the screen, bring it back,
      // clear of the menu button that floats at the top of narrow screens.
      var top = panel.getBoundingClientRect().top;
      if (top < 0 || top > window.innerHeight - 80) window.scrollBy(0, top - (window.innerWidth < 1024 ? 72 : 12));
    }
    main.addEventListener('click', function () { toggle(full.hidden); });
    end.addEventListener('click', function () { toggle(false); });
    set(false);
  };
})();
