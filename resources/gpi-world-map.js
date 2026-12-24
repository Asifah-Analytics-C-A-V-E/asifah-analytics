/* Asifah Analytics -- GPI world map  v1.3.1  (Nov 8 2026; v1.3.1 cyan outline = watched, quiet)
 *
 * v1.3.0: country names, levels and the novelty gate now come from
 * resources/asifah-geo.js (one list sitewide). Places that are not countries
 * (Hormuz, the Red Sea, the Arctic, Antarctica...) appear as PINS in their
 * level colour when a live signal names them.
 *
 *
 * One map under the GPI's Bottom Line, shaded by the highest level each
 * country carries in the global read. It follows the lens buttons: click
 * Kinetic and it shows only kinetic pressure, click Governance and the
 * governance map appears -- the pressure sits in different places depending
 * on the kind you look at, and that is the point of showing it.
 *
 *   coloured  = a signal reached the global read (L0-L6)
 *   slate     = we track it, nothing reached the global read this cycle
 *   dark      = not tracked (unread, not calm)
 *
 *   striped  = NAMED in a signal's text (exposed / linked), not the signal's own subject
 *   (v1.1.0: Global Commodities rows name exposed importers -- they light up striped)
 *
 * Data: gpi.html calls AsifahGpiMap.render(apiData) after /api/gpi loads and
 * AsifahGpiMap.setAxis(axis) on every lens click. Levels come from
 * _all_signals_raw (pressure_type + countries/theatre) plus country_rollup
 * (signals filed under one theatre that touch another country).
 * Needs resources/region-glance.js loaded first (palette, tracked countries,
 * map styles).
 */
