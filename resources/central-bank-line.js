/* central-bank-line.js -- the central bank line on a country's governance card (Dec 28 2026)

   A page holds one empty box:

     <div class="asf-cb" data-cb-region="me" data-cb-country="libya"></div>
     <script src="resources/central-bank-line.js" defer></script>

   data-cb-region   me | wha   (which backend to ask)
   data-cb-country  the backend's key for the country
   data-cb-plain    set it when the box already sits inside a card: no frame of its own

   The text, its dates and its sources come from central_bank_lines.py on the backend. The newest
   headlines and any reported change at the top of the bank are live. Information only: the line
   moves no level and no score. If the backend can't be read, the box says so. */
(function () {
  'use strict';
  if (window.AsifahCentralBankLine) return;

  var BASE = { me: 'https://asifah-backend.onrender.com', wha: 'https://asifah-wha-backend.onrender.com' };
  var TIMEOUT_MS = 75000, RETRY_MS = 45000;

  var CSS =
    '.asf-cb{box-sizing:border-box;font-size:13px;line-height:1.55;color:var(--text-secondary);text-align:left}' +
    '.asf-cb-framed{margin:0 0 20px;padding:18px;background:var(--card-bg);border:1px solid var(--card-border);border-left:4px solid #38bdf8;border-radius:12px}' +
    '.asf-cb-plain{margin-top:15px;padding-top:12px;border-top:1px solid var(--card-border);font-size:12px}' +
    '.asf-cb-title{font-weight:700;font-size:1.1em;color:var(--text-primary)}' +
    '.asf-cb-top{margin-top:5px;color:var(--text-primary)}' +
    '.asf-cb-p{margin-top:5px}' +
    '.asf-cb-h{margin-top:10px;font-weight:700;color:var(--text-primary)}' +
    '.asf-cb ul{margin:4px 0 0;padding-left:18px;list-style:disc}.asf-cb li{margin-bottom:4px}' +
    '.asf-cb a{color:#38bdf8}[data-theme="light"] .asf-cb a{color:#0369a1}' +
    '.asf-cb summary{cursor:pointer;font-weight:600;color:#38bdf8;margin-top:8px}[data-theme="light"] .asf-cb summary{color:#0369a1}' +
    '.asf-cb-change{margin-top:8px;padding:8px 12px;border-left:4px solid #f97316;background:rgba(249,115,22,.12);color:var(--text-primary)}' +
    '.asf-cb-note{margin-top:8px;font-size:11px;color:var(--text-muted)}.asf-cb-due{font-weight:700;color:#f97316}';

  function esc(t) {
    return String(t == null ? '' : t).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function link(url, text) {
    return /^https:\/\/[^"'<>\s]+$/.test(url || '')
      ? '<a href="' + esc(url) + '" target="_blank" rel="noopener">' + esc(text) + '</a>' : esc(text);
  }
  function list(rows) { return '<ul>' + rows.map(function (r) { return '<li>' + r + '</li>'; }).join('') + '</ul>'; }
  function report(r) {
    var tail = [r.outlet, r.date].filter(Boolean).join(', ');
    return (r.language === 'Arabic' ? '<span dir="auto">' + link(r.url, r.headline) + '</span>' : link(r.url, r.headline)) +
      ' (' + esc(tail) + (r.language === 'Arabic' ? ', in Arabic' : '') + ')';
  }

  function html(cb) {
    var out = '<div class="asf-cb-title">\uD83C\uDFE6 ' + esc(cb.title) + '</div>';
    (cb.changes || []).forEach(function (c) {
      out += '<div class="asf-cb-change"><strong>' + esc(c.text) + '</strong><br>' + report(c) + '</div>';
    });
    if (cb.older_text) out += '<div class="asf-cb-p"><em>' + esc(cb.older_text) + '</em></div>';
    out += '<div class="asf-cb-top">' + esc(cb.topline) + '</div><div class="asf-cb-p">' + esc(cb.facts) + '</div>';
    if (cb.news && cb.news.length) out += '<div class="asf-cb-h">In the news this week</div>' + list(cb.news.map(report));
    out += '<details><summary>Why it matters, and what to watch</summary>' +
      '<div class="asf-cb-h">Why it matters (our reading)</div>' +
      list((cb.why || []).map(function (w) { return '<strong>' + esc(w.where) + ':</strong> ' + esc(w.text); })) +
      '<div class="asf-cb-h">What is reported</div>' + list((cb.reported || []).map(esc)) +
      '<div class="asf-cb-h">What to watch</div>' + list((cb.watch || []).map(esc)) +
      '<div class="asf-cb-p">Sources: ' + (cb.sources || []).map(function (s) { return link(s.url, s.name); }).join(' \u00B7 ') + '</div></details>';
    return out + '<div class="asf-cb-note">' + esc(cb.note) + ' Text reviewed ' + esc(cb.reviewed) + '.' +
      (cb.review_due ? ' <span class="asf-cb-due">Review due.</span>' : '') + '</div>';
  }

  function read(url) {
    var ctl = window.AbortController ? new AbortController() : null;
    var t = ctl && setTimeout(function () { ctl.abort(); }, TIMEOUT_MS);
    return fetch(url, ctl ? { signal: ctl.signal } : {}).then(function (r) {
      if (!r.ok) throw new Error('HTTP ' + r.status);
      return r.json();
    }).then(function (d) {
      if (!d || !d.central_bank || !d.central_bank.topline) throw new Error('no line');
      return d.central_bank;
    }).finally(function () { if (t) clearTimeout(t); });
  }

  function fill(box) {
    var base = BASE[box.getAttribute('data-cb-region')], country = box.getAttribute('data-cb-country');
    if (!base || !country) return;
    box.classList.add(box.hasAttribute('data-cb-plain') ? 'asf-cb-plain' : 'asf-cb-framed');
    box.innerHTML = '<div class="asf-cb-note">Loading the central bank line\u2026</div>';
    var url = base + '/api/central-bank/' + encodeURIComponent(country);
    function show(cb) {
      box.innerHTML = html(cb);
      // The first visit after a quiet spell starts a news read. Ask once more, unless the reader is in the box.
      if (!(cb.news && cb.news.length)) setTimeout(function () {
        read(url).then(function (again) {
          var open = box.querySelector('details[open]');
          if (again.news && again.news.length && !open) box.innerHTML = html(again);
        }).catch(function () {});
      }, RETRY_MS);
    }
    read(url).catch(function () {
      return new Promise(function (ok) { setTimeout(ok, RETRY_MS); }).then(function () { return read(url); });
    }).then(show).catch(function () {
      box.innerHTML = '<div class="asf-cb-note">The central bank line could not load now. Please try again later.</div>';
    });
  }

  function start() {
    var st = document.createElement('style');
    st.textContent = CSS;
    document.head.appendChild(st);
    Array.prototype.forEach.call(document.querySelectorAll('.asf-cb[data-cb-country]'), fill);
  }
  window.AsifahCentralBankLine = { html: html };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
