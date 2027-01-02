/* Asifah Analytics -- SHORT RHETORIC PAGE, the script  v1.0.0  (Jan 1 2027)
 *
 * Site owner's rule, Jan 1 2027: the Bottom Line and the So What lead every rhetoric page. This file fills one
 * layout for the country pages that share a tracker engine, so a fix here reaches all of them:
 *     level + Bottom Line, So What, the groups, then folds (resources/page-folds.js).
 *
 * The page carries the text that people wrote (the rules, the question, the meaning of each line).
 * This file writes only what the tracker sends. A part whose element is not on the page is skipped.
 *
 *     ShortRhetoric.start({
 *       endpoint: 'https://asifah-africa-backend.onrender.com/api/rhetoric/ethiopia',
 *       name: 'Ethiopia',  id: 'ethiopia',  continent: 'For Africa',
 *       rest: 'Ethiopia rests at L3 while either of its two wars goes on.',
 *       spreads: true,                      // the region and world text says what COULD follow, so the label says "if it spreads"
 *       region: /^Migrants/, watch: /^US trade/   // optional: which So What sentence of the tracker belongs in which row
 *     });
 *
 * It moves no level and it makes no reading of its own: every sentence is the tracker's or the page's.
 */
(function () {
  'use strict';
  if (window.ShortRhetoric) return;
  var WORD = ['Monitoring', 'Rhetoric', 'Warning', 'Confrontation', 'Coercion', 'Active Conflict', 'Active Conflict'];
  var NAMED = ['low', 'normal', 'elevated', 'high', 'surge'];
  var TAG = { BREACHED: 'CROSSED', APPROACHING: 'ONE OUTLET', REPORTED: 'ONE OUTLET', RUMOUR: 'RUMOR', WATCHING: 'WATCHING', ACTIVE: 'ACTIVE' };
  var cfg = {}, d = null, wheels = null, goods = null;

  // ── small helpers ──
  const el = id => document.getElementById(id);
  const put = (id, html) => { const e = el(id); if (e) e.innerHTML = html; return !!e; };
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const em = s => String(s == null ? '' : s).replace(/\s+(?:--|\u2014)\s+/g, ', ').replace(/\s+/g, ' ').trim();
  const cap = s => String(s || '').replace(/^./, c => c.toUpperCase());
  const stop = s => em(s).replace(/[.\s]*$/, '').replace(/([^?!”"])$/, '$1.').replace(/([”"])$/, '$1.');
  // A sentence that follows a label starts small. Only these words do: a name that is not in the list keeps its capital.
  const SMALL = /^(?:A|An|Another|The|This|That|These|Those|Each|Every|Any|No|None|One|Two|Three|Four|Five|Several|Some|Many|Most|More|Few|Both|Other|Tens|Part|Shared|New|Large|It|Its|If|When|Where|There|They|In|On|At|By|For|From|After|Before|With|As|About|Access|Aid|Ambassadors|Armed|Armies|Attacks|Calls|Chrome|Civilians|Coca|Commanders|Courts|Crime|Dams|Drones|Exporters|Exports|Factories|Farms|Fighting|Gangs|Governments|Groups|Leaders|Migrants|Mines|Money|People|Police|Race|Rare|Reports|Riots|Soldiers|State|Troops|Unrest|Who|Workers)\b(?!’s|'s)/;
  const low = s => SMALL.test(s || '') ? s.replace(/^./, c => c.toLowerCase()) : String(s || '');
  const the = s => em(s).replace(/^The /, 'the ');
  const andList = a => a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1];
  const sentences = t => em(t).split(/(?<=[.?!][”"]?)(?<!\bU\.S\.)\s+(?=[A-Z\u00c0-\u00dd“"])/).filter(Boolean);
  const count = (n, one, many) => n + ' ' + (n === 1 ? one : many || one + 's');
  // The Africa trackers send L0 to L6. The Western Hemisphere engine names its steps: low, normal, elevated, high, surge.
  const num = x => { const i = NAMED.indexOf(x); if (i >= 0) return i; const n = parseInt(String(x == null ? 0 : x).replace(/^L/i, ''), 10); return isNaN(n) ? 0 : Math.max(0, Math.min(6, n)); };
  const pill = x => '<span class="sr-pill sr-l' + num(x) + '">' + (NAMED.includes(x) ? cap(x) : 'L' + num(x)) + '</span>';
  const https = u => /^https?:\/\//i.test(u || '');
  const link = (u, t) => https(u) ? '<a href="' + esc(u) + '" target="_blank" rel="noopener">' + esc(em(t)) + '</a>' : esc(em(t));
  const item = i => i && i.title ? link(i.url, i.title) + (i.source || i.outlet ? ' (' + esc(i.outlet || i.source) + ')' : '') : '';
  const date = v => { const t = new Date(/^\d{4}-\d\d-\d\d$/.test(v || '') ? v + 'T12:00:00Z' : v); return isNaN(t) ? '' : t.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' }); };
  const row = (b, html) => '<li class="so-what-item"><span class="so-what-bullet" aria-hidden="true">▸</span><span>' + (b ? '<strong>' + esc(b) + ':</strong> ' : '') + html + '</span></li>';
  const more = (title, html) => html ? '<details class="sr-more"><summary><span class="sr-n">' + title + '</span></summary><div class="sr-b">' + html + '</div></details>' : '';
  const plainName = s => em(s).replace(/^(?:[\u{1F1E6}-\u{1F1FF}]{2}\s*)?/u, '').replace(new RegExp('^' + cfg.name + ': '), '');
  const fold = (id, o) => { if (el(id)) AsifahFolds.set(id, o); };
  const level = () => num(d.theatre_level);

  // ── what the tracker sent ──
  const reds = () => d.red_line_rows || (Array.isArray(d.red_lines) ? d.red_lines : []);
  const events = () => (d.tripwires_global || []).filter(t => t.grade === 'corroborated' && !t.green).sort((a, b) => num(b.severity) - num(a.severity));
  const ripples = () => d.ripple_lines || [];
  const actors = () => d.actor_summaries || {};
  const live = () => { const all = (d.so_what || []).filter(b => !b.standing), own = all.filter(b => !/^There is more news than usual/.test(b.bullet || '')); return (own.length ? own : all).map(b => em(b.bullet)); };
  const EndsAt = /^L\d (?:ends|stays)\b/;
  const lasts = () => { const s = sentences((d.level_hold || {}).line), i = s.findIndex(x => EndsAt.test(x)); return i < 0 ? '' : s.slice(i).filter((x, n) => !n || /^The newest report/.test(x)).join(' '); };
  // What the strongest line means at home, in the region, on the continent and in the world.
  function reach() {
    const A = actors(), map = d.ripple_map;
    if (map) {
      const id = ((d.ripples_lit || [])[0] || {}).actor || (events()[0] || {}).actor || Object.keys(map).sort((a, b) => num((A[b] || {}).level) - num((A[a] || {}).level))[0], m = map[id] || {};
      return { home: m.country, region: m.region, continent: m.continent, world: m.globe };
    }
    const top = level() >= 3 && Object.values(A).filter(a => a.meaning && num(a.level) >= level())[0], m = top ? top.meaning : ripples().filter(r => r.lit)[0] || ripples()[0] || {};
    return { home: m[cfg.id], region: m.region, continent: m.africa, world: m.world };
  }

  // ── the top: level, Bottom Line, So What ──
  function renderTop() {
    const ex = d.level_explainer || {}, n = level(), s = em(ex.sentence), why = s.match(/\bbecause (.+?)\.(?=\s|$)/);
    const blank = ex.no_reading, word = WORD[n];
    const box = el('srLevel'); box.hidden = false;
    box.innerHTML = blank ? '<span>Level</span><b>?</b><span>No reading</span>' : '<span>Level</span><b class="sr-l' + n + '">L' + n + '</b><span>' + esc(word) + '</span>';
    const lead = blank || !s ? s || 'The level was read, but the reason was not.'
      : why && !/^the strongest reporting is/.test(why[1]) ? cfg.name + ' is at L' + n + ', a “' + word.toLowerCase() + '” posture, because ' + why[1] + '.' : s;
    const rest = lead === s || !why ? [] : sentences(s.slice(why.index + why[0].length));
    const ev = events().slice(0, 3).map(t => t.plain);
    const news = ev.length ? ['This week, two or more outlets report ' + andList(ev) + '.'] : ripples().filter(r => r.lit && r.plain).slice(0, 2).map(r => stop(r.plain));
    put('srBluf', '<p class="sr-lead">' + esc(lead) + '</p><p>' + esc(rest.concat(news).join(' ')) + '</p>');

    const L = live(), r = reach(), used = [];
    const take = re => { const i = re ? L.findIndex((b, k) => k && re.test(b)) : -1; if (i > 0) used.push(i); return i > 0 ? L[i] : ''; };
    const first = sentences(L[0] || ''), isWatch = x => /^Watch\b/.test(x);
    const home = first.filter((x, i) => !EndsAt.test(x) && !(first.findIndex(isWatch) >= 0 && i >= first.findIndex(isWatch)));
    const region = take(cfg.region) || r.region;
    let watch = first.slice(Math.max(0, first.findIndex(isWatch) < 0 ? first.length : first.findIndex(isWatch))).join(' ').replace(/^Watch (?:for )?/, '');
    const next = take(cfg.watch) || L.filter((b, i) => i && !used.includes(i))[0] || '';
    watch = [watch, next, lasts()].filter(Boolean).join(' ');
    if (!cfg.spreads && r.home && r.home !== '--' && home.join(' ').length < 130) home.push(stop(r.home));
    const far = cfg.spreads ? ', if it spreads' : '';
    const rows = [['For ' + cfg.name, home.join(' ')], ['For the region' + (cfg.region && region !== r.region ? '' : far), region], [(cfg.continent || 'For the continent') + far, r.continent], ['For the world' + far, r.world], ['What to watch', watch]]
      .filter(x => x[1] && x[1] !== '--');
    put('srSoList', rows.map(x => row(x[0], esc(low(stop(x[1]))))).join(''));
    if (el('srSoWhat')) el('srSoWhat').hidden = !rows.length;

    const V = d.vector_levels || {};
    put('srGroups', (d.vectors_meta || []).map(v => '<a class="sr-group" href="#who-' + esc(v.id) + '"><span>' + esc(v.name) + '</span>' + pill(V[v.id]) + '</a>').join(''));
    if (el('srGroupsTitle')) el('srGroupsTitle').hidden = !(d.vectors_meta || []).length;
    const t = new Date(d.last_updated || d.scanned_at || '');
    put('srUpdated', isNaN(t) ? '' : 'Updated ' + esc(t.toLocaleString('en-US', { dateStyle: 'medium', timeStyle: 'short' })));
    put('srStatus', d.pending || !d.total_articles_scanned ? 'The first scan has not finished. It takes 3 to 5 minutes after the server restarts.' : '');
  }

  // ── What Moves This Level ──
  const lineRow = l => '<div class="sr-line"><span class="sr-status-tag ' + esc(l.status) + '">' + esc(TAG[l.status] || l.status) + '</span><div><strong>' + esc(em(l.label)) + '</strong>' +
    (l.why ? '<div class="sr-why">' + esc(em(l.why)) + '</div>' : '') + ((l.items || []).filter(i => i.title || i.url).slice(0, 2).map(i => '<div class="sr-why">' + item(i) + '</div>').join('')) + '</div></div>';
  const calm = l => !['BREACHED', 'APPROACHING', 'ACTIVE', 'REPORTED'].includes(l.status);
  function lineFold(title, rows, cls) {      // a small fold in the level fold; what is lit in it is named in its title
    if (!rows || !rows.length) return '';
    const lit = rows.filter(l => !calm(l)), sorted = lit.concat(rows.filter(calm));
    return more(esc(title) + '<small>' + esc(lit.length ? 'Reported: ' + andList(lit.map(l => low(em(l.label)))) + '.' : 'None is reported this week.') + '</small>', '<div class="' + (cls || '') + '">' + sorted.map(lineRow).join('') + '</div>');
  }
  function renderLevel() {
    if (!el('foldLevel')) return;
    const all = reds(), crossed = all.filter(l => l.status === 'BREACHED'), near = all.filter(l => l.status === 'APPROACHING'), rest = all.filter(l => !crossed.includes(l) && !near.includes(l));
    const h = d.level_hold || {}, act = (d.level_act || {}).item || (h.act || {}).item || h.item;
    put('srNow', '<strong>Right now:</strong> ' + esc(em(h.line || (d.level_explainer || {}).sentence || cfg.rest)) + (act && act.title ? ' The report: ' + item(act) + '.' : ''));
    put('srRed', crossed.concat(near).map(lineRow).join('') || '<p class="sr-p">No red line is crossed. A red line counts as crossed only when two or more separate outlets report it as a fact.</p>');
    const dates = d.dates || {}, ahead = (dates.items || []).filter(i => i.ahead);
    put('srLevelMore', (rest.length ? more('The other red lines (' + rest.length + ')<small>None of these is reported this week.</small>', rest.map(lineRow).join('')) : '') +
      lineFold('Early warnings', d.early_warnings, 'sr-early').replace('<small>', '<small>They do not move the level. ') + lineFold('Ways out', d.green_lines) +
      more('Dates ahead (' + ahead.length + ')<small>' + (ahead[0] ? esc('Next: ' + (ahead[0].vague || date(ahead[0].date)) + '.') : '') + '</small>', ahead.length ? ahead.map(i => '<p><strong>' + esc(i.vague || date(i.date)) + ':</strong> ' + esc(em(i.text)) + '</p>').join('') + '<p class="sr-note">Sources: ' + esc(em(dates.sources)) + '</p>' : ''));
    const line = [crossed.length ? 'Crossed: ' + andList(crossed.map(l => low(em(l.label)))) + '.' : ((d.level_explainer || {}).no_reading ? 'No fresh scan has read the red lines. ' : 'No red line is crossed. ') + cfg.rest, near.length ? 'One outlet only: ' + andList(near.map(l => low(em(l.label)))) + '.' : ''].filter(Boolean).join(' ');
    fold('foldLevel', { line: line, badge: crossed.length ? 'CROSSED' : near.length ? 'ONE OUTLET' : '', tone: crossed.length ? 'red' : 'orange', open: crossed.length > 0 });
  }

  // ── Who Is Pulling on the country: the wheel, and what a lit line means ──
  const HUB = { us: 'the United States', usa: 'the United States', united_states: 'the United States', uae: 'the UAE', isis: 'the Islamic State', islamic_state: 'the Islamic State', al_qaeda: 'al-Qaeda', dprk: 'North Korea', colombia_groups: 'armed groups in Colombia', hizballah: 'Hizballah' };
  const hubName = w => HUB[w.hub] || em(w.display || w.name || String(w.hub || '').replace(/_/g, ' ').replace(/\b[a-z]/g, c => c.toUpperCase()));
  function renderWheel() {
    if (!el('foldWheel')) return;
    const R = d ? ripples() : [], lit = R.filter(r => r.lit).map(r => ({ id: r.id, name: the(r.name), level: num(r.level) }));
    (wheels || []).forEach(w => (w.spokes || []).forEach(s => { if (s.country === cfg.id && s.state === 'lit' && !lit.some(x => x.id === w.hub)) lit.push({ id: w.hub, name: hubName(w), level: num(s.level) }); }));
    lit.sort((a, b) => b.level - a.level);
    if (d && R.length) put('srRipples', R.map(r => '<details class="sr-row"><summary><span aria-hidden="true">' + esc(r.icon || '▸') + '</span><span class="sr-n">' + esc(r.name) + '<small>' + (r.lit ? 'Lit. ' : 'Quiet. ') + esc(em(r.plain)) + '</small></span>' + pill(r.level) + '</summary><div class="sr-b">' +
      (item(r.item) ? '<p><strong>This week:</strong> ' + item(r.item) + '</p>' : '') + (cfg.spreads ? '<p><em>What it could set off</em></p>' : '') +
      [['For ' + cfg.name, r[cfg.id]], ['For the region', r.region], [cfg.continent, r.africa], ['For the world', r.world]].filter(x => x[1]).map(x => '<p><strong>' + esc(x[0]) + ':</strong> ' + esc(em(x[1])) + '</p>').join('') + '</div></details>').join(''));
    if (wheels || R.length) fold('foldWheel', { line: lit.length ? 'Lit this week: ' + andList(lit.map(x => x.name + ' (L' + x.level + ')')) + '.' : 'No line is lit this week.', badge: lit.length ? lit.length + ' LIT' : '', tone: lit.some(x => x.level >= 4) ? 'red' : 'orange' });
  }

  // ── What the country sells (butterfly chains): the card reads its own feed, this line repeats its answer ──
  function renderGoods() {
    const c = ((goods || {}).chains || [])[0]; if (!c) return;
    const by = s => (c.goods || []).filter(g => g.state === s).map(g => String(g.name || '').replace(/^./, c => c.toLowerCase())), cut = by('cut'), warn = by('warning'), quiet = by('quiet');
    fold('foldGoods', { line: c.state === 'unread' ? 'No scan has read this supply news yet.' : (cut.length ? 'The news reports a cut or a limit: ' + andList(cut) + '. ' : '') + (warn.length ? 'The news warns of a cut: ' + andList(warn) + '. ' : '') + (!cut.length && !warn.length ? 'No cut or threat is reported this week: ' + andList(quiet) + '.' : ''),
      badge: cut.length ? 'CUT' : warn.length ? 'WARNING' : '', tone: cut.length ? 'red' : 'orange' });
  }

  // ── parts that only some trackers send ──
  const PACE = { rising: ['RISING', 'RISING'], steady: ['USUAL PACE', ''], learning: ['NO PACE YET', ''], quiet: ['QUIET', ''] };
  function renderWords() {
    const P = d.word_patterns || [], C = d.claims || []; if (!el('foldWords') || !P.length) return;
    const up = P.filter(p => p.flag === 'rising');
    put('srWords', P.slice().sort((a, b) => (b.flag === 'rising') - (a.flag === 'rising') || b.count - a.count).map(p => '<div class="line-card"><div class="vector-name">' + esc(p.icon || '') + ' ' + esc(p.name) + ' <span class="sr-status-tag ' + (PACE[p.flag] || PACE.quiet)[1] + '">' + (PACE[p.flag] || PACE.quiet)[0] + '</span></div><p class="sr-p">' + esc(em(p.line)) + '</p>' +
      (p.statements || []).slice(0, 3).map(x => '<p class="sr-why">' + (x.who ? esc(cap(x.who)) + ': ' : '') + item(x) + '</p>').join('') + '<p class="sr-why"><strong>What a rise would mean:</strong> ' + esc(em(p.means)) + '</p><p class="sr-why">' + esc(em(p.watch)) + '</p></div>').join('') +
      (C.length ? '<h3 class="sr-sub">What each side claims this week</h3><p class="sr-note" style="margin:0 0 8px;">None of these claims sets the level.</p><ul class="so-what-list">' + C.map(c => row(cap(c.who), item(c.item))).join('') + '</ul>' : ''));
    fold('foldWords', { line: (up.length ? 'Rising: ' + andList(up.map(p => low(p.name))) + '. ' : '') + 'New statements this week: ' + P.slice().sort((a, b) => b.count - a.count).map(p => low(p.name) + ' ' + (p.count || 'none')).join('; ') + '.', badge: up.length ? 'RISING' : '', tone: 'orange' });
  }
  function renderBorder() {
    const B = (d.border_lines || []).slice().sort((a, b) => b.level - a.level); if (!el('foldBorder')) return;
    el('foldBorder').hidden = !B.length; if (!B.length) return;
    fold('foldBorder', { line: B.map(b => em(b.name).replace(/: /, ', ') + ': L' + num(b.level)).join('. ') + '.', badge: B[0].level >= 3 ? 'L' + B[0].level : '', tone: B[0].level >= 4 ? 'red' : 'orange' });
  }
  function renderMigration() {
    const m = d.migration; if (!m || !el('foldMigration')) return;
    let h = '<p class="sr-p"><strong>' + esc(em(m.now_line)) + '</strong> ' + pill(m.level) + '</p><ul class="so-what-list">';
    if (item(m.headline)) h += row('The latest report', item(m.headline) + '.');
    if (m.deadline) h += row(em(m.deadline.label), esc(em(m.deadline.why)));
    (m.record || []).forEach(c => { h += row(date(c.date), esc(em(c.text))); });
    h += row('What raises the level', 'attacks in several towns (L3), or attacks that drive out 10,000 or more people within a week (L4).');
    put('srMigration', h + '</ul><p class="sr-note">Sources: ' + esc(em(m.sources)) + ' Record as of ' + esc(date(m.as_of)) + '.</p>');
    fold('foldMigration', { line: em(m.now_line), badge: num(m.level) >= 3 ? 'L' + num(m.level) : '', tone: num(m.level) >= 4 ? 'red' : 'orange', open: num(m.level) >= 3 });
  }

  // ── In the News This Week ──
  const isEvent = s => !['actor_signal', 'theatre_read', 'convergence'].includes(s.type);
  function drift() {                         // China or the US: only some trackers send it, and only when it moves
    const a = d.alignment_drift; if (!a || !a.band) return '';
    return '<h3 class="sr-sub">China vs US: ' + esc(em(a.band)) + '</h3><p class="sr-p">' + esc(em(a.so_what_factor)) + '</p>' + ((a.leading_indicators || []).length ? '<ul class="so-what-list">' + a.leading_indicators.map(x => row('', esc(em(x)))).join('') + '</ul>' : '') + '<p class="sr-note">' + esc(em(a.disclaimer)) + '</p>';
  }
  function renderNews() {
    const S = d.top_signals || [], ev = S.filter(isEvent), A = Object.values(actors());
    const both = S.find(s => s.type === 'convergence');
    put('srNews', (ev.length ? ev.map(s => '<details class="sr-row"><summary><span class="sr-n">' + esc(cap(plainName(s.short_text))) + '</span>' + pill(s.level_name || s.level) + '</summary><div class="sr-b"><p>' + esc(em(s.long_text)) + '</p>' +
        (s.meaning && !em(s.long_text).includes(em(s.meaning).slice(0, 40)) ? '<p><strong>What it means:</strong> ' + esc(em(s.meaning)) + '</p>' : '') + (s.sources || []).map(x => '<p>' + item(x) + '</p>').join('') + '</div></details>').join('')
      : '<p class="sr-p">No event is reported as a fact this week. That does not mean calm.</p>') +
      '<h3 class="sr-sub">What the week means</h3><ul class="so-what-list">' + (d.so_what || []).map(b => row('', esc(em(b.bullet)))).join('') + '</ul>' + (both ? '<p class="sr-note">' + esc(em(both.long_text)) + '</p>' : '') + drift());
    const big = A.filter(a => a.article_count).sort((a, b) => b.article_count - a.article_count).slice(0, 3);
    fold('foldNews', { line: ev.length ? ev.slice(0, 2).map(s => stop(cap(plainName(s.short_text)))).join(' ') + (ev.length > 2 ? ' And ' + (ev.length - 2) + ' more.' : '') : big.length ? 'No event is reported as a fact. Most news: ' + andList(big.map(a => the(a.name))) + '.' : 'We read no articles this time. That does not mean calm.', badge: ev.length ? ev.length + (ev.length === 1 ? ' REPORT' : ' REPORTS') : '', tone: 'orange' });
  }

  // ── Who Is Talking ──
  // The engine repeats a standard opening on each busy line. The page says it once.
  const context = t => em(t).replace(/^Coverage of [\s\S]*? how serious it is\.\s*/, '');
  function renderWho() {
    if (!el('foldWho')) return;
    const A = actors(), V = d.vector_levels || {}, note = {}, open = {};
    (d.top_signals || []).forEach(s => { if (s.type === 'actor_signal' && s.actor) note[s.actor] = context(s.long_text); });
    document.querySelectorAll('#srWho details[open]').forEach(x => { open[x.id] = 1; });
    const one = id => {
      const a = A[id]; if (!a) return '';
      const trip = (a.tripwires || []).map(t => em(t.plain || String(t.id || '').replace(/_/g, ' ')) + (t.grade === 'corroborated' ? ' (two or more outlets)' : t.grade === 'rumint' ? ' (rumor)' : ' (one outlet)'));
      return '<details class="sr-row" id="actor-' + esc(id) + '"' + (open['actor-' + id] ? ' open' : '') + '><summary><span aria-hidden="true">' + esc(a.icon || '📊') + '</span><span class="sr-n">' + esc(a.name) + '<small>' + count(a.article_count || 0, 'story', 'stories') + ', ' + count(a.outlet_count || 0, 'outlet') + '. Usual: ' + (a.baseline || 0) + ' a week' + (trip.length ? '. Event: ' + esc(andList(trip)) : '') + '</small></span>' + pill(a.level) + '</summary><div class="sr-b">' +
        (a.plain ? '<p><strong>' + esc(stop(a.plain)) + '</strong></p>' : '') + '<p>' + esc(stop(a.role)) + '</p>' + (note[id] ? '<p>' + esc(note[id]) + '</p>' : '') +
        ((a.top_articles || []).map(x => '<p>' + link(x.url, x.title) + ' (' + esc(x.outlet || x.source || '') + ')</p>').join('') || '<p>We read no articles this time. That does not mean calm.</p>') + '</div></details>';
    };
    put('srWho', (d.vectors_meta || []).map(v => '<h3 class="sr-sub" id="who-' + esc(v.id) + '">' + esc(v.name) + ' ' + pill(V[v.id]) + '</h3>' + v.actors.map(one).join('')).join(''));
    const big = Object.values(A).filter(a => a.article_count).sort((a, b) => b.article_count - a.article_count).slice(0, 3);
    fold('foldWho', { line: big.length ? 'Most news: ' + big.map(a => the(a.name) + ' (' + a.article_count + ')').join('; ') + '. ' + count(Object.keys(A).length, 'line') + ' in all.' : 'We read no articles this time. That does not mean calm.' });
  }

  function renderHow() {
    const er = d.evidence_rules || {}, n = d.total_articles_scanned || 0;
    put('srScan', esc(em(d.executive_summary)));
    put('srCoverage', 'This scan read ' + n + ' articles about the country. It dropped ' + (er.stale_dropped || 0) + ' old ones and ' + (er.not_about_country || 0) + ' about other countries.' + (n < 30 ? ' That is thin coverage, so quiet does not mean calm.' : '') + (d.cached ? ' This is the saved reading.' : ''));
  }

  const PARTS = [renderTop, renderLevel, renderWords, renderBorder, renderMigration, renderWheel, renderNews, renderWho, renderHow];
  async function load(force) {
    const b = el('refreshBtn'); if (b) { b.disabled = true; b.textContent = '⟳ Loading...'; }
    let ok = false;
    try {
      const r = await fetch(force ? cfg.endpoint + '?refresh=true' : cfg.endpoint), j = await r.json();
      if (j && j.success) { d = j; ok = true; }
    } catch (e) { /* said below */ }
    if (ok) {
      PARTS.forEach(f => { try { f(); } catch (e) { console.warn('[short rhetoric]', f.name, e); } });      // one bad part never empties the page
      const h = location.hash && document.getElementById(location.hash.slice(1)); if (h && !force) window.dispatchEvent(new HashChangeEvent('hashchange'));
    } else {
      put('srStatus', 'The latest scan did not load. The server may be waking up. Try Refresh in a minute.');
      if (!d) put('srBluf', '<p>There is no reading to show yet. The rules and the background below do not need the scan.</p>');
    }
    if (b) { b.disabled = false; b.textContent = '⟳ Refresh'; }
  }

  function start(c) {
    cfg = c;
    const b = el('refreshBtn'); if (b) b.addEventListener('click', () => load(true));
    const bar = el('navSidebar'), back = el('sidebarBackdrop');
    const menu = on => { if (bar) bar.classList.toggle('open', on); if (back) back.classList.toggle('show', on); document.body.style.overflow = on ? 'hidden' : ''; };
    window.toggleSidebar = () => menu(!bar.classList.contains('open')); window.closeSidebar = () => menu(false);
    document.addEventListener('keydown', e => { if (e.key === 'Escape') menu(false); });
    load(false);
    // The wheel reads the global payload and the supply card reads its own feed. Their answers go in the fold lines.
    let n = 0; const wait = setInterval(() => {
      if (!wheels && window.AsifahCountryGpi) { const p = window.AsifahCountryGpi; wheels = []; p.then(g => { wheels = ((g || {}).convergence_panel || {}).resident_wheels || []; if (wheels.length) renderWheel(); }).catch(() => {}); }
      const card = document.querySelector('butterfly-chains'); if (!goods && card && card._data) { goods = card._data; renderGoods(); }
      if (++n > 90 || (wheels && (goods || !card))) clearInterval(wait);
    }, 1000);
  }
  window.ShortRhetoric = { start: start, show: () => load(false) };      // show: resources/scan-refresh.js draws a new scan with it
})();
