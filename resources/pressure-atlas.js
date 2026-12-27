// Pressure maps only. Render from the host's existing D3, geometry and read.
// Keep country attribution and comparisons separate from official index scores.
const G = window.AsifahGeo;
const esc = x => String(x ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const display = x => String(x || '').replace(/_/g,' ').replace(/\b\w/g,c=>c.toUpperCase());
const valid = x => x != null && x !== '' && Number.isInteger(+x) && +x >= 0 && +x <= 6;
const stamp = x => Number.isFinite(Date.parse(x)) ? new Date(x).toISOString().slice(0,16).replace('T',' ')+' UTC' : 'Time unavailable';
const modes = ['Pressure','Change','Convergence','Exposure','Coverage'];
const axes = ['kinetic','economic','diplomatic','humanitarian','governance'];
const colors = ['#77889b','#438cec','#edb842','#f58138','#ed5256','#a41e40','#922ad3'];
const levels = ['Monitoring','Rhetoric','Warning','Confrontation','Coercion','Active conflict','Red line breached'];
const stacks = ['#526b82','#1d5c69','#1a7d86','#1fa2a4','#4fc8c0','#a2efe2'];
const cache = new WeakMap();
let archive, ruleChanges=[];
function historyData(){
  if(!archive) archive=fetch('https://asifah-backend.onrender.com/api/gpi/history?days=9&view=map',{signal:AbortSignal.timeout(15000)})
    .then(r=>{if(!r.ok) throw Error('history'); return r.json()})
    .then(d=>{if(!Array.isArray(d.history)) throw Error('archive'); ruleChanges=Array.isArray(d.rules_changed)?d.rules_changed:[]; return d.history.filter(s=>Array.isArray(s.signals)&&/^\d{4}-\d\d-\d\d$/.test(s.date)).sort((a,b)=>b.date.localeCompare(a.date))})
    .catch(()=>{archive=null; return []});
  return archive;
}
// Compare the same archived field on both dates. A missing observation is never zero.
function compare(rows,days,axis){
  const latest=rows[0];
  if(!latest) return null;
  const target=new Date(Date.parse(latest.date)-days*86400000).toISOString().slice(0,10);
  const prior=rows.find(r=>r.date===target);
  if(!prior) return null;
  function peaks(row){
    const out={};
    for(const s of row.signals){
      if(!valid(s.level)||(axis!=='all'&&s.axis!==axis)) continue;
      for(const id of G.idsFor(s.theatre)){
        if(!out[id]||out[id].level<+s.level) out[id]={level:+s.level,label:s.label||display(s.category)};
      }
    }
    return out;
  }
  const old=peaks(prior), now=peaks(latest), changes={};
  for(const id of Object.keys(now)) if(old[id]) changes[id]={before:old[id],after:now[id],delta:now[id].level-old[id].level};
  // Days between the two readings on which a scoring rule changed.
  const since=Date.parse(prior.captured_at), until=Date.parse(latest.captured_at);
  const rules=[...new Set(ruleChanges.filter(r=>Date.parse(r.at)>since&&Date.parse(r.at)<=until)
    .map(r=>new Date(r.at).toLocaleDateString('en-US',{month:'short',day:'numeric',timeZone:'America/New_York'})))];
  return {changes,rules,dates:prior.date+' → '+latest.date,partial:[prior,latest].some(r=>r.completeness?.picture_complete!==true)};
}
function signals(data){
  const rows=new Map();
  for(const s of G.gpiSignals(data,'all')){
    if(!valid(s.level)||s.direction==='deescalation') continue;
    const ax=s.pressure_type||s.axis||'';
    const key=JSON.stringify([s.theatre,ax,s.category,s.level,s.short_text||s.headline||s.text||s.id]);
    const old=rows.get(key);
    rows.set(key,{...old,...s,pressure_type:ax,countries:[...new Set([...(old?.countries||[]),...(s.countries||[])])]});
  }
  return [...rows.values()];
}
function readings(data,all,axis){
  // Reuse the novelty gate. Do not promote indirect references via country_rollup.
  const rows=all.filter(s=>axis==='all'||s.pressure_type===axis);
  const records=G.countryLevels({level_gate:data?.level_gate,l6:data?.l6,_all_signals_raw:rows},'all');
  for(const r of Object.values(records)){r.direct=[];r.linked=[]}
  for(const s of rows){
    const subjects=new Set(G.idsFor(s.theatre));
    if(!subjects.size&&s.countries.length===1) G.idsFor(s.countries[0]).forEach(id=>subjects.add(id));
    const touched=new Set([...subjects,...G.allCountries(s).flatMap(k=>G.idsFor(k))]);
    for(const id of touched) if(records[id]) records[id][subjects.has(id)?'direct':'linked'].push(s);
  }
  return records;
}
// Dec 27 2026: the GPI's signal list keeps only the strongest few of each region, so
// Colombia, Haiti and Ukraine had no reading here. data.map_countries holds every tracked
// country: its own level, and its strongest signal per pressure type. An older GPI read
// does not have it, and then the map draws as before.
function withCountries(records,data,axis){
  const list=data?.map_countries;
  if(!list||typeof list!=='object')return records;
  const gate={level_gate:data.level_gate,l6:data.l6}, rows=[], own=[];
  for(const [k,c] of Object.entries(list)){
    if(!valid(c?.level))continue;
    own.push({country:k,max_level:+c.level,axes:[],signal_count:0});
    for(const [a,l] of Object.entries(c.axes||{})) if(axes.includes(a)&&valid(l)) rows.push({theatre:k,pressure_type:a,level:+l});
  }
  // The shared rules set both, so a long war reads L4 here as it does for a signal.
  const byType=G.countryLevels({...gate,_all_signals_raw:rows},'all'), byLevel=G.countryLevels({...gate,country_rollup:own},'all');
  const rec=id=>records[id]||(records[id]={level:-1,named:-1,axes:{},direct:[],linked:[]});
  for(const [id,b] of Object.entries(byType)){
    for(const [a,l] of Object.entries(b.axes)){
      if(axis!=='all'&&a!==axis)continue;
      const r=rec(id);
      if(!(r.axes[a]>=l))r.axes[a]=l;
      if(axis!=='all'&&l>r.level)r.level=l;
    }
  }
  for(const [k,c] of Object.entries(list)) for(const id of G.idsFor(k)){
    if(!byLevel[id])continue;
    const r=rec(id);
    // One pressure type is not the country's level, so only the full view uses it.
    r.country={level:byLevel[id].level,why:c.why||''};
    if(axis==='all'&&r.country.level>r.level){r.level=r.country.level;r.byCountry=true}
  }
  return records;
}
const css=`
.pa{--sea:#071728;--land:#21354a;--edge:#486079;--watched:#405974;--bright:#5eeaff;--soft:#b3c7db;--ink:#eff7ff;--line:#29445e;--plate:#10243a;--active:#17405a;--grid:#436882;color:var(--ink);font:14px/1.45 system-ui,sans-serif;container-type:inline-size;min-width:0;isolation:isolate}
[data-theme=light] .pa{--sea:#e5edf1;--land:#c5cfd6;--edge:#8398a6;--watched:#92aabb;--bright:#006479;--soft:#40586b;--ink:#102235;--line:#bccbd4;--plate:#fff;--active:#d8eef0;--grid:#94aebb}
.pa *{box-sizing:border-box}
.pa .pa-head,.pa .pa-tools,.pa .pa-legend,.pa .pa-links{display:flex;align-items:center;flex-wrap:wrap;gap:6px}
.pa .pa-head{justify-content:space-between;margin-bottom:10px}
.pa .pa-title{font:bold 21px Georgia,serif;letter-spacing:.3px;color:var(--ink)}
.pa .pa-small,.pa .pa-note{color:var(--soft);font-size:12px;line-height:1.55}
.pa .pa-note{margin:9px 0}
.pa button,.pa select,.pa a{color:var(--ink);background:var(--plate);border:1px solid var(--line);border-radius:7px;font:600 12px/1.25 system-ui;padding:8px 10px;cursor:pointer;text-decoration:none;min-height:36px;max-width:100%;letter-spacing:0;text-transform:none}
.pa button:hover,.pa a:hover,.pa button[aria-pressed=true]{border-color:var(--bright);color:var(--bright);background:var(--active)}
.pa :focus-visible{outline:2px solid var(--bright);outline-offset:2px}
.pa .pa-tools select{flex:1;min-width:135px}
.pa .pa-canvas{position:relative;overflow:hidden;border:1px solid var(--line);border-radius:10px;background:radial-gradient(ellipse at center,var(--plate),var(--sea) 83%)}
.pa .pa-canvas svg{display:block;width:100%;height:auto;margin:0;max-height:64vh;overflow:hidden;touch-action:pan-y;cursor:grab}
.pa .pa-canvas svg.zoomed{touch-action:none}
.pa .pa-country{stroke:var(--edge);stroke-width:.65;vector-effect:non-scaling-stroke;cursor:pointer}
.pa .pa-country:hover,.pa .pa-country.sel{stroke:var(--bright);stroke-width:2}
.pa .pa-country.sel{filter:drop-shadow(0 0 3px var(--bright))}
.pa .pa-pin{cursor:pointer}
.pa .pa-name{paint-order:stroke;stroke:var(--sea);stroke-width:3.5;fill:var(--ink);font:600 13px system-ui;pointer-events:none}
.pa .pa-legend{gap:6px 14px;font-size:12px;color:var(--soft);margin:10px 0}
.pa .pa-legend i{width:11px;height:11px;display:inline-block;border-radius:2px;margin-right:5px;vertical-align:-1px}
.pa .pa-detail{border-top:1px solid var(--line);padding-top:10px;overflow-wrap:anywhere}
.pa .pa-k{font:700 11px system-ui;letter-spacing:1.4px;color:var(--bright);text-transform:uppercase;margin:3px 0 9px}
.pa .pa-rank{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(161px,100%),1fr));gap:6px}
.pa .pa-rank button{text-align:left;border-left:3px solid var(--c);padding:9px}
.pa .pa-rank small{display:block;font:12px/1.4 system-ui;color:var(--soft);margin-top:5px}
.pa .pa-links{margin-top:8px}
.pa .pa-detail summary{cursor:pointer;font-weight:600;padding:6px 0}
.pa .pa-detail ul{padding-inline-start:18px;margin:4px 0;max-height:210px;overflow:auto}
.pa .pa-detail li{margin-bottom:6px}
.pa .pa-tip{position:absolute;pointer-events:none;max-width:245px;padding:7px 10px;background:#081727;color:white;border:1px solid #54d9f4;border-radius:6px;font-size:12px;z-index:3}
.pa .pa-focus{display:flex;gap:6px;flex-wrap:wrap;align-items:center;margin:7px 0}
.pa .pa-focus span{background:var(--active);border-radius:4px;font-size:12px;padding:4px 7px}
.pa .pa-rise{animation:pa-ring 2s ease-out 3;transform-box:fill-box;transform-origin:center;pointer-events:none}
@keyframes pa-ring{to{transform:scale(1.7);opacity:0}}
@media(prefers-reduced-motion:reduce){.pa .pa-rise{display:none}}
.pa:fullscreen,.pa.pa-expanded{background:var(--sea);overflow:auto;padding:16px;width:100%;height:100%;container-type:inline-size}
.pa.pa-expanded{position:fixed;inset:0;z-index:2147483600;overscroll-behavior:contain}
@container(min-width:1000px){.pa .pa-layout{display:grid;grid-template-columns:minmax(0,1fr) 275px;gap:16px}.pa .pa-detail{border:0;padding:0}.pa .pa-rank{grid-template-columns:1fr}}
@container(max-width:550px){.pa button,.pa select,.pa a{min-height:42px;padding:8px;font-size:12px}.pa .pa-tools{gap:4px}.pa .pa-rank{grid-template-columns:1fr}.pa .pa-canvas svg{min-height:174px}.pa .pa-detail.focused{position:sticky;bottom:0;background:var(--plate);border-radius:10px;padding:12px;max-height:43dvh;overflow:auto;box-shadow:0 -5px 14px #0002}}
`;

export function mount({el,world,data,axis='all',cfg,bluf,key='gpi',focus,lines={},lost=[]}){
  const d3=window.d3;
  if(!document.getElementById('pa-style')){
    const style=document.createElement('style');style.id='pa-style';style.textContent=css;document.head.append(style);
  }
  const previous=cache.get(el);
  previous?.cleanup();
  const state=previous?.state||{mode:!cfg&&axis==='all'?'Convergence':'Pressure',days:1,chosen:'',transform:d3.zoomIdentity};
  if(previous&&previous.axis!==axis) state.mode=!cfg&&axis==='all'?'Convergence':'Pressure';
  const root=previous?.root||document.createElement('section');
  const expanded=root.classList.contains('pa-expanded');
  root.className='pa'+(expanded?' pa-expanded':'');
  root.setAttribute('aria-label','Pressure atlas');
  const region=!!cfg;
  const time=stamp((bluf||data)?.generated_at);
  const countries=new Map(), local=new Map(), tracked=new Map();
  for(const r of Object.values(window.AsifahRegionGlance?.REGIONS||{})){
    for(const c of r.countries) if(c[0]!=null) tracked.set(+c[0],c);
  }
  for(const c of cfg?.countries||[]) if(c[0]!=null) local.set(+c[0],c);
  const all=signals(data), full=withCountries(readings(data,all,'all'),data,'all'), current=axis==='all'?full:withCountries(readings(data,all,axis),data,axis);
  const feats=window.topojson.feature(world,world.objects.countries).features.filter(f=>+f.id!==10);
  const mine=region?feats.filter(f=>local.has(+f.id)):feats;
  const box=cfg?.box;
  const frame=box?{type:'MultiPoint',coordinates:[...box,[box[0][0],box[1][1]],[box[1][0],box[0][1]],[(box[0][0]+box[1][0])/2,box[0][1]]]}:{type:'FeatureCollection',features:mine};
  const projection=(!region||cfg.projection==='naturalEarth'?d3.geoNaturalEarth1():d3.geoMercator()).fitExtent([[18,18],[942,region?(cfg.h||480)-18:470]],frame);
  const path=d3.geoPath(projection);
  const [[left,top],[right,bottom]]=path.bounds(frame);
  const x=left-15,y=top-15,w=right-left+30,h=bottom-top+30;
  const inside=([a,b])=>a>=x&&a<=x+w&&b>=y&&b<=y+h;
  const keyFor=f=>f.id==null?'':String(+f.id);
  const drawables=[];
  for(const f of feats){
    const id=keyFor(f),num=+id, c=local.get(num),t=c||tracked.get(num);
    const bounds=path.bounds(f);
    if(bounds[0][0]>x+w||bounds[1][0]<x||bounds[0][1]>y+h||bounds[1][1]<y)continue;
    const d=path(f); if(!d)continue;
    const pos=cfg?.labelAt?.[c?.[1]]?projection(cfg.labelAt[c[1]]):path.centroid(f);
    const active=id&&(!region||c||inside(pos));
    drawables.push({id:active?id:'',d});
    if(!active)continue;
    const rec=c&&bluf?.theatre_summary?.[c[1]], raw=rec?.level??rec?.threat_level;
    const own=valid(raw)?+raw:-1;
    const g=current[id],agg=full[id];
    const level=own>=0?own:g?.level??-1;
    const name=t?.[3]||f.properties.name;
    const vectors=Object.entries(agg?.axes||{}).filter(([k,v])=>axes.includes(k)&&v>=2);
    // Two shapes can share one id (Australia and tiny Ashmore and Cartier): keep the larger.
    if(countries.get(id)?.area>path.area(f))continue;
    countries.set(id,{id,name,c,t,level,own,rec,g,agg,vectors,pos,area:path.area(f),linked:g?.named??-1,
      context:region&&own<0,watched:!!(region?c:t),line:lines[c?.[1]]||''});
  }
  const places=G.placeLevels([...all.filter(s=>axis==='all'||s.pressure_type===axis),...(bluf?.top_signals||[])],data);
  const pins=new Map();
  for(const [k,r] of Object.entries(places)){
    const p=r.place,pos=projection(p.atBy?.[key]||p.at);
    if(!valid(r.level)||!pos)continue;
    let edge='';
    if(!inside(pos)){
      if(!p.edge?.includes(key))continue;
      edge=pos[1]>y+h?' ↓':pos[1]<y?' ↑':pos[0]<x?' ←':' →';
      pos[0]=Math.max(x+14,Math.min(x+w-14,pos[0]));pos[1]=Math.max(y+14,Math.min(y+h-14,pos[1]));
    }
    pins.set('p'+k,{id:'p'+k,name:p.label+edge,pos,level:r.level,texts:r.texts,pin:true});
  }
  root.innerHTML=`
  <div class="pa-head"><div><div class="pa-title">Where the pressure is</div><div class="pa-small">${esc(cfg?.label||(axis==='all'?'All vectors':display(axis)))} · ${time}</div></div><button data-do="expand">Expand map</button></div>
  <div class="pa-tools" role="group" aria-label="Map layer">${modes.map(m=>'<button data-mode="'+m+'">'+(m==='Convergence'?'Overlap':m)+'</button>').join('')}</div>
  <div class="pa-note"></div>
  <div class="pa-tools" style="margin-bottom:9px"><select aria-label="Find a country or strategic location"></select>
  <button data-do="minus" aria-label="Zoom out">−</button><button data-do="plus" aria-label="Zoom in">+</button><button data-do="reset">Reset</button>
  <select hidden aria-label="Comparison period" class="pa-days" style="max-width:125px"><option value="1">1 day</option><option value="7">7 days</option></select></div>
  <div class="pa-layout"><div><div class="pa-canvas"><svg viewBox="${x} ${y} ${w} ${h}" role="img" aria-label="Interactive pressure map. Use the location menu for keyboard selection.">
  <defs>${colors.map((color,i)=>'<pattern id="pa-'+key+i+'" patternUnits="userSpaceOnUse" width="6" height="6" patternTransform="rotate(45)"><rect width="6" height="6" fill="var(--land)"/><rect width="2.6" height="6" fill="'+color+'"/></pattern>').join('')}</defs>
  <g class="pa-geo"><path fill="none" stroke="var(--grid)" stroke-opacity=".3" stroke-width=".65" d="${path(d3.geoGraticule().step([15,15])())}"/>
  ${drawables.map(f=>'<path class="pa-country" data-id="'+f.id+'" d="'+f.d+'"/>').join('')}
  </g><g class="pa-marks"></g></svg><div hidden class="pa-tip"></div></div>
  <div class="pa-legend"></div><div class="pa-small">Select a location for evidence · Double-click to zoom · Drag when zoomed</div></div>
  <div class="pa-detail" aria-live="polite"></div></div>`;
  if(lost.length)console.info('Pressure atlas: cards with no map match',lost);
  const q=s=>root.querySelector(s), svg=d3.select(q('svg')),geo=q('.pa-geo'),marks=q('.pa-marks'),panel=q('.pa-detail'),menu=q('select'),tip=q('.pa-tip');
  const shapes=[...geo.querySelectorAll('[data-id]')];
  const entries=[...countries.values()];
  const lev=levels.slice();
  if(!region) lev.splice(0,7,'Monitoring','','','','','','Global shock');
  function globalLabel(r){
    if(r.byCountry)return 'L'+r.level+' '+levels[r.level];
    const top=Object.entries(r.axes).filter(([a,v])=>v===r.level&&axes.includes(a)).map(([a])=>display(a));
    return 'L'+r.level+' '+(top.join(' + ')||'pressure')+(r.sust&&r.level===4?' · sustained conflict':'');
  }
  // Always the shared L0-L6 word, as on the country cards, never a tracker's own label.
  const label=n=>'L'+n+' '+lev[n];
  const find=id=>countries.get(id)||pins.get(id);
  let comparison, ranked=[], visiblePins=false,disposed=false;
  function describe(r){
    const {level:l,linked:n,context,watched,g}=r;
    let fill='var(--land)',desc='No mapped signal',score=-1,mark='';
    if(r.pin)return {fill:colors[l],desc:'Strategic location · L'+l,score:l};
    if(state.mode==='Coverage'){
      if(region&&r.own>=0||!region&&l>=0){fill='#008985';desc=region?'Regional reading':r.agg?.direct.length?'Direct signal':'Country level';score=3}
      else if(l>=0||n>=0){fill='#9073c9';desc='Context only';score=2}
      else if(watched){fill='var(--watched)';desc=region?'No regional level':'Watched · no match';score=1}
      else desc='Outside mapped coverage';
    }else if(state.mode==='Change'){
      const v=comparison?.changes[r.id];
      if(v){fill=v.delta>0?'#e65b44':v.delta<0?'#008e92':'var(--watched)';mark=v.delta>0?'↑':v.delta<0?'↓':'';desc=mark+' L'+v.before.level+' → L'+v.after.level;score=Math.abs(v.delta)}
      else desc='No comparable pair';
    }else if(state.mode==='Convergence'){
      const count=r.vectors.length;
      if(r.agg?.level>=0){score=count;fill=stacks[count];desc=count+' of 5 GPI vectors at L2+'}
      else desc='No GPI reading';
    }else if(state.mode==='Exposure'){
      if(n>=0){fill='url(#pa-'+key+n+')';desc='Linked to L'+n+' signal';score=n}
      else desc='No indirect reference found';
    }else if(l>=0){
      fill=colors[l];score=l;
      desc=(context?'GPI · ':'')+(r.own>=0?label(l):globalLabel(g));
    }else if(n>=0){fill='url(#pa-'+key+n+')';desc='Mention only · L'+n+' signal'}
    else if(watched){fill='var(--watched)';desc=region?'No regional level':'Watched · no matching signal'}
    return {fill,desc,score,mark};
  }
  function symbol(color,title){return '<span><i style="background:'+color+'"></i>'+esc(title)+'</span>'}
  function paint(){
    comparison=state.rows?.length?compare(state.rows,state.days,axis):null;
    visiblePins=state.mode==='Pressure';
    if(!visiblePins&&pins.has(state.chosen))state.chosen='';
    for(const b of root.querySelectorAll('[data-mode]')) b.setAttribute('aria-pressed',String(b.dataset.mode===state.mode));
    q('.pa-days').hidden=state.mode!=='Change';q('.pa-days').value=state.days;
    const list=[...entries,...(visiblePins?[...pins.values()]:[])];
    for(const r of list)Object.assign(r,describe(r));
    for(const p of shapes){
      const r=find(p.dataset.id);
      p.setAttribute('fill',r?.fill||'var(--land)');
      p.style.cursor=r?'pointer':'default';
      p.style.strokeDasharray=r?.context&&r.level>=0&&visiblePins?'3 2':'';
    }
    ranked=entries.filter(r=>r.score>=(['Pressure','Convergence','Change'].includes(state.mode)?1:0)&&(!region||r.c||inside(r.pos)))
      .sort((a,b)=>(region&&state.mode==='Convergence'?Number(!!b.c)-Number(!!a.c):0)||(visiblePins?Number(b.own>=0)-Number(a.own>=0):0)||b.score-a.score||b.level-a.level||a.name.localeCompare(b.name));
    menu.innerHTML='<option value="">Find a location…</option>'+list.sort((a,b)=>a.name.localeCompare(b.name)).map(r=>'<option value="'+esc(r.id)+'">'+esc(r.name+' · '+r.desc)+'</option>').join('');
    const n=entries.filter(r=>r.level>=1&&(!region||r.own>=1)).length;
    const info={
      Pressure:(region?n+' regional countries at L1+ · Dashed borders show GPI context where no regional level is available.':n+' countries at L1+ · Each country shows its own level, or its strongest GPI signal if that is higher. Levels depend on the vector. Sustained conflict can read L4 here and L5 regionally.'),
      Exposure:'Stripes show countries mentioned or linked to a signal. Color gives the signal’s level, not a local score.',
      Coverage:'Coverage in this read only. A gap does not imply calm or measure source reliability.',
      Convergence:'Where signals overlap · Number of GPI pressure types at L2 or higher. Multiple types may share evidence.',
      Change:comparison?'GPI archive · '+comparison.dates+' UTC · Peak signal by theatre, before the new-front rule.'+(comparison.rules.length?' Asifah changed its scoring rules on '+comparison.rules.join(', ').replace(/, ([^,]*)$/,' and $1')+', so a change here can be the new rule and not news.':'')+(comparison.partial?' Partial coverage on one or both dates.':''):state.rows?'No comparable archive for this window.':'Loading daily GPI snapshots…'
    };
    const context=region&&['Convergence','Exposure'].includes(state.mode);
    q('.pa-note').textContent=info[state.mode]+(context?' Global signals · '+stamp(data?.generated_at):'')+(region&&!data?.success?' Global context unavailable.':'')+(bluf?.picture_complete===false||data?.data_completeness?.picture_complete===false?' Partial live coverage.':'');
    const neutral=symbol('var(--land)','No reading');
    q('.pa-legend').innerHTML=({
      Pressure:colors.map((c,i)=>symbol(c,label(i))).join('')+symbol('repeating-linear-gradient(45deg,var(--land) 0 3px,#ec9840 3px 5px)','Indirect only')+symbol('var(--watched)',region?'No regional level':'Watched · no match')+neutral+'<span>◇ Strategic location</span>',
      Coverage:symbol('#008985',region?'Regional reading':'Direct')+symbol('#9073c9','Context only')+symbol('var(--watched)',region?'No regional level':'Watched · no match')+neutral,
      Convergence:stacks.map((c,i)=>symbol(c,i===1?'1 vector':i+' vectors')).join('')+neutral,
      Change:symbol('#e65b44','↑ Higher')+symbol('#008e92','↓ Lower')+symbol('var(--watched)','Same')+symbol('var(--land)','Missing pair'),
      Exposure:colors.map((c,i)=>symbol(c,'L'+i)).join('')+symbol('var(--land)','No reference')
    })[state.mode];
    select(state.chosen);
  }

  function annotate(){
    const z=state.transform,ratio=Math.min(svg.node().clientWidth/w,svg.node().clientHeight/h)||.7;
    geo.setAttribute('transform',z.toString());
    const labels=[],dots=[],spaces=[];
    const size=Math.min(2.1,Math.max(.72,1/ratio));
    const shown=[...(visiblePins?pins.values():[]),...entries].sort((a,b)=>Number(b.id===state.chosen)-Number(a.id===state.chosen)||Number(!!b.pin)-Number(!!a.pin)||Number(!!b.c)-Number(!!a.c)||b.score-a.score);
    for(const r of shown){
      const [cx,cy]=z.apply(r.pos);
      if(!inside([cx,cy]))continue;
      const selected=r.id===state.chosen;
      const small=r.area*z.k*z.k<75*size*size && (r.score>=0||r.linked>=0||r.c);
      const color=selected?'var(--bright)':'#f2f7ff';
      const at='transform="translate('+cx+','+cy+') scale('+size+')"';
      if(r.pin||small||selected||r.mark){
        const tag=r.pin?'<rect x="-5" y="-5" width="10" height="10" transform="rotate(45)"/>':'<circle r="'+(r.mark?8:4.5)+'"/>';
        dots.push('<g class="pa-pin" data-id="'+esc(r.id)+'" '+at+' fill="'+r.fill+'" stroke="'+color+'" stroke-width="'+(selected?2:1)+'">'+tag+(r.mark?'<text text-anchor="middle" y="4" fill="#fff" stroke="none" font-size="13">'+r.mark+'</text>':'')+(r.mark==='↑'?'<circle class="pa-rise" r="9" fill="none"/>':'')+'</g>');
      }
      if(!selected&&ratio<.48&&z.k<1.6)continue;
      if(!selected&&!r.pin&&z.k<1.6&&(!region&&!ranked.slice(0,4).includes(r)||region&&!r.c))continue;
      if(!selected&&z.k>=1.6&&r.area*z.k*z.k<32&&!r.pin&&!r.c)continue;
      const width=(r.name.length*7.5+9)*size;
      const tx=Math.max(x+width/2,Math.min(x+w-width/2,cx));
      const ty=cy+(r.pin||small||selected||r.mark?-12:4)*size;
      if(ty<y+12*size||ty>y+h-4||spaces.some(([a,b,l])=>Math.abs(tx-a)<(l+width)/2&&Math.abs(ty-b)<17*size))continue;
      spaces.push([tx,ty,width]);
      labels.push('<text class="pa-name" transform="translate('+tx+','+ty+') scale('+size+')" text-anchor="middle">'+esc(r.name)+'</text>');
    }
    marks.innerHTML=dots.reverse().join('')+labels.join('');
  }
  function evidence(title,rows,open=false){
    const texts=[...new Set(rows.filter(Boolean))];
    if(!texts.length)return '';
    return '<details '+(open?'open':'')+'><summary>'+esc(title)+' ('+texts.length+')</summary><ul>'+texts.map(s=>'<li>'+esc(s)+'</li>').join('')+'</ul></details>';
  }
  const signalText=s=>display(s.pressure_type||s.axis)+' · '+(s.short_text||s.headline||s.text||display(s.category));
  function select(id){
    const r=find(id);state.chosen=r?id:''; menu.value=state.chosen;
    for(const p of shapes)p.classList.toggle('sel',!!r&&p.dataset.id===id);
    annotate();tip.hidden=true;panel.classList.toggle('focused',!!r);
    if(!r){
      const title={Change:'Largest changes',Convergence:region?'Regional priorities · GPI vectors':'Most vectors',Coverage:'Coverage by country',Exposure:'Linked countries',Pressure:'Where to look first'}[state.mode];
      panel.innerHTML='<div class="pa-k">'+title+'</div><div class="pa-rank">'+ranked.slice(0,5).map(v=>{
        const line=state.mode==='Convergence'?v.vectors.map(([k,l])=>display(k)+' L'+l).join(' · '):visiblePins?v.line||(v.g?.byCountry&&v.g.country.why)||v.g?.direct.slice().sort((a,b)=>b.level-a.level)[0]?.short_text||'':'';
        return '<button data-pick="'+v.id+'" style="--c:'+(v.fill.startsWith('url')?colors[v.linked]:v.fill)+'">'+esc(v.name)+'<small>'+esc(v.desc)+'</small>'+(line?'<small>'+esc(line.length>102?line.slice(0,101).replace(/\s+\S*$/,'')+'…':line)+'</small>':'')+'</button>';
      }).join('')+'</div>'+(ranked.length?'':'<div class="pa-small">'+(state.mode==='Change'?(comparison?'No changes among comparable countries.':'Comparison unavailable or loading.'):'No ranked locations in this view.')+'</div>');
      return;
    }
    const ag=state.mode==='Convergence'?r.agg:r.g;
    const change=state.mode==='Change'&&comparison?.changes[id];
    const pg=r.t&&G.pageFor(r.t[1])||G.pageFor(r.name);
    const card=r.c&&document.getElementById(r.c[2]);
    const vectorList=Object.entries(ag?.axes||{}).filter(([k])=>axes.includes(k));
    const regional=(bluf?.top_signals||bluf?.signals||[]).filter(s=>s.theatre===r.c?.[1]&&r.c).map(signalText);
    panel.innerHTML='<div class="pa-head"><strong>'+esc(r.name)+'</strong><button data-do="close">Close</button></div><div class="pa-k">'+esc(r.desc)+'</div>'+
      (r.pin?evidence('Named in',r.texts,true):
      (change?evidence('Archived peaks',['Earlier · '+change.before.label,'Later · '+change.after.label],true):'')+
      (r.own>=0?'<div>Regional L'+r.own+' · '+esc(r.line||lev[r.own])+'</div>':'')+
      (!region&&r.agg?.country?'<div>Country level L'+r.agg.country.level+' '+levels[r.agg.country.level]+(r.agg.country.why?' · '+esc(r.agg.country.why):'')+'</div>':'')+
      (vectorList.length?'<div class="pa-focus">GPI '+vectorList.map(([a,l])=>'<span>'+esc(display(a))+' L'+l+'</span>').join('')+'</div>':'')+
      evidence('Regional signals',regional,true)+
      evidence('Direct GPI signals',(ag?.direct||[]).map(signalText),state.mode!=='Exposure'&&!regional.length&&!change)+
      evidence('Indirect mentions',(ag?.linked||[]).map(signalText),state.mode==='Exposure'||!ag?.direct.length)+
      '<div class="pa-links">'+(focus&&(ag?.direct.length||ag?.linked.length)?'<button data-do="evidence">Open GPI evidence</button>':'')+
      (card?'<button data-do="card">Open country card</button>':'')+
      (pg?'<a href="'+esc(pg)+'">Country tracker ↗</a>':'')+
      (region?'<a href="gpi.html">Global index ↗</a>':'')+'</div>');
    panel.scrollTop=0;
  }
  const bounds=[[x,y],[x+w,y+h]];
  const zoom=d3.zoom().extent(bounds).translateExtent(bounds).scaleExtent([1,12])
    .filter(e=>e.type==='wheel'?e.ctrlKey:e.type==='dblclick'||e.touches?.length>1||state.transform.k>1&&!e.button)
    .on('zoom',e=>{state.transform=e.transform;svg.classed('zoomed',e.transform.k>1);tip.hidden=true;annotate()});
  function choose(id){
    select(id);
    if(root.clientWidth<560&&id)panel.scrollIntoView({block:'nearest'});
  }
  svg.on('click.pick',e=>{
    if(e.defaultPrevented)return;
    const id=e.target.closest('[data-id]')?.dataset.id;
    if(id)choose(id);
  }).on('pointermove.tip',e=>{
    if(e.pointerType==='touch'||e.buttons)return;
    const r=find(e.target.closest('[data-id]')?.dataset.id);
    tip.hidden=!r;if(!r)return;
    const box=svg.node().getBoundingClientRect();
    tip.textContent=r.name+' · '+r.desc;
    tip.style.left=Math.max(0,Math.min(e.clientX-box.left+12,box.width-tip.offsetWidth-4))+'px';
    tip.style.top=Math.max(0,e.clientY-box.top-tip.offsetHeight-9)+'px';
  }).on('pointerleave.tip',()=>tip.hidden=true);
  function expandedLabel(){q('[data-do=expand]').textContent=document.fullscreenElement===root||root.classList.contains('pa-expanded')?'Exit map':'Expand map'}
  function collapse(){
    root.classList.remove('pa-expanded');
    if(document.fullscreenElement===root)document.exitFullscreen().catch(()=>{});
    expandedLabel();
  }
  function escape(e){if(e.key==='Escape'&&root.classList.contains('pa-expanded'))collapse()}
  root.onclick=async e=>{
    const b=e.target.closest('button');if(!b)return;
    if(b.dataset.mode){
      state.mode=b.dataset.mode;paint();
      if(state.mode==='Change'&&!state.rows?.length){
        const rows=await historyData();if(disposed)return;
        state.rows=rows;if(state.mode==='Change')paint();
      }
    }
    if(b.dataset.pick)choose(b.dataset.pick);
    const r=find(state.chosen);
    switch(b.dataset.do){
      case 'plus':svg.call(zoom.scaleBy,1.7);break;
      case 'minus':svg.call(zoom.scaleBy,1/1.7);break;
      case 'reset':svg.call(zoom.transform,d3.zoomIdentity);select('');break;
      case 'close':select('');menu.focus({preventScroll:true});break;
      case 'evidence':collapse();focus(+r.id,r.name);break;
      case 'card':collapse();window.AsifahRegionGlance.openCard(r.c[2],r.c[1]);break;
      case 'expand':
        if(document.fullscreenElement===root||root.classList.contains('pa-expanded'))collapse();
        else {try{await root.requestFullscreen()}catch{root.classList.add('pa-expanded')}expandedLabel()}
        break;
    }
  };
  menu.onchange=()=>{const id=menu.value;if(id&&!inside(state.transform.apply(find(id).pos)))svg.call(zoom.transform,d3.zoomIdentity);choose(id)};
  q('.pa-days').onchange=e=>{state.days=+e.target.value;paint()};
  if(!el.contains(root))el.replaceChildren(root);
  paint();svg.call(zoom).call(zoom.transform,state.transform);expandedLabel();
  const resize=new ResizeObserver(annotate);resize.observe(svg.node());
  document.addEventListener('fullscreenchange',expandedLabel);document.addEventListener('keydown',escape);
  cache.set(el,{state,axis,root,cleanup(){disposed=true;resize.disconnect();document.removeEventListener('fullscreenchange',expandedLabel);document.removeEventListener('keydown',escape)}});
}
