/* Asifah Analytics -- BUTTERFLY CHAINS CARD  v1.0.0  (Dec 27 2026)
 *
 * Whose exports are cut or threatened this week, and who else feels it.
 *
 *   <script src="/resources/butterfly-chains-card.js" defer></script>
 *   <butterfly-chains country="nigeria"></butterfly-chains>   one country
 *   <butterfly-chains></butterfly-chains>                     every chain
 *
 * Reads GET /api/butterfly/chains on the Middle East backend. It starts no scan.
 * A chain opens only when two outlets report it. Quiet chains take one line.
 * "Quiet" and "not read" are different states, and the card says which.
 * It takes its colours from the page, so it follows light and dark.
 */
(function () {
  'use strict';
  if (window.customElements.get('butterfly-chains')) return;
  var API = 'https://asifah-backend.onrender.com/api/butterfly/chains';
  var TAG = { cut: 'Cut or limited', warning: 'Warning' };

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function link(u) { return /^https?:\/\//i.test(u || '') ? esc(u) : ''; }
  function day(iso) {
    var d = new Date(iso);
    return isNaN(d) ? 'date not given' : d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: 'America/New_York' });
  }
  function low(s) { return /^[A-Z][a-z]/.test(s) ? s.charAt(0).toLowerCase() + s.slice(1) : s; }
  function list(a) { return a.length < 2 ? a.join('') : a.length === 2 ? a.join(' and ') : a.slice(0, -1).join(', ') + ', and ' + a[a.length - 1]; }

  var CSS = ':host{display:block;font-size:.85rem;line-height:1.5;color:var(--text-primary,#e2e8f0);overflow-wrap:anywhere}' +
    '*{box-sizing:border-box}p{margin:0}a{color:inherit;text-decoration:underline;text-underline-offset:2px}a:focus-visible,summary:focus-visible{outline:2px solid currentColor;outline-offset:2px}' +
    '.lead,.quiet,.meta{color:var(--text-secondary,#94a3b8)}.meta{font-size:.8rem}.quiet{margin-top:12px}' +
    '.chain{border-top:1px solid var(--card-border,var(--border-color,rgba(148,163,184,.3)));margin-top:12px;padding-top:12px}' +
    '.name{font-weight:700}.tag{display:inline-block;border:1px solid currentColor;border-radius:4px;padding:0 6px;margin-left:6px;font-size:.75rem;font-weight:700;white-space:nowrap}' +
    '.feels{margin-top:4px}ul{margin:6px 0 0;padding:0 0 0 12px;list-style:none;border-left:3px solid var(--card-border,var(--border-color,rgba(148,163,184,.4)))}li{margin-top:6px}li:first-child{margin-top:0}' +
    'details{margin-top:10px}summary{cursor:pointer;font-size:.8rem;padding:6px 0}details p{margin-top:6px}';

  function good(c, g, one) {
    return '<div class="chain"><p><span class="name">' + (one ? '' : esc(c.name) + ': ') + esc(one ? g.name : low(g.name)) + '</span><span class="tag">' + TAG[g.state] + '</span></p>' +
      '<p class="feels"><b>Who feels it:</b> ' + esc(g.feels) + '</p><ul>' +
      (g.reports || []).map(function (r) {
        var u = link(r.url), o = esc(r.outlet || 'source not named');
        return '<li><p>' + esc(r.headline) + '</p><p class="meta">' + (u ? '<a href="' + u + '" target="_blank" rel="noopener noreferrer">' + o + '</a>' : o) + ', ' + esc(day(r.date)) + '</p></li>';
      }).join('') + '</ul>' +
      (!one && c.page ? '<p class="meta" style="margin-top:6px"><a href="' + esc(c.page) + '">Open the ' + esc(c.name) + ' page</a></p>' : '') + '</div>';
  }

  class ButterflyChains extends HTMLElement {
    connectedCallback() {
      if (!this.shadowRoot) this.attachShadow({ mode: 'open' });
      this.refresh();
    }
    paint(html) { this.shadowRoot.innerHTML = '<style>' + CSS + '</style>' + html; }
    async refresh() {
      if (!this._data) this.paint('<p class="lead" role="status">Loading the supply news.</p>');
      var who = this.getAttribute('country');
      try {
        var r = await fetch(API + (who ? '?country=' + encodeURIComponent(who) : ''));
        if (!r.ok) throw new Error('HTTP ' + r.status);
        var d = await r.json();
        if (!d.success || !(d.chains || []).length) throw new Error('no data');
        this._data = d;
      } catch (e) {
        console.warn('[butterfly chains]', e.message);
        if (!this._data) this.paint('<p class="lead">This card could not be read just now. That is a fault in the feed, not a quiet week.</p>');
        return;
      }
      var cs = this._data.chains, one = !!who;
      var lit = [];
      ['cut', 'warning'].forEach(function (s) {
        cs.forEach(function (c) { (c.goods || []).forEach(function (g) { if (g.state === s) lit.push([c, g]); }); });
      });
      var unread = cs.filter(function (c) { return c.state === 'unread'; });
      var rule = ' We count a report only when two outlets carry it in the same week.';
      var head, tail = '';
      if (one) {
        var c = cs[0], names = c.goods.map(function (g) { return low(g.name); });
        var calm = c.goods.filter(function (g) { return g.state === 'quiet'; }).map(function (g) { return low(g.name); });
        head = c.state === 'unread' ? 'No scan has read this supply news yet.'
          : lit.length ? (lit[0][1].state === 'cut' ? 'The news reports a cut or a limit on what ' + c.name + ' sells to the world.' : 'The news warns of a cut in what ' + c.name + ' sells to the world.')
            : 'No reported cut or threat this week in what ' + c.name + ' sells to the world: ' + list(names) + '.';
        if (lit.length && calm.length) tail += '<p class="quiet">No reported cut or threat this week: ' + esc(list(calm)) + '.</p>';
        var rest = c.goods.filter(function (g) { return g.state === 'quiet'; });
        if (rest.length) tail += '<details><summary>Why ' + (rest.length > 1 ? 'these goods matter' : low(rest[0].name) + ' matter' + (/s$/.test(rest[0].name) ? '' : 's')) + ' in other countries</summary>' +
          rest.map(function (g) { return '<p><b>' + esc(g.name) + ':</b> ' + esc(g.feels) + '</p>'; }).join('') + '</details>';
      } else {
        var on = cs.filter(function (c) { return c.state === 'cut' || c.state === 'warning'; }).length;
        head = unread.length === cs.length ? 'No scan has read this supply news yet.'
          : on ? on + ' of ' + cs.length + ' supply chains we follow ' + (on > 1 ? 'have' : 'has') + ' a reported cut or warning this week.'
            : 'None of the ' + cs.length + ' supply chains we follow has a reported cut or warning this week.';
        var q = cs.filter(function (c) { return c.state === 'quiet'; });
        if (q.length && on) tail += '<p class="quiet">No reported cut or threat this week: ' + esc(list(q.map(function (c) { return c.name; }))) + '.</p>';
        if (unread.length && unread.length < cs.length) tail += '<p class="quiet">Not read in the last scan: ' + esc(list(unread.map(function (c) { return c.name; }))) + '. That does not mean quiet.</p>';
        if (q.length) tail += '<details><summary>What each quiet chain carries</summary>' + q.map(function (c) {
          return '<p><b>' + esc(c.name) + ':</b> ' + esc(list(c.goods.map(function (g) { return low(g.name); }))) + '.</p>'; }).join('') + '</details>';
      }
      this.paint('<p class="lead">' + esc(head) + (unread.length === cs.length ? '' : rule) + '</p>' + lit.map(function (x) { return good(x[0], x[1], one); }).join('') + tail);
    }
  }
  window.customElements.define('butterfly-chains', ButterflyChains);
})();
