/* Asifah Analytics -- STANDARD COUNTRY CARD  v1.0.0  (Dec 23 2026)
 *
 * Rachel: "Each country card should look like the Belgium example ... so we
 * don't lose core functions."
 *
 * One template for a regional landing-page country card. A page calls
 * AsifahStandardCard.complete() at the very start of its DOMContentLoaded
 * handler, BEFORE it loads scores, weather or advisories. Every
 * .target-card[data-target] on the page is then checked against the standard
 * card and anything missing is added:
 *
 *   collapsed:  Pressure Index % + bar · "As of" timestamp · State Dept chip
 *   expanded:   Stability button (-> Stability / Rhetoric / Military pills)
 *               24h / 48h / 7 days / 30 days rescan + Scan OSINT button
 *               Pressure Index gauge · signal pills (GDELT, RSS, Bluesky,
 *               Telegram, Reddit) · 7-day weather · Projected Timeline ·
 *               State Dept advisory · Military Posture · Recent Headlines
 *
 * A NEW COUNTRY needs only one line in the cards grid:
 *
 *   <div class="target-card collapsed" id="serbia-card" data-target="serbia"
 *        data-flag="🇷🇸" data-name="SERBIA" data-stability="serbia-stability.html"
 *        data-sub="One line on why it matters"
 *        data-capital="Belgrade" data-lat="44.79" data-lon="20.45"></div>
 *
 * and the full card is built from this template. Existing hand-written cards
 * are left as they are; only parts they are missing are added (and named in
 * the console, so a lost feature shows up the day it is lost).
 *
 * The Actor Pairs panel is added by the page's actor-matrix script for every
 * country a rhetoric tracker reads; the Rhetoric pill appears when
 * rhetoric-<id>.html exists. Neither needs anything here.
 *
 * Display only. No fetches.
 */
