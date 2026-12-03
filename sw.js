/* 세차 루틴 PWA 서비스 워커
   - 앱 파일만 다룬다. 세차 데이터(localStorage)는 읽지도 지우지도 않는다.
   - 온라인이면 항상 새 파일을 먼저 받고, 받지 못할 때만 저장해 둔 파일을 쓴다. */
const PREFIX='carwash-shell-',CACHE=PREFIX+'1';
const FILES=['./','index.html','pwa.js','manifest.json','icons/icon-192.png','icons/icon-512.png','icons/maskable-192.png','icons/maskable-512.png'];
const SHELL=new Set(FILES.map(f=>new URL(f,self.location).href));
const WAIT=4000,MARK='<script src="pwa.js">';

self.addEventListener('install',e=>{
  e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'reload'})))).then(()=>self.skipWaiting()));
});
self.addEventListener('activate',e=>{
  e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith(PREFIX)&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));
});
self.addEventListener('fetch',e=>{
  const req=e.request,url=new URL(req.url);
  url.search='';url.hash='';
  if(req.method!=='GET'||!SHELL.has(url.href))return;
  const key=url.href.endsWith('/')?new URL('index.html',url).href:url.href;
  const network=fetch(req.url,{cache:'no-cache'}).then(async res=>{
    /* 정상 응답이고, 첫 화면은 이 앱의 파일일 때만 저장 */
    const good=res.ok&&(!key.endsWith('/index.html')||(await res.clone().text()).includes(MARK));
    if(good){const c=await caches.open(CACHE);await c.put(key,res.clone())}
    return {res,good};
  });
  e.waitUntil(network.catch(()=>{}));
  e.respondWith((async()=>{
    const saved=await caches.match(key,{cacheName:CACHE});
    if(!saved)return (await network).res;
    const fresh=network.then(n=>{if(!n.good)throw new Error('bad response');return n.res});
    return Promise.race([fresh,new Promise((ok,no)=>setTimeout(no,WAIT))]).catch(()=>saved);
  })());
});
