/* travel-advisory.js -- the live U.S. State Department box (Dec 24 2026)

   Rachel, Dec 24 2026: "make all advisories live so they self update!"

   A page holds one empty box and no level:

     <div class="asf-ta" data-ta-region="me" data-ta-country="oman"
          data-ta-name="Oman" data-ta-flag="...">  (link to State inside)  </div>
     <script src="resources/travel-advisory.js" defer></script>

   data-ta-region   me | europe | asia | wha | africa  (which backend to ask)
   data-ta-country  the backend's key for the country
   data-ta-also     optional extra places on one line: "gaza:Gaza,west_bank:West Bank"

   Each backend reads State's list once a day and keeps a saved copy, so a page
   view costs State nothing. If State can't be read, the backend sends the last
   saved level and this box shows its date. If the backend can't be read, the
   box says so and links to State. It never shows a typed-in level. */
(function () {
  'use strict';
  if (window.AsifahTravelAdvisory) return;

  var ENDPOINTS = {
    me:     'https://asifah-backend.onrender.com/api/travel-advisories',
    europe: 'https://asifa-europe-backend.onrender.com/api/europe/travel-advisories',
    asia:   'https://asifah-asia-backend.onrender.com/api/asia/travel-advisories',
    wha:    'https://asifah-wha-backend.onrender.com/api/wha/travel-advisories',
    africa: 'https://asifah-africa-backend.onrender.com/api/africa/travel-advisories'
  };
  var LIST_URL = 'https://travel.state.gov/content/travel/en/traveladvisories/traveladvisories.html';
  var COLORS = { 1: '#10b981', 2: '#f59e0b', 3: '#f97316', 4: '#ef4444' };
  var LABELS = { 1: 'Exercise Normal Precautions', 2: 'Exercise Increased Caution', 3: 'Reconsider Travel', 4: 'Do Not Travel' };
  var RETRY_MS = 45000;      // one second try, for a backend that is still waking up
  var TIMEOUT_MS = 75000;

  var CSS =
    '.asf-ta{display:flex;align-items:center;gap:14px;flex-wrap:wrap;box-sizing:border-box;width:100%;margin:0 0 18px;padding:14px 20px;' +
      'background:linear-gradient(135deg,#1e3a5f 0%,#2c5282 100%);border:2px solid #64748b;border-radius:10px;color:#e2e8f0;' +
      'box-shadow:0 4px 12px rgba(0,0,0,0.15);text-align:left}' +
    '.asf-ta-flag{font-size:24px;line-height:1;flex-shrink:0}' +
    '.asf-ta-main{flex:1 1 240px;min-width:0}' +
    '.asf-ta-head{display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:4px}' +
    '.asf-ta-title{font-size:11px;font-weight:700;letter-spacing:1.2px;text-transform:uppercase;color:#bfdbfe}' +
    '.asf-ta-level{font-size:11px;font-weight:800;letter-spacing:1px;padding:2px 8px;border-radius:3px;background:#64748b;color:#fff;white-space:nowrap}' +
    '.asf-ta-level.dark{color:#111827}' +
    '.asf-ta-text{font-size:13px;line-height:1.5;color:#e2e8f0}' +
    '.asf-ta-text strong{color:#fff}' +
    '.asf-ta-also{font-size:12px;line-height:1.5;margin-top:4px;color:#e2e8f0}' +
    '.asf-ta-date{font-size:11px;margin-top:4px;color:#cbd5e1}' +
    '.asf-ta a.asf-ta-link{flex-shrink:0;padding:8px 14px;background:rgba(255,255,255,0.15);border:1px solid rgba(255,255,255,0.35);' +
      'border-radius:6px;color:#fff;text-decoration:none;font-size:11px;font-weight:700;white-space:nowrap}' +
    '.asf-ta-toggle{display:none}' +
    // Phones: one short block with the level always in view; a tap opens the rest.
    '@media (max-width:700px){.asf-ta{padding:10px 14px;gap:10px}.asf-ta-head{margin-bottom:0}' +
      '.asf-ta-toggle{display:block;flex-shrink:0;min-height:40px;padding:0 4px;background:transparent;border:0;color:#fff;font:inherit;' +
        'font-size:12px;font-weight:800;letter-spacing:1px;text-transform:uppercase;cursor:pointer}' +
      '.asf-ta-folded .asf-ta-text,.asf-ta-folded .asf-ta-also,.asf-ta-folded .asf-ta-date,.asf-ta-folded a.asf-ta-link{display:none}}';

  function make(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }
  function day(value) {
    var m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(value || ''));
    if (!m) return '';
    var M = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
    return M[+m[2] - 1] ? M[+m[2] - 1] + ' ' + (+m[3]) + ', ' + m[1] : '';
  }
  function safeLink(url) {
    return /^https:\/\/travel\.state\.gov\//.test(String(url || '')) ? url : LIST_URL;
  }
  function goodLevel(a) {
    var n = a && Number(a.level);
    return n >= 1 && n <= 4 && Math.floor(n) === n ? n : 0;
  }

  function frame(box) {
    var name = box.getAttribute('data-ta-name') || 'this country';
    box.textContent = '';
    if (box.getAttribute('data-ta-flag')) box.appendChild(make('div', 'asf-ta-flag', box.getAttribute('data-ta-flag')));
    var main = make('div', 'asf-ta-main'), head = make('div', 'asf-ta-head');
    var parts = {
      level: make('span', 'asf-ta-level', 'LOADING'),
      text: make('div', 'asf-ta-text', 'Reading the current State Department advisory\u2026'),
      also: make('div', 'asf-ta-also'),
      date: make('div', 'asf-ta-date'),
      link: make('a', 'asf-ta-link', 'VIEW ADVISORY \u2192')
    };
    head.appendChild(make('span', 'asf-ta-title', 'U.S. State Department \u2014 ' + name + ' Travel Advisory'));
    head.appendChild(parts.level);
    main.appendChild(head); main.appendChild(parts.text); main.appendChild(parts.also); main.appendChild(parts.date);
    parts.link.href = LIST_URL; parts.link.target = '_blank'; parts.link.rel = 'noopener';
    var toggle = make('button', 'asf-ta-toggle', 'Read \u25BE');
    toggle.type = 'button';
    toggle.setAttribute('aria-expanded', 'false');
    toggle.addEventListener('click', function () {
      var open = !box.classList.toggle('asf-ta-folded');
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      toggle.textContent = open ? 'Close \u25B4' : 'Read \u25BE';
    });
    box.classList.add('asf-ta-folded');
    box.appendChild(main); box.appendChild(toggle); box.appendChild(parts.link);
    parts.also.hidden = parts.date.hidden = true;
    box.setAttribute('role', 'region');
    box.setAttribute('aria-label', name + ' travel advisory');
    return parts;
  }

  function showUnavailable(box, parts) {
    parts.level.textContent = 'UNAVAILABLE';
    parts.text.textContent = 'The current level could not be read just now. The button opens the State Department\u2019s own list.';
    box.setAttribute('data-ta-state', 'unavailable');
  }

  function show(box, parts, data) {
    var all = (data && data.advisories) || {};
    var a = all[box.getAttribute('data-ta-country')], level = goodLevel(a);
    if (!level) return false;
    var name = box.getAttribute('data-ta-name') || '';
    parts.level.textContent = 'LEVEL ' + level;
    parts.level.style.background = COLORS[level];
    parts.level.className = 'asf-ta-level' + (level === 4 ? '' : ' dark');
    box.style.borderColor = COLORS[level];
    parts.text.textContent = '';
    parts.text.appendChild(make('strong', '', a.level_label || LABELS[level]));
    var s = String(a.short_summary || '').trim();
    // State's first line carries on from the label: "Reconsider Travel" + "to Oman due to ..."
    if (s) parts.text.appendChild(document.createTextNode((/^(to|in)\s/.test(s) ? ' ' : ' \u2014 ') + s));
    if (box.hasAttribute('data-ta-check-name') && String(a.title || '').toLowerCase().indexOf(name.toLowerCase()) < 0) {
      parts.text.appendChild(document.createTextNode(' State has no separate entry for ' + name + ' today, so this is: ' + a.title + '.'));
    }
    var extras = (box.getAttribute('data-ta-also') || '').split(',').map(function (pair) {
      var bits = pair.split(':'), l = goodLevel(all[(bits[0] || '').trim()]);
      return l ? (bits[1] || bits[0]).trim() + ': Level ' + l + ', ' + LABELS[l] : '';
    }).filter(Boolean);
    parts.also.textContent = extras.join(' \u00b7 ');
    parts.also.hidden = !extras.length;
    var issued = day(a.updated || a.published), read = day(a.last_read || data.checked_at || data.last_updated);
    var line = [];
    if (issued) line.push('Updated by State ' + issued);
    if (a.stale) line.push('last saved level' + (read ? ', read ' + read : ''));
    else if (read) line.push('read ' + read);
    parts.date.textContent = line.join(' \u00b7 ');
    parts.date.hidden = !line.length;
    parts.link.href = safeLink(a.link);
    box.setAttribute('data-ta-state', a.stale ? 'saved' : 'live');
    return true;
  }

  function read(url) {
    var opts = {}, timer = null;
    if (window.AbortController) {
      var ctl = new AbortController();
      opts.signal = ctl.signal;
      timer = setTimeout(function () { ctl.abort(); }, TIMEOUT_MS);
    }
    return fetch(url, opts).then(function (r) {
      if (!r.ok) throw new Error('HTTP ' + r.status);
      return r.json();
    }).then(function (d) { clearTimeout(timer); return d; },
            function (e) { clearTimeout(timer); throw e; });
  }

  function start() {
    var boxes = Array.prototype.slice.call(document.querySelectorAll('.asf-ta[data-ta-country]'));
    if (!boxes.length) return;
    if (!document.getElementById('asf-ta-css')) {
      var st = make('style', '', CSS); st.id = 'asf-ta-css'; document.head.appendChild(st);
    }
    var byRegion = {};
    boxes.forEach(function (b) {
      var item = { box: b, parts: frame(b) }, region = b.getAttribute('data-ta-region');
      if (!ENDPOINTS[region]) { showUnavailable(b, item.parts); return; }
      (byRegion[region] = byRegion[region] || []).push(item);
    });
    Object.keys(byRegion).forEach(function (region) {
      var items = byRegion[region];
      function attempt(last) {
        read(ENDPOINTS[region]).then(function (d) {
          return items.filter(function (it) { return !show(it.box, it.parts, d); });
        }, function () { return items; }).then(function (unread) {
          items = unread;
          items.forEach(function (it) { showUnavailable(it.box, it.parts); });
          if (items.length && !last) setTimeout(function () { attempt(true); }, RETRY_MS);
        });
      }
      attempt(false);
    });
  }

  window.AsifahTravelAdvisory = { start: start };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();
