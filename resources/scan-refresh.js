/* Asifah Analytics -- SCAN REFRESH  v1.1.1  (Jan 2 2027)
 *
 * A Refresh button that tells the reader what it does.
 *
 * Why: a tracker's server starts the scan in the background and answers at once with the scan it already has.
 * The page drew that old scan again, so the button looked dead. Then nothing asked for the new scan.
 *
 * This file says that the scan runs, asks for the saved scan until its time changes, shows the new one, and says
 * plainly when none arrives. One press starts one scan: the button stays off until the run ends.
 *
 * v1.1.0: asifah-standard-shell.js loads this file on every country rhetoric page, and the table PAGES below runs
 * the Refresh button there. It also waits for servers that answer only when the scan ends, and says so when a
 * server does not take a second scan yet.
 *
 * v1.1.1: 12 more pages. They had no button; asifah-standard-shell.js adds it.
 *
 * A page that runs its own button:
 *   <script src="resources/scan-refresh.js"></script>
 *   AsifahScanRefresh.run({
 *     button: document.getElementById('refreshBtn'),
 *     read:   function (start) { return fetch(start ? URL + '?refresh=true' : URL); },   // a fetch Response
 *     stamp:  function (d) { return d.scan_completed_at; },     // the time that changes with each scan
 *     level:  function (d) { return d.level_explainer && d.level_explainer.level; },     // optional
 *     shown:  dataNowOnThePage,                                 // or null
 *     show:   function (d) { renderAll(d); }
 *   });
 * Add takes: '3 to 5 minutes' and minutes: 9 (when to stop checking) for a tracker that needs more time.
 * The message goes right below the button. To put it elsewhere, add <div data-scan-note></div> to the page, outside
 * the header (the site header hides empty boxes).
 */
