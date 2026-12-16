'use strict';
const cacheName='post-and-pine-web-v1.1.0';
const root=new URL('./',self.location.href).href;
const paths=[
 './','index.html','install.html','style.css','manifest.webmanifest','stamp.svg','icon192.png','icon512.png',
 ...['app','video','device','gif','cards','friends','music','paint'].map(s=>s+'.js'),
 'art/border.jpg',...Array.from({length:40},(_,i)=>'art/'+i+'.jpg'),
 ...['village','lanterns','gingerbread','midnight'].flatMap(s=>['clips/'+s+'.mp4','clips/'+s+'.jpg']),
 ...['caveat-500-normal','cormorant-garamond-600-italic','cormorant-garamond-600-normal','dancing-script-500-normal','dm-sans-400-normal','dm-sans-600-normal','great-vibes-400-normal','kalam-400-normal'].map(s=>'fonts/'+s+'.woff2')
];
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const cache=await caches.open(cacheName);
 await cache.addAll(paths.map(s=>new Request(root+s,{cache:'reload'})));
})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 for(const key of await caches.keys())if(key.startsWith('post-and-pine-')&&key!==cacheName)await caches.delete(key);
 await self.clients.claim();
})()));
self.addEventListener('fetch',event=>{
 const req=event.request;
 if(!req.url.startsWith(root)||req.method!=='GET')return;
 event.respondWith((async()=>{
   const cache=await caches.open(cacheName);
   const full=await cache.match(req.url,{ignoreSearch:true});
   if(!full)return fetch(req);
   const range=req.headers.get('range');
   if(!range)return full;
   const m=/^bytes=(\d+)-(\d*)$/.exec(range);
   if(!m)return full;
   const blob=await full.blob(), start=+m[1], end=m[2]?Math.min(+m[2],blob.size-1):blob.size-1;
   if(start>end)return new Response(null,{status:416,headers:{'Content-Range':'bytes */'+blob.size}});
   return new Response(blob.slice(start,end+1,blob.type),{status:206,headers:{
     'Content-Range':'bytes '+start+'-'+end+'/'+blob.size,
     'Content-Type':blob.type,'Accept-Ranges':'bytes','Content-Length':String(end-start+1)
   }});
 })());
});
