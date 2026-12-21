(function () {
  'use strict';

  var WORD_CLIP = {
    ball: 'w_ball', star: 'w_star', duck: 'w_duck', flower: 'w_flower', car: 'w_car',
    apple: 'w_apple', cat: 'w_cat', dog: 'w_dog', cow: 'w_cow', basket: 'w_basket',
    rooster: 'w_rooster', sheep: 'w_sheep', elephant: 'w_elephant', duckling: 'w_duckling'
  };

  var ANIMALS = ['cat', 'dog', 'rooster', 'duck', 'duckling', 'sheep', 'elephant'];

  var S = {
    lang: localStorage.getItem('al3abi_lang') || 'ar',
    muted: localStorage.getItem('al3abi_muted') === '1',
    taps: 0,
    lastGame: 'home',
    gateTimer: null,
    busy: false
  };

  var screenEl = document.getElementById('screen');
  var muteBtn = document.getElementById('muteBtn');
  var lockBtn = document.getElementById('lockBtn');
  var panel = document.getElementById('panel');

  function pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }
  function shuffle(arr) {
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  }
  function onTap(node, fn) {
    node.addEventListener('pointerdown', function (e) {
      if (e.button && e.button !== 0) return;
      e.preventDefault();
      fn(e);
    }, { passive: false });
  }
  function restartAnim(node, cls) {
    node.classList.remove(cls);
    void node.offsetWidth;
    node.classList.add(cls);
  }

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

  function home() {
    S.lastGame = 'home';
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
        setTimeout(function () {
          tile.style.transform = '';
          GAMES[g]();
        }, 380);
      });
    });
  }

  function game1() {
    S.lastGame = '1';
    S.taps = 0;
    var objs = ['ball', 'star', 'duck', 'flower', 'car', 'apple'];
    screenEl.innerHTML = '<div class="stage"><div class="g1-grid">' +
      objs.map(function (o, i) {
        return '<button class="obj enter" style="animation-delay:' + (i * 70) + 'ms" type="button" data-obj="' + o + '">' + ART.get(o) + '</button>';
      }).join('') + '</div></div>';
    AUDIO.say('g1');
    Array.prototype.forEach.call(screenEl.querySelectorAll('.obj'), function (btn) {
      onTap(btn, function () {
        var o = btn.getAttribute('data-obj');
        AUDIO.say(WORD_CLIP[o]);
        restartAnim(btn, 'pop');
        S.taps++;
        if (S.taps >= 7 && !S.busy) { S.busy = true; setTimeout(function () { S.busy = false; endScreen('1'); }, 650); }
      });
    });
  }

  function game2() {
    S.lastGame = '2';
    S.taps = 0;
    var round = 0;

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
          S.taps++;
          if (S.taps >= 7 && !S.busy) {
            S.busy = true;
            setTimeout(function () { S.busy = false; AUDIO.say('bravo'); }, 500);
            setTimeout(function () { endScreen('2'); }, 1400);
          } else if (S.taps % 3 === 0) {
            round++;
            setTimeout(draw, 700);
          }
        });
      });
    }
    draw();
    AUDIO.say('g2');
  }

  function game3() {
    S.lastGame = '3';
    var lifted = 0, asked = false, found = 0;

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
        onTap(cover, function () {
          if (cover.classList.contains('lifted')) return;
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
              var askBar = screenEl.querySelector('.g3-ask');
              if (askBar) askBar.classList.remove('hidden');
            }, 900);
          }
        });
      });

      Array.prototype.forEach.call(screenEl.querySelectorAll('.reveal'), function (rev) {
        onTap(rev, function () {
          if (!asked) return;
          restartAnim(rev, 'bounce');
          if (rev.getAttribute('data-a') === 'cat') {
            AUDIO.say('bravo');
            found++;
            setTimeout(function () {
              if (found >= 2) { endScreen('3'); } else { build(); }
            }, 1100);
          }
        });
      });
    }
    build();
  }

  function game4() {
    S.lastGame = '4';
    S.taps = 0;
    screenEl.innerHTML = '<div class="stage"><div class="g4-stage">' +
      '<div class="g4-basket">' + ART.get('basket') + '</div>' +
      '<div class="g4-fruit">' + ART.get('apple') + '</div>' +
      '</div></div>';
    AUDIO.say('g4');
    var fruit = screenEl.querySelector('.g4-fruit');
    var basket = screenEl.querySelector('.g4-basket');
    var flying = false;

    onTap(fruit, function () {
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
    });
  }

  function game5() {
    S.lastGame = '5';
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
      Array.prototype.forEach.call(screenEl.querySelectorAll('.g5-choice'), function (btn) {
        onTap(btn, function () {
          if (done) return;
          if (btn.getAttribute('data-c') === target) {
            done = true;
            restartAnim(btn, 'hit');
            AUDIO.say('bravo');
            idx++;
            setTimeout(round, 950);
          } else {
            restartAnim(btn, 'miss');
          }
        });
      });
    }
    round();
  }

  function endScreen(game) {
    S.lastGame = game || S.lastGame;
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
  }

  function openPanel() { panel.hidden = false; paintPanel(); }
  function closePanel() { panel.hidden = true; }

  function paintPanel() {
    Array.prototype.forEach.call(panel.querySelectorAll('[data-lang]'), function (b) {
      b.classList.toggle('on', b.getAttribute('data-lang') === S.lang);
    });
    Array.prototype.forEach.call(panel.querySelectorAll('[data-sound]'), function (b) {
      b.classList.toggle('on', (b.getAttribute('data-sound') === '1') !== S.muted);
    });
  }

  var gateRing = null;
  function startGate() {
    if (gateRing) return;
    gateRing = document.createElement('div');
    gateRing.className = 'gate-ring';
    gateRing.innerHTML = '<div class="ring"></div>';
    document.body.appendChild(gateRing);
    S.gateTimer = setTimeout(function () { stopGate(); openPanel(); }, 2000);
  }
  function stopGate() {
    if (S.gateTimer) { clearTimeout(S.gateTimer); S.gateTimer = null; }
    if (gateRing) { gateRing.remove(); gateRing = null; }
  }

  onTap(lockBtn, startGate);
  ['pointerup', 'pointercancel', 'pointerleave'].forEach(function (ev) {
    lockBtn.addEventListener(ev, stopGate);
  });
  onTap(muteBtn, function () { applyMuted(!S.muted); });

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

  lockBtn.innerHTML = ART.get('lock');
  applyLang(S.lang);
  applyMuted(S.muted);
  home();

  if ('serviceWorker' in navigator && location.protocol.indexOf('http') === 0) {
    window.addEventListener('load', function () {
      navigator.serviceWorker.register('sw.js').catch(function () {});
    });
  }
})();