(function () {
  'use strict';

  var G = window.AsifahGeo;
  var LEVEL = G.LEVEL;
  var AXIS_LABEL = { all: 'All vectors', kinetic: 'Kinetic', economic: 'Economic', diplomatic: 'Diplomatic',
                     humanitarian: 'Humanitarian', governance: 'Governance' };
  var state = { data: null, axis: 'all', world: null, el: null };

  function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function libs() { return G.loadWorld().then(function (w) { state.world = w; return w; }); }
  var idsFor = G.idsFor;

  function trackedIds() {
    var out = {};
    var R = (window.AsifahRegionGlance && window.AsifahRegionGlance.REGIONS) || {};
    Object.keys(R).forEach(function (r) {
      (R[r].countries || []).forEach(function (c) { out[c[0]] = c[3]; });
    });
    return out;
  }
  function levelsFor(data, axis) { return G.countryLevels(data, axis); }

  // The original renderer remains available if the new map asset cannot load.
  function draw() {
    if (!state.el || !state.data || !state.world) return;
    var seq = state.seq = (state.seq || 0) + 1;
    import('./pressure-atlas.js?v=4').then(function (atlas) {
      if (seq === state.seq) atlas.mount({el:state.el, world:state.world, data:state.data, axis:state.axis, focus:focusRead});
    }).catch(function (error) {
      console.warn('Pressure atlas unavailable', error);
      if (seq === state.seq) drawClassic();
    });
  }

  function drawClassic() {
    var el = state.el, data = state.data;
    if (!el || !data || !state.world || !window.d3 || !window.topojson) return;
    var d3 = window.d3, topojson = window.topojson;
    var lv = levelsFor(data, state.axis), tracked = trackedIds();
    var feats = topojson.feature(state.world, state.world.objects.countries).features
      .filter(function (f) { return f.id !== '010'; });               // no Antarctica shape (it would eat a third of the map)
    var W = 960, H = 490;
    // v1.3.0: frame the inhabited world plus a strip at the bottom where an
    // Antarctica pin can sit when something is happening there
    var proj = d3.geoNaturalEarth1().fitExtent([[6, 6], [W - 6, H - 6]], { type: 'FeatureCollection',
      features: feats.concat([{ type: 'Feature', geometry: { type: 'Point', coordinates: [0, -68] } }]) });
    var plv = G.placeLevels(G.gpiSignals(data, state.axis), data);
    G.pinCss();
    var path = d3.geoPath(proj);
    var shapes = '', dots = '', lit = 0, named = 0;
    var defs = '<defs>' + [0, 1, 2, 3, 4, 5, 6].map(function (k) {
      return '<pattern id="gwStripe' + k + '" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">' +
        '<rect width="5" height="5" fill="#3b4a60"/><rect width="2.4" height="5" fill="' + LEVEL[k][1] + '"/></pattern>';
    }).join('') + '</defs>';
    feats.forEach(function (f) {
      var id = +f.id, r = lv[id], d = path(f);
      if (!d) return;
      var cls, fill = '';
      if (r && r.level >= 0) { cls = 'ctry gw-lit' + (r.level === 0 ? ' gw-l0' : ''); fill = (LEVEL[Math.min(6, r.level)] || LEVEL[0])[1]; lit++; }
      else if (r && r.named >= 0) { cls = 'ctry gw-named'; fill = 'url(#gwStripe' + Math.min(6, r.named) + ')'; named++; }
      else if (tracked[id]) { cls = 'ctry gw-quiet'; }
      else { cls = 'ctx'; }
      shapes += '<path class="' + cls + '" data-id="' + id + '" d="' + d + '"' + (fill ? ' fill="' + fill + '"' : '') + '/>';
      if (fill && cls.indexOf('gw-lit') >= 0 && path.area(f) < 60) {      // Israel, Lebanon, Qatar... too small to see: add a dot
        var c = path.centroid(f);
        dots += '<circle class="ctry gw-lit gw-dot" data-id="' + id + '" cx="' + c[0] + '" cy="' + c[1] + '" r="5.5" fill="' + fill + '"/>';
      }
    });
    var legend = [0, 1, 2, 3, 4, 5, 6].map(function (k) {
      return '<span><i style="background:' + LEVEL[k][1] + '"></i>L' + k + ' ' + LEVEL[k][0] + '</span>';
    }).join('') +
      '<span><i style="background:repeating-linear-gradient(45deg,#f97316 0 2px,#3b4a60 2px 5px)"></i>Named in a signal (exposed or linked)</span>' +
      '<span><i style="background:#3b4a60;border:1px solid #38bdf8"></i>Watched, nothing reached the global read</span>' +
      '<span><i style="background:rgba(127,127,127,0.18)"></i>Not tracked (unread, not calm)</span>' + G.PIN_LEGEND;
    var lens = AXIS_LABEL[state.axis] || state.axis;
    var sub = lit
      ? lit + ' ' + (lit === 1 ? 'country carries' : 'countries carry') + ' ' + (state.axis === 'all' ? 'pressure' : lens.toLowerCase() + ' pressure') + ' in this read'
      : 'No country carries ' + lens.toLowerCase() + ' pressure in this read';
    if (named) sub += ' \u00B7 ' + named + ' more named';
    el.innerHTML =
      '<div class="asf-map-head"><div class="asf-map-title">🌍 Where the pressure is · <span class="gw-lens">' + esc(lens) + '</span></div>' +
      '<div class="asf-map-sub">' + esc(sub) + ' · follows the lens buttons · click a country for its full picture</div></div>' +
      '<svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="World map of pressure levels, ' + esc(lens) + '">' + defs + shapes + dots +
        G.pinsSvg(proj, W, H, plv, 'gpi') + '</svg>' +
      '<div class="asf-map-legend">' + legend + '</div><div class="asf-map-tip"></div>';
    var tip = el.querySelector('.asf-map-tip');
    G.bindPins(el, tip, plv);
    var names = {};
    feats.forEach(function (f) { names[+f.id] = (f.properties && f.properties.name) || ''; });
    Array.prototype.forEach.call(el.querySelectorAll('.ctry'), function (p) {
      var id = +p.getAttribute('data-id'), r = lv[id];
      p.addEventListener('mousemove', function (e) {
        var b = el.getBoundingClientRect();
        var nm = tracked[id] || names[id];
        var body;
        if (r && r.level >= 0) {
          var m = LEVEL[Math.min(6, r.level)];
          var axes = Object.keys(r.axes).filter(Boolean);
          body = 'L' + r.level + ' \u00B7 ' + (r.sust ? 'Sustained conflict (L5 reading, no new front in 14 days)' : m[0]) +
            (axes.length ? '<br>Axes: ' + axes.map(function (a) {
              return esc(AXIS_LABEL[a] || a) + (r.axes[a] != null ? ' L' + r.axes[a] : '');
            }).join(', ') : '') +
            (r.n ? '<br>' + r.n + ' signal' + (r.n === 1 ? '' : 's') : '');
        } else if (r && r.named >= 0) {
          body = 'Named in ' + r.nn + ' signal' + (r.nn === 1 ? '' : 's') + ' (exposed or linked), not their subject' +
            (r.from.length ? '<br>From: ' + r.from.map(esc).join(', ') : '');
        } else {
          body = 'Tracked \u2014 no ' + (state.axis === 'all' ? '' : esc(lens.toLowerCase()) + ' ') + 'signal reached the global read this cycle';
        }
        tip.innerHTML = '<b>' + esc(nm) + '</b>' + body;
        tip.style.left = Math.min(e.clientX - b.left + 14, b.width - 230) + 'px';
        tip.style.top = (e.clientY - b.top + 14) + 'px';
        tip.style.display = 'block';
      });
      p.addEventListener('mouseleave', function () { tip.style.display = 'none'; });
      p.addEventListener('click', function () { focusRead(id, tracked[id] || names[id]); });
    });
  }

  // v1.1.0: a click on the map opens the read's signal drawer and highlights the
  // signals that touch that country. Nothing in this lens? The By-country tab.
  function focusRead(id, label) {
    var hero = document.querySelector('.axis-hero');
    var drawer = hero && hero.querySelector('.axis-signals-drawer');
    var rows = drawer ? drawer.querySelectorAll('.sig-row[data-ctry]') : [];
    var hits = [];
    Array.prototype.forEach.call(rows, function (row) {
      var keys = (row.getAttribute('data-ctry') || '').split(/\s+/);
      var hit = keys.some(function (k) { return idsFor(k).indexOf(id) >= 0; });
      row.classList.toggle('gw-hit', hit);
      if (hit) hits.push(row);
    });
    if (!hits.length) {
      if (drawer) drawer.classList.remove('gw-filtering');
      if (window.AsifahGpiTabs) window.AsifahGpiTabs.open('country');
      return;
    }
    drawer.open = true;
    drawer.classList.add('gw-filtering');
    var note = drawer.querySelector('.gw-filter-note');
    if (!note) {
      note = document.createElement('div'); note.className = 'gw-filter-note';
      var sum = drawer.querySelector('summary');
      drawer.insertBefore(note, sum.nextSibling);
    }
    note.innerHTML = 'Highlighting ' + hits.length + ' signal' + (hits.length === 1 ? '' : 's') + ' that touch <b>' + esc(label) +
      '</b><button type="button">Show all</button>';
    note.querySelector('button').onclick = function (e) {
      e.stopPropagation();
      drawer.classList.remove('gw-filtering');
      Array.prototype.forEach.call(rows, function (r) { r.classList.remove('gw-hit'); });
      note.parentNode.removeChild(note);
    };
    hits[0].scrollIntoView({ behavior: 'smooth', block: 'center' });
  }

  function css() {
    if (document.getElementById('gwCss')) return;
    var st = document.createElement('style');
    st.id = 'gwCss';
    st.textContent =
      '#gpiWorldMap{position:relative;margin:22px 0 4px}' +
      '#gpiWorldMap .gw-quiet{fill:#3b4a60;stroke:#38bdf8;stroke-width:0.9}' +          // v1.3.1: watched, quiet = Asifah cyan outline
      '#gpiWorldMap .gw-l0{stroke:#38bdf8;stroke-width:0.9}' +
      '#gpiWorldMap .gw-dot{stroke:#fff;stroke-width:1.2}' +
      '#gpiWorldMap .gw-named{stroke:#94a3b8;stroke-width:0.6}' +
      '#gpiWorldMap .gw-lit{stroke:rgba(255,255,255,0.8);stroke-width:0.6}' +
      '#gpiWorldMap .gw-lens{color:var(--asifah-shell-accent,#38bdf8)}' +
      '[data-theme="light"] #gpiWorldMap .gw-quiet{fill:#cbd5e1;stroke:#94a3b8}';
    document.head.appendChild(st);
  }

  window.AsifahGpiMap = {
    render: function (data) {
      state.data = data;
      state.el = state.el || document.getElementById('gpiWorldMap');
      if (!state.el) return;
      css();
      state.el.classList.add('asf-map');
      if (!state.world) state.el.innerHTML = '<div class="asf-map-title">🌍 Where the pressure is</div><div class="asf-map-sub">Loading map…</div>';
      libs().then(draw).catch(function () {
        state.el.innerHTML = '<div class="asf-map-title">🌍 Where the pressure is</div>' +
          '<div class="asf-map-sub">Map could not load this time; the read above and the tabs below carry the same levels.</div>';
      });
    },
    setAxis: function (axis) {
      state.axis = AXIS_LABEL[axis] ? axis : 'all';
      draw();
    }
  };

  // gpi.html may have loaded its data before this file arrived
  function boot() {
    try {
      /* global _gpiState */
      if (typeof _gpiState !== 'undefined' && _gpiState && _gpiState.apiData && _gpiState.apiData.success) {
        state.axis = _gpiState.activeAxis || 'all';
        window.AsifahGpiMap.render(_gpiState.apiData);
      }
    } catch (e) { /* no-op */ }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
