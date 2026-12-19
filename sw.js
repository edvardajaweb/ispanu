/* Leidžia programėlei veikti be interneto ir greitai atsidaryti. Pakeitus failus, padidinkite V. */
const V='ispanu-v2';
const CORE=['./','index.html','manifest.webmanifest','fonts/ahn-latin.woff2','fonts/ahn-latin-ext.woff2','icon-192.png','icon-512.png','apple-touch-icon.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(CORE)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==V).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
 const r=e.request;if(r.method!=='GET'||new URL(r.url).origin!==location.origin)return;
 if(r.mode==='navigate'){
  /* Puslapis: bandome naujausią iš interneto, bet jei per 2,5 s neatsako ar nėra ryšio – rodome išsaugotą */
  const net=fetch(r).then(res=>{if(res.ok){const c=res.clone();caches.open(V).then(x=>x.put('index.html',c))}return res});
  e.respondWith(new Promise(resolve=>{let done=false;const fin=x=>{if(!done&&x){done=true;resolve(x)}};
   const t=setTimeout(()=>caches.match('index.html').then(fin),2500);
   net.then(res=>{clearTimeout(t);fin(res)}).catch(()=>caches.match('index.html').then(m=>fin(m||Response.error())))}));
  return}
 e.respondWith(caches.match(r,{ignoreSearch:true}).then(m=>m||fetch(r).then(res=>{if(res.ok){const c=res.clone();caches.open(V).then(x=>x.put(r,c))}return res})));
});
