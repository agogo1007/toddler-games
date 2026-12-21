(function () {
  'use strict';

  var WORD_CLIP = {
    ball: 'w_ball', star: 'w_star', duck: 'w_duck', flower: 'w_flower', car: 'w_car',
    apple: 'w_apple', cat: 'w_cat', dog: 'w_dog', cow: 'w_cow', basket: 'w_basket',
    rooster: 'w_rooster', sheep: 'w_sheep', elephant: 'w_elephant', duckling: 'w_duckling'
  };
  var ANIMALS = ['cat', 'dog', 'rooster', 'duck', 'duckling', 'sheep', 'elephant'];
  var GAME_ORDER = ['1', '2', '3', '4', '5'];

  var S = {
    lang: localStorage.getItem('al3abi_lang') || 'ar',
    muted: localStorage.getItem('al3abi_muted') === '1',
    taps: 0,
    lastGame: 'home',
    busy: false,
    panelOpen: false,
    helpless: 0,
    helpTap: null
  };

  var screenEl = document.getElementById('screen');
  var muteBtn = document.getElementById('muteBtn');
  var lockBtn = document.getElementById('lockBtn');
  var backBtn = document.getElementById('backBtn');
  var panel = document.getElementById('panel');

  function pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }
  function shuffle(arr) {
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  }
  function restartAnim(node, cls) {
    node.classList.remove(cls);
    void node.offsetWidth;
    node.classList.add(cls);
  }

  /* ---------- input: any touch, anywhere ---------- */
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
  function fireTap(node, ev) {
    S.helpless = 0;
    var fn = tapHandlers.get(node);
    if (fn) fn(ev);
  }

  function handlePoint(x, y, ev) {
    var node = targetAt(x, y);
    if (node) { fireTap(node, ev); return; }
    var el = document.elementFromPoint(x, y);
    if (el && el.closest && el.closest('#topbar')) return;
    if (!panel.hidden) return;
    backgroundTap(x, y);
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
    if (node) { e.preventDefault(); fireTap(node, e); }
  });

  /* ---------- gentle feedback for a tap that lands on nothing ---------- */
  var audioCtx = null;
  function blip() {
    try {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      if (!audioCtx) audioCtx = new AC();
      if (audioCtx.state === 'suspended') audioCtx.resume();
      var t = audioCtx.currentTime;
      var o = audioCtx.createOscillator(), g = audioCtx.createGain();
      o.type = 'sine';
      o.frequency.setValueAtTime(620, t);
      o.frequency.exponentialRampToValueAtTime(900, t + 0.09);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(0.06, t + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.17);
      o.connect(g); g.connect(audioCtx.destination);
      o.start(t); o.stop(t + 0.18);
    } catch (err) {}
  }
  function ripple(x, y) {
    var d = document.createElement('div');
    d.className = 'ripple';
    d.style.left = x + 'px';
    d.style.top = y + 'px';
    document.body.appendChild(d);
    setTimeout(function () { if (d.parentNode) d.parentNode.removeChild(d); }, 620);
  }
  function backgroundTap(x, y) {
    ripple(x, y);
    if (!S.muted) blip();
    if (typeof S.helpTap === 'function') S.helpTap();
  }

  /* ---------- idle timer, paused while the parent panel is open ---------- */
  var idle = { remaining: 0, fn: null, timer: null };
  function idleStop() {
    if (idle.timer) { clearInterval(idle.timer); idle.timer = null; }
    idle.fn = null;
  }
  function idleStart(ms, fn) {
    idleStop();
    idle.remaining = ms;
    idle.fn = fn;
    idle.timer = setInterval(function () {
      if (S.panelOpen || document.hidden) return;
      idle.remaining -= 200;
      if (idle.remaining <= 0) { var f = idle.fn; idleStop(); if (f) f(); }
    }, 200);
  }

  function setBack(show) { backBtn.hidden = !show; }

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

  var GAMES = { '1': game1, '2': game2, '3': game3, '4': game4, '5': game5 };
  var rotation = 0;

  function openNext() {
    var g = GAME_ORDER[rotation % GAME_ORDER.length];
    rotation++;
    GAMES[g]();
  }

  /* ---------- home ---------- */
  function home() {
    idleStop();
    S.lastGame = 'home';
    S.helpless = 0;
    setBack(false);
    screenEl.innerHTML =
      '<div class="home-grid">' +
        '<button class="tile t1 enter" type="button" data-g="1">' + ART.get('hand') + '</button>' +
        '<button class="tile t2 enter" type="button" data-g="2">' + ART.get('ear') + '</button>' +
        '<button class="tile t3 enter" type="button" data-g="3">' + ART.get('peek') + '</button>' +
        '<button class="tile t4 enter" type="button" data-g="4">' + ART.get('send') + '</button>' +
        '<button class="tile t5 wide enter" type="button" data-g="5">' + ART.get('twin') + '</button>' +
      '</div>';
    Array.prototype.forEach.call(screenEl.querySelectorAll('.tile'), function (tile) {
      onTap(tile, function () {
        var g = tile.getAttribute('data-g');
        tile.style.transform = 'scale(.94)';
        AUDIO.say('g' + g);
        setTimeout(function () { tile.style.transform = ''; GAMES[g](); }, 380);
      });
    });
    S.helpTap = function () { openNext(); };
    idleStart(4000, function () { openNext(); });
  }

  /* ---------- game 1: tap and see ---------- */
  function game1() {
    idleStop();
    S.lastGame = '1';
    S.taps = 0;
    S.helpless = 0;
    setBack(true);
    var objs = ['ball', 'star', 'duck', 'flower', 'car', 'apple'];

    function progress() {
      S.taps++;
      if (S.taps >= 7 && !S.busy) {
        S.busy = true;
        setTimeout(function () { S.busy = false; endScreen('1'); }, 650);
      }
    }

    screenEl.innerHTML = '<div class="stage"><div class="g1-grid">' +
      objs.map(function (o, i) {
        return '<button class="obj enter" style="animation-delay:' + (i * 70) + 'ms" type="button" data-obj="' + o + '">' + ART.get(o) + '</button>';
      }).join('') + '</div></div>';
    AUDIO.say('g1');
    Array.prototype.forEach.call(screenEl.querySelectorAll('.obj'), function (btn) {
      onTap(btn, function () {
        AUDIO.say(WORD_CLIP[btn.getAttribute('data-obj')]);
        restartAnim(btn, 'pop');
        progress();
      });
    });
    S.helpTap = progress;
  }

  /* ---------- game 2: listen and choose ---------- */
  function game2() {
    idleStop();
    S.lastGame = '2';
    S.taps = 0;
    S.helpless = 0;
    setBack(true);

    function progress() {
      S.taps++;
      if (S.taps >= 7 && !S.busy) {
        S.busy = true;
        AUDIO.say('bravo');
        setTimeout(function () { S.busy = false; endScreen('2'); }, 1400);
      } else if (S.taps % 3 === 0 && !S.busy) {
        setTimeout(draw, 700);
      }
    }

    function draw() {
      var set = shuffle(ANIMALS).slice(0, 3);
      screenEl.innerHTML = '<div class="stage"><div class="g2-list">' +
        set.map(function (a, i) {
          return '<button class="animal enter" style="animation-delay:' + (i * 90) + 'ms" type="button" data-a="' + a + '">' + ART.photo(a) + '</button>';
        }).join('') + '</div></div>';
      Array.prototype.forEach.call(screenEl.querySelectorAll('.animal'), function (btn) {
        onTap(btn, function () {
          AUDIO.say(WORD_CLIP[btn.getAttribute('data-a')]);
          restartAnim(btn, 'wiggle');
          progress();
        });
      });
    }
    draw();
    AUDIO.say('g2');
    S.helpTap = progress;
  }

  /* ---------- game 3: where is the cat ---------- */
  function game3() {
    idleStop();
    S.lastGame = '3';
    S.helpless = 0;
    setBack(true);
    var lifted = 0, asked = false, found = 0;

    function lift(cover) {
      if (!cover || cover.classList.contains('lifted')) return;
      cover.classList.add('lifted');
      var rev = cover.parentElement.querySelector('.reveal');
      rev.classList.remove('hidden');
      restartAnim(rev, 'bounce');
      AUDIO.say(WORD_CLIP[rev.getAttribute('data-a')]);
      lifted++;
      if (lifted >= 2 && !asked) {
        asked = true;
        setTimeout(function () {
          AUDIO.say('g3');
          var bar = screenEl.querySelector('.g3-ask');
          if (bar) bar.classList.remove('hidden');
        }, 900);
      }
    }

    function pickCat(rev) {
      if (!asked || !rev || rev.getAttribute('data-a') !== 'cat') return;
      restartAnim(rev, 'bounce');
      AUDIO.say('bravo');
      found++;
      setTimeout(function () {
        if (found >= 2) { endScreen('3'); } else { build(); }
      }, 1100);
    }

    function build() {
      lifted = 0; asked = false;
      var sides = Math.random() < 0.5 ? ['cat', 'duck'] : ['duck', 'cat'];
      screenEl.innerHTML = '<div class="stage"><div class="g3-stage">' +
        sides.map(function (a) {
          return '<div class="g3-slot">' +
            '<button class="reveal hidden enter" type="button" data-a="' + a + '">' + ART.photo(a) + '</button>' +
            '<button class="cover" type="button">' + ART.get('blanket') + '</button>' +
          '</div>';
        }).join('') + '</div>' +
        '<div class="g3-ask hidden"><button type="button" class="ask-replay">' + ART.get('sound') + '</button></div>' +
        '</div>';

      var askBtn = screenEl.querySelector('.ask-replay');
      onTap(askBtn, function () { if (asked) AUDIO.say('g3'); });

      Array.prototype.forEach.call(screenEl.querySelectorAll('.cover'), function (cover) {
        onTap(cover, function () { lift(cover); });
      });
      Array.prototype.forEach.call(screenEl.querySelectorAll('.reveal'), function (rev) {
        onTap(rev, function () {
          if (!asked) return;
          restartAnim(rev, 'bounce');
          if (rev.getAttribute('data-a') === 'cat') {
            pickCat(rev);
          }
        });
      });
    }

    S.helpTap = function () {
      S.helpless++;
      if (S.helpless < 2) return;
      S.helpless = 0;
      if (!asked) {
        var next = screenEl.querySelector('.cover:not(.lifted)');
        if (next) lift(next);
      } else {
        pickCat(screenEl.querySelector('.reveal[data-a="cat"]'));
      }
    };
    build();
  }

  /* ---------- game 4: into the basket ---------- */
  function game4() {
    idleStop();
    S.lastGame = '4';
    S.taps = 0;
    S.helpless = 0;
    setBack(true);
    screenEl.innerHTML = '<div class="stage"><div class="g4-stage">' +
      '<div class="g4-basket">' + ART.get('basket') + '</div>' +
      '<div class="g4-fruit">' + ART.get('apple') + '</div>' +
      '</div></div>';
    AUDIO.say('g4');
    var fruit = screenEl.querySelector('.g4-fruit');
    var basket = screenEl.querySelector('.g4-basket');
    var flying = false;

    function send() {
      if (flying) return;
      flying = true;
      AUDIO.say('w_apple');
      restartAnim(fruit, 'pop');
      var f = fruit.getBoundingClientRect();
      var b = basket.getBoundingClientRect();
      var dx = (b.left + b.width / 2) - (f.left + f.width / 2);
      var dy = (b.top + b.height * 0.32) - (f.top + f.height / 2);
      setTimeout(function () {
        fruit.style.transform = 'translate(' + dx + 'px,' + dy + 'px) scale(.5)';
        fruit.classList.add('sent');
      }, 140);
      setTimeout(function () { AUDIO.say('w_basket'); }, 560);
      setTimeout(function () {
        fruit.style.transition = 'none';
        fruit.style.transform = 'none';
        fruit.classList.remove('sent', 'pop');
        void fruit.offsetWidth;
        fruit.style.transition = '';
        flying = false;
        S.taps++;
        if (S.taps >= 6) { endScreen('4'); }
      }, 1150);
    }

    onTap(fruit, send);
    S.helpTap = function () {
      S.helpless++;
      if (S.helpless < 2) return;
      S.helpless = 0;
      send();
    };
  }

  /* ---------- game 5: the same ---------- */
  function game5() {
    idleStop();
    S.lastGame = '5';
    S.helpless = 0;
    setBack(true);
    var pool = ANIMALS.slice();
    var rounds = [2, 3, 3];
    var idx = 0;

    function round() {
      if (idx >= rounds.length) { endScreen('5'); return; }
      var n = rounds[idx];
      var target = pick(pool);
      var others = shuffle(pool.filter(function (x) { return x !== target; })).slice(0, n - 1);
      var choices = shuffle([target].concat(others));
      screenEl.innerHTML = '<div class="stage"><div class="g5-wrap">' +
        '<div class="g5-target enter">' + ART.photo(target) + '</div>' +
        '<div class="g5-choices ' + (n === 2 ? 'two' : 'three') + '">' +
          choices.map(function (c, i) {
            return '<button class="g5-choice enter" style="animation-delay:' + (i * 80) + 'ms" type="button" data-c="' + c + '">' + ART.photo(c) + '</button>';
          }).join('') +
        '</div></div></div>';
      if (idx === 0) AUDIO.say('g5');
      var done = false;

      function choose(btn) {
        if (done || !btn) return;
        done = true;
        restartAnim(btn, 'hit');
        AUDIO.say('bravo');
        idx++;
        setTimeout(round, 950);
      }

      Array.prototype.forEach.call(screenEl.querySelectorAll('.g5-choice'), function (btn) {
        onTap(btn, function () {
          if (done) return;
          if (btn.getAttribute('data-c') === target) {
            choose(btn);
          } else {
            restartAnim(btn, 'miss');
          }
        });
      });

      S.helpTap = function () {
        S.helpless++;
        if (S.helpless < 2) return;
        S.helpless = 0;
        var hit = null;
        Array.prototype.forEach.call(screenEl.querySelectorAll('.g5-choice'), function (b) {
          if (b.getAttribute('data-c') === target) hit = b;
        });
        choose(hit);
      };
    }
    round();
  }

  /* ---------- end screen: never a dead end ---------- */
  function endScreen(game) {
    S.lastGame = game || S.lastGame;
    S.helpless = 0;
    setBack(true);
    AUDIO.say('end');
    screenEl.innerHTML = '<div class="end-wrap">' +
      '<div class="end-shapes"><span></span><span></span><span></span><span></span></div>' +
      '<div class="end-friend">' + ART.get('cat') + '</div>' +
      '<div class="end-actions">' +
        '<button class="end-btn" type="button" data-act="again">' + ART.get('restart') + '</button>' +
        '<button class="end-btn" type="button" data-act="home">' + ART.get('home') + '</button>' +
      '</div></div>';
    Array.prototype.forEach.call(screenEl.querySelectorAll('.end-btn'), function (btn) {
      onTap(btn, function () {
        if (btn.getAttribute('data-act') === 'again' && GAMES[S.lastGame]) {
          GAMES[S.lastGame]();
        } else {
          home();
        }
      });
    });
    S.helpTap = function () { if (GAMES[S.lastGame]) { GAMES[S.lastGame](); } else { home(); } };
    idleStart(3000, S.helpTap);
  }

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
  backBtn.innerHTML = ART.get('home');
  onTap(backBtn, function () { AUDIO.say('g1'); home(); });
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
  home();

  if ('serviceWorker' in navigator && location.protocol.indexOf('http') === 0) {
    window.addEventListener('load', function () {
      navigator.serviceWorker.register('sw.js').catch(function () {});
    });
  }
})();