(function () {
  'use strict';

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function el(html) {
    var d = document.createElement('div');
    d.innerHTML = html.trim();
    return d.firstChild;
  }
  function titleCase(t) {
    return String(t || '').toLowerCase().replace(/(^|[\s_-])\S/g, function (m) { return m.toUpperCase(); }).replace(/_/g, ' ');
  }

  function meta(card) {
    var t = card.getAttribute('data-target') || card.id.replace(/-card$/, '');
    var titleEl = card.querySelector('.collapsed-title') || card.querySelector('h3');
    var name = card.getAttribute('data-name') ||
      (titleEl ? titleEl.textContent.replace(/[\u{1F1E6}-\u{1F1FF}]/gu, '').trim() : t.toUpperCase());
    var flag = card.getAttribute('data-flag') || '';
    if (!flag && titleEl) {
      var m = titleEl.textContent.match(/[\u{1F1E6}-\u{1F1FF}]{2}/u);
      if (m) flag = m[0];
    }
    return {
      t: t, name: name, flag: flag,
      stability: card.getAttribute('data-stability') || (t + '-stability.html'),
      sub: card.getAttribute('data-sub') || '',
      capital: card.getAttribute('data-capital') || ''
    };
  }

  // ── The standard parts, in Belgium's order ────────────────────────────────
  var COLLAPSED = [
    { id: '{t}CollapsedScore', html: function (m) {
      return '<div class="collapsed-metric"><div class="collapsed-metric-label">Pressure Index</div>' +
        '<div class="collapsed-metric-value"><div class="collapsed-percentage" id="' + m.t + 'CollapsedScore">--</div>' +
        '<div class="collapsed-bar"><div class="collapsed-bar-fill" id="' + m.t + 'CollapsedBar" style="width:0%"></div></div></div></div>';
    } },
    { id: '{t}CollapsedTimestamp', html: function (m) {
      return '<div class="collapsed-timestamp" id="' + m.t + 'CollapsedTimestamp">Loading...</div>';
    } },
    { id: '{t}CollapsedTA', html: function (m) {
      return '<a class="collapsed-travel-advisory hidden" id="' + m.t + 'CollapsedTA" href="#" target="_blank" rel="noopener" onclick="event.stopPropagation();"></a>';
    } }
  ];

  var EXPANDED = [
    { sel: 'a.country-stability-btn, .card-link-row', label: 'stability link', html: function (m) {
      return '<a href="' + esc(m.stability) + '" class="country-stability-btn">' + esc(m.flag) + ' ' +
        esc(titleCase(m.name)) + ' Stability Index' + (m.sub ? '<span class="btn-subtitle">' + esc(m.sub) + '</span>' : '') + '</a>';
    } },
    { id: '{t}-loading', label: 'rescan controls (24h / 48h / 7 days / 30 days)', html: function (m) {
      return '<div class="card-scan-controls"><div class="card-time-window">' +
        '<label><input type="radio" name="' + m.t + '-timeWindow" value="1"> <span>24h</span></label>' +
        '<label><input type="radio" name="' + m.t + '-timeWindow" value="2"> <span>48h</span></label>' +
        '<label><input type="radio" name="' + m.t + '-timeWindow" value="7" checked> <span>7 Days</span></label>' +
        '<label><input type="radio" name="' + m.t + '-timeWindow" value="30"> <span>30 Days</span></label></div>' +
        '<button class="card-scan-button" onclick="scanSingleTarget(\'' + m.t + '\')"><span>Scan OSINT — Update Forecast</span></button>' +
        '<div class="loading" id="' + m.t + '-loading"><div class="loading-spinner"></div><span>Scanning open sources...</span></div></div>';
    } },
    { id: '{t}-gauge', label: 'Pressure Index gauge', html: function (m) {
      return '<div class="probability-display"><div class="probability-label">Pressure Index</div><div class="gauge-container">' +
        '<svg class="gauge-svg" width="200" height="200" viewBox="0 0 200 200"><circle class="gauge-background" cx="100" cy="100" r="85"></circle>' +
        '<circle class="gauge-progress medium" id="' + m.t + '-gauge" cx="100" cy="100" r="85" stroke-dasharray="0 534"></circle></svg>' +
        '<div class="gauge-text medium" id="' + m.t + '-prob">--</div></div></div>';
    } },
    { id: '{t}-intel-sources', label: 'signal pills', html: function (m) {
      return '<div class="intel-sources" id="' + m.t + '-intel-sources"><span class="intel-sources-label">Signals:</span>' +
        '<span class="intel-pill inactive">🌐 GDELT</span><span class="intel-pill inactive">📰 RSS</span>' +
        '<span class="intel-pill inactive">🦋 Bluesky</span><span class="intel-pill inactive">✈️ Telegram</span>' +
        '<span class="intel-pill inactive">💬 Reddit</span></div>';
    } },
    { id: '{t}-weather-forecast', label: '7-day weather', html: function (m) {
      return '<div class="weather-section" id="' + m.t + '-weather"><div class="weather-title">🌤️ 7-Day Forecast' +
        (m.capital ? ' — ' + esc(m.capital) : '') + '</div><div class="weather-forecast" id="' + m.t +
        '-weather-forecast"><div class="weather-loading">Loading weather data...</div></div></div>';
    } },
    { id: '{t}-timeline', label: 'Projected Timeline', html: function (m) {
      return '<div class="timeline-display"><div class="timeline-label">Projected Timeline</div>' +
        '<div class="timeline-value" id="' + m.t + '-timeline">Awaiting scan...</div><div class="timeline-bar" id="' + m.t + '-bar">' +
        '<div class="timeline-segment">0-30d</div><div class="timeline-segment">31-90d</div>' +
        '<div class="timeline-segment">91-180d</div><div class="timeline-segment">180+d</div></div></div>';
    } },
    { id: '{t}-travel-advisory', label: 'State Dept advisory', html: function (m) {
      return '<div class="travel-advisory-container" id="' + m.t + '-travel-advisory"><div class="ta-loading">🏛️ Loading State Dept travel advisory...</div></div>';
    } },
    { id: '{t}-mil-posture', label: 'Military Posture', html: function (m) {
      return '<div class="mil-posture-awaiting" id="' + m.t + '-mil-posture">🎖️ <span>Military Posture — <em>Scan OSINT to load</em></span>' +
        '<a href="military.html" class="mil-page-btn" style="margin-left:auto;">MIL TRACKER →</a></div>';
    } },
    { id: '{t}-headlines', label: 'Recent Headlines', html: function (m) {
      return '<div class="headlines-section" id="' + m.t + '-headlines"><h4>Recent Headlines:</h4>' +
        '<p style="color:#7f8c8d; font-style:italic;">Click scan to load latest intelligence</p></div>';
    } }
  ];

  function shell(card, m) {
    card.classList.add('target-card');
    if (!card.classList.contains('expanded')) card.classList.add('collapsed');
    var cid = card.id;
    card.innerHTML =
      '<div class="card-collapsed-view"><div class="collapsed-header"><div class="collapsed-title">' + esc(m.flag) + ' <span>' + esc(m.name) + '</span></div>' +
      '<button class="collapse-toggle-btn" onclick="event.stopPropagation(); toggleCard(\'' + cid + '\');">Expand ▼</button></div>' +
      '<div class="expand-instructions">Click "Expand" to update data and view full analysis</div></div>' +
      '<div class="card-expanded-view"><h3>' + esc(m.flag) + ' <span>' + esc(m.name) + '</span></h3>' +
      '<button class="collapse-toggle-btn" onclick="toggleCard(\'' + cid + '\')" style="margin-bottom:15px;width:100%;">Collapse ▲</button></div>';
  }

  function has(card, part, m) {
    if (part.id) return !!document.getElementById(part.id.replace('{t}', m.t));
    return !!card.querySelector(part.sel);
  }

  function completeCard(card) {
    var m = meta(card), added = [];
    if (!card.id) card.id = m.t + '-card';
    if (!card.querySelector('.card-expanded-view') || !card.querySelector('.card-collapsed-view')) {
      shell(card, m);
      added.push('whole card');
    }
    var col = card.querySelector('.card-collapsed-view');
    var colAnchor = col.querySelector('.expand-instructions');
    COLLAPSED.forEach(function (p) {
      if (has(card, p, m)) return;
      var node = el(p.html(m));
      if (colAnchor) col.insertBefore(node, colAnchor); else col.appendChild(node);
      if (added[0] !== 'whole card') added.push(p.id.replace('{t}', m.t));
    });
    var exp = card.querySelector('.card-expanded-view');
    EXPANDED.forEach(function (p) {
      if (has(card, p, m)) return;
      exp.appendChild(el(p.html(m)));
      if (added[0] !== 'whole card') added.push(p.label);
    });
    if (added.length) console.warn('[Standard card] ' + m.t + ': added ' + added.join(', '));
    return m;
  }

  /**
   * Complete every country card on the page. Returns
   * { targets: [...ids in page order], capitals: {id: {name, lat, lon}} }
   * -- capitals only for cards that carry data-capital/data-lat/data-lon.
   */
  function complete() {
    var out = { targets: [], capitals: {} };
    Array.prototype.forEach.call(document.querySelectorAll('.target-card[data-target]'), function (card) {
      var m = completeCard(card);
      out.targets.push(m.t);
      var lat = parseFloat(card.getAttribute('data-lat')), lon = parseFloat(card.getAttribute('data-lon'));
      if (m.capital && !isNaN(lat) && !isNaN(lon)) out.capitals[m.t] = { name: m.capital, lat: lat, lon: lon };
    });
    return out;
  }

  window.AsifahStandardCard = { complete: complete, completeCard: completeCard };
})();
