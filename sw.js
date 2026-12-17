var CACHE = "gijon-guia-v1";
var ARCHIVOS = ["./","index.html","manifest.webmanifest","leaflet.css","leaflet.js","icon-192.png","icon-512.png","icon-maskable-512.png",
  "images/layers.png","images/layers-2x.png","images/marker-icon.png","images/marker-icon-2x.png","images/marker-shadow.png"];
self.addEventListener("install", function(e){
  e.waitUntil(caches.open(CACHE).then(function(c){ return c.addAll(ARCHIVOS); }).then(function(){ return self.skipWaiting(); }));
});
self.addEventListener("activate", function(e){
  e.waitUntil(caches.keys().then(function(ks){
    return Promise.all(ks.filter(function(k){return k!==CACHE;}).map(function(k){return caches.delete(k);}));
  }).then(function(){ return self.clients.claim(); }));
});
self.addEventListener("fetch", function(e){
  var r = e.request;
  if(r.method!=="GET") return;
  var u = new URL(r.url);
  if(u.origin!==location.origin) return; // mapas y otras webs: siempre por red
  e.respondWith(
    fetch(r).then(function(resp){
      if(resp && resp.ok){ var copia = resp.clone(); caches.open(CACHE).then(function(c){ c.put(r, copia); }); }
      return resp;
    }).catch(function(){ return caches.match(r).then(function(m){ return m || caches.match("index.html"); }); })
  );
});
