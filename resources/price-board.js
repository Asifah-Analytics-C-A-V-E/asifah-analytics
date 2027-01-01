/* Asifah Analytics -- PRICE BOARD  v1.0.0  (Jan 1 2027)
 *
 * The first graphic on commodities.html: every commodity with a price, the biggest move first, for one day
 * or for 30 days, with how loud the news is. It replaces the "Biggest 30-day moves" list, which hid a 9%
 * day because it looked at 30 days only.
 *   - Every bar uses the same scale, so a reader can compare them.
 *   - A line that follows a company's shares or a fund says so in the row.
 *   - Commodities with no free price are named under the board.
 * Display only: it reads the prices and the news levels that the page already has. commodity-glance.js places it. */
(function () {
  'use strict';
  var LOOK = window.AsifahLook;
  var SHOW = 8, state = { by: 'd1', all: false }, open = function () {};

  function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function money(p, cur) { return ({ EUR: '€', GBP: '£' }[cur] || '$') + Number(p).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }); }
  function day(iso) { var d = new Date(iso + 'T00:00:00Z'); return isNaN(d) ? '' : d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' }); }
  function per(unit) { var m = String(unit || '').match(/\/\s*([A-Za-z]+)/); var w = { lb: 'a pound', oz: 'an ounce', bushel: 'a bushel', barrel: 'a barrel', MMBtu: 'per MMBtu', cwt: 'per 100 pounds', t: 'a ton', MT: 'a ton', MWh: 'per MWh' }; return m ? (w[m[1]] || 'per ' + m[1]) : ''; }
  function num(x) { return typeof x === 'number' && isFinite(x) ? x : null; }

  function rows(prices, pressure) {
    var meta = (prices && prices.commodity_meta) || {}, sp = (prices && prices.sparklines) || {}, sums = (pressure && pressure.commodity_summaries) || {};
    var out = { have: [], none: [] };
    Object.keys(meta).forEach(function (cid) {
      var m = meta[cid] || {}, p = sp[cid], name = String(m.name || cid).split(' (')[0].split(' / ')[0];
      if (m.has_spot_price === false || !p || num(p.price) == null) { out.none.push(name); return; }
      var stand = m.price_proxy ? String(m.price_proxy).split(',')[0] : /ETF|ETN|shares/i.test(m.unit || '') ? 'a fund' : '';
      out.have.push({ cid: cid, icon: m.icon || '', name: cid === 'natural_gas' ? 'US natural gas' : name, d1: num(p.change_pct_1d), d30: num(p.change_pct_30d),
        price: money(p.price, p.currency), sub: stand ? 'price of ' + stand : per(m.unit), when: p.price_date || '', level: (sums[cid] || {}).alert_level || 'normal' });
    });
    Object.keys((prices && prices.benchmarks) || {}).forEach(function (k) {
      var b = prices.benchmarks[k];
      if (!b || num(b.price) == null) return;
      out.have.push({ cid: b.of, icon: (meta[b.of] || {}).icon || '', name: k === 'natural_gas_eu' ? 'European natural gas' : b.name, d1: num(b.change_pct_1d), d30: num(b.change_pct_30d),
        price: money(b.price, b.currency), sub: per(b.unit), when: b.price_date || '', level: (sums[b.of] || {}).alert_level || 'normal' });
    });
    return out;
  }
  function sorted(have, by) {
    return have.slice().sort(function (a, b) { return Math.abs(b[by] || 0) - Math.abs(a[by] || 0); });
  }
  function verb(x) { return x < 0 ? 'fell ' + Math.abs(x).toFixed(1) + '%' : 'rose ' + x.toFixed(1) + '%'; }

  // The answer first: the biggest one-day move and the biggest 30-day move, in words.
  function lead(have) {
    var a = sorted(have, 'd1')[0], b = sorted(have, 'd30')[0];
    if (!a || a.d1 == null || !b || b.d30 == null) return '';
    return a.name + ' ' + verb(a.d1) + ' in one day. ' + (a === b ? 'It also moved most in 30 days: it ' + verb(b.d30) + '.' : b.name + ' moved most in 30 days: it ' + verb(b.d30) + '.');
  }

  function draw(el, d) {
    var by = state.by, all = sorted(d.have, by), shown = state.all ? all : all.slice(0, SHOW);
    var max = Math.max.apply(null, d.have.map(function (r) { return Math.max(Math.abs(r.d1 || 0), Math.abs(r.d30 || 0)); }).concat([5]));
    var last = d.have.map(function (r) { return r.when; }).sort().pop();
    el.innerHTML = '<div class="cg-h">What moved</div><div class="pb-lead">' + esc(lead(d.have)) + '</div>' +
      '<div class="cg-sub">' + (last ? 'Last trading day: ' + esc(day(last)) + '. ' : '') + 'Every bar uses the same scale. A bar that points left is a fall.</div>' +
      '<div class="pb-tog" role="group" aria-label="Sort the price board"><button type="button" data-by="d1" aria-pressed="' + (by === 'd1') + '">Biggest in one day</button>' +
      '<button type="button" data-by="d30" aria-pressed="' + (by === 'd30') + '">Biggest in 30 days</button></div>' +
      '<div class="pb-r pb-head" aria-hidden="true"><span>Price</span><span>One day</span><span>30 days</span><span>News</span></div>' +
      shown.map(function (r) {
        return '<button type="button" class="pb-r" data-cid="' + esc(r.cid) + '"><span class="pb-n"><b>' + esc(r.icon + ' ' + r.name) + '</b><small>' + esc(r.price + (r.sub ? (/^price/.test(r.sub) ? ', ' : ' ') + r.sub : '')) + '</small></span>' +
          '<span class="pb-c" data-l="One day">' + LOOK.move(r.d1, max) + '</span><span class="pb-c" data-l="30 days">' + LOOK.move(r.d30, max) + '</span>' +
          '<span class="pb-c pb-news" data-l="News">' + LOOK.tag(r.level) + '</span></button>';
      }).join('') +
      (all.length > SHOW ? '<button type="button" class="pb-all">' + (state.all ? 'Show the top ' + SHOW : 'Show all ' + all.length + ' prices') + '</button>' : '') +
      (d.none.length ? '<details class="pb-none"><summary>' + d.none.length + ' commodities have no free daily price</summary>' + esc(d.none.sort().join(', ')) + '. We watch the news for these.</details>' : '');
    Array.prototype.forEach.call(el.querySelectorAll('[data-by]'), function (b) { b.addEventListener('click', function () { state.by = b.getAttribute('data-by'); draw(el, d); focus(el, '[data-by="' + state.by + '"]'); }); });
    Array.prototype.forEach.call(el.querySelectorAll('[data-cid]'), function (b) { b.addEventListener('click', function () { open(b.getAttribute('data-cid')); }); });
    var more = el.querySelector('.pb-all');
    if (more) more.addEventListener('click', function () { state.all = !state.all; draw(el, d); focus(el, '.pb-all'); });
  }
  function focus(el, sel) { var n = el.querySelector(sel); if (n) n.focus({ preventScroll: true }); }

  function css() {
    if (document.getElementById('pbCss')) return;
    var st = document.createElement('style');
    st.id = 'pbCss';
    st.textContent =
      '.pb{container-type:inline-size;margin-bottom:10px}.pb-lead{font-size:0.95rem;line-height:1.4;font-weight:700;color:var(--text-primary);margin:2px 0 4px}' +
      '.pb-tog{display:flex;flex-wrap:wrap;gap:6px;margin:8px 0}' +
      '.pb-tog button,.pb-all{font:inherit;font-size:0.78rem;font-weight:700;padding:5px 12px;border-radius:999px;border:1px solid var(--tp-link);background:transparent;color:var(--tp-link);cursor:pointer}' +
      '.pb-tog button[aria-pressed="true"]{background:var(--tp-link);color:var(--tp-card)}' +
      '.pb-r{display:grid;grid-template-columns:minmax(0,1.3fr) minmax(0,1.5fr) minmax(0,1.5fr) 100px;gap:12px;align-items:center;width:100%;text-align:left;font:inherit;color:var(--text-primary);' +
      'background:none;border:0;border-top:1px solid var(--tp-empty);padding:6px 0;cursor:pointer}' +
      '.pb-r:hover .pb-n b{color:var(--tp-link)}.pb-head{cursor:default;border-top:0;padding:0 0 2px;font-size:0.72rem;color:var(--text-muted)}' +
      '.pb-n b{display:block;font-size:0.86rem;line-height:1.3}.pb-n small{font-size:0.74rem;color:var(--text-muted)}' +
      '.pb-all{margin-top:8px}.pb-none{font-size:0.78rem;line-height:1.5;margin-top:8px;color:var(--text-secondary)}.pb-none summary{cursor:pointer;color:var(--tp-link);font-weight:700}' +
      '@container (max-width:520px){.pb-head{display:none}.pb-r{grid-template-columns:minmax(0,1fr) auto;gap:3px 12px;padding:8px 0}' +
      '.pb-n{grid-column:1;grid-row:1}.pb-news{grid-column:2;grid-row:1}.pb-c:not(.pb-news){grid-column:1/-1;display:grid;grid-template-columns:54px minmax(0,1fr);gap:8px;align-items:center}' +
      '.pb-c:not(.pb-news)::before{content:attr(data-l);font-size:0.72rem;color:var(--text-muted)}}';
    document.head.appendChild(st);
  }

  // Returns the board, or null when no price could be read (the page then keeps its other graphics).
  function box(prices, pressure, openCard) {
    var d = rows(prices, pressure);
    if (!d.have.length) return null;
    css();
    if (openCard) open = openCard;
    var el = document.createElement('div');
    el.className = 'cg-box pb';
    el.id = 'priceBoard';
    draw(el, d);
    return el;
  }
  window.AsifahPriceBoard = { box: box };
})();
