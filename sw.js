// Offline support for the zmanim / learning app (GitHub Pages)
const VER="zm-3";
const CORE=["./", "index.html", "luach-lib.js", "long.js", "manifest.json", "apple-touch-icon.png", "icon-192.png", "icon-512.png"];
const CONTENT=["hayomyom.json", "luach-cc-5787.json", "maamar.json", "gemara-zevachim.json", "tanya.json", "chumash-Genesis.json", "chumash-Exodus.json", "chumash-Leviticus.json", "chumash-Numbers.json", "chumash-Deuteronomy.json", "rmb-0.json", "rmb-1.json", "rmb-2.json", "rmb-3.json", "rmb-4.json", "rmb-5.json", "rmb-6.json", "rmb-7.json", "rmb-8.json", "rmb-9.json", "rmb-10.json", "rmb-11.json", "rmb-12.json", "rmb-13.json", "rmb-14.json", "rmb-15.json", "rmb-16.json", "rmb-17.json", "rmb-18.json", "rmb-19.json", "rmb-20.json", "rmb-21.json", "rmb-22.json", "rmb-23.json", "rmb-24.json", "rmb-25.json", "rmb-26.json", "rmb-27.json", "rmb-28.json", "rmb-29.json", "rmb-30.json", "rmb-31.json", "rmb-32.json", "rmb-33.json", "rmb-34.json", "rmb-35.json", "rmb-36.json", "rmb-37.json", "rmb-38.json", "rmb-39.json", "rmb-40.json", "rmb-41.json", "rmb-42.json", "rmb-43.json", "rmb-44.json", "rmb-45.json", "rmb-46.json", "rmb-47.json", "rmb-48.json", "rmb-49.json", "rmb-50.json", "rmb-51.json", "rmb-52.json", "rmb-53.json", "rmb-54.json", "rmb-55.json", "rmb-56.json", "rmb-57.json", "rmb-58.json", "rmb-59.json", "rmb-60.json", "rmb-61.json", "rmb-62.json", "rmb-63.json", "rmb-64.json", "rmb-65.json", "rmb-66.json", "rmb-67.json", "rmb-68.json", "rmb-69.json", "rmb-70.json", "rmb-71.json", "rmb-72.json", "rmb-73.json", "rmb-74.json", "rmb-75.json", "rmb-76.json", "rmb-77.json", "rmb-78.json", "rmb-79.json", "rmb-80.json", "rmb-81.json", "rmb-82.json", "rmb-83.json", "rmb-84.json", "rmb-85.json", "rmb-86.json", "rmb-87.json"];
self.addEventListener("install",e=>{ e.waitUntil(caches.open(VER).then(c=>c.addAll(CORE)).then(()=>self.skipWaiting())); });
self.addEventListener("activate",e=>{ e.waitUntil((async()=>{
  const keys=await caches.keys(); await Promise.all(keys.filter(k=>k!==VER).map(k=>caches.delete(k)));
  await self.clients.claim();
  fillContent();
})()); });
let filling=null;
function fillContent(){
  if(filling) return filling;
  filling=(async()=>{ const c=await caches.open(VER);
    for(const f of CONTENT){ try{ const hit=await c.match(f); if(hit) continue; const r=await fetch(f,{cache:"no-cache"}); if(r.ok) await c.put(f,r); }catch(e){} }
    filling=null; })();
  return filling;
}
self.addEventListener("message",e=>{ if(e.data==="fill") fillContent(); });
self.addEventListener("fetch",e=>{
  const req=e.request; if(req.method!=="GET") return;
  const url=new URL(req.url); if(url.origin!==location.origin) return;   // Firestore etc. go straight to the network
  const path=url.pathname.replace(/^.*\//,"")||"./";
  const isPage=req.mode==="navigate"||path==="index.html"||path==="./";
  if(isPage){
    // the page: try the network first (to get updates), fall back to the saved copy when offline
    e.respondWith((async()=>{ const c=await caches.open(VER);
      try{ const ctl=new AbortController(); const t=setTimeout(()=>ctl.abort(),4000);
        const r=await fetch(req.url,{signal:ctl.signal,cache:"no-cache"}); clearTimeout(t); if(r.ok) c.put("index.html",r.clone()); return r; }
      catch(err){ return (await c.match("index.html"))||(await c.match("./"))||Response.error(); } })());
    return;
  }
  // everything else: saved copy first (fast, works offline), refresh it in the background
  e.respondWith((async()=>{ const c=await caches.open(VER); const key=path;
    const hit=await c.match(key);
    const net=fetch(req).then(r=>{ if(r.ok) c.put(key,r.clone()); return r; }).catch(()=>null);
    if(hit){ e.waitUntil(net); return hit; }
    return (await net)||Response.error(); })());
});
