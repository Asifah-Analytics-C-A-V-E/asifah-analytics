/* Asifah Analytics -- LEADER VOICES CARD  v1.0.0  (Dec 27 2026)
 *
 * Who said what this week, when, where it was reported, and what the market did
 * that day. One script for every page:
 *
 *   <script src="/resources/leader-voices-card.js" defer></script>
 *   <leader-voices country="iran"></leader-voices>     one country's voices
 *   <leader-voices></leader-voices>                    all voices, plus other leaders
 *
 * Reads GET /api/leader-voices on the Middle East backend. It starts no scan.
 *
 * Words are in quotation marks only when the headline itself quotes them.
 * "Quiet" and "not read" are different states, and the card says which.
 * It takes its colours from the page, so it follows light and dark.
 */
(function () {
  'use strict';
  if (window.customElements.get('leader-voices')) return;
  var API = 'https://asifah-backend.onrender.com/api/leader-voices';
  var SHOW = 3;

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function link(u) { return /^https?:\/\//i.test(u || '') ? esc(u) : ''; }
  function when(iso) {
    var d = new Date(iso);
    if (isNaN(d)) return 'date not given';
    return d.toLocaleString('en-US', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit', timeZone: 'America/New_York' }) + ' ET';
  }

  var CSS = ':host{display:block;font-size:.85rem;line-height:1.5;color:var(--text-primary,#e2e8f0);overflow-wrap:anywhere}' +
    '*{box-sizing:border-box}p{margin:0}a{color:inherit;text-decoration:underline;text-underline-offset:2px}a:focus-visible,summary:focus-visible{outline:2px solid currentColor;outline-offset:2px}' +
    '.lead{color:var(--text-secondary,#94a3b8);margin-bottom:12px}' +
    '.voice{border-top:1px solid var(--card-border,var(--border-color,rgba(148,163,184,.3)));padding:12px 0}' +
    '.voice:last-child{padding-bottom:0}' +
    '.who{font-weight:700}.role{display:block;font-size:.8rem;color:var(--text-secondary,#94a3b8)}' +
    '.row{margin-top:10px;padding-left:12px;border-left:3px solid var(--card-border,var(--border-color,rgba(148,163,184,.4)))}' +
    '.meta,.quiet{color:var(--text-secondary,#94a3b8);font-size:.8rem}.quiet{margin-top:4px}' +
    '.said{margin:2px 0}.mkt{margin-top:2px;font-size:.8rem}.mkt b{font-weight:700}' +
    'details{margin-top:8px}summary{cursor:pointer;font-size:.8rem;padding:6px 0}';

  function row(s, name) {
    var url = link(s.url);
    var outlet = esc(s.source || 'source not named');
    var from = url ? '<a href="' + url + '" target="_blank" rel="noopener noreferrer">' + outlet + '</a>' : outlet;
    var n = (s.outlets || 1) - 1;
    var about = s.topic_label || (s.commodity ? String(s.commodity).replace(/_/g, ' ') : '');
    var m = s.market;
    return '<div class="row">' +
      '<p class="meta">' + (s.who && s.who !== name ? esc(s.who) + '. ' : '') + (about ? 'Topic: ' + esc(about) + '. ' : '') + esc(when(s.date)) + '</p>' +
      (s.quote ? '<p class="said">\u201c' + esc(s.quote) + '\u201d</p><p class="meta">Headline: ' + esc(s.headline) + '</p>' : '<p class="said">' + esc(s.headline) + '</p>') +
      '<p class="meta">Reported by ' + from + (n > 0 ? ' and ' + n + ' other outlet' + (n > 1 ? 's' : '') : '') + '.</p>' +
      (m && m.text ? '<p class="mkt"><b>Market:</b> ' + esc(m.text) + (m.state === 'waiting' ? '' : ' ' + esc(m.note || 'Other news may have moved the price too.')) + '</p>' : '') +
      '</div>';
  }
  function rows(list, name) {
    var top = list.slice(0, SHOW).map(function (s) { return row(s, name); }).join('');
    var rest = list.slice(SHOW);
    return top + (rest.length ? '<details><summary>Show ' + rest.length + ' more</summary>' + rest.map(function (s) { return row(s, name); }).join('') + '</details>' : '');
  }
  function voice(v) {
    var body = v.state === 'spoke' ? rows(v.statements || [], v.name)
      : v.state === 'quiet' ? '<p class="quiet">No market-moving words found in the last 7 days.</p>'
        : '<p class="quiet">Not read yet. This fills after the next scan.</p>';
    return '<div class="voice"><p><span class="who">' + esc(v.name) + '</span><span class="role">' + esc(v.role) + '</span></p>' + body + '</div>';
  }

  class LeaderVoices extends HTMLElement {
    connectedCallback() {
      if (!this.shadowRoot) this.attachShadow({ mode: 'open' });
      this.refresh();
    }
    paint(html) { this.shadowRoot.innerHTML = '<style>' + CSS + '</style>' + html; }
    async refresh() {
      if (!this._data) this.paint('<p class="quiet" role="status">Loading what leaders said this week.</p>');
      var c = this.getAttribute('country');
      try {
        var r = await fetch(API + (c ? '?country=' + encodeURIComponent(c) : ''));
        if (!r.ok) throw new Error('HTTP ' + r.status);
        var d = await r.json();
        if (!d.success) throw new Error('no data');
        this._data = d;
      } catch (e) {
        console.warn('[leader voices]', e.message);
        if (!this._data) this.paint('<p class="quiet">This card could not be read just now. That is a fault in the feed, not a quiet week.</p>');
        return;
      }
      var vs = (this._data.voices || []).slice();
      if (!c) vs.sort(function (a, b) { return (b.state === 'spoke') - (a.state === 'spoke'); });
      var n = vs.filter(function (v) { return v.state === 'spoke'; }).length;
      var unread = vs.filter(function (v) { return v.state === 'unread'; }).length;
      var lead = n ? (vs.length > 1 ? n + ' of ' + vs.length + ' leaders we follow said something this week that can move a market.'
        : vs[0].name + ' said something this week that can move a market.')
        : unread === vs.length ? 'No scan has filled this card yet.' : 'No leader we follow said something this week that can move a market.';
      var others = this._data.others || [];
      this.paint('<p class="lead">' + esc(lead) + ' We count a remark only when a dated headline says who spoke.</p>' + vs.map(voice).join('') +
        (others.length ? '<div class="voice"><p><span class="who">Other leaders</span><span class="role">In this week\u2019s commodity news</span></p>' + rows(others, '') + '</div>' : ''));
    }
  }
  window.customElements.define('leader-voices', LeaderVoices);
})();
