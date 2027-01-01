/* Asifah Analytics | Constellation — GPI, regional rhetoric hubs and country pages
   Country pages (country-wheel.js) pass {country} and get that country at the centre
   with every hub that has it on its wheel, quiet links included. Same convergence_panel contract. */
(function () {
  'use strict';

  var LEVEL = {
    0: ['Monitoring', '#6b7280'], 1: ['Rhetoric', '#3b82f6'], 2: ['Warning', '#f59e0b'],
    3: ['Confrontation', '#f97316'], 4: ['Coercion', '#ef4444'], 5: ['Active Conflict', '#991b1b'],
    6: ['Red Line Breached', '#3b0764']
  };
  var DIP = '#0ea5e9';   // the GPI's Diplomatic card colour
  var HUB_NAME = { us: 'USA', uk: 'UK', uae: 'UAE', dprk: 'DPRK', turkey: 'Türkiye', car: 'CAR', drc: 'DR Congo',
                   isis: 'Islamic State', aq: 'al-Qaeda', hizballah: 'Hizballah', haiti_gangs: "Haiti's gangs", colombia_groups: "Colombia's armed groups",
                   cote_d_ivoire: "C\u00f4te d'Ivoire", ivory_coast: "C\u00f4te d'Ivoire" };
  // pages that exist today; anything else gets no link rather than a dead one
  var RHETORIC = ' afghanistan argentina armenia australia azerbaijan baltics belarus bolivia brazil bulgaria burkina_faso canada car chile china colombia cote_d_ivoire cuba cyprus dprk drc egypt el_salvador ethiopia finland ghana greece greenland haiti honduras hungary india iran iraq israel japan kazakhstan kuwait lebanon libya mali mexico moldova mozambique nicaragua niger nigeria oman pakistan panama paraguay peru philippines poland qatar romania russia rwanda saudi_arabia somalia south_africa south_korea sudan syria taiwan turkey uae uk ukraine us venezuela vietnam yemen ';
  var STABILITY = ' albania algeria bahrain belgium bolivia brazil chad colombia cote_d_ivoire el_salvador equatorial_guinea ethiopia ghana guinea haiti honduras jordan kenya kuwait madagascar morocco mozambique nicaragua nigeria panama rwanda south_africa south_sudan tanzania tunisia turkmenistan uganda ';
  var STAB_ALIAS = { south_korea: 'south-korea', ivory_coast: 'cote_d_ivoire' };
  // Dec 23 2026: the three Baltic states share one rhetoric page.
  var RHET_ALIAS = { lithuania: 'baltics', latvia: 'baltics', estonia: 'baltics' };

  const S = { showQuiet:false, newly:{}, selected:null, page:0, width:0, height:0, region:null, country:null, own:false };

  function esc(s) { return String(s == null ? '' : s).replace(/[&<>'"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;' }[c]; }); }
  function nice(key) {
    if (HUB_NAME[key]) return HUB_NAME[key];
    return String(key || '').replace(/_/g, ' ').replace(/\b\w/g, function (m) { return m.toUpperCase(); });
  }
  // v1.4.0: registry keys in plain words (mirrors spoke_wheel_reader _PLAIN_CLASS)
  var PLAIN = {
    resource_client: 'resource and lending ties', bri_corridor: 'Belt and Road corridor', adversary: 'adversary',
    client: 'client state', friction: 'friction', proxy: 'proxy', proxy_backing: 'backs a local force',
    security_partner: 'security partner', security_assistance: 'security assistance', guarantor_ally: 'treaty ally',
    hemispheric_partner: 'partner in the Americas', hemispheric_adversary: 'adversary in the Americas',
    hemispheric_foothold: 'foothold in the Americas', strategic_foothold: 'strategic foothold',
    recognition_watch: 'weighing China or Taiwan', recognition_wildcard: 'recognition question',
    reported_interest: 'reported interest', inbound_target: 'target of pressure',
    expeditionary_client: 'forces on the ground', arms_client: 'arms buyer', friction_detente: 'rival, now in talks',
    mediation: 'mediator', broker: 'broker', corridor_anchor: 'corridor partner', sanctions_target: 'under sanctions',
    affiliate: 'affiliate', ruptured: 'ties broken', investment_partner: 'investment partner',
    information_contest: 'information contest', security_courtship: 'security courtship', re_engaging: 're-engaging',
    minerals_partner: 'minerals partner', energy_partner: 'energy partner', normalisation_track: 'normalisation track',
    axis_reversal_watch: 'turning away', opposition_channel: 'political channel', fragile_state: 'fragile state',
    aligned_multiplier: 'aligned', junction: 'junction', pacific_client: 'Pacific client',
    resource_interest: 'resource interest', cold_peace: 'cold peace', war_economy_client: 'war-economy client',
    aligned_partner: 'aligned partner', expansion_vector: 'expansion', peer: 'another hub', sub_hub: 'sub-network',
    expeditionary_supplier: 'sends troops and weapons', proliferation_peer: 'missile ties',
    lifeline: 'economic lifeline', recognised_government: 'recognizes the Taliban government',
    combat_partner: 'troops in the same fight', border_pressure: 'border and deportations', home_base: 'home base', sanctuary: 'safe haven',
    trade_dispute: 'trade dispute', pressed_partner: 'partner under pressure', brics_partner: 'BRICS partner', legal_adversary: 'opponent in court',
    rival: 'rival', patron: 'patron',
    contested_partner: 'partner under strain', mediated_talks: 'US-brokered talks', close_ally: 'close ally',
    base_host: 'hosts US forces', transition_sponsor: 'backs the transition', joint_operations: 'joint operations',
    sanctions_bargain: 'sanctions for releases', unrecognised_government: 'government not recognized'
  };
  function cls(c) {
    if (!c || c === 'unclassified') return 'tie';
    return PLAIN[c] || String(c).replace(/_/g, ' ').replace(/\bbri\b/i, 'BRI');
  }
  // Dec 24 2026: what kind of tie is lit, when the tracker says (us_spokes.py).
  // A US arms sale and a US air strike are both 'lit'; they are not the same news.
  var LEAN = { support: 'Support', talks: 'Talks', pullback: 'Pulling back', migration: 'Migration',
               mixed: 'Support and pressure', pressure: 'Pressure' };
  function ago(h) {
    if (h == null) return '';
    if (h < 1) return ' \u00b7 read under an hour ago';
    return ' \u00b7 read ' + Math.round(h) + 'h ago';
  }
  function pageFor(key) {
    if (RHET_ALIAS[key]) return 'rhetoric-' + RHET_ALIAS[key] + '.html';
    if (RHETORIC.indexOf(' ' + key + ' ') >= 0) return 'rhetoric-' + key + '.html';
    if (STABILITY.indexOf(' ' + key + ' ') >= 0) return key + '-stability.html';
    if (STAB_ALIAS[key]) return STAB_ALIAS[key] + '-stability.html';
    return '';
  }


  // L5 only for a NEW front (Rachel, Nov 6): while the GPI's novelty gate
  // holds a sustained war at L4, an L5 spoke with no new front shows as L4.
  function shownLevel(lvl, country, data) {
    data = data || S.data;
    var g = (data && data.level_gate) || {};
    if (lvl === 5 && g.applied && !(data && data.l6 && data.l6.active)) {
      var fresh = (g.fresh || []).some(function (e) { return e.theatre === country; });
      if (!fresh) return 4;
    }
    return lvl;
  }

  // Dec 24 2026: countries a regional page tracks although the map files them
  // next door (Egypt and Libya under Africa, Kazakhstan under Asia). Without
  // this their lines showed in the page's list and were missing on its graph.
  var ALSO = { middle_east: ['egypt', 'libya'], europe: ['kazakhstan'] };
  function inRegion(sp, region) {
    return sp.region === region || (ALSO[region] || []).indexOf(sp.country) >= 0;
  }

  // Dec 24 2026: the list under a regional page's graph, read from the same GPI
  // as the graph, so one line cannot be lit in one and quiet in the other.
  // `panel` is that region's own read: it says which hubs live there and which
  // countries it tracks. Returns null when the GPI cannot stand in for it.
  function regionPanel(gpi, region, panel) {
    var all = (gpi && gpi.convergence_panel && gpi.convergence_panel.resident_wheels) || [];
    if (!panel || !all.length) return null;
    var home = (panel.resident_wheels || []).map(function (w) { return w.hub; });
    var have = {}; all.forEach(function (w) { if (w.readable !== false) have[w.hub] = w; });
    if (home.some(function (h) { return !have[h]; })) return null;
    var local = {};
    (panel.emanating || []).concat(panel.emanating_silent || []).forEach(function (e) { local[e.country] = 1; });
    function shown(sp) {
      var c = {}, k; for (k in sp) c[k] = sp[k];
      if (sp.state === 'lit') c.level = shownLevel(+sp.level || 0, sp.country, gpi);
      return c;
    }
    var out = {}, k; for (k in panel) out[k] = panel[k];
    out.resident_wheels = home.map(function (h) {
      var w = {}, k; for (k in have[h]) w[k] = have[h][k];
      w.spokes = (w.spokes || []).map(shown); return w;
    });
    out.any_converged = out.resident_wheels.some(function (w) { return w.converged; });
    var lines = [];
    all.forEach(function (w) {
      if (w.readable === false || home.indexOf(w.hub) >= 0) return;
      (w.spokes || []).forEach(function (sp) {
        if (!sp.country || sp.country === w.hub || sp.link_only) return;
        if (!local[sp.country] && !inRegion(sp, region)) return;
        var e = shown(sp); e.hub = w.hub; e.hub_display = nice(w.hub); e.hub_icon = w.icon || '';
        lines.push(e);
      });
    });
    lines.sort(function (a, b) { return (b.level || 0) - (a.level || 0) || (a.hub < b.hub ? -1 : a.hub > b.hub ? 1 : a.country < b.country ? -1 : 1); });
    out.emanating = lines.filter(function (e) { return e.state !== 'not_reporting'; });
    out.emanating_silent = lines.filter(function (e) { return e.state === 'not_reporting'; });
    return out;
  }
  // Dec 24 2026: what counts as a lit line, for the hub numbers on the graph and
  // for the strip on the regional landing pages. Links between two hubs and
  // diplomatic channels are drawn but not counted.
  function counted(state, dip, cls) {
    return state === 'lit' && !dip && cls !== 'peer' && cls !== 'sub_hub';
  }
  // How many lines are lit in one region, by hub, without drawing the graph.
  // Same number as the graph's "N lit links to countries". Null = no read, which
  // is not the same as nothing lit.
  function litLines(gpi, region) {
    var all = (gpi && gpi.success !== false && gpi.convergence_panel && gpi.convergence_panel.resident_wheels) || [];
    var known = 0, lit = 0, talks = 0, hubs = [];
    all.forEach(function (w) {
      var n = 0;
      (w.spokes || []).forEach(function (sp) {
        if (!sp.country || sp.country === w.hub || !inRegion(sp, region)) return;
        known += 1;
        var dip = sp.state === 'lit' && sp.track === 'diplomatic';
        if (dip) talks += 1;
        if (counted(sp.state, dip, sp.node_class)) n += 1;
      });
      if (n) { lit += n; hubs.push({ hub: w.hub, name: nice(w.hub), lit: n }); }
    });
    if (!known) return null;
    hubs.sort(function (a, b) { return b.lit - a.lit || a.name.localeCompare(b.name); });
    return { lit: lit, talks: talks, hubs: hubs, read_at: gpi.wheels_read_at || gpi.generated_at || '' };
  }
  function leanWord(sp) {
    if (!sp || sp.state !== 'lit') return '';
    if (sp.track === 'diplomatic') return LEAN.talks;
    return LEAN[sp.lean] || '';
  }

  // ── data -> graph ────────────────────────────────────────────────────────
  function build(payload) {
    var cp = payload && payload.convergence_panel;
    var wheels = (cp && cp.resident_wheels) || [];
    if (S.region) wheels = wheels.filter(function (w) {
      return (w.spokes || []).some(function (sp) { return inRegion(sp, S.region); });
    });
    if (S.country) wheels = wheels.filter(function (w) {
      if (w.hub === S.country) return S.own;      // Dec 24 2026: a hub's own page can show its own wheel too
      return (w.spokes || []).some(function (sp) { return sp.country === S.country; });
    });
    var nodes = [], edges = [], map = {};
    function node(id, kind) {
      if (map[id]) { if (kind === 'hub') map[id].kind = 'hub'; return map[id]; }
      var n = { id: id, kind: kind, name: nice(id), edges: [], x: 0, y: 0, vx: 0, vy: 0 };
      map[id] = n; nodes.push(n); return n;
    }
    wheels.forEach(function (w) {
      var h = node(w.hub, 'hub');
      h.kind = 'hub'; h.wheel = w; h.converged = !!w.converged; h.icon = w.icon || '';
      h.nonState = w.kind === 'non_state'; h.parent = w.parent || null;
    });
    wheels.forEach(function (w) {
      (w.spokes || []).forEach(function (sp) {
        if (!sp.country || sp.country === w.hub) return;
        if (S.region && !inRegion(sp, S.region)) return;
        if (S.country && sp.country !== S.country && w.hub !== S.country) return;
        var n = node(sp.country, map[sp.country] && map[sp.country].kind === 'hub' ? 'hub' : 'spoke');
        if (sp.display && n.kind !== 'hub') n.name = sp.display;
        var raw = +sp.level || 0;
        var e = {
          id: w.hub + '>' + sp.country, source: w.hub, target: sp.country, state: sp.state,
          raw: raw, level: sp.state === 'lit' ? shownLevel(raw, sp.country) : 0,
          cls: sp.node_class, signal: sp.top_signal || '', age: sp.age_hours, region: sp.region,
          reason: sp.reason || '', peer: n.kind === 'hub',
          lean: LEAN[sp.lean] ? sp.lean : '', plain: sp.plain || '',
          url: /^https?:\/\//.test(sp.signal_url || '') ? sp.signal_url : '',
          note: sp.relationship_note || '', traj: (sp.trajectory && sp.trajectory.direction) || '',
          dip: sp.state === 'lit' && sp.track === 'diplomatic'
        };
        edges.push(e);
      });
    });
    // node colour = highest lit level touching it; contested = 2+ hubs lit on it
    nodes.forEach(function (n) { n.level = -1; n.litHubs = 0; n.r = n.kind === 'hub' ? 24 : 13; });
    // v1.3.0: a sub-hub lit beside its own parent on one country is ONE pressure
    var litFrom = {};
    edges.forEach(function (e) { if (e.state === 'lit' && !e.dip) (litFrom[e.target] = litFrom[e.target] || {})[e.source] = 1; });
    edges.forEach(function (e) {
      map[e.source].edges.push(e); map[e.target].edges.push(e);
      if (e.dip) { map[e.target].channel = true; return; }
      if (e.state === 'lit') {
        var t = map[e.target], par = map[e.source] && map[e.source].parent;
        t.level = Math.max(t.level, e.level);
        if (!(par && litFrom[e.target] && litFrom[e.target][par])) t.litHubs += 1;
      }
    });
    nodes.forEach(function (n) {
      n.litN = n.edges.filter(function (e) { return e.source === n.id && counted(e.state, e.dip, e.cls); }).length;
      n.chanN = n.edges.filter(function (e) { return e.source === n.id && e.dip; }).length;
      n.darkN = n.edges.filter(function (e) { return e.source === n.id && e.state === 'dark'; }).length;
      n.unrepN = n.edges.filter(function (e) { return e.source === n.id && e.state === 'not_reporting'; }).length;
      if (n.kind === 'hub') n.r = 22 + Math.min(10, n.litN);
      else n.r = 11 + Math.max(0, n.level) * 1.3;
      n.contested = n.kind !== 'hub' && n.litHubs >= 2;
    });
    S.nodes = nodes; S.edges = edges; S.nodeMap = map;
    S.hubs = nodes.filter(function (n) { return n.kind === 'hub'; });
    markNew();
    seed();
  }

  // "newly lit since your last visit" -- this browser only, honest about it
  function markNew() {
    var KEY = 'asf-swg-seen-v1' + (S.region ? '-' + S.region : '') + (S.country ? '-c-' + S.country : ''), prev = null, now = Date.now();
    try { prev = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) { prev = null; }
    var lit = S.edges.filter(function (e) { return e.state === 'lit'; }).map(function (e) { return e.id; });
    S.newly = {};
    if (prev && prev.lit && now - (prev.t || 0) > 30 * 60 * 1000) {
      var had = {}; prev.lit.forEach(function (id) { had[id] = 1; });
      lit.forEach(function (id) { if (!had[id]) S.newly[id] = 1; });
      S.newlySince = prev.t;
    }
    if (!prev || now - (prev.t || 0) > 30 * 60 * 1000) {
      try { localStorage.setItem(KEY, JSON.stringify({ t: now, lit: lit })); } catch (e) { /* private mode */ }
    }
  }

  function seed() {
    var hubs = S.hubs, R = 230;
    hubs.forEach(function (h, i) {
      var a = (i / Math.max(1, hubs.length)) * Math.PI * 2 - Math.PI / 2;
      h.x = Math.cos(a) * R; h.y = Math.sin(a) * R;
    });
    S.nodes.forEach(function (n, i) {
      if (n.kind === 'hub') return;
      var hs = n.edges.map(function (e) { return S.nodeMap[e.source]; });
      var cx = 0, cy = 0;
      hs.forEach(function (h) { cx += h.x; cy += h.y; });
      cx /= Math.max(1, hs.length); cy /= Math.max(1, hs.length);
      var a = i * 2.39996;                       // golden-angle scatter around its hubs
      n.x = cx * (hs.length > 1 ? 0.7 : 1.25) + Math.cos(a) * 60;
      n.y = cy * (hs.length > 1 ? 0.7 : 1.25) + Math.sin(a) * 60;
    });
    S.alpha = 1;
  }

  function visibleEdges() {
    return S.edges.filter(function (e) {
      return e.state === 'lit' || S.showQuiet;
    });
  }
  function visibleNodeIds() {
    var ids = {};

    visibleEdges().forEach(function (e) { ids[e.source] = 1; ids[e.target] = 1; });
    return ids;
  }
  function simulate() {
    var vis = visibleNodeIds(), ns = S.nodes.filter(function (n) { return vis[n.id]; });
    var es = visibleEdges(), a = S.alpha;
    for (var i = 0; i < ns.length; i++) {
      for (var j = i + 1; j < ns.length; j++) {
        var p = ns[i], q = ns[j];
        var dx = q.x - p.x, dy = q.y - p.y, d2 = Math.max(120, dx * dx + dy * dy), d = Math.sqrt(d2);
        var rep = (p.kind === 'hub' && q.kind === 'hub') ? 26000 : 4200;
        var f = rep * a / d2; dx /= d; dy /= d;
        if (p.fx == null) { p.vx -= dx * f; p.vy -= dy * f; }
        if (q.fx == null) { q.vx += dx * f; q.vy += dy * f; }
      }
    }
    es.forEach(function (e) {
      var p = S.nodeMap[e.source], q = S.nodeMap[e.target];
      var dx = q.x - p.x, dy = q.y - p.y, d = Math.max(1, Math.hypot(dx, dy));
      var want = e.peer ? 260 : (e.state === 'lit' ? 110 : 150);
      var f = (d - want) * (e.state === 'lit' ? 0.004 : 0.0022) * a;
      var fx = dx / d * f, fy = dy / d * f;
      var wp = p.kind === 'hub' ? 0.25 : 1, wq = q.kind === 'hub' ? 0.25 : 1;
      if (p.fx == null) { p.vx += fx * wp; p.vy += fy * wp; }
      if (q.fx == null) { q.vx -= fx * wq; q.vy -= fy * wq; }
    });
    ns.forEach(function (n) {
      if (n.fx != null) { n.x = n.fx; n.y = n.fy; n.vx = n.vy = 0; return; }
      n.vx += -n.x * 0.0009 * a; n.vy += -n.y * 0.0009 * a;
      n.vx *= 0.86; n.vy *= 0.86; n.x += n.vx; n.y += n.vy;
    });
    S.alpha *= 0.985;

  }


  const css = `
  .cw{--night:#071020;--plate:#0e1c30;--fg:#eef5ff;--soft:#b4c8df;--dim:#698bab;--border:#273f59;--a:#67e5ff;--gold:#f0ca8b;--violet:#c6baff;--halo:#0b354c;--tag:#142b43;--chip:#193649;
    container-type:inline-size;box-sizing:border-box;min-width:0;color:var(--fg);background:var(--plate);border:1px solid var(--border);border-radius:14px;font:14px/1.5 "Segoe UI",Arial,sans-serif;margin:12px 0 22px;isolation:isolate}
  [data-theme=light] .cw{--night:#ecf2f6;--plate:#fff;--fg:#102235;--soft:#415970;--dim:#658399;--border:#bdced9;--a:#006479;--gold:#84500c;--violet:#564597;--halo:#d2e8f2;--tag:#f0f5f8;--chip:#d8eef0}
  .cw *{box-sizing:border-box}
  .cw button,.cw select,.cw a{font:600 12px/1.35 "Segoe UI",Arial,sans-serif;cursor:pointer;border-radius:7px;color:var(--fg);background:var(--tag);border:1px solid var(--border);min-height:36px;padding:7px 10px;max-width:100%;letter-spacing:0;text-transform:none;text-decoration:none}
  .cw button:hover,.cw a:hover,.cw button[aria-pressed=true]{background:var(--chip);border-color:var(--a);color:var(--a)}
  .cw :focus-visible{outline:2px solid var(--a);outline-offset:2px}
  .cw .cw-head,.cw .cw-bar,.cw .cw-actions,.cw .cw-hubs,.cw .cw-key,.cw .cw-title{display:flex;align-items:center;gap:6px;flex-wrap:wrap}
  .cw .cw-head,.cw .cw-title{justify-content:space-between}
  .cw .cw-head{padding:16px 16px 10px;gap:12px}
  .cw .cw-name{font:normal 24px/1.3 Georgia,serif;color:var(--fg)}
  .cw .cw-k{font:700 11px/1.5 Consolas,monospace;color:var(--a);letter-spacing:1.3px;text-transform:uppercase}
  .cw .cw-meta,.cw .cw-bottom{font-size:12px;color:var(--soft)}
  .cw .cw-side p.cw-top{color:var(--fg);font-size:14px;margin:6px 0 4px}
  .cw .cw-side p.cw-why{margin:4px 0}
  .cw .cw-side p.cw-detail{font-size:12px;margin:4px 0 0}
  /* Dec 27 2026: a link inside a sentence is text, not a button. The button padding covered the line above it. */
  .cw .cw-side p a{display:inline;font:inherit;font-weight:600;min-height:0;padding:0;border:0;border-radius:2px;background:none;color:var(--a);text-decoration:underline;text-underline-offset:2px}
  .cw .cw-side .cw-title a{display:inline-flex;align-items:center}
  .cw .cw-hubs{padding:0 16px 14px}
  .cw .cw-hubs button{font-size:12px;border-radius:20px;min-height:32px;padding:5px 10px}
  .cw .cw-hubs b{margin-left:4px;color:var(--a)}
  .cw .cw-layout{border-top:1px solid var(--border);display:grid;grid-template-columns:minmax(0,1fr) 302px}
  .cw .cw-field{min-width:0;display:flex;flex-direction:column}
  .cw .cw-bar{padding:10px;gap:6px}
  .cw .cw-bar select{flex:1;min-width:128px;width:145px}
  .cw .cw-bar button{min-width:36px}
  .cw .cw-scene{flex:auto;position:relative;min-height:490px;overflow:hidden;background:radial-gradient(ellipse at 48% 47%,var(--halo),var(--night) 78%)}
  .cw .cw-scene>svg{position:absolute;inset:0;width:100%;height:100%;max-height:none;margin:0;touch-action:none;cursor:grab}
  .cw .cw-node{cursor:pointer}
  .cw .cw-node:hover .cw-outline,.cw .cw-node:focus .cw-outline{stroke:var(--fg);stroke-width:3}
  .cw .cw-label{paint-order:stroke;stroke:var(--night);stroke-width:3.6;stroke-linejoin:round;font:600 12px "Segoe UI",Arial,sans-serif;pointer-events:none}
  .cw .cw-edges{pointer-events:none}
  .cw .cw-tip{position:absolute;pointer-events:none;padding:8px 10px;background:#071728;color:#f0faff;border:1px solid #3e839e;border-radius:7px;max-width:min(226px,95%);font-size:12px}
  .cw .cw-key{color:var(--soft);font-size:11px;gap:5px 12px;padding:10px 14px}
  .cw .cw-key span{display:inline-flex;align-items:center;gap:5px}
  .cw .cw-key i{width:10px;height:10px;border-radius:50%;display:inline-block}
  .cw .cw-side{border-inline-start:1px solid var(--border);max-height:640px;overflow:auto;padding:16px;scrollbar-width:thin;scrollbar-color:var(--dim) transparent;overflow-wrap:anywhere}
  .cw .cw-side p{font:13px/1.5 "Segoe UI",Arial,sans-serif;color:var(--soft);margin:7px 0}
  .cw .cw-side .cw-title{font:normal 25px/1.25 Georgia,serif;margin:5px 0}
  .cw .cw-row{padding-top:10px;margin-top:12px;border-top:1px solid var(--border)}
  .cw .cw-row button{display:flex;align-items:center;width:100%;font-size:14px;gap:8px;text-align:start;border:none;background:none;padding:0}
  .cw .cw-row b{margin-inline-start:auto;white-space:nowrap;background:var(--tag);font:700 12px Consolas,monospace;padding:4px 6px;border-radius:4px;border-left:3px solid var(--tone);color:var(--fg)}
  .cw .cw-row summary{color:var(--a);font-size:12px;padding:6px 0;cursor:pointer}
  .cw .cw-row details{font-size:13px;color:var(--soft)}
  .cw .cw-row svg{flex:none}
  .cw .cw-bottom{padding:12px 16px;border-top:1px solid var(--border)}
  .cw .cw-paging{display:flex;align-items:center;justify-content:center;gap:10px;padding:6px;font-size:12px}
  .cw .cw-paging:empty{display:none}
  .cw:fullscreen,.cw.cw-max{background:var(--plate);margin:0;width:100%;height:100%;overflow:auto;padding:10px}
  .cw.cw-max{position:fixed;inset:0;z-index:2147483600;overscroll-behavior:contain}
  .cw:is(:fullscreen,.cw-max) .cw-scene{min-height:65vh}
  .cw:is(:fullscreen,.cw-max) .cw-side{max-height:78vh}
  @container(max-width:880px){
    .cw .cw-layout{grid-template-columns:minmax(0,1fr)}
    .cw .cw-side{border:0;border-top:1px solid var(--border);max-height:none}
    .cw .cw-scene{min-height:455px}
  }
  @container(max-width:540px){
    .cw .cw-head{padding:12px 10px;gap:6px}.cw .cw-name{font-size:21px}
    .cw .cw-hubs{flex-wrap:nowrap;overflow-x:auto;padding:0 10px 10px;scrollbar-width:thin}
    .cw .cw-hubs button{white-space:nowrap;flex:none}
    .cw .cw-bar{padding:8px;gap:4px}.cw .cw-bar select{min-width:108px}
    .cw button,.cw select,.cw .cw-hubs button,.cw .cw-row button,.cw .cw-title a{min-height:42px}
    .cw .cw-bar button{min-width:40px;padding:6px}
    .cw .cw-scene{min-height:332px}
    .cw .cw-side{padding:12px}.cw .cw-key{gap:4px 9px;padding:8px}
    .cw .cw-row summary{padding:10px 0}
  }`;

// Dec 24 2026 (South Korea's own circle had a dot, no flag): only the hubs had a drawn
// flag. Every other country now takes one from resources/flags (flag-icons, MIT), named
// by its two-letter code. Add a new country here; Australia and the Pacific are in already.
var FLAG_DIR=(function(){var s=document.currentScript&&document.currentScript.src;return (s?s.replace(/[^\/]*$/,''):'resources/')+'flags/'})();
var FLAG_CODE={};
('afghanistan:af albania:al algeria:dz argentina:ar armenia:am australia:au azerbaijan:az bahrain:bh bangladesh:bd belarus:by belgium:be benin:bj bolivia:bo bosnia:ba brazil:br bulgaria:bg burkina_faso:bf cambodia:kh canada:ca car:cf chad:td chile:cl china:cn colombia:co cote_d_ivoire:ci cuba:cu cyprus:cy denmark:dk djibouti:dj dominican_republic:do dprk:kp drc:cd ecuador:ec egypt:eg el_salvador:sv equatorial_guinea:gq estonia:ee ethiopia:et fiji:fj finland:fi france:fr gaza:ps georgia:ge germany:de ghana:gh greece:gr greenland:gl guatemala:gt guinea:gn guyana:gy haiti:ht honduras:hn hungary:hu india:in indonesia:id iran:ir iraq:iq israel:il ivory_coast:ci japan:jp jordan:jo kazakhstan:kz kenya:ke kiribati:ki kosovo:xk kuwait:kw kyrgyzstan:kg laos:la latvia:lv lebanon:lb libya:ly lithuania:lt madagascar:mg malaysia:my mali:ml mauritania:mr mexico:mx moldova:md morocco:ma mozambique:mz myanmar:mm nauru:nr nepal:np new_zealand:nz nicaragua:ni niger:ne nigeria:ng norway:no oman:om pakistan:pk panama:pa papua_new_guinea:pg paraguay:py peru:pe philippines:ph poland:pl qatar:qa romania:ro russia:ru rwanda:rw saudi_arabia:sa serbia:rs solomon_islands:sb somalia:so south_africa:za south_korea:kr south_sudan:ss sri_lanka:lk sudan:sd suriname:sr sweden:se syria:sy taiwan:tw tajikistan:tj tanzania:tz thailand:th togo:tg tunisia:tn turkey:tr turkmenistan:tm uae:ae uganda:ug uk:gb ukraine:ua uruguay:uy us:us uzbekistan:uz venezuela:ve vietnam:vn yemen:ye zimbabwe:zw').split(' ').forEach(function(p){p=p.split(':');FLAG_CODE[p[0]]=p[1]});

function flag(k,r=17){
const shapes={
china:'<rect width="40" height="40" fill="#e44639"/><path fill="#ffda54" d="M13 6l2 6h6l-5 4 2 6-5-4-5 4 2-6-5-4h6z"/><g fill="#ffda54"><circle cx="23" cy="6" r="1.6"/><circle cx="28" cy="11" r="1.6"/><circle cx="29" cy="17" r="1.6"/><circle cx="24" cy="23" r="1.6"/></g>',
rwanda:'<rect width="40" height="40" fill="#39b4e4"/><path fill="#f4ca35" d="M0 20h40v10H0z"/><path fill="#258252" d="M0 30h40v10H0z"/><circle cx="28" cy="11" r="4" fill="#ffe257"/>',
us:'<rect width="40" height="40" fill="#fff"/>'+Array.from({length:7},(_,i)=>'<rect y="'+(i*6)+'" width="40" height="3" fill="#c4364b"/>').join('')+'<rect width="21" height="21" fill="#31558e"/>'+Array.from({length:12},(_,i)=>'<circle cx="'+(4+i%4*4.5)+'" cy="'+(6+Math.floor(i/4)*5)+'" r="1" fill="#fff"/>').join(''),
iran:'<rect width="40" height="40" fill="#fff"/><rect width="40" height="13" fill="#279660"/><rect width="40" height="13" y="27" fill="#d54147"/><text x="20" y="24" text-anchor="middle" font-size="12" fill="#d54147">☫</text>',
russia:'<rect width="40" height="40" fill="#fff"/><rect width="40" height="14" y="13" fill="#3157ac"/><rect width="40" height="13" y="27" fill="#db4552"/>',
israel:'<rect width="40" height="40" fill="white"/><path stroke="#2457ad" stroke-width="4" d="M0 6h40M0 34h40"/><path fill="none" stroke="#2457ad" stroke-width="1.6" d="M20 11L28 25H12ZM20 29L12 15H28Z"/>',
turkey:'<rect width="40" height="40" fill="#da263b"/><circle cx="17" cy="20" r="10" fill="white"/><circle cx="20" cy="20" r="8" fill="#da263b"/><path d="M28 15l1 4h4l-3 2 1 4-3-2-4 2 2-4-3-2h4z" fill="white"/>',
uae:'<rect width="40" height="40" fill="#fff"/><rect width="40" height="13" fill="#238455"/><rect width="40" y="27" height="13"/><rect width="13" height="40" fill="#ea3840"/>',
uganda:'<rect width="40" height="40"/><path stroke="#ffca24" stroke-width="7" d="M0 10h40M0 30h40"/><path stroke="#db3736" stroke-width="6.8" d="M0 17h40M0 37h40"/><circle cx="20" cy="20" r="7" fill="#fff"/><path d="M18 16l5 4-4 4" stroke="#333" stroke-width="2" fill="none"/>',
isis:'<rect width="40" height="40" fill="#382d57"/><path d="M20 7L31 14V26L20 33L9 26V14ZM9 14L31 26M9 26L31 14M20 7V33" stroke="#cdbdff" stroke-width="1.7" fill="none"/>'
};return '<svg aria-hidden="true"  x="'+(-r)+'" y="'+(-r)+'" width="'+2*r+'" height="'+2*r+'" viewBox="0 0 40 40" style="clip-path:'+(k==='isis'?'polygon(25% 5%,75% 5%,100% 50%,75% 95%,25% 95%,0 50%)':'circle(50%)')+'">'+(shapes[k]||(FLAG_CODE[k]?'<image href="'+FLAG_DIR+FLAG_CODE[k]+'.svg" width="40" height="40" preserveAspectRatio="xMidYMid slice"/>':'')||'<rect width="40" height="40" fill="#192f4b"/><text x="20" y="25" text-anchor="middle" fill="white" font-size="14">'+esc(k.slice(0,2).toUpperCase())+'</text>')+'</svg>'}

  const $=s=>S.root.querySelector(s);
  const palette=['#8095a9','#599df7','#edbc60','#ff8b58','#ff596e','#cc325f','#ba79fc'];
  const tone=e=>e.state!=='lit'?'var(--dim)':e.dip?'#44cfef':palette[e.level]||palette[0];
  const regionNames={asia_pacific:'Asia & Pacific',middle_east:'Middle East',europe:'Europe',africa:'Africa',wha:'Western Hemisphere'};
  const main=n=>n.kind==='hub';
  const near=(e,n)=>e.source===n.id||e.target===n.id;
  const opposite=(e,n)=>S.nodeMap[e.target===n.id?e.source:e.target];
  const order=(a,b)=>Number(b.state==='lit')-Number(a.state==='lit')||Number(a.dip)-Number(b.dip)||b.level-a.level;
  const candidates=()=>S.nodes.filter(n=>!main(n)&&n.litHubs).sort((a,b)=>b.litHubs-a.litHubs||b.level-a.level||a.name.localeCompare(b.name));
  const icon=(n,r)=>flag(n.nonState?'isis':n.id,r);
  const small=()=>S.width<=540;
  const flow=()=>$('.cw-flow');
  function sky(){
    let t=37,s='';
    const rand=()=>((t=t*16807%2147483647)/2147483647);
    for(let i=0;i<Math.min(950,S.width*.85);i++){
      const x=(rand()*S.width).toFixed(1),y=(rand()*S.height).toFixed(1),r=rand()**5*1.15+.32;
      s+='<circle cx="'+x+'" cy="'+y+'" r="'+r.toFixed(2)+'" opacity="'+(.12+rand()*.58).toFixed(2)+'"/>';
      if(r>1.39)s+='<path transform="translate('+x+','+y+')" d="M-4 0H4M0 -4V4" stroke="var(--soft)" opacity=".48" stroke-width=".7"/>';
    }
    return '<g fill="var(--soft)" pointer-events="none">'+s+'</g>';
  }

  // The full network uses the original spring model, settled before first paint.
  // Work in screen coordinates afterwards so labels and touch targets stay legible.
  function layout(){
    const W=S.width,H=S.height,mid=[W/2,H/2-8],focus=S.selected;
    const all=visibleEdges();
    S.totalPages=1;
    const vis=visibleNodeIds();
    S.points=S.nodes.filter(n=>vis[n.id]);
    S.lines=all;
    if(focus){
      const around=all.filter(e=>near(e,focus)).sort(order);
      const neighbors=[...new Set(around.map(e=>opposite(e,focus)))];
      const cap=small()?6:Math.max(8,Math.min(18,Math.floor(W/53)));
      S.totalPages=Math.max(1,Math.ceil(neighbors.length/cap));
      S.page=Math.min(S.page,S.totalPages-1);
      const shown=neighbors.slice(S.page*cap,(S.page+1)*cap);
      S.points=[focus,...shown];
      S.lines=around.filter(e=>shown.includes(opposite(e,focus)));
      focus.p=mid;
      shown.forEach((n,i)=>{
        const a=i*2*Math.PI/shown.length-Math.PI/2;
        n.p=[mid[0]+Math.cos(a)*Math.max(57,W/2-Math.min(85,W*.15)),mid[1]+Math.sin(a)*(H/2-57)];
      });
    }else if(S.points.length){
      for(const n of S.nodes){n.vx=0;n.vy=0}
      seed();
      for(let i=0;i<128;i++)simulate();
      const xs=S.points.map(n=>n.x),ys=S.points.map(n=>n.y);
      function scale(a,v,length,pad){const lo=Math.min(...a),hi=Math.max(...a);return hi===lo?length/2:pad+(v-lo)/(hi-lo)*(length-2*pad)}
      for(const n of S.points)n.p=[scale(xs,n.x,W,40),scale(ys,n.y,H,43)-6];
    }
    for(const n of S.points)n.size=n===focus?23:main(n)?(focus?19:Math.max(11,Math.min(19,W/40))):focus?10:7;
    if(!focus)for(let pass=0;pass<28;pass++){
      for(let i=0;i<S.points.length;i++){
        const a=S.points[i];
        for(const b of S.points.slice(i+1)){
          let dx=b.p[0]-a.p[0],dy=b.p[1]-a.p[1],dist=Math.hypot(dx,dy)||1;
          let gap=a.size+b.size+(main(a)||main(b)?21:15)-dist;
          if(gap<=0)continue;
          for(const j of [0,1]){
            const delta=(j?dy:dx)*gap*.51/dist;
            a.p[j]-=delta;b.p[j]+=delta;
          }
        }
        a.p[0]=Math.max(25,Math.min(W-25,a.p[0]));a.p[1]=Math.max(26,Math.min(H-38,a.p[1]));
      }
    }
    $('.cw-paging').innerHTML=S.totalPages>1?'<button data-act="prev" aria-label="Previous connections">‹</button>Connections '+(S.page+1)+' / '+S.totalPages+'<button data-act="next" aria-label="Next connections">›</button>':'';
  }
  function curve(e){
    const [x,y]=S.nodeMap[e.source].p,[a,b]=S.nodeMap[e.target].p,dx=a-x,dy=b-y;
    let best=Infinity,cx,cy;
    // Bend around unrelated nodes rather than implying a third connection.
    for(const k of [.09,-.09,.21,-.21,0,.37,-.37]){
      let cost=Math.abs(k-.14)*8;
      const u=(x+a)/2+dy*k,v=(y+b)/2-dx*k;
      for(let i=1;i<18;i++){
        const t=i/18,X=x+dx*t+2*t*(1-t)*dy*k,Y=y+dy*t-2*t*(1-t)*dx*k;
        if(X<0||Y<0||X>S.width||Y>S.height)cost+=50;
        for(const n of S.points){
          if(near(e,n))continue;
          const xx=X-n.p[0],yy=Y-n.p[1];
          if(xx*xx+yy*yy<(n.size+6)**2)cost+=12;
        }
        if(cost>=best)break;
      }
      if(cost<best){best=cost;cx=u;cy=v}
    }
    return 'M'+x+' '+y+'Q'+cx+' '+cy+' '+a+' '+b;
  }
  function paint(){
    const z=S.zoom,highlight=S.selected||S.hover;
    const placed=[],labels=[],nodes=[];
    const edges=S.lines.map(e=>{
      const on=highlight&&near(e,highlight),lit=e.state==='lit';
      const dash=!lit?(e.state==='dark'?'6 5':'2 5'):e.dip?'8 4':'';
      const color=lit&&(!highlight||on)?tone(e):'var(--dim)';
      const line='<path d="'+curve(e)+'" stroke="'+color+'" stroke-width="'+(on?2.45:1.35)/z+'" opacity="'+(highlight&&!on?.15:on?.98:lit?.7:.46)+'" stroke-dasharray="'+dash+'"/>';
      return on&&lit?'<g filter="url(#cw-glow)" opacity=".72">'+line+'</g>'+line:line;
    });
    const orderNodes=S.points.slice().sort((a,b)=>Number(b===highlight)-Number(a===highlight)||Number(main(b))-Number(main(a))||b.litHubs-a.litHubs);
    const projected=n=>[n.p[0]*z+S.tx,n.p[1]*z+S.ty];
    for(const n of orderNodes){
      const [x,y]=projected(n),hot=n===S.selected,hub=main(n),r=n.size;
      const tied=highlight&&S.lines.find(e=>near(e,n)&&near(e,highlight));
      const col=hot?'var(--a)':n.nonState?'var(--violet)':hub?'var(--gold)':tied?tone(tied):n.level>=0?palette[n.level]:n.channel?DIP:'var(--dim)';
      const name=n.id==='isis'?'ISIS':n.name;
      const text=hot?(hub?'':({mozambique:'MZ',ukraine:'UA',yemen:'YE',drc:'CD',car:'CF',taiwan:'TW',argentina:'AR',niger:'NE',lebanon:'LB'})[n.id]||'•'):'';
      let art='<circle r="'+Math.max(r+5,small()?22:13)+'" fill="transparent"/>';
      if(hot||tied)art+='<circle r="'+(r+6)+'" fill="'+col+'" opacity=".2" filter="url(#cw-glow)"/>';
      const outer=(r,col,dash='')=>'<circle r="'+r+'" stroke="'+col+'" stroke-width="1.5" stroke-dasharray="'+dash+'" fill="none"/>';
      if(n.contested)art+=outer(r+5,'var(--soft)','3 4');
      if(n.converged)art+=outer(r+4,'var(--gold)');
      if(n.edges.some(e=>S.newly[e.id]&&e.target===n.id))art+=outer(r+8,'#18c6de');
      if(hot)art+=outer(r+10,col,'3 4');
      art+=(n.nonState?'<path transform="scale('+r/20+')" d="M-22 0L-11 -19H11L22 0L11 19H-11Z"':'<circle r="'+r+'"')+' class="cw-outline" stroke="'+col+'" fill="var(--night)" stroke-width="1.7"/>';
      art+=hub||((hot||n.id===S.country)&&FLAG_CODE[n.id])?icon(n,r-2):hot?'<text y="5" font-size="14" font-weight="700" fill="var(--a)" text-anchor="middle">'+esc(text)+'</text>':'<circle r="'+r*.56+'" fill="'+col+'"/>';
      nodes.push('<g class="cw-node" role="button" aria-label="'+esc(name)+'" tabindex="0" data-id="'+esc(n.id)+'" transform="translate('+x+','+y+')" opacity="'+(highlight&&!hot&&!tied&&n!==highlight?.45:1)+'">'+art+'</g>');
      const width=name.length*7.15+9;
      const lx=Math.max(width/2,Math.min(S.width-width/2,x));
      for(const ly of [y+r+(hot?25:19),y-r-(hot?17:10),y+r+34,y-r-25]){
        if(ly<14||ly>S.height-4||x<0||x>S.width)continue;
        if(placed.some(([a,b,w])=>Math.abs(lx-a)<(width+w)/2&&Math.abs(ly-b)<16))continue;
        if(S.points.some(p=>{if(p===n)return false;const [a,b]=projected(p);return Math.abs(lx-a)<width/2+p.size&&Math.abs(ly-b-4)<p.size+8}))continue;
        placed.push([lx,ly,width]);
        labels.push('<text class="cw-label" text-anchor="middle" x="'+lx+'" y="'+ly+'" fill="'+(hot?'var(--a)':hub?'var(--gold)':'var(--fg)')+'">'+esc(name)+'</text>');break;
      }
    }
    flow().innerHTML='<g class="cw-edges" fill="none" transform="translate('+S.tx+','+S.ty+') scale('+z+')">'+edges.join('')+'</g>'+nodes.reverse().join('')+labels.join('');
  }


  const status=e=>e.state==='not_reporting'?'No report':e.state!=='lit'?'Quiet':e.dip?'Diplomatic':'L'+e.level;
  // Dec 23 2026 (Rachel): write to the general reader first. Each link reads
  // in three lines: what is happening in plain words, why it matters (only
  // when the tracker gives a sourced reason), then the detail and a link to
  // the country's own page for the deeper read.
  const PLAIN_LEVEL={1:(h,c)=>h+' and '+c+': talk, but no direct threats.',
    2:(h,c)=>h+' and '+c+': warnings now name a target.',
    3:(h,c)=>h+' and '+c+' are in a direct, two-way confrontation.',
    4:(h,c)=>h+' is applying pressure on '+c+' to force a concession.',
    5:(h,c)=>'Open hostilities involve '+h+' and '+c+'.',
    6:(h,c)=>'A stated red line between '+h+' and '+c+' has been crossed.'};
  function topline(e){
    const h=S.nodeMap[e.source]?.name||nice(e.source),c=S.nodeMap[e.target]?.name||nice(e.target);
    if(e.state==='not_reporting')return 'No current reading on '+h+' and '+c+'.';
    const move=e.traj==='expanding'?' It is growing.':e.traj==='contracting'?' It is easing.':'';
    if(e.state==='lit'&&e.plain)return e.plain+move;
    if(e.dip)return h+' and '+c+' are using a diplomatic back channel.';
    if(e.state!=='lit')return h+' and '+c+': quiet this cycle'+(e.reason==='no_evidence'?'. No reporting named both.':'.');
    if(e.cls==='peer'||e.cls==='sub_hub')return h+' and '+c+': a link between two hubs, at L'+e.level+'.';
    const line=(PLAIN_LEVEL[e.level]||PLAIN_LEVEL[1])(h,c);
    return line+move;
  }
  const linkButton=(n,badge,color)=>'<button type="button" data-go="'+esc(n.id)+'">'+(main(n)?icon(n,11):'')+esc(n.name)+'<b style="--tone:'+color+'">'+esc(badge)+'</b></button>';
  function record(e,n){
    const other=opposite(e,n),lit=e.state==='lit';
    const direction=main(n)&&e.target===n.id?'Incoming · ':'';
    const kind=e.dip&&!e.plain?'Diplomatic back channel':cls(e.cls);
    const qualifier=e.dip?'Not counted as pressure':e.cls==='peer'?'Link between two hubs · not counted':e.cls==='sub_hub'?'Part of the same network':e.raw===5&&e.level===4?'Sustained conflict · its own page reads L5':'';
    const change=e.traj==='expanding'?'Growing':e.traj==='contracting'?'Easing':'';
    const note=e.state==='not_reporting'?'This tracker did not report.':e.reason==='no_evidence'?'':e.reason;
    const page=e.target!==n.id?pageFor(e.target):'';
    // L2 means 'Warning' on the ladder; an arms sale at L2 is not a warning, so
    // a line that is not pressure is labelled by what it is.
    const word=!lit?'':e.dip?(e.plain?'Talks':''):e.lean&&e.lean!=='pressure'&&(e.level<3||e.lean!=='mixed')?'L'+e.level+' '+LEAN[e.lean]:'L'+e.level+' '+(LEVEL[e.level]||LEVEL[0])[0];
    const detail=[word,direction+kind,qualifier].filter(Boolean).join(' · ');   // growth is in the topline
    const latest=e.signal||note;
    const said=e.url&&e.signal?'<a href="'+esc(e.url)+'" target="_blank" rel="noopener">'+esc(latest)+'</a>':esc(latest);
    return '<div class="cw-row">'+linkButton(other,status(e),tone(e))+
      '<p class="cw-top">'+esc(topline(e))+(S.newly[e.id]?' <strong>New since last visit.</strong>':'')+'</p>'+
      (e.note?'<p class="cw-why"><strong>Why it matters:</strong> '+esc(e.note)+'</p>':'')+
      '<p class="cw-detail">'+esc(detail)+(latest?' · '+(lit?'Latest: ':'')+said:'')+esc(ago(e.age))+
      (page?' · <a href="'+esc(page)+'">'+esc(S.nodeMap[e.target]?.name||nice(e.target))+' page ↗</a>':'')+'</p></div>';
  }
  const scope=()=>S.country?(S.nodeMap[S.country]?.name||nice(S.country)):regionNames[S.region]||'Global';
  function summary(){
    const p=$('.cw-side'),n=S.selected,cp=S.data.convergence_panel;
    let html='';
    if(!n){
      const top=candidates().slice(0,5);
      html='<div class="cw-k">'+esc(scope())+' · overview</div><div class="cw-title">Shared connections</div>'+
        '<p>Choose a country to see its active hubs. A shared link alone does not establish rivalry or coordination.</p>'+
        top.map(t=>'<div class="cw-row">'+linkButton(t,t.litHubs+(t.litHubs===1?' hub':' hubs'),'var(--a)')+
          '<p>'+esc(t.edges.filter(e=>e.state==='lit'&&!e.dip).map(e=>{const par=S.nodeMap[e.source].parent;return nice(e.source)+(par&&t.edges.some(x=>x.source===par&&x.state==='lit'&&!x.dip)?' (counted with '+nice(par)+')':'')}).join(' · '))+'</p></div>').join('')+
        (!top.length?'<p>No active country links in this read. Use Show quiet links to see reporting gaps.</p>':'')+
        (!S.region&&cp.global_headline?'<p>'+esc(cp.global_headline)+'</p>':'');
    }else{
      const links=n.edges.slice().sort(order),outgoing=links.filter(e=>e.source===n.id);
      const pressing=outgoing.filter(e=>e.state==='lit'&&!e.dip&&!['peer','sub_hub'].includes(e.cls));
      const kind=main(n)?n.nonState?'Non-state hub':'Hub':'Country';
      const page=pageFor(n.id);
      html='<div class="cw-k">'+esc(scope())+' · '+kind+' focus</div><div class="cw-title">'+esc(n.name)+
        (page?'<a href="'+esc(page)+'">Tracker ↗</a>':'')+'</div>';
      if(main(n)){
        html+='<p>'+pressing.length+' active country links · '+n.darkN+' quiet · '+n.unrepN+' not reporting'+
          (n.chanN?' · '+n.chanN+' diplomatic':'')+'</p>'+
          (n.parent?'<p>Sub-network of '+esc(nice(n.parent))+'</p>':'')+
          '<div class="cw-meta">Global wheel · '+(n.converged?'converged':'not converged')+'</div>'+
          '<details><summary>Worldwide context</summary><p>'+esc(n.wheel.headline)+'</p><p>'+esc(n.wheel.breadth?.coverage_note)+'</p></details>';
      }else{
        html+='<p>'+n.litHubs+' active hub'+(n.litHubs===1?'':'s')+(n.channel?' · diplomatic channel active':'')+
          (n.edges.filter(e=>e.state==='lit'&&!e.dip).length>n.litHubs?' · related sub-hubs counted once':'')+'</p>';
        const entry=(cp.contested_spokes||[]).find(c=>c.country===n.id);
        const pairs=new Set();
        for(const [pair,type] of Object.entries(entry?.mutual_classification||{})){
          const parts=pair.split('_reads_'),k=parts.slice().sort().join('|');
          if(!type||type==='peer'||parts.length!==2||pairs.has(k))continue;
          pairs.add(k);html+='<p>'+esc(parts.map(nice).join(' / ')+' · '+cls(type))+'</p>';
        }
      }
      const rows=links.filter(e=>S.showQuiet||e.state==='lit');
      if(!rows.length)html+='<p>No active links in this read.</p>';
      html+=rows.map(e=>record(e,n)).join('');
      if(rows.length<links.length)html+='<button type="button" data-act="rim">Show quiet and unreported links ('+(links.length-rows.length)+')</button>';
    }
    p.innerHTML=html;p.scrollTop=0;
  }
  function controls(){
    const n=S.selected;
    const hubs=S.hubs.slice().sort((a,b)=>b.litN-a.litN);
    const vis=visibleNodeIds();
    const set=S.nodes.filter(t=>vis[t.id]||t===n).sort((a,b)=>a.name.localeCompare(b.name));
    $('.cw-picker').innerHTML='<option value="">All hubs</option>'+[true,false].map(h=>'<optgroup label="'+(h?'Hubs':'Countries')+'">'+set.filter(t=>main(t)===h).map(t=>'<option value="'+esc(t.id)+'">'+esc(t.name)+'</option>').join('')+'</optgroup>').join('');
    $('.cw-picker').value=n?.id||'';
    $('.cw-hubs').innerHTML='<button type="button" data-go="" aria-pressed="'+!n+'">All hubs</button>'+
      hubs.filter(h=>vis[h.id]).map(h=>'<button type="button" data-go="'+esc(h.id)+'" aria-pressed="'+(n===h)+'" title="Countries this hub is lit on">'+esc(h.name)+'<b>'+h.litN+'</b></button>').join('');
    const rim=$('.cw-bar [data-act=rim]');
    rim.textContent=S.showQuiet?'Hide quiet links':'Show quiet links';rim.setAttribute('aria-pressed',String(S.showQuiet));
    const d=new Date(S.data.wheels_read_at||S.data.generated_at);
    $('.cw-scope').textContent=scope()+' · '+S.hubs.length+' hubs tracked · '+S.hubs.reduce((sum,h)=>sum+h.litN,0)+' lit links to countries'+(isNaN(+d)?'':' · '+d.toISOString().slice(0,16).replace('T',' ')+' UTC');
    $('.cw-expand').textContent=(document.fullscreenElement===S.root||S.root.classList.contains('cw-max'))?'Exit':'Expand';
  }
  function reset(){S.zoom=1;S.tx=S.ty=0}
  function refresh(){
    if(!S.width)return;
    S.hover=null;$('.cw-tip').hidden=true;
    controls();summary();layout();paint();
  }
  function choose(n){
    S.selected=n||null;S.page=0;reset();refresh();
  }
  function fit(){
    const field=$('.cw-scene'),w=field.clientWidth,h=field.clientHeight;
    if(!w||!h)return;
    if(w===S.width&&h===S.height)return;
    const first=!S.width;
    S.width=w;S.height=h;
    if(first&&small()&&!S.selected)S.selected=candidates()[0]||S.hubs[0]||null;
    const svg=$('.cw-scene>svg');
    svg.setAttribute('viewBox','0 0 '+w+' '+h);
    $('.cw-sky').innerHTML=sky();
    reset();refresh();
  }
  function magnify(f,x=S.width/2,y=S.height/2){
    const next=Math.min(4,Math.max(.65,S.zoom*f));
    S.tx=x-(x-S.tx)*next/S.zoom;S.ty=y-(y-S.ty)*next/S.zoom;S.zoom=next;paint();
  }
  function gestures(){
    const svg=$('.cw-scene>svg'),tip=$('.cw-tip'),touches=new Map();
    let press,pinch;
    const local=e=>{const b=svg.getBoundingClientRect();return [e.clientX-b.left,e.clientY-b.top]};
    const distance=()=>{const [a,b]=touches.values();return Math.hypot(b[0]-a[0],b[1]-a[1])};
    const hit=e=>S.nodeMap[e.target.closest('[data-id]')?.dataset.id];
    svg.onpointerdown=e=>{
      if(e.button!==0)return;
      S.hover=null;
      const pt=local(e);touches.set(e.pointerId,pt);svg.setPointerCapture(e.pointerId);
      tip.hidden=true;
      if(touches.size>1){press=null;pinch=distance();return}
      press={pt,n:hit(e),tx:S.tx,ty:S.ty};
    };
    svg.onpointermove=e=>{
      const [x,y]=local(e);
      if(touches.has(e.pointerId))touches.set(e.pointerId,[x,y]);
      if(touches.size>1){
        const [a,b]=touches.values(),d=distance();
        if(pinch>0)magnify(d/pinch,(a[0]+b[0])/2,(a[1]+b[1])/2);
        pinch=d;return;
      }
      if(!press){
        if(e.pointerType!=='mouse')return;
        const n=hit(e);
        if(!n){tip.hidden=true;if(S.hover){S.hover=null;paint()}return}
        if(!S.selected&&S.hover!==n){S.hover=n;paint()}
        tip.textContent=n.name+' · '+(main(n)?n.litN+' countries lit':n.litHubs+' pressure hubs');
        tip.hidden=false;tip.style.left=Math.max(0,Math.min(x+13,S.width-tip.offsetWidth-6))+'px';
        tip.style.top=Math.max(0,Math.min(y+15,S.height-tip.offsetHeight-6))+'px';return;
      }
      const dx=x-press.pt[0],dy=y-press.pt[1];
      if(!press.moved&&Math.hypot(dx,dy)<5)return;
      press.moved=true;
      if(press.n)press.n.p=[(x-S.tx)/S.zoom,(y-S.ty)/S.zoom];
      else{S.tx=press.tx+dx;S.ty=press.ty+dy}
      paint();
    };
    svg.onpointerup=svg.onpointercancel=e=>{
      touches.delete(e.pointerId);
      if(press&&!press.moved&&e.type==='pointerup')choose(press.n);
      press=null;pinch=null;
    };
    svg.onpointerleave=()=>{tip.hidden=true;if(S.hover){S.hover=null;paint()}};
    svg.onkeydown=e=>{if(['Enter',' '].includes(e.key)&&hit(e)){e.preventDefault();choose(hit(e));$('.cw-picker').focus({preventScroll:true})}};
    svg.addEventListener('wheel',e=>{
      if(!e.ctrlKey&&!e.metaKey)return;
      e.preventDefault();magnify(Math.exp(-e.deltaY*.0015),...local(e));
    },{passive:false});
  }


  function start(host){
    const style=document.createElement('style');style.textContent=css;document.head.appendChild(style);
    host.innerHTML=`<section class="cw" aria-label="Spoke and Wheel constellation">
      <div class="cw-head"><div><div class="cw-k">Spoke &amp; Wheel</div><div class="cw-name">Constellation</div><div class="cw-meta cw-scope"></div></div>
      <button type="button" class="cw-expand" data-act="expand">Expand</button></div>
      <div class="cw-hubs" aria-label="Active outgoing links by hub"></div>
      <div class="cw-layout"><div class="cw-field">
      <div class="cw-bar"><select class="cw-picker" aria-label="Explore a hub or country"></select>
      <button type="button" data-act="rim"></button><button type="button" data-act="minus" aria-label="Zoom out">−</button>
      <button type="button" data-act="plus" aria-label="Zoom in">+</button><button type="button" data-act="fit">Fit</button></div>
      <div class="cw-scene"><svg aria-label="Interactive hub and country network" role="group">
      <defs><filter id="cw-glow" x="-100%" y="-100%" width="300%" height="300%"><feGaussianBlur stdDeviation="3.5"/></filter></defs>
      <g class="cw-sky"></g><g class="cw-flow"></g></svg><div class="cw-tip" hidden></div></div>
      <div class="cw-paging"></div>
      <div class="cw-key"><span style="color:var(--gold)">◎ Converged hub</span><span style="color:var(--violet)">⬡ Non-state</span><span>◌ Multiple hubs</span><span style="color:var(--a)">◯ Selected</span>
      ${palette.map((c,i)=>'<span title="'+LEVEL[i][0]+'"><i style="background:'+c+'"></i>L'+i+'</span>').join('')}<span>– – Diplomatic</span></div>
      </div><aside class="cw-side" aria-live="polite"></aside></div>
      <div class="cw-bottom">Select a node or use the menu. Drag nodes to rearrange, drag the background to pan, or pinch to zoom. Fit restores the layout.
      <details><summary>How to read the network</summary>
      Each hub's number is the countries it is lit on. Links between two hubs show on the graph but are not counted. Gold double rings indicate global convergence.
      Dashed blue lines are diplomatic channels and do not count toward pressure. With quiet links shown, muted dashes mean quiet and dots mean no report.
      An extra cyan ring marks a newly active link since your previous visit in this browser. A parent and its sub-hub count once when both touch the same country.
      A line can be pressure, support, talks or a pullback; its panel says which. Lines from hubs that do not say are read as pressure.
      Position is for readability. Link levels show the current reading, not a probability of action.
      <br>${Object.keys(LEVEL).map(k=>'L'+k+' '+LEVEL[k][0]).join(' · ')}</details></div></section>`;
    S.root=host.querySelector('.cw');
    $('.cw-picker').onchange=e=>choose(S.nodeMap[e.target.value]);
    S.root.onclick=async e=>{
      const b=e.target.closest('button');if(!b)return;
      if(b.hasAttribute('data-go')){
        const fromPanel=b.closest('.cw-side');choose(S.nodeMap[b.dataset.go]);
        if(fromPanel&&S.width<=880)$('.cw-bar').scrollIntoView({block:'nearest'});
        return;
      }
      switch(b.dataset.act){
        case 'expand':
          if(document.fullscreenElement===S.root)await document.exitFullscreen();
          else if(S.root.classList.contains('cw-max'))S.root.classList.remove('cw-max');
          else try{await S.root.requestFullscreen()}catch{S.root.classList.add('cw-max')}
          controls();break;
        case 'plus':magnify(1.3);break;
        case 'minus':magnify(1/1.3);break;
        case 'rim':S.showQuiet=!S.showQuiet;choose(S.selected);break;
        case 'fit':reset();layout();paint();break;
        case 'prev':case 'next':S.page=(S.page+(b.dataset.act==='prev'?-1:1)+S.totalPages)%S.totalPages;reset();layout();paint();break;
      }
    };
    document.addEventListener('fullscreenchange',controls);
    document.addEventListener('keydown',e=>{if(e.key==='Escape'&&S.root.classList.contains('cw-max')){S.root.classList.remove('cw-max');controls()}});
    gestures();new ResizeObserver(fit).observe($('.cw-scene'));
  }
  window.AsifahWheelGraph={
    render(data,opts={}){
      const host=opts.host||document.getElementById('gpiWheelGraph');
      if(!host)return;
      if(!data?.convergence_panel?.resident_wheels?.length){if(!S.root)host.textContent='No wheel data available for this read.';return}
      const id=S.selected?.id;
      S.region=opts.region||null;S.country=opts.country?String(opts.country).toLowerCase():null;S.own=!!opts.own;S.data=data;build(data);
      if(!S.root)S.showQuiet=!!(S.region||S.country);
      S.selected=S.nodeMap[id]||(S.country&&S.nodeMap[S.country])||null;
      if(!S.root)start(host);
      if(!S.width)fit();else refresh();
    },
    leanWord,
    litLines,
    tieWord:cls,
    regionPanel,
    // A regional page draws its list from its own read first, then again from the
    // GPI the graph uses. If the GPI does not load, the first drawing stays.
    syncCard(panel,region,draw){
      const go=()=>{const p=window.AsifahRegionGlance&&window.AsifahRegionGlance.gpi;
        if(p)p.then(gpi=>{const next=regionPanel(gpi,region,panel);if(next)draw(next)}).catch(()=>{});};
      if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',()=>setTimeout(go,0));else go();
    },
    show(){if(S.root)fit()},
    focus(id){if(S.nodeMap[id])choose(S.nodeMap[id])}
  };

  // Dec 24 2026: rhetoric-asia.html#spoke-wheel opens the wheel tab (the strip on
  // the landing pages links here). The read above the tabs is still loading, so
  // keep the tabs in view until it settles or the reader moves.
  function openFromLink(){
    const bar=document.getElementById('regionVisTabs'),tab=bar&&bar.querySelector('[data-vis="wheel"]');
    if(location.hash!=='#spoke-wheel'||!tab)return;
    tab.click();
    bar.style.scrollMarginTop='64px';
    const go=()=>bar.scrollIntoView({block:'start'}),watch=new ResizeObserver(go);
    const signs=['wheel','touchstart','pointerdown','keydown'];
    const end=()=>{watch.disconnect();signs.forEach(t=>removeEventListener(t,end))};
    signs.forEach(t=>addEventListener(t,end,{passive:true}));
    go();watch.observe(document.body);setTimeout(end,12000);
  }
  document.addEventListener('DOMContentLoaded',()=>setTimeout(openFromLink,0));
})();
