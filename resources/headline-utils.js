/* headline-utils.js — Dec 23 2026
 * Two small helpers shared by the regional landing pages' "Recent Headlines" lists.
 *
 *   AsifahHeadlines.formatDate(value)  -> "12/23/2026" style date, or '' when the value
 *       can't be read (the page then leaves the date out instead of printing "Invalid Date").
 *       Reads ISO strings, RFC-2822 strings (RSS pubDate), GDELT's compact form
 *       (20261223T140000Z or 20261223140000), and epoch numbers (seconds or milliseconds).
 *
 *   AsifahHeadlines.dedupe(list)  -> the same list with repeats removed, keeping the first
 *       (highest-ranked) copy. Two items are the same when their link matches after dropping
 *       the query string, #fragment and trailing slash; items with no link match on title.
 */
(function () {
  'use strict';

  function fromParts(y, mo, d, h, mi, s) {
    return new Date(Date.UTC(+y, +mo - 1, +d, +(h || 0), +(mi || 0), +(s || 0)));
  }

  function parseDate(value) {
    if (value === null || value === undefined || value === '') return null;
    if (value instanceof Date) return value;

    // Epoch numbers: seconds (10 digits) or milliseconds (13 digits)
    if (typeof value === 'number' || /^\d{10}(\d{3})?$/.test(String(value).trim())) {
      var n = Number(value);
      if (!isFinite(n)) return null;
      return new Date(n < 1e12 ? n * 1000 : n);
    }

    var s = String(value).trim();
    var m;

    // Any other bare run of digits ("0", "12", "2026") is not a date: the browser would
    // happily read "0" as the year 2000.
    if (/^\d+$/.test(s) && s.length !== 8 && s.length !== 14) return null;

    // GDELT compact: 20261223T140000Z / 20261223140000 / 20261223
    m = s.match(/^(\d{4})(\d{2})(\d{2})(?:T?(\d{2})(\d{2})(\d{2})?)?Z?$/);
    if (m) return fromParts(m[1], m[2], m[3], m[4], m[5], m[6]);

    // ISO-like with a space or T, optional fraction and zone. Written out by hand so
    // Safari (which rejects "2026-12-23 14:00:00+0000") reads it the same as Chrome.
    m = s.match(/^(\d{4})-(\d{2})-(\d{2})(?:[ T](\d{2}):(\d{2})(?::(\d{2})(?:\.\d+)?)?)?\s*(Z|[+-]\d{2}:?\d{2})?$/i);
    if (m) {
      var d = fromParts(m[1], m[2], m[3], m[4], m[5], m[6]);
      if (m[7] && m[7].toUpperCase() !== 'Z') {
        var sign = m[7].charAt(0) === '-' ? -1 : 1;
        var digits = m[7].replace(/[^0-9]/g, '');
        var offsetMin = sign * (parseInt(digits.slice(0, 2), 10) * 60 + parseInt(digits.slice(2, 4), 10));
        d = new Date(d.getTime() - offsetMin * 60000);
      }
      return d;
    }

    // Everything else (RFC-2822 pubDate etc.): let the browser try, then try again
    // without a trailing "(EST)" and without a leading weekday.
    var tries = [s, s.replace(/\s*\([^)]*\)\s*$/, ''), s.replace(/^[A-Za-z]+,?\s+/, '')];
    for (var i = 0; i < tries.length; i++) {
      var t = new Date(tries[i]);
      if (!isNaN(t.getTime())) return t;
    }
    return null;
  }

  function formatDate(value, locale, options) {
    var d = parseDate(value);
    if (!d || isNaN(d.getTime())) return '';
    var y = d.getUTCFullYear();
    if (y < 1990 || y > 2100) return '';
    try { return d.toLocaleDateString(locale, options); } catch (e) { return d.toLocaleDateString(); }
  }

  function keyFor(item) {
    if (!item) return '';
    var url = item.url || item.link || '';
    if (typeof url === 'string' && url && url !== '#') {
      var k = url.trim().toLowerCase().split('#')[0].split('?')[0].replace(/\/+$/, '');
      k = k.replace(/^https?:\/\//, '').replace(/^www\./, '');
      if (k) return 'u:' + k;
    }
    var title = (item.title || '').toString().trim().toLowerCase().replace(/\s+/g, ' ');
    return title ? 't:' + title : '';
  }

  function dedupe(list) {
    if (!Array.isArray(list)) return [];
    var seen = {};
    var out = [];
    for (var i = 0; i < list.length; i++) {
      var item = list[i];
      if (!item) continue;
      var k = keyFor(item);
      if (k) {
        if (seen[k]) continue;
        seen[k] = true;
      }
      out.push(item);
    }
    return out;
  }

  window.AsifahHeadlines = { parseDate: parseDate, formatDate: formatDate, dedupe: dedupe };
})();
