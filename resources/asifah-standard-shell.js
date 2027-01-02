(function () {
  'use strict';

  var LOGO_URL = 'https://raw.githubusercontent.com/Asifah-Analytics-C-A-V-E/asifah-analytics/refs/heads/main/Asifah_Analytics_1_25_26_V1_LOGO.png';
  var THEME_KEY = 'asifah-theme';
  /* HEADER CANON v2 (Nov 6 2026, Rachel):
     - every header: logo + Back (left) | page title, white Times New Roman, centred,
       subtitle under it | Dark/Light pill (right). Mirrors itself in right-to-left.
     - one header gradient, the same on the footer; DARK by default for new visitors.
     - English everywhere: language switchers are retired (the browser translates);
       source headlines in Arabic, Hebrew, Persian, Russian, Chinese ... stay in their
       own language and script (dir=auto, translate=no). */
  var SHELL_VERSION = '2.0.23';   // Jan 2 2027 (b): a Refresh button on the 12 rhetoric pages that had none | 2.0.22: Jan 2 2027: rhetoric pages get one Refresh helper (scan-refresh.js), the button at the top, one back link, and light-theme text that is dark enough | 2.0.21: Jan 1 2027 (b): on the short rhetoric pages the level sentence goes in the first fold | 2.0.20: Jan 1 2027: one footer size and one set of button colours on every page | 2.0.19: Dec 28 2026 (f): shock-watch.js v1.3.0, a short GPI alert that links to the region's page | 2.0.18: Dec 28 2026 (e): shock-watch.js v1.2.2 shows a newer report below the text | 2.0.17: Dec 28 2026 (d): shock-watch.js v1.2.0, the purple alert above the summary | 2.0.16: Dec 28 2026 (c): shock-watch.js v1.1.1 sits below the BLUF card on regional pages | 2.0.15: Dec 28 2026 (b): shock-watch.js v1.1.0 says what happened | 2.0.14: Dec 28 2026: shock-watch.js v1.0.1 | 2.0.13: Dec 27 2026 (c): loads shock-watch.js | 2.0.12: Dec 27 2026 (b): folded warning bars readable on a pale banner; headline lists name the outlet, not our search address | 2.0.11: Dec 27 2026: level sentence below the header on every page; header badge centred; level box side by side | 2.0.10: Dec 24 2026: folded advisory bars follow the live level | 2.0.9: Dec 5 2026 (b): ONE Worldwide Caution for every page (22 Jul 2026 alert) | 2.0.8: Dec 5 2026: CARTO maps rewritten to the keyed rastertiles format + key added | 2.0.7: Dec 5 2026: world-clock strip on the five hub pages | 2.0.6: Nov 6 2026: GPI uses tabs, not phone folds | 2.0.5: Nov 6 2026: phones open long pages with their deep sections folded | 2.0.4: Nov 6 2026: phone width fix for stability pages | 2.0.3: Nov 6 2026: travel-warning banners (worldwide + country) fold on phones; one canonical logo watermark
  var THEME_MIGRATION_KEY = 'asifah-theme-v2';
  var LEGACY_THEME_KEYS = ['asifah_theme', 'theme', 'wha-theme'];
  var LANG_SELECTOR = '[data-lang], .lang-btn, .language-btn, .lang-switcher, .language-switcher, ' +
    '.lang-toggle, .language-toggle, .lang-buttons, .language-buttons, .lang-switch, .language-selector, ' +
    '.lang-selector, #langSwitcher, #languageSwitcher';

  var REGION_DASHBOARDS = [
    ['africa.html', '&#127757; Africa'],
    ['asia.html', '&#127759; Asia & Pacific'],
    ['europe.html', '&#127757; Europe'],
    ['middle-east.html', '&#128332; Middle East'],
    ['wha.html', '&#127758; Western Hemisphere']
  ];

  var GLOBAL_TRACKERS = [
    ['commodities.html', '&#128738; Commodities'],
    ['gpi.html', '&#127760; Global Pressure Index'],
    ['market-watch.html', '&#128200; Market Watch'],
    ['military.html', '&#127894; Military Tracker']
  ];

  var REGIONAL_RHETORIC = [
    ['rhetoric-africa.html', '&#128225; Africa'],
    ['rhetoric-asia.html', '&#128225; Asia'],
    ['rhetoric-europe.html', '&#128225; Europe'],
    ['rhetoric-index.html', '&#128225; Middle East'],
    ['rhetoric-wha.html', '&#128225; Western Hemisphere']
  ];

  var REGION_BY_COUNTRY = {
    afghanistan: 'asia.html', australia: 'asia.html', china: 'asia.html', india: 'asia.html', japan: 'asia.html',
    kazakhstan: 'asia.html', 'north-korea': 'asia.html', pakistan: 'asia.html',
    'south-korea': 'asia.html', south_korea: 'asia.html', taiwan: 'asia.html', turkmenistan: 'asia.html',
    vietnam: 'asia.html', philippines: 'asia.html',

    albania: 'europe.html', armenia: 'europe.html', azerbaijan: 'europe.html',
    belarus: 'europe.html', belgium: 'europe.html', cyprus: 'europe.html',
    greece: 'europe.html', greenland: 'europe.html', hungary: 'europe.html',
    poland: 'europe.html', romania: 'europe.html', bulgaria: 'europe.html', finland: 'europe.html', russia: 'europe.html', turkey: 'europe.html',
    lithuania: 'europe.html', latvia: 'europe.html', estonia: 'europe.html', baltics: 'europe.html',
    ukraine: 'europe.html',

    algeria: 'middle-east.html', bahrain: 'middle-east.html', egypt: 'middle-east.html',
    iran: 'middle-east.html', iraq: 'middle-east.html', israel: 'middle-east.html',
    jordan: 'middle-east.html', kuwait: 'middle-east.html', lebanon: 'middle-east.html',
    libya: 'middle-east.html', morocco: 'middle-east.html', oman: 'middle-east.html',
    qatar: 'middle-east.html', saudi_arabia: 'middle-east.html',
    saudi: 'middle-east.html', syria: 'middle-east.html', tunisia: 'middle-east.html',
    uae: 'middle-east.html', yemen: 'middle-east.html',

    brazil: 'wha.html', chile: 'wha.html', colombia: 'wha.html', cuba: 'wha.html',
    argentina: 'wha.html', bolivia: 'wha.html', canada: 'wha.html', el_salvador: 'wha.html', honduras: 'wha.html', nicaragua: 'wha.html', paraguay: 'wha.html',
    haiti: 'wha.html', mexico: 'wha.html', panama: 'wha.html', peru: 'wha.html',
    us: 'wha.html', venezuela: 'wha.html',

    burkina_faso: 'africa.html', 'burkina-faso': 'africa.html', drc: 'africa.html',
    ethiopia: 'africa.html', kenya: 'africa.html', mali: 'africa.html',
    niger: 'africa.html', nigeria: 'africa.html', rwanda: 'africa.html',
    somalia: 'africa.html', south_africa: 'africa.html', 'south-africa': 'africa.html',
    south_sudan: 'africa.html', 'south-sudan': 'africa.html', sudan: 'africa.html',
    tanzania: 'africa.html', uganda: 'africa.html'
  };

  function currentFile() {
    return (location.pathname.split('/').pop() || 'index.html').toLowerCase();
  }

  function countrySlug(file) {
    return file
      .replace(/^rhetoric-/, '')
      .replace(/-stability\.html$/, '')
      .replace(/\.html$/, '');
  }

  // Names that the file name alone gets wrong ("Uae", "Drc").
  var NAMES = { car: 'Central African Republic', 'cote-d-ivoire': "Côte d'Ivoire", dprk: 'North Korea', drc: 'DR Congo',
                uae: 'UAE', uk: 'UK', us: 'US' };

  function labelForFile(file) {
    var base = countrySlug(file).replace(/_/g, '-');
    if (NAMES[base]) return NAMES[base];
    return base.split('-').filter(Boolean).map(function (part) {
      return part.charAt(0).toUpperCase() + part.slice(1);
    }).join(' ');
  }

  function isRhetoricPage(file) {
    return /^rhetoric-/.test(file) && !/^rhetoric-(africa|asia|europe|index|wha)\.html$/.test(file);
  }

  function isStabilityPage(file) {
    return /-stability\.html$/.test(file) || ['russia.html', 'ukraine.html', 'israel.html', 'jordan.html', 'greenland.html', 'poland.html'].indexOf(file) >= 0;
  }

  var REGION_NAMES = { 'middle-east.html': 'Middle East', 'europe.html': 'Europe', 'asia.html': 'Asia-Pacific',
                       'africa.html': 'Africa', 'wha.html': 'Western Hemisphere' };
  // v2: a header whose h1 is only the brand gets the page's own name instead
  var PAGE_TITLES = { 'middle-east.html': 'Middle East & North Africa', 'europe.html': 'Europe',
                      'asia.html': 'Asia-Pacific', 'africa.html': 'Africa', 'wha.html': 'Western Hemisphere',
                      'index.html': 'Asifah Analytics' };

  function backTarget(file) {
    if (isRhetoricPage(file)) {
      var slug = countrySlug(file);
      var special = {
        dprk: 'north-korea-stability.html',
        south_korea: 'south-korea-stability.html',
        russia: 'russia.html',
        ukraine: 'ukraine.html',
        israel: 'israel.html',
        greenland: 'greenland.html',
        poland: 'poland.html',
        syria: 'syria-conflicts.html',
        iran: 'iran-protests.html'
      };
      // three countries share this page, so there is no one stability page to go back to
      if (slug === 'baltics') return ['rhetoric-europe.html', 'Europe Rhetoric'];
      return [special[slug] || (slug + '-stability.html'), labelForFile(file) + ' Stability'];
    }
    if (isStabilityPage(file)) {
      var target = REGION_BY_COUNTRY[countrySlug(file)] || 'index.html';
      var label = target === 'index.html' ? 'Home' : (REGION_NAMES[target] || 'Regional') + ' Dashboard';
      return [target, label];
    }
    return ['index.html', 'Home'];
  }

  function navLink(item, kind, file) {
    var href = item[0];
    var label = item[1];
    var current = href.toLowerCase() === file;
    var classes = ['nav-btn'];
    if (kind) classes.push(kind);
    if (current) classes.push('current-page');
    else classes.push('active-nav');
    var tag = current ? 'div' : 'a';
    var hrefAttr = current ? '' : ' href="' + href + '"';
    var status = current ? '&#9673; You are here' : '&#9679; Live';
    return '<' + tag + hrefAttr + ' class="' + classes.join(' ') + '">' +
      '<span class="nav-btn-label">' + label + '</span>' +
      '<span class="nav-btn-status">' + status + '</span>' +
      '</' + tag + '>';
  }

  function canonicalNavHtml() {
    var file = currentFile();
    var html = '<div class="nav-sidebar-label">Dashboards</div>';
    REGION_DASHBOARDS.forEach(function (item) { html += navLink(item, '', file); });
    html += '<div class="nav-divider"></div><div class="nav-sidebar-label">Global Trackers</div>';
    GLOBAL_TRACKERS.forEach(function (item) { html += navLink(item, 'tracker-btn', file); });
    html += '<div class="nav-divider"></div><div class="nav-sidebar-label">Regional Rhetoric</div>';
    REGIONAL_RHETORIC.forEach(function (item) { html += navLink(item, 'rhetoric-btn', file); });
    return html + navExtrasHtml(file);
  }

  /** PAGE-SPECIFIC NAV LINKS  (v, Oct 3 2026)
   *
   *  The reason rhetoric-qatar.html had a hand-rolled sidebar at all was that
   *  it carries two links no other page has -- Qatar Rhetoric and Qatar
   *  Stability -- and the canonical nav had nowhere to put them. So the page
   *  kept its own rail, drifted away from the standard, and ended up with a
   *  second sidebar injected beside it.
   *
   *  A page now declares its extra links in its own markup and the shell
   *  folds them into the canonical nav as a labelled section:
   *
   *      <aside class="nav-sidebar" id="navSidebar">
   *        <div data-asifah-nav-extra="Qatar Pages">
   *          <a href="qatar-stability.html">Qatar Stability</a>
   *        </div>
   *      </aside>
   *
   *  Read BEFORE the sidebar's innerHTML is replaced -- the declaration lives
   *  inside the element we are about to overwrite, which is deliberate: the
   *  links degrade to a plain list if the shell never loads, rather than
   *  vanishing. The attribute's value is the section heading.
   */
  function navExtrasHtml(file) {
    var blocks = document.querySelectorAll('[data-asifah-nav-extra]');
    var html = '';
    Array.prototype.forEach.call(blocks, function (block) {
      var items = [];
      Array.prototype.forEach.call(block.querySelectorAll('a[href]'), function (a) {
        items.push([a.getAttribute('href'), a.textContent.trim()]);
      });
      if (!items.length) return;
      var label = block.getAttribute('data-asifah-nav-extra') || 'This section';
      html += '<div class="nav-divider"></div><div class="nav-sidebar-label">' +
              label + '</div>';
      items.forEach(function (item) { html += navLink(item, 'page-btn', file); });
    });
    return html;
  }

  // ══════════════════════════════════════════════════════════════════
  // ESCALATION LADDER — ONE DEFINITION, EVERY PAGE  (v1.0, Oct 3 2026)
  // ══════════════════════════════════════════════════════════════════
  // Every page used to declare its own ESCALATION_LEVELS. They drifted:
  // Asia's page rendered "Coercion" at L4 while Asia's own backend emitted
  // "Incident" for the same number, and across five surfaces L3 was
  // variously "Direct Threat", "Confrontation" or "ELEVATED". Same scan,
  // different word, depending which element you looked at.
  //
  // The ladder now lives here. Pages read window.AsifahLadder instead of
  // declaring a table, so the chip and the guide rail are reading the same
  // object and CANNOT disagree. A page that does not exist yet gets the
  // correct ladder for free, which is the actual test of whether this is
  // architecture or housekeeping.
  //
  // DESIGN RULE: every rung describes what the ACTOR is doing, except L0,
  // which honestly describes what WE are doing -- watching, with nothing
  // above normal. "Baseline" would imply we assessed it as normal;
  // "Monitoring" says the scan is running and found nothing. On a page that
  // sits at L0 for months that distinction is the difference between
  // reading dead and reading alive.
  var ASIFAH_LADDER = [
    { level: 0, label: 'Monitoring',      color: '#6b7280',
      gloss: 'Nothing above normal. The scan is running.' },
    { level: 1, label: 'Rhetoric',        color: '#3b82f6',
      gloss: 'Talk, with no named target.' },
    { level: 2, label: 'Warning',         color: '#f59e0b',
      gloss: 'Talk directed at a named target.' },
    { level: 3, label: 'Confrontation',   color: '#f97316',
      gloss: 'Direct and mutual — both sides engaged.' },
    { level: 4, label: 'Coercion',        color: '#ef4444',
      gloss: 'Pressure applied to extract a concession.' },
    { level: 5, label: 'Active Conflict', color: '#991b1b',   // Nov 6 2026: darker, so L4 and L5 no longer blur
      gloss: 'Open hostilities underway.' },
    // L6 added Oct 6 2026. The axis tables below have always gone to 6 ('red
    // line breached'), and the GPI's level coercion can return 6 -- so a page
    // could render an L6 chip that this guide had no row for. ladderClamp()
    // capped at 5, which meant an L6 chip silently displayed as L5 'Active
    // Conflict': the platform's most serious reading rendering as its
    // second-most. A ladder that cannot show its own top rung is not a ladder.
    { level: 6, label: 'Red Line Breached', color: '#3b0764',   // Nov 6 2026: near-black purple
      gloss: 'A stated red line has been crossed.' }
  ];

  // ── INDEX LADDER (Oct 28 2026) ─────────────────────────────────────
  // The Global Pressure Index asks a DIFFERENT question from a country page.
  // A country page asks "how intense is it here?" -- the theatre ladder above
  // answers that, and L4 Coercion / L6 Red Line Breached stay exactly right
  // there. The GPI asks "is the world getting worse this fortnight?" Since
  // GPI v3.12/3.13 three rungs mean something else on that page:
  //   L4  also reads SUSTAINED CONFLICT -- a war still at L5 on its own page,
  //       with no new front in 14 days (the novelty gate)
  //   L5  means a NEW front reached open hostilities within 14 days
  //   L6  is GLOBAL SHOCK -- a world-altering event, confirmed by visible
  //       UN / NATO / G7 reaction, held 7 days. Tracker red-line breaches
  //       are held at L5 on the index.
  // Redefining L4 platform-wide would have been wrong: on a country page,
  // coercion is still coercion. So the rail is PAGE-AWARE: the GPI gets the
  // index meanings, every other page gets the theatre ladder unchanged.
  var ASIFAH_INDEX_OVERRIDES = {
    4: { label: 'Coercion · or Sustained Conflict',
         gloss: 'Coercion somewhere; or a war still underway with no new front in 14 days.' },
    5: { label: 'Active Conflict — new front',
         gloss: 'A NEW front reached open hostilities within the last 14 days.' },
    6: { label: 'Global Shock',
         gloss: 'A world-altering event, confirmed by visible UN / NATO / G7 reaction. Holds 7 days.' }
  };
  var INDEX_PAGES = ['gpi.html'];

  function isIndexPage(file) {
    return INDEX_PAGES.indexOf(file || currentFile()) >= 0;
  }

  /** The ladder as THIS page should read it. */
  function pageLadder() {
    if (!isIndexPage()) return ASIFAH_LADDER;
    return ASIFAH_LADDER.map(function (r) {
      var o = ASIFAH_INDEX_OVERRIDES[r.level];
      return o ? { level: r.level, label: o.label, color: r.color, gloss: o.gloss } : r;
    });
  }

  // Mirrors theatre_state.py on the backends. The ladder above is a THREAT
  // ladder, and no single word spans war, famine, supply shock and
  // diplomatic collapse -- any word vague enough to cover all four says
  // nothing. So the axis supplies the meaning. A magnitude-9 earthquake is a
  // legitimate L5, and calling it "active conflict" is not imprecise, it is
  // false.
  var ASIFAH_AXIS_STATE = {
    kinetic:      ['quiet', 'rhetorical signalling', 'pressure building',
                   'standoff hardening', 'armed incident', 'active war footing',
                   'red line breached'],
    humanitarian: ['quiet', 'early humanitarian indicators', 'population pressure building',
                   'humanitarian conditions deteriorating', 'acute humanitarian emergency',
                   'mass-casualty humanitarian disaster', 'catastrophic humanitarian collapse'],
    economic:     ['quiet', 'market signalling', 'cost pressure building',
                   'supply pressure hardening', 'acute supply disruption',
                   'economic rupture', 'systemic economic breakdown'],
    diplomatic:   ['quiet', 'diplomatic signalling', 'diplomatic friction',
                   'diplomatic standoff', 'talks collapsed', 'diplomatic rupture',
                   'relations severed'],
    // Oct 28 2026 -- fifth axis (GPI v3.12). Who governs, and on what
    // authority. A caretaker government in coalition talks reads L3.
    governance:   ['quiet', 'political signalling', 'political friction',
                   'governing authority contested', 'governance crisis',
                   'legitimacy rupture', 'constitutional order broken']
  };

  var LADDER_KEY = 'asifah-ladder-open';

  function ladderClamp(n) {
    n = parseInt(n, 10);
    if (isNaN(n)) n = 0;
    return Math.max(0, Math.min(6, n));
  }

  window.AsifahLadder = {
    levels: ASIFAH_LADDER,
    /** Full rung object. Always returns something -- never undefined. */
    get: function (n) { return ASIFAH_LADDER[ladderClamp(n)]; },
    label: function (n) { return this.get(n).label; },
    color: function (n) { return this.get(n).color; },
    gloss: function (n) { return this.get(n).gloss; },
    /** 'Coercion (L4)' -- for chips that want both. */
    withLevel: function (n) {
      var lv = ladderClamp(n);
      return ASIFAH_LADDER[lv].label + ' (L' + lv + ')';
    },
    /** Axis-aware phrase, mirroring theatre_state.py. */
    axisPhrase: function (n, axis) {
      var table = ASIFAH_AXIS_STATE[axis] || ASIFAH_AXIS_STATE.kinetic;
      var lv = Math.max(0, Math.min(6, parseInt(n, 10) || 0));
      return table[lv] || table[0];
    },
    axes: ASIFAH_AXIS_STATE,
    /** Index (GPI) meanings for L4-L6 -- see ASIFAH_INDEX_OVERRIDES. */
    indexOverrides: ASIFAH_INDEX_OVERRIDES,
    /** The ladder as the current page reads it (index-aware). */
    forPage: function () { return pageLadder(); }
  };

  /** Pages that actually carry levels. Mission/privacy/index get no rail.
      Dec 21 2026: stability pages carry no levels or scores (they provide
      information; rhetoric pages analyze it), so they get no ladder rail. */
  function pageHasLevels(file) {
    if (/^(index|mission|privacy)\.html$/.test(file)) return false;
    if (isStabilityPage(file)) return false;
    var known = REGION_DASHBOARDS.concat(GLOBAL_TRACKERS, REGIONAL_RHETORIC)
      .some(function (item) { return item[0].toLowerCase() === file; });
    return known || isRhetoricPage(file);
  }

  function ladderRailHtml() {
    var rungs = pageLadder().map(function (r) {
      return '<div class="asifah-ladder-rung">' +
        '<span class="asifah-ladder-chip" style="background:' + r.color + ';">L' + r.level + '</span>' +
        '<span class="asifah-ladder-text">' +
          '<span class="asifah-ladder-label">' + r.label + '</span>' +
          '<span class="asifah-ladder-gloss">' + r.gloss + '</span>' +
        '</span></div>';
    }).join('');

    // The axis note. Without it the rail quietly asserts that L4 means
    // coercion on a humanitarian axis, which would frame a famine as a
    // security problem -- a framing the platform should not make by default.
    var axisRows = [
      ['Kinetic',      ASIFAH_AXIS_STATE.kinetic[4]],
      ['Humanitarian', ASIFAH_AXIS_STATE.humanitarian[4]],
      ['Economic',     ASIFAH_AXIS_STATE.economic[4]],
      ['Diplomatic',   ASIFAH_AXIS_STATE.diplomatic[4]],
      ['Governance',   ASIFAH_AXIS_STATE.governance[4]]
    ].map(function (p) {
      return '<div class="asifah-ladder-axis-row"><strong>' + p[0] + '</strong>' + p[1] + '</div>';
    }).join('');

    return '<button type="button" class="asifah-ladder-toggle" aria-label="Collapse the escalation guide">' +
             '<span class="asifah-ladder-toggle-icon">&rsaquo;</span>' +
           '</button>' +
           '<div class="asifah-ladder-body">' +
             '<div class="asifah-ladder-title">' +
               (isIndexPage() ? 'How to read the index' : 'How to read levels') + '</div>' +
             rungs +
             (isIndexPage()
               ? '<div class="asifah-ladder-axis">' +
                   '<div class="asifah-ladder-axis-title">Why the index differs</div>' +
                   '<div class="asifah-ladder-axis-note">Rhetoric pages grade how intense a theatre is. ' +
                   'This index scores whether the WORLD is getting worse: a long war with nothing new ' +
                   'added reads L4 here while its own page stays L5. Severity there, motion here.</div>' +
                 '</div>'
               : '') +
             '<div class="asifah-ladder-axis">' +
               '<div class="asifah-ladder-axis-title">L4 by pressure axis</div>' + axisRows +
               '<div class="asifah-ladder-axis-note">The ladder scores intensity. What a level ' +
               'MEANS depends on which axis it sits on.</div>' +
             '</div>' +
             '<div class="asifah-ladder-foot">Levels are convergence indicators from publicly ' +
             'observable signals — not event counts and not predictions.</div>' +
           '</div>';
  }

  function ensureLadderRail() {
    var file = currentFile();
    if (!pageHasLevels(file)) return;
    // Nov 1 2026: a page that does not (yet) speak the L0-L6 ladder opts out with
    // <body data-asifah-ladder="off"> -- a rail beside "probability %" cards
    // would contradict them. Remove the attribute once the page speaks levels.
    if (document.body.getAttribute('data-asifah-ladder') === 'off') return;
    if (document.getElementById('asifahLadderRail')) return;

    var rail = document.createElement('aside');
    rail.id = 'asifahLadderRail';
    rail.className = 'asifah-ladder-rail';
    rail.innerHTML = ladderRailHtml();
    document.body.appendChild(rail);
    document.body.classList.add('asifah-ladder-active');

    // Open by default, collapse remembered. A collapsed-by-default rail is
    // invisible to a first-time reader, which defeats it; an always-open one
    // nags the regular. Open-then-remember serves both.
    var open = true;
    try {
      var saved = localStorage.getItem(LADDER_KEY);
      if (saved === 'closed') open = false;
    } catch (e) { /* private mode: fall back to open */ }

    function apply() {
      rail.classList.toggle('collapsed', !open);
      document.body.classList.toggle('asifah-ladder-collapsed', !open);
      var btn = rail.querySelector('.asifah-ladder-toggle');
      if (btn) btn.setAttribute('aria-label',
        (open ? 'Collapse' : 'Expand') + ' the escalation guide');
    }
    apply();

    // ── Vertical alignment (Oct 3 2026) ──────────────────────────────
    // The rail was pinned to the viewport top while the left sidebar sits
    // inside a centred container BELOW the page header, so "HOW TO READ
    // LEVELS" floated above "DASHBOARDS" by the height of the header.
    //
    // WE ALIGN TEXT TO TEXT, NOT BOX TO BOX. The left sidebar is transparent
    // -- no background, no border -- so its box edge is invisible, and lining
    // the two boxes up left the title low by the height of the rail's own
    // padding. The rail is a bordered card, so its card edge has to sit
    // slightly ABOVE the sidebar's notional top for the two labels to read as
    // level. Both offsets are MEASURED at runtime rather than hardcoded, so a
    // page with a different header height or nav padding still lands square.
    //
    //   alignLadderRail()  "HOW TO READ LEVELS"  level with  "DASHBOARDS"
    //   tuneLadderGap()    the first rung        level with  the first nav button
    //
    // SCROLL -- stated accurately, because the first version of this comment
    // got it wrong and a test caught it. The sidebar does NOT stick on these
    // pages. It declares `position: sticky; top: 20px`, but it is the tallest
    // child of its flex row, so its containing block is exactly its own
    // height and sticky has zero travel; at ~990px it is also taller than
    // most viewports. It simply scrolls away. The rail tracks it on the way
    // up and then CLAMPS at 20px, so the guide is still on screen when you
    // are 1,200px down the page looking at an L4 chip -- which is when you
    // actually want it. A deliberate divergence, not an alignment bug.
    function railAnchor() {
      var nav = document.querySelector('.nav-sidebar, aside.sidebar, nav.sidebar');
      if (!nav) return null;
      return {
        nav:   nav,
        label: nav.querySelector('.nav-sidebar-label') || nav,
        btn:   nav.querySelector('.nav-btn, a, button')
      };
    }

    /** Vertical: put the rail's TITLE on the sidebar's LABEL, then keep the
        card inside the viewport. Re-measures on every call, so it stays
        correct after a font swap, a theme change or a collapse. */
    function alignLadderRail() {
      var a = railAnchor();
      if (!a) return;
      var title = rail.querySelector('.asifah-ladder-title');
      var railTop = rail.getBoundingClientRect().top;
      // Card edge -> title: border + padding. Zero while collapsed (the title
      // is hidden), and then box-top alignment is the only thing that means
      // anything anyway.
      var inner = (title && title.getBoundingClientRect().height)
        ? title.getBoundingClientRect().top - railTop
        : 0;
      var want = Math.max(20, Math.round(a.label.getBoundingClientRect().top - inner));
      rail.style.top = want + 'px';
      // The CSS max-height assumes top:20px. Once the rail sits lower than
      // that, the static cap lets a long rail run off the bottom of the
      // screen with no way to scroll to the footnote.
      rail.style.maxHeight = Math.max(160, window.innerHeight - want - 20) + 'px';
    }

    /** Then close the remaining gap so the first rung sits on the first nav
        button. Converges in one pass: the correction IS the measured delta. */
    function tuneLadderGap() {
      var a = railAnchor();
      if (!a || !a.btn) return;
      var title = rail.querySelector('.asifah-ladder-title');
      var rung = rail.querySelector('.asifah-ladder-rung');
      if (!title || !rung || !rung.getBoundingClientRect().height) return;
      var delta = a.btn.getBoundingClientRect().top - rung.getBoundingClientRect().top;
      if (Math.abs(delta) < 1) return;
      var cur = parseFloat(window.getComputedStyle(title).marginBottom) || 0;
      title.style.marginBottom = Math.max(0, Math.min(40, Math.round(cur + delta))) + 'px';
    }

    /** Horizontal: MEASURE the content column instead of trusting a constant.
     *
     *  The CSS computes `left` from --asifah-content-max, which carries a comment
     *  stating plainly that it must match the .container max-width on the pages,
     *  and that both are 1280. gpi.html's container is 1500. A page that widens
     *  its container therefore gets a rail positioned for a narrower one, and the
     *  guide lands ON TOP of the content it is supposed to annotate -- about
     *  200px inside the column at 1920 viewport width.
     *
     *  A documented coupling that nothing enforces is a comment, not a contract.
     *  The vertical alignment in this same file has always measured rather than
     *  assumed; the horizontal never did. It does now.
     */
    function placeLadderRailX() {
      var container = document.querySelector('.container, .page-container, main');
      if (!container) return;                 // no column to hug -- CSS stands
      var box = container.getBoundingClientRect();
      if (!box.width) return;
      var gap = 20;
      var railW = rail.getBoundingClientRect().width || 232;
      // Hug the content column's right edge, but never run off screen.
      var want = Math.min(box.right + gap, window.innerWidth - railW - gap);
      // Below the breakpoint the CSS hides the rail entirely; don't fight it.
      if (window.innerWidth <= 1199) { rail.style.left = ''; return; }
      if (rail.classList.contains('collapsed')) { rail.style.left = ''; return; }
      rail.style.left = Math.max(gap, Math.round(want)) + 'px';
    }

    function placeLadderRail() {
      alignLadderRail();
      tuneLadderGap();
      placeLadderRailX();
    }

    placeLadderRail();
    // Webfonts land after first paint and move both columns; re-measure once.
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(placeLadderRail).catch(function () {});
    }
    window.addEventListener('scroll', alignLadderRail, { passive: true });
    window.addEventListener('resize', placeLadderRail);

    rail.querySelector('.asifah-ladder-toggle').addEventListener('click', function () {
      open = !open;
      apply();
      // Collapsing hides the title, so the measured offsets change. Re-place
      // rather than leaving the card where the open layout had put it.
      placeLadderRail();
      try { localStorage.setItem(LADDER_KEY, open ? 'open' : 'closed'); } catch (e) {}
    });
  }

  /** Mobile: the rail folds into the existing drawer rather than becoming a
      second rail. A right rail at phone width is a bad time. */
  function ladderDrawerHtml() {
    if (!pageHasLevels(currentFile())) return '';
    return '<div class="nav-divider"></div>' +
           '<div class="nav-sidebar-label">' +
             (isIndexPage() ? 'How to read the index' : 'How to read levels') + '</div>' +
           pageLadder().map(function (r) {
             return '<div class="asifah-ladder-rung drawer">' +
               '<span class="asifah-ladder-chip" style="background:' + r.color + ';">L' + r.level + '</span>' +
               '<span class="asifah-ladder-text">' +
                 '<span class="asifah-ladder-label">' + r.label + '</span>' +
                 '<span class="asifah-ladder-gloss">' + r.gloss + '</span>' +
               '</span></div>';
           }).join('');
  }

  function lsGet(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function lsSet(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* private window */ } }

  function ensureTheme() {
    // v2: dark is the default. A visitor's own earlier choice is kept, but a
    // "light" that a PAGE wrote on its own (18 pages opened light) is not a
    // choice -- the one-time migration resets everyone to dark once.
    if (!lsGet(THEME_MIGRATION_KEY)) {
      lsSet(THEME_KEY, 'dark');
      LEGACY_THEME_KEYS.forEach(function (k) { lsSet(k, 'dark'); });
      lsSet(THEME_MIGRATION_KEY, '1');
    }
    var saved = lsGet(THEME_KEY) || 'dark';
    saved = saved === 'light' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', saved);
    document.body.setAttribute('data-theme', saved);
  }

  function setTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    document.body.setAttribute('data-theme', theme);
    lsSet(THEME_KEY, theme);
    markBarTones();
    setTimeout(markBarTones, 600);      // again after the pages' colour fades
    LEGACY_THEME_KEYS.forEach(function (k) { lsSet(k, theme); });   // page scripts read these
    document.body.classList.toggle('dark-mode', theme === 'dark');
    document.body.classList.toggle('light-mode', theme === 'light');
    var btn = document.querySelector('.asifah-theme-button');
    if (btn) {
      btn.setAttribute('aria-checked', theme === 'dark' ? 'true' : 'false');
      btn.setAttribute('aria-label', 'Theme: ' + theme + '. Switch to ' + (theme === 'dark' ? 'light' : 'dark') + ' mode');
    }
  }

  function toggleTheme() {
    var current = document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
    setTheme(current === 'dark' ? 'light' : 'dark');
  }

  function hide(el) { if (el) el.classList.add('asifah-legacy-control-hidden'); }

  function retireLanguages() {
    // v2: English everywhere. Switchers are hidden (not deleted, so no page
    // script breaks looking for them) and a saved non-English choice is reset.
    Array.prototype.slice.call(document.querySelectorAll(LANG_SELECTOR)).forEach(function (el) {
      if (!el.closest('.asifah-footer')) hide(el);
    });
    var langSaved = lsGet('asifah_lang') || lsGet('asifah-lang') || lsGet('lang');
    if (langSaved && langSaved !== 'en') {
      ['asifah_lang', 'asifah-lang', 'lang'].forEach(function (k) { lsSet(k, 'en'); });
      ['setLang', 'setLanguage', 'switchLanguage', 'applyLanguage'].some(function (fn) {
        if (typeof window[fn] === 'function') {
          try { window[fn]('en'); return true; } catch (e) { return false; }
        }
        return false;
      });
    }
    document.documentElement.setAttribute('lang', 'en');
    document.documentElement.setAttribute('dir', 'ltr');
  }

  function themePill() {
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'asifah-theme-button asf-theme-pill';
    b.setAttribute('role', 'switch');
    b.innerHTML = '<span class="asf-theme-opt asf-dark-opt"><span aria-hidden="true">🌙</span> Dark</span>' +
                  '<span class="asf-theme-opt asf-light-opt"><span aria-hidden="true">☀️</span> Light</span>';
    b.addEventListener('click', toggleTheme);
    return b;
  }

  function isEmptyBox(el) {
    if (!el || el.nodeType !== 1) return false;
    if (el.classList.contains('asifah-legacy-control-hidden')) return false;
    var live = function (x) { return !x.closest('.asifah-legacy-control-hidden'); };
    var txt = Array.prototype.slice.call(el.querySelectorAll('*')).filter(live).some(function (x) {
      return Array.prototype.some.call(x.childNodes, function (c) { return c.nodeType === 3 && c.nodeValue.trim(); });
    }) || Array.prototype.some.call(el.childNodes, function (c) { return c.nodeType === 3 && c.nodeValue.trim(); });
    if (txt) return false;
    return !Array.prototype.slice.call(el.querySelectorAll('img, svg, canvas, input, select, iframe, video, button')).some(live);
  }

  function ensureHeader() {
    var file = currentFile();
    var header = document.querySelector('header, .header');
    if (!header || header.querySelector('.asf-hdr-grid')) return;
    header.classList.add('asifah-standard-header', 'asf-hdr');

    // Legacy theme controls and mobile menus (as before)
    // Legacy theme controls ANYWHERE on the page (some sat above or beside the header)
    Array.prototype.slice.call(document.querySelectorAll('.theme-row, .theme-toggle, .toggle-switch, .toggle-container, .toggle-label, .theme-btn, #themeToggle, .theme-switch, .theme-control, .theme-label, .theme-toggle-wrap, .theme-switcher')).forEach(function (el) {
      if (!el.classList.contains('asifah-theme-button') && !el.closest('.asifah-theme-button')) hide(el);
    });
    Array.prototype.slice.call(header.querySelectorAll('.mobile-menu-btn, .menu-toggle, .mobile-hamburger, .hamburger, .hamburger-btn')).forEach(function (el) {
      if (!el.classList.contains('asifah-mobile-menu-btn')) hide(el);
    });
    Array.prototype.slice.call(header.querySelectorAll('.asifah-theme-button')).forEach(function (el) {
      el.parentNode.removeChild(el);                         // v1 button: replaced by the pill
    });

    // Logo: the page's own, or ours. Ring and white padding are removed in CSS.
    var logo = header.querySelector('.header-logo img, img.header-logo, .asifah-standard-logo, .logo-container img, .logo img, img');
    if (!logo) {
      logo = document.createElement('img');
      logo.src = LOGO_URL;
    }
    logo.alt = 'Asifah Analytics';
    logo.classList.add('asifah-standard-logo', 'asf-hdr-logo');

    // Back: one rule for every page (rhetoric -> stability -> region -> home).
    // A page can keep its own target with data-asifah-keep-href on the link.
    var back = header.querySelector('.back-link, .home-btn, .asifah-standard-back, .back-btn, .back-button, a.home-link');
    if (!back) {
      back = document.createElement('a');
    }
    if (!back.hasAttribute('data-asifah-keep-href')) {
      var bt = backTarget(file);
      back.setAttribute('href', bt[0]);
      back.textContent = '← ' + bt[1];
      if (isRhetoricPage(file) && / Stability$/.test(bt[1])) {     // a phone has room for "← Stability" only
        back.innerHTML = '← <span class="asf-back-name"></span>Stability';
        back.querySelector('.asf-back-name').textContent = bt[1].replace(/Stability$/, '');
        back.setAttribute('aria-label', 'Back to ' + bt[1]);
        back.removeAttribute('data-i18n');                         // Greenland's own script put the long label back
      }
    }
    back.classList.add('asifah-standard-back', 'asf-hdr-back');

    var grid = document.createElement('div');
    grid.className = 'asf-hdr-grid';
    var left = document.createElement('div'); left.className = 'asf-hdr-left';
    var center = document.createElement('div'); center.className = 'asf-hdr-center';
    var right = document.createElement('div'); right.className = 'asf-hdr-right';
    left.appendChild(logo);
    left.appendChild(back);
    while (header.firstChild) center.appendChild(header.firstChild);   // nodes MOVE: ids and listeners survive
    Array.prototype.slice.call(center.querySelectorAll('*')).reverse().forEach(function (el) {
      if (isEmptyBox(el) && el.parentNode === center) hide(el);
    });
    Array.prototype.slice.call(center.children).forEach(function (el) { if (isEmptyBox(el)) hide(el); });

    // Title: the page's h1, else its first heading-like element, else its file name.
    var title = center.querySelector('h1') || center.querySelector('.header-title, .page-title, .title, h2');
    if (!title) {
      title = document.createElement('h1');
      title.textContent = labelForFile(file);
      center.insertBefore(title, center.firstChild);
    }
    if (/^\s*asifah analytics\s*$/i.test(title.textContent) && PAGE_TITLES[file] && file !== 'index.html') {
      title.textContent = PAGE_TITLES[file];
    }
    title.classList.add('asf-hdr-title');
    if (isRhetoricPage(file)) {
      // "HUNGARY" above "HUNGARY PRESSURE TRACKER": the flag is enough.
      var flag = center.querySelector('.header-flag');
      var name = flag ? flag.textContent.replace(/[^A-Za-z ]/g, '').trim() : '';
      if (name && flag !== title && title.textContent.toLowerCase().indexOf(name.toLowerCase()) >= 0) {
        flag.textContent = flag.textContent.replace(/[A-Za-z]/g, '').trim();
        if (!flag.textContent) hide(flag);
      }
      // One way back. The menu has Home and the regional pages.
      Array.prototype.slice.call(center.querySelectorAll('a.home-btn, a.back-link, a.back-btn, a.home-link')).forEach(function (a) {
        hide(a);
        if (isEmptyBox(a.parentNode) && a.parentNode !== center) hide(a.parentNode);
      });
    }
    right.appendChild(themePill());
    grid.appendChild(left); grid.appendChild(center); grid.appendChild(right);
    header.appendChild(grid);
  }

  // Jan 2 2027: on these long rhetoric pages the Refresh button was thousands of pixels down
  // (17,800 on Lebanon's, on a phone). It now sits in the header, as on the other pages.
  var SCAN_ROW = ['armenia', 'azerbaijan', 'belarus', 'cyprus', 'dprk', 'greece', 'india', 'iran', 'iraq', 'israel',
                  'kazakhstan', 'lebanon', 'libya', 'moldova', 'oman', 'poland', 'russia', 'somalia', 'sudan', 'syria',
                  'turkey', 'ukraine', 'yemen'];
  // These 12 pages had no Refresh button. They get the same one, in the same place.
  var NEW_BUTTON = ['burkina_faso', 'car', 'cote_d_ivoire', 'drc', 'egypt', 'ghana', 'hungary', 'japan', 'mali',
                    'mozambique', 'niger', 'rwanda'];
  function ensureScanRow() {
    var file = currentFile(), slug = countrySlug(file);
    var add = NEW_BUTTON.indexOf(slug) >= 0;
    if (!isRhetoricPage(file) || (!add && SCAN_ROW.indexOf(slug) < 0) || document.querySelector('.asf-scan-row')) return;
    var button = document.querySelector('#scanBtn, #refreshBtn');
    var center = document.querySelector('.asf-hdr .asf-hdr-center');
    if (!button && add) {
      button = document.createElement('button');
      button.type = 'button';
      button.id = 'refreshBtn';
      button.textContent = '⟳ Refresh';
    }
    if (!button || !center) return;
    var row = document.createElement('div');
    row.className = 'asf-scan-row';
    center.appendChild(row);
    row.appendChild(button);
  }

  // Jan 2 2027: the Refresh button (resources/scan-refresh.js) and readable light-theme text on the rhetoric pages.
  function ensureRhetoricHelpers() {
    try {
      if (!/^rhetoric-/.test(currentFile())) return;
      var me = document.querySelector('script[src*="asifah-standard-shell.js"]');
      var base = me ? me.getAttribute('src').replace(/asifah-standard-shell\.js.*$/, '') : 'resources/';
      var files = ['readable-ink.js?v=1.0.0'];                       // light theme: pale text gets a darker shade
      if (isRhetoricPage(currentFile()) && !document.querySelector('script[src*="scan-refresh.js"]')) files.push('scan-refresh.js?v=1.1.1');
      files.forEach(function (f) {
        var sc = document.createElement('script');
        sc.src = base + f;
        document.head.appendChild(sc);
      });
    } catch (e) { /* the page's own button still works */ }
  }

  // Source headlines keep their own language and script: right-to-left text
  // reads right-to-left, and the browser's translate leaves it alone.
  var FOREIGN_RX = /[֐-ࣿיִ-﷿ﹰ-﻿Ѐ-ӿ぀-ヿ㐀-鿿가-힯]/;
  function markSourceScripts(root) {
    if (!root || !document.createTreeWalker) return;
    var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null, false);
    var n, el;
    while ((n = w.nextNode())) {
      el = n.parentElement;
      if (!el || el.hasAttribute('data-asf-src') || !FOREIGN_RX.test(n.nodeValue)) continue;
      if (/^(SCRIPT|STYLE|TEXTAREA)$/.test(el.tagName)) continue;
      el.setAttribute('data-asf-src', '1');
      if (!el.hasAttribute('dir')) el.setAttribute('dir', 'auto');
      el.setAttribute('translate', 'no');
      el.classList.add('notranslate');
    }
  }
  // ── v2.0.2 (Nov 6 2026) Travel-warning banners fold on phones ──────────
  // The Worldwide Caution banner filled the whole first phone screen. On
  // narrow screens it now lands as ONE line ("⚠️ Worldwide Caution · U.S.
  // State Dept · Read ▾"); a tap opens the full text. Desktop is unchanged and
  // the banner is never removed -- it is public guidance, kept on purpose.
  // Banners are found by their text (each page built its own markup), and
  // pages that inject the banner later are caught by the observer below.
  var PHONE_MQ = '(max-width: 700px)';
  // v2.0.3: country advisories fold too (U.S. "Travel Advisory", UK FCDO).
  // Rhetoric-tracker banners do not match and stay open.
  var WARN_TITLE_RX = /worldwide\s+caution|travel\s+advisory|foreign,?\s+commonwealth|\bFCDO\b|travel\s+advice/i;
  function esc(x) { return String(x == null ? '' : x).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
  function bannerLabel(title, box) {
    // Dec 24 2026: read the banner without this bar's own label, so a level that
    // loads later (or changes) replaces the old one.
    var all = Array.prototype.map.call(box.childNodes, function (n) {
      return n.classList && n.classList.contains('asf-wwc-bar') ? '' : (n.textContent || '');
    }).join(' ');
    var lvl = all.match(/level\s*([1-4])\b/i);
    var who = /foreign,?\s+commonwealth|fcdo|travel\s+advice/i.test(title) ? 'UK FCDO' : 'U.S. State Dept';
    var what;
    if (/worldwide\s+caution/i.test(title)) what = 'Worldwide Caution';
    else {
      var m = title.match(/[\u2014\-:]\s*([^\u2014\-:]*?(travel advisory|travel advice))/i);
      what = (m ? m[1] : 'Travel advisory').replace(/\s+/g, ' ').trim();
      // headings are often ALL CAPS: Title-case the country, keep "travel advisory" plain
      what = what.toLowerCase().replace(/(^|[\s(\-])([^\s(\-])/g, function (m0, sp, ch) { return sp + ch.toUpperCase(); })
                 .replace(/Travel (Advisory|Advice)/, function (m0, w) { return 'travel ' + w.toLowerCase(); });
    }
    return '\u26A0\uFE0F <b>' + esc(what) + '</b>' + (lvl && !/worldwide/i.test(title) ? ' \u00B7 Level ' + lvl[1] : '') + ' \u00B7 ' + who;
  }

  function foldCautionBanners() {
    if (!window.matchMedia || !window.matchMedia(PHONE_MQ).matches) return;
    var all = document.body.getElementsByTagName('*');
    for (var i = 0; i < all.length; i++) {
      var el = all[i];
      if (el.children.length > 2 || /^(SCRIPT|STYLE|BUTTON)$/.test(el.tagName)) continue;
      var t = el.textContent || '';
      if (t.length > 110 || !WARN_TITLE_RX.test(t)) continue;
      if (el.closest && el.closest('.target-card, .asf-tabs, .asifah-footer, header, .asf-ta, .asf-wwc-bar')) continue;   // card widgets and the shared advisory box stay as they are
      // climb to the banner box: the largest ancestor that is still just the banner
      var box = el, up = el.parentElement;
      while (up && up !== document.body && (up.textContent || '').length < 1400 &&
             !up.querySelector('.target-card, .asf-map, .nav-sidebar, header, .asf-ta')) {
        box = up; up = up.parentElement;
      }
      if (box === el) continue;
      if (box.hasAttribute('data-asf-wwc')) {
        // Dec 24 2026: live advisories fill in after the fold, so keep the label current.
        var lab = box.__asfTitle === el && box.querySelector('.asf-wwc-bar > span'), now = lab && bannerLabel(t, box);
        if (lab && box.__asfLabel !== now) { box.__asfLabel = now; lab.innerHTML = now; }
        continue;
      }
      box.setAttribute('data-asf-wwc', '1');
      box.__asfTitle = el;
      box.classList.add('asf-wwc', 'asf-wwc-folded');
      var bar = document.createElement('button');
      bar.type = 'button';
      bar.className = 'asf-wwc-bar';
      bar.setAttribute('aria-expanded', 'false');
      bar.innerHTML = '<span>' + bannerLabel(t, box) + '</span><span class="asf-wwc-go">Read \u25BE</span>';
      bar.addEventListener('click', (function (b, x) {
        return function (e) {
          e.preventDefault(); e.stopPropagation();
          var open = x.classList.toggle('asf-wwc-folded') === false;
          b.setAttribute('aria-expanded', open ? 'true' : 'false');
          b.querySelector('.asf-wwc-go').textContent = open ? 'Close \u25B4' : 'Read \u25BE';
        };
      })(bar, box));
      box.insertBefore(bar, box.firstChild);
    }
    markBarTones();
  }

  // ── v2.0.12 (Dec 27 2026) The folded bar has to read on its own banner ──
  // The bar's text was always white. That suits the solid red banners, but many
  // pages have a pale banner in the light theme, and there it was white on pink.
  // Measure what is behind the bar and pick dark or white text.
  function rgbaOf(str) {
    var m = String(str).match(/rgba?\(([^)]+)\)/i);
    if (!m) return null;
    var p = m[1].split(/[\s,\/]+/).filter(Boolean).map(parseFloat);
    return p.length < 3 || p.some(isNaN) ? null : [p[0], p[1], p[2], p.length > 3 ? p[3] : 1];
  }
  function over(top, base) {
    return [0, 1, 2].map(function (i) { return top[i] * top[3] + base[i] * (1 - top[3]); });
  }
  function colourBehind(el) {
    var layers = [], n = el, base = null, i;
    while (n && n.nodeType === 1 && !base) {
      var cs = window.getComputedStyle(n);
      var stops = String(cs.backgroundImage || '').indexOf('gradient') < 0 ? null : cs.backgroundImage.match(/rgba?\([^)]+\)/gi);
      if (stops) {
        var parsed = stops.map(rgbaOf).filter(Boolean);
        // the average stop, weighted by how solid each one is
        var a = parsed.reduce(function (t, c) { return t + c[3]; }, 0);
        if (a > 0) {
          var mix = [0, 1, 2].map(function (k) { return parsed.reduce(function (t, c) { return t + c[k] * c[3]; }, 0) / a; });
          mix.push(a / parsed.length);
          if (mix[3] > 0.98) base = mix; else layers.push(mix);
        }
      }
      var bg = !base && rgbaOf(cs.backgroundColor);
      if (bg && bg[3] > 0) { if (bg[3] > 0.98) base = bg; else layers.push(bg); }
      n = n.parentElement;
    }
    var col = base || [255, 255, 255];
    for (i = layers.length - 1; i >= 0; i--) col = over(layers[i], col);
    return col;
  }
  function markBarTones() {
    try {
      Array.prototype.forEach.call(document.querySelectorAll('.asf-wwc'), function (box) {
        var c = colourBehind(box).slice(0, 3).map(function (v) { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); });
        var lum = 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
        box.classList.toggle('asf-wwc-pale', lum > 0.24);
      });
    } catch (e) { /* the bar keeps its white text */ }
  }

  // ── v2.0.12 (Dec 27 2026) Headline lists name the outlet ───────────────
  // Some servers send the address of our own news search, or "GDELT/eng", as the
  // source of a story. The long address also made the phone page scroll sideways.
  // The outlet is in the story itself: Google News puts it at the end of the
  // headline, and every other link has the outlet's own address.
  var OUTLET_NAMES = {
    'aa.com.tr': 'Anadolu', 'aljazeera.com': 'Al Jazeera', 'allafrica.com': 'allAfrica', 'apnews.com': 'AP',
    'bbc.co.uk': 'BBC', 'bbc.com': 'BBC', 'bloomberg.com': 'Bloomberg', 'channelstv.com': 'Channels Television',
    'cnn.com': 'CNN', 'dailypost.ng': 'Daily Post', 'dailytrust.com': 'Daily Trust', 'dw.com': 'DW',
    'france24.com': 'France 24', 'ft.com': 'Financial Times', 'jpost.com': 'Jerusalem Post', 'lemonde.fr': 'Le Monde',
    'nytimes.com': 'New York Times', 'premiumtimesng.com': 'Premium Times', 'punchng.com': 'Punch', 'reuters.com': 'Reuters',
    'rfi.fr': 'RFI', 'theguardian.com': 'The Guardian', 'thesun.ng': 'The Sun Nigeria', 'thisdaylive.com': 'ThisDay',
    'timesofisrael.com': 'Times of Israel', 'vanguardngr.com': 'Vanguard', 'washingtonpost.com': 'Washington Post',
    'xinhuanet.com': 'Xinhua'
  };
  var RAW_SOURCE_RX = /https?:\/\/\S+|\bnews\.google\.com\b|\bGDELT\/[\w.\-]+(?::[^\u00B7\u2022\u2014|]*)?|\S*(?:\+OR\+|%22)\S*/i;
  var SOURCE_SPOTS = '[class*="source"], [class*="-src"], .article-meta, .articles-meta, .article-list-item, .actor-article-row';
  function outletForHost(host) {
    host = String(host || '').toLowerCase().replace(/^(www|m|amp)\./, '');
    if (!host || /(^|\.)google\./.test(host) || /gdeltproject/.test(host)) return '';
    if (OUTLET_NAMES[host]) return OUTLET_NAMES[host];
    var two = host.split('.').slice(-2).join('.'), three = host.split('.').slice(-3).join('.');
    return OUTLET_NAMES[two] || OUTLET_NAMES[three] || host;
  }
  function outletOfStory(el, raw) {
    var dom = raw.match(/^GDELT\/([\w\-]+(?:\.[\w\-]+)+)/i);
    if (dom) return outletForHost(dom[1]);
    // the story's own link: in the same row, never from a neighbouring story
    var n = el, links = [], up = 0;
    while (n && up < 5) {
      links = Array.prototype.filter.call(n.querySelectorAll('a[href^="http"]'), function (a) { return (a.textContent || '').trim().length > 12; });
      if (n.tagName === 'A' && /^http/.test(n.getAttribute('href') || '')) links = [n];
      if (links.length) break;
      n = n.parentElement; up++;
    }
    if (links.length === 1) {
      var name = outletForHost(links[0].hostname);
      if (name) return name;
      var t = (links[0].textContent || '').replace(raw, '').trim().match(/\s[-\u2013\u2014]\s([^\u2013\u2014]{2,60})$/);
      if (t) return t[1].split(/\s-\s/).pop().trim();
    }
    if (/google/i.test(raw) || /\+OR\+|%22/i.test(raw)) return 'Google News';
    if (/^GDELT/i.test(raw)) return 'GDELT';
    var h = raw.match(/^https?:\/\/([^\/\s]+)/i);
    return (h && outletForHost(h[1])) || 'News report';
  }
  function nameOutlets(root) {
    if (!root || !root.querySelectorAll || !document.createTreeWalker) return;
    try {
      Array.prototype.forEach.call(root.querySelectorAll(SOURCE_SPOTS), function (spot) {
        if (!RAW_SOURCE_RX.test(spot.textContent || '')) return;
        var w = document.createTreeWalker(spot, NodeFilter.SHOW_TEXT, null, false), n, hits = [];
        while ((n = w.nextNode())) if (RAW_SOURCE_RX.test(n.nodeValue)) hits.push(n);
        hits.forEach(function (node) {
          var el = node.parentElement;
          if (!el || /^(SCRIPT|STYLE|TEXTAREA|CODE|PRE)$/.test(el.tagName)) return;
          // Headlines, posts and links keep their words: only a label that OPENS with
          // the address (or our search) is a source label.
          if (el.tagName === 'A') return;
          var raw = node.nodeValue.match(RAW_SOURCE_RX)[0];
          if (/^[^A-Za-z0-9%"+]*$/.test(node.nodeValue.slice(0, node.nodeValue.indexOf(raw))) === false) return;
          node.nodeValue = node.nodeValue.replace(raw, function () { return outletOfStory(el, raw) + (/\s$/.test(raw) ? ' ' : ''); });
        });
      });
    } catch (e) { /* the page keeps the text it had */ }
  }

  // ── v2.0.5 (Nov 6 2026) Phones: long pages open with deep sections folded ──
  // The GPI, Market Watch, Commodities, Military and the regional rhetoric hubs
  // were an endless scroll on a phone. On phones only, everything AFTER the
  // page's bottom line starts folded to its title bar (tap to open). Desktop
  // is unchanged. Two shapes:
  //   box  -- a card whose title sits inside it ([card, title, keep-visible])
  //   run  -- a heading followed by sibling content until the next heading
  var PHONE_FOLDS = [
    // (GPI: no folds since 2.0.6 -- its deep dives are tabs now, on every screen)
    { page: /(^|\/)market-watch\.html$/, box: [
        ['#fragilityCard', '.fragility-title'],
        ['[data-asifah-markets]', '.asf-mkt-head, .asf-mkt-title', '.asf-mkt-sowhat'],
        ['#repricingCard', '.fragility-title'],
        ['#globalStripBlock', '.region-heading'],
        ['.library-card', '.fragility-title'] ] },
    { page: /(^|\/)commodities\.html$/, run: '.section-header', box: [
        ['[data-asifah-markets]', '.asf-mkt-head, .asf-mkt-title', '.asf-mkt-sowhat'] ] },
    { page: /(^|\/)military\.html$/, run: '.section-header', box: [
        ['[data-asifah-markets]', '.asf-mkt-head, .asf-mkt-title', '.asf-mkt-sowhat'] ] },
    { page: /(^|\/)rhetoric-(africa|asia|europe|wha|index|me|middle-east)\.html$/, run: '.section-title', box: [
        ['#cvgCard', '.cvg-head, .cvg-title'],
        ['#silenceCard', ':scope > *:first-child'],
        ['#trajCard', ':scope > *:first-child'],
        ['[data-asifah-markets]', '.asf-mkt-head, .asf-mkt-title', '.asf-mkt-sowhat'] ] }
  ];
  function childOf(container, el) {
    while (el && el.parentElement !== container) el = el.parentElement;
    return el;
  }
  function pfMark(head, closed) {
    head.classList.add('asf-pf-head');
    var tag = head.querySelector(':scope > .asf-pf-tag');
    if (!tag) { tag = document.createElement('span'); tag.className = 'asf-pf-tag'; head.appendChild(tag); }
    tag.textContent = closed ? 'Open \u25BE' : 'Close \u25B4';
  }
  function foldBox(box, headSel, keepSel) {
    if (!box || !box.children.length) return;
    var head = null;
    try { head = box.querySelector(headSel); } catch (e) { head = null; }
    head = head && childOf(box, head);
    if (!head) return;
    var first = !box.hasAttribute('data-asf-pf');
    if (first) { box.setAttribute('data-asf-pf', 'box'); box.classList.add('asf-pf', 'asf-pf-closed'); }
    Array.prototype.forEach.call(box.querySelectorAll('.asf-pf-keep'), function (k) { k.classList.remove('asf-pf-keep'); });
    if (keepSel) {
      var keep = box.querySelector(keepSel);
      keep = keep && childOf(box, keep);
      if (keep && keep !== head) keep.classList.add('asf-pf-keep');
    }
    pfMark(head, box.classList.contains('asf-pf-closed'));
    if (first) {
      box.addEventListener('click', function (e) {
        var h = e.target.closest && e.target.closest('.asf-pf-head');
        if (!h || h.parentElement !== box) return;
        if (e.target.closest('a, button:not(.asf-pf-head), input, select, summary')) return;
        var closed = box.classList.toggle('asf-pf-closed');
        pfMark(h, closed);
      });
    }
  }
  function foldRuns(sel) {
    var heads = document.querySelectorAll(sel);
    Array.prototype.forEach.call(heads, function (h) {
      if (h.hasAttribute('data-asf-pf') || h.closest('.asf-pf')) return;
      var body = [], n = h.nextElementSibling;
      while (n && !n.matches(sel) && !/^(SCRIPT|STYLE|FOOTER)$/.test(n.tagName)) { body.push(n); n = n.nextElementSibling; }
      if (!body.length) return;
      h.setAttribute('data-asf-pf', 'run');
      h.classList.add('asf-pf-closed');
      body.forEach(function (b) { b.classList.add('asf-pf-body'); });
      pfMark(h, true);
      h.addEventListener('click', function (e) {
        if (e.target.closest('a, input, select')) return;
        var closed = h.classList.toggle('asf-pf-closed');
        body.forEach(function (b) { b.classList.toggle('asf-pf-open', !closed); });
        pfMark(h, closed);
      });
    });
  }
  function foldPhoneSections() {
    if (!window.matchMedia || !window.matchMedia(PHONE_MQ).matches) return;
    var path = location.pathname || '';
    PHONE_FOLDS.forEach(function (rule) {
      if (!rule.page.test(path)) return;
      (rule.box || []).forEach(function (b) {
        Array.prototype.forEach.call(document.querySelectorAll(b[0]), function (el) {
          if (el.closest('.asf-pf-body')) return;
          foldBox(el, b[1], b[2]);
        });
      });
      if (rule.run) foldRuns(rule.run);
    });
  }

  function watchSourceScripts() {
    markSourceScripts(document.body);
    nameOutlets(document.body);
    ensureWorldwideCaution();
    foldCautionBanners();
    foldPhoneSections();
    if (!window.MutationObserver) return;
    var pending = null;
    new MutationObserver(function () {
      if (pending) return;
      pending = setTimeout(function () { pending = null; markSourceScripts(document.body); nameOutlets(document.body); ensureWorldwideCaution(); foldCautionBanners(); foldPhoneSections(); }, 500);
    }).observe(document.body, { childList: true, subtree: true });
  }

  function ensureSidebar() {
    var html = canonicalNavHtml();
    var sidebars = Array.prototype.slice.call(document.querySelectorAll('.nav-sidebar'));
    if (sidebars.length) {
      sidebars.forEach(function (sidebar) {
        sidebar.innerHTML = html;
        sidebar.id = sidebar.id || 'navSidebar';
      });
      return;
    }

    // ── v (Oct 3 2026) DO NOT DOUBLE UP ──────────────────────────────
    // rhetoric-qatar.html carries <aside class="sidebar" id="navSidebar">
    // with page-specific links (Qatar Rhetoric / Qatar Stability) that the
    // canonical nav has no equivalent for. The old code matched only
    // '.nav-sidebar', found nothing, and injected a SECOND rail -- two
    // sidebars side by side, plus 230px of body padding squeezing a grid
    // that had already allocated 220px to the first one.
    //
    // A page with its own navigation is LEFT ALONE rather than overwritten.
    // Replacing bespoke links with the canonical set would silently delete
    // navigation the reader depends on, which is worse than a visual
    // inconsistency -- and unlike the inconsistency, nobody would notice.
    var bespoke = document.querySelector('#navSidebar, aside.sidebar, nav.sidebar');
    if (bespoke) {
        bespoke.classList.add('asifah-bespoke-sidebar');
        if (window.console && console.info) {
            console.info('[Asifah shell] Page has its own sidebar (' +
                (bespoke.className || bespoke.id) + ') -- canonical nav not ' +
                'injected. Rename its class to "nav-sidebar" to adopt the ' +
                'standard nav, but only if its links are already in it.');
        }
        return;
    }

    var sidebar = document.createElement('nav');
    sidebar.className = 'nav-sidebar asifah-injected-sidebar';
    sidebar.id = 'navSidebar';
    sidebar.innerHTML = html;
    document.body.insertBefore(sidebar, document.body.firstChild);
    document.body.classList.add('asifah-injected-sidebar-active');
  }

  function ensureMobileNav() {
    if (!document.getElementById('asifahMobileMenu')) {
      var button = document.createElement('button');
      button.type = 'button';
      button.id = 'asifahMobileMenu';
      button.className = 'asifah-mobile-menu-btn';
      button.setAttribute('aria-label', 'Open navigation');
      button.innerHTML = '&#9776;';
      document.body.appendChild(button);
    }

    if (!document.getElementById('asifahMobileBackdrop')) {
      var backdrop = document.createElement('div');
      backdrop.id = 'asifahMobileBackdrop';
      backdrop.className = 'asifah-mobile-backdrop';
      document.body.appendChild(backdrop);
    }

    if (!document.getElementById('asifahMobileDrawer')) {
      var drawer = document.createElement('div');
      drawer.id = 'asifahMobileDrawer';
      drawer.className = 'asifah-mobile-drawer';
      drawer.innerHTML = '<button type="button" class="asifah-mobile-drawer-close" aria-label="Close navigation">&times;</button>' +
        '<div class="asifah-mobile-drawer-title">Asifah Navigation</div>' +
        canonicalNavHtml() + ladderDrawerHtml();
      document.body.appendChild(drawer);
    }

    var menu = document.getElementById('asifahMobileMenu');
    var backdropEl = document.getElementById('asifahMobileBackdrop');
    var drawerEl = document.getElementById('asifahMobileDrawer');
    var close = drawerEl.querySelector('.asifah-mobile-drawer-close');

    function open() {
      drawerEl.classList.add('open');
      backdropEl.classList.add('open');
    }
    function closeDrawer() {
      drawerEl.classList.remove('open');
      backdropEl.classList.remove('open');
    }

    menu.addEventListener('click', open);
    backdropEl.addEventListener('click', closeDrawer);
    close.addEventListener('click', closeDrawer);
    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape') closeDrawer();
    });
  }

  // SOCIALS (Nov 1 2026) -- one list, every page. Add/remove a row here only.
  var SOCIALS = [
    ['https://www.instagram.com/asifahanalytics/', 'Instagram', '@AsifahAnalytics', 'ig'],
    ['https://x.com/AsifahAnalytics', 'X', '@AsifahAnalytics', 'x']
  ];

  function socialsHtml() {
    return '<div class="asifah-footer-socials" aria-label="Follow Asifah Analytics">' +
      SOCIALS.map(function (s) {
        return '<a href="' + s[0] + '" target="_blank" rel="noopener" class="asifah-footer-social ' + s[3] + '">' +
          '<span class="asifah-footer-social-net">' + s[1] + '</span> ' + s[2] + '</a>';
      }).join('') +
      '</div>';
  }

  function footerHtml() {
    return '<div class="asifah-footer-title">Asifah Analytics</div>' +
      '<div class="asifah-footer-sources">Open-source intelligence dashboard built from public reporting, official releases, market and commodity data, humanitarian feeds, aviation notices, and regional social-source mirrors where available.</div>' +
      '<div class="asifah-footer-pills">' +
      '<a href="https://www.buymeacoffee.com/asifahanalytics" target="_blank" rel="noopener" class="asifah-footer-pill bmc">Buy Me a Coffee</a>' +
      '<a href="mailto:asifahanalytics@gmail.com" class="asifah-footer-pill contact">Contact Asifah</a>' +
      '</div>' +
      socialsHtml() +
      '<div class="asifah-footer-translate">Reading in another language? Your browser can translate this page. Source headlines stay in their original language.</div>' +
      '<div class="asifah-footer-disclaimer">Asifah Analytics is an open-source OSINT platform. Levels and the Pressure Index are convergence indicators based on publicly observable signals, not operational guidance or predictions of action.</div>' +
      '<div class="asifah-footer-links">' +
      '<a href="mission.html">Mission Statement</a>' +
      '<a href="privacy.html">Privacy Policy</a>' +
      '<a href="index.html">Home</a>' +
      '</div>';
  }

  function ensureFooter() {
    var footer = document.querySelector('footer.asifah-footer');
    if (!footer) {
      footer = document.querySelector('footer, .page-footer');
    }
    if (!footer) {
      footer = document.createElement('footer');
      document.body.appendChild(footer);
    }
    footer.className = 'asifah-footer';
    // Jan 1 2027: 51 pages kept an old inline style on <footer> (a 900px strip with bigger
    // padding). The shared stylesheet sets the size and the colours, so the inline style goes.
    footer.removeAttribute('style');
    // Nov 1 2026: a page may contribute its own block (methodology, sources, disclaimer)
    // with <section data-asifah-footer-extra>. It is moved INTO the shared footer, above
    // the standard content, so a page has one footer instead of two stacked boxes.
    var extra = document.querySelector('[data-asifah-footer-extra]');
    footer.innerHTML = footerHtml();
    if (extra) {
      extra.classList.add('asifah-footer-extra');
      footer.insertBefore(extra, footer.firstChild);
    }
    // On a phone the stylesheet sizes the footer from the screen. A few pages sit a little
    // to one side, so the footer moves back to the middle.
    function centre() {
      footer.style.removeProperty('--asf-foot-shift');
      if (!window.matchMedia || !window.matchMedia('(max-width: 700px)').matches) return;
      var r = footer.getBoundingClientRect();
      var off = Math.round(document.documentElement.clientWidth / 2 - (r.left + r.width / 2));
      if (r.width && off) footer.style.setProperty('--asf-foot-shift', off + 'px');
    }
    centre();
    window.addEventListener('load', centre);
    window.addEventListener('resize', centre);
  }

  // ── v2.0.3 (Nov 6 2026) One canonical logo watermark ────────────────────
  // Pages had grown five watermark recipes (a .watermark div, the logo in
  // body::before, body::after or the body background), some hue-rotated to
  // orange, some showing the logo's white square backing, all different
  // sizes. Now: the shell hides whichever one a page has and draws ONE:
  // cyan, circle-cropped (no white edge), same size and strength everywhere.
  // Regional pages keep their bespoke *_on_fire artwork and get no logo.
  var LOGO_URL = 'https://raw.githubusercontent.com/Asifah-Analytics-C-A-V-E/asifah-analytics/refs/heads/main/Asifah_Analytics_1_25_26_V1_LOGO.png';
  function ensureWatermark() {
    var b = document.body;
    if (!window.getComputedStyle || b.hasAttribute('data-asifah-no-watermark')) return;
    var bodyBg = getComputedStyle(b).backgroundImage || '';
    if (/on_fire/i.test(bodyBg)) return;                       // regional artwork pages
    if (/LOGO\.png/i.test(bodyBg)) b.classList.add('asf-wm-off-body');
    if (/LOGO\.png/i.test(getComputedStyle(b, '::before').backgroundImage || '')) b.classList.add('asf-wm-off-before');
    if (/LOGO\.png/i.test(getComputedStyle(b, '::after').backgroundImage || '')) b.classList.add('asf-wm-off-after');
    b.classList.add('asf-wm');
    if (!document.querySelector('.asf-wm-logo')) {
      var wm = document.createElement('div');
      wm.className = 'asf-wm-logo';
      wm.setAttribute('aria-hidden', 'true');
      wm.style.backgroundImage = "url('" + LOGO_URL + "')";
      b.insertBefore(wm, b.firstChild);
    }
  }

  function init() {
    document.body.classList.add('asifah-standardized');
    if (isRhetoricPage(currentFile())) document.body.classList.add('asf-rhetoric');
    ensureWatermark();
    ensureTheme();
    retireLanguages();
    ensureWorldwideCaution();
    ensureHeader();
    ensureScanRow();
    ensureSidebar();
    ensureMobileNav();
    ensureLadderRail();
    ensureFooter();
    setTheme(document.documentElement.getAttribute('data-theme') === 'light' ? 'light' : 'dark');
    watchSourceScripts();
    ensureWorldClock();
    ensureShockWatch();
    ensureRhetoricHelpers();
    ensureRuleMarks();
    ensureCartoKey();
    document.documentElement.setAttribute('data-asifah-shell', SHELL_VERSION);
  }

  /* v2.0.8 (Dec 5 2026): CARTO basemaps now need a key. Most pages build their
     maps with a bare cartocdn URL and show "API key required" tiles. Instead of
     editing every page, the shell:
       1. fetches the key once from the ME backend (/api/config/map, which reads
          the CARTO_API_KEY env var on Render) and keeps it for the browser session;
       2. teaches Leaflet to add ?key= to any basemaps.cartocdn.com tile URL that
          does not already carry one (military.html / philippines-stability.html
          already do it themselves and are left alone);
       3. redraws any CARTO layer that was drawn before the key arrived.
     If the backend is asleep or unreachable, maps render exactly as before.
     The key is never written into this public repo. */
  function ensureCartoKey() {
    var KEY_URL = 'https://asifah-backend.onrender.com/api/config/map';
    var CACHE = 'asifah-carto-key';
    var key = null, layers = [], tries = 0;
    try { key = sessionStorage.getItem(CACHE) || null; } catch (e) { key = null; }

    function isCarto(u) { return /basemaps\.cartocdn\.com/.test(u || ''); }

    // CARTO's keyed format (carto.com/basemaps, Dec 2026):
    //   https://basemaps.cartocdn.com/rastertiles/<style>/{z}/{x}/{y}{r}.png?key=KEY
    // Our pages were written for the old free format:
    //   https://{a|b|c|d}.basemaps.cartocdn.com/<style>/{z}/{x}/{y}{r}.png
    // Rewrite host and path to the documented form, then add the key once.
    function keyed(u) {
      if (!isCarto(u)) return u;
      var out = u.replace(/^https?:\/\/(?:[a-d]\.)?basemaps\.cartocdn\.com\/(?!rastertiles\/)/,
                          'https://basemaps.cartocdn.com/rastertiles/')
                 .replace(/^https?:\/\/[a-d]\.basemaps\.cartocdn\.com\//, 'https://basemaps.cartocdn.com/');
      if (key && !/[?&]key=/.test(out)) out += (out.indexOf('?') >= 0 ? '&' : '?') + 'key=' + encodeURIComponent(key);
      return out;
    }

    function patch() {
      var L = window.L;
      if (!L || !L.TileLayer || !L.TileLayer.prototype) {
        if (++tries < 40) setTimeout(patch, 250);   // Leaflet may load late; give up after 10s
        return;
      }
      var proto = L.TileLayer.prototype;
      if (proto.__asifahCarto) return;
      proto.__asifahCarto = true;
      var orig = proto.getTileUrl;
      proto.getTileUrl = function (coords) {
        var u = orig.call(this, coords);
        if (!isCarto(u)) return u;
        if (/[?&]key=/.test(u)) return keyed(u);          // page added its own key: fix the path only
        if (layers.indexOf(this) < 0) layers.push(this);
        return key ? keyed(u) : u;                        // no key yet: leave as-is, redraw later
      };
      if (!key) fetchKey();
    }

    function fetchKey() {
      if (!window.fetch) return;
      fetch(KEY_URL).then(function (r) { return r.ok ? r.json() : null; })
        .then(function (cfg) {
          if (!cfg || !cfg.carto_key) return;
          key = cfg.carto_key;
          try { sessionStorage.setItem(CACHE, key); } catch (e) { /* private mode */ }
          layers.forEach(function (lyr) { try { lyr.redraw(); } catch (e) { /* layer gone */ } });
          rekeyVisibleTiles();
        })
        .catch(function () { /* backend asleep: maps stay as they were */ });
    }

    // The shell loads with `defer`, so most pages have ALREADY drawn their map by
    // the time it runs. The prototype patch covers every future tile (pan/zoom);
    // tiles already on screen are re-pointed at the keyed URL here.
    function rekeyVisibleTiles() {
      if (!key) return;
      var imgs = document.querySelectorAll('img.leaflet-tile');
      for (var i = 0; i < imgs.length; i++) {
        var src = imgs[i].getAttribute('src') || '';
        if (isCarto(src)) {
          var k = keyed(src);
          if (k !== src) imgs[i].src = k;
        }
      }
    }

    try { patch(); if (key) rekeyVisibleTiles(); } catch (e) { /* maps are optional */ }
  }

  /* v2.0.7 (Dec 5 2026): world-clock strip, hub pages only. The clock lives in
     its own file (resources/asifah-world-clock.js), loaded from the same folder
     as this shell, so a broken clock can never break the shell. */
  // ── v2.0.9 (Dec 5 2026) ONE Worldwide Caution for the whole site ───────
  // 83 pages carried their own hand-typed copy of the State Department's
  // Worldwide Caution, and they had drifted from February to October text.
  // This is now the ONLY copy. When State issues a new alert: paste the new
  // sentences into `text`, change `issued`, `label` and `verified`, and every
  // page follows. Sentences are quoted verbatim from the alert (an excerpt --
  // the full alert, with its actions to take, is one click away).
  // Country travel advisories are NOT touched: they are per-country.
  var WORLDWIDE_CAUTION = {
    issued:   '2026-07-22',
    label:    'Security Alert, 22 July 2026',
    verified: '2026-12-05',          // the day we last checked travel.state.gov
    recheckDays: 90,                 // after this, the banner says "re-check due"
    text: 'The Department of State advises Americans worldwide to exercise increased caution. ' +
          'Due to heightened tensions in the Middle East, the security environment remains complex with the ' +
          'potential for unforeseen escalation. Americans outside the Middle East should reconsider travel to and ' +
          'through the region. U.S. diplomatic facilities, including outside the Middle East, have been targeted. ' +
          'Iran and groups supportive of Iran may target other U.S. interests overseas or at locations associated ' +
          'with the United States and Americans throughout the world, including U.S. businesses and other institutions.',
    url: 'https://travel.state.gov/en/international-travel/travel-advisories/global-events/worldwide-caution.html'
  };
  var WWC_TITLE_RX = /worldwide\s+caution/i;
  function wwcFmt(iso) {
    var M = ['January','February','March','April','May','June','July','August','September','October','November','December'];
    var p = String(iso).split('-');
    return (+p[2]) + ' ' + M[(+p[1]) - 1] + ' ' + p[0];
  }
  function wwcStale() {
    var v = Date.parse(WORLDWIDE_CAUTION.verified + 'T00:00:00Z');
    return isFinite(v) && (Date.now() - v) > WORLDWIDE_CAUTION.recheckDays * 86400000;
  }
  function wwcSourceLine() {
    return 'Source: travel.state.gov · ' + WORLDWIDE_CAUTION.label + ' (excerpt) · verified ' +
           wwcFmt(WORLDWIDE_CAUTION.verified) + (wwcStale() ? ' · RE-CHECK DUE' : '');
  }
  function ensureWorldwideCaution() {
    try {
      var all = document.body.getElementsByTagName('*'), titles = [];
      for (var i = 0; i < all.length; i++) {
        var el = all[i];
        if (/^(SCRIPT|STYLE|BUTTON|A|NAV|HEADER|FOOTER)$/.test(el.tagName) || el.children.length > 2) continue;
        var t = el.textContent || '';
        if (t.length > 110 || !WWC_TITLE_RX.test(t)) continue;
        if (el.closest && el.closest('.asf-wwc-bar, header, .asifah-footer, .nav-sidebar, [data-ww-caution]')) continue;
        // deepest match only: skip a wrapper whose child also carries the title
        var deeper = false;
        for (var c = 0; c < el.children.length; c++) if (WWC_TITLE_RX.test(el.children[c].textContent || '')) deeper = true;
        if (!deeper) titles.push(el);
      }
      titles.forEach(function (T) {
        // the banner box: nearest ancestor (5 levels) holding a Worldwide Caution link
        var box = T.parentElement, n = 0;
        while (box && box !== document.body && n < 5 && !box.querySelector('a[href*="worldwide-caution"]')) { box = box.parentElement; n++; }
        if (!box || box === document.body || !box.querySelector('a[href*="worldwide-caution"]')) return;
        box.setAttribute('data-ww-box', '1');
        // the body text: an explicit hook, else the first text block after the title
        var body = box.querySelector('#wwBody, [data-ww-caution="body"], .ww-caution-body');
        if (!body) {
          var els = box.getElementsByTagName('*'), passed = false;
          for (var j = 0; j < els.length; j++) {
            var e = els[j];
            if (e === T) { passed = true; continue; }
            if (!passed || e.contains(T) || T.contains(e)) continue;
            if (/^(A|BUTTON|SCRIPT|STYLE|BR|B|STRONG|EM|I)$/.test(e.tagName) || (e.closest && e.closest('a, button'))) continue;
            if (e.querySelector('div, p, h1, h2, h3, h4, a')) continue;
            var tx = (e.textContent || '').trim();
            if (tx.length < 30 || /^(source|last updated|updated)\b/i.test(tx)) continue;
            body = e; break;
          }
        }
        if (!body) return;
        var hadLink = !!body.querySelector('a[href*="worldwide-caution"]') || body.getAttribute('data-ww-link') === '1';
        var want = WORLDWIDE_CAUTION.text + (hadLink ? ' Read the full alert: travel.state.gov \u2197' : '');
        if ((body.textContent || '').trim() !== want) {
          body.textContent = WORLDWIDE_CAUTION.text;
          if (hadLink) {   // the body carried the page's only link to the alert: keep one
            body.setAttribute('data-ww-link', '1');
            body.appendChild(document.createTextNode(' Read the full alert: '));
            var ln = document.createElement('a');
            ln.href = WORLDWIDE_CAUTION.url; ln.target = '_blank'; ln.rel = 'noopener';
            ln.className = 'ww-caution-link'; ln.textContent = 'travel.state.gov \u2197';
            body.appendChild(ln);
          }
        }
        body.setAttribute('data-ww-caution', 'body');
        body.removeAttribute('data-i18n'); body.removeAttribute('data-i18n-html');
        body.setAttribute('lang', 'en');
        // the date / source line: an explicit hook, a "Source: ... Last updated" line, or a new one
        var date = box.querySelector('#wwDate, [data-ww-caution="date"]');
        if (!date) {
          var cands = box.getElementsByTagName('*');
          for (var k = 0; k < cands.length; k++) {
            var d = cands[k];
            if (d === body || d.children.length || d.closest('a, button')) continue;
            if (/^\s*(source:|last updated|updated\b)/i.test(d.textContent || '')) { date = d; break; }
          }
        }
        if (date && date.id === 'wwDate') {
          date.textContent = WORLDWIDE_CAUTION.label;
        } else {
          if (!date) {
            date = document.createElement('div');
            date.style.cssText = 'font-size:10px;margin-top:6px;opacity:0.85;letter-spacing:0.5px;';
            body.parentNode.insertBefore(date, body.nextSibling);
          }
          if (date.textContent !== wwcSourceLine()) date.textContent = wwcSourceLine();
        }
        date.setAttribute('data-ww-caution', 'date');
        Array.prototype.forEach.call(box.querySelectorAll('a[href*="worldwide-caution"]'), function (a) {
          if (a.getAttribute('href') !== WORLDWIDE_CAUTION.url) a.setAttribute('href', WORLDWIDE_CAUTION.url);
        });
      });
    } catch (e) { /* the page's own banner stays as written */ }
  }
  window.AsifahWorldwideCaution = WORLDWIDE_CAUTION;

  // Dec 24 2026: shade the days a scoring rule changed on the history charts.
  function ensureRuleMarks() {
    try {
      if (!document.getElementById('historyChart') || window.__asifahRuleMarks) return;
      var me = document.querySelector('script[src*="asifah-standard-shell.js"]');
      var base = me ? me.getAttribute('src').replace(/asifah-standard-shell\.js.*$/, '') : 'resources/';
      var sc = document.createElement('script');
      sc.src = base + 'asifah-rule-marks.js?v=1';
      sc.defer = true;
      document.head.appendChild(sc);
    } catch (e) { /* the marks are optional */ }
  }

  function ensureWorldClock() {
    try {
      var page = (location.pathname.split('/').pop() || '').toLowerCase();
      var hubs = ['middle-east.html', 'africa.html', 'asia.html', 'europe.html', 'wha.html'];
      if (hubs.indexOf(page) < 0 || window.__asifahWorldClock) return;
      var me = document.querySelector('script[src*="asifah-standard-shell.js"]');
      var base = me ? me.getAttribute('src').replace(/asifah-standard-shell\.js.*$/, '') : 'resources/';
      var sc = document.createElement('script');
      sc.src = base + 'asifah-world-clock.js';
      sc.defer = true;
      document.head.appendChild(sc);
    } catch (e) { /* the clock is optional */ }
  }

  // Dec 27 2026: one line when the world suddenly looks at a country (country,
  // regional and GPI pages). The file itself decides whether a page qualifies.
  function ensureShockWatch() {
    try {
      if (window.__asifahShockWatch) return;
      var me = document.querySelector('script[src*="asifah-standard-shell.js"]');
      var base = me ? me.getAttribute('src').replace(/asifah-standard-shell\.js.*$/, '') : 'resources/';
      var sc = document.createElement('script');
      sc.src = base + 'shock-watch.js?v=8';
      sc.defer = true;
      document.head.appendChild(sc);
    } catch (e) { /* the line is optional */ }
  }

  // Dec 23 2026: "Country X is at L3, which means ... because ..." below the
  // page header, on rhetoric-<country>.html pages. Loaded right away (not at
  // init) so it can hear the page's own data request.
  (function ensureLevelExplainer() {
    try {
      var page = (location.pathname.split('/').pop() || '').toLowerCase();
      if (!/^rhetoric-[a-z_]+\.html$/.test(page) || window.__asifahLevelExplainer) return;
      var me = document.querySelector('script[src*="asifah-standard-shell.js"]');
      var base = me ? me.getAttribute('src').replace(/asifah-standard-shell\.js.*$/, '') : 'resources/';
      var sc = document.createElement('script');
      sc.src = base + 'asifah-level-explainer.js?v=5';
      document.head.appendChild(sc);
    } catch (e) { /* the explainer is optional */ }
  })();

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
