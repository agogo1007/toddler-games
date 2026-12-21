/* Audio bank: every clip is preloaded so a tap makes sound immediately. */
const AUDIO = (function () {
  const KEYS = ['w_ball','w_star','w_duck','w_flower','w_car','w_apple','w_cat','w_dog','w_cow','w_basket','g1','g2','g3','g4','g4b','g5','bravo','end'];
  let bank = {};
  let lang = 'ar';
  let muted = false;

  function load(nextLang) {
    lang = nextLang || lang;
    bank = {};
    KEYS.forEach(function (k) {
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
  function setMuted(v) { muted = !!v; }
  function isMuted() { return muted; }
  return { load: load, say: say, setMuted: setMuted, isMuted: isMuted, KEYS: KEYS };
})();
