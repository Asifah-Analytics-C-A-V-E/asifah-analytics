/*
 * shock-watch.js -- Asifah Analytics
 * v1.1.1 -- 28 December 2026 (c): on the regional pages the line sits below the
 *           BLUF card (the landing pages have no BLUF card: below their map)
 * v1.1.0 -- 28 December 2026 (b): says what happened first, then why it matters,
 *           then the reader numbers. News from after the jump is labelled as newer
 * v1.0.1 -- 28 December 2026: on the GPI the line sits below the Global Pressure
 *           panel, in its column; on no page can it land above the header
 * v1.0.0 -- 27 December 2026
 *
 * A short text when the world suddenly looks at a country. It leaves room for
 * the event that nobody wrote a rule for. The backend's shock_watch.py decides
 * and its shock_voice.py writes; this file only shows it.
 *
 *   country pages    what happened, why it matters, the reader numbers, the sources
 *   regional pages   one opening sentence, then one line for each flagged country,
 *                    below the BLUF card
 *   gpi.html         the same for all of them, below the Global Pressure panel
 *
 * A country with no written text yet shows the plain sentence with the number.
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

  function link(h, words) {
    var a = el('a', 'color:inherit;text-decoration:underline;text-underline-offset:2px;', words || h.title);
    if (/^https?:\/\//i.test(h.link || '')) { a.href = h.link; a.target = '_blank'; a.rel = 'noopener'; }
    if (words) a.title = h.title || '';
    a.setAttribute('dir', 'auto');
    return a;
  }

  // "December 28", from the date in the record, not from the reader's clock
  function day(iso) {
    var m = /^\d{4}-(\d\d)-(\d\d)/.exec(iso || '');
    return m ? ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November',
      'December'][m[1] - 1] + ' ' + Number(m[2]) : '';
  }

  function small(parent) { var p = el('div', 'margin-top:5px;font-size:0.8rem;opacity:0.85;'); parent.appendChild(p); return p; }

  function country(b, x) {
    if (x.prose) {
      b.appendChild(el('span', '', x.prose.said));
      small(b).textContent = x.prose.evidence;
      var src = (x.prose.sources || []).filter(function (s) { return s && s.outlet; });
      if (src.length) {
        var p = small(b);
        p.appendChild(el('span', '', 'Reports: '));
        src.forEach(function (s, i) {
          if (i) p.appendChild(el('span', '', ', '));
          p.appendChild(link(s, s.outlet));
          if (s.date) p.appendChild(el('span', '', ' (' + day(s.date) + ')'));
        });
      }
      return;
    }
    b.appendChild(el('span', '', x.text));
    var h = x.headline;
    if (h && h.title) {
      var n = el('div', 'margin-top:4px;opacity:0.9;');
      n.appendChild(el('span', '', h.after_jump ? 'Newer report (' + day(h.date) + '), from after this jump: ' : 'In the news: '));
      n.appendChild(link(h));
      if (h.outlet) n.appendChild(el('span', '', ' (' + h.outlet + ')'));
      b.appendChild(n);
    }
  }

  function join(names) {
    return names.length < 2 ? names.join('') : names.slice(0, -1).join(', ') + ' and ' + names[names.length - 1];
  }

  // Region and world: the opening sentence, a line for each country, then the numbers.
  function list(b, items, lead) {
    var told = items.filter(function (x) { return x.prose && x.prose.explained; });
    var open = items.filter(function (x) { return x.prose && !x.prose.explained; });
    var bare = items.filter(function (x) { return !x.prose; });
    var first = true;
    function line(who, words) {                 // the first one stands next to the label
      var p = el(first ? 'span' : 'div', first ? '' : 'margin-top:3px;');
      if (who) p.appendChild(el('strong', '', who + ': '));
      p.appendChild(el('span', '', words));
      b.appendChild(p);
      first = false;
    }
    function names(xs) { return join(xs.map(function (x) { return x.name; })); }
    if (told.length > 1) line('', lead || 'Far more people than usual read about ' + items.length + ' countries this week.');
    told.forEach(function (x) { line(x.name, x.prose.clause + '.'); });
    if (open.length) line(names(open), 'The cause is not clear yet.');
    if (bare.length) line('', 'Far more people than usual ' + (told.length || open.length ? 'also ' : '') + 'read about ' + names(bare) + ' this week.');
    var most = items.slice(0, 5).map(function (x) { return x.name + ' ' + x.ratio; });
    small(b).textContent = 'Wikipedia readers on the busiest day, in times the usual number: ' + most.join(', ') +
      (items.length > 5 ? ' and ' + (items.length - 5) + ' more' : '') + '. This is attention, not proof of an event, and it changes no level.';
  }

  function box(items, d) {
    var b = el('div', 'margin:0 0 12px 0;padding:10px 12px;border-radius:8px;border-left:4px solid #a855f7;' +
      'background:rgba(127,127,127,0.10);font-size:0.86rem;line-height:1.5;color:inherit;');
    b.id = 'asifahShockWatch';
    b.className = 'asifah-shock-watch';
    b.setAttribute('role', 'note');
    b.appendChild(el('span', 'display:inline-block;margin:0 8px 4px 0;padding:1px 8px;border-radius:999px;font-size:0.72rem;' +
      'font-weight:700;letter-spacing:0.4px;color:#fff;background:#7e22ce;', 'Shock watch'));
    if (slug) country(b, items[0]);
    else list(b, items, (d.leads || {})[region]);
    return b;
  }

  // GPI: below the Global Pressure panel. Other pages: below the header, and
  // below the level sentence when the page has one. Never above the header.
  function place(b) {
    // The page's own answer comes first: the Global Pressure panel, the BLUF card or the region's map.
    var panel = region === 'all' ? document.getElementById('gpiBanner')
              : region ? document.getElementById('blufCard') || document.querySelector('.targets-grid [data-asifah-region-map]') : null;
    if (panel && panel.closest('.targets-grid')) b.style.gridColumn = '1 / -1';   // the full width of the card grid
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
    place(box(items, d));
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
