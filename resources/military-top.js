/* Asifah Analytics -- MILITARY TOP  v1.0.0  (Jan 1 2027)
 *
 * Two boxes at the top of military.html:
 *   shipBox()  where the deployed US carriers and big assault ships are. Source: the weekly list of the
 *              US Naval Institute, read by the ME backend (/api/military/fleet-positions). The list names
 *              a sea, not a spot, so each number marks the sea. It replaces the map that drew places
 *              named in headlines, which put a circle on Jerusalem for The Jerusalem Post.
 *   signBox()  the Iran Strike Window (/api/iran-strike-window). When the window is normal it is one
 *              quiet line. It measures conditions and never predicts a strike.
 * Each address is read once per page load. military-glance.js places the boxes. */
(function () {
  'use strict';
  var ME = 'https://asifah-backend.onrender.com';
  var LOOK = window.AsifahLook;
  var NEAR_IRAN = /arabian sea|gulf of oman|persian gulf|arabian gulf|red sea|gulf of aden|hormuz/i;
  var STRAITS = [{ id: 'hormuz', name: 'Hormuz', at: [56.4, 26.6], dx: 11, dy: -6 }, { id: 'bab_el_mandeb', name: 'Bab el-Mandeb', at: [43.4, 12.6], dx: -6, dy: 20 }];
  var SIGNS = {
    pre_strike_posture: 'Reports of strike preparation',
    buildup: 'US forces move in',
    base_clearing: 'Aircraft leave a Gulf base',
    shelters: 'Israel opens shelters',
    embassy_posture: 'Embassies raise their alerts',
    iran_airspace: 'Iran closes airspace',
    regional_notams: 'Flight warnings in the region',
    adversary_defensive: 'Iran prepares its defenses',
    principal_friction: 'Urgent leader talks on Iran',
    decision_gate: 'A named condition is met',
    rumored: 'Talk on open channels'
  };
  var TIMING = { us_long_weekend: 'a US long weekend', religious_window: 'a religious holiday', dark_lunar_window: 'dark nights, with little moon', potus_anomaly: 'the US president away from the usual schedule' };

  var got = {};
  function read(path) {
    if (!got[path]) got[path] = fetch(ME + path).then(function (r) { return r.ok ? r.json() : null; }).catch(function () { return null; });
    return got[path];
  }
  function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function link(u) { return /^https:\/\//i.test(String(u || '')) ? esc(u) : ''; }
  function list(a) { return a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1]; }
  function day(iso) { var d = new Date(iso + 'T00:00:00Z'); return isNaN(d) ? '' : d.toLocaleDateString('en-US', { month: 'long', day: 'numeric', timeZone: 'UTC' }); }
  function num(n) { return ['No', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten'][n] || String(n); }
  function short(s) { return s.name.replace(/^USS /, ''); }

  // ── ships ─────────────────────────────────────────────────────────────
  function groupsOf(ships) {
    var by = {}, out = [];
    ships.forEach(function (s) {
      if (s.lon == null || s.lat == null) return;
      var k = s.place || (s.lon + ',' + s.lat);
      if (!by[k]) { by[k] = { place: s.place, at: [s.lon, s.lat], carriers: [], others: [], port: true }; out.push(by[k]); }
      by[k][s.kind === 'carrier' ? 'carriers' : 'others'].push(s);
      if (!s.in_port) by[k].port = false;
    });
    return out.sort(function (a, b) {
      return (NEAR_IRAN.test(b.place) - NEAR_IRAN.test(a.place)) || (b.carriers.length - a.carriers.length) || (b.others.length - a.others.length);
    });
  }

  function topline(ships) {
    var near = ships.filter(function (s) { return s.kind === 'carrier' && !s.in_port && NEAR_IRAN.test(s.place || ''); });
    var seas = near.map(function (s) { return s.place; }).filter(function (p, i, a) { return a.indexOf(p) === i; });
    if (!near.length) return 'No US carrier is listed in the waters near Iran.';
    return num(near.length) + ' US carrier' + (near.length === 1 ? ' is' : 's are') + ' in the waters near Iran (' + list(seas) + ').';
  }

  function mapSvg(w, groups, posture, wide) {
    var d3 = window.d3, topo = window.topojson;
    var W = Math.max(280, Math.min(900, Math.round(wide || 360)));      // one unit is one pixel, so the words keep their size
    var pts = groups.map(function (g) { return g.at; }).concat(STRAITS.map(function (s) { return s.at; }));
    var lon = d3.extent(pts, function (p) { return p[0]; }), lat = d3.extent(pts, function (p) { return p[1]; });
    var box = { type: 'MultiPoint', coordinates: [[Math.max(-179, lon[0] - 8), Math.max(-55, lat[0] - 9)], [Math.min(179, lon[1] + 8), Math.min(72, lat[1] + 9)]] };
    var unit = d3.geoMercator().fitWidth ? d3.geoMercator().fitWidth(W, box) : d3.geoMercator().fitSize([W, W], box);
    var b = d3.geoPath(unit).bounds(box), H = Math.round(Math.max(W * 0.42, Math.min(W * 0.72, b[1][1] - b[0][1])));
    var proj = d3.geoMercator().fitExtent([[0, 0], [W, H]], box).clipExtent([[0, 0], [W, H]]);
    var path = d3.geoPath(proj);
    var s = '<svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Map of the seas where US carriers and assault ships are, with the Strait of Hormuz and Bab el-Mandeb">' +
      '<rect width="' + W + '" height="' + H + '" class="mt-sea"/><path class="mt-land" d="' + path(topo.feature(w, w.objects.countries)) + '"/>';
    STRAITS.forEach(function (st) {
      var xy = proj(st.at), p = posture[st.id] || {}, t = p.transits || {};
      var lvl = LOOK.step(p.alert_level || 'open'), right = xy[0] < W * 0.65;      // near the right edge, the label goes left
      s += '<g transform="translate(' + xy[0].toFixed(1) + ',' + xy[1].toFixed(1) + ')"><rect x="-5" y="-5" width="10" height="10" transform="rotate(45)" class="mt-pin" style="fill:' + LOOK.color(lvl) + '"/>' +
        '<text class="mt-lbl" x="' + (right ? st.dx : -st.dx) + '" y="' + st.dy + '" text-anchor="' + (right ? 'start' : 'end') + '">' + esc(st.name) + ': ' +
        esc(t.ratio_pct != null ? t.ratio_pct + '% of normal' : LOOK.word(p.alert_level || 'open')) + '</text></g>';
    });
    groups.forEach(function (g, i) {
      var xy = proj(g.at);
      s += '<g transform="translate(' + xy[0].toFixed(1) + ',' + xy[1].toFixed(1) + ')" class="' + (g.carriers.length ? 'mt-cv' : 'mt-am') + '"><title>' +
        esc(g.place + ': ' + list(g.carriers.concat(g.others).map(short))) + '</title><circle r="11"/><text y="4.5" text-anchor="middle">' + (i + 1) + '</text></g>';
    });
    return s + '</svg>';
  }

  function shipBox(data) {
    var el = document.createElement('div');
    el.className = 'mg-box mt-ships';
    el.id = 'mtShips';
    el.innerHTML = '<div class="mg-h">Where the US carriers are</div><div class="mg-sub">Reading this week’s Navy ship list…</div>';
    read('/api/military/fleet-positions').then(function (f) {
      var ships = (f && f.ships) || [];
      if (!f || f.status === 'unread' || !ships.length) {
        el.querySelector('.mg-sub').textContent = 'The weekly ship list could not be read on this load. That is not a sign that no ship is near.';
        return;
      }
      var groups = groupsOf(ships), posture = (data && data.chokepoint_postures) || {};
      var hasT = STRAITS.some(function (s) { return posture[s.id] && posture[s.id].transits && posture[s.id].transits.ratio_pct != null; });
      var url = link(f.url);
      el.innerHTML = '<div class="mg-h">Where the US carriers are</div><div class="mt-top">' + esc(topline(ships)) + '</div>' +
        '<div class="mg-sub">Listed on ' + esc(day(f.as_of)) + (f.status === 'old' ? ', ' + f.age_days + ' days ago. The ships may have moved' : '') +
        '. The list names the sea, not the exact spot.' + (hasT ? ' The straits show ships a day against normal.' : '') + '</div><div class="mt-map"></div>' +
        '<ol class="mt-list">' + groups.map(function (g) {
          var bits = [];
          if (g.carriers.length) bits.push((g.carriers.length === 1 ? 'carrier ' : 'carriers ') + list(g.carriers.map(short)));
          if (g.others.length) bits.push((g.others.length === 1 ? 'assault ship ' : 'assault ships ') + list(g.others.map(short)));
          return '<li><b>' + esc(g.place) + (g.port ? ' (in port)' : '') + ':</b> ' + esc(bits.join('; ')) + '.</li>';
        }).join('') + '</ol>' +
        ((f.not_listed || []).length ? '<details class="mt-more"><summary>' + f.not_listed.length + ' carriers are not on this week’s list</summary>' +
          esc(list(f.not_listed.map(short))) + '. The list shows deployed ships, so most of these are at home or in repair.</details>' : '') +
        '<div class="mg-foot">Filled number: a carrier is there. Open number: assault ships only. Source: ' +
        (url ? '<a href="' + url + '" target="_blank" rel="noopener">US Naval Institute, ' + esc(day(f.as_of)) + '</a>' : esc(f.source || 'US Naval Institute')) + '. New list each week.</div>';
      var G = window.AsifahGeo, hole = el.querySelector('.mt-map');
      if (!G) return;
      G.loadWorld().then(function (w) { hole.innerHTML = mapSvg(w, groups, posture, hole.clientWidth); })
        .catch(function () { hole.textContent = 'The map outline could not load. The list below has every ship.'; });
    });
    return el;
  }

  // ── Iran signs ────────────────────────────────────────────────────────
  // How sure the sign is, from the server's own grade. A lit sign that one outlet reports must say so.
  function grade(sig) {
    sig = sig || {};
    var g = String(sig.grade || (sig.planning && sig.planning.sure ? 'two outlets' : sig.confidence === 'rumored' ? 'rumor' : ''));
    return { 'two outlets': 'Two or more outlets', 'one outlet': 'One outlet, not confirmed', 'rumor': 'Rumor, no news outlet yet' }[g] || (g ? g : '');
  }
  function newest(sig) {                 // the first news headline behind the sign, in Latin letters. Channel posts are left out.
    var m = ((sig && sig.top_matches) || []).filter(function (x) { return x && x.title && /[a-z]{4}/i.test(x.title) && !/[\u0590-\u06ff]/.test(x.title) && !/^telegram|^reddit|^bluesky/i.test(x.source || ''); })[0];
    if (!m) return '';
    var cutAt = String(m.title).lastIndexOf(' - '), t = String(m.title), out = cutAt > 20 ? t.slice(cutAt + 3) : (m.source || ''), u = link(m.url);
    if (cutAt > 20) t = t.slice(0, cutAt);
    t = t.length > 110 ? t.slice(0, 107).replace(/\s+\S*$/, '') + '…' : t;
    return '<div class="mt-why">' + (u ? '<a href="' + u + '" target="_blank" rel="noopener">' + esc(t) + '</a>' : esc(t)) + (out ? ' (' + esc(out) + ')' : '') + '</div>';
  }

  function signBox() {
    var el = document.createElement('div');
    el.className = 'mg-box mt-signs';
    el.id = 'mtSigns';
    el.style.display = 'none';
    read('/api/iran-strike-window').then(function (d) {
      if (!d || !d.severity || d.awaiting_scan || d.severity === 'unknown') return;
      el.style.display = '';
      var on = (d.active_signals || []), keys = Object.keys(SIGNS);
      on.forEach(function (k) { if (keys.indexOf(k) < 0) keys.push(k); });
      function nm(k) { return SIGNS[k] || k.replace(/_/g, ' '); }
      var sev = d.severity, begun = d.begun && d.begun.text ? d.begun : null, word = begun ? begun.headline : sev.charAt(0).toUpperCase() + sev.slice(1);
      var head = '<div class="mg-h mt-h"><span>Iran Strike Window</span>' + LOOK.tag(sev, word) + '</div>';
      if (sev === 'normal') {
        el.innerHTML = head + '<div class="mg-sub">' + (on.length ? num(on.length) + ' of ' + keys.length + ' signs lit (' + esc(list(on.map(nm))) + '). Together they do not make a pattern.' :
          'None of the ' + keys.length + ' signs is lit.') + '</div>';
        return;
      }
      var timing = (d.active_multipliers || []).map(function (k) { return TIMING[k]; }).filter(Boolean);
      var off = keys.filter(function (k) { return on.indexOf(k) < 0; });
      el.innerHTML = head + (begun ?           // two outlets report large strikes: say that first, and the signs after it
        '<div class="mt-top">' + esc(begun.text) + '</div>' +
        '<div class="mg-sub">' + num(on.length) + ' of ' + keys.length + ' signs are lit. They came before the strikes or with them, and they do not say what comes next.</div>' :
        '<div class="mt-top">' + num(on.length) + ' of ' + keys.length + ' signs are lit.</div>' +
        '<div class="mg-sub">These signs measure conditions. They do not predict a strike.</div>') +
        '<ul class="mt-sig">' + on.map(function (k) {
          var sig = (d.signals || {})[k], g = grade(sig);
          return '<li class="on"><b>' + esc(nm(k)) + '</b>' + (g ? '<span class="mt-g">' + esc(g) + '</span>' : '') + newest(sig) + '</li>'; }).join('') + '</ul>' +
        ((d.hostilities_active || {}).active ? '<div class="mt-off"><b>Already under way:</b> fighting at sea near Hormuz. This window is about strikes on Iran itself.</div>' : '') +
        (off.length ? '<div class="mt-off"><b>Not lit:</b> ' + esc(off.map(nm).join(' · ')) + '</div>' : '') +
        (timing.length ? '<div class="mt-off"><b>Timing that raises the score:</b> ' + esc(list(timing)) + '.</div>' : '') +
        '<details class="mt-more"><summary>How this is scored</summary>' + (d.composite_score != null ? 'Score now: ' + esc(d.composite_score) + '. ' : '') +
        'Each lit sign adds points, and the timing can raise the total. ' + ((d.diplomatic_suppression || {}).active ? 'Talks are under way, and that lowers the total. ' : '') +
        'The window rises only when a news outlet reports at least one sign. <a href="rhetoric-iran.html">Iran page →</a></details>';
    });
    return el;
  }

  function css() {
    if (document.getElementById('mtCss')) return;
    var st = document.createElement('style');
    st.id = 'mtCss';
    st.textContent =
      '.mt-top{font-size:0.95rem;line-height:1.4;font-weight:700;color:var(--text-primary);margin:2px 0 4px}' +
      '.mt-h{display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap}' +
      '.mt-map{border-radius:8px;overflow:hidden;margin:4px 0 8px}' +
      '.mt-sea{fill:#0a1626}.mt-land{fill:#24364d;stroke:#3a516d;stroke-width:0.5}' +
      '[data-theme="light"] .mt-sea{fill:#e3edf6}[data-theme="light"] .mt-land{fill:#c5d1dd;stroke:#fff}' +
      '.mt-pin{stroke:var(--tp-card);stroke-width:1.5}' +
      '.mt-lbl{font-size:12px;font-weight:700;fill:var(--text-primary);paint-order:stroke;stroke:var(--tp-card);stroke-width:3px;stroke-linejoin:round}' +
      '.mt-cv circle{fill:var(--text-primary);stroke:var(--tp-card);stroke-width:2}.mt-cv text{fill:var(--tp-card);font-size:12px;font-weight:800}' +
      '.mt-am circle{fill:var(--tp-card);stroke:var(--text-primary);stroke-width:2}.mt-am text{fill:var(--text-primary);font-size:12px;font-weight:800}' +
      '.mt-list{margin:0 0 6px;padding-left:22px;font-size:0.84rem;line-height:1.5;color:var(--text-primary)}.mt-list li::marker{font-weight:800}' +
      '.mt-more{font-size:0.78rem;line-height:1.5;color:var(--text-secondary);margin-top:6px}.mt-more summary{cursor:pointer;color:var(--tp-link);font-weight:700}' +
      '.mt-ships a,.mt-signs a{color:var(--tp-link)}.mt-ships .mg-foot{opacity:1;color:var(--text-muted)}' +
      '.mt-sig{list-style:none;margin:6px 0;padding:0}.mt-sig li{position:relative;padding:5px 0 5px 20px;border-top:1px solid var(--tp-empty);font-size:0.86rem;line-height:1.4;color:var(--text-primary)}' +
      '.mt-sig li::before{content:"";position:absolute;left:3px;top:10px;width:10px;height:10px;border-radius:50%;background:var(--tp-q3)}' +
      '.mt-g{display:block;font-size:0.76rem;font-weight:700;color:var(--text-secondary)}' +
      '.mt-why{font-size:0.76rem;color:var(--text-secondary)}' +
      '.mt-off{font-size:0.76rem;line-height:1.5;color:var(--text-muted);margin-top:4px}';
    document.head.appendChild(st);
  }

  window.AsifahMilitaryTop = { shipBox: function (data) { css(); return shipBox(data); }, signBox: function () { css(); return signBox(); } };
})();
