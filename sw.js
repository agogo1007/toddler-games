var CACHE = 'al3abi-v3';
var ASSETS = [
  './', './index.html', './css/app.css',
  './js/art.js', './js/audio.js', './js/app.js',
  './manifest.webmanifest',
  './icons/icon-192.png', './icons/icon-512.png',
  './img/cat.webp', './img/dog.webp', './img/rooster.webp', './img/duck.webp',
  './img/duckling.webp', './img/sheep.webp', './img/elephant.webp'
];
var KEYS = ['w_rooster','w_sheep','w_elephant','w_duckling','w_ball','w_star','w_duck','w_flower','w_car','w_apple','w_cat','w_dog','w_cow','w_basket','g1','g2','g3','g4','g4b','g5','bravo','end'];
['ar', 'en'].forEach(function (l) {
  KEYS.forEach(function (k) { ASSETS.push('./audio/' + l + '/' + k + '.mp3'); });
});

self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(ASSETS); }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (ks) {
    return Promise.all(ks.filter(function (k) { return k !== CACHE; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});
self.addEventListener('fetch', function (e) {
  if (e.request.method !== 'GET') return;
  e.respondWith(caches.match(e.request).then(function (hit) {
    return hit || fetch(e.request).then(function (res) {
      var copy = res.clone();
      caches.open(CACHE).then(function (c) { c.put(e.request, copy); });
      return res;
    }).catch(function () { return caches.match('./index.html'); });
  }));
});
