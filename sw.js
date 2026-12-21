var CACHE = 'mawadda-v7';
var CORE = ['./', './index.html', './css/app.css', './js/art.js', './js/audio.js', './js/app.js', './manifest.webmanifest', './icons/icon-192.png', './icons/icon-512.png', './img/bird.webp', './img/butterfly.webp', './img/cat.webp', './img/cow.webp', './img/dog.webp', './img/duck.webp', './img/duckling.webp', './img/elephant.webp', './img/fish.webp', './img/frog.webp', './img/giraffe.webp', './img/horse.webp', './img/lion.webp', './img/monkey.webp', './img/rabbit.webp', './img/rooster.webp', './img/sheep.webp', './img/turtle.webp'];
var SHARED = ['bravo', 'end', 'g1', 'g2', 'g3', 'g4',
  'g4b', 'g5', 'w_apple', 'w_ball', 'w_basket', 'w_car',
  'w_cat', 'w_cow', 'w_dog', 'w_duck', 'w_duckling', 'w_elephant',
  'w_flower', 'w_rooster', 'w_sheep', 'w_star'];
var AR_ONLY = ['praise1', 'praise2', 'praise3', 'put_bird', 'put_butterfly', 'put_cat',
  'put_cow', 'put_dog', 'put_duck', 'put_duckling', 'put_elephant', 'put_fish',
  'put_frog', 'put_giraffe', 'put_horse', 'put_lion', 'put_monkey', 'put_rabbit',
  'put_rooster', 'put_sheep', 'put_turtle', 'w_bird', 'w_butterfly', 'w_fish',
  'w_frog', 'w_giraffe', 'w_horse', 'w_lion', 'w_monkey', 'w_rabbit',
  'w_turtle'];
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
