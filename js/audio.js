/* Audio bank: every clip is preloaded so a tap makes sound immediately. */
const AUDIO = (function () {
  const KEYS = ['w_ball','w_star','w_duck','w_flower','w_car','w_apple','w_cat','w_dog','w_cow','w_basket',
    'g1','g2','g3','g4','g4b','g5','bravo','end',
    'w_rooster','w_sheep','w_elephant','w_duckling',
    'put_cat','put_dog','put_duck','put_duckling','put_sheep','put_rooster','put_elephant',
    'praise1','praise2','praise3'];
  // clips that exist in Arabic only
  const AR_ONLY = ['put_cat','put_dog','put_duck','put_duckling','put_sheep','put_rooster','put_elephant',
    'praise1','praise2','praise3'];
  let bank = {};
  let lang = 'ar';
  let muted = false;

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
    Object.keys(bank).forEach(function (k) {
      try { bank[k].pause(); bank[k].currentTime = 0; } catch (e) {}
    });
  }
  function setMuted(v) { muted = !!v; }
  function isMuted() { return muted; }
  return { load: load, say: say, stopAll: stopAll, setMuted: setMuted, isMuted: isMuted, KEYS: KEYS };
})();
