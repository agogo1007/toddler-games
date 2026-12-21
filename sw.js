var CACHE = 'al3abi-v6';
var CORE = [
  './', './index.html', './css/app.css',
  './js/art.js', './js/audio.js', './js/app.js',
  './manifest.webmanifest',
  './icons/icon-192.png', './icons/icon-512.png',
  './img/cat.webp', './img/dog.webp', './img/rooster.webp', './img/duck.webp',
  './img/duckling.webp', './img/sheep.webp', './img/elephant.webp'
];
var SHARED = ['w_cat', 'w_dog', 'w_rooster', 'w_duck', 'w_duckling', 'w_sheep', 'w_elephant', 'bravo', 'end'];
var AR_ONLY = ['put_cat', 'put_dog', 'put_rooster', 'put_duck', 'put_duckling', 'put_sheep', 'put_elephant',
  'praise1', 'praise2', 'praise3'];
var ASSETS = CORE.slice();
SHARED.forEach(function (k) { ASSETS.push('./audio/ar/' + k + '.mp3'); ASSETS.push('./audio/en/' + k + '.mp3'); });
AR_ONLY.forEach(function (k) { ASSETS.push('./audio/ar/' + k + '.mp3'); });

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
