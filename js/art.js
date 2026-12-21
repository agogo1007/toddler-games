/* Light flat 2D art. No ids inside SVG so the same art can repeat on a screen. */
const ART = (function () {
  const wrap = (inner) => '<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">' + inner + '</svg>';

  const parts = {
    /* ---------- play objects ---------- */
    ball: wrap(
      '<circle cx="50" cy="52" r="40" fill="#FF7B72"/>' +
      '<path d="M14 38c18-10 54-10 72 0" stroke="#FFF3D6" stroke-width="9" fill="none" stroke-linecap="round"/>' +
      '<path d="M50 12c-12 26-12 54 0 80" stroke="#FFD166" stroke-width="9" fill="none" stroke-linecap="round"/>' +
      '<circle cx="36" cy="34" r="7" fill="#ffffff" opacity=".55"/>'
    ),
    star: wrap(
      '<path d="M50 8l12.4 25.6 28.2 4-20.5 19.9 4.9 28.1L50 72.4 25 85.6l4.9-28.1L9.4 37.6l28.2-4z" fill="#FFC531" stroke="#F0A800" stroke-width="3" stroke-linejoin="round"/>' +
      '<circle cx="43" cy="46" r="2.6" fill="#8a6a00"/><circle cx="57" cy="46" r="2.6" fill="#8a6a00"/>' +
      '<path d="M45 55c3 3 7 3 10 0" stroke="#8a6a00" stroke-width="2.4" fill="none" stroke-linecap="round"/>'
    ),
    duck: wrap(
      '<ellipse cx="50" cy="66" rx="32" ry="22" fill="#FFD84D"/>' +
      '<path d="M22 62c-8-4-10-12-6-16 3 6 8 8 12 9z" fill="#F2C12E"/>' +
      '<circle cx="58" cy="36" r="19" fill="#FFE066"/>' +
      '<path d="M76 36l16 6-16 6z" fill="#FF9F1C"/>' +
      '<circle cx="62" cy="32" r="3.2" fill="#4A3B2A"/>' +
      '<path d="M34 70c8 5 24 5 32 0" stroke="#E9B71F" stroke-width="3" fill="none" stroke-linecap="round"/>' +
      '<path d="M40 84l-4 8M58 86l2 8" stroke="#FF9F1C" stroke-width="5" stroke-linecap="round"/>'
    ),
    flower: wrap(
      '<path d="M50 56v34" stroke="#5AA84B" stroke-width="6" stroke-linecap="round"/>' +
      '<path d="M50 74c-12-2-16-10-16-10 10-2 14 4 16 10z" fill="#74C365"/>' +
      '<g fill="#FF8FB1"><circle cx="50" cy="18" r="12"/><circle cx="76" cy="34" r="12"/><circle cx="66" cy="62" r="12"/><circle cx="34" cy="62" r="12"/><circle cx="24" cy="34" r="12"/></g>' +
      '<circle cx="50" cy="42" r="13" fill="#FFD166"/>' +
      '<circle cx="46" cy="39" r="2.4" fill="#B98A00"/><circle cx="54" cy="39" r="2.4" fill="#B98A00"/>' +
      '<path d="M46 46c3 2 5 2 8 0" stroke="#B98A00" stroke-width="2" fill="none" stroke-linecap="round"/>'
    ),
    car: wrap(
      '<path d="M10 62c0-8 4-10 10-11l8-13c2-3 5-5 9-5h24c4 0 7 2 9 5l8 13c6 1 10 3 10 11v10H10z" fill="#FF6B6B"/>' +
      '<path d="M28 51l7-11c1-2 3-3 5-3h9v14z" fill="#BFE9FF"/>' +
      '<path d="M55 37h7c2 0 3 1 4 3l6 11H55z" fill="#BFE9FF"/>' +
      '<rect x="10" y="62" width="80" height="9" rx="4" fill="#E85555"/>' +
      '<circle cx="30" cy="74" r="10" fill="#4A3B2A"/><circle cx="30" cy="74" r="4" fill="#D9D2C6"/>' +
      '<circle cx="72" cy="74" r="10" fill="#4A3B2A"/><circle cx="72" cy="74" r="4" fill="#D9D2C6"/>' +
      '<circle cx="88" cy="58" r="4" fill="#FFE066"/>'
    ),
    apple: wrap(
      '<path d="M50 30c-6-6-16-8-24-2-10 8-10 26-2 38 6 9 14 14 20 14 3 0 4-2 6-2s3 2 6 2c6 0 14-5 20-14 8-12 8-30-2-38-8-6-18-4-24 2z" fill="#E8453C"/>' +
      '<path d="M50 30c-2-8 0-14 4-18" stroke="#7A5230" stroke-width="6" fill="none" stroke-linecap="round"/>' +
      '<path d="M54 18c8-8 18-8 22-6 0 8-8 16-18 14z" fill="#5AA84B"/>' +
      '<ellipse cx="34" cy="46" rx="6" ry="9" fill="#ffffff" opacity=".35" transform="rotate(-20 34 46)"/>'
    ),
    cat: wrap(
      '<path d="M20 34L16 8l22 12z" fill="#F2A25C"/><path d="M80 34L84 8 62 20z" fill="#F2A25C"/>' +
      '<path d="M24 32l-3-17 14 8z" fill="#FFC2A1"/><path d="M76 32l3-17-14 8z" fill="#FFC2A1"/>' +
      '<circle cx="50" cy="56" r="34" fill="#F7B071"/>' +
      '<circle cx="38" cy="50" r="5" fill="#4A3B2A"/><circle cx="62" cy="50" r="5" fill="#4A3B2A"/>' +
      '<circle cx="40" cy="48" r="1.8" fill="#fff"/><circle cx="64" cy="48" r="1.8" fill="#fff"/>' +
      '<path d="M50 60l-6 5h12z" fill="#E8607A"/>' +
      '<path d="M50 65v5M50 70c-2 3-7 3-9 0M50 70c2 3 7 3 9 0" stroke="#8a5a34" stroke-width="2.4" fill="none" stroke-linecap="round"/>' +
      '<path d="M18 56l14 3M18 66l14-2M82 56l-14 3M82 66l-14-2" stroke="#8a5a34" stroke-width="2.2" stroke-linecap="round"/>'
    ),
    dog: wrap(
      '<ellipse cx="18" cy="52" rx="12" ry="22" fill="#B87A4B"/>' +
      '<ellipse cx="82" cy="52" rx="12" ry="22" fill="#B87A4B"/>' +
      '<circle cx="50" cy="52" r="32" fill="#D89B62"/>' +
      '<ellipse cx="50" cy="70" rx="18" ry="13" fill="#F6E3CB"/>' +
      '<circle cx="38" cy="46" r="5" fill="#4A3B2A"/><circle cx="62" cy="46" r="5" fill="#4A3B2A"/>' +
      '<ellipse cx="50" cy="64" rx="6" ry="4.6" fill="#4A3B2A"/>' +
      '<path d="M50 69v4M50 73c-3 3-8 3-10-1M50 73c3 3 8 3 10-1" stroke="#8a5a34" stroke-width="2.4" fill="none" stroke-linecap="round"/>'
    ),
    cow: wrap(
      '<path d="M22 26c-8-6-14-2-14 4 0 5 5 9 11 9z" fill="#EFD9BE"/><path d="M78 26c8-6 14-2 14 4 0 5-5 9-11 9z" fill="#EFD9BE"/>' +
      '<path d="M30 22c-4-8 0-14 6-14 5 0 8 6 8 12z" fill="#D8C6A8"/><path d="M70 22c4-8 0-14-6-14-5 0-8 6-8 12z" fill="#D8C6A8"/>' +
      '<ellipse cx="50" cy="54" rx="32" ry="34" fill="#FFFFFF"/>' +
      '<path d="M34 28c10-4 16 2 14 10-2 6-12 8-18 4z" fill="#3B3B3B"/>' +
      '<path d="M66 44c8-2 12 4 10 10-2 5-10 6-14 2z" fill="#3B3B3B"/>' +
      '<circle cx="38" cy="50" r="4.6" fill="#4A3B2A"/><circle cx="62" cy="50" r="4.6" fill="#4A3B2A"/>' +
      '<ellipse cx="50" cy="70" rx="18" ry="14" fill="#FFC2CF"/>' +
      '<circle cx="44" cy="68" r="2.6" fill="#D97A93"/><circle cx="56" cy="68" r="2.6" fill="#D97A93"/>'
    ),
    basket: wrap(
      '<path d="M26 44h48l-6 42c-.6 4-4 6-8 6H40c-4 0-7.4-2-8-6z" fill="#C98A4B"/>' +
      '<path d="M22 44h56c3 0 5 2 5 5s-2 5-5 5H22c-3 0-5-2-5-5s2-5 5-5z" fill="#E0A465"/>' +
      '<path d="M34 54l4 38M50 54l1 38M66 54l-4 38" stroke="#A96F35" stroke-width="3.4" stroke-linecap="round" opacity=".7"/>' +
      '<path d="M30 40c4-18 36-18 40 0" stroke="#A96F35" stroke-width="6" fill="none" stroke-linecap="round"/>'
    ),

    /* ---------- covers, tiles, icons ---------- */
    blanket: wrap(
      '<path d="M10 18c0-4 3-7 7-7h66c4 0 7 3 7 7v54c0 3-1 5-3 6l-6 3 6 3 6 3c2 1 3 3 3 6v2H10z" fill="#9E8BE8"/>' +
      '<path d="M10 18c0-4 3-7 7-7h66c4 0 7 3 7 7v5H10z" fill="#B4A4F0"/>' +
      '<path d="M68 23l16-12v12z" fill="#CFC3FA"/>' +
      '<path d="M10 40c13 6 25-6 38 0s25-6 38 0" stroke="#C3B4FA" stroke-width="5" fill="none"/>' +
      '<path d="M10 60c13 6 25-6 38 0s25-6 38 0" stroke="#C3B4FA" stroke-width="5" fill="none"/>' +
      '<circle cx="50" cy="30" r="6" fill="#FFE066"/>'
    ),
    hand: wrap(
      '<rect x="43" y="8" width="15" height="52" rx="7.5" fill="#FFC9A0"/>' +
      '<rect x="40" y="52" width="21" height="12" rx="6" fill="#F0B183"/>' +
      '<path d="M28 66a22 13 0 0 0 44 0" stroke="#F0A96B" stroke-width="5" fill="none" stroke-linecap="round"/>' +
      '<path d="M18 78a33 19 0 0 0 64 0" stroke="#F0A96B" stroke-width="5" fill="none" stroke-linecap="round" opacity=".65"/>'
    ),
    ear: wrap(
      '<path d="M62 20c-20-6-34 8-34 26 0 12 6 18 10 26 3 6 4 16 12 18 8 2 14-4 14-11 0-6-4-9-8-13-4-5-6-9-6-14 0-7 6-12 12-12 5 0 8 3 8 7" fill="#FFD3B0" stroke="#E8A57C" stroke-width="4" stroke-linejoin="round"/>' +
      '<path d="M40 30c6-8 18-6 20 4 2 8-4 12-4 20" stroke="#E8A57C" stroke-width="3.4" fill="none" stroke-linecap="round"/>' +
      '<path d="M20 22c-3 6-3 12 0 18M12 30c0 4 1 8 3 11" stroke="#F0A96B" stroke-width="3.4" stroke-linecap="round" fill="none"/>'
    ),
    peek: wrap(
      '<rect x="12" y="46" width="76" height="46" rx="12" fill="#9E8BE8"/>' +
      '<path d="M12 60c14 7 26-7 38 0s26-7 38 0" stroke="#C3B4FA" stroke-width="5" fill="none"/>' +
      '<circle cx="50" cy="44" r="19" fill="#F7B071"/>' +
      '<path d="M34 32l-2-16 16 9z" fill="#F2A25C"/><path d="M66 32l2-16-16 9z" fill="#F2A25C"/>' +
      '<circle cx="43" cy="42" r="3.4" fill="#4A3B2A"/><circle cx="57" cy="42" r="3.4" fill="#4A3B2A"/>' +
      '<path d="M50 50l-4 3h8z" fill="#E8607A"/>' +
      '<circle cx="34" cy="54" r="5" fill="#FFD3B0"/><circle cx="66" cy="54" r="5" fill="#FFD3B0"/>'
    ),
    send: wrap(
      '<path d="M18 46h26l-4 40c-.4 3-3 5-6 5H28c-3 0-5.6-2-6-5z" fill="#C98A4B"/>' +
      '<path d="M14 46h34c2 0 4 2 4 4s-2 4-4 4H14c-2 0-4-2-4-4s2-4 4-4z" fill="#E0A465"/>' +
      '<path d="M20 42c2-10 22-10 24 0" stroke="#A96F35" stroke-width="4" fill="none" stroke-linecap="round"/>' +
      '<path d="M62 34c-8-6-14-6-20-2" stroke="#5AA84B" stroke-width="4" fill="none" stroke-linecap="round" stroke-dasharray="1 8"/>' +
      '<circle cx="72" cy="26" r="14" fill="#E8453C"/>' +
      '<path d="M72 20c-3-4-9-4-12 0-3 5 0 10 4 12 2 1 4 1 8 0 4-2 7-7 4-12-3-4-9-4-12 0" fill="#E8453C"/>' +
      '<path d="M72 12c0-3 1-5 3-6" stroke="#7A5230" stroke-width="3" fill="none" stroke-linecap="round"/>'
    ),
    twin: wrap(
      '<rect x="6" y="22" width="38" height="56" rx="11" fill="#FFF3D6" stroke="#F2C94C" stroke-width="3"/>' +
      '<rect x="56" y="22" width="38" height="56" rx="11" fill="#FFF3D6" stroke="#F2C94C" stroke-width="3"/>' +
      '<circle cx="25" cy="52" r="11" fill="#E8453C"/><circle cx="75" cy="52" r="11" fill="#E8453C"/>' +
      '<path d="M25 43c0-3 1-5 3-6M75 43c0-3 1-5 3-6" stroke="#7A5230" stroke-width="3" fill="none" stroke-linecap="round"/>' +
      '<path d="M20 48c-3-3-7-1-6 3 1 4 5 6 5 6" fill="#E8453C"/>' +
      '<path d="M70 48c-3-3-7-1-6 3 1 4 5 6 5 6" fill="#E8453C"/>'
    ),
    restart: wrap(
      '<path d="M50 18a32 32 0 1 1-30 21" stroke="#4A3B2A" stroke-width="9" fill="none" stroke-linecap="round"/>' +
      '<path d="M22 12v22h22" stroke="#4A3B2A" stroke-width="9" fill="none" stroke-linecap="round" stroke-linejoin="round"/>'
    ),
    home: wrap(
      '<path d="M50 16L10 50h12v32c0 3 2 5 5 5h46c3 0 5-2 5-5V50h12z" fill="#4A3B2A"/>' +
      '<path d="M40 87V64h20v23z" fill="#FFF8EA"/>'
    ),
    lock: wrap(
      '<rect x="20" y="44" width="60" height="44" rx="12" fill="#4A3B2A"/>' +
      '<path d="M32 44V32a18 18 0 0 1 36 0v12" stroke="#4A3B2A" stroke-width="8" fill="none"/>' +
      '<circle cx="50" cy="64" r="6" fill="#FFF8EA"/>'
    ),
    speakerOn: wrap(
      '<path d="M18 38h14l18-16v56L32 62H18z" fill="#4A3B2A"/>' +
      '<path d="M60 34c8 8 8 24 0 32M70 24c14 14 14 38 0 52" stroke="#4A3B2A" stroke-width="6" fill="none" stroke-linecap="round"/>'
    ),
    speakerOff: wrap(
      '<path d="M18 38h14l18-16v56L32 62H18z" fill="#4A3B2A"/>' +
      '<path d="M62 38l22 24M84 38L62 62" stroke="#4A3B2A" stroke-width="6" stroke-linecap="round"/>'
    ),
    sound: wrap(
      '<path d="M16 38h14l18-16v56L30 62H16z" fill="#4A3B2A"/>' +
      '<path d="M58 34c8 8 8 24 0 32M70 24c14 14 14 38 0 52" stroke="#4A3B2A" stroke-width="6" fill="none" stroke-linecap="round"/>'
    )
  };

  return {
    photo: function (name) { return '<img class="ph" src="img/' + name + '.webp" alt="" draggable="false">'; },
    get(name) { return parts[name] || wrap('<circle cx="50" cy="50" r="36" fill="#E7DCC8"/>'); },
    has(name) { return !!parts[name]; }
  };
})();
