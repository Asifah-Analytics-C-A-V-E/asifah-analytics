/* Election countdowns for the "Leadership & Who Decides" card (Dec 24 2026).
   Worked out from the date on every page load, so no page carries a typed number of days.

   A dated vote:     <div class="lead-since" data-election-date="2027-01-16" data-utc-offset="1" data-note="...">
   Only a month:     <div class="lead-since" data-election-month="2027-10" data-label="Due autumn 2027" data-note="...">
   Once the date has passed the line says the card needs the result or a new date: it never guesses. */
(function () {
  'use strict';
  var MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

  function electionLine(el, now) {
    var note = el.getAttribute('data-note');
    var tail = note ? ' · ' + note : '';
    var date = el.getAttribute('data-election-date');
    if (date) {
      var p = date.split('-').map(Number);
      var local = new Date(now.getTime() + (Number(el.getAttribute('data-utc-offset')) || 0) * 3600000);
      var today = Date.UTC(local.getUTCFullYear(), local.getUTCMonth(), local.getUTCDate());
      var days = Math.round((Date.UTC(p[0], p[1] - 1, p[2]) - today) / 86400000);
      if (days > 1) return days + ' days away' + tail;
      if (days === 1) return 'Tomorrow' + tail;
      if (days === 0) return 'Election day';
      return 'The date set was ' + p[2] + ' ' + MONTHS[p[1] - 1] + ' ' + p[0] + ' · this card needs the result or a new date';
    }
    var month = el.getAttribute('data-election-month');
    if (month) {
      var m = month.split('-').map(Number);
      var left = (m[0] - now.getUTCFullYear()) * 12 + (m[1] - 1 - now.getUTCMonth());
      var label = el.getAttribute('data-label') || 'Due ' + MONTHS[m[1] - 1] + ' ' + m[0];
      if (left > 1) return label + ' · about ' + left + ' months away' + tail;
      if (left >= 0) return label + tail;
      return label + ' · this card needs the result or a new date';
    }
    return '';
  }

  function run() {
    var now = new Date();
    document.querySelectorAll('[data-election-date], [data-election-month]').forEach(function (el) {
      var line = electionLine(el, now);
      if (line) el.textContent = line;
    });
  }

  if (typeof module !== 'undefined' && module.exports) { module.exports = electionLine; return; }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run); else run();
})();
