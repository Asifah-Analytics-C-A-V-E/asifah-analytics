/* flight-why.js — Dec 26 2026
 * The "Here's why" line on a flight card, shared by the five regional pages.
 * The backend decides (flight_reasons.py); this file only draws what it sends.
 *
 *   AsifahFlightWhy.html(d)      -> the line for one flight record, or '' when there is none
 *       stated: the flight report names the cause            "Here's why:"
 *       likely: same place, same days, cause not in the report "Likely why:"
 *   AsifahFlightWhy.airline(d)   -> the airline, or "Airline not named"
 *   AsifahFlightWhy.outlets(d)   -> "Reported by 3 outlets", or '' for one outlet
 *   AsifahFlightWhy.active(list) -> the disruptions without the resumptions, for the count
 */
(function () {
  'use strict';

  function esc(t) {
    return String(t === null || t === undefined ? '' : t).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  var CSS = '.flight-why{margin-top:10px;padding:10px 12px;border-radius:6px;border-left:3px solid #d97706;' +
    'background:rgba(217,119,6,.10);font-size:13px;line-height:1.5;color:#374151;text-align:left;}' +
    '.flight-why strong{color:#92400e;min-width:0;}' +
    '.flight-why.likely{border-left-style:dashed;}' +
    '.flight-why-note{font-size:11.5px;opacity:.85;margin-top:3px;}' +
    '.flight-why a{color:#1d4ed8;font-weight:600;text-decoration:none;}' +
    '.flight-why a:hover,.flight-why a:focus{text-decoration:underline;}' +
    '.flight-why-link{display:inline-block;margin-top:5px;}' +
    '[data-theme="dark"] .flight-why{color:#e2e8f0;background:rgba(245,158,11,.12);border-left-color:#f59e0b;}' +
    '[data-theme="dark"] .flight-why strong{color:#fbbf24;}' +
    '[data-theme="dark"] .flight-why a{color:#93c5fd;}';

  function addStyle() {
    if (document.getElementById('flight-why-style')) return;
    var s = document.createElement('style');
    s.id = 'flight-why-style';
    s.textContent = CSS;
    document.head.appendChild(s);
  }

  function html(d) {
    var w = d && d.why;
    // Only our own Rhetoric pages are linked, whatever the data says.
    if (!w || !w.sentence || !/^rhetoric-[a-z_]+\.html$/.test(w.page || '')) return '';
    addStyle();
    var likely = w.basis !== 'stated';
    var from = (w.examples || []).filter(function (e) { return /^https?:\/\//i.test(e.url || ''); }).map(function (e) {
      return '<a href="' + esc(e.url) + '" target="_blank" rel="noopener noreferrer">' + esc(e.source || 'source') + '</a>';
    });
    return '<div class="flight-why' + (likely ? ' likely' : '') + '">' +
      '<strong>' + (likely ? 'Likely why:' : "Here's why:") + '</strong> ' + esc(w.sentence) +
      '<div class="flight-why-note">' + esc(w.note) + (from.length ? ' Event reported by ' + from.join(' and ') + '.' : '') + '</div>' +
      '<a class="flight-why-link" href="' + esc(w.page) + '">' + esc(w.link_text || 'See the Rhetoric page') + ' →</a>' +
      '</div>';
  }

  function airline(d) {
    var a = (d && d.airline) || '';
    return !a || a === 'Not named' ? 'Airline not named' : a;
  }

  function outlets(d) {
    var n = Number(d && d.outlet_count) || 1;
    return n > 1 ? 'Reported by ' + n + ' outlets' : '';
  }

  function active(list) {
    return (list || []).filter(function (d) { return d.status !== 'Resumed'; });
  }

  window.AsifahFlightWhy = { html: html, airline: airline, outlets: outlets, active: active, esc: esc };
})();
