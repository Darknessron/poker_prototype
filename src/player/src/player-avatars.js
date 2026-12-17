(() => {
  // Small, self-contained vector portraits for both the picker and the profile.
  const avatars = new Map();
  const ink = '#141419', gold = 'url(#gold)', ivory = '#fff0cd';
  const shape = (d, fill = ink) => `<path fill="${fill}" d="${d}"/>`;
  const disc = (x, y, r, fill) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}"/>`;
  const mirror = part => part + `<g transform="translate(96 0) scale(-1 1)">${part}</g>`;
  const jewel = (x, y, r, fill) => shape(`M${x} ${y-r}l${r*.75} ${r} -${r*.75} ${r} -${r*.75} -${r}Z`, fill);
  const spade = shape('M48 18C38 31 21 38 21 52C21 66 38 72 46 60Q45 70 37 77H59Q51 70 50 60C58 72 75 66 75 52C75 38 58 31 48 18Z', gold);
  const crown = shape('M23 18L36 27 48 10 60 27 73 18 67 38H29Z',gold) + jewel(48,28,6,ink);
  const eyes = mirror(shape('M29 43L43 46 41 50 34 49Z'));
  const jacket = shape('M3 96Q6 73 37 69H59Q90 73 93 96Z') +
    mirror(shape('M21 79L34 70 46 96 29 86 32 82Z',gold));
  function addAvatar(id, name, light, dark, art) {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96">
      <defs>
        <linearGradient id="gold" x2=".5" y2="1"><stop stop-color="#fff2a1"/><stop offset=".55" stop-color="#ffce54"/><stop offset="1" stop-color="#cb8031"/></linearGradient>
        <linearGradient id="bg" x2=".25" y2="1"><stop stop-color="${light}"/><stop offset="1" stop-color="${dark}"/></linearGradient>
      </defs>
      ${disc(48,48,48,'url(#bg)')}${art}
      <circle cx="48" cy="48" r="46.8" fill="none" stroke="#ffdf88" stroke-opacity=".55" stroke-width="1.6"/>
    </svg>`;
    avatars.set(id, {name, src:'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg)});
  }

  addAvatar('king','黑桃國王','#ffe561','#8e4c16', jacket +
    shape('M23 31H73L76 63 48 86 20 63Z') +
    shape('M28 35H68V53L59 61 48 55 37 61 28 53Z',ivory) + eyes +
    mirror(shape('M48 58Q40 54 27 65Q38 70 48 62Z',gold)) + jewel(48,72,5,gold) + crown);
  addAvatar('queen','紅心女王','#ea7679','#631532', jacket +
    shape('M15 83L20 43Q21 16 48 16T76 43L81 83 55 70H41Z') +
    shape('M28 44Q42 41 48 30Q54 41 68 44L63 61 48 72 33 61Z',ivory) +
    mirror(shape('M30 46L44 48 39 51 34 50Z') + jewel(25,60,7,gold)) +
    shape('M42 60H54L48 64Z','#a32842') + crown + shape('M48 30C35 21 47 18 48 23C49 18 61 21 48 30','#ae2043'));
  addAvatar('joker','百變小丑','#a295e6','#42306c', jacket +
    shape('M24 35H72L67 62 48 79 29 62Z',ivory) +
    shape('M17 39Q12 2 48 24Q84 2 79 39Q68 22 48 43Q28 22 17 39') +
    shape('M48 43Q68 22 79 39Q84 2 48 24Z','#b02e49') +
    mirror(disc(16,39,5,gold)+jewel(37,48,9,ink)) + jewel(48,31,6,gold) +
    shape('M33 58Q48 66 63 58Q48 79 33 58','#b02e49'));
  const shades = mirror(shape('M25 43H46L43 54Q27 58 25 43') + shape('M29 46H38L30 49Z',gold)) + shape('M44 45H52V48H44Z');
  addAvatar('dealer','金牌荷官','#7ec5ae','#073d40',jacket +
    shape('M32 67H64L48 96Z',ivory) + shape('M37 72L48 77 59 72V83L48 79 37 83Z') +
    shape('M24 29H72L67 58 48 71 29 58Z','#e6ac78') +
    shape('M23 47Q10 15 41 16L70 10 65 19Q81 20 72 47L61 31 31 37Z') +
    shape('M32 28L60 20 50 27Z',gold) + shades + shape('M41 60H55L48 63Z'));
  addAvatar('midnight','午夜牌手','#ffcf54','#9c4328',jacket +
    shape('M14 72Q17 11 48 11T82 72L61 82 48 90 35 82Z') +
    shape('M24 58Q26 30 48 26Q70 30 72 58L48 77Z','#353445') +
    shape('M24 58L48 34 72 58 48 78Z') +
    mirror(shape('M30 50L44 54 42 57 35 56Z',gold)) + jewel(48,19,5,gold));
  addAvatar('highroller','高帽紳士','#8baedc','#28314e',jacket +
    shape('M26 37H70L65 65 48 74 31 65Z',ivory) + shades +
    shape('M12 39L27 33 23 13H73L69 33 84 39 81 43H15Z') +
    shape('M26 26H70L69 33H27Z',gold) + jewel(59,29,5,ink) +
    mirror(shape('M48 61Q45 55 39 59L32 60Q36 67 48 63Z')));

  addAvatar('panther','暗夜黑豹','#ffea74','#cc832b',
    mirror(shape('M15 16L39 29 19 48Z')+shape('M20 24L33 30 23 38Z','#855327')) +
    shape('M11 57L25 32 48 23 71 32 85 57 65 77 48 85 31 77Z') +
    mirror(shape('M20 43L42 51 39 56 29 53Z',gold) + shape('M28 66L42 62 38 68Z','#59515a')) +
    jewel(48,36,8,gold) + shape('M41 60H55L48 66Z',gold));
  addAvatar('fox','紅鑽狐狸','#ad5961','#522333',
    shape('M11 15L39 31H57L85 15 76 48 85 60 48 85 11 60 20 48Z','#ef8035') +
    mirror(shape('M18 25L35 35 23 43Z') + shape('M11 60Q29 49 48 73V85Z',ivory) +
      shape('M24 47L42 53 40 58 30 54Z')) + jewel(48,43,10,'#a41d31') + shape('M40 71H56L48 79Z'));
  addAvatar('owl','金眼夜梟','#6cb4a9','#0c4446',
    shape('M12 17L48 30 84 17 78 41Q85 69 48 85Q11 69 18 41Z') +
    mirror(disc(33,49,14,gold)+disc(33,49,9,ink)+disc(36,46,3,ivory)+shape('M13 22L45 35 45 42Z','#e4ac4e')) +
    jewel(48,62,8,gold)+jewel(48,25,8,ivory));
  addAvatar('ace','黑桃王牌','#525162','#161526',
    '<g transform="rotate(-17 42 48)">'+shape('M19 23H59V76H19Z',gold)+'</g>' +
    '<g transform="rotate(12 53 48)"><rect x="30" y="15" width="46" height="63" rx="5" fill="#fff3d0" stroke="#191820" stroke-width="3"/>' +
    '<g transform="translate(26 21) scale(.56)">'+spade.replace(gold,ink)+'</g>' +
    jewel(38,25,5,'#be3044')+jewel(68,68,5,'#be3044')+'</g>');
  addAvatar('chip','皇家籌碼','#c9414b','#641224',
    '<circle cx="48" cy="48" r="40" fill="none" stroke="#ffe6a4" stroke-width="10" stroke-dasharray="14 17.416"/>' +
    disc(48,48,32,gold) + disc(48,48,29,ink) +
    '<g transform="translate(14.4 14.4) scale(.7)">'+spade+'</g>');
  addAvatar('trophy','冠軍金盃','#445774','#101827',
    mirror(shape('M30 26H12Q13 55 38 55L35 49Q22 47 20 32H30Z',gold)) +
    shape('M24 19H72Q71 53 53 58V68L66 73V78H30V73L43 68V58Q25 53 24 19Z',gold) +
    shape('M24 19H48V58Q25 56 24 19Z','#ffe88a') +
    shape('M48 25L52 33 61 34 54 41 56 50 48 45 40 50 42 41 35 34 44 33Z'));

  const keys = [...avatars.keys()];
  function avatarId(playerId, choice) {
    if (avatars.has(choice)) return choice;
    const number = Number(String(playerId).match(/\d+$/)?.[0] ?? 0);
    return keys[number % keys.length];
  }
  function source(playerId, choice) {
    return avatars.get(avatarId(playerId, choice)).src;
  }
  window.RiverAvatars = { avatars, avatarId, source };
})();
