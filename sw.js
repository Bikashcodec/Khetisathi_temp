// Offline cache. Change VERSION whenever you want phones to fetch everything again.
const VERSION='ks-v2';
const FILES=["js/chatbot.js","./", "images/weather_image.png", "fertilizer.html", "about.html", "contact.html", "calendar.html", "index.html", "problem.html", "crops.html", "manifest.webmanifest", "images/agriculture.jpg", "images/unseasonal_rain_hail.jpg", "images/dry_river.jpg", "images/dry_spring.jpg", "images/soil_acidity.jpg", "images/fragmented_plots.jpg", "images/logo.png", "images/farm1.jpeg", "images/erratic_monsoon.jpg", "images/carousel_2.jpeg", "images/winter_fallow_land.jpg", "images/carousel_1.jpeg", "images/seeds.jpg", "images/pump.jpg", "images/crops/wheat.jpg", "images/crops/tomato.svg", "images/crops/potato.svg", "images/crops/rice.svg", "images/crops/maize.jpg", "images/crops/potato.jpg", "images/crops/mustard.svg", "images/crops/lentil.svg", "images/crops/millet.svg", "images/crops/maize.svg", "images/crops/rice.jpg", "images/crops/wheat.svg", "icons/icon-192.png", "icons/icon-512.png", "css/style.css", "crops/crops.html", "crops/css/crops.css", "crops/css/crops-overrides.css", "crops/js/tailwind-config.js", "crops/js/crops.js", "calendar/calendar.html", "calendar/css/calendar.css", "calendar/js/calendar.js", "js/pwa.js", "js/i18n.js", "js/weather.js", "js/i18n-ne.js", "js/plan.js", "js/calc.js", "js/carousel.js", "js/crop-rates.js"];
const CDN=['https://cdn.tailwindcss.com','https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css'];
self.addEventListener('install',e=>e.waitUntil(caches.open(VERSION).then(async c=>{
  await c.addAll(FILES);
  await Promise.allSettled(CDN.map(async u=>c.put(u,await fetch(u,{mode:'no-cors'}))));
  await self.skipWaiting();
})));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith('ks-')&&n!==VERSION).map(n=>caches.delete(n)))).then(()=>clients.claim())));
self.addEventListener('fetch',e=>{
  const q=e.request,u=new URL(q.url);
  if(q.method!=='GET'||u.hostname==='api.open-meteo.com'||q.headers.has('range'))return;
  const same=u.origin===location.origin;
  const save=r=>{if(r.ok||r.type==='opaque'){const copy=r.clone();caches.open(VERSION).then(c=>c.put(q,copy));}return r;};
  const hit=()=>caches.match(q,{ignoreSearch:same});
  // own pages: newest first, cache when offline. CDN files: cache first.
  e.respondWith(same?fetch(q).then(save).catch(async()=>await hit()||Response.error()):hit().then(r=>r||fetch(q).then(save)));
});
