/* =====================================================================
   Asifah Analytics -- World Clock strip  (v1.0.1, Dec 5 2026: sits under the Worldwide Caution)
   ---------------------------------------------------------------------
   A slim row of clocks under the header on the five regional hub pages:
   Washington and London on every page, then the capitals that matter
   for that region. Runs entirely in the browser (Intl time zones):
   no backend, no API, no cost, and daylight-saving handled by the
   browser's own time-zone data.

   Each clock shows: local time, the day if it differs from Washington,
   the UTC offset, day/night, and a WEEKEND chip when offices there are
   shut (the Gulf and Israel weekend is Fri-Sat, Iran's is Fri).

   Loaded by asifah-standard-shell.js on hub pages only. To change a
   region's cities, edit CLOCK_SETS below -- nothing else.
   ===================================================================== */
(function () {
  'use strict';
  if (window.__asifahWorldClock) return;
  window.__asifahWorldClock = '1.0.0';

  var DC     = { label: 'Washington', tz: 'America/New_York', weekend: [6, 0] };
  var LONDON = { label: 'London',     tz: 'Europe/London',    weekend: [6, 0] };

  // weekend: days of the week offices are closed (0 = Sunday ... 6 = Saturday)
  var CLOCK_SETS = {
    'middle-east.html': [DC, LONDON,
      { label: 'Beirut',    tz: 'Asia/Beirut',    weekend: [6, 0] },
      { label: 'Jerusalem', tz: 'Asia/Jerusalem', weekend: [5, 6] },
      { label: 'Riyadh',    tz: 'Asia/Riyadh',    weekend: [5, 6] },
      { label: 'Tehran',    tz: 'Asia/Tehran',    weekend: [5] }],
    'africa.html': [DC, LONDON,
      { label: 'Dakar',     tz: 'Africa/Dakar',        weekend: [6, 0] },
      { label: 'Lagos',     tz: 'Africa/Lagos',        weekend: [6, 0] },
      { label: 'Kigali',    tz: 'Africa/Kigali',       weekend: [6, 0] },
      { label: 'Nairobi',   tz: 'Africa/Nairobi',      weekend: [6, 0] }],
    'asia.html': [DC, LONDON,
      { label: 'New Delhi', tz: 'Asia/Kolkata',     weekend: [0] },
      { label: 'Beijing',   tz: 'Asia/Shanghai',    weekend: [6, 0] },
      { label: 'Tokyo',     tz: 'Asia/Tokyo',       weekend: [6, 0] },
      { label: 'Sydney',    tz: 'Australia/Sydney', weekend: [6, 0] }],
    'europe.html': [DC, LONDON,
      { label: 'Brussels',  tz: 'Europe/Brussels',  weekend: [6, 0] },
      { label: 'Kyiv',      tz: 'Europe/Kyiv',      weekend: [6, 0] },
      { label: 'Moscow',    tz: 'Europe/Moscow',    weekend: [6, 0] },
      { label: 'Ankara',    tz: 'Europe/Istanbul',  weekend: [6, 0] }],
    'wha.html': [DC, LONDON,
      { label: 'Mexico City',  tz: 'America/Mexico_City',            weekend: [6, 0] },
      { label: 'Caracas',      tz: 'America/Caracas',                weekend: [6, 0] },
      { label: 'Brasília',     tz: 'America/Sao_Paulo',              weekend: [6, 0] },
      { label: 'Buenos Aires', tz: 'America/Argentina/Buenos_Aires', weekend: [6, 0] }]
  };

  var page = (location.pathname.split('/').pop() || 'index.html').toLowerCase();
  var SET = CLOCK_SETS[page];
  if (!SET) return;

  var DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  function parts(tz, now) {
    // Returns {h, m, dow, dayKey, offset} for a time zone, using only Intl.
    var f = new Intl.DateTimeFormat('en-GB', {
      timeZone: tz, hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
      weekday: 'short', year: 'numeric', month: '2-digit', day: '2-digit'
    });
    var o = {};
    f.formatToParts(now).forEach(function (p) { o[p.type] = p.value; });
    var dow = DAYS.indexOf(o.weekday);
    // UTC offset in minutes = (wall clock in tz) - (UTC wall clock)
    var asUTC = Date.UTC(+o.year, +o.month - 1, +o.day, +o.hour, +o.minute);
    var nowUTC = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate(),
                          now.getUTCHours(), now.getUTCMinutes());
    var off = Math.round((asUTC - nowUTC) / 60000);
    return { h: +o.hour, m: o.minute, dow: dow, dayKey: o.year + o.month + o.day, offset: off };
  }

  function fmtOffset(min) {
    var sign = min >= 0 ? '+' : '−';
    var a = Math.abs(min), h = Math.floor(a / 60), m = a % 60;
    return 'UTC' + sign + h + (m ? ':' + (m < 10 ? '0' : '') + m : '');
  }

  function injectStyle() {
    if (document.getElementById('asifah-world-clock-css')) return;
    var css =
      '#asifah-world-clock{display:flex;gap:6px;overflow-x:auto;padding:6px 10px;margin:0 auto;' +
      'max-width:1400px;scrollbar-width:none;font-family:"Courier New",monospace;}' +
      '#asifah-world-clock::-webkit-scrollbar{display:none}' +
      '.awc-wrap{background:rgba(15,23,42,0.04);border-bottom:1px solid rgba(148,163,184,0.25);}' +
      '.awc-wrap.awc-after{margin:-12px 0 22px;border-radius:10px;border:1px solid rgba(148,163,184,0.25);}' +
      '[data-theme="dark"] .awc-wrap{background:rgba(255,255,255,0.03);border-bottom-color:rgba(148,163,184,0.15);}' +
      '.awc-c{flex:1 0 auto;min-width:104px;text-align:center;padding:4px 8px;border-radius:6px;' +
      'background:rgba(255,255,255,0.65);border:1px solid rgba(148,163,184,0.25);}' +
      '[data-theme="dark"] .awc-c{background:rgba(0,0,0,0.25);border-color:rgba(148,163,184,0.15);}' +
      '.awc-l{font-size:0.58rem;letter-spacing:1.5px;text-transform:uppercase;color:#64748b;font-weight:700;}' +
      '.awc-t{font-size:1.02rem;font-weight:800;color:#0f172a;line-height:1.25;}' +
      '[data-theme="dark"] .awc-t{color:#f1f5f9;}' +
      '.awc-s{font-size:0.56rem;color:#94a3b8;}' +
      '.awc-wk{display:inline-block;margin-left:4px;padding:0 4px;border-radius:3px;font-size:0.52rem;' +
      'font-weight:800;letter-spacing:0.5px;background:#f59e0b;color:#fff;}' +
      '.awc-c.home .awc-t{color:#0e7490;}[data-theme="dark"] .awc-c.home .awc-t{color:#22d3ee;}';
    var st = document.createElement('style');
    st.id = 'asifah-world-clock-css';
    st.textContent = css;
    document.head.appendChild(st);
  }

  function build() {
    if (document.getElementById('asifah-world-clock')) return;
    injectStyle();
    var wrap = document.createElement('div');
    wrap.className = 'awc-wrap';
    wrap.setAttribute('translate', 'no');
    var row = document.createElement('div');
    row.id = 'asifah-world-clock';
    row.setAttribute('role', 'timer');
    row.setAttribute('aria-label', 'World clock');
    SET.forEach(function (c, i) {
      var el = document.createElement('div');
      el.className = 'awc-c' + (i === 0 ? ' home' : '');
      el.innerHTML = '<div class="awc-l"></div><div class="awc-t"></div><div class="awc-s"></div>';
      el.querySelector('.awc-l').textContent = c.label;
      row.appendChild(el);
    });
    wrap.appendChild(row);
    // Dec 5 2026 (b): directly UNDER the Worldwide Caution banner when the page has
    // one (warning first, then the clocks); otherwise under the header.
    var ww = document.querySelector('[data-ww-box]') || document.querySelector('.caution-banner');
    var header = document.querySelector('header');
    if (ww && ww.parentNode) {
      wrap.classList.add('awc-after');
      ww.parentNode.insertBefore(wrap, ww.nextSibling);
    } else if (header && header.parentNode) header.parentNode.insertBefore(wrap, header.nextSibling);
    else document.body.insertBefore(wrap, document.body.firstChild);
    tick();
  }

  function tick() {
    var row = document.getElementById('asifah-world-clock');
    if (!row) return;
    var now = new Date();
    var home;
    try { home = parts(DC.tz, now); } catch (e) { return; }
    var cells = row.children;
    SET.forEach(function (c, i) {
      var p;
      try { p = parts(c.tz, now); } catch (e) { return; }
      var cell = cells[i];
      var night = (p.h < 6 || p.h >= 18);
      cell.querySelector('.awc-t').textContent =
        (p.h < 10 ? '0' : '') + p.h + ':' + p.m + ' ' + (night ? '☾' : '☀');
      var day = p.dayKey !== home.dayKey ? DAYS[p.dow] + ' · ' : '';
      var wk = (c.weekend || []).indexOf(p.dow) >= 0;
      var s = cell.querySelector('.awc-s');
      s.textContent = day + fmtOffset(p.offset);
      if (wk) {
        var chip = document.createElement('span');
        chip.className = 'awc-wk';
        chip.textContent = 'WEEKEND';
        s.appendChild(chip);
      }
      cell.title = c.label + ': ' + DAYS[p.dow] + ' ' + cell.querySelector('.awc-t').textContent +
        ' (' + fmtOffset(p.offset) + ')' + (wk ? ' -- weekend, offices closed' : '');
    });
  }

  function start() {
    build();
    // Re-render on the minute, then every 60s.
    var ms = 60000 - (Date.now() % 60000) + 50;
    setTimeout(function () { tick(); setInterval(tick, 60000); }, ms);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();
