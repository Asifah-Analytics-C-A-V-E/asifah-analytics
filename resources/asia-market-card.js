/* Asifah Analytics -- live market card for an Asian market  v1.1.0  (Dec 24 2026: the neighbours section shows only where the backend works one out, South Korea so far; small currency values keep four decimals)
 *
 * One shared card for a stability page and a rhetoric page. Put this where the
 * card should go, and load this file with defer:
 *
 *     <div data-asifah-asia-market="south_korea"></div>
 *
 * Reads /api/asia/market/<country> on the Asia backend and shows, in order:
 *   1. the plain reading of the index and the currency together
 *   2. the tiles, each with the date of its last session
 *   3. how closely this market has moved with its neighbours, when the
 *      backend sends it (`linkage`), with the limits of that reading
 * Facts only, no score. If the fetch fails the card says so: unread, not calm.
 */
(function () {
  'use strict';
  var API = 'https://asifah-asia-backend.onrender.com/api/asia/market/';
  var CSS = [
    '.amk{--k:var(--card,var(--bg-card,#0d1b2e));--b:var(--border,var(--border-color,#1e3a5f));--t:var(--text,var(--text-primary,#e2f0fb));--t2:var(--text-2,var(--text-secondary,#93c5fd));--m:var(--text-muted,#5d7ea3);color:var(--t);font-size:14px;line-height:1.55}',
    '.amk-read{font-size:15px;margin:0 0 12px}',
    '.amk-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px}',
    '.amk-tile{border:1px solid var(--b);border-radius:8px;padding:10px 12px;min-width:0}',
    '.amk-n{font-size:12px;font-weight:700;color:var(--t2)}',
    '.amk-v{font-size:20px;font-weight:700;margin:2px 0}',
    '.amk-c{font-size:12px;font-weight:700}.amk-up{color:#16a34a}.amk-dn{color:#ef4444}.amk-fl{color:var(--m)}',
    '.amk-tile svg{display:block;width:100%;height:30px;margin:6px 0 2px}',
    '.amk-d,.amk-s{font-size:11px;color:var(--m)}',
    '.amk-note{font-size:11.5px;color:var(--t2);margin-top:4px}',
    '.amk-h{font-size:13px;font-weight:700;color:var(--t2);margin:16px 0 6px}',
    '.amk-row{display:grid;grid-template-columns:minmax(120px,210px) 1fr 132px;gap:10px;align-items:center;margin:5px 0;font-size:13px}',
    '.amk-bar{height:10px;border-radius:5px;background:var(--b);overflow:hidden}.amk-bar i{display:block;height:100%;background:#38bdf8;border-radius:5px}',
    '.amk-w{font-size:12px;color:var(--t2)}',
    '.amk p{margin:8px 0 0}.amk-cav{font-size:12.5px;color:var(--t2)}',
    '@media(max-width:600px){.amk-row{grid-template-columns:1fr;gap:3px;margin:9px 0}}'
  ].join('');

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function num(v, d) { return (typeof v === 'number' && isFinite(v)) ? v.toLocaleString('en-US', { maximumFractionDigits: d }) : null; }
  function pct(v, d) { return (typeof v === 'number' && isFinite(v)) ? (v > 0 ? '+' : '') + v.toFixed(d) + '%' : ''; }
  function day(iso) {
    var m = String(iso || '').match(/^(\d{4})-(\d{2})-(\d{2})/);
    return m ? new Date(Date.UTC(+m[1], +m[2] - 1, +m[3])).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' }) : '';
  }
  // Green is good for the country: a rising dollar is a weaker local currency, so it reads red.
  function tone(v, inverted) {
    if (typeof v !== 'number' || Math.abs(v) < 0.05) return 'amk-fl';
    return (v > 0) !== inverted ? 'amk-up' : 'amk-dn';
  }
  function spark(sp, cls) {
    var v = (sp || []).map(function (p) { return (p && typeof p === 'object') ? +p.value : +p; }).filter(isFinite);
    if (v.length < 2) return '';
    var lo = Math.min.apply(null, v), hi = Math.max.apply(null, v), r = (hi - lo) || 1;
    var pts = v.map(function (x, i) { return (i / (v.length - 1) * 100).toFixed(1) + ',' + (28 - (x - lo) / r * 26).toFixed(1); }).join(' ');
    return '<svg viewBox="0 0 100 30" preserveAspectRatio="none" aria-hidden="true" class="' + cls + '"><polyline fill="none" stroke="currentColor" stroke-width="1.6" vector-effect="non-scaling-stroke" points="' + pts + '"/></svg>';
  }
  function tile(t) {
    var inv = t.polarity === 'inverted', c1 = tone(t.change_pct_24h, inv), c30 = tone(t.change_pct_30d, inv);
    var val = num(t.value, t.value < 2 ? 4 : t.value < 100 ? 2 : (t.value < 10000 ? 1 : 0));
    return '<div class="amk-tile"><div class="amk-n">' + esc(t.name) + '</div><div class="amk-v">' + (val === null ? 'No read' : val) + '</div>' +
      '<div class="amk-c"><span class="' + c1 + '">' + esc(pct(t.change_pct_24h, 2)) + ' day</span> <span class="' + c30 + '">' + esc(pct(t.change_pct_30d, 1)) + ' month</span></div>' +
      spark(t.sparkline, c30) + (t.as_of ? '<div class="amk-d">Last session ' + esc(day(t.as_of)) + '</div>' : '') +
      (t.note ? '<div class="amk-note">' + esc(t.note) + '</div>' : '') + '</div>';
  }
  function linkage(L) {
    if (!L || !(L.rows || []).length) return '<p class="amk-cav">How this market has moved with its neighbours could not be worked out this time.</p>';
    return '<div class="amk-h">How closely Seoul has moved with other markets</div>' +
      '<p style="margin:0 0 8px">' + esc(L.plain) + '</p>' +
      L.rows.map(function (r) {
        var w = Math.max(0, Math.min(1, Math.abs(r.correlation))) * 100;
        return '<div class="amk-row"><span>' + esc(r.name) + '</span><span class="amk-bar" role="img" aria-label="correlation ' + esc(r.correlation) + '"><i style="width:' + w.toFixed(0) + '%"></i></span>' +
          '<span class="amk-w">' + esc(Number(r.correlation).toFixed(2)) + ', ' + esc(r.word) + '</span></div>';
      }).join('') +
      '<p class="amk-cav">' + esc(L.caveat) + '</p>' +
      '<p class="amk-s">' + esc(L.source) + ', ' + esc(day(L.from)) + ' to ' + esc(day(L.to)) + '.</p>';
  }
  function draw(host, d) {
    var fp = (d && d.financial_pulse) || {}, tiles = fp.tiles || {};
    var order = (fp.tile_order || Object.keys(tiles)).filter(function (k) { return tiles[k]; });
    if (!order.length) throw new Error('no tiles');
    var st = { open: 'Market open', partial: 'Partly open', closed: 'Market closed', 'pre-market': 'Before the open', 'after-hours': 'After the close' }[fp.market_status] || '';
    host.innerHTML = '<div class="amk">' +
      (d.read && d.read.text ? '<p class="amk-read">' + esc(d.read.text) + '</p>' : '') +
      '<div class="amk-grid">' + order.map(function (k) { return tile(tiles[k]); }).join('') + '</div>' +
      '<p class="amk-s">' + (st ? st + '. ' : '') + 'Source: Yahoo Finance. "Day" is the change from the session before; "month" is about 30 days.' +
      ((d.missing || []).length ? ' Not read this time: ' + esc(d.missing.join(', ')) + '.' : '') + '</p>' +
      ('linkage' in d ? linkage(d.linkage) : '') + '</div>';
  }
  function mount() {
    var hosts = document.querySelectorAll('[data-asifah-asia-market]');
    if (!hosts.length) return;
    var s = document.createElement('style'); s.textContent = CSS; document.head.appendChild(s);
    Array.prototype.forEach.call(hosts, function (h) {
      var c = h.getAttribute('data-asifah-asia-market');
      if (!/^[a-z_]{2,32}$/.test(c)) return;
      h.innerHTML = '<div class="amk"><p class="amk-s">Loading market data…</p></div>';
      fetch(API + c).then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
        .then(function (d) { draw(h, d); })
        .catch(function () { h.innerHTML = '<div class="amk"><p class="amk-s">Market data did not load this time. That means unread, not calm.</p></div>'; });
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount); else mount();
})();
