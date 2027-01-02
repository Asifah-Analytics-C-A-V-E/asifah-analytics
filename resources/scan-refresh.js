/* Asifah Analytics -- SCAN REFRESH  v1.0.0  (Jan 1 2027)
 *
 * A Refresh button that tells the reader what it does.
 *
 * Why: a tracker's server starts the scan in the background and answers at once with the scan it already has.
 * The page drew that old scan again, so the button looked dead. Then nothing asked for the new scan.
 *
 * This file says that the scan runs, asks for the saved scan until its time changes, shows the new one, and says
 * plainly when none arrives. One press starts one scan: the button stays off until the run ends.
 *
 * On a page:
 *   <script src="resources/scan-refresh.js"></script>
 *   AsifahScanRefresh.run({
 *     button: document.getElementById('refreshBtn'),
 *     read:   function (start) { return fetch(start ? URL + '?refresh=true' : URL); },   // a fetch Response
 *     stamp:  function (d) { return d.scan_completed_at; },     // the time that changes with each scan
 *     level:  function (d) { return d.level_explainer && d.level_explainer.level; },     // optional
 *     shown:  dataNowOnThePage,                                 // or null
 *     show:   function (d) { renderAll(d); }
 *   });
 * Add takes: '3 to 5 minutes' for a tracker that needs more time (the text says '1 to 2 minutes').
 * The message goes right below the button. To put it elsewhere, add <div data-scan-note></div> to the page, outside
 * the header (the site header hides empty boxes).
 */
(function () {
  'use strict';
  if (window.AsifahScanRefresh) return;

  // Seconds after the press. A scan takes about 1 to 2 minutes, and each check reads the full saved scan,
  // so the first check waits and the later ones come further apart.
  var CHECKS = [45, 60, 75, 90, 110, 140, 180, 240, 300];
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

  function clock(stamp) {
    var d = new Date(stamp);
    if (!stamp || isNaN(d)) return '';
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
      if (!r.ok) throw new Error('HTTP ' + r.status);
      return r.json();
    }

    var pressed = Date.now();
    var data = o.shown || null;
    o.button.disabled = true;
    o.button.setAttribute('data-scanning', '');
    say('run', 'Starting a new scan.');
    try {
      var saved;
      try {
        saved = await read(true);
      } catch (e) {
        console.warn('scan refresh: start', e);
        say('fail', 'The scan did not start, because the server did not answer. Try again in a minute.');
        return;
      }
      // The saved scan can be newer than the page.
      if (saved && (!data || o.stamp(saved) !== o.stamp(data))) { o.show(saved); data = saved; }
      var before = saved ? o.stamp(saved) : null;
      say('run', 'A new scan is running. It usually takes ' + (o.takes || '1 to 2 minutes') + ', and this page then updates by itself.');

      var answered = false;
      for (var i = 0; i < CHECKS.length; i++) {
        await wait(Math.max(0, pressed + CHECKS[i] * 1000 - Date.now()));
        var d;
        try { d = await read(false); answered = true; } catch (e) { console.warn('scan refresh: check', e); continue; }
        if (!d || o.stamp(d) === before) {
          if (CHECKS[i] === 140) say('run', 'The scan is taking longer than usual. This page still checks for it.');
          continue;
        }
        var was = level(data), now = level(d);
        o.show(d);
        say('done', 'New scan shown, from ' + clock(o.stamp(d)) + '.' +
          (now === null || was === null ? '' : now === was ? ' The level is still L' + now + '.' : ' The level is now L' + now + '. It was L' + was + '.'));
        return;
      }
      var old = clock(before);
      say('fail', (answered ? 'No new scan arrived in 5 minutes.' : 'The server stopped answering.') +
        (old ? ' This page still shows the scan from ' + old + '.' : '') + ' Try again later.');
    } catch (e) {
      console.error('scan refresh: show', e);
      say('fail', 'This page could not show the new scan. Load the page again.');
    } finally {
      busy = false;
      o.button.disabled = false;
      o.button.removeAttribute('data-scanning');
    }
  }

  window.AsifahScanRefresh = { run: run };
})();
