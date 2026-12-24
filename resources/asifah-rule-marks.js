/* asifah-rule-marks.js -- v1.0.0 -- Dec 24 2026
 *
 * Marks on a tracker's history chart the days when the SCORING RULES changed,
 * so a step in the line is not read as news. On Dec 23 2026 Iran went from L5
 * to L3 within the hour on the same score: a new rule, nothing in the world.
 *
 * Loaded by asifah-standard-shell.js on pages that have a #historyChart. It
 * shades the day on the chart and adds one plain line under it. It asks no
 * server for anything.
 *
 * Changed how a level is worked out? Add a line to MARKS here and to RULES in
 * the Middle East backend's scoring_rules.py. Leave old lines as they are.
 */
(function () {
  if (window.__asifahRuleMarks) return;
  window.__asifahRuleMarks = true;

  // pages: null = every tracker; otherwise the page names it touches.
  var MARKS = [
    { day: '2026-12-23', pages: null },
    { day: '2026-12-24', pages: ['iran'] },
    { day: '2026-12-24', pages: ['china', 'taiwan', 'japan', 'vietnam', 'india', 'pakistan', 'philippines', 'dprk', 'afghanistan'] }
  ];
  var SHOW_FOR_DAYS = 120;      // the charts hold 2 to 8 weeks and their labels carry no year

  var page = (location.pathname.split('/').pop() || '').toLowerCase().replace(/^rhetoric-|\.html$/g, '');

  function label(day) {         // the same words the pages put on the axis: "Dec 23"
    return new Date(day + 'T12:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  }
  var marks = MARKS.filter(function (m) {
    return (!m.pages || m.pages.indexOf(page) >= 0) &&
      Date.now() - Date.parse(m.day + 'T12:00:00Z') < SHOW_FOR_DAYS * 86400000;
  }).map(function (m) { return label(m.day); });
  if (!marks.length) return;

  function spans(labels) {      // [{text, from, to}] for the marked days on this chart
    var out = [];
    marks.forEach(function (text) {
      var from = labels.indexOf(text), to = labels.lastIndexOf(text);
      if (from >= 0) out.push({ text: text, from: from, to: to });
    });
    return out;
  }

  function caption(chart, found) {
    var wrap = chart.canvas.parentNode;
    if (!wrap || !wrap.parentNode) return;
    var el = document.getElementById('asifahRuleNote');
    if (!el) {
      el = document.createElement('div');
      el.id = 'asifahRuleNote';
      el.style.cssText = 'font-size:12px;line-height:1.5;margin-top:8px;color:var(--text-muted,#7a8ea3);';
      wrap.parentNode.insertBefore(el, wrap.nextSibling);
    }
    var days = found.map(function (f) { return f.text; }).join(' and ');
    var text = found.length ? 'Shaded: Asifah changed its scoring rules on ' + days +
      '. A step there can be the new rule and not news.' : '';
    if (el.textContent !== text) el.textContent = text;
    el.style.display = text ? '' : 'none';
  }

  var plugin = {
    id: 'asifahRuleMarks',
    beforeDatasetsDraw: function (chart) {
      if (!chart.canvas || chart.canvas.id !== 'historyChart' || !chart.scales || !chart.scales.x) return;
      var labels = (chart.data && chart.data.labels) || [];
      var found = spans(labels), area = chart.chartArea, x = chart.scales.x, ctx = chart.ctx;
      var half = labels.length > 1 ? (x.getPixelForValue(1) - x.getPixelForValue(0)) / 2 : 6;
      found.forEach(function (f) {
        var a = Math.max(area.left, x.getPixelForValue(f.from) - half);
        var b = Math.min(area.right, x.getPixelForValue(f.to) + half);
        ctx.save();
        ctx.fillStyle = 'rgba(148,163,184,0.22)';
        ctx.fillRect(a, area.top, Math.max(3, b - a), area.bottom - area.top);
        ctx.restore();
      });
      caption(chart, found);
    }
  };

  // Chart.js may load after this file, so look for it for a short while.
  var tries = 0;
  (function attach() {
    if (window.Chart && window.Chart.register) {
      window.Chart.register(plugin);
      var canvas = document.getElementById('historyChart');
      var live = canvas && window.Chart.getChart && window.Chart.getChart(canvas);
      if (live) live.update('none');
    } else if (tries++ < 40) {
      setTimeout(attach, 250);
    }
  })();
})();