(function () {
  'use strict';
  if (window.AsifahScanRefresh) return;

  // When to ask for the saved scan, in seconds after the press. Each check reads the full saved scan, so the first
  // check waits and the later ones come further apart.
  function checks(minutes) {
    var list = [45, 60, 75, 90, 110, 140, 180, 240, 300], t = 300;
    while (t < minutes * 60) { t += 60; list.push(t); }
    return list;
  }
  var busy = false;

  var css =
    '.scan-note{max-width:620px;margin:10px auto 0;font-size:.88rem;line-height:1.5;text-align:center;color:inherit}' +
    '.scan-note[hidden]{display:none}' +
    '.scan-note[data-state="done"]{font-weight:700}' +
    '.scan-note[data-state="run"]::before{content:"";display:inline-block;width:.8em;height:.8em;margin-right:8px;vertical-align:-.08em;' +
    'border:2px solid currentColor;border-right-color:transparent;border-radius:50%;animation:scan-note-turn 1s linear infinite}' +
    '@keyframes scan-note-turn{to{transform:rotate(360deg)}}' +
    '@media (prefers-reduced-motion:reduce){.scan-note[data-state="run"]::before{animation:none}}' +
    'button[data-scanning]{opacity:.6;cursor:progress}';
  var style = document.createElement('style');
  style.textContent = css;
  document.head.appendChild(style);

  function note(button) {
    var el = document.querySelector('[data-scan-note]');
    if (!el) {
      el = document.createElement('div');
      el.setAttribute('data-scan-note', '');
      button.parentNode.insertAdjacentElement('afterend', el);
    }
    el.classList.add('scan-note');
    el.setAttribute('role', 'status');      // a screen reader reads each change
    return el;
  }

  // A server time with no zone is UTC.
  function when(stamp) {
    var t = String(stamp || '').trim();
    if (/^\d{4}-\d\d-\d\d[T ][\d:.]+$/.test(t)) t = t.replace(' ', 'T') + 'Z';
    return stamp ? new Date(t) : new Date(NaN);
  }

  function clock(stamp) {
    var d = when(stamp);
    if (isNaN(d)) return '';
    var time = d.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
    if (d.toDateString() === new Date().toDateString()) return time;
    return d.toLocaleDateString([], { month: 'short', day: 'numeric' }) + ', ' + time;
  }

  function wait(ms) { return new Promise(function (done) { setTimeout(done, ms); }); }

  function num(x) { var n = parseInt(x, 10); return isNaN(n) ? null : n; }

  async function run(o) {
    if (busy) return;
    busy = true;
    var el = note(o.button);
    function say(state, text) { el.hidden = false; el.setAttribute('data-state', state); el.textContent = text; }
    function level(d) { return d && o.level ? num(o.level(d)) : null; }
    // A 503 means that the server works and holds no finished scan yet.
    async function read(start) {
      var r = await o.read(start);
      if (r.status === 503) return null;
      if (!r.ok) { var err = new Error('HTTP ' + r.status); err.status = r.status; throw err; }
      return r.json();
    }
    // The page's own code can switch the button on again while it draws.
    async function show(d) {
      await o.show(d);
      if (busy) { o.button.disabled = true; o.button.setAttribute('data-scanning', ''); }
    }

    var minutes = o.minutes || 5;
    var data = o.shown || null;
    o.button.disabled = true;
    o.button.setAttribute('data-scanning', '');
    say('run', 'Starting a new scan.');
    try {
      // What the server holds before the press. A page that gives its own data (shown) needs no extra read.
      if (!data) data = await Promise.race([read(false).catch(function () { return null; }), wait(15000).then(function () { return null; })]);
      var before = data ? o.stamp(data) : null, pressed = Date.now(), first = null;
      function isNew(d) {
        if (!d || d.success === false || !o.stamp(d)) return false;
        // No scan to compare with (or only the page's own, which can be hours old): the time must be after the press.
        if (!before || (o.shown && !(first && first.d))) return !(when(o.stamp(d)) < pressed - 60000);
        return o.stamp(d) !== before;
      }

      // Some servers start the scan and answer at once. Others answer when the scan ends, and a browser or a phone
      // can give up before that. So this waits 30 seconds for the answer, and then asks for the saved scan.
      pressed = Date.now();
      var start = read(true).then(function (d) { first = { d: d }; }, function (e) { first = { e: e }; })
        .then(function () { first.ms = Date.now() - pressed; });
      await Promise.race([start, wait(5000)]);
      if (!first) say('run', 'A new scan is running. It can take ' + (o.takes || '1 to 2 minutes') + '. This page then updates by itself.');
      await Promise.race([start, wait(Math.max(0, pressed + 30000 - Date.now()))]);

      if (first && first.e && (first.ms < 10000 || first.e.status === 500)) {
        console.warn('scan refresh: start', first.e);
        say('fail', first.e.status === 500 ? 'The server could not finish the scan. Try again later.'
          : 'The scan did not start, because the server did not answer. Try again in a minute.');
        return;
      }

      async function done(d) {
        var was = level(data), now = level(d);
        await show(d);
        say('done', 'New scan shown, from ' + clock(o.stamp(d)) + '.' +
          (now === null || was === null ? '' : now === was ? ' The level is still L' + now + '.' : ' The level is now L' + now + '. It was L' + was + '.'));
      }

      if (first && first.d && isNew(first.d)) {
        if (!o.shown) { await done(first.d); return; }
        // The saved scan was newer than the page. The new one is still to come.
        await show(first.d); data = first.d; before = o.stamp(data);
      } else if (first && first.d && o.gap && first.ms < 12000 && before) {
        // A quick answer with the same scan: some servers take one new scan in 10 or 15 minutes.
        var age = (Date.now() - when(before)) / 60000;
        if (age >= 0 && age < o.gap) {
          await show(first.d);
          say('done', 'This page shows the newest scan, from ' + clock(before) + '. The server starts a new one after ' +
            o.gap + ' minutes. Try again at ' + clock(new Date(+when(before) + (o.gap + 1) * 60000)) + '.');
          return;
        }
      }
      say('run', 'A new scan is running. It can take ' + (o.takes || '1 to 2 minutes') + '. This page then updates by itself.');

      var answered = false, list = checks(minutes), late = false;
      for (var i = 0; i < list.length; i++) {
        var gap = wait(Math.max(0, pressed + list[i] * 1000 - Date.now()));
        await (first ? gap : Promise.race([start, gap]));
        if (first && !late && first.ms > 30000) {        // the answer that came after the first 30 seconds
          late = true;
          if (isNew(first.d)) { await done(first.d); return; }
          if (first.e && first.e.status === 500) { say('fail', 'The server could not finish the scan. Try again later.'); return; }
          await gap;
        }
        var d;
        try {
          d = await Promise.race([read(false), wait(40000).then(function () { throw new Error('no answer in 40 seconds'); })]);
          answered = true;
        } catch (e) { console.warn('scan refresh: check', e); continue; }
        if (!isNew(d)) {
          if (list[i] >= minutes * 28 && i < list.length - 1) say('run', 'The scan is taking longer than usual. This page still checks for it.');
          continue;
        }
        await done(d);
        return;
      }
      var old = clock(before);
      say('fail', (answered ? 'No new scan arrived in ' + minutes + ' minutes.' : 'The server stopped answering.') +
        (old ? ' The newest scan is from ' + old + '.' : '') + ' Try again later.');
    } catch (e) {
      console.error('scan refresh: show', e);
      say('fail', 'This page could not show the new scan. Load the page again.');
    } finally {
      busy = false;
      o.button.disabled = false;
      o.button.removeAttribute('data-scanning');
    }
  }

  // ── The country pages (v1.1.0) ──
  // One line for each page: server, what starts a scan, the page's own function that reads and draws the saved scan,
  // and, where they are known, how long a scan takes, when to stop checking (minutes), and the server's pause between
  // two scans on request (minutes). rhetoric-us.html runs its own button.
  var HOST = { me: 'asifah-backend', asia: 'asifah-asia-backend', europe: 'asifa-europe-backend', wha: 'asifah-wha-backend', africa: 'asifah-africa-backend' };
  var F = 'force=true', R = 'refresh=true', SHORT = 'ShortRhetoric.show';
  var PAGES = {
    iran: ['me', F, 'loadRhetoricData', '6 to 15 minutes', 18],
    iraq: ['me', F, 'loadRhetoricData', '3 to 8 minutes', 11],
    israel: ['me', F, 'loadRhetoricData', '4 to 8 minutes', 11],
    syria: ['me', F, 'loadRhetoricData', '3 to 8 minutes', 11],
    yemen: ['me', F, 'loadRhetoricData', '3 to 8 minutes', 11],
    lebanon: ['me', F, 'loadRhetoricData', '2 to 5 minutes', 9],
    saudi_arabia: ['me', R, 'loadAll', '3 to 9 minutes', 12],
    uae: ['me', R, 'loadAll', '1 to 4 minutes'],
    qatar: ['me', R, 'loadAll'],
    kuwait: ['me', R, 'loadAll'],
    libya: ['me', F, 'fetchData'],
    oman: ['me', F, 'loadOman'],
    egypt: ['me', R, 'loadData'],

    china: ['asia', F, 'loadRhetoricData'],
    taiwan: ['asia', F, 'loadRhetoricData'],
    vietnam: ['asia', F, 'loadRhetoricData'],
    philippines: ['asia', F, 'loadRhetoricData'],
    pakistan: ['asia', F, 'loadRhetoricData'],
    india: ['asia', F, 'loadScan'],
    dprk: ['asia', F, 'fetchData'],
    afghanistan: ['asia', R, 'loadAll'],
    australia: ['asia', R, 'loadAll', , , 15],
    south_korea: ['asia', R, 'loadAll', , , 15],
    japan: ['asia', F, 'loadData'],

    armenia: ['europe', F, 'fetchData', , , 10],
    azerbaijan: ['europe', F, 'fetchData', , , 10],
    cyprus: ['europe', F, 'fetchData', , , 10],
    greenland: ['europe', F, 'loadRhetoricData', , , 10],
    hungary: ['europe', F, 'loadHungaryRhetoric', , , 10],
    kazakhstan: ['europe', F, 'fetchData', , , 10],
    russia: ['europe', F, 'fetchData', , , 10],
    turkey: ['europe', F, 'fetchData', , , 10],
    belarus: ['europe', F, 'fetchData'],
    greece: ['europe', F, 'fetchData'],
    moldova: ['europe', F, 'fetchData'],
    poland: ['europe', F, 'fetchData'],
    ukraine: ['europe', F, 'fetchData'],
    baltics: ['europe', R, 'loadAll', , , 15],
    bulgaria: ['europe', R, 'loadAll', , , 15],
    finland: ['europe', R, 'loadAll', , , 15],
    romania: ['europe', R, 'loadAll', , , 15],
    uk: ['europe', R, 'loadAll', , , 15],

    argentina: ['wha', R, 'loadAll', , , 15],
    bolivia: ['wha', R, 'loadAll', , , 15],
    brazil: ['wha', R, SHORT, , , 15],
    canada: ['wha', R, 'loadAll', , , 15],
    chile: ['wha', R, 'loadAll', , , 15],
    colombia: ['wha', R, SHORT, , , 15],
    cuba: ['wha', F, 'loadCuba', , , 15],
    el_salvador: ['wha', R, 'loadAll', , , 15],
    haiti: ['wha', R, 'loadAll', , , 15],
    honduras: ['wha', R, 'loadAll', , , 15],
    mexico: ['wha', R, 'loadAll', , , 15],
    nicaragua: ['wha', R, 'loadAll', , , 15],
    panama: ['wha', R, 'loadAll', , , 15],
    paraguay: ['wha', R, 'loadAll', , , 15],
    peru: ['wha', R, 'loadAll', , , 15],
    venezuela: ['wha', F, 'loadSaved', , , 15],

    ethiopia: ['africa', R, SHORT],
    nigeria: ['africa', R, 'loadAll'],
    south_africa: ['africa', R, SHORT],
    somalia: ['africa', F, 'fetchData'],
    sudan: ['africa', F, 'fetchData'],
    burkina_faso: ['africa', R, 'loadSaved'],
    car: ['africa', R, 'loadSaved'],
    cote_d_ivoire: ['africa', R, 'loadSaved'],
    drc: ['africa', R, 'loadSaved'],
    ghana: ['africa', R, 'loadSaved'],
    mali: ['africa', R, 'loadSaved'],
    mozambique: ['africa', R, 'loadSaved'],
    niger: ['africa', R, 'loadSaved'],
    rwanda: ['africa', R, 'loadSaved']
  };

  function stampOf(d) {
    return d.scanned_at || d.timestamp || d.last_updated || d.scan_completed_at || d.cached_at || d.scan_date || d.updated_at || d.generated_at;
  }
  function levelOf(d) { return d.level_explainer ? (d.level_explainer.no_reading ? null : d.level_explainer.level) : d.theatre_level; }

  var slug = ((location.pathname.split('/').pop() || '').toLowerCase().match(/^rhetoric-([a-z_]+)\.html$/) || [])[1];
  var page = Object.prototype.hasOwnProperty.call(PAGES, slug || '') ? PAGES[slug] : null;
  if (page) {
    var url = 'https://' + HOST[page[0]] + '.onrender.com/api/rhetoric/' + slug;

    // The page draws a scan with its own function, which first asks the server for the saved scan. That one request
    // gets the scan that this file already holds, so the page and the message always show the same scan.
    var drawSaved = async function (d) {
      var draw = page[2].split('.').reduce(function (at, name) { return at && at[name]; }, window);
      var real = window.fetch;
      window.fetch = function (asked) {
        var a = String(asked && asked.url || asked);
        if (a.split('?')[0] !== url) return real.apply(window, arguments);
        return Promise.resolve(new Response(JSON.stringify(d), { status: 200, headers: { 'Content-Type': 'application/json' } }));
      };
      var drawn;
      try { drawn = draw(false); } finally { window.fetch = real; }
      await drawn;
    };

    // First in line for the click, so the page's own handler does not start a second scan.
    document.addEventListener('click', function (e) {
      var button = e.target && e.target.closest && e.target.closest('#scanBtn, #refreshBtn');
      if (!button) return;
      e.preventDefault();
      e.stopImmediatePropagation();
      run({
        button: button,
        read: function (start) { return fetch(start ? url + '?' + page[1] : url, { cache: 'no-store' }); },
        stamp: stampOf, level: levelOf, show: drawSaved,
        takes: page[3] || 'a few minutes', minutes: page[4] || 8, gap: page[5]
      });
    }, true);
  }

  window.AsifahScanRefresh = { run: run };
})();
