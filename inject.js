// loads a site page into a frame with its network calls stubbed or mocked
async function putPage(f,url,opt){const real=window.fetch.bind(window);let t=await (await real(url)).text();
 const mock=opt.mock?await (await real(opt.mock)).json():null;
 window.__mock=mock;
 const head='<script>history.replaceState(null,"",'+JSON.stringify(url)+');(function(){var F=window.fetch.bind(window),m='+JSON.stringify(opt.match||'')+',d='+(mock?JSON.stringify(mock).replace(/</g,'\\u003c'):'null')+',quiet='+(opt.quiet?1:0)+',patch='+JSON.stringify(opt.patch||'')+';window.fetch=function(u,o){var s=String(u&&u.url||u);if(d&&m&&new RegExp(m).test(s))return Promise.resolve(new Response(JSON.stringify(d),{status:200,headers:{"Content-Type":"application/json"}}));if(patch&&m&&new RegExp(m).test(s))return F(u,o).then(function(r){return r.json()}).then(function(j){(new Function("d",patch))(j);return new Response(JSON.stringify(j),{status:200,headers:{"Content-Type":"application/json"}})});if(quiet&&!/githack/.test(s))return new Promise(function(){});return F(u,o)};if(quiet){XMLHttpRequest.prototype.send=function(){}}})();<\/script>';
 t=t.replace(/<script[^>]*googletagmanager[^>]*><\/script>/g,'').replace(/<head>/i,'<head>'+head);
 const d=f.contentDocument;d.open();d.write(t);d.close();
 await new Promise(r=>{const w=f.contentWindow;if(w.document.readyState==='complete')r();else{w.addEventListener('load',r);setTimeout(r,20000)}});}
