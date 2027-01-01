/*
 * shock-watch.js -- Asifah Analytics
 * v1.3.1 -- 1 January 2027: when the level sentence sits inside a fold (data-level-line),
 *           the alert still goes below the header
 * v1.3.0 -- 28 December 2026 (g): three lengths. The GPI alert is short (what happened,
 *           why it matters) and links to the region's page. The region's page has the
 *           longer text and links to the country's page. The country's page has the
 *           longest one: also what led up to the event, and every report with its headline
 * v1.2.2 -- 28 December 2026 (f): a later event that is not in the text shows as
 *           a newer report, with its date and link
 * v1.2.1 -- 28 December 2026 (e): the reader numbers are sentences
 * v1.2.0 -- 28 December 2026 (d): two forms on the regional pages and the GPI.
 *           PURPLE ALERT, above the summary: the jump is under 48 hours old and
 *           two outlets report the event behind it. QUIET LINE, below the
 *           summary: every other flag (older, or with no confirmed cause)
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
 *   regional pages   the alert above the BLUF card, the quiet line below it (one
 *                    opening sentence, then one line for each flagged country)
 *   gpi.html         the same for all of them, around the Global Pressure panel
 *
 * The backend says when a jump stops being new (alert_until) and what two outlets
 * report (prose). When either is missing, the flag gets the quiet line.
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
  var REGION_PAGE = {
    me: ['rhetoric-index.html', 'Middle East'], europe: ['rhetoric-europe.html', 'Europe'], asia: ['rhetoric-asia.html', 'Asia'],
    africa: ['rhetoric-africa.html', 'Africa'], wha: ['rhetoric-wha.html', 'Western Hemisphere']
  };
  // The country's own page is rhetoric-<name>.html. These countries have no such page yet.
  var COUNTRY_PAGE = { jordan: 'jordan.html', gaza: 'rhetoric-israel.html', estonia: 'rhetoric-baltics.html', latvia: 'rhetoric-baltics.html', lithuania: 'rhetoric-baltics.html' };
  ['bahrain', 'algeria', 'morocco', 'tunisia', 'turkmenistan', 'albania', 'belgium', 'south_sudan', 'ethiopia', 'chad', 'kenya', 'uganda',
    'tanzania', 'madagascar', 'guinea', 'equatorial_guinea'].forEach(function (c) { COUNTRY_PAGE[c] = c + '-stability.html'; });
  var CLOSING = 'This is attention, not proof of an event, and it changes no level.';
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

  // One line for a headline, with its link. News from after the jump says so.
  function report(b, h, after, name) {
    if (!h || !h.title) return;
    var n = el('div', 'margin-top:4px;opacity:0.9;');
    n.appendChild(el('span', '', after ? 'Newer report' + (name ? ' on ' + name : '') + ' (' + day(h.date) + '), from after this jump: ' : 'In the news: '));
    n.appendChild(link(h));
    if (h.outlet) n.appendChild(el('span', '', ' (' + h.outlet + ')'));
    b.appendChild(n);
  }

  // "Read more on the Africa page", to a page of this site
  function more(parent, page, words) {
    var a = el('a', 'color:inherit;font-weight:700;text-decoration:underline;text-underline-offset:2px;', words);
    a.href = page;
    parent.appendChild(a);
  }

  function pageOf(x) { return COUNTRY_PAGE[x.country] || 'rhetoric-' + ((x.pages || [])[0] || x.country) + '.html'; }

  function country(b, x) {
    if (x.prose) {
      b.appendChild(el('span', '', x.prose.said));
      if (x.prose.led_up) b.appendChild(el('div', 'margin-top:4px;', 'What led up to it: ' + x.prose.led_up));
      report(b, x.prose.newer, true);
      small(b).textContent = x.prose.evidence;
      var src = (x.prose.sources || []).filter(function (s) { return s && s.outlet; });
      if (src.length) {
        var p = small(b);
        p.appendChild(el('span', '', 'The reports behind this text:'));
        src.forEach(function (s) {                 // the longest read: each report with its headline
          var one = el('div', 'margin-top:2px;');
          one.appendChild(el('span', '', (s.date ? day(s.date) + ', ' : '') + s.outlet + ': '));
          one.appendChild(link(s));
          p.appendChild(one);
        });
      }
      return;
    }
    b.appendChild(el('span', '', x.text));
    report(b, x.headline, (x.headline || {}).after_jump);
  }

  function join(names) {
    return names.length < 2 ? names.join('') : names.slice(0, -1).join(', ') + ' and ' + names[names.length - 1];
  }

  // 10.2 reads "10 times", and 2.5 reads "2.5 times"
  function times(x) { return String(x.ratio >= 3 ? Math.round(x.ratio) : x.ratio); }

  // The reader number of one country as a sentence. The backend writes it; an older text has none.
  function readers(x) {
    return (x.prose && x.prose.readers) || 'On the busiest day' + (x.peak_day ? ', ' + day(x.peak_day) : '') + ', the Wikipedia page on ' +
      (x.article || x.name) + ' had about ' + times(x) + ' times its usual readers.';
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
    items.forEach(function (x) { if (x.prose) report(b, x.prose.newer, true, x.name); });
    small(b).textContent = (items.length === 1 ? readers(items[0]) :
      'On the busiest day, the Wikipedia pages had far more readers than usual: ' + join(items.slice(0, 5).map(function (x, i) {
        return (i ? '' : 'about ') + times(x) + (i ? ' times for ' : ' times as many for ') + x.name;
      })) + '.') + ' ' + CLOSING;
  }

  // Under 48 hours old, and two different outlets report the event behind it.
  function isAlert(x) {
    var until = Date.parse(x.alert_until || ''), seen = {};
    if (!region || !(Date.now() < until) || !x.prose || x.prose.explained !== true) return false;
    (x.prose.sources || []).forEach(function (s) {        // a report from after the jump cannot be its cause
      if (s && s.outlet && !s.since) seen[s.outlet.toLowerCase().trim()] = 1;
    });
    return Object.keys(seen).length >= 2;
  }

  // The GPI: what happened and why it matters, then the way to the region's page.
  function brief(b, x) {
    var parts = (x.prose.said || '').match(/[^\s].*?[a-z0-9\u201d)]\.(?=\s+[A-Z]|\s*$)/g) || [];     // an older server sends no parts
    var one = el('div', 'margin:0 0 10px 0;color:#ffffff;'), to = REGION_PAGE[x.region];
    one.appendChild(el('div', 'font-size:1.08rem;font-weight:700;color:#ffffff;', x.name + ': ' + (x.prose.happened || parts[0] || x.prose.clause + '.')));
    var why = el('div', 'margin-top:3px;color:#ffffff;', (x.prose.why || (parts.length > 1 ? parts[parts.length - 1] : '')) + ' ');
    if (to) more(why, to[0], 'Read more on the ' + to[1] + ' page');
    one.appendChild(why);
    b.appendChild(one);
  }

  // The alert: what happened first. The reader numbers come last and small.
  function alertBox(items) {
    var b = el('div', 'margin:0 0 14px 0;padding:12px 16px 13px;border-radius:10px;border:2px solid #d8b4fe;background:#7e22ce;' +
      'color:#ffffff;font-size:0.95rem;line-height:1.5;box-shadow:0 0 0 3px rgba(126,34,206,0.28);overflow-wrap:anywhere;');
    b.id = 'asifahShockAlert';
    b.className = 'asifah-shock-alert';
    b.setAttribute('role', 'region');
    b.setAttribute('aria-label', 'Shock watch alert');
    b.appendChild(el('div', 'display:inline-block;margin:0 0 6px 0;padding:2px 10px;border-radius:999px;background:#ffffff;color:#6b21a8;' +
      'font-size:0.74rem;font-weight:800;letter-spacing:0.8px;', 'SHOCK WATCH'));
    items.slice(0, 3).forEach(function (x) {
      if (region === 'all') { brief(b, x); return; }
      var one = el('div', 'margin:0 0 8px 0;color:#ffffff;');
      // One or two countries: the first sentence in bold, then the rest. More: one line for each.
      var said = items.length < 3 && /^(.{30,}?[a-z0-9\u201d)]\.)(?:\s+(?=[A-Z])([\s\S]*))?$/.exec(x.prose.said || '');
      one.appendChild(el('div', 'font-size:1.08rem;font-weight:700;color:#ffffff;', x.name + ': ' + (said ? said[1] : x.prose.clause + '.')));
      if (said && said[2]) one.appendChild(el('div', 'margin-top:3px;color:#ffffff;', said[2]));
      report(one, x.prose.newer, true);
      var src = (x.prose.sources || []).filter(function (s) { return s && s.outlet; });
      var p = el('div', 'margin-top:4px;font-size:0.8rem;color:#f3e8ff;');
      p.appendChild(el('span', '', 'Reports: '));
      src.forEach(function (s, i) {
        if (i) p.appendChild(el('span', '', ', '));
        p.appendChild(link(s, s.outlet));
        if (s.date) p.appendChild(el('span', '', ' (' + day(s.date) + ')'));
      });
      one.appendChild(p);
      var last = el('div', 'margin-top:4px;color:#ffffff;');
      more(last, pageOf(x), 'Full read on the ' + x.name + ' page');
      one.appendChild(last);
      b.appendChild(one);
    });
    if (items.length > 3) b.appendChild(el('div', 'margin:0 0 8px 0;color:#ffffff;', 'Also: ' + join(items.slice(3).map(function (x) { return x.name; })) + '.'));
    b.appendChild(el('div', 'font-size:0.78rem;color:#f3e8ff;', (region === 'all' ? 'Far more people than usual read about ' +
      join(items.map(function (x) { return x.name; })) + ' on Wikipedia.' : items.slice(0, 3).map(readers).join(' ')) + ' ' + CLOSING));
    return b;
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

  // The page's own answer: the Global Pressure panel, the BLUF card or the region's map.
  // The alert goes above it and the quiet line below it. Other pages: below the header,
  // and below the level sentence when the page has one. Never above the header.
  function place(b, onTop) {
    var panel = region === 'all' ? document.getElementById('gpiBanner')
              : region ? document.getElementById('blufCard') || document.querySelector('.targets-grid [data-asifah-region-map]') : null;
    if (panel && panel.closest('.targets-grid')) b.style.gridColumn = '1 / -1';   // the full width of the card grid
    if (onTop && panel && panel.parentNode) { panel.parentNode.insertBefore(b, panel); return; }
    var said = document.getElementById('asifahLevelExplainer');
    var after = panel || (said && !said.closest('[data-level-line]') ? said : null) || document.querySelector('header, .header');
    var column = document.querySelector('main, .container');
    var above = after && column && (after.compareDocumentPosition(column) & Node.DOCUMENT_POSITION_FOLLOWING);
    if (after && after.parentNode && (!column || column.contains(after) || !above)) after.parentNode.insertBefore(b, after.nextSibling);
    else { column = column || document.body; column.insertBefore(b, column.firstChild); }   // a full-width header, then the column
  }

  function show(d) {
    var items = ((d && d.active) || []).filter(function (x) {
      return region ? (region === 'all' || x.region === region) : (x.pages || []).indexOf(slug) >= 0;
    });
    if (!items.length || document.getElementById('asifahShockWatch') || document.getElementById('asifahShockAlert')) return;
    var alerts = items.filter(isAlert), quiet = items.filter(function (x) { return !isAlert(x); });
    // The opening sentence was written for all of them. With an alert above, the quiet line has its own.
    if (quiet.length) place(box(quiet, alerts.length ? {} : d));
    if (alerts.length) place(alertBox(alerts), true);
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
