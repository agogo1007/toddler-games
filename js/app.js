(function () {
  'use strict';

  var WORD_CLIP = {
    cat: 'w_cat', dog: 'w_dog', rooster: 'w_rooster', duck: 'w_duck',
    duckling: 'w_duckling', sheep: 'w_sheep', elephant: 'w_elephant',
    rabbit: 'w_rabbit', cow: 'w_cow', horse: 'w_horse', lion: 'w_lion',
    monkey: 'w_monkey', giraffe: 'w_giraffe', turtle: 'w_turtle',
    frog: 'w_frog', fish: 'w_fish', bird: 'w_bird', butterfly: 'w_butterfly'
  };
  var ANIMALS = ['cat', 'dog', 'rooster', 'duck', 'duckling', 'sheep', 'elephant',
    'rabbit', 'cow', 'horse', 'lion', 'monkey', 'giraffe', 'turtle',
    'frog', 'fish', 'bird', 'butterfly'];

  var S = {
    lang: localStorage.getItem('al3abi_lang') || 'ar',
    muted: localStorage.getItem('al3abi_muted') === '1',
    panelOpen: false
  };

  var screenEl = document.getElementById('screen');
  var muteBtn = document.getElementById('muteBtn');
  var lockBtn = document.getElementById('lockBtn');
  var panel = document.getElementById('panel');

  function shuffle(arr) {
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  }

  /* ---------- input: any touch anywhere ---------- */
  var tapHandlers = new WeakMap();
  function onTap(node, fn) {
    node.setAttribute('data-tap', '1');
    tapHandlers.set(node, fn);
  }
  function targetAt(x, y) {
    var el = document.elementFromPoint(x, y);
    if (!el || !el.closest) return null;
    return el.closest('[data-tap]');
  }
  function handlePoint(x, y, ev) {
    var node = targetAt(x, y);
    if (node) {
      var fn = tapHandlers.get(node);
      if (fn) { fn(ev); return; }
    }
    var el = document.elementFromPoint(x, y);
    if (el && el.closest && el.closest('#topbar')) return;
    if (!panel.hidden) return;
    send();
  }

  var lastTouchAt = 0, gestureActive = false;
  document.addEventListener('touchstart', function (e) {
    if (gestureActive) return;
    gestureActive = true;
    lastTouchAt = (window.performance && performance.now) ? performance.now() : Date.now();
    var t = e.changedTouches && e.changedTouches[0];
    if (!t) return;
    e.preventDefault();
    handlePoint(t.clientX, t.clientY, e);
  }, { passive: false });
  function touchEnded(e) { if (!e.touches || e.touches.length === 0) gestureActive = false; }
  document.addEventListener('touchend', touchEnded, { passive: true });
  document.addEventListener('touchcancel', touchEnded, { passive: true });

  document.addEventListener('pointerdown', function (e) {
    if (e.pointerType === 'touch') {
      var now = (window.performance && performance.now) ? performance.now() : Date.now();
      if (now - lastTouchAt < 700) return;
    } else if (e.button !== 0) {
      return;
    }
    e.preventDefault();
    handlePoint(e.clientX, e.clientY, e);
  }, { passive: false });

  document.addEventListener('click', function (e) {
    if (e.detail !== 0) return;
    var node = (e.target && e.target.closest) ? e.target.closest('[data-tap]') : null;
    if (!node) node = targetAt(e.clientX, e.clientY);
    if (node) {
      var fn = tapHandlers.get(node);
      if (fn) { e.preventDefault(); fn(e); }
    }
  });

  function ripple(x, y) {
    var d = document.createElement('div');
    d.className = 'ripple';
    d.style.left = x + 'px';
    d.style.top = y + 'px';
    document.body.appendChild(d);
    setTimeout(function () { if (d.parentNode) d.parentNode.removeChild(d); }, 620);
  }

  /* ---------- audio + language ---------- */
  function applyLang(l) {
    S.lang = l;
    localStorage.setItem('al3abi_lang', l);
    document.documentElement.lang = l;
    document.documentElement.dir = l === 'ar' ? 'rtl' : 'ltr';
    AUDIO.load(l);
    paintPanel();
  }
  function applyMuted(m) {
    S.muted = !!m;
    localStorage.setItem('al3abi_muted', S.muted ? '1' : '0');
    AUDIO.setMuted(S.muted);
    muteBtn.innerHTML = ART.get(S.muted ? 'speakerOff' : 'speakerOn');
    paintPanel();
  }

  /* ---------- the game ---------- */
  var bag = [], lastAnimal = null, sent = 0, busy = false;
  var animalEl = null, basketEl = null;
  var praiseBag = [], lastPraise = null, idleTimer = null;

  function nextPraise() {
    if (!praiseBag.length) {
      praiseBag = shuffle(['praise1', 'praise2', 'praise3']);
      if (praiseBag[0] === lastPraise && praiseBag.length > 1) {
        var t = praiseBag[0]; praiseBag[0] = praiseBag[1]; praiseBag[1] = t;
      }
    }
    lastPraise = praiseBag.shift();
    return lastPraise;
  }

  function instruction() {
    if (S.lang !== 'ar' || !lastAnimal) return;
    AUDIO.say('put_' + lastAnimal);
  }

  function armIdle() {
    clearTimeout(idleTimer);
    idleTimer = setTimeout(function () {
      instruction();
      armIdle();
    }, 6000);
  }

  function nextAnimal() {
    if (!bag.length) {
      bag = shuffle(ANIMALS);
      if (bag[0] === lastAnimal && bag.length > 1) { var t = bag[0]; bag[0] = bag[1]; bag[1] = t; }
    }
    var a = bag.shift();
    if (a === lastAnimal && bag.length) { bag.push(a); a = bag.shift(); }
    lastAnimal = a;
    return a;
  }

  function startGame() {
    screenEl.innerHTML = '<div class="stage"><div class="basket-stage">' +
      '<div class="basket-animal idle"></div>' +
      '<div class="basket-basket">' + ART.get('basket') + '</div>' +
      '</div></div>';
    animalEl = screenEl.querySelector('.basket-animal');
    basketEl = screenEl.querySelector('.basket-basket');
    spawn();
  }

  function spawn() {
    var a = nextAnimal();
    if (animalEl.getAnimations) {
      animalEl.getAnimations().forEach(function (an) { an.cancel(); });
    }
    animalEl.style.transform = 'translate(-50%,-50%)';
    animalEl.style.opacity = '1';
    animalEl.innerHTML = ART.photo(a);
    animalEl.setAttribute('data-animal', a);
    animalEl.classList.add('idle');
    animalEl.style.opacity = '1';
    animalEl.style.left = '50%';
    animalEl.style.top = '33%';
    AUDIO.stopAll();
    instruction();
    armIdle();
  }

  function send() {
    if (busy || !animalEl || !basketEl) return;
    busy = true;
    clearTimeout(idleTimer);
    AUDIO.stopAll();          // the instruction stops the moment she taps
    var name = animalEl.getAttribute('data-animal');

    var ar = animalEl.getBoundingClientRect();
    var br = basketEl.getBoundingClientRect();
    var dx = (br.left + br.width / 2) - (ar.left + ar.width / 2);
    var dy = (br.top + br.height * 0.42) - (ar.top + ar.height / 2);

    animalEl.classList.remove('idle');
    var anim = null;
    if (animalEl.animate) {
      anim = animalEl.animate([
        { transform: 'translate(-50%,-50%) scale(1) rotate(0deg)' },
        { transform: 'translate(calc(-50% + ' + (dx * 0.5) + 'px), calc(-50% + ' + (dy * 0.45 - 80) + 'px)) scale(.8) rotate(-9deg)', offset: 0.55 },
        { transform: 'translate(calc(-50% + ' + dx + 'px), calc(-50% + ' + dy + 'px)) scale(.42) rotate(7deg)' }
      ], { duration: 540, easing: 'cubic-bezier(.35,0,.65,.6)', fill: 'forwards' });
    }

    function landed() {
      basketEl.classList.remove('pop');
      void basketEl.offsetWidth;
      basketEl.classList.add('pop');
      setTimeout(function () {
        if (animalEl.animate) {
          animalEl.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 220, fill: 'forwards' });
        } else {
          animalEl.style.opacity = '0';
        }
      }, 420);
      sent++;
      AUDIO.stopAll();

      /* One clip at a time: the name finishes, then the praise finishes,
         and only then does the next animal come in. Nothing is cut off. */
      var landedAt = Date.now();
      function nextRound() {
        var wait = Math.max(0, 900 - (Date.now() - landedAt));
        setTimeout(function () { spawn(); busy = false; }, wait);
      }
      function praise() {
        var key = (S.lang === 'ar') ? nextPraise() : null;
        if (key && AUDIO.has(key)) {
          AUDIO.play(key, function () { setTimeout(nextRound, 280); });
        } else {
          setTimeout(nextRound, 700);
        }
      }
      var nameKey = WORD_CLIP[name];
      if (nameKey && AUDIO.has(nameKey)) {
        AUDIO.play(nameKey, function () { setTimeout(praise, 180); });
      } else {
        setTimeout(praise, 550);
      }
    }

    if (anim && anim.finished) {
      anim.finished.then(landed).catch(landed);
    } else {
      setTimeout(landed, 560);
    }
  }

  onTap(screenEl, function () { send(); });

  /* ---------- parent gate ---------- */
  function openPanel() { panel.hidden = false; S.panelOpen = true; paintPanel(); }
  function closePanel() { panel.hidden = true; S.panelOpen = false; }

  function paintPanel() {
    Array.prototype.forEach.call(panel.querySelectorAll('[data-lang]'), function (b) {
      b.classList.toggle('on', b.getAttribute('data-lang') === S.lang);
    });
    Array.prototype.forEach.call(panel.querySelectorAll('[data-sound]'), function (b) {
      b.classList.toggle('on', (b.getAttribute('data-sound') === '1') !== S.muted);
    });
  }

  var gateRing = null;
  var gate = { timer: null, x: 0, y: 0, active: false };

  function showRing() {
    if (gateRing) return;
    gateRing = document.createElement('div');
    gateRing.className = 'gate-ring';
    gateRing.innerHTML = '<div class="ring"></div>';
    document.body.appendChild(gateRing);
  }
  function hideRing() { if (gateRing) { gateRing.remove(); gateRing = null; } }
  function gateStart(x, y) {
    if (gate.active) return;
    gate.active = true; gate.x = x; gate.y = y;
    showRing();
    gate.timer = setTimeout(function () { gateStop(); openPanel(); }, 2000);
  }
  function gateMove(x, y) {
    if (!gate.active) return;
    var dx = x - gate.x, dy = y - gate.y;
    if (Math.sqrt(dx * dx + dy * dy) > 48) gateStop();
  }
  function gateStop() {
    gate.active = false;
    if (gate.timer) { clearTimeout(gate.timer); gate.timer = null; }
    hideRing();
  }

  /* ---------- wiring ---------- */
  lockBtn.innerHTML = ART.get('lock');
  onTap(muteBtn, function () { applyMuted(!S.muted); });

  lockBtn.addEventListener('touchstart', function (e) {
    if (e.touches.length > 1) { gateStop(); return; }
    var t = e.touches[0];
    gateStart(t.clientX, t.clientY);
  }, { passive: true });
  lockBtn.addEventListener('touchmove', function (e) {
    if (e.touches.length > 1) { gateStop(); return; }
    var t = e.touches[0];
    gateMove(t.clientX, t.clientY);
  }, { passive: true });
  lockBtn.addEventListener('touchend', gateStop, { passive: true });
  lockBtn.addEventListener('touchcancel', gateStop, { passive: true });
  lockBtn.addEventListener('mousedown', function (e) {
    if (e.button !== 0) return;
    gateStart(e.clientX, e.clientY);
  });
  document.addEventListener('mousemove', function (e) { gateMove(e.clientX, e.clientY); });
  document.addEventListener('mouseup', gateStop);
  document.addEventListener('touchstart', function (e) { if (e.touches.length > 1) gateStop(); }, { passive: true });

  Array.prototype.forEach.call(panel.querySelectorAll('[data-lang]'), function (b) {
    b.addEventListener('click', function () { applyLang(b.getAttribute('data-lang')); });
  });
  Array.prototype.forEach.call(panel.querySelectorAll('[data-sound]'), function (b) {
    b.addEventListener('click', function () { applyMuted(b.getAttribute('data-sound') === '0'); });
  });
  document.getElementById('panelClose').addEventListener('click', closePanel);
  panel.addEventListener('click', function (e) { if (e.target === panel) closePanel(); });

  document.addEventListener('contextmenu', function (e) { e.preventDefault(); });
  document.addEventListener('gesturestart', function (e) { e.preventDefault(); });

  applyLang(S.lang);
  applyMuted(S.muted);
  startGame();

  if ('serviceWorker' in navigator && location.protocol.indexOf('http') === 0) {
    window.addEventListener('load', function () {
      navigator.serviceWorker.register('sw.js').catch(function () {});
    });
  }
})();
