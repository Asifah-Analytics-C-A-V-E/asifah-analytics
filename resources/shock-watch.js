/*
 * shock-watch.js -- Asifah Analytics
 * v1.0.1 -- 28 December 2026: on the GPI the line sits below the Global Pressure
 *           panel, in its column; on no page can it land above the header
 * v1.0.0 -- 27 December 2026
 *
 * One line when the world suddenly looks at a country: "4 times as many people
 * as usual read about Cuba". It leaves room for the event that nobody wrote a
 * rule for. The backend's shock_watch.py decides; this file only shows it.
 *
 *   country pages    this country's flag, below the page header
 *   regional pages   one line that names the region's flagged countries
 *   gpi.html         one line that names all of them, below the Global Pressure panel
 *
 * No flag, no line: nothing is drawn and no space is kept. The line never
 * changes a level. One small request per page, kept for 30 minutes.
 *
 * Loaded by asifah-standard-shell.js.
 */
(function () {
  'use strict';
  if (window.__asifahShockWatch) return;
  window.__asifahShockWatch = true;

  var API = 'https://asifah-backend.onrender.com/api/shock-watch';
  var KEEP = 'asifah-shock-watch', KEEP_MS = 30 * 60 * 1000;
  var REGIONS = {
    'middle-east.html': 'me', 'rhetoric-index.html': 'me', 'europe.html': 'europe', 'rhetoric-europe.html': 'europe',
    'asia.html': 'asia', 'rhetoric-asia.html': 'asia', 'africa.html': 'africa', 'rhetoric-africa.html': 'africa',
    'wha.html': 'wha', 'rhetoric-wha.html': 'wha'
  };
  var OWN_PAGES = ['russia', 'ukraine', 'israel', 'jordan', 'greenland', 'poland', 'syria-conflicts', 'iran-protests'];

  var file = (location.pathname.split('/').pop() || '').toLowerCase();
  var region = REGIONS[file] || (file === 'gpi.html' ? 'all' : '');
  var slug = '';
  if (!region) {
    var m = file.match(/^rhetoric-([a-z_-]+)\.html$/) || file.match(/^([a-z_-]+)-stability\.html$/) || file.match(/^([a-z-]+)\.html$/);
    if (!m || (file === m[1] + '.html' && OWN_PAGES.indexOf(m[1]) < 0)) return;
    slug = m[1].replace(/-/g, '_');
  }

  function el(tag, css, text) {
    var e = document.createElement(tag);
    if (css) e.style.cssText = css;
    if (text != null) e.textContent = text;
    return e;
  }

  function link(h) {
    var a = el('a', 'color:inherit;text-decoration:underline;text-underline-offset:2px;', h.title);
    if (/^https?:\/\//i.test(h.link || '')) { a.href = h.link; a.target = '_blank'; a.rel = 'noopener'; }
    a.setAttribute('dir', 'auto');
    return a;
  }

  function times(x) { return x.ratio + ' times usual'; }

  function box(items) {
    var b = el('div', 'margin:0 0 12px 0;padding:10px 12px;border-radius:8px;border-left:4px solid #a855f7;' +
      'background:rgba(127,127,127,0.10);font-size:0.86rem;line-height:1.5;color:inherit;');
    b.id = 'asifahShockWatch';
    b.className = 'asifah-shock-watch';
    b.setAttribute('role', 'note');
    b.appendChild(el('span', 'display:inline-block;margin:0 8px 4px 0;padding:1px 8px;border-radius:999px;font-size:0.72rem;' +
      'font-weight:700;letter-spacing:0.4px;color:#fff;background:#7e22ce;', 'Shock watch'));
    if (slug) {
      var one = items[0];
      b.appendChild(el('span', '', one.text));
      if (one.headline && one.headline.title) {
        var p = el('div', 'margin-top:4px;opacity:0.9;');
        p.appendChild(el('span', '', 'In the news: '));
        p.appendChild(link(one.headline));
        if (one.headline.outlet) p.appendChild(el('span', '', ' (' + one.headline.outlet + ')'));
        b.appendChild(p);
      }
      return b;
    }
    var names = items.slice(0, 5).map(function (x) { return x.name + ' (' + times(x) + ')'; });
    if (items.length > 5) names.push((items.length - 5) + ' more');
    b.appendChild(el('span', '', 'Sudden attention on ' + names.join(', ') + '. The figure is one day of Wikipedia readers against the usual. ' +
      'It shows that the world is looking, not that something bad happened. It does not change a level.'));
    return b;
  }

  // GPI: below the Global Pressure panel. Other pages: below the header, and
  // below the level sentence when the page has one. Never above the header.
  function place(b) {
    var panel = region === 'all' && document.getElementById('gpiBanner');
    var after = panel || document.getElementById('asifahLevelExplainer') || document.querySelector('header, .header');
    var column = document.querySelector('main, .container');
    var above = after && column && (after.compareDocumentPosition(column) & Node.DOCUMENT_POSITION_FOLLOWING);
    if (after && after.parentNode && (!column || column.contains(after) || !above)) after.parentNode.insertBefore(b, after.nextSibling);
    else { column = column || document.body; column.insertBefore(b, column.firstChild); }   // a full-width header, then the column
  }

  function show(d) {
    var items = ((d && d.active) || []).filter(function (x) {
      return region ? (region === 'all' || x.region === region) : (x.pages || []).indexOf(slug) >= 0;
    });
    if (!items.length || document.getElementById('asifahShockWatch')) return;
    place(box(items));
    window.dispatchEvent(new Event('scroll'));       // the levels guide lines up again
  }

  function ready(fn) {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', fn);
    else fn();
  }

  function kept() {
    try {
      var k = JSON.parse(sessionStorage.getItem(KEEP) || 'null');
      return k && Date.now() - k.at < KEEP_MS ? k.d : null;
    } catch (e) { return null; }
  }

  function draw(d) { ready(function () { try { show(d); } catch (e) { /* the page works without it */ } }); }

  var old = kept();
  if (old) { draw(old); return; }
  fetch(API).then(function (r) { return r.ok ? r.json() : null; }).then(function (d) {
    if (!d || !d.active) return;
    if (d.available !== false) try { sessionStorage.setItem(KEEP, JSON.stringify({ at: Date.now(), d: d })); } catch (e) { /* private window */ }
    draw(d);
  }).catch(function () { /* no line when the backend cannot be read */ });
})();
