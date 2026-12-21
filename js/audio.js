/* Audio bank: every clip is preloaded so a tap makes sound immediately.
   play(key, done) reports when a clip has actually finished, so the game can wait
   for one clip to end before starting the next one. */
const AUDIO = (function () {
  const KEYS = ['w_ball','w_star','w_duck','w_flower','w_car','w_apple',
    'w_cat','w_dog','w_cow','w_basket','w_rabbit','w_horse','w_lion','w_monkey',
    'w_giraffe','w_turtle','w_frog','w_fish','w_bird','w_butterfly',
    'w_rooster','w_sheep','w_elephant','w_duckling',
    'g1','g2','g3','g4','g4b','g5','bravo','end',
    'put_cat','put_dog','put_duck','put_duckling','put_sheep','put_rooster','put_elephant',
    'put_rabbit','put_cow','put_horse','put_lion','put_monkey','put_giraffe',
    'put_turtle','put_frog','put_fish','put_bird','put_butterfly',
    'praise1','praise2','praise3'];
  // clips that exist in Arabic only
  const AR_ONLY = ['put_cat','put_dog','put_duck','put_duckling','put_sheep','put_rooster','put_elephant',
    'put_rabbit','put_cow','put_horse','put_lion','put_monkey','put_giraffe',
    'put_turtle','put_frog','put_fish','put_bird','put_butterfly',
    'w_rabbit','w_cow','w_horse','w_lion','w_monkey','w_giraffe',
    'w_turtle','w_frog','w_fish','w_bird','w_butterfly',
    'praise1','praise2','praise3'];
  let bank = {};
  let lang = 'ar';
  let muted = false;
  let seq = 0;

  function load(nextLang) {
    lang = nextLang || lang;
    bank = {};
    KEYS.forEach(function (k) {
      if (lang !== 'ar' && AR_ONLY.indexOf(k) !== -1) return;
      try {
        const a = new Audio('audio/' + lang + '/' + k + '.mp3');
        a.preload = 'auto';
        a.volume = 0.9;
        bank[k] = a;
      } catch (e) {}
    });
  }

  function has(k) { return !!bank[k]; }

  /* Plays one clip and calls done() once it has ended (or could not play at all).
     A stopAll() before it ends cancels done, so an interrupted clip never
     starts the next one. */
  function play(k, done) {
    const mine = ++seq;
    const finish = function () {
      if (mine !== seq) return;
      seq++;
      if (done) done();
    };
    const a = bank[k];
    if (muted || !a) { if (done) setTimeout(finish, 0); return; }
    try {
      a.pause();
      a.currentTime = 0;
    } catch (e) {}
    a.addEventListener('ended', finish, { once: true });
    const p = a.play();
    if (p && p.catch) p.catch(function () { finish(); });
    /* backstop: some WebViews never fire 'ended' for a short clip */
    const watch = setInterval(function () {
      if (mine !== seq) { clearInterval(watch); return; }
      if (a.ended) { clearInterval(watch); finish(); }
    }, 250);
    setTimeout(function () { clearInterval(watch); }, 20000);
  }

  function say(k) {
    if (muted) return;
    const a = bank[k];
    if (!a) return;
    try {
      a.currentTime = 0;
      const p = a.play();
      if (p && p.catch) p.catch(function () {});
    } catch (e) {}
  }

  function stopAll() {
    seq++;
    Object.keys(bank).forEach(function (k) {
      try { bank[k].pause(); bank[k].currentTime = 0; } catch (e) {}
    });
  }

  function setMuted(v) { muted = !!v; }
  function isMuted() { return muted; }
  return { load: load, say: say, play: play, has: has, stopAll: stopAll, setMuted: setMuted, isMuted: isMuted, KEYS: KEYS };
})();
