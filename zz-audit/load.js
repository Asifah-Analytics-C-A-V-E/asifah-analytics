// Loads a site page into a frame. Server answers are kept in the browser's cache, so each is asked for once.
// A request that would start a scan (force=true / refresh=true) is never sent; it is recorded.
window.AUD={err:{},req:{},sent:{}};
async function loadPage(f,p,base,opt){opt=opt||{};let t=await (await fetch(base+p)).text();AUD.err[p]=[];AUD.req[p]=[];
 f.contentWindow.__P=p;
 const head='<script>history.replaceState(null,"",'+JSON.stringify(base+p)+');('+hook.toString()+')('+JSON.stringify(p)+','+JSON.stringify(opt.mock||null)+');<\/script>';
 t=t.replace(/<script[^>]*googletagmanager[^>]*><\/script>/g,'').replace(/<head>/i,'<head>'+head);
 const d=f.contentDocument;d.open();d.write(t);d.close();
 await new Promise(r=>{const w=f.contentWindow;if(w.document.readyState==='complete')r();else{w.addEventListener('load',()=>r());setTimeout(r,20000)}});}
function hook(p,mock){var A=parent.AUD,F=window.fetch.bind(window);
 window.addEventListener('error',function(e){var t=e.target;A.err[p].push(t&&t!==window&&t.tagName?'missing '+t.tagName+' '+(t.src||t.href||''):String(e.message)+' @'+e.lineno)},true);
 window.addEventListener('unhandledrejection',function(e){A.err[p].push('rejected '+String(e.reason).slice(0,120))});
 window.open=function(){};
 window.fetch=async function(u,o){var s=String(u&&u.url||u);
  if(/[?&](force|refresh)=(true|1)/.test(s)){A.sent[p]=(A.sent[p]||[]);A.sent[p].push(s);if(window.__force)return window.__force(s,o);return new Promise(function(){})}
  if(!/onrender\.com/.test(s)||(o&&o.method&&o.method!=='GET'))return F(u,o);
  if(window.__plain){var z=window.__plain(s);if(z)return z}
  var c=await parent.caches.open('aud1'),h=await c.match(s);var t0=Date.now();
  if(!h){var r=await F(s,{cache:'no-store'});var b=await r.text();h=new Response(b,{status:r.status,headers:{'Content-Type':r.headers.get('content-type')||'application/json','x-ms':String(Date.now()-t0),'x-len':String(b.length)}});await c.put(s,r.status<400?h.clone():h.clone());}
  A.req[p].push([h.status,+h.headers.get('x-len')||0,+h.headers.get('x-ms')||0,s.replace(/https:\/\/(asifah?)-?(.*?)-?backend\.onrender\.com/,'$2')]);
  return h;};}
