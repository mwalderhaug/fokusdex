'use strict';
/* Fokusdex – kampmotoren: reglene for en kamp, uten skjerm.
   Motoren endrer kampens tilstand med en gang og gir tilbake en liste hendelser som skjermen (bui.js) spiller av i rekkefølge.
   Trenere, ligaen og Battle Frontier ligger i league.js. XP deles ut etter kampen, ikke underveis. */

/* Typetabellen (med Fairy). For hver angrepstype: supereffektivt mot / lite effektivt mot / ingen effekt på. */
const TCH = { normal: '/rock steel/ghost', fighting: 'normal rock steel ice dark/flying poison bug psychic fairy/ghost', flying: 'fighting bug grass/rock steel electric/', poison: 'grass fairy/poison ground rock ghost/steel',
  ground: 'poison rock steel fire electric/bug grass/flying', rock: 'flying bug fire ice/fighting ground steel/', bug: 'grass psychic dark/fighting flying poison ghost steel fire fairy/', ghost: 'ghost psychic/dark/normal',
  steel: 'rock ice fairy/steel fire water electric/', fire: 'bug steel grass ice/rock fire water dragon/', water: 'ground rock fire/water grass dragon/', grass: 'ground rock water/flying poison bug steel fire grass dragon/',
  electric: 'flying water/grass electric dragon/ground', psychic: 'fighting poison/steel psychic/dark', ice: 'flying ground grass dragon/steel fire water ice/', dragon: 'dragon/steel/fairy', dark: 'ghost psychic/fighting dark fairy/', fairy: 'fighting dragon dark/poison steel fire/' };
const CH = TYPES.map(t => { const row = TYPES.map(() => 1); TCH[t].split('/').forEach((l, k) => l.split(' ').filter(Boolean).forEach(x => { row[TYPES.indexOf(x)] = [2, 0.5, 0][k]; })); return row; });
/* GRAV settes for hver runde: under Gravity treffer Ground-angrep også de som flyr eller svever. */
let GRAV = 0;
const typeEff = (t, b, o) => {
  const V = b.v || {}, gr = GRAV || V.smack;
  if (t === 4 && !gr && (V.mag || V.tele)) return 0;
  /* o = { scrappy, wind }: Scrappy lar Normal og Fighting treffe Ghost, og i de sterke vindene (Delta Stream) er Flying ikke svak mot noe. */
  const one = x => { const c = CH[t][x]; if (c) return o && o.wind && x === 2 && c === 2 ? 1 : c; return (t === 4 && x === 2 && gr) || ((V.fore === 1 || (o && o.scrappy)) && x === 7 && (t === 0 || t === 1)) || (V.fore === 2 && x === 16 && t === 13) ? 1 : 0; };
  /* Roost: flygetypen er borte resten av runden (en ren Flying-type står da uten type). */
  const ty = V.roost ? b.ty.map(x => x === 2 ? -1 : x) : b.ty;
  return (ty[0] >= 0 ? one(ty[0]) : 1) * (ty[1] >= 0 && ty[1] !== ty[0] ? one(ty[1]) : 1);
};
const stgM = s => s >= 0 ? (2 + s) / 2 : 2 / (2 - s);
const accM = s => s >= 0 ? (3 + s) / 3 : 3 / (3 - s);
const clampS = v => Math.max(-6, Math.min(6, v));
const Z8 = () => [0, 0, 0, 0, 0, 0, 0, 0];
const STN = ['HP', 'Attack', 'Defense', 'Sp. Atk', 'Sp. Def', 'Speed', 'accuracy', 'evasiveness'];
const AIL = { 1: 'par', 2: 'slp', 3: 'frz', 4: 'brn', 5: 'psn' };
const AILTXT = { par: 'is paralyzed! It may be unable to move!', slp: 'fell asleep!', frz: 'was frozen solid!', brn: 'was burned!', psn: 'was poisoned!' };
/* RECHARGE: angrepene som gir hviletur (mek1b, Jazz 15.12: signaturen Roar of Time hviler ikke, og raidbossene hviler aldri). rechOf: må u hvile etter angrepet n? */
const RECHARGE = new Set(['Hyper Beam', 'Giga Impact', 'Blast Burn', 'Frenzy Plant', 'Hydro Cannon', 'Rock Wrecker']), BOOM = new Set(['Explosion', 'Self-Destruct']);
const rechOf = (u, n) => RECHARGE.has(n) && !(u && u.big);
/* mek1: KI-en trekker RECHP poeng fra et angrep med hviletur, så et annet som også slår ut, velges (hvileturen koster nå også når målet besvimer). 25 er nok til
   at støyen i valget (±10 %) aldri snur det når begge slår ut. */
const RECHP = 25;
/* To-runders angrep: [tekst i første runde, 1 = utenfor rekkevidde mens den lader]. */
const CHARGE = { 'Fly': ['flew up high!', 1], 'Dig': ['burrowed its way under the ground!', 1], 'Bounce': ['sprang up!', 1], 'Dive': ['hid underwater!', 1], 'Shadow Force': ['vanished instantly!', 1],
  'Sky Drop': ['took its foe into the sky!', 1],
  'Solar Beam': ['absorbed light!', 0], 'Skull Bash': ['tucked in its head!', 0], 'Razor Wind': ['whipped up a whirlwind!', 0], 'Sky Attack': ['became cloaked in a harsh light!', 0],
  'Freeze Shock': ['became cloaked in a freezing light!', 0], 'Ice Burn': ['became cloaked in freezing air!', 0] };
/* Den som er utenfor rekkevidde (i lufta, under jorda eller under vann), kan likevel treffes av noen få angrep, og da med dobbel styrke for dem i AWAY2. */
const AIRHIT = ['Gust', 'Twister', 'Thunder', 'Hurricane', 'Sky Uppercut', 'Smack Down'];
const AWAYHIT = { 'Fly': AIRHIT, 'Bounce': AIRHIT, 'Sky Drop': AIRHIT, 'Dig': ['Earthquake', 'Magnitude', 'Fissure'], 'Dive': ['Whirlpool'] }, AWAY2 = new Set(['Gust', 'Twister', 'Earthquake', 'Magnitude', 'Whirlpool']);
const awayMv = b => b.v.away && b.v.lock ? (b.v.lock.mi != null ? MOVES[b.v.lock.mi][0] : b.mv[b.v.lock.k] ? MOVES[b.mv[b.v.lock.k].i][0] : '') : '';   /* mek4 M1 */
const reaches = (m, t) => (AWAYHIT[awayMv(t)] || []).includes(m[0]);
/* Angrep som tiner brukeren, og angrep som slår dobbelt og aldri bommer mot en som har brukt Minimize. */
const DEFROST = new Set(['Flame Wheel', 'Sacred Fire', 'Flare Blitz', 'Scald', 'Fusion Flare']), STOMP = new Set(['Stomp', 'Steamroller', 'Body Slam', 'Dragon Rush', 'Heavy Slam', 'Heat Crash']);
/* Låser brukeren: raseri i 2–3 runder (så forvirring), rulling i opptil fem runder med doblet styrke per treff, og angrep som dobles når de gjentas. */
const RAGE = new Set(['Outrage', 'Thrash', 'Petal Dance']), ROLL = new Set(['Rollout', 'Ice Ball']), CHAIN = new Set(['Fury Cutter', 'Echoed Voice']);
const WXTXT = { rain: ['It started to rain!', 'The rain stopped.'], sun: ['The sunlight turned harsh!', 'The harsh sunlight faded.'], sand: ['A sandstorm kicked up!', 'The sandstorm subsided.'], hail: ['It started to hail!', 'The hail stopped.'] };
const STRUGGLE = ['Struggle', 0, 50, 0, 1, 0, 0, 0, 0, -25, 0, 0, [], 0, 0, 0, 0, 0, 1];
const bstSum = id => BST[id - 1].reduce((a, c) => a + c, 0);
/* Angrep med fast skade. 0 betyr at angrepet slår feil. */
const FIXED = { 'Dragon Rage': () => 40, 'Sonic Boom': () => 20, 'Seismic Toss': u => u.lv, 'Night Shade': u => u.lv, 'Super Fang': (u, t) => Math.max(1, Math.floor(t.hp / 2)),
  'Psywave': u => Math.max(1, Math.floor(u.lv * (0.5 + Math.random()))), 'Endeavor': (u, t) => Math.max(0, t.hp - u.hp), 'Final Gambit': u => u.hp,
  'Counter': u => u.v.hit && u.v.hit.p === 1 ? u.v.hit.d * 2 : 0, 'Mirror Coat': u => u.v.hit && u.v.hit.p === 2 ? u.v.hit.d * 2 : 0, 'Metal Burst': u => u.v.hit ? Math.floor(u.v.hit.d * 1.5) : 0 };
/* Angrep der styrken regnes ut i kampen. */
const hpPow = u => { const f = u.hp / u.max; return f < 0.042 ? 200 : f < 0.105 ? 150 : f < 0.21 ? 100 : f < 0.355 ? 80 : f < 0.69 ? 40 : 20; };
/* VEKT i hektogram (fra PokeAPI, som resten av dataene), for de fire angrepene som regner med den. MEGAWT: Mega-former med en annen vekt enn arten
   (plass i MEGA + 1). Low Kick og Grass Knot: jo tyngre mål, jo hardere (20–120). Heavy Slam og Heat Crash: jo tyngre brukeren er mot målet (40–120). */
const WT = '69,130,1000,85,190,905,90,225,855,29,99,320,32,100,295,18,300,395,35,185,20,380,69,650,60,300,120,295,70,200,600,90,195,620,75,400,99,199,55,120,75,550,54,86,186,54,295,300,125,8,333,42,320,196,766,280,320,190,1550,124,200,540,195,565,480,195,705,1300,40,64,155,455,550,200,1050,3000,300,950,360,785,60,600,150,392,852,900,1200,300,300,40,1325,1,1,405,2100,324,756,65,600,104,666,25,1200,65,450,498,502,655,10,95,1150,1200,346,350,800,80,250,150,390,345,800,545,560,406,300,445,550,884,100,2350,2200,40,65,290,245,250,365,75,350,115,405,590,4600,554,526,600,33,165,2100,1220,40,64,158,1005,79,190,795,95,250,888,60,325,212,408,108,356,85,335,750,120,225,20,30,10,15,32,20,150,78,133,615,58,85,285,380,339,5,10,30,115,18,85,380,85,750,265,270,21,795,10,50,285,415,72,1258,140,648,4000,78,487,39,1180,205,540,280,88,1258,350,550,65,558,50,120,285,160,2200,505,108,350,1520,335,1200,325,712,580,210,480,60,235,214,755,468,1780,1980,1870,720,1520,2020,2160,1990,50,50,216,522,25,195,520,76,280,819,136,370,175,325,36,100,284,115,316,26,325,550,40,280,596,23,198,95,280,66,202,484,17,36,45,392,240,465,1305,55,120,12,163,405,840,864,2538,20,970,110,326,110,115,600,1200,3600,112,315,152,402,42,42,177,177,20,103,800,208,888,1300,3980,240,2200,804,306,715,50,150,153,820,513,774,12,206,403,525,1680,1540,19,236,115,328,215,1080,238,604,125,682,74,1620,8,220,23,125,150,306,1000,10,470,140,168,2565,395,876,1506,525,270,226,234,87,421,1105,1026,952,2025,5500,2300,1750,2050,400,600,3520,9500,2065,11,608,102,970,3100,62,220,550,52,230,845,20,155,249,200,315,22,255,95,305,420,12,145,315,1025,570,1495,34,65,233,55,385,39,295,335,33,93,63,299,203,12,150,55,333,44,273,39,438,6,192,380,605,1870,150,130,244,19,1080,205,560,950,1050,202,540,495,3000,120,615,230,444,270,70,240,650,505,1355,340,1800,1400,2828,1286,1386,680,380,515,255,259,425,2910,340,520,3400,1066,266,3,3,3,3,6830,3360,4300,4200,7500,856,31,14,505,21,3200,40,81,160,630,99,555,1500,59,245,946,116,270,41,147,610,101,375,105,305,110,280,135,290,233,605,21,150,290,298,795,180,1020,2600,21,105,85,404,310,125,400,870,45,170,620,555,510,25,73,205,53,585,2005,6,66,66,163,180,152,334,963,375,929,280,145,2000,118,300,140,15,765,165,810,95,320,310,1073,125,811,58,75,58,180,440,10,80,201,55,242,57,410,575,195,925,50,59,330,10,105,330,1350,316,6,143,188,1100,210,510,810,3,220,805,90,345,31,130,343,180,360,1055,85,2600,1480,77,253,110,200,355,1390,920,3300,102,700,946,105,410,90,395,580,330,173,500,1600,288,460,2500,2600,2000,630,610,3300,3450,680,3250,485,65,825'.split(',').map(Number), MEGAWT = {1:1555,2:1105,3:1005,4:1011,5:405,6:505,7:380,8:260,9:423,11:1255,12:1200,14:1000,16:590,17:3050,18:790,19:2900,20:1270,21:330,22:2010,23:1088,25:7400,26:1250,27:625,28:404,29:495,30:2550,31:552,33:1020,35:1610,36:235,37:3950,39:440,40:1303,41:3205,43:130,44:80,45:490,46:490,47:3502,48:1126,49:9429,50:520,51:700,52:4300,53:9997,54:3920,55:500,56:283,58:990,59:575,60:494,61:1850,62:564,63:296,64:5700,65:2400,66:1803,67:600,68:320,69:2305,70:310,71:1800,72:696,74:6500};
const wtOf = b => (b.mega && MEGAWT[b.mega]) || WT[b.id - 1] || 500;
const wPow = (u, t) => { const w = wtOf(t) / 10; return w < 10 ? 20 : w < 25 ? 40 : w < 50 ? 60 : w < 100 ? 80 : w < 200 ? 100 : 120; };
const hvPow = (u, t) => { const r = wtOf(u) / wtOf(t); return r >= 5 ? 120 : r >= 4 ? 100 : r >= 3 ? 80 : r >= 2 ? 60 : 40; };
const VPOW = { 'Flail': hpPow, 'Reversal': hpPow, 'Low Kick': wPow, 'Grass Knot': wPow, 'Heavy Slam': hvPow, 'Heat Crash': hvPow, 'Return': () => 102, 'Frustration': () => 60,
  'Electro Ball': (u, t, B) => { const r = spdB(B, u) / Math.max(1, spdB(B, t)); return r >= 4 ? 150 : r >= 3 ? 120 : r >= 2 ? 80 : r >= 1 ? 60 : 40; },
  'Gyro Ball': (u, t, B) => Math.max(1, Math.min(150, Math.floor(25 * spdB(B, t) / Math.max(1, spdB(B, u))) + 1)),
  'Wring Out': (u, t) => 1 + Math.floor(120 * t.hp / t.max), 'Crush Grip': (u, t) => 1 + Math.floor(120 * t.hp / t.max),
  'Punishment': (u, t) => Math.min(200, 60 + 20 * t.sg.reduce((a, b) => a + Math.max(0, b), 0)), 'Magnitude': () => [10, 30, 50, 70, 90, 110, 150][[0, 1, 1, 2, 2, 2, 2, 3, 3, 3, 3, 3, 3, 4, 4, 4, 4, 5, 5, 6][rnd(20)]],
  'Present': () => [40, 80, 120][rnd(3)], 'Spit Up': u => 100 * (u.v.stock || 1), 'Natural Gift': () => 70, 'Fling': () => 50, 'Bide': () => 60,
  /* Trump Card blir sterkere jo mindre PP som er igjen etter bruken. */
  'Trump Card': u => { const x = u.mv.find(y => MOVES[y.i][0] === 'Trump Card'), pp = x ? x.pp : 4; return pp >= 4 ? 40 : pp === 3 ? 50 : pp === 2 ? 60 : pp === 1 ? 80 : 200; },
  /* Snittet per slag, til motstanderens vurdering. I selve angrepet regnes hvert slag for seg (se useMove). */
  'Beat Up': (u, t, B) => { const l = beatUp(B, u); return l.reduce((a, c) => a + c, 0) / l.length; }, 'Triple Kick': () => 20 };
/* Beat Up: ett slag fra hver på laget som er frisk (brukeren selv slår alltid). Styrken følger den som slår: 5 + base Attack / 10, altså rundt 10–20 per slag. */
const beatUp = (B, u) => (B.me.includes(u) ? B.me : B.foe).filter(b => b === u || (b.hp > 0 && !b.status)).map(b => 5 + Math.floor(BST[b.id - 1][1] / 10));
/* Antall treff. Angrep med 2–5 treff: en tredel hver for 2 og 3, en sjettedel hver for 4 og 5. avg = forventet antall (til vurderinger). */
const hitsFor = (B, u, m, avg) => m[0] === 'Beat Up' ? beatUp(B, u).length : !m[13] ? 1 : m[13] === m[14] ? m[13] : ab(u) === 'skilllink' ? m[14] : avg ? 3 : [2, 2, 3, 3, 4, 5][rnd(6)];
/* Angrep som skifter type: Hidden Power følger brukerens IV-er, Weather Ball følger været. Gir en kopi av angrepet med riktig type. */
const hpType = iv => 1 + Math.floor(((iv[0] & 1) + 2 * (iv[1] & 1) + 4 * (iv[2] & 1) + 8 * (iv[5] & 1) + 16 * (iv[3] & 1) + 32 * (iv[4] & 1)) * 15 / 63);
const WXT = { sun: 9, rain: 10, sand: 5, hail: 14 };
function mvEff(B, u, m) {
  let ty = m[1];
  if (m[0] === 'Hidden Power' && u && u.src && u.src.iv) ty = hpType(u.src.iv);
  else if (m[0] === 'Weather Ball' && u && ab(u) === 'megasol') ty = 9;
  else if (m[0] === 'Weather Ball' && B && WXT[B.wx.k] != null) ty = WXT[B.wx.k];
  else if (m[0] === 'Judgment' && u && u.src && plateTy(u.src) >= 0) ty = plateTy(u.src);
  else if (m[0] === 'Techno Blast' && u && u.src && u.src.drive != null) ty = u.src.drive;
  if (ty === m[1]) { const at = ty === 0 && m[4] > 0 && m !== STRUGGLE && u && !NOATE.has(m[0]) ? ATE[ab(u)] : null; if (at == null) return m; const c = m.slice(); c[1] = at; c[19] = 1.2; return c; }
  const c = m.slice(); c[1] = ty; return c;
}
const ATE = { aerilate: 2, pixilate: 17, refrigerate: 14, dragonize: 15 }, NOATE = new Set(['Hidden Power', 'Weather Ball', 'Judgment', 'Techno Blast', 'Natural Gift']);
/* Unike statusangrep som retter seg mot motstanderen (resten virker på brukeren eller banen). */
const FOEU = new Set(['Psycho Shift', 'Transform', 'Mimic', 'Sketch', 'Guard Split', 'Power Split', 'Telekinesis', 'Taunt', 'Encore', 'Disable', 'Mean Look', 'Block', 'Spider Web', 'Lock-On', 'Mind Reader', 'Spite', 'Soak', 'Pain Split', 'Psych Up', 'Memento', 'Power Swap', 'Guard Swap', 'Heart Swap', 'Reflect Type', 'Defog']);

/* En Pokémon i kamp. src er den eide Pokémonen (eller en generert motstander med samme felter). v = det som nullstilles ved bytte. */
function bmon(src) {
  const st = statsOf(src);
  return { src, id: src.id, lv: src.lv, xl: src.xl || 0, sh: src.sh || 0, name: mName(src), short: src.nn || D(src.id)[0], mega: src.mega || 0, mg: megaForm(src), g: src.g == null ? 2 : src.g, st, max: st[0], hp: st[0], mv: src.mv.map(i => ({ i, pp: MOVES[i][18] || 10, max: MOVES[i][18] || 10 })),
    sg: Z8(), status: '', slp: 0, tox: 0, ty: mTypes(src), out: 0, v: {}, item: src.item && HELD[src.item] ? src.item : '' };
}
/* ---------- Det en Pokémon holder (HELD i game.js) ----------
   b.item = det den holder nå. Magic Room og Embargo slår det av så lenge de varer. En gjenstand som brukes opp (bær, Focus Sash), er borte for godt:
   den tas også fra den ekte Pokémonen (heldUse). Knock Off slår den bare ut av hendene for resten av kampen (b.lost). */
/* EN LEGENDARISK I RAID (b.big = hvor mange ganger så mye HP den har som ellers): skade som regnes i andeler av full HP (gift, brann, forbannelse,
   Leech Seed, vær, feller, Rough Skin, Rocky Helmet, Bad Dreams), regnes av HP-en den ville hatt uten raidet (mx). Ellers ville gift tatt like stor del av den
   enorme HP-streken hver runde som av en vanlig, og det gjorde raidene til et spørsmål om Toxic. Angrep som slår ut med ett slag, virker ikke på den,
   og heller ikke Super Fang, Endeavor, Pain Split, Destiny Bond, Perish Song og Grudge. Senkede verdier virker som ellers, og tilstandene i RAIDST runder. */
const mx = b => b.big ? b.max / b.big : b.max;
/* Nivået i regningen: lv + den ekte styrken over 100 (xl, steg 7). Skaden og angrep som avhenger av nivået (OHKO) bruker dette; skjermen viser lv og +xl. */
const lvE = b => b.lv + (b.xl || 0);
/* Steg 7.0: Counter, Mirror Coat og Metal Burst også (dev/forslag_boss.md §5.8): med statusen, oppsettet og helingen stengt var de den beste billige strategien igjen. */
const BIGNO = new Set(['Super Fang', 'Endeavor', 'Counter', 'Mirror Coat', 'Metal Burst']);
/* ALT SPILLEREN LEGGER PÅ RAIDBOSSEN, VARER HØYST RAIDST AV DENS RUNDER (bossb 1.12, dev/forslag_boss.md §3.1; Jazz 30.11: «kun kan være paralyzed i et
   par runder», og «se på andre "chease"-metoder»: Toxic, Leech Seed og Curse som varte hele kampen, var den store osten). Bare raidbossen (b.big: raidet,
   pakke-raidene, Dark Mewtwo, Sandbox), aldri laget ditt eller en legendarisk hos en trener. Erstatter RAIDPAR (raid-par, v106: bossen kunne ikke lammes).
   - Lammelse, frost, brann og gift (også Toxic): b.stN = RAIDST når den legges på. Toxic starter på 1/16 igjen hver gang (b.tox = 1), så den stiger aldri langt.
   - Søvn: b.slp høyst 2, oftest 1 (avgjort 18.11), også fra Yawn. Forvirring: b.v.conf = RAIDST + 1, altså RAIDST forvirrede runder. Begge går over
     med linjene de har fra før («woke up!», «snapped out of its confusion!»).
   - Leech Seed, Curse fra en Ghost og Attract (sju bosser har kjønn): b.v.seedN, curseN og loveN = RAIDST.
   - Tellingen: én ned øverst i useMove for bossen (stTick, rett etter HP-sjekken), så også en runde der den lader, viker eller er forvirret, teller.
     I endTurn, etter skaden fra gift, brann, Leech Seed og Curse, rister den av seg det som har nådd 0, med en linje (stOff). Da virker det i RAIDST av
     bossens runder uansett hvem som er raskest, og gift og Leech Seed tikker to–tre ganger. Det kan legges på igjen med en gang: det koster en runde hver gang.
   - Første gang noe legges på bossen i en kamp, sier spillet regelen (stSet, B.stHint). Tekstene sier «within two» (høyst to): søvnen er oftest borte etter én.
   FOCUS SASH OG STURDY holder mot raidbossens slag RAIDSASH ganger per kamp for hele laget (B.sashN, i useMove). Den neste brukes ikke opp, og spillet sier det.
   Første gang en holder, sier spillet regelen (sashHint), og teksten på Focus Sash og Sturdy sier den (sashRule): varselet kommer før den neste ikke holder
   (kontrollen av bossb 1.12, BØR 3; MONDAY.md: «alltid et varsel før noe skjer»).
   raidStTxt er linja i hjelpen og på regelkortet, stMenuTxt i-en i angrepsmenyen (stNote i bui.js). RAIDST = 0 gir reglene fra før raid-par. */
const RAIDST = 2, RAIDSASH = 1;
const stOn = b => !!(b && b.big) && RAIDST > 0;
const NUMW = ['no', 'one', 'two', 'three', 'four', 'five', 'six'];
const stTurns = (n, who) => `${NUMW[n] || n} of ${who} turns`;
const stMenuTxt = () => `A raid boss shakes it off within ${stTurns(RAIDST, 'its')}.`;
const sashTimes = () => RAIDSASH === 1 ? 'once' : RAIDSASH === 2 ? 'twice' : `${NUMW[RAIDSASH] || RAIDSASH} times`;
const raidStTxt = () => (RAIDST > 0 ? `It shakes off paralysis, sleep, freezing, a burn, poison, confusion, infatuation, Leech Seed and a curse within ${stTurns(RAIDST, 'its')}, but you can use them again.` : 'Paralysis, sleep and the other conditions work as usual.')
  + (RAIDSASH === 0 ? ' Focus Sash and Sturdy do not hold against it.' : RAIDSASH < 9 ? ` Focus Sash and Sturdy hold against it only ${sashTimes()} a battle, for the whole team.` : '');
/* Linja i kampen første gang en Focus Sash eller Sturdy holder mot raidbossen, og tillegget i teksten på Focus Sash og Sturdy (under ABTXT). Tomme når
   RAIDSASH ikke begrenser (9 eller mer). */
const sashHint = () => RAIDSASH === 1 ? "Focus Sash and Sturdy won't hold again in this raid battle." : RAIDSASH > 1 && RAIDSASH < 9 ? `Focus Sash and Sturdy hold only ${sashTimes()} in a raid battle.` : '';
const sashRule = () => RAIDSASH === 0 ? 'not against a raid boss' : RAIDSASH < 9 ? `against a raid boss, ${sashTimes()} a battle for the whole team` : '';
const sashNo = (B, u) => !!(u && u.big) && (B.sashN || 0) >= RAIDSASH;
/* SIGNATUREN VARSLES (steg 7.0, 8.12; Jazz: «ja» til et varslet signaturangrep; dev/steg7/design.md, område 1). Raidbossen samler kraft til signaturen sin
   (B.tr.sigm, det første angrepet i RAIDSET) etter hver SIGEV-te runde den handler, og sier det: «… is gathering its power! Eruption comes next turn.»
   Neste runde er den bundet til den (b.v.sigq = plassen i angrepslista), og da slår den SIGX hardere, treffer sikkert (Protect og Detect stopper den likevel),
   lader ikke, og Eruption og Water Spout har full styrke uansett HP. Du får én runde til å svare: bytt inn en som tåler den, beskytt deg, eller slå først.
   Står det en inne som signaturen ikke ville bitt på (høyst 0,5×, eller en evne som stopper den), venter bossen en runde til (sigCheck). Gjelder alle
   raidbosser (b.big) på alle gradene. SIGU = bossen som slipper signaturen løs akkurat nå: powOf, treffet og ladingen leser den, bare under det ene angrepet. */
const SIGEV = 4, SIGX = 1.5;
let SIGU = null;
/* Noe er nettopp lagt på raidbossen b (k = 'st' tilstand, 'slp' søvn, 'conf', 'seed', 'curse', 'love'): tellerne, og regelen én gang per kamp. */
function stSet(B, b, k, ev) {
  if (!stOn(b)) return;
  if (k === 'slp') b.slp = Math.min(RAIDST, rnd(3) ? 1 : 2); else if (k === 'conf') b.v.conf = RAIDST + 1; else if (k === 'st') b.stN = RAIDST; else b.v[k + 'N'] = RAIDST;
  if (!B.stHint) { B.stHint = 1; ev.push({ t: 'msg', s: `Raid bosses shake off conditions within ${stTurns(RAIDST, 'their')}.` }); }
}
/* Øverst i bossens useMove: én av dens runder er brukt for det som ligger på den, uansett hva som stopper den. */
const stTick = b => { if (b.stN > 0 && b.status && b.status !== 'slp') b.stN--; for (const k of ['seed', 'curse', 'love']) if (b.v[k + 'N'] > 0) b.v[k + 'N']--; };
/* I endTurn: bossen rister av seg det som har vart RAIDST av dens runder (status 'off' gir en kort risting på kampskjermen). */
const STOFF = { par: 'shook off the paralysis!', brn: 'shook off its burn!', psn: 'shook off the poison!', frz: 'broke out of the ice!' };
function stOff(B, s, b, ev) {
  const N = nmOf(s, b), V = b.v, off = x => ev.push({ t: 'status', side: s, st: b.status, off: 1 }, { t: 'msg', s: `${N} ${x}` });
  if (b.status && b.status !== 'slp' && !(b.stN > 0)) { const st = b.status; b.status = ''; b.tox = 0; b.stN = 0; off(STOFF[st] || 'shook off its condition!'); }
  if (V.seed && !(V.seedN > 0)) { V.seed = 0; off('shook off the Leech Seed!'); }
  if (V.curse && !(V.curseN > 0)) { V.curse = 0; off('shook off the curse!'); }
  if (V.love && !(V.loveN > 0)) { V.love = 0; off('got over its infatuation!'); }
}
const hi = (B, b) => b && b.item && !(B && B.mroom) && !b.v.embargo ? HELD[b.item] : null;
function heldUse(B, s, b, ev) {
  const k = b.item, h = HELD[k]; if (!h) return null;
  b.item = ''; b.used = k; ev.push({ t: 'held', side: s, n: h.n });
  if (h.g === 'once' && s === 'me' && b.src && b.src.u && typeof monBy === 'function') { const m = monBy(b.src.u); if (m && m.item === k) delete m.item; if (b.src.item === k) delete b.src.item; }
  return h;
}
/* Bær som virker når HP-en er lav: Oran og Sitrus ved halv HP, de fem som løfter en verdi ved en firedel. */
function berryCheck(B, s, ev) {
  const b = act(B, s), h = hi(B, b); if (!h || b.hp <= 0 || B.over) return;
  if ((h.heal || h.hp) && b.hp <= b.max / 2 && !b.v.hblock) { heldUse(B, s, b, ev); b.hp = Math.min(b.max, b.hp + Math.max(1, h.hp || Math.floor(b.max * h.heal))); ev.push({ t: 'heal', side: s, hp: b.hp }, { t: 'msg', s: `${nmOf(s, b)} restored its health using its ${h.n}!` }); }
  else if (h.pinch && b.hp <= b.max / 4 && b.sg[h.pinch - 1] < 6) { heldUse(B, s, b, ev); ev.push({ t: 'msg', s: `${nmOf(s, b)} ate its ${h.n}!` }); changeStats(B, s, [[h.pinch, 1]], ev); }
}
/* Lum Berry: fjerner tilstanden eller forvirringen med en gang den kommer. */
function lumCheck(B, s, ev) {
  const b = act(B, s), h = hi(B, b); if (!h || !h.cure || b.hp <= 0 || !(b.status || b.v.conf)) return false;
  heldUse(B, s, b, ev); b.status = ''; b.tox = 0; b.slp = 0; b.v.conf = 0; b.v.night = 0; ev.push({ t: 'status', side: s, st: '' }, { t: 'msg', s: `${nmOf(s, b)}'s ${h.n} cured it!` }); return true;
}
const newSide = () => ({ ref: 0, ls: 0, safe: 0, mist: 0, tail: 0, lucky: 0, spikes: 0, tsp: 0, rock: 0, wish: null });
/* tr = { n, title, img, ty, kind, skill, boss }. x = ekstra felter for modusen (liga, Battle Frontier eller demo). */
function mkBattle(me, foe, tr, x) {
  return Object.assign({ me: me.map(bmon), foe: foe.map(bmon), tr, a: 0, b: 0, turn: 0, over: null, need: 0, kos: [], pay: 0, megaUsed: { me: 0, foe: 0 },
    wx: { k: '', n: 0 }, sd: { me: newSide(), foe: newSide() }, lastM: { me: null, foe: null }, troom: 0, mud: 0, wsp: 0, aiSw: -9 }, x);
}
const act = (B, s) => s === 'me' ? B.me[B.a] : B.foe[B.b];
/* ---------- En kamp som kan lagres ----------
   Kampen er vanlige data, men noen ting i den finnes flere steder på én gang: den som holder en annen fast peker på den, køen midt i en runde peker på
   Pokémonene, og etter Mimic deler det nye og det opprinnelige angrepssettet de samme angrepene (så PP-en følges ad). battleSnap skriver derfor hver
   delte ting én gang ({ $id, $v }) og viser til den ellers ({ $r }), og battleRestore knytter dem sammen igjen. Dine egne kobles til den ekte Pokémonen
   (src), så XP og det andre kampen gir, havner riktig. Testet med sim/snap.js: en kamp som lagres og hentes etter hver runde, går nøyaktig som en uavbrutt. */
function battleSnap(B) {
  const cnt = new Map(), seen = new Map(); let n = 0;
  (function walk(x) { if (!x || typeof x !== 'object') return; const c = cnt.get(x) || 0; cnt.set(x, c + 1); if (c) return; if (Array.isArray(x)) x.forEach(walk); else for (const k in x) walk(x[k]); })(B);
  const body = x => { if (Array.isArray(x)) return x.map(v => { const y = enc(v); return y === undefined ? null : y; }); const o = {}; for (const k in x) { const v = enc(x[k]); if (v !== undefined) o[k] = v; } return o; };
  const enc = x => {
    if (x === null || typeof x !== 'object') return typeof x === 'function' ? undefined : x;
    if (cnt.get(x) > 1) { if (seen.has(x)) return { $r: seen.get(x) }; const id = ++n; seen.set(x, id); return { $id: id, $v: body(x) }; }
    return body(x);
  };
  return enc(B);
}
function battleRestore(o) {
  const ids = {};
  const fill = (t, v) => { if (Array.isArray(v)) v.forEach(e => t.push(dec(e))); else for (const k in v) t[k] = dec(v[k]); return t; };
  const dec = x => {
    if (!x || typeof x !== 'object') return x;
    if (!Array.isArray(x) && '$r' in x) return ids[x.$r];
    if (!Array.isArray(x) && '$id' in x) { const t = Array.isArray(x.$v) ? [] : {}; ids[x.$id] = t; return fill(t, x.$v); }
    return fill(Array.isArray(x) ? [] : {}, x);
  };
  const B = dec(o);
  /* Bossen i et raid som ble lagret før bossb (v106 eller eldre): det som ligger på den uten teller, får RAIDST runder (før rpar1 kunne lammelsen ligge der). */
  (B.foe || []).forEach(b => { if (!stOn(b)) return; const V = b.v || (b.v = {}); if (b.status && b.status !== 'slp' && !(b.stN > 0)) b.stN = RAIDST; if (b.status === 'slp' && b.slp > 2) b.slp = 2;
    if (V.conf > RAIDST + 1) V.conf = RAIDST + 1; for (const k of ['seed', 'curse', 'love']) if (V[k] && !(V[k + 'N'] > 0)) V[k + 'N'] = RAIDST; });
  B.me.forEach(b => { const m = b.src && b.src.u ? monBy(b.src.u) : null; if (m && m.id === b.src.id && m.lv === b.src.lv) b.src = m; });
  return B;
}
/* Mega Evolution: den som står inne, bytter til Mega-formen sin (b.mg) før angrepene i runden. Nye basestats (HP-en er den samme), nye typer og
   nytt bilde; det den har av økte og senkede verdier, følger med. Én per side per kamp, og formen varer kampen ut, også om den byttes ut og inn.
   how = 'rage' når en legendarisk forvandles i raseri i et raid. */
const canMega = (B, s) => { const b = act(B, s); return !!b && !!b.mg && !b.mega && !b.tf && b.hp > 0 && !(B.megaUsed && (B.megaUsed[s] || 0) >= (s === 'foe' && B.megaN ? B.megaN : 1)); };
function megaEvolve(B, s, ev, how) {
  if (!canMega(B, s)) return false;
  const b = act(B, s), k = b.mg, g = MEGA[k - 1], src2 = Object.assign({}, b.src, { mega: k }), st = statsOf(src2), N = how === 'rage' ? b.name : nmOf(s, b), to = megaName(k), primal = g[1] === 'Primal';
  const put = o => { o.st = [o.st[0]].concat(evKeep(b, st.slice(1))); o.ty = [g[2], g[3]]; };
  put(b); if (b.orig) put(b.orig);
  b.mega = k; b.name = b.src.nn || to; { const MU = B.megaUsed || (B.megaUsed = {}); MU[s] = (MU[s] || 0) + 1; }
  ev.push({ t: 'mega', side: s, id: b.id, mega: k, sh: b.sh, primal, txt: primal ? `${N}'s Primal Reversion!` : how === 'rage' ? `${N} is surrounded by a blinding light!` : s === 'me' ? `${N} is reacting to your Mega Ring!` : `${N} is reacting to ${B.tr.n}'s Mega Ring!` },
    { t: 'msg', s: primal ? `It reverted to its primal form: ${to}!` : `${N} has Mega Evolved into ${to}!` });
  /* En ny egenskap som virker i det den kommer (Drought, Intimidate, Mold Breaker), slår inn nå. */
  { const a1 = ab(b); if (a1 && a1 !== abilityOf(b.id, 0)) abEntry(B, s, ev); }
  return true;
}
const opp = s => s === 'me' ? 'foe' : 'me';
let WILD = false;
const nmOf = (s, b) => s === 'foe' ? `${WILD ? 'The wild' : "The foe's"} ${b.name}` : b.name;
const lc = s => s.replace(/^The (foe|wild)/, 'the $1');
const sideOf = (B, b) => B.me.includes(b) ? 'me' : 'foe';
const spdB = (B, b) => b.st[5] * stgM(b.sg[5]) * (b.status === 'par' ? 0.5 : 1) * (B.sd[sideOf(B, b)].tail ? 2 : 1) * (b.v.slow ? 0.5 : 1) * (B.wx.k === 'rain' && ab(b) === 'swiftswim' ? 2 : 1);
const boosts = b => b.sg.reduce((a, c) => a + Math.max(0, c), 0);

/* ---------- Abilities ----------
   Et utvalg av egenskapene fra spillene (generasjon 5): de som merkes i kampen og sier fra når de virker. Hver art har høyst én.
   ABD: egenskap → artene som har den. Hendelsen { t: 'abil', side, n, s } viser egenskapen på skjermen sammen med teksten s. */
const ABD = 'intimidate:23,24,58,59,128,130,209,210,234,237,262,284,373,397,398,403,404,405,507,508,551,552,553|pressure:142,144,145,146,150,243,244,245,249,250,356,359,386,416,442,461,477,483,484,487,646|drizzle:382|drought:383|sandstream:248,449,450|snowwarning:459,460|airlock:384|cloudnine:54,55|moldbreaker:408,409,610,611,612|teravolt:644|turboblaze:643|download:137,233,474,649|slowstart:486|levitate:92,93,94,109,110,200,201,329,330,337,338,343,344,355,358,380,381,429,433,436,437,455,479,480,481,482,488,602,603,604,615,635|voltabsorb:135,170,171|waterabsorb:60,61,62,131,134,186,194,195,226,458,556,592,593|dryskin:453,454|flashfire:37,38,77,78,136,228,229,485,607,608,609,631|lightningrod:104,105,111,112,464,522,523|motordrive:466|stormdrain:422,423,456,457|sapsipper:585,586,626|wonderguard:292|static:25,26,100,101,125,172,179,180,181,239,309,310,587,618|flamebody:126,218,219,240,467,636,637|poisonpoint:29,30,31,32,33,34,117,211,315,406,407,543,544,545|effectspore:46,47,285,286,590,591|roughskin:318,319,621|ironbarbs:597,598|justified:638,639,640,647|sturdy:74,75,76,81,82,95,185,204,205,208,213,227,232,299,304,305,306,410,411,438,462,476,524,525,526,539,557,558,564,565|clearbody:72,73,374,375,376,377,378,379|whitesmoke:324|hypercutter:98,99,127,207,303,328,341,342,472|speedboost:193,291,469|shedskin:11,14,147,148,247,266,268,336,401,412,559,560,588|baddreams:491|hugepower:183,184,298|purepower:307,308|prankster:641,642|sandforce:645|serenegrace:648|naturalcure:251,492';
const ABN = { intimidate: 'Intimidate', pressure: 'Pressure', drizzle: 'Drizzle', drought: 'Drought', sandstream: 'Sand Stream', snowwarning: 'Snow Warning', airlock: 'Air Lock', cloudnine: 'Cloud Nine', moldbreaker: 'Mold Breaker', teravolt: 'Teravolt', turboblaze: 'Turboblaze',
  download: 'Download', slowstart: 'Slow Start', levitate: 'Levitate', voltabsorb: 'Volt Absorb', waterabsorb: 'Water Absorb', dryskin: 'Dry Skin', flashfire: 'Flash Fire', lightningrod: 'Lightning Rod', motordrive: 'Motor Drive', stormdrain: 'Storm Drain', sapsipper: 'Sap Sipper',
  wonderguard: 'Wonder Guard', static: 'Static', flamebody: 'Flame Body', poisonpoint: 'Poison Point', effectspore: 'Effect Spore', roughskin: 'Rough Skin', ironbarbs: 'Iron Barbs', justified: 'Justified', sturdy: 'Sturdy', clearbody: 'Clear Body', whitesmoke: 'White Smoke',
  hypercutter: 'Hyper Cutter', speedboost: 'Speed Boost', shedskin: 'Shed Skin', baddreams: 'Bad Dreams', hugepower: 'Huge Power', purepower: 'Pure Power',
  /* steg 1b.5: evnene til Mega-formene og formene */
  thickfat: 'Thick Fat', toughclaws: 'Tough Claws', megalauncher: 'Mega Launcher', adaptability: 'Adaptability', noguard: 'No Guard', trace: 'Trace', shellarmor: 'Shell Armor', shadowtag: 'Shadow Tag', parentalbond: 'Parental Bond',
  aerilate: 'Aerilate', pixilate: 'Pixilate', refrigerate: 'Refrigerate', dragonize: 'Dragonize', steadfast: 'Steadfast', insomnia: 'Insomnia', sandforce: 'Sand Force', technician: 'Technician', skilllink: 'Skill Link', solarpower: 'Solar Power',
  swiftswim: 'Swift Swim', magicbounce: 'Magic Bounce', filter: 'Filter', strongjaw: 'Strong Jaw', sheerforce: 'Sheer Force', prankster: 'Prankster', primordialsea: 'Primordial Sea', desolateland: 'Desolate Land', deltastream: 'Delta Stream',
  scrappy: 'Scrappy', innerfocus: 'Inner Focus', healer: 'Healer', serenegrace: 'Serene Grace', regenerator: 'Regenerator', naturalcure: 'Natural Cure', multiscale: 'Multiscale', innardsout: 'Innards Out', megasol: 'Mega Sol', stalwart: 'Stalwart',
  sharpness: 'Sharpness', contrary: 'Contrary', piercingdrill: 'Piercing Drill', infiltrator: 'Infiltrator', unseenfist: 'Unseen Fist', electricsurge: 'Electric Surge' };
/* Kort forklaring til lagskjermen og Pokédexen. */
const ABTXT = { intimidate: "Lowers the foe's Attack when it enters.", pressure: 'Moves used on it cost 2 PP.', drizzle: 'Makes it rain when it enters.', drought: 'Turns the sunlight harsh when it enters.', sandstream: 'Whips up a sandstorm when it enters.', snowwarning: 'Makes it hail when it enters.',
  airlock: 'Clears the weather, and no weather can start.', cloudnine: 'Clears the weather, and no weather can start.', moldbreaker: "Its moves ignore the foe's Ability.", teravolt: "Its moves ignore the foe's Ability.", turboblaze: "Its moves ignore the foe's Ability.",
  download: "Raises Attack or Sp. Atk, whichever hits the foe's weaker side.", slowstart: 'Attack and Speed are halved for five turns.', levitate: 'Ground moves cannot hit it.', voltabsorb: 'Electric moves heal it instead.', waterabsorb: 'Water moves heal it instead.', dryskin: 'Water moves heal it instead, and Fire moves hit it harder.',
  flashfire: 'Fire moves cannot hurt it, and power up its own.', lightningrod: 'Electric moves raise its Sp. Atk instead.', motordrive: 'Electric moves raise its Speed instead.', stormdrain: 'Water moves raise its Sp. Atk instead.', sapsipper: 'Grass moves raise its Attack instead.',
  wonderguard: 'Only super effective moves hit it.', static: 'Touching it may paralyze.', flamebody: 'Touching it may burn.', poisonpoint: 'Touching it may poison.', effectspore: 'Touching it may poison, paralyze or put to sleep.', roughskin: 'Hurts whoever touches it.', ironbarbs: 'Hurts whoever touches it.',
  justified: 'Dark moves raise its Attack.', sturdy: 'Survives any single hit from full HP.', clearbody: 'The foe cannot lower its stats.', whitesmoke: 'The foe cannot lower its stats.', hypercutter: 'The foe cannot lower its Attack.', speedboost: 'Speed rises every turn.', shedskin: 'May shed a status condition each turn.',
  baddreams: 'Hurts a sleeping foe every turn.', hugepower: 'Doubles its Attack.', purepower: 'Doubles its Attack.',
  thickfat: 'Fire and Ice moves do half damage to it.', toughclaws: 'Its contact moves hit 30 % harder.', megalauncher: 'Its pulse and aura moves hit 50 % harder.', adaptability: 'Moves of its own type hit even harder.',
  noguard: "No move misses, its own or the foe's.", trace: "Copies the foe's Ability when it enters.", shellarmor: 'Cannot be struck by critical hits.', shadowtag: 'The foe cannot switch out (Ghost types can).',
  parentalbond: 'Its moves hit twice, the second time at a quarter strength.', aerilate: 'Normal moves become Flying and hit 20 % harder.', pixilate: 'Normal moves become Fairy and hit 20 % harder.',
  refrigerate: 'Normal moves become Ice and hit 20 % harder.', dragonize: 'Normal moves become Dragon and hit 20 % harder.', steadfast: 'Speed rises each time it flinches.', insomnia: 'Cannot fall asleep.',
  sandforce: 'Rock, Ground and Steel moves hit 30 % harder in a sandstorm.', technician: 'Its weaker moves hit 50 % harder.', skilllink: 'Multi-hit moves always hit five times.',
  solarpower: 'In harsh sunlight Sp. Atk rises, but it loses HP each turn.', swiftswim: 'Doubles its Speed in rain.', magicbounce: 'Sends status moves back at the user.', filter: 'Super effective moves do a quarter less damage to it.',
  strongjaw: 'Its biting moves hit 50 % harder.', sheerforce: 'Moves lose their extra effects but hit 30 % harder.', prankster: 'Its status moves go first (Dark types are immune to them).',
  primordialsea: 'Heavy rain while it is in battle: Fire moves fail.', desolateland: 'Extremely harsh sunlight while it is in battle: Water moves fail.', deltastream: 'Strong winds while it is in battle: Flying types lose their weaknesses.',
  scrappy: 'Its Normal and Fighting moves hit Ghost types.', innerfocus: 'Cannot be made to flinch.', healer: 'May cure an ally of its status (no effect in single battles).', serenegrace: "Doubles the chance of its moves' extra effects.",
  regenerator: 'Heals a third of its HP when it switches out.', naturalcure: 'Its status is cured when it switches out.', multiscale: 'Takes half damage at full HP.', innardsout: 'When knocked out, it hurts the attacker by the HP it had left.',
  megasol: 'Its moves act as if the sunlight were harsh.', stalwart: 'Its moves cannot be drawn away (no effect in single battles).', sharpness: 'Its slicing moves hit 50 % harder.', contrary: 'Its stat changes are reversed.',
  piercingdrill: 'Its contact moves pierce Protect at a quarter strength.', infiltrator: "Its moves ignore the foe's screens and Safeguard.", unseenfist: 'Its contact moves hit through Protect.', electricsurge: 'Electric Terrain when it enters: stronger Electric moves, and no sleep on the ground.' };
/* Focus Sash (HELD i game.js) og Sturdy sier regelen mot raidbossen i teksten sin, med tallet fra RAIDSASH (kontrollen av bossb, BØR 3). */
{ const x = sashRule(); if (x) { if (typeof HELD !== 'undefined' && HELD.sash) HELD.sash.d += ` (${x})`; ABTXT.sturdy = ABTXT.sturdy.replace(/\.$/, ` (${x}).`); } }
const ABOF = {}; ABD.split('|').forEach(r => { const q = r.split(':'); q[1].split(',').forEach(id => { ABOF[+id] = q[0]; }); });
/* Egenskapen til en art (til visning), og til en Pokémon i kamp (den som har forvandlet seg med Transform, har ingen). */
/* Giratina i Origin Forme har Levitate i stedet for Pressure. */
/* MEGA-FORMENE OG FORMENE HAR EGENSKAPEN FRA SPILLENE (steg 1b.5; art:form). De nye Mega-formene fra Legends: Z-A har egenskapen Pokémon Champions
   ga dem (april 2026). Tre står ikke her og beholder artens: Mega Lucario Z og Mega Eelektross (egenskapene deres er nye og ikke beskrevet godt nok
   til å lages ennå), og Mega Heatran og Mega Darkrai (finnes ikke i Champions). Mega Tyranitar, Medicham, Abomasnow, Latias og Latios har artens. */
const MEGAAB = { '642:Therian': 'voltabsorb', '645:Therian': 'intimidate', '646:Black': 'teravolt', '646:White': 'turboblaze', '492:Sky': 'serenegrace', '641:Therian': 'regenerator',
  '3:': 'thickfat', '6:X': 'toughclaws', '6:Y': 'drought', '9:': 'megalauncher', '15:': 'adaptability', '18:': 'noguard', '26:X': 'electricsurge', '26:Y': 'noguard', '36:': 'magicbounce', '65:': 'trace', '71:': 'innardsout', '80:': 'shellarmor',
  '94:': 'shadowtag', '115:': 'parentalbond', '121:': 'hugepower', '127:': 'aerilate', '130:': 'moldbreaker', '142:': 'toughclaws', '149:': 'multiscale', '150:X': 'steadfast', '150:Y': 'insomnia', '154:': 'megasol', '160:': 'dragonize',
  '181:': 'moldbreaker', '208:': 'sandforce', '212:': 'technician', '214:': 'skilllink', '227:': 'stalwart', '229:': 'solarpower', '254:': 'lightningrod', '257:': 'speedboost', '260:': 'swiftswim', '282:': 'pixilate', '302:': 'magicbounce',
  '303:': 'hugepower', '306:': 'filter', '310:': 'intimidate', '319:': 'strongjaw', '323:': 'sheerforce', '334:': 'pixilate', '354:': 'prankster', '358:': 'levitate', '359:': 'magicbounce', '359:Z': 'sharpness', '362:': 'refrigerate',
  '373:': 'aerilate', '376:': 'toughclaws', '382:Primal': 'primordialsea', '383:Primal': 'desolateland', '384:': 'deltastream', '398:': 'contrary', '428:': 'scrappy', '445:': 'sandforce', '445:Z': 'levitate', '448:': 'adaptability',
  '475:': 'innerfocus', '478:': 'snowwarning', '500:': 'moldbreaker', '530:': 'piercingdrill', '531:': 'healer', '545:': 'shellarmor', '560:': 'intimidate', '609:': 'infiltrator', '623:': 'unseenfist' };
const _abc = {};
const abilityOf = (id, mega) => { const k = id * 256 + (mega || 0); if (_abc[k] !== undefined) return _abc[k]; if (id === 487 && mega === ORIGIN) return (_abc[k] = 'levitate'); const g = mega ? MEGA[mega - 1] : null, f = g ? id + ':' + g[1] : ''; return (_abc[k] = g && f in MEGAAB ? MEGAAB[f] : ABOF[id] || ''); };
/* Trace: egenskapen den har kopiert, til den byttes ut (v.trc). */
const ab = b => b && !b.tf ? (b.v && b.v.trc) || abilityOf(b.id, b.mega) : '';
const mold = b => { const a = ab(b); return a === 'moldbreaker' || a === 'teravolt' || a === 'turboblaze'; };
const airOn = B => [act(B, 'me'), act(B, 'foe')].some(b => b && b.hp > 0 && (ab(b) === 'airlock' || ab(b) === 'cloudnine'));
const abSay = (ev, s, b, txt) => ev.push({ t: 'abil', side: s, n: ABN[ab(b)], s: txt || `${nmOf(s, b)}'s ${ABN[ab(b)]}!` });
/* Fysiske angrep som ikke rører ved målet (de utløser ikke Static, Rough Skin og lignende). */
const NOCON = new Set(['Earthquake', 'Magnitude', 'Bulldoze', 'Rock Slide', 'Rock Throw', 'Rock Tomb', 'Rock Blast', 'Stone Edge', 'Smack Down', 'Rock Wrecker', 'Bullet Seed', 'Seed Bomb', 'Razor Leaf', 'Pin Missile', 'Twineedle', 'Icicle Spear', 'Icicle Crash', 'Ice Shard', 'Bone Club', 'Bonemerang', 'Bone Rush',
  'Barrage', 'Egg Bomb', 'Explosion', 'Self-Destruct', 'Fling', 'Gunk Shot', 'Poison Sting', 'Sand Tomb', 'Spike Cannon', 'Sacred Fire', 'Psycho Cut', 'Present', 'Pay Day', 'Beat Up', 'Feint', 'Metal Burst', 'Natural Gift', 'Secret Power', 'Attack Order', 'Magnet Bomb', 'Fusion Bolt', 'Freeze Shock', 'Sky Attack', 'Poison Tail']);
/* Stopper egenskapen til målet t dette angrepet? Gir egenskapen, eller ''. Brukes både av kampen og av motstanderens vurdering. */
function abImm(u, t, m) {
  const a = t.hp > 0 && !mold(u) ? ab(t) : '', ty = m[1]; if (!a || m[4] === 0) return '';
  if (a === 'levitate') return ty === 4 && !GRAV && !t.v.smack && !t.v.ingrain ? a : '';
  if (a === 'voltabsorb' || a === 'lightningrod' || a === 'motordrive') return ty === 12 ? a : '';
  if (a === 'waterabsorb' || a === 'dryskin' || a === 'stormdrain') return ty === 10 ? a : '';
  if (a === 'flashfire') return ty === 9 ? a : '';
  if (a === 'sapsipper') return ty === 11 ? a : '';
  if (a === 'wonderguard') return !FIXED[m[0]] && typeEff(ty, t) <= 1 ? a : '';
  return '';
}
/* Angrepet stoppes av egenskapen: si fra, og gi det egenskapen gir (HP, styrke eller en stat). */
function abBlock(B, o, t, a, ev) {
  const N = nmOf(o, t), say = x => ev.push({ t: 'msg', s: x });
  if (a === 'levitate') return abSay(ev, o, t, `${N} makes Ground moves miss with Levitate!`);
  if (a === 'wonderguard') return abSay(ev, o, t, `${N}'s Wonder Guard evades the attack!`);
  abSay(ev, o, t);
  if (a === 'voltabsorb' || a === 'waterabsorb' || a === 'dryskin') { if (t.hp < t.max && !t.v.hblock) { t.hp = Math.min(t.max, t.hp + Math.max(1, Math.floor(t.max / 4))); ev.push({ t: 'heal', side: o, hp: t.hp }); say(`${N} restored its HP!`); } else say(`It doesn't affect ${lc(N)}…`); }
  else if (a === 'flashfire') { if (!t.v.ff) { t.v.ff = 1; say(`The power of ${lc(N)}'s Fire-type moves rose!`); } else say(`It doesn't affect ${lc(N)}…`); }
  else changeStats(B, o, [[{ lightningrod: 4, motordrive: 6, stormdrain: 4, sapsipper: 2 }[a], 1]], ev);
}
/* Når en Pokémon kommer inn: Intimidate, Pressure, været og de andre som virker med en gang. */
function abEntry(B, s, ev) {
  const b = act(B, s), o = opp(s), f = act(B, o), a = b.hp > 0 ? ab(b) : '', N = nmOf(s, b), WXA = { drizzle: 'rain', drought: 'sun', sandstream: 'sand', snowwarning: 'hail' };
  if (!a) return;
  /* Trace kopierer egenskapen til motstanderen, og den nye virker med en gang. */
  if (a === 'trace') { const fa = f.hp > 0 ? ab(f) : ''; if (fa && fa !== 'trace' && !PRW[fa]) { b.v.trc = fa; abSay(ev, s, b, `${N} traced ${lc(nmOf(o, f))}'s ${ABN[fa]}!`); abEntry(B, s, ev); } return; }
  if (PRW[a]) { if (!(B.wx.pr && B.wx.k === PRW[a][0])) { B.wx = { k: PRW[a][0], n: 999, pr: 1 }; abSay(ev, s, b); ev.push({ t: 'wx', k: PRW[a][0] === 'wind' ? '' : PRW[a][0] }, { t: 'msg', s: PRW[a][1] }); } return; }
  if (a === 'electricsurge') { if (!B.terr) { B.terr = 5; abSay(ev, s, b); ev.push({ t: 'msg', s: 'An electric current ran across the battlefield!' }); } return; }
  if (a === 'intimidate') { if (f.hp > 0) { abSay(ev, s, b); changeStats(B, o, [[2, -1]], ev, true); } }
  else if (a === 'pressure') abSay(ev, s, b, `${N} is exerting its Pressure!`);
  else if (a === 'moldbreaker') abSay(ev, s, b, `${N} breaks the mold!`);
  else if (a === 'teravolt') abSay(ev, s, b, `${N} is radiating a bursting aura!`);
  else if (a === 'turboblaze') abSay(ev, s, b, `${N} is radiating a blazing aura!`);
  else if (WXA[a]) { if (B.wx.k !== WXA[a] && !airOn(B) && !B.wx.pr) { B.wx = { k: WXA[a], n: B.raid && s === 'foe' ? 999 : 5 }; abSay(ev, s, b); ev.push({ t: 'wx', k: WXA[a] }, { t: 'msg', s: WXTXT[WXA[a]][0] }); } }
  else if (a === 'airlock' || a === 'cloudnine') { abSay(ev, s, b); if (B.wx.k && !B.wx.pr) { B.wx = { k: '', n: 0 }; ev.push({ t: 'wx', k: '' }); } ev.push({ t: 'msg', s: 'The effects of the weather disappeared.' }); }
  else if (a === 'download') { if (f.hp > 0) { abSay(ev, s, b); changeStats(B, s, [[f.st[2] * stgM(f.sg[2]) < f.st[4] * stgM(f.sg[4]) ? 2 : 4, 1]], ev); } }
  else if (a === 'slowstart') { b.v.slow = 5; abSay(ev, s, b, `${N} can't get it going!`); }
}
/* URVÆRET (steg 1b.5): Primordial Sea, Desolate Land og Delta Stream gir et vær som varer så lenge den som kom med det, står inne (B.wx.pr), og som
   ikke kan byttes ut av vanlig vær. I det tunge regnet slår Fire-angrep feil, i det sterke sollyset Water-angrep, og i de sterke vindene
   ('wind') er Flying ikke svak mot noe (typeEff). wxCheck avslutter det når ingen av de to som står inne, holder det oppe lenger. */
const PRW = { primordialsea: ['rain', 'A heavy rain began to fall!', 'The heavy rain has lifted!'], desolateland: ['sun', 'The sunlight turned extremely harsh!', 'The extremely harsh sunlight faded.'], deltastream: ['wind', 'Mysterious strong winds are protecting Flying-type Pokémon!', 'The mysterious strong winds have dissipated!'] };
function wxCheck(B, ev) {
  if (!B.wx.pr) return; const k = B.wx.k;
  for (const s of ['me', 'foe']) { const b = act(B, s), a = b && b.hp > 0 ? ab(b) : ''; if (PRW[a] && PRW[a][0] === k) return; }
  B.wx = { k: '', n: 0 }; ev.push({ t: 'wx', k: '' }, { t: 'msg', s: Object.values(PRW).find(x => x[0] === k)[2] });
}
/* Står den på bakken (til Electric Terrain)? */
const grounded = b => !!GRAV || !(b.ty.includes(2) || ab(b) === 'levitate' || b.v.mag || b.v.tele);
/* Det som teller som berøring, pulsangrep, bitt og kutt (Tough Claws, Mega Launcher, Strong Jaw, Sharpness), og angrep med en tilleggsvirkning (Sheer Force). */
const contact = m => m[4] === 1 && !NOCON.has(m[0]);
const PULSE = new Set(['Aura Sphere', 'Dark Pulse', 'Dragon Pulse', 'Water Pulse']), BITE = new Set(['Bite', 'Crunch', 'Fire Fang', 'Ice Fang', 'Thunder Fang', 'Poison Fang', 'Hyper Fang']);
const SLICE = new Set(['Razor Leaf', 'Slash', 'Fury Cutter', 'Air Cutter', 'Aerial Ace', 'Leaf Blade', 'Night Slash', 'Air Slash', 'X-Scissor', 'Psycho Cut', 'Cross Poison', 'Sacred Sword', 'Secret Sword', 'Razor Shell']);
const hasSec = m => m[4] > 0 && ((m[7] > 0 && m[7] <= 6) || m[15] > 0 || (m[6] === 6 && m[12].length > 0) || (m[6] === 7 && m[12].some(s => s[1] > 0)));
/* Det egenskapen til den som slår, legger på skaden (ua = egenskapen). */
function abPow(B, u, m, ua) {
  const x = m[19] || 1;
  if (ua === 'toughclaws') return contact(m) ? x * 1.3 : x;
  if (ua === 'megalauncher') return PULSE.has(m[0]) ? x * 1.5 : x;
  if (ua === 'strongjaw') return BITE.has(m[0]) ? x * 1.5 : x;
  if (ua === 'sharpness') return SLICE.has(m[0]) ? x * 1.5 : x;
  if (ua === 'sheerforce') return hasSec(m) ? x * 1.3 : x;
  if (ua === 'sandforce') return B.wx.k === 'sand' && (m[1] === 5 || m[1] === 4 || m[1] === 8) ? x * 1.3 : x;
  return x;
}
/* Typetreffet slik det blir i kampen: med Scrappy hos den som slår, og i de sterke vindene. */
const effX = (B, u, t, ty) => typeEff(ty, t, { scrappy: !!u && ab(u) === 'scrappy', wind: !!B && !!B.wx && B.wx.k === 'wind' });
/* Bytter form midt i kampen (Meloetta med Relic Song, og når den blir rasende i et raid). k = plassen i MEGA + 1, eller 0 for grunnformen. */
/* Dagens event (evApply ga b.evm, gangeren i alle verdier) følger med når formen skifter midt i kampen: Mega, Primal og formene. */
const evKeep = (b, st) => b.evm > 1 ? st.map(v => Math.max(1, Math.round(v * b.evm))) : st;
function formTo(B, s, b, k, ev) {
  if (!b || b.hp <= 0 || b.tf || (b.mega || 0) === k) return false;
  const src2 = Object.assign({}, b.src, { mega: k }), st = statsOf(src2), ty = mTypes(src2), put = o => { o.st = [o.st[0]].concat(evKeep(b, st.slice(1))); o.ty = ty.slice(); };
  put(b); if (b.orig) put(b.orig); b.mega = k;
  if (ev) ev.push({ t: 'mega', side: s, id: b.id, mega: k, sh: b.sh, forme: 1, txt: `${nmOf(s, b)} is changing its shape!` }, { t: 'msg', s: `${nmOf(s, b)} changed to its ${k ? MEGA[k - 1][1] : 'Aria'} Forme!` });
  return true;
}
/* Egenskapene til de to som står inne når kampen starter, den raskeste først. */
function startAbil(B) { const ev = []; GRAV = B.grav || 0; WILD = !!B.tr.wild; for (const s of spdB(B, act(B, 'me')) >= spdB(B, act(B, 'foe')) ? ['me', 'foe'] : ['foe', 'me']) abEntry(B, s, ev); settle(B, ev); return ev; }
/* Etter at u (siden s) har truffet t (siden o): Justified, og det som skjer med den som rører ved målet. */
function abHit(B, s, o, u, t, m, ev) {
  const a = ab(t); if (!a) return;
  if (a === 'justified' && m[1] === 16 && t.hp > 0 && t.sg[1] < 6) { abSay(ev, o, t); changeStats(B, o, [[2, 1]], ev); }
  if (m[4] !== 1 || NOCON.has(m[0]) || u.hp <= 0) return;
  if (a === 'roughskin' || a === 'ironbarbs') { abSay(ev, o, t); u.hp = Math.max(0, u.hp - Math.max(1, Math.floor(mx(u) / 8))); ev.push({ t: 'hit', side: s, hp: u.hp, e: 1, quiet: 1 }, { t: 'msg', s: `${nmOf(s, u)} was hurt!` }); return; }
  const ail = a === 'static' ? 1 : a === 'flamebody' ? 4 : a === 'poisonpoint' ? 5 : a === 'effectspore' ? [5, 1, 2][rnd(3)] : 0;
  if (ail && Math.random() < 0.3) { const tmp = []; if (applyAil(B, s, ail, tmp, false)) { abSay(ev, o, t); ev.push(...tmp); } }
}
function powOf(B, u, t, m, ord) {
  const n = m[0];
  let p = VPOW[n] ? VPOW[n](u, t, B) : m[2] || 60;
  if ((n === 'Eruption' || n === 'Water Spout') && SIGU !== u) p = Math.max(1, Math.floor(p * u.hp / u.max));
  if (n === 'Stored Power') p = 20 + 20 * boosts(u);
  if (n === 'Weather Ball' && !B.wx.k && ab(u) === 'megasol') p *= 2;
  if ((n === 'Facade' && u.status) || (n === 'Hex' && t.status) || (n === 'Venoshock' && t.status === 'psn') || (n === 'Brine' && t.hp <= t.max / 2) || (n === 'Wake-Up Slap' && t.status === 'slp') || (n === 'Smelling Salts' && t.status === 'par')
    || (n === 'Payback' && ord === 1) || ((n === 'Revenge' || n === 'Avalanche') && u.v.hit) || (n === 'Acrobatics' && !u.item) || (n === 'Weather Ball' && B.wx.k) || (n === 'Assurance' && t.v.hit) || (n === 'Retaliate' && B.sd[sideOf(B, u)].fell === B.turn - 1)) p *= 2;
  if ((m[1] === 12 && u.v.charge) || (ROLL.has(n) && u.v.curl)) p *= 2;
  if (u.v.mefirst) p = Math.floor(p * 1.5);
  if (n === 'Solar Beam' && B.wx.k && B.wx.k !== 'sun' && B.wx.k !== 'wind' && ab(u) !== 'megasol') p = Math.floor(p / 2);
  if (ROLL.has(n)) p *= Math.pow(2, Math.min(4, u.v.roll || 0));
  /* Fury Cutter dobles for hvert treff på rad (40, 80, 160). Echoed Voice øker med 40 om gangen opp til 200. */
  if (CHAIN.has(n)) p = n === 'Echoed Voice' ? Math.min(200, p * (1 + (u.v.chain || 0))) : Math.min(160, p * Math.pow(2, u.v.chain || 0));
  if (n === 'Pursuit' && B.pursuit) p *= 2;
  /* Knock Off slår halvannen gang så hardt mot en som holder noe den kan miste (Arceus sin plate sitter fast). */
  if (n === 'Knock Off' && t.item && HELD[t.item] && !(t.id === ARCEUS && HELD[t.item].ty != null)) p = Math.floor(p * 1.5);
  if ((STOMP.has(n) && t.v.mini) || (AWAY2.has(n) && reaches(m, t))) p *= 2;
  if (SIGU === u) p = Math.floor(p * SIGX);   /* den varslede signaturen (steg 7.0) */
  return p;
}
/* En Shadow-Pokémon (b.shd, ekspedisjonens Shadow Snag-uke) slår SHDX hardere. Ellers er den som artsfrendene sine. */
const SHDX = 1.2;
function dmgOf(B, u, t, m, pow, crit, roll) {
  const phys = m[4] === 1, n = m[0], ai = phys ? 1 : 3, d0 = phys || n === 'Psyshock' || n === 'Psystrike' || n === 'Secret Sword' ? 2 : 4, di = B.wroom ? 6 - d0 : d0, raw = n === 'Chip Away' || n === 'Sacred Sword';
  const tl = m === STRUGGLE, au = n === 'Foul Play' ? t : u, ua = ab(u), ta = mold(u) ? '' : ab(t), eff = tl ? 1 : effX(B, u, t, m[1]);   /* mek7 L9: Struggle er typeløs */
  if (ua === 'technician' && pow <= 60) pow *= 1.5;
  let a = au.st[ai] * (crit && au.sg[ai] < 0 ? 1 : stgM(au.sg[ai])), d = t.st[di] * ((crit && t.sg[di] > 0) || raw ? 1 : stgM(t.sg[di]));
  if (phys && n !== 'Foul Play') { if (u.v.slow) a *= 0.5; if (ua === 'hugepower' || ua === 'purepower') a *= 2; }
  if (!phys && ua === 'solarpower' && B.wx.k === 'sun') a *= 1.5;
  if (ta === 'thickfat' && (m[1] === 9 || m[1] === 14)) a *= 0.5;
  if (B.wx.k === 'sand' && di === 4 && t.ty.includes(5)) d *= 1.5;
  const uh = hi(B, u), th = hi(B, t);
  if (th && th.evio && (EVO[t.id] || []).length) d *= 1.5;
  const base = Math.floor(Math.floor((Math.floor(2 * lvE(u) / 5) + 2) * pow * a / d) / 50) + 2;
  let mod = (u.shd ? SHDX : 1) * (crit ? 1.5 : 1) * (roll ? 0.85 + Math.random() * 0.15 : 0.925) * (!tl && u.ty.includes(m[1]) ? (ua === 'adaptability' ? 2 : 1.5) : 1) * eff * (phys && u.status === 'brn' && n !== 'Facade' ? 0.5 : 1) * abPow(B, u, m, ua);
  if (ta === 'filter' && eff > 1) mod *= 0.75;
  if (ta === 'multiscale' && t.hp >= t.max) mod *= 0.5;
  if (ta === 'dryskin' && m[1] === 9) mod *= 1.25;   /* mek6 L17 */
  if (B.terr && m[1] === 12 && grounded(u)) mod *= 1.3;
  if (u.v.ff && m[1] === 9) mod *= 1.5;
  if (uh) mod *= (uh.ty === m[1] ? PLATEX : 1) * (uh.lo ? 1.3 : 1) * (uh.belt && eff > 1 ? 1.2 : 1) * (uh.band && phys ? 1.1 : 1) * (uh.glass && !phys ? 1.1 : 1);
  /* Mega Sol: dens egne angrep regnes som i sterkt sollys, uansett vær. */
  if (B.wx.k === 'rain' && ua !== 'megasol') mod *= m[1] === 10 ? 1.5 : m[1] === 9 ? 0.5 : 1;
  if (B.wx.k === 'sun' || ua === 'megasol') mod *= m[1] === 9 ? 1.5 : m[1] === 10 ? 0.5 : 1;
  const sd = B.sd[sideOf(B, t)];
  if (!crit && n !== 'Brick Break' && ua !== 'infiltrator' && ((phys && sd.ref) || (!phys && sd.ls))) mod *= B.dbl ? 2732 / 4096 : 0.5;   /* mek2 L31: i doble om lag 0,667 (fra generasjon 6) */
  if ((m[1] === 12 && B.mud) || (m[1] === 9 && B.wsp)) mod *= 0.33;
  return Math.max(1, Math.floor(base * mod));
}
const ailOk = (b, st) => !!st && !b.status && !(st === 'slp' && ab(b) === 'insomnia') && !((st === 'par' && b.ty.includes(12)) || (st === 'brn' && b.ty.includes(9)) || (st === 'psn' && (b.ty.includes(3) || b.ty.includes(8))) || (st === 'frz' && b.ty.includes(14)));
/* Gir siden s en tilstand. loud = si fra når det ikke virker (statusangrep). bad = kraftig forgiftet. */
function applyAil(B, s, id, ev, loud, bad) {
  const b = act(B, s), N = nmOf(s, b), no = x => { if (loud) ev.push({ t: 'msg', s: x || 'But it failed!' }); return false; };
  if (b.hp <= 0) return false;
  if (b.v.sub && !B.subBy) return no();
  if (id === 3 && B.wx.k === 'sun' && !airOn(B)) return no();   /* mek6 L18: ingen fryses i sterkt sollys */
  if (B.sd[s].safe && ab(act(B, opp(s))) !== 'infiltrator') return no(`${N} is protected by Safeguard!`);
  if (id === 2 && B.terr && grounded(b)) return no(`${N} is protected by the Electric Terrain!`);
  if (id === 6) { if (b.v.conf) return no(); b.v.conf = 2 + rnd(4); ev.push({ t: 'status', side: s, st: b.status, fx: 'conf' }, { t: 'msg', s: `${N} became confused!` }); stSet(B, b, 'conf', ev); lumCheck(B, s, ev); return true; }
  const st = AIL[id];
  if (!st) return no();
  if (!ailOk(b, st)) return no(b.status ? 'But it failed!' : `It doesn't affect ${lc(N)}…`);
  b.status = st; b.tox = bad && st === 'psn' ? 1 : 0; if (st === 'slp') b.slp = 1 + rnd(3);
  ev.push({ t: 'status', side: s, st, fx: st }, { t: 'msg', s: `${N} ${b.tox ? 'was badly poisoned!' : AILTXT[st]}` });
  stSet(B, b, st === 'slp' ? 'slp' : 'st', ev);
  lumCheck(B, s, ev);
  return true;
}
function changeStats(B, s, list, ev, byFoe) {
  const b = act(B, s), N = nmOf(s, b);
  if (b.hp <= 0) return;
  const con = ab(b) === 'contrary';
  for (const [id, d0] of list) {
    const i = id - 1, d = con ? -d0 : d0;
    if (d < 0 && byFoe && (B.sd[s].mist || (b.v.sub && !B.subBy))) { ev.push({ t: 'msg', s: b.v.sub && !B.subBy ? 'But it failed!' : `${N} is protected by the mist!` }); return; }
    if (d < 0 && byFoe && !mold(act(B, opp(s)))) { const a = ab(b); if (a === 'clearbody' || a === 'whitesmoke' || (a === 'hypercutter' && i === 1)) { abSay(ev, s, b, `${N}'s ${ABN[a]} prevents ${a === 'hypercutter' ? 'Attack' : 'stat'} loss!`); if (a === 'hypercutter') continue; return; } }
    const v = clampS(b.sg[i] + d);
    if (v === b.sg[i]) { ev.push({ t: 'msg', s: `${N}'s ${STN[i]} won't go any ${d > 0 ? 'higher' : 'lower'}!` }); continue; }
    b.sg[i] = v;
    ev.push({ t: 'stat', side: s, up: d > 0 }, { t: 'msg', s: `${N}'s ${STN[i]} ${d > 0 ? 'rose' : 'fell'}${Math.abs(d) > 2 ? ' drastically' : Math.abs(d) > 1 ? ' sharply' : ''}!` });
  }
}
/* Setter inn Pokémon i på siden s: nullstiller det flyktige og lar piggene på banen virke. */
function sendOut(B, s, i, ev, txt) {
  const b = (s === 'me' ? B.me : B.foe)[i], sd = B.sd[s], N = nmOf(s, b);
  if (s === 'me') B.a = i; else B.b = i;
  unform(b); b.v = {}; b.sg = Z8(); if (b.tox) b.tox = 1;
  if (B.pass && B.pass.s === s) { b.sg = B.pass.sg; Object.assign(b.v, B.pass.v); B.pass = null; }
  /* Spikes og Toxic Spikes treffer bare den som står på bakken (gx5, v112): ikke Flying, Levitate, Magnet Rise eller Telekinesis, med mindre Gravity
     virker (grounded). Regnes etter nullstillingen over, så Magnet Rise fra forrige gang den sto inne ikke teller. Før ble bare Flying-typen sjekket. */
  const air = !grounded(b);
  ev.push({ t: 'send', side: s, i, hp: b.hp, st: b.status, txt: txt || (s === 'me' ? `Go! ${b.name}!` : `${B.tr.n} sent out ${b.name}!`) });
  const hurt = (d, x) => { b.hp = Math.max(0, b.hp - Math.max(1, Math.floor(d))); ev.push({ t: 'hit', side: s, hp: b.hp, e: 1, quiet: 1 }, { t: 'msg', s: x }); };
  if (sd.hw && b.hp > 0) { sd.hw = 0; if (b.hp < b.max || b.status) { b.hp = b.max; b.status = ''; b.tox = 0; ev.push({ t: 'heal', side: s, hp: b.hp }, { t: 'status', side: s, st: '' }, { t: 'msg', s: `The healing wish came true for ${lc(N)}!` }); } }
  if (sd.rock) hurt(b.max / 8 * CH[5][b.ty[0]] * (b.ty[1] >= 0 ? CH[5][b.ty[1]] : 1), `Pointed stones dug into ${lc(N)}!`);
  if (sd.spikes && !air && b.hp > 0) hurt(b.max / [8, 6, 4][sd.spikes - 1], `${N} is hurt by the spikes!`);
  if (sd.tsp && !air && b.hp > 0) {
    if (b.ty.includes(3)) { sd.tsp = 0; ev.push({ t: 'msg', s: `${N} absorbed the poison spikes!` }); }
    else if (ailOk(b, 'psn') && !sd.safe) { b.status = 'psn'; b.tox = sd.tsp > 1 ? 1 : 0; ev.push({ t: 'status', side: s, st: 'psn', fx: 'psn' }, { t: 'msg', s: `${N} was ${b.tox ? 'badly ' : ''}poisoned!` }); }
  }
  if (b.hp > 0) abEntry(B, s, ev);
  settle(B, ev);
}
/* Tar vare på det en Pokémon hadde før noe i kampen byttet det ut (verdier, typer, angrep), og setter det tilbake når den kommer inn på nytt. */
const keep = b => { if (!b.orig) b.orig = { st: b.st.slice(), ty: b.ty.slice(), mv: b.mv }; };
const unform = b => { if (b.orig) { b.st = b.orig.st; b.ty = b.orig.ty; b.mv = b.orig.mv; b.orig = null; b.tf = 0; } };
/* Sitter denne fast? Feller og Mean Look holder bare så lenge den som satte dem, står inne. */
const stuck = (B, s) => { const b = act(B, s), V = b.v, f = act(B, opp(s)); return !!((V.trap && (!V.trapBy || V.trapBy === f)) || (V.nosw && (V.nosw === 1 || V.nosw === f)) || V.ingrain || (f.hp > 0 && b.hp > 0 && ab(f) === 'shadowtag' && ab(b) !== 'shadowtag' && !b.ty.includes(7))); };
/* Det som skjer med den som forlater kampen: Regenerator og Natural Cure, og Meloetta går tilbake til Aria Forme. */
function leave(B, old) {
  const a = old.hp > 0 ? ab(old) : '';
  if (a === 'regenerator' && old.hp < old.max) old.hp = Math.min(old.max, old.hp + Math.floor(old.max / 3));
  if (a === 'naturalcure' && old.status) { old.status = ''; old.tox = 0; old.slp = 0; }
  if (old.id === 648 && old.mega && old.hp > 0) formTo(B, '', old, 0, null);
  old.v = {}; old.sg = Z8();
}
function swapTo(B, s, i, ev) {
  const old = act(B, s);
  if (old.hp > 0) ev.push({ t: 'recall', side: s, txt: s === 'me' ? `${old.name}, come back!` : `${B.tr.n} withdrew ${old.name}!` });
  leave(B, old);
  sendOut(B, s, i, ev);
}
/* Roar, Whirlwind, Dragon Tail: en tilfeldig annen på laget dras inn. */
function forceOut(B, s, ev, quiet) {
  const arr = s === 'me' ? B.me : B.foe, cur = s === 'me' ? B.a : B.b, c = arr.map((x, i) => i).filter(i => i !== cur && arr[i].hp > 0);
  if (!c.length || arr[cur].v.ingrain) { if (!quiet) ev.push({ t: 'msg', s: 'But it failed!' }); return; }
  const i = c[rnd(c.length)];
  ev.push({ t: 'recall', side: s, txt: '' });
  leave(B, arr[cur]);
  sendOut(B, s, i, ev, `${nmOf(s, arr[i])} was dragged out!`);
}

/* Statusangrep med egne regler. c = { B, s, o, u, t, V, N, ev, say, m, wasProt }. */
const fail = c => c.say('But it failed!');
/* mek6 L23: kjeden (V.lastProt = hvor mange på rad): sjansen er ⅓, 1/9, 1/27 … (generasjon 6+, høyst 729). */
const guard = (c, key, txt) => { const n = c.wasProt || 0; if (n && Math.random() >= 1 / Math.min(729, Math.pow(3, n))) return fail(c); c.V[key] = 1; c.V.lastProt = n + 1; c.say(`${c.N} ${txt}`); };
const weather = (c, k) => { if (c.B.wx.k === k || airOn(c.B) || c.B.wx.pr) return fail(c); c.B.wx = { k, n: 5 }; c.ev.push({ t: 'wx', k }); c.say(WXTXT[k][0]); };
const sideUp = (c, key, n, txt) => { const sd = c.B.sd[c.s]; if (sd[key]) return fail(c); sd[key] = n; c.say(`${c.s === 'me' ? 'Your team' : "The foe's team"} ${txt}`); };
const hazard = (c, key, max, txt) => { const sd = c.B.sd[c.o]; if (sd[key] >= max) return fail(c); sd[key]++; c.say(`${txt} ${c.s === 'me' ? "the foe's team" : 'your team'}!`); };
const swapSg = (c, idx) => { for (const i of idx) { const x = c.u.sg[i]; c.u.sg[i] = c.t.sg[i]; c.t.sg[i] = x; } c.say(`${c.N} switched stat changes with its target!`); };
const UM = {
  'Protect': c => guard(c, 'prot', 'protected itself!'), 'Detect': c => guard(c, 'prot', 'protected itself!'), 'Endure': c => guard(c, 'endure', 'braced itself!'),
  'Rest': c => { const u = c.u; if (u.hp >= u.max || ab(u) === 'insomnia' || (c.B.terr && grounded(u))) return fail(c); u.hp = u.max; u.status = 'slp'; u.tox = 0; u.slp = 2; c.ev.push({ t: 'heal', side: c.s, hp: u.hp }, { t: 'status', side: c.s, st: 'slp', fx: 'slp' }); c.say(`${c.N} slept and became healthy!`); },
  'Rain Dance': c => weather(c, 'rain'), 'Sunny Day': c => weather(c, 'sun'), 'Sandstorm': c => weather(c, 'sand'), 'Hail': c => weather(c, 'hail'),
  'Reflect': c => sideUp(c, 'ref', 5, 'became stronger against physical moves!'), 'Light Screen': c => sideUp(c, 'ls', 5, 'became stronger against special moves!'), 'Safeguard': c => sideUp(c, 'safe', 5, 'became cloaked in a mystical veil!'),
  'Mist': c => sideUp(c, 'mist', 5, 'became shrouded in mist!'), 'Tailwind': c => sideUp(c, 'tail', 4, 'has the wind at its back!'), 'Lucky Chant': c => sideUp(c, 'lucky', 5, 'is shielded from critical hits!'),
  'Spikes': c => hazard(c, 'spikes', 3, 'Spikes were scattered around'), 'Toxic Spikes': c => hazard(c, 'tsp', 2, 'Poison spikes were scattered around'), 'Stealth Rock': c => hazard(c, 'rock', 1, 'Pointed stones float in the air around'),
  'Roar': c => forceOut(c.B, c.o, c.ev), 'Whirlwind': c => forceOut(c.B, c.o, c.ev),
  'Haze': c => { act(c.B, 'me').sg = Z8(); act(c.B, 'foe').sg = Z8(); c.say('All stat changes were eliminated!'); },
  'Focus Energy': c => { if (c.V.focus) return fail(c); c.V.focus = 1; c.say(`${c.N} is getting pumped!`); },
  'Curse': c => { if (!c.u.ty.includes(7)) return changeStats(c.B, c.s, [[6, -1], [2, 1], [3, 1]], c.ev); if (c.t.hp <= 0 || c.t.v.curse) return fail(c); c.t.v.curse = 1; c.u.hp = Math.max(0, c.u.hp - Math.floor(c.u.max / 2)); c.ev.push({ t: 'hit', side: c.s, hp: c.u.hp, e: 1, quiet: 1 }); c.say(`${c.N} cut its own HP and laid a curse on ${lc(nmOf(c.o, c.t))}!`); stSet(c.B, c.t, 'curse', c.ev); },
  'Taunt': c => { if (c.t.v.taunt) return fail(c); c.t.v.taunt = 3; c.say(`${nmOf(c.o, c.t)} fell for the taunt!`); },
  'Encore': c => { const tv = c.t.v; if (tv.enc || tv.last == null || tv.last < 0 || tv.lock) return fail(c); tv.enc = { k: tv.last, n: 3 }; c.say(`${nmOf(c.o, c.t)} received an encore!`); },
  'Disable': c => { const tv = c.t.v; if (tv.dis || tv.last == null || tv.last < 0) return fail(c); tv.dis = { k: tv.last, n: 4 }; c.say(`${nmOf(c.o, c.t)}'s ${MOVES[c.t.mv[tv.last].i][0]} was disabled!`); },
  'Aqua Ring': c => { if (c.V.aqua) return fail(c); c.V.aqua = 1; c.say(`${c.N} surrounded itself with a veil of water!`); },
  'Ingrain': c => { if (c.V.ingrain) return fail(c); c.V.ingrain = 1; c.say(`${c.N} planted its roots!`); },
  'Mean Look': c => { if (c.t.v.nosw) return fail(c); c.t.v.nosw = c.u; c.say(`${nmOf(c.o, c.t)} can no longer escape!`); },
  'Psych Up': c => { c.u.sg = c.t.sg.slice(); c.say(`${c.N} copied ${lc(nmOf(c.o, c.t))}'s stat changes!`); },
  'Lock-On': c => { c.V.lockon = 1; c.say(`${c.N} took aim at ${lc(nmOf(c.o, c.t))}!`); },
  'Destiny Bond': c => { c.V.dbond = 1; c.say(`${c.N} is trying to take its foe down with it!`); },
  'Refresh': c => { if (!c.u.status || c.u.status === 'slp' || c.u.status === 'frz') return fail(c); c.u.status = ''; c.u.tox = 0; c.ev.push({ t: 'status', side: c.s, st: '' }); c.say(`${c.N}'s status returned to normal!`); },
  'Heal Bell': c => { for (const b of c.s === 'me' ? c.B.me : c.B.foe) if (b.hp > 0) { b.status = ''; b.tox = 0; } c.ev.push({ t: 'status', side: c.s, st: '' }); c.say(c.m[0] === 'Heal Bell' ? 'A bell chimed!' : 'A soothing aroma wafted through the area!'); },
  'Splash': c => c.say('But nothing happened!'), 'Helping Hand': fail,
  /* Teleport bytter brukeren ut, som i de nyere spillene. Alene på laget slår den feil. */
  'Teleport': c => { if (!(c.s === 'me' ? c.B.me : c.B.foe).some(b => b !== c.u && b.hp > 0)) return fail(c); c.B.pivot = c.s; },
  /* Defog senker målets unnvikelse og blåser bort skjermer hos motstanderen og pigger og steiner på begge sider. */
  'Defog': c => { const B = c.B, a = B.sd[c.o], b = B.sd[c.s]; let any = 0; changeStats(B, c.o, [[8, -1]], c.ev, true);
    for (const k of ['ref', 'ls', 'safe', 'mist']) if (a[k]) { a[k] = 0; any = 1; }
    for (const sd of [a, b]) for (const k of ['spikes', 'tsp', 'rock']) if (sd[k]) { sd[k] = 0; any = 1; }
    if (any) c.say('The field was blown clear!'); },
  'Magnet Rise': c => { if (c.V.mag) return fail(c); c.V.mag = 5; c.say(`${c.N} levitated with electromagnetism!`); },
  'Soak': c => { keep(c.t); c.t.ty = [10, -1]; c.say(`${nmOf(c.o, c.t)} transformed into the Water type!`); },
  'Reflect Type': c => { keep(c.u); c.u.ty = c.t.ty.slice(); c.say(`${c.N}'s type became the same as ${lc(nmOf(c.o, c.t))}'s type!`); },
  'Conversion': c => { keep(c.u); c.u.ty = [MOVES[c.u.mv[0].i][1], -1]; c.say(`${c.N} transformed into the ${TYN[c.u.ty[0]]} type!`); },
  'Spite': c => { const tv = c.t.v, x = tv.last != null && tv.last >= 0 ? c.t.mv[tv.last] : null; if (!x || !x.pp || c.t.big) return fail(c); x.pp = Math.max(0, x.pp - 4); c.say(`It reduced the PP of ${lc(nmOf(c.o, c.t))}'s ${MOVES[x.i][0]}!`); },
  'Belly Drum': c => { const u = c.u; if (u.hp <= u.max / 2 || u.sg[1] >= 6) return fail(c); u.hp -= Math.floor(u.max / 2); u.sg[1] = 6; c.ev.push({ t: 'hit', side: c.s, hp: u.hp, e: 1, quiet: 1 }, { t: 'stat', side: c.s, up: true }); c.say(`${c.N} cut its own HP and maximized its Attack!`); },
  'Wish': c => { const sd = c.B.sd[c.s]; if (sd.wish) return fail(c); sd.wish = { n: 2, hp: Math.floor(c.u.max / 2) }; c.say(`${c.N} made a wish!`); },
  'Pain Split': c => { if (c.t.big || c.u.big) return fail(c); const a = Math.floor((c.u.hp + c.t.hp) / 2); c.u.hp = Math.min(c.u.max, a); c.t.hp = Math.min(c.t.max, a); c.ev.push({ t: 'heal', side: c.s, hp: c.u.hp, q: 1 }, { t: 'heal', side: c.o, hp: c.t.hp, q: 1 }); c.say('The battlers shared their pain!'); },
  'Substitute': c => { const u = c.u, d = Math.floor(u.max / 4); if (c.V.sub || u.hp <= d) return fail(c); u.hp -= d; c.V.sub = d; c.ev.push({ t: 'hit', side: c.s, hp: u.hp, e: 1, quiet: 1 }, { t: 'sub', side: c.s, on: 1 }); c.say(`${c.N} put in a substitute!`); },
  'Trick Room': c => { c.B.troom = c.B.troom ? 0 : 5; c.say(c.B.troom ? `${c.N} twisted the dimensions!` : 'The twisted dimensions returned to normal!'); },
  'Water Sport': c => { c.B.wsp = 5; c.say("Fire's power was weakened!"); }, 'Mud Sport': c => { c.B.mud = 5; c.say("Electricity's power was weakened!"); },
  'Acupressure': c => { const o = [1, 2, 3, 4, 5, 6, 7].filter(i => c.u.sg[i] < 6); if (!o.length) return fail(c); changeStats(c.B, c.s, [[o[rnd(o.length)] + 1, 2]], c.ev); },
  'Memento': c => { changeStats(c.B, c.o, [[2, -2], [4, -2]], c.ev, true); c.u.hp = 0; c.ev.push({ t: 'hit', side: c.s, hp: 0, e: 1, quiet: 1 }); },
  'Power Swap': c => swapSg(c, [1, 3]), 'Guard Swap': c => swapSg(c, [2, 4]), 'Heart Swap': c => swapSg(c, [1, 2, 3, 4, 5, 6, 7]),
  'Power Trick': c => { keep(c.u); const st = c.u.st, x = st[1]; st[1] = st[2]; st[2] = x; c.say(`${c.N} switched its Attack and Defense!`); }
};
Object.assign(UM, {
  'Stockpile': c => { const n = c.V.stock || 0; if (n >= 3) return fail(c); c.V.stock = n + 1; c.say(`${c.N} stockpiled ${n + 1}!`); changeStats(c.B, c.s, [[3, 1], [5, 1]], c.ev); },
  'Swallow': c => { const n = c.V.stock || 0, u = c.u; if (!n || u.hp >= u.max) return fail(c); c.V.stock = 0; u.hp = Math.min(u.max, u.hp + Math.max(1, Math.floor(u.max * [0.25, 0.5, 1][n - 1]))); c.ev.push({ t: 'heal', side: c.s, hp: u.hp }); c.say(`${c.N} regained health!`); },
  'Charge': c => { c.V.charge = 2; c.say(`${c.N} began charging power!`); changeStats(c.B, c.s, [[5, 1]], c.ev); },
  'Defense Curl': c => { c.V.curl = 1; changeStats(c.B, c.s, [[3, 1]], c.ev); },
  'Transform': c => { const u = c.u, t = c.t; if (t.hp <= 0 || u.tf || t.tf || t.v.sub) return fail(c); keep(u); u.tf = 1; u.st = [u.st[0]].concat(t.st.slice(1)); u.ty = t.ty.slice(); u.sg = t.sg.slice(); u.mv = t.mv.map(x => ({ i: x.i, pp: 5, max: 5 })); c.V.lock = null; c.ev.push({ t: 'form', side: c.s, id: t.id, sh: t.sh, mega: t.mega || 0 }); c.say(`${c.N} transformed into ${t.name}!`); },
  'Mimic': c => { const lm = c.B.lastM[c.o], u = c.u, k = u.mv.findIndex(x => MOVES[x.i][0] === c.m[0]); if (lm == null || lm < 0 || k < 0 || u.mv.some(x => x.i === lm)) return fail(c); keep(u); u.mv = u.mv.slice(); u.mv[k] = { i: lm, pp: 5, max: 5 }; c.say(`${c.N} learned ${MOVES[lm][0]}!`); },
  'Camouflage': c => { keep(c.u); c.u.ty = [0, -1]; c.say(`${c.N} transformed into the Normal type!`); },
  'Conversion 2': c => { const lm = c.B.lastM[c.o]; if (lm == null || lm < 0) return fail(c); const o = TYPES.map((_, i) => i).filter(i => CH[MOVES[lm][1]][i] < 1 && !c.u.ty.includes(i)); if (!o.length) return fail(c); keep(c.u); c.u.ty = [o[rnd(o.length)], -1]; c.say(`${c.N} transformed into the ${TYN[c.u.ty[0]]} type!`); },
  'Guard Split': c => { keep(c.u); keep(c.t); for (const i of [2, 4]) { const a = Math.floor((c.u.st[i] + c.t.st[i]) / 2); c.u.st[i] = c.t.st[i] = a; } c.say(`${c.N} shared its guard with the target!`); },
  'Power Split': c => { keep(c.u); keep(c.t); for (const i of [1, 3]) { const a = Math.floor((c.u.st[i] + c.t.st[i]) / 2); c.u.st[i] = c.t.st[i] = a; } c.say(`${c.N} shared its power with the target!`); },
  'Psycho Shift': c => { const st = c.u.status, id = +Object.keys(AIL).find(k => AIL[k] === st); if (!st || c.t.status || !ailOk(c.t, st) || c.t.v.sub) return fail(c); const bad = c.u.tox; c.u.status = ''; c.u.tox = 0; c.ev.push({ t: 'status', side: c.s, st: '' }); applyAil(c.B, c.o, id, c.ev, true, !!bad); },
  'Imprison': c => { if (c.V.imprison) return fail(c); c.V.imprison = 1; c.say(`${c.N} sealed any moves its target shares with it!`); },
  'Grudge': c => { c.V.grudge = 1; c.say(`${c.N} wants its target to bear a grudge!`); },
  'Magic Coat': c => { c.V.mcoat = 1; c.say(`${c.N} shrouded itself with Magic Coat!`); },
  'Snatch': c => { c.V.snatch = 1; c.say(`${c.N} waits for a target to make a move!`); },
  'Gravity': c => { if (c.B.grav) return fail(c); c.B.grav = 5; GRAV = 5; c.say('Gravity intensified!'); },
  'Magic Room': c => { c.B.mroom = c.B.mroom ? 0 : 5; c.say(c.B.mroom ? 'It created a bizarre area in which items lose their effects!' : 'Magic Room wore off.'); },
  'Wonder Room': c => { c.B.wroom = c.B.wroom ? 0 : 5; c.say(c.B.wroom ? 'It created a bizarre area in which Defense and Sp. Def stats are swapped!' : 'Wonder Room wore off.'); },
  'Telekinesis': c => { if (c.t.v.tele || c.t.v.ingrain) return fail(c); c.t.v.tele = 3; c.say(`${nmOf(c.o, c.t)} was hurled into the air!`); },
  'Healing Wish': c => { const team = c.s === 'me' ? c.B.me : c.B.foe; if (!team.some(b => b !== c.u && b.hp > 0)) return fail(c); c.B.sd[c.s].hw = 1; c.u.hp = 0; c.ev.push({ t: 'hit', side: c.s, hp: 0, e: 1, quiet: 1 }); },
  'Baton Pass': c => { const team = c.s === 'me' ? c.B.me : c.B.foe; if (!team.some(b => b !== c.u && b.hp > 0)) return fail(c); const V = c.V, v = {}; for (const k of ['sub', 'conf', 'focus', 'aqua', 'ingrain', 'seed', 'curse', 'mag', 'perish', 'nosw', 'stock']) if (V[k]) v[k] = V[k]; c.B.pass = { s: c.s, sg: c.u.sg.slice(), v }; c.B.pivot = c.s; }
});
UM['Sketch'] = UM['Mimic']; UM['Lunar Dance'] = UM['Healing Wish'];
UM['Aromatherapy'] = UM['Heal Bell']; UM['Block'] = UM['Spider Web'] = UM['Mean Look']; UM['Mind Reader'] = UM['Lock-On'];
/* Tilstander utover de fem vanlige (tilstandsnummeret fra dataene). */
/* EGENSKAPEN KORTET VISER (steg 1.6, ønske 3 og 19): { n, d, live }. Siden steg 1b.5 virker alle i kampene (live er alltid 1; feltet står for kortets skyld). */
function abShow(id, mega) { const a = abilityOf(id, mega); return a && ABN[a] ? { n: ABN[a], d: ABTXT[a], live: 1 } : null; }
/* Attract virker bare mellom en hann og en hunn (ikke på dem uten kjønn). */
const canLove = (u, t) => u.g < 2 && t.g < 2 && u.g !== t.g;
const AILX = {
  7: c => { if (c.t.v.love || !canLove(c.u, c.t)) return fail(c); c.t.v.love = 1; c.say(`${nmOf(c.o, c.t)} fell in love!`); stSet(c.B, c.t, 'love', c.ev); },
  9: c => { if (c.t.status !== 'slp' || c.t.v.night) return fail(c); c.t.v.night = 1; c.say(`${nmOf(c.o, c.t)} began having a nightmare!`); },
  14: c => { if (c.t.status || c.t.v.yawn || c.B.sd[c.o].safe) return fail(c); c.t.v.yawn = 2; c.say(`${c.N} made ${lc(nmOf(c.o, c.t))} drowsy!`); },
  18: c => { if (c.t.v.seed) return fail(c); if (c.t.ty.includes(11)) return c.say(`It doesn't affect ${lc(nmOf(c.o, c.t))}…`); c.t.v.seed = 1; c.ev.push({ t: 'status', side: c.o, st: c.t.status, fx: 'seed' }); c.say(`${nmOf(c.o, c.t)} was seeded!`); stSet(c.B, c.t, 'seed', c.ev); },
  12: c => { if (c.t.v.torm) return fail(c); c.t.v.torm = 1; c.say(`${nmOf(c.o, c.t)} was subjected to torment!`); },
  15: c => { if (c.t.v.hblock) return fail(c); c.t.v.hblock = 5; c.say(`${nmOf(c.o, c.t)} was prevented from healing!`); },
  17: c => { c.t.v.fore = c.m[0] === 'Miracle Eye' ? 2 : 1; c.say(`${nmOf(c.o, c.t)} was identified!`); },
  19: c => { if (c.t.v.embargo) return fail(c); c.t.v.embargo = 5; c.say(`${nmOf(c.o, c.t)} can't use items anymore!`); },
  20: c => { for (const s of ['me', 'foe']) { const b = act(c.B, s); if (b.hp > 0 && !b.v.perish && !b.big) b.v.perish = 4; } c.say('All Pokémon that heard the song will faint in three turns!'); }
};
const CALLS = new Set(['Metronome', 'Sleep Talk', 'Copycat', 'Mirror Move', 'Me First', 'Assist', 'Nature Power']), HEALS = new Set(['Rest', 'Wish', 'Swallow', 'Pain Split', 'Aqua Ring', 'Ingrain', 'Healing Wish', 'Lunar Dance']), PIVOT = new Set(['U-turn', 'Volt Switch']);
const handled = m => m[4] > 0 || !!UM[m[0]] || CALLS.has(m[0]) || (m[6] === 1 && (!!AIL[m[7]] || m[7] === 6 || !!AILX[m[7]])) || m[6] === 3 || m[6] === 5 || m[12].length > 0;
/* Angrep som ikke gjør noe i disse kampene ennå. De velges ikke automatisk, og trenerne bruker dem ikke. */
window.DEADMV = new Set(MOVES.map((m, i) => handled(m) && !['Splash', 'Helping Hand', 'Heal Pulse'].includes(m[0]) ? -1 : i).filter(i => i >= 0));
const METRO = MOVES.map((m, i) => m[4] > 0 && m[2] > 0 && !CHARGE[m[0]] && !BOOM.has(m[0]) ? i : -1).filter(i => i >= 0);

/* Ett angrep. k = plass i angrepslista (-1 = Struggle). ord = 0 hvis brukeren er først ut av to denne runden. */
/* useMove0 gjør jobben. Innpakningen sørger for at SIGU (den varslede signaturen, steg 7.0) bare gjelder det ene angrepet, uansett hvor det slutter. */
/* mek5 M4: angrepene som går gjennom Substitute (bypasssub i Showdown, generasjon 9), og om angrepet som brukes nå, gjør det (B.subBy, satt i useMove0). */
const SUBOK = new Set(['After You', 'Attract', 'Bestow', 'Bug Buzz', 'Chatter', 'Conversion 2', 'Curse', 'Defog', 'Destiny Bond', 'Disable', 'Echoed Voice', 'Encore', 'Foresight', 'Grass Whistle', 'Growl', 'Grudge', 'Guard Swap', 'Haze', 'Heal Bell', 'Heart Swap', 'Helping Hand', 'Hyper Voice', 'Imprison', 'Me First', 'Metal Sound', 'Mimic', 'Miracle Eye', 'Odor Sleuth', 'Perish Song', 'Power Swap', 'Psych Up', 'Reflect Type', 'Relic Song', 'Roar', 'Role Play', 'Round', 'Screech', 'Sing', 'Sketch', 'Skill Swap', 'Snarl', 'Snatch', 'Snore', 'Spite', 'Supersonic', 'Taunt', 'Torment', 'Uproar', 'Whirlwind']);
const POWDER = new Set(['Spore', 'Sleep Powder', 'Stun Spore', 'Poison Powder', 'Cotton Spore', 'Rage Powder']);   /* mek6 L26 */
const atFoeOf = m => m[4] > 0 || m[0] === 'Heal Pulse' || (m[17] !== 1 && ![3, 10, 11].includes(m[6]) && (m[6] !== 13 || FOEU.has(m[0])) && !UM_SELF.has(m[0]));
function useMove(B, s, k, ev, ord) { try { return useMove0(B, s, k, ev, ord); } finally { SIGU = null; B.subBy = 0; } }
function useMove0(B, s, k, ev, ord) {
  const u = act(B, s), o = opp(s), t = act(B, o), N = nmOf(s, u), V = u.v, say = x => ev.push({ t: 'msg', s: x });
  if (u.hp <= 0) return;
  V.mva = (V.mva || 0) + 1;   /* mek3 M5: handlinger siden den kom inn (Fake Out virker på den første) */
  if (stOn(u)) stTick(u);   /* RAIDST: én av bossens runder er brukt for det som ligger på den, uansett hva som stopper den (rister det av seg i endTurn) */
  const wasProt = V.lastProt; V.lastProt = 0; V.dbond = 0; V.grudge = 0; V.mefirst = 0;
  const stop = () => { if (V.away) { V.away = 0; ev.push({ t: 'vanish', side: s, on: 0 }); } V.lock = null; V.roll = 0; V.chain = 0; V.cm = ''; };
  if (V.rech) { V.rech = 0; say(`${N} must recharge!`); return; }
  if (u.status === 'slp') {
    if (u.slp-- > 0) { say(`${N} is fast asleep.`); const nm = k >= 0 && u.mv[k] ? MOVES[u.mv[k].i][0] : ''; if (nm !== 'Sleep Talk' && nm !== 'Snore') return stop(); }
    else { u.status = ''; V.night = 0; ev.push({ t: 'status', side: s, st: '' }); say(`${N} woke up!`); }
  }
  if (u.status === 'frz') { const pre = k >= 0 && u.mv[k] ? MOVES[u.mv[k].i][0] : ''; if (!DEFROST.has(pre) && Math.random() < 0.8) { say(`${N} is frozen solid!`); return stop(); } u.status = ''; ev.push({ t: 'status', side: s, st: '' }); say(`${N} thawed out!`); }
  if (V.fl) { V.fl = 0; say(`${N} flinched!`); if (ab(u) === 'steadfast' && u.sg[5] < 6) { abSay(ev, s, u); changeStats(B, s, [[6, 1]], ev); } return stop(); }
  if (V.conf) {
    V.conf--;
    if (!V.conf) say(`${N} snapped out of its confusion!`);
    else {
      say(`${N} is confused!`);
      if (Math.random() < 0.33) {
        const d = Math.max(1, Math.floor((Math.floor((Math.floor(2 * lvE(u) / 5) + 2) * 40 * (u.st[1] * stgM(u.sg[1])) / (u.st[2] * stgM(u.sg[2])) / 50) + 2) * 0.92));
        u.hp = Math.max(0, u.hp - d); ev.push({ t: 'hit', side: s, hp: u.hp, e: 1 }); say('It hurt itself in its confusion!'); return stop();
      }
    }
  }
  if (u.status === 'par' && Math.random() < 0.25) { say(`${N} is paralyzed! It can't move!`); return stop(); }
  if (V.love && t.hp > 0 && Math.random() < 0.5) { say(`${N} is immobilized by love!`); return stop(); }
  if (V.enc && k >= 0) k = V.enc.k;
  const slot = k >= 0 ? u.mv[k] : null, cont = !!V.lock && V.lock.k === k;
  /* Signaturen raidbossen samlet kraft til forrige runde (sigCheck): nå slippes den løs. V.sigl = rundene den har handlet, så neste varsel kommer SIGEV runder senere. */
  if (u.big && V.sigq != null && V.sigq === k && slot) { V.sigq = null; V.sigl = (V.acts || 0) + 1; SIGU = u; ev.push({ t: 'msg', s: `${N} unleashes the power it gathered!`, sigq: 0 }); }
  let m = slot ? MOVES[slot.i] : STRUGGLE, mi = slot ? slot.i : -1;
  if (cont && V.lock.mi != null && MOVES[V.lock.mi]) { mi = V.lock.mi; m = MOVES[mi]; }   /* mek4 M1: låsen gjelder det kalte angrepet */
  if (slot && !cont) {
    if (V.dis && V.dis.k === k) { say(`${N}'s ${m[0]} is disabled!`); return; }
    if (V.taunt && m[4] === 0) { say(`${N} can't use ${m[0]} after the taunt!`); return; }
    if (V.torm && V.last === k && u.mv.length > 1) { say(`${N} can't use the same move twice in a row due to the torment!`); return; }
    if (V.hblock && (m[6] === 3 || m[6] === 8 || HEALS.has(m[0]))) { say(`${N} can't use ${m[0]} because of Heal Block!`); return; }
    if (t.hp > 0 && t.v.imprison && t.mv.some(x => x.i === slot.i)) { say(`${N} can't use its sealed ${m[0]}!`); return; }
    if (!u.big) slot.pp = Math.max(0, slot.pp - (atFoeOf(m) && t.hp > 0 && ab(t) === 'pressure' ? 2 : 1));   /* mek7 L24: også statusangrep */
  }
  V.last = k; if (k >= 0) (V.used || (V.used = {}))[k] = 1;
  if (u.big) { V.tac = !!slot && MOVES[slot.i][4] === 0 ? 1 : 0; if (V.tac) V.tacN = (V.tacN || 0) + 1; }   /* steg 7.0: høyst ett statusangrep på rad og ett per fire runder (aiBig) */
  V.rage = m[0] === 'Rage' ? 1 : 0;
  /* Første runde av et to-runders angrep. I sterkt sollys lader Solar Beam ferdig med en gang. */
  if (CHARGE[m[0]] && !(cont && V.lock.kind === 'charge') && !(m[0] === 'Solar Beam' && (B.wx.k === 'sun' || ab(u) === 'megasol')) && SIGU !== u) {
    ev.push({ t: 'anim', side: s, mi, self: 1, charge: 1 }); say(`${N} ${CHARGE[m[0]][0]}`); V.lock = { k, kind: 'charge' };
    if (CHARGE[m[0]][1]) { V.away = 1; ev.push({ t: 'vanish', side: s, on: 1 }); }
    if (m[0] === 'Skull Bash') changeStats(B, s, [[3, 1]], ev);
    return;
  }
  if (cont && V.lock.kind === 'charge') { V.lock = null; if (V.away) { V.away = 0; ev.push({ t: 'vanish', side: s, on: 0 }); } }
  /* Bide: lagrer skaden den tar i to runder og gir dobbelt tilbake. */
  if (m[0] === 'Bide') {
    if (!(cont && V.lock.kind === 'bide')) { V.lock = { k, mi, kind: 'bide', n: 2 }; V.bide = 0; ev.push({ t: 'anim', side: s, mi, self: 1, charge: 1 }); say(`${N} is storing energy!`); return; }
    if (--V.lock.n > 0) { say(`${N} is storing energy!`); return; }
    const d0 = (V.bide || 0) * 2; V.lock = null; V.bide = null; say(`${N} unleashed its energy!`);
    if (!d0 || t.hp <= 0 || t.v.prot || t.v.away) { say('But it failed!'); return; }
    ev.push({ t: 'anim', side: s, mi, self: 0 }); t.hp -= Math.min(t.hp, d0); ev.push({ t: 'hit', side: o, hp: t.hp, e: 1 }); return;
  }
  /* Future Sight og Doom Desire: angrepet varsles nå og treffer den som står der to runder senere. */
  if (m[0] === 'Future Sight' || m[0] === 'Doom Desire') {
    say(`${N} used ${m[0]}!`); B.lastM[s] = mi;
    if (B.sd[o].fut) { say('But it failed!'); return; }
    B.sd[o].fut = { n: 3, u, mi, by: s, x: SIGU === u ? SIGX : 1 }; ev.push({ t: 'anim', side: s, mi, self: 1, charge: 1 }); say(m[0] === 'Doom Desire' ? `${N} chose Doom Desire as its destiny!` : `${N} foresaw an attack!`); return;
  }
  say(`${N} used ${m[0]}!`);
  /* Angrep som kaller et annet angrep. */
  if (m[0] === 'Metronome') { mi = METRO[rnd(METRO.length)]; m = MOVES[mi]; say(`Waggling a finger let it use ${m[0]}!`); }
  else if (m[0] === 'Sleep Talk') { const c = u.mv.filter(x => MOVES[x.i][0] !== 'Sleep Talk' && !CHARGE[MOVES[x.i][0]] && MOVES[x.i][0] !== 'Uproar' && MOVES[x.i][0] !== 'Bide'); if (u.status !== 'slp' || !c.length) { say('But it failed!'); return stop(); }; mi = c[rnd(c.length)].i; m = MOVES[mi]; say(`${N} used ${m[0]}!`); }
  else if (m[0] === 'Me First') { const ti = B.intent ? B.intent[o] : -1; if (ti == null || ti < 0 || (B.moved && B.moved[o]) || MOVES[ti][4] === 0 || CHARGE[MOVES[ti][0]]) { say('But it failed!'); return stop(); }; mi = ti; m = MOVES[mi]; V.mefirst = 1; say(`${N} used ${m[0]}!`); }
  else if (m[0] === 'Assist') { const c = (s === 'me' ? B.me : B.foe).filter(b => b !== u).flatMap(b => b.mv.map(x => x.i)).filter(i => !CALLS.has(MOVES[i][0]) && !CHARGE[MOVES[i][0]] && !DEADMV.has(i) && !['Protect', 'Detect', 'Endure', 'Transform', 'Mimic', 'Sketch', 'Baton Pass', 'Bide', 'Future Sight', 'Doom Desire'].includes(MOVES[i][0])); if (!c.length) { say('But it failed!'); return stop(); }; mi = c[rnd(c.length)]; m = MOVES[mi]; say(`${N} used ${m[0]}!`); }
  else if (m[0] === 'Nature Power') { mi = MOVES.findIndex(x => x[0] === 'Tri Attack'); if (mi < 0) { say('But it failed!'); return stop(); }; m = MOVES[mi]; say(`Nature Power turned into ${m[0]}!`); }
  else if (m[0] === 'Copycat' || m[0] === 'Mirror Move') { const lm = B.lastM[o]; if (lm == null || lm < 0 || MOVES[lm][4] === 0 || CHARGE[MOVES[lm][0]]) { say('But it failed!'); return stop(); }; mi = lm; m = MOVES[mi]; say(`${N} used ${m[0]}!`); }
  B.lastM[s] = mi;
  m = mvEff(B, u, m);
  /* mek3 M2: Explosion og Self-Destruct: brukeren besvimer også når angrepet ikke treffer (ikke i doble før alle er truffet, B.boomHold).
     M2b: High Jump Kick og Jump Kick krasjer ved bom, Protect og immunitet. */
  const boomOut = () => { if (BOOM.has(m[0]) && u.hp > 0 && !B.boomHold) { u.hp = 0; ev.push({ t: 'hit', side: s, hp: 0, e: 1, quiet: 1 }); } };
  const crash = () => { if ((m[0] === 'High Jump Kick' || m[0] === 'Jump Kick') && u.hp > 0) { u.hp = Math.max(0, u.hp - Math.floor(mx(u) / 2)); ev.push({ t: 'hit', side: s, hp: u.hp, e: 1 }); say(`${N} kept going and crashed!`); } };
  if (m[0] === 'Techno Blast' && u.src.drive != null && !u.drv) { u.drv = 1; say(`${N}'s Drive charged it with ${TYN[m[1]]} power!`); }
  const atFoe = m[4] > 0 || m[0] === 'Heal Pulse' || (m[17] !== 1 && ![3, 10, 11].includes(m[6]) && (m[6] !== 13 || FOEU.has(m[0])) && !UM_SELF.has(m[0]));
  const ua = ab(u), tab = mold(u) ? '' : ab(t);
  B.subBy = SUBOK.has(m[0]) || ua === 'infiltrator' ? 1 : 0;   /* mek5 M4 */
  if (m[4] > 0 && B.wx.pr && ((B.wx.k === 'rain' && m[1] === 9) || (B.wx.k === 'sun' && m[1] === 10))) { say(B.wx.k === 'rain' ? 'The Fire-type attack fizzled out in the heavy rain!' : 'The Water-type attack evaporated in the harsh sunlight!'); return stop(); }
  let pierce = 1;
  if (m[0] === 'Dream Eater' && t.status !== 'slp') { say('But it failed!'); return stop(); }
  if (m[0] === 'Snore' && u.status !== 'slp') { say('But it failed!'); return stop(); }
  if (m[0] === 'Fake Out' && V.mva > 1) { say('But it failed!'); return stop(); }
  if (m[0] === 'Sucker Punch') { const ti = B.intent ? B.intent[o] : -1; if ((B.moved && B.moved[o]) || ti == null || (ti >= 0 && MOVES[ti][4] === 0) || ti === -2) { say('But it failed!'); return stop(); } }
  if (m[0] === 'Last Resort' && !(u.mv.length > 1 && u.mv.every((x, j) => j === k || (V.used && V.used[j])))) { say('But it failed!'); return stop(); }
  if (m[0] === 'Spit Up' && !V.stock) { say('But it failed!'); return stop(); }
  if (m[0] === 'Synchronoise' && !t.ty.some(x => x >= 0 && u.ty.includes(x))) { say(`It doesn't affect ${lc(nmOf(o, t))}…`); return stop(); }
  if (m[0] === 'Focus Punch' && V.hit) { say(`${N} lost its focus and couldn't move!`); return stop(); }
  if (atFoe) {
    if (t.hp <= 0) { say('But there was no target…'); return stop(); }
    if (t.v.prot && m[0] !== 'Feint' && m[0] !== 'Shadow Force') { const pa = m[4] > 0 && contact(m) ? ua : ''; if (pa === 'piercingdrill') pierce = 0.25; else if (pa !== 'unseenfist') { say(`${nmOf(o, t)} protected itself!`); crash(); boomOut(); return stop(); } }
    let hit = true;
    /* mek3 M3: OHKO-angrepene sjekker nivået, Sturdy og raidbossen før alt annet, også etter Lock-On og Mind Reader; No Guard treffer når nivåregelen holder. */
    const ohkoNo = m[6] === 9 && (t.big || (ab(t) === 'sturdy' && !mold(u)) || lvE(u) < lvE(t));
    if (ohkoNo) hit = false;
    else if (V.lockon || SIGU === u || (t.v.tele && m[6] !== 9) || (STOMP.has(m[0]) && t.v.mini && !t.v.away) || ua === 'noguard' || ab(t) === 'noguard') hit = true;
    else if (t.v.away && !reaches(m, t)) hit = false;
    else if (m[6] === 9) hit = Math.random() < (30 + lvE(u) - lvE(t)) / 100;
    /* Thunder og Hurricane treffer alltid i regn, og bare annenhver gang i sol. Blizzard treffer alltid i hagl. */
    else if (m[3] && !((m[0] === 'Thunder' || m[0] === 'Hurricane') && B.wx.k === 'rain') && !(m[0] === 'Blizzard' && B.wx.k === 'hail')) hit = Math.random() < ((m[0] === 'Thunder' || m[0] === 'Hurricane') && B.wx.k === 'sun' ? 50 : m[3]) / 100 * accM(clampS(u.sg[6] - (t.v.fore ? Math.min(0, t.sg[7]) : t.sg[7]))) * (B.grav ? 5 / 3 : 1);
    V.lockon = 0;
    if (!hit) {
      say(m[6] === 9 && t.big ? `${nmOf(o, t)} is far too strong for that!` : m[6] === 9 && ab(t) === 'sturdy' && !mold(u) && !t.v.away ? `${nmOf(o, t)} held on with Sturdy!` : t.v.away ? `${nmOf(o, t)} avoided the attack!` : `${N}'s attack missed!`);
      crash(); boomOut();
      return stop();
    }
  }
  if (m[4] > 0) {
    const fixed = FIXED[m[0]], te = m === STRUGGLE ? 1 : effX(B, u, t, m[1]), e = fixed ? 1 : te;
    if (t.big && BIGNO.has(m[0])) { say(`${nmOf(o, t)} is far too strong for that!`); return stop(); }
    if (te === 0) { say(`It doesn't affect ${lc(nmOf(o, t))}…`); crash(); boomOut(); return stop(); }
    if (m !== STRUGGLE) { const imm = abImm(u, t, m); if (imm) { abBlock(B, o, t, imm, ev); crash(); boomOut(); return stop(); } }
    if (fixed && !(fixed(u, t, B) > 0)) { say('But it failed!'); return stop(); }
    if (ROLL.has(m[0])) V.roll = cont ? (V.roll || 0) + 1 : 0;
    if (CHAIN.has(m[0])) V.chain = V.cm === m[0] ? Math.min(m[0] === 'Echoed Voice' ? 4 : 2, (V.chain || 0) + 1) : 0;
    V.cm = CHAIN.has(m[0]) ? m[0] : '';
    ev.push({ t: 'anim', side: s, mi, self: 0, roll: V.roll || 0, ty: m[1] });
    const bu = m[0] === 'Beat Up' ? beatUp(B, u) : null, hits = hitsFor(B, u, m), cs = Math.min(3, m[16] + (V.focus ? 2 : 0) + ((hi(B, u) || {}).scope ? 1 : 0));
    /* Parental Bond: angrep med ett slag slår to ganger, det andre med en firedel. sec = tilleggsvirkningene: borte med Sheer Force, dobbelt så ofte med Serene Grace. */
    const pb = ua === 'parentalbond' && hits === 1 && !fixed && m[6] !== 9 && m !== STRUGGLE, sec = ua === 'sheerforce' && hasSec(m) ? 0 : ua === 'serenegrace' ? 2 : 1;
    let total = 0, n = 0, crit = false, sub = false, held = false, sturdy = false, sash = false, tore = '', weak = '', hp0 = t.hp;
    for (; n < (pb ? 2 : hits) && t.hp > 0 && u.hp > 0; n++) {
      /* Kritisk treff: 1 av 24 til vanlig, 1 av 8 for angrep med høy sjanse, og halvparten eller alltid over det. Skaden er × 1,5. */
      crit = !fixed && m[6] !== 9 && !B.sd[o].lucky && tab !== 'shellarmor' && Math.random() < [1 / 24, 1 / 8, 1 / 2, 1][cs];
      /* Beat Up har én styrke per lagkamerat, og Triple Kick slår hardere for hvert spark (10, 20, 30). */
      const pw = bu ? bu[n] : m[0] === 'Triple Kick' ? 10 * (n + 1) : 0;
      let d = m[6] === 9 ? t.hp : fixed ? fixed(u, t, B) : m === STRUGGLE ? Math.max(1, Math.floor(dmgOf(B, u, t, m, 50, crit, true))) : dmgOf(B, u, t, m, pw || powOf(B, u, t, m, ord), crit, true);
      if (fixed && d <= 0) { say('But it failed!'); return stop(); }
      if (pb && n === 1) d = Math.max(1, Math.floor(d * 0.25));
      if (pierce < 1) d = Math.max(1, Math.floor(d * pierce));
      hp0 = t.hp;
      if (t.v.sub && !B.subBy) {   /* mek5 M4: lydangrepene og Infiltrator går gjennom */
        t.v.sub -= d; sub = true; ev.push({ t: 'hit', side: o, hp: t.hp, e, crit, sub: 1 });
        if (t.v.sub <= 0) { t.v.sub = 0; ev.push({ t: 'sub', side: o, on: 0 }); say(`${nmOf(o, t)}'s substitute faded!`); }
        continue;
      }
      /* Bær som halverer ett supereffektivt treff av sin type (Chilan: ett Normal-treff). */
      { const tb = hi(B, t); if (tb && tb.res === m[1] && !fixed && m[6] !== 9 && m !== STRUGGLE && (e > 1 || tb.res === 0)) { d = Math.max(1, Math.floor(d / 2)); weak = tb.n; heldUse(B, o, t, ev); } }
      d = Math.min(t.hp, d);
      if (d >= t.hp && (t.v.endure || m[0] === 'False Swipe')) { d = t.hp - 1; held = !!t.v.endure; }
      /* Mot raidbossen holder Focus Sash og Sturdy RAIDSASH ganger per kamp for hele laget (B.sashN); så slår den gjennom, og Sash-en brukes ikke opp. */
      else if (d >= t.hp && t.hp === t.max && t.max > 1 && (hi(B, t) || {}).sash) { if (sashNo(B, u)) tore = 'sash'; else { d = t.hp - 1; sash = true; heldUse(B, o, t, ev); if (u.big) B.sashN = (B.sashN || 0) + 1; } }
      else if (d >= t.hp && t.hp === t.max && t.max > 1 && ab(t) === 'sturdy' && !mold(u)) { if (sashNo(B, u)) tore = 'sturdy'; else { d = t.hp - 1; sturdy = true; if (u.big) B.sashN = (B.sashN || 0) + 1; } }
      t.hp -= d; total += d; t.v.hit = { d: (t.v.hit ? t.v.hit.d : 0) + d, p: m[4] }; if (t.v.bide != null) t.v.bide += d;
      ev.push({ t: 'hit', side: o, hp: t.hp, e, crit });
    }
    if (crit) say('A critical hit!');
    if (total > 0 && t.hp > 0 && t.v.rage) { say(`${nmOf(o, t)}'s rage is building!`); changeStats(B, o, [[2, 1]], ev); }
    if (m[0] === 'Spit Up') V.stock = 0;
    if (m[6] === 9) say("It's a one-hit KO!");
    else if (!fixed && m !== STRUGGLE) { if (e > 1) say("It's super effective!"); else if (e < 1) say("It's not very effective…"); }
    if (hits > 1 || (pb && n > 1)) say(`Hit ${n} time${n > 1 ? 's' : ''}!`);
    if (held) say(`${nmOf(o, t)} endured the hit!`);
    if (sturdy) abSay(ev, o, t, `${nmOf(o, t)} endured the hit with Sturdy!`);
    if (weak) say(`The ${weak} weakened the damage to ${lc(nmOf(o, t))}!`);
    if (sash) say(`${nmOf(o, t)} hung on using its Focus Sash!`);
    if ((sash || sturdy) && u.big && B.sashN === 1 && sashHint()) say(sashHint());   /* den første som holder mot raidbossen: regelen før den neste ikke holder */
    if (tore) say(tore === 'sash' ? `${N}'s power tore through the Focus Sash!` : `${N}'s power broke through Sturdy!`);
    if (total > 0 && !sub) abHit(B, s, o, u, t, m, ev);
    if (t.hp <= 0 && total > 0 && tab === 'innardsout' && u.hp > 0) { abSay(ev, o, t); u.hp = Math.max(0, u.hp - Math.min(hp0, Math.floor(mx(u)))); ev.push({ t: 'hit', side: s, hp: u.hp, e: 1, quiet: 1 }, { t: 'msg', s: `${N} was hurt!` }); }
    if (t.status === 'frz' && (m[1] === 9 || m[0] === 'Scald') && t.hp > 0) { t.status = ''; ev.push({ t: 'status', side: o, st: '' }); say(`${nmOf(o, t)} thawed out!`); }
    /* Smack Down slår målet i bakken: Ground-angrep treffer det, og det mister svevingen. Den som var i lufta, kommer ned. */
    if (m[0] === 'Smack Down' && t.hp > 0 && (total > 0 || sub)) { const up = t.ty.includes(2) || t.v.mag || t.v.tele || t.v.away; t.v.smack = 1; t.v.mag = 0; t.v.tele = 0; if (t.v.away) { t.v.away = 0; t.v.lock = null; ev.push({ t: 'vanish', side: o, on: 0 }); } if (up) say(`${nmOf(o, t)} fell straight down!`); }
    if (m[9] > 0 && total > 0 && u.hp < u.max) { u.hp = Math.min(u.max, u.hp + Math.max(1, Math.floor(total * m[9] / 100))); ev.push({ t: 'heal', side: s, hp: u.hp }); say(`${nmOf(o, t)} had its energy drained!`); }
    if (m[9] < 0 && total > 0) { u.hp = Math.max(0, u.hp - Math.max(1, m === STRUGGLE ? Math.floor(mx(u) / 4) : Math.floor(total * -m[9] / 100))); ev.push({ t: 'hit', side: s, hp: u.hp, e: 1, quiet: 1 }); say(`${N} is hit with recoil!`); }
    /* Det de holder: Shell Bell og Life Orb hos den som slo, Rocky Helmet hos den som ble truffet, og angrepene som tar eller ødelegger det motstanderen holder. */
    if (total > 0 && m !== STRUGGLE) {
      const uh = hi(B, u), th = hi(B, t);
      if (uh && uh.bell && u.hp > 0 && u.hp < u.max && !V.hblock) { u.hp = Math.min(u.max, u.hp + Math.max(1, Math.floor(total / 8))); ev.push({ t: 'heal', side: s, hp: u.hp, q: 1 }); say(`${N} restored a little HP using its Shell Bell!`); }
      if (uh && uh.lo && u.hp > 0) { u.hp = Math.max(0, u.hp - Math.max(1, Math.floor(u.max / 10))); ev.push({ t: 'hit', side: s, hp: u.hp, e: 1, quiet: 1 }); say(`${N} lost some of its HP!`); }
      if (th && th.helm && !sub && m[4] === 1 && !NOCON.has(m[0]) && u.hp > 0) { u.hp = Math.max(0, u.hp - Math.max(1, Math.floor(mx(u) / 6))); ev.push({ t: 'held', side: o, n: th.n }, { t: 'hit', side: s, hp: u.hp, e: 1, quiet: 1 }); say(`${N} was hurt by the Rocky Helmet!`); }
      if (t.item && !sub && HELD[t.item]) {
        const tn = HELD[t.item].n, once = HELD[t.item].g === 'once' && !HELD[t.item].sash;
        if (m[0] === 'Knock Off' && t.hp > 0 && !(t.id === ARCEUS && HELD[t.item].ty != null)) { t.lost = t.item; t.item = ''; say(`${N} knocked off ${lc(nmOf(o, t))}'s ${tn}!`); }
        else if ((m[0] === 'Bug Bite' || m[0] === 'Pluck') && once && u.hp > 0) { const h = heldUse(B, o, t, ev); say(`${N} stole and ate ${lc(nmOf(o, t))}'s ${tn}!`); if ((h.heal || h.hp) && u.hp < u.max) { u.hp = Math.min(u.max, u.hp + Math.max(1, h.hp || Math.floor(u.max * h.heal))); ev.push({ t: 'heal', side: s, hp: u.hp, q: 1 }); } }
        else if (m[0] === 'Incinerate' && once) { heldUse(B, o, t, ev); say(`${nmOf(o, t)}'s ${tn} was burnt up!`); }
      }
      if (t.hp > 0) berryCheck(B, o, ev);
      if (u.hp > 0) berryCheck(B, s, ev);
    }
    /* mek1: hvileturen etter et treff, også når målet besvimer (fra generasjon 2 og i Black/White; generasjon 1 hadde den bare når målet sto). Bom, Protect,
       immunitet og «But it failed!» har gått ut over (stop), så de gir ingen hviletur; et treff på en Substitute gir hviletur. */
    if (rechOf(u, m[0]) && u.hp > 0) V.rech = 1;   /* mek1b: ikke raidbossene */
    if ((BOOM.has(m[0]) && !B.boomHold) || m[0] === 'Final Gambit') { u.hp = 0; ev.push({ t: 'hit', side: s, hp: 0, e: 1, quiet: 1 }); }
    if (u.hp > 0 && m[6] === 7 && m[12].length && Math.random() * 100 < (m[11] || 100) * (m[12].some(x => x[1] > 0) ? sec : 1) && !(B.raid && u.big && m[12].some(x => x[1] > 0) && (typeof RAIDMK === 'undefined' || RAIDMK.boost))) changeStats(B, s, m[12], ev);   /* sak2: raidbossen øker aldri egne verdier (18.11) */
    if (t.hp > 0 && !sub) {
      if (m[7] > 0 && m[7] <= 6 && Math.random() * 100 < (m[8] || 100) * sec) applyAil(B, o, m[7], ev, false, m[0] === 'Poison Fang');
      if (m[0] === 'Tri Attack' && Math.random() < 0.2) applyAil(B, o, [1, 4, 3][rnd(3)], ev, false);
      if (m[0] === 'Secret Power' && Math.random() < 0.3) applyAil(B, o, 1, ev, false);
      if (m[7] === 8 && !t.v.trap) { t.v.trap = 4 + rnd(2); t.v.trapn = m[0]; t.v.trapBy = u; say(`${nmOf(o, t)} was trapped by ${m[0]}!`); }
      if (m[6] === 6 && m[12].length && Math.random() * 100 < (m[11] || 100) * sec) changeStats(B, o, m[12], ev, true);
      if (m[15] && ord === 0 && Math.random() * 100 < m[15] * sec && tab !== 'innerfocus') t.v.fl = 1;
      if ((m[0] === 'Wake-Up Slap' && t.status === 'slp') || (m[0] === 'Smelling Salts' && t.status === 'par')) { t.status = ''; ev.push({ t: 'status', side: o, st: '' }); }
      if (m[0] === 'Clear Smog') { t.sg = Z8(); say(`${nmOf(o, t)}'s stat changes were removed!`); }
      if (m[0] === 'Dragon Tail' || m[0] === 'Circle Throw') forceOut(B, o, ev, true);
    }
    if (m[0] === 'Rapid Spin' && u.hp > 0) { const sd = B.sd[s]; if (sd.spikes || sd.tsp || sd.rock || V.seed || V.trap) say(`${N} blew away the hazards!`); sd.spikes = sd.tsp = sd.rock = 0; V.seed = 0; V.trap = 0; }
    if (m[0] === 'Brick Break') { const sd = B.sd[o]; if (sd.ref || sd.ls) { sd.ref = sd.ls = 0; say('It shattered the barrier!'); } }
    if (m[0] === 'Pay Day' && s === 'me') { B.pay += u.lv * 2; say('Coins were scattered everywhere!'); }
    if (ROLL.has(m[0])) { if (V.roll < 4 && u.hp > 0 && u.status !== 'slp') V.lock = { k, mi, kind: 'roll' }; else { V.lock = null; V.roll = 0; } }   /* mek4 M1 */
    if (RAGE.has(m[0]) && u.hp > 0) {
      if (!cont) { if (u.status !== 'slp') V.lock = { k, mi, kind: 'rage', n: 1 + rnd(2) }; }   /* mek4 M1: ikke når den sover (Sleep Talk) */
      else if (--V.lock.n <= 0) { V.lock = null; if (!V.conf) { V.conf = stOn(u) ? RAIDST + 1 : 2 + rnd(4); say(`${N} became confused due to fatigue!`); } }
    }
    if (m[0] === 'Uproar' && u.hp > 0) { if (!cont) { if (u.status !== 'slp') { V.lock = { k, mi, kind: 'uproar', n: 2 }; say(`${N} caused an uproar!`); } } else if (--V.lock.n <= 0) { V.lock = null; say(`${N} calmed down.`); } }
    if (t.hp <= 0 && t.v.grudge && slot && u.hp > 0 && !u.big) { slot.pp = 0; say(`${N}'s ${m[0]} lost all its PP due to the grudge!`); }
    if (m[0] === 'Relic Song' && u.id === 648 && u.hp > 0 && total > 0) formTo(B, s, u, u.mega ? 0 : PIROU, ev);
    if (PIVOT.has(m[0]) && (total > 0 || sub) && u.hp > 0 && (s === 'me' ? B.me : B.foe).some(b => b !== u && b.hp > 0)) B.pivot = s;
    if (t.hp <= 0 && t.v.dbond && u.hp > 0 && !u.big) { u.hp = 0; ev.push({ t: 'hit', side: s, hp: 0, e: 1, quiet: 1 }); say(`${nmOf(o, t)} took its attacker down with it!`); }
    return;
  }
  /* Statusangrep */
  ev.push({ t: 'anim', side: s, mi, self: atFoe ? 0 : 1 });
  let c = { B, s, o, u, t, V, N, ev, say, m, wasProt, af: atFoe };
  if (atFoe && ua === 'prankster' && t.hp > 0 && t.ty.includes(16)) { say(`It doesn't affect ${lc(nmOf(o, t))}…`); return; }
  if (t.hp > 0 && tab === 'magicbounce' && (atFoe ? !UM_SELF.has(m[0]) : HAZ.has(m[0]))) { abSay(ev, o, t, `${nmOf(o, t)} bounced the ${m[0]} back!`); c = { B, s: o, o: s, u: t, t: u, V: t.v, N: nmOf(o, t), ev, say, m, wasProt: 0 }; return statusMove(c); }
  if (atFoe && t.v.mcoat && !UM_SELF.has(m[0])) { say(`${N}'s ${m[0]} was bounced back by Magic Coat!`); c = { B, s: o, o: s, u: t, t: u, V: t.v, N: nmOf(o, t), ev, say, m, wasProt: 0 }; }
  else if (!atFoe && t.hp > 0 && t.v.snatch && (m[6] === 2 || m[6] === 3)) { t.v.snatch = 0; say(`${nmOf(o, t)} snatched ${lc(N)}'s move!`); c = { B, s: o, o: s, u: t, t: u, V: t.v, N: nmOf(o, t), ev, say, m, wasProt: 0 }; }
  return statusMove(c);
}
function statusMove(c) {
  const { B, s, o, u, t, N, ev, say, m } = c;
  if (c.af && t !== u && t.hp > 0 && t.v.sub && !B.subBy) return say('But it failed!');
  if ((m[0] === 'Captivate' && !canLove(u, t)) || (POWDER.has(m[0]) && t.ty.includes(11))) return say(`It doesn't affect ${lc(nmOf(o, t))}…`);   /* mek6 L19, L26 */   /* mek5 M4: Substitute stopper statusangrepet (før Memento tar brukeren) */
  if (m[0] === 'Thunder Wave' && typeEff(m[1], t) === 0) return say(`It doesn't affect ${lc(nmOf(o, t))}…`);
  if (UM[m[0]]) UM[m[0]](c);
  else if (m[6] === 1) { if (AILX[m[7]]) AILX[m[7]](c); else applyAil(B, o, m[7], ev, true, m[0] === 'Toxic'); }
  else if (m[6] === 3) {
    /* Heal Pulse helbreder målet, og i enkeltkamp er det motstanderen. Alle andre helbreder brukeren. */
    const pulse = m[0] === 'Heal Pulse', w = pulse ? t : u, ws = pulse ? o : s;
    if (w.hp <= 0 || w.hp >= w.max || (pulse && (w.v.hblock || w.v.sub))) return say('But it failed!');
    const sunny = ['Synthesis', 'Moonlight', 'Morning Sun'].includes(m[0]), pct = sunny && B.wx.k ? (B.wx.k === 'sun' ? 66 : 25) : m[10] || 50;
    w.hp = Math.min(w.max, w.hp + Math.max(1, Math.floor(w.max * pct / 100))); ev.push({ t: 'heal', side: ws, hp: w.hp }); say(`${nmOf(ws, w)} regained health!`);
    if (m[0] === 'Roost') u.v.roost = 1;
  }
  else if (m[6] === 5) { changeStats(B, o, m[12], ev, true); applyAil(B, o, 6, ev, false); }
  else if (m[12].length) {
    /* Growth gir dobbelt i sterkt sollys. Minimize gjør brukeren sårbar for tramp. */
    changeStats(B, m[17] === 1 ? s : o, m[0] === 'Growth' && B.wx.k === 'sun' ? m[12].map(x => [x[0], x[1] * 2]) : m[12], ev, m[17] !== 1);
    if (m[0] === 'Minimize') u.v.mini = 1;
  }
  else say('But nothing happened!');
}
/* Unike angrep som virker på brukeren eller banen, selv om dataene ikke sier «seg selv». */
const HAZ = new Set(['Spikes', 'Toxic Spikes', 'Stealth Rock']);
const UM_SELF = new Set(['Curse', 'Trick Room', 'Water Sport', 'Mud Sport', 'Haze', 'Wish', 'Heal Bell', 'Aromatherapy', 'Roar', 'Whirlwind', 'Spikes', 'Toxic Spikes', 'Stealth Rock']);

/* Etter hvert angrep: hvem har besvimt, og er kampen over? Beseirede motstandere telles til XP-oppgjøret etter kampen. */
function settle(B, ev) {
  for (const s of ['foe', 'me']) {
    const b = act(B, s);
    if (b.hp <= 0 && !b.out && s === 'foe' && typeof raidKo === 'function' && raidKo(B, b, ev)) continue;   /* v2-kamp: Ho-Oh reiser seg (league.js) */
    if (b.hp <= 0 && !b.out) { b.out = 1; b.status = ''; ev.push({ t: 'faint', side: s }, { t: 'msg', s: `${nmOf(s, b)} fainted!` }); B.sd[s].fell = B.turn; if (s === 'foe') B.kos.push({ id: b.id, lv: lvE(b) }); }
  }
  wxCheck(B, ev);
  if (B.over) return;
  if (!B.me.some(x => x.hp > 0)) B.over = 'loss';
  else if (!B.foe.some(x => x.hp > 0)) B.over = 'win';
}
/* Slutten av runden: vær, frø, gift, feller og alt som teller ned. */
function endTurn(B, ev) {
  const say = x => ev.push({ t: 'msg', s: x });
  const hurt = (s, b, d, x) => { b.hp = Math.max(0, b.hp - Math.max(1, Math.floor(d))); ev.push({ t: 'hit', side: s, hp: b.hp, e: 1, quiet: 1 }, { t: 'msg', s: x }); settle(B, ev); };
  const heal = (s, b, d, x) => { if (b.hp >= b.max || b.hp <= 0) return; b.hp = Math.min(b.max, b.hp + Math.max(1, Math.floor(d))); ev.push({ t: 'heal', side: s, hp: b.hp }, { t: 'msg', s: x }); };
  const sides = spdB(B, act(B, 'me')) >= spdB(B, act(B, 'foe')) ? ['me', 'foe'] : ['foe', 'me'];
  if (B.wx.k) {
    const k = B.wx.k;
    if (!B.wx.pr && --B.wx.n <= 0) { B.wx = { k: '', n: 0 }; ev.push({ t: 'wx', k: '' }); say(WXTXT[k][1]); }
    else if (k === 'sand' || k === 'hail') for (const s of sides) {
      const b = act(B, s); if (b.hp <= 0 || B.over || b.v.away) continue;
      if (k === 'sand' ? !(b.ty.includes(5) || b.ty.includes(4) || b.ty.includes(8) || ab(b) === 'sandforce') : !b.ty.includes(14)) hurt(s, b, mx(b) / 16, `${nmOf(s, b)} is ${k === 'sand' ? 'buffeted by the sandstorm' : 'pelted by hail'}!`);
    }
  }
  for (const s of sides) {
    if (B.over) break;
    const b = act(B, s), o = opp(s), f = act(B, o), N = nmOf(s, b), V = b.v, sd = B.sd[s];
    if (b.hp <= 0) continue;
    if (sd.fut && --sd.fut.n <= 0) {
      const F = sd.fut, fm = MOVES[F.mi]; sd.fut = null; say(`${N} took the ${fm[0]} attack!`);
      if (typeEff(fm[1], b) === 0) say(`It doesn't affect ${lc(N)}…`);
      else { ev.push({ t: 'anim', side: o, mi: F.mi, self: 0 }); const e = typeEff(fm[1], b), d = Math.min(b.hp, dmgOf(B, F.u, b, fm, Math.floor(fm[2] * (F.x || 1)), false, true)); b.hp -= d; ev.push({ t: 'hit', side: s, hp: b.hp, e }); if (e > 1) say("It's super effective!"); else if (e < 1) say("It's not very effective…"); settle(B, ev); if (b.hp <= 0) continue; }
    }
    if (V.trap && V.trapBy && (V.trapBy.hp <= 0 || f !== V.trapBy)) { V.trap = 0; say(`${N} was freed from ${V.trapn}!`); }
    if (sd.wish && --sd.wish.n <= 0) { heal(s, b, sd.wish.hp, `${N}'s wish came true!`); sd.wish = null; }
    if (V.ingrain && !V.hblock) heal(s, b, b.max / 16, `${N} absorbed nutrients with its roots!`);
    if (V.aqua && !V.hblock) heal(s, b, b.max / 16, `A veil of water restored ${lc(N)}'s HP!`);
    if ((hi(B, b) || {}).left && !V.hblock && b.hp < b.max) { b.hp = Math.min(b.max, b.hp + Math.max(1, Math.floor(b.max / 16))); ev.push({ t: 'heal', side: s, hp: b.hp, q: 1 }, { t: 'msg', s: `${N} restored a little HP using its Leftovers!` }); }
    if (V.seed && f.hp > 0) {
      const d = Math.min(b.hp, Math.max(1, Math.floor(mx(b) / 8)));
      hurt(s, b, d, `${N}'s health is sapped by Leech Seed!`);
      if (f.hp < f.max && !f.v.hblock) { f.hp = Math.min(f.max, f.hp + d); ev.push({ t: 'heal', side: o, hp: f.hp }); }
      if (b.hp <= 0) continue;
    }
    if (b.status === 'psn') { hurt(s, b, b.tox ? mx(b) * Math.min(15, b.tox++) / 16 : mx(b) / 8, `${N} is hurt by poison!`); if (b.hp <= 0) continue; }
    if (b.status === 'brn') { hurt(s, b, mx(b) / 8, `${N} is hurt by its burn!`); if (b.hp <= 0) continue; }
    if (V.night && b.status === 'slp') { hurt(s, b, mx(b) / 4, `${N} is locked in a nightmare!`); if (b.hp <= 0) continue; }
    if (V.curse) { hurt(s, b, mx(b) / 4, `${N} is afflicted by the curse!`); if (b.hp <= 0) continue; }
    if (V.trap) { if (--V.trap <= 0) say(`${N} was freed from ${V.trapn}!`); else { hurt(s, b, mx(b) / 16, `${N} is hurt by ${V.trapn}!`); if (b.hp <= 0) continue; } }
    if (V.yawn && --V.yawn <= 0 && ailOk(b, 'slp') && !sd.safe && !(B.terr && grounded(b))) { b.status = 'slp'; b.slp = 1 + rnd(3); ev.push({ t: 'status', side: s, st: 'slp', fx: 'slp' }); say(`${N} fell asleep!`); stSet(B, b, 'slp', ev); lumCheck(B, s, ev); }
    if (V.perish) { V.perish--; say(`${N}'s perish count fell to ${V.perish}!`); if (!V.perish) { b.hp = 0; ev.push({ t: 'hit', side: s, hp: 0, e: 1, quiet: 1 }); settle(B, ev); continue; } }
    if (V.taunt && --V.taunt <= 0) say(`${N}'s taunt wore off!`);
    if (V.enc && --V.enc.n <= 0) { V.enc = null; say(`${N}'s encore ended!`); }
    if (V.dis && --V.dis.n <= 0) { V.dis = null; say(`${N} is no longer disabled!`); }
    if (V.mag) V.mag--; if (V.tele) V.tele--; if (V.charge) V.charge--;
    if (V.hblock && --V.hblock <= 0) say(`${N}'s Heal Block wore off!`);
    if (V.embargo && --V.embargo <= 0) say(`${N} can use items again!`);
    const ba = ab(b);
    if (ba === 'speedboost' && b.sg[5] < 6) { abSay(ev, s, b); changeStats(B, s, [[6, 1]], ev); }
    else if (ba === 'shedskin' && b.status && Math.random() < 0.33) { b.status = ''; b.tox = 0; ev.push({ t: 'status', side: s, st: '' }); abSay(ev, s, b, `${N}'s Shed Skin cured its status!`); }
    else if (ba === 'solarpower' && B.wx.k === 'sun') { abSay(ev, s, b); hurt(s, b, mx(b) / 8, `${N} is hurt by the sunlight!`); if (b.hp <= 0) continue; }
    else if (ba === 'baddreams' && f.hp > 0 && f.status === 'slp') { abSay(ev, s, b); hurt(o, f, mx(f) / 8, `${nmOf(o, f)} is tormented!`); }
    if (V.slow && --V.slow <= 0) say(`${N} finally got its act together!`);
    if (stOn(b)) stOff(B, s, b, ev);   /* RAIDST: bossen rister av seg det som har vart sine runder */
    berryCheck(B, s, ev);
  }
  for (const s of ['me', 'foe']) { const sd = B.sd[s]; for (const [k, x] of [['ref', 'Reflect'], ['ls', 'Light Screen'], ['safe', 'Safeguard'], ['mist', 'Mist'], ['tail', 'Tailwind'], ['lucky', 'Lucky Chant']]) if (sd[k] && --sd[k] <= 0 && !B.over) say(`${s === 'me' ? 'Your' : "The foe's"} ${x} wore off!`); }
  if (B.troom && --B.troom <= 0 && !B.over) say('The twisted dimensions returned to normal!');
  if (B.terr && --B.terr <= 0 && !B.over) say('The electricity disappeared from the battlefield.');
  if (B.mud) B.mud--; if (B.wsp) B.wsp--;
  if (B.grav && --B.grav <= 0 && !B.over) say('Gravity returned to normal!');
  /* GRAV følger B.grav også når Gravity går ut her (gx8): ellers regnes en som sendes inn i afterTurn samme runde, som på bakken (piggene i sendOut). */
  GRAV = B.grav || 0;
  if (B.mroom && --B.mroom <= 0 && !B.over) say('Magic Room wore off, and held item effects returned to normal!');
  if (B.wroom && --B.wroom <= 0 && !B.over) say('Wonder Room wore off, and Defense and Sp. Def stats returned to normal!');
  for (const b of [...B.me, ...B.foe]) { b.v.prot = 0; b.v.endure = 0; b.v.fl = 0; b.v.hit = null; b.v.mcoat = 0; b.v.snatch = 0; b.v.roost = 0; }
  /* I en raid kjemper stedet med (league.js). */
  if (B.raid && !B.over && typeof raidField === 'function') raidField(B, ev);
}

/* ---------- Motstanderens valg ---------- */
/* Treffsikkerheten slik været gjør den (som i useMove). */
const accOf = (B, m, u, t) => !m[3] || (m[6] !== 9 && ((u && ab(u) === 'noguard') || (t && ab(t) === 'noguard'))) ? 1 : m[0] === 'Thunder' || m[0] === 'Hurricane' ? (B.wx.k === 'rain' ? 1 : B.wx.k === 'sun' ? 0.5 : m[3] / 100) : m[0] === 'Blizzard' && B.wx.k === 'hail' ? 1 : m[3] / 100;
/* Forventet skade (i HP) for ett angrep og det beste angrepet u har mot t. */
function estDmg(B, u, t, m) {
  if (m[4] === 0) return 0;
  if (B && B.tr && B.tr.ai != null && kiFail(u, t, m)) return 0;   /* lg2, K0: angrep som kommer til å feile */
  m = mvEff(B, u, m);
  if (FIXED[m[0]]) return effX(B, u, t, m[1]) === 0 && m[0] !== 'Bide' ? 0 : FIXED[m[0]](u, t, B) || 0;
  if (effX(B, u, t, m[1]) === 0 || abImm(u, t, m)) return 0;
  if (B.wx.pr && ((B.wx.k === 'rain' && m[1] === 9) || (B.wx.k === 'sun' && m[1] === 10))) return 0;
  if (m[6] === 9) return lvE(u) >= lvE(t) && !t.big ? t.hp * 0.3 : 0;
  let d = dmgOf(B, u, t, m, powOf(B, u, t, m, 1), false, false) * hitsFor(B, u, m, true) * accOf(B, m, u, t) * (ab(u) === 'parentalbond' && !m[13] && m[6] !== 9 ? 1.25 : 1);
  if ((CHARGE[m[0]] && !(m[0] === 'Solar Beam' && (B.wx.k === 'sun' || ab(u) === 'megasol'))) || rechOf(u, m[0])) d *= 0.6;
  if (m[0] === 'Focus Punch') d *= 0.4;
  if ((m[0] === 'Dream Eater' && t.status !== 'slp') || (m[0] === 'Snore' && u.status !== 'slp') || (m[0] === 'Fake Out' && u.v.mva)) d = 0;
  return d;
}
const bestDmg = (B, u, t) => u.mv.reduce((best, x) => x.pp > 0 ? Math.max(best, estDmg(B, u, t, MOVES[x.i])) : best, 0);
/* TAKTISKE ANGREP (steg 1b.4): med taktikk leser treneren stillingen før et statusangrep velges. Gir poeng, eller undefined når den vanlige
   vurderingen i aiStatus gjelder. im = angrepet spilleren ventes å bruke (det sterkeste mot den som står inne), id = skaden det gjør.
     skjermer     den som stopper det ventede angrepet (Reflect mot fysisk, Light Screen mot spesial)
     vær          også når det gjør egne angrep treffsikre (Thunder og Hurricane i regn, Blizzard i hagl) eller lader Solar Beam
     Taunt        mot en som kan bygge seg opp · Disable på angrepet som gjør mest · Psych Up, Heart Swap og Haze mot en som har bygget seg opp
     Psycho Shift når den selv har fått en tilstand · Gravity mot en som svever, når den har Ground-angrep · Imprison når de deler angrep
     senke en verdi (Charm, Metal Sound, Scary Face) når verdien betyr noe nå */
function aiTact(B, u, t, m, iq) {
  const n = m[0], V = u.v, tv = t.v, sdU = B.sd.foe;
  let im = null, id = 0;
  for (const x of t.mv) { if (x.pp <= 0) continue; const d = estDmg(B, t, u, MOVES[x.i]); if (d > id) { id = d; im = MOVES[x.i]; } }
  const has = f => u.mv.some(x => x.pp > 0 && f(MOVES[x.i])), wx = k => B.wx.k === k || airOn(B) || !!B.wx.pr, felt = id >= mx(u) * 0.08, pro = 50 + 14 * iq;
  switch (n) {
    case 'Reflect': case 'Light Screen': return sdU[n === 'Reflect' ? 'ref' : 'ls'] ? 0 : im && felt && (im[4] === 1) === (n === 'Reflect') ? pro - 4 : 6;
    case 'Rain Dance': return wx('rain') ? 0 : u.ty.includes(10) || has(x => x[0] === 'Thunder' || x[0] === 'Hurricane') ? pro : 6;
    case 'Sunny Day': return wx('sun') ? 0 : u.ty.includes(9) || has(x => x[0] === 'Solar Beam') ? pro : 6;
    case 'Hail': return wx('hail') ? 0 : has(x => x[0] === 'Blizzard') ? pro : u.ty.includes(14) ? 30 : 4;
    case 'Sandstorm': return wx('sand') ? 0 : ab(u) === 'sandforce' ? pro : u.ty.includes(5) || u.ty.includes(4) || u.ty.includes(8) ? 30 : 4;
    case 'Tailwind': return sdU.tail ? 0 : aiSlow(B, u, t) ? pro - 6 : 8;
    case 'Stealth Rock': return B.sd.me.rock || B.me.filter(x => x.hp > 0).length < 3 ? 0 : pro - 6;
    case 'Taunt': { if (tv.taunt) return 0; const up = t.mv.some(x => { const y = MOVES[x.i]; return y[4] === 0 && y[17] === 1 && y[12].some(s => s[1] > 0); }); return up && boosts(t) < 4 ? 30 + 18 * iq : t.mv.some(x => MOVES[x.i][4] === 0) ? 24 : 4; }
    case 'Disable': return tv.dis || tv.last == null || tv.last < 0 || !t.mv[tv.last] ? 0 : im && felt && MOVES[t.mv[tv.last].i] === im && t.mv.length > 1 ? 26 + 22 * iq : 10;
    case 'Psych Up': return boosts(t) >= 2 && boosts(t) > boosts(u) ? 38 + 16 * iq : 0;
    case 'Heart Swap': return t.sg.reduce((a, c) => a + c, 0) - u.sg.reduce((a, c) => a + c, 0) >= 2 ? 40 + 20 * iq : 0;
    case 'Psycho Shift': return u.status && u.status !== 'slp' && !t.status && !tv.sub && ailOk(t, u.status) && !B.sd.me.safe ? 62 : 0;
    case 'Haze': return boosts(t) >= 2 && boosts(t) > boosts(u) ? 48 : 0;
    case 'Gravity': return B.grav ? 0 : ((t.ty.includes(2) || ab(t) === 'levitate' || tv.mag) && has(x => x[4] > 0 && x[1] === 4) ? pro - 14 : 0) + (has(x => x[4] > 0 && x[3] > 0 && x[3] <= 85) ? 10 : 0) || 3;
    case 'Imprison': return !V.imprison && t.mv.some(x => MOVES[x.i][4] > 0 && u.mv.some(y => y.i === x.i)) ? 34 : 0;
  }
  /* Søvn er verdt mest for den som har noe å bruke den til: Bad Dreams, Nightmare eller Dream Eater. */
  if (m[6] === 1 && m[7] === 2 && (ab(u) === 'baddreams' || has(x => x[0] === 'Nightmare' || x[0] === 'Dream Eater'))) return tv.sub || B.sd.me.safe || !ailOk(t, 'slp') ? 0 : 30 + pro * (m[3] ? m[3] / 100 : 1);
  if (m[4] === 0 && m[6] === 2 && m[17] !== 1 && m[12].length && m[12][0][1] < 0) {
    const s = m[12][0][0], a = ab(t);
    if (t.sg[s - 1] <= -2 || tv.sub || B.sd.me.mist || ((a === 'clearbody' || a === 'whitesmoke' || (a === 'hypercutter' && s === 2)) && !mold(u))) return 0;
    let bm = null, bd = 0;
    for (const x of u.mv) { if (x.pp <= 0 || MOVES[x.i][4] === 0) continue; const d = estDmg(B, u, t, MOVES[x.i]); if (d > bd) { bd = d; bm = MOVES[x.i]; } }
    /* Målet må tåle minst to treff til for at en senket forsvarsverdi skal rekke å lønne seg. */
    const lasts = bd < t.hp * 0.45, rel = s === 2 ? !!im && felt && im[4] === 1 : s === 4 ? !!im && felt && im[4] === 2 : s === 6 ? aiSlow(B, u, t) : s === 3 ? lasts && !!bm && bm[4] === 1 : s === 5 ? lasts && !!bm && bm[4] === 2 : false;
    return rel ? 24 + 18 * iq : 5;
  }
}
/* Poeng for et statusangrep: hvor nyttig er det akkurat nå? */
function aiStatus(B, u, t, m, iq) {
  if (t.v.sub && atFoeOf(m) && !SUBOK.has(m[0]) && ab(u) !== 'infiltrator') return 0;   /* mek5 M4 */
  if ((m[0] === 'Captivate' && !canLove(u, t)) || (POWDER.has(m[0]) && t.ty.includes(11))) return 0;   /* mek6 L19, L26 */
  const V = u.v, tv = t.v, sdU = B.sd.foe, sdT = B.sd.me, n = m[0], low = u.hp < u.max * 0.45, safe = bestDmg(B, t, u) < u.hp * 0.5;
  const bench = B.me.filter(x => x.hp > 0).length - 1;
  if (iq > 0) { const x = aiTact(B, u, t, m, iq); if (x != null) return x; }
  switch (n) {
    case 'Protect': case 'Detect': return V.lastProt ? 0 : tv.lock && tv.lock.kind === 'charge' ? 55 : t.status === 'psn' || t.status === 'brn' || tv.seed || tv.curse ? 26 : 7;
    case 'Endure': return 0;
    case 'Rest': return u.hp < u.max * 0.4 ? 60 : 0;
    case 'Rain Dance': return B.wx.k === 'rain' ? 0 : u.ty.includes(10) ? 36 : 6;
    case 'Sunny Day': return B.wx.k === 'sun' ? 0 : u.ty.includes(9) ? 36 : 6;
    case 'Sandstorm': return B.wx.k === 'sand' ? 0 : u.ty.includes(5) || u.ty.includes(4) || u.ty.includes(8) ? 30 : 4;
    case 'Hail': return B.wx.k === 'hail' ? 0 : u.ty.includes(14) ? 30 : 4;
    case 'Reflect': return sdU.ref ? 0 : 30; case 'Light Screen': return sdU.ls ? 0 : 30;
    case 'Safeguard': return sdU.safe ? 0 : 12; case 'Mist': return sdU.mist ? 0 : 6; case 'Lucky Chant': return sdU.lucky ? 0 : 6;
    case 'Tailwind': return sdU.tail ? 0 : spdB(B, u) < spdB(B, t) ? 30 : 8;
    case 'Stealth Rock': return sdT.rock || bench < 2 ? 0 : 36; case 'Spikes': return sdT.spikes >= 2 || bench < 2 ? 0 : 26; case 'Toxic Spikes': return sdT.tsp >= 2 || bench < 2 ? 0 : 22;
    case 'Roar': case 'Whirlwind': return B.hold > 0 ? 0 : bench && boosts(t) >= 2 ? 50 : 3;   /* sak2: ikke mens virvelen holder deg */
    case 'Haze': return boosts(t) >= 2 ? 48 : 0;
    case 'Focus Energy': return V.focus ? 0 : safe ? 14 : 4;
    case 'Curse': return u.ty.includes(7) ? (tv.curse || low ? 0 : 30) : u.sg[1] >= 2 ? 0 : safe ? 34 : 6;
    case 'Taunt': return tv.taunt ? 0 : t.mv.some(x => MOVES[x.i][4] === 0) ? 24 : 4;
    case 'Encore': return !tv.enc && tv.last != null && tv.last >= 0 && MOVES[t.mv[tv.last].i][4] === 0 ? 42 : 2;
    case 'Disable': return !tv.dis && tv.last != null && tv.last >= 0 ? 22 : 0;
    case 'Aqua Ring': return V.aqua ? 0 : 14; case 'Ingrain': return V.ingrain ? 0 : 14;
    case 'Mean Look': case 'Block': case 'Spider Web': return tv.nosw ? 0 : 6;
    case 'Psych Up': return boosts(t) >= 2 ? 36 : 0;
    case 'Lock-On': case 'Mind Reader': return 4;
    case 'Destiny Bond': return u.hp < u.max * 0.3 ? 46 : 0;
    case 'Refresh': return u.status && u.status !== 'slp' ? 34 : 0;
    case 'Heal Bell': case 'Aromatherapy': return B.foe.some(x => x.hp > 0 && x.status) ? 32 : 0;
    case 'Magnet Rise': return V.mag ? 0 : t.mv.some(x => MOVES[x.i][1] === 4 && MOVES[x.i][4] > 0) ? 32 : 4;
    case 'Belly Drum': return u.hp > u.max * 0.8 && u.sg[1] < 2 && safe ? 40 : 0;
    case 'Wish': return sdU.wish || u.hp > u.max * 0.6 ? 0 : 30;
    case 'Pain Split': return t.hp - u.hp > u.max * 0.3 ? 46 : 0;
    case 'Substitute': return V.sub || u.hp < u.max * 0.35 ? 0 : 22;
    case 'Trick Room': return !B.troom && spdB(B, u) < spdB(B, t) ? 32 : 0;
    case 'Sleep Talk': return u.status === 'slp' ? 70 : 0;
    case 'Metronome': return 24; case 'Copycat': case 'Mirror Move': return B.lastM.me != null && B.lastM.me >= 0 && MOVES[B.lastM.me][4] > 0 ? 18 : 0;
    case 'Memento': return u.hp < u.max * 0.15 ? 22 : 0;
    case 'Acupressure': return safe ? 20 : 5;
  }
  if (UM[n]) return 5;
  if (m[6] === 1) {
    if (tv.sub || sdT.safe) return 0;
    const a = m[7];
    if (a <= 5) { if (!ailOk(t, AIL[a]) || (n === 'Thunder Wave' && typeEff(m[1], t) === 0)) return 0; return (a === 2 ? 56 : a === 1 ? (spdB(B, t) > spdB(B, u) ? 46 : 34) : a === 4 ? (t.st[1] > t.st[3] ? 42 : 28) : n === 'Toxic' ? 40 : 28) * (m[3] ? m[3] / 100 : 1); }
    if (a === 6) return tv.conf ? 0 : 24;
    if (a === 18) return tv.seed || t.ty.includes(11) ? 0 : 40;
    if (a === 14) return t.status || tv.yawn ? 0 : 34;
    if (a === 7) return tv.love || !canLove(u, t) ? 0 : 20;
    if (a === 9) return t.status === 'slp' && !tv.night ? 40 : 0;
    if (a === 20) return 4;
    return 0;
  }
  if (m[6] === 3) return low ? 66 : u.hp < u.max * 0.7 ? 14 : 0;
  if (m[6] === 5) return tv.conf ? 0 : 24;
  if (m[12].length) {
    const own = m[17] === 1, cur = (own ? u : t).sg[m[12][0][0] - 1];
    if (own) {
      if (cur >= 2) return 0;
      /* Oppbygging når det er trygt (taktikk): motstanderen gjør lite skade eller kan ikke røre seg. Bare det som gjør den farligere. */
      if (iq > 0 && u.hp > u.max * 0.5 && m[12].some(s => s[1] > 0 && (s[0] === 2 || s[0] === 4 || s[0] === 6))) {
        const idle = t.status === 'slp' || t.status === 'frz' || !!tv.rech, vs = bestDmg(B, t, u) / u.hp;
        if (idle || vs < 0.34) return 40 + iq * (idle || vs < 0.2 ? 45 : 30);
      }
      return safe && u.hp > u.max * 0.55 ? 40 : 7;
    }
    return cur <= -2 || tv.sub || sdT.mist || B.turn > 8 ? 0 : 16;
  }
  return 0;
}
/* ---------- Taktikk (steg 1b.2) ----------
   iq (0–1) er hvor mye taktikk treneren har. Den leses av skill: ingenting til og med 0,7 (alle på Easy og de vanlige trenerne), halvparten hos en
   mester på Normal og alt hos en mester på Hard. Battle Frontier og de ville i raid setter den selv (tr.iq). Det iq gir, er klokere valg, aldri
   mer styrke:
     bytte      raskere, også når kampen én mot én er tapt, og inn kommer den som tåler angrepet spilleren ventes å bruke (aiSwitch)
     esset      kan komme før det er sist når det er det klart beste svaret etter en besvimelse (aiNext; aldri først: det står sist på laget)
     oppbygging når det er trygt: motstanderen gjør lite skade eller kan ikke røre seg (aiStatus)
     raskt      et raskt angrep når den ellers ikke rekker å slå
     dekning    et angrep mot den som ventes inn, når spilleren pleier å bytte (aiSpot, aiCover og B.hab)
   Med iq 0 velger treneren nøyaktig som før. */
const aiIq = B => B.tr.iq != null ? B.tr.iq : Math.max(0, Math.min(1, ((B.tr.skill || 0) - 0.7) / 0.3));
/* Slår t før u denne runden (farten, uten å regne med raske angrep)? */
const aiSlow = (B, u, t) => (spdB(B, t) > spdB(B, u)) !== !!B.troom;
/* STEDET DER DET FRISTER Å BYTTE: det samme som der treneren selv ville byttet (aiSwitch). Den som står inne hos spilleren, er truet hardt av
   trenerens sterkeste angrep (minst 55 % av HP-en) og slår svakt tilbake (under halvparten av trenerens HP). Gir { k: det opplagte angrepet,
   a: andelen det tar av den som står inne, i: den på benken som tåler det klart best (−1 = ingen), b: andelen den tar }, eller null ellers.
   Treneren kjenner bare dem spilleren har vist fram i kampen (seen). Brukes av aiCover, og av runTurn, som teller hvor ofte spilleren
   faktisk bytter her (B.hab). */
function aiSpot(B) {
  const u = B.foe[B.b], t = B.me[B.a];
  if (!u || !t || u.hp <= 0 || t.hp <= 0 || u.v.lock || u.v.rech || t.v.lock || t.v.rech || stuck(B, 'me')) return null;
  let k = -1, d = 0;
  u.mv.forEach((x, j) => { if (x.pp <= 0) return; const e = estDmg(B, u, t, MOVES[x.i]); if (e > d) { d = e; k = j; } });
  if (k < 0 || d < t.hp * 0.55 || bestDmg(B, t, u) >= u.hp * 0.5) return null;
  const m = MOVES[u.mv[k].i], a = d / t.hp; let i = -1, b = 9;
  B.me.forEach((c, j) => { if (j === B.a || c.hp <= 0 || !c.seen) return; const e = estDmg(B, u, c, m) / c.hp; if (e < b) { b = e; i = j; } });
  return i >= 0 && b <= 0.3 && b <= a * 0.45 ? { k, a, i, b } : { k, a, i: -1, b: 0 };
}
/* DEKNING: spilleren pleier å bytte når den som står inne er truet. B.hab teller det i denne kampen (n ganger truet, sw ganger byttet), og
   h er troen på et bytte nå. Før spilleren har byttet én gang, skjer ingenting. Siden sikter treneren noen ganger på den som ventes inn, med
   angrepet som treffer den hardest, i stedet for det opplagte. hs er troen der de to valgene er like gode (regnet av skaden i de fire
   utfallene): over den lønner dekningen seg. Sjansen stiger jevnt rundt hs, så valget aldri er sikkert: mot en som bare har byttet én gang,
   sjelden; mot en som alltid bytter, som oftest. Finnes det ikke noe angrep som biter på den som ventes inn, bygger treneren seg heller opp.
   ok = angrepene som kan brukes ([plass, poeng], det beste først). Gir plassen til angrepet, eller −1. */
function aiCover(B, iq, ok) {
  const sp = aiSpot(B); if (!sp || sp.i < 0 || ok[0][0] !== sp.k) return -1;
  const H = B.hab; if (!H || !H.sw) return -1;
  const u = B.foe[B.b], t = B.me[B.a], c = B.me[sp.i], h = (H.sw + 0.5) / (H.n + 4);
  let k2 = -1, d = 0, up = -1;
  for (const [k] of ok) {
    const m = MOVES[u.mv[k].i];
    if (m[4] === 0) { if (up < 0 && m[17] === 1 && m[12].some(s => s[1] > 0 && (s[0] === 2 || s[0] === 4 || s[0] === 6) && u.sg[s[0] - 1] < 2)) up = k; continue; }
    if (k === sp.k) continue;
    const e = estDmg(B, u, c, m) / c.hp; if (e > d) { d = e; k2 = k; }
  }
  d = Math.min(1, d);
  if (k2 < 0 || d < sp.b + 0.2 || d < 0.25) return up >= 0 && u.hp > u.max * 0.5 && Math.random() < iq * Math.max(0, Math.min(0.6, (h - 0.45) * 2.5)) ? up : -1;
  const a = Math.min(1, sp.a), cs = Math.min(1, estDmg(B, u, t, MOVES[u.mv[k2].i]) / t.hp), hs = (a - cs) / Math.max(0.01, (a - cs) + (d - sp.b));
  return Math.random() < iq * Math.max(0, Math.min(0.85, 0.5 + (h - hs) * 2.5)) ? k2 : -1;
}
/* BYTTE: hvem på benken treneren bytter til nå, eller −1. Uten taktikk som før: bare når den som står inne er sjanseløs (truet hardt, slår svakt)
   og en annen står klart bedre mot alt motstanderen har. Med taktikk også når kampen én mot én er tapt (motstanderen slår den ut først), og den
   som kommer inn, velges etter angrepet spilleren ventes å bruke, det sterkeste mot den som står inne: det er det den nye får i fanget.
   Esset byttes ikke inn mens det holdes igjen (det står ikke i bench): det kommer tidlig bare etter en besvimelse (aiNext). */
function aiSwitch(B, bench, iq) {
  const u = B.foe[B.b], t = B.me[B.a], threat = bestDmg(B, t, u) / u.hp, mine = bestDmg(B, u, t) / t.hp;
  if (u.hp <= u.max * 0.25) return -1;
  let go = threat >= 0.55 && mine < 0.5;
  if (!go && iq >= 0.3 && threat >= 0.34 && mine < 0.67) { const nt = Math.ceil(1 / threat), nm = Math.ceil(1 / Math.max(mine, 0.01)); go = nt < nm || (nt === nm && aiSlow(B, u, t)); }
  if (!go) return -1;
  let pm = null, pd = 0;
  if (iq > 0) for (const x of t.mv) { if (x.pp <= 0) continue; const d = estDmg(B, t, u, MOVES[x.i]); if (d > pd) { pd = d; pm = MOVES[x.i]; } }
  let best = -1, bs = 0;
  for (const i of bench) {
    const c = B.foe[i], inc = bestDmg(B, t, c) / c.hp, out = bestDmg(B, c, t) / t.hp; let sc = out - inc * 1.2, ok = inc < 0.34;
    if (pm) {
      /* Den nye tar det ventede angrepet på vei inn, og må så klare seg mot det beste spilleren har mot den. */
      const first = estDmg(B, t, c, pm) / c.hp, left = Math.max(0.05, 1 - first), nt = Math.ceil(left / Math.max(inc, 0.01)), nm = Math.ceil(1 / Math.max(out, 0.01));
      ok = first < 0.34 && (inc < 0.34 || nm < nt || (nm === nt && !aiSlow(B, c, t))); sc -= first * 0.6;
    }
    if (ok && (out > mine + 0.15 || inc < threat * 0.4) && (best < 0 || sc > bs)) { best = i; bs = sc; }
  }
  return best;
}
/* Statusangrep som ikke kommer fram: mot Magic Bounce, og fra en med Prankster mot en Dark-type. */
const aiBounced = (u, t, m) => { const foe = m[4] === 0 && m[17] !== 1 && ![3, 10, 11].includes(m[6]) && (m[6] !== 13 || FOEU.has(m[0])) && !UM_SELF.has(m[0]); return t.hp > 0 && ((!mold(u) && ab(t) === 'magicbounce' && (foe || HAZ.has(m[0]))) || (foe && ab(u) === 'prankster' && t.ty.includes(16))); };
/* HJERNEN TIL RAIDBOSSEN (steg 7.0, 8.12; dev/steg7/design.md, område 1). Raidbossen står alene mot et lag som bytter fritt, så den ser hele laget ditt.
   Målt 8.12 (dev/steg7/maal/boss): den valgte det beste av det den hadde mot den som sto inne, men du byttet etter at den hadde valgt (84–280 av de svake
   treffene i en kjøring), og den brukte runder på ting som ikke virket (Genesect Metal Sound 73 %, Dialga hvilte 36 % av rundene etter Roar of Time).
   - Bytter: hvert skadeangrep vurderes også mot den på benken som tåler bossens beste angrep best (den du ville byttet inn), vektet med hvor sannsynlig et
     bytte er: mer når den som står inne er truet, og mer jo oftere du har byttet den siste tiden (B.swr). Da velger den angrep som biter på begge.
   - Nytteangrepet: Roar og Whirlwind når din har bygget seg opp eller du bytter mye, Haze mot økninger, og Dragon Tail er mer verdt mot en som har bygget seg opp.
   - Ingen bortkastede runder: høyst ett statusangrep på rad (V.tac), og angrep som må lade eller hvile, bare når de slår ut (signaturen varsles i stedet, sigCheck).
   Alt følger taktikken (iq) som før: Easy ingenting, Normal halvparten, Hard alt. opts = [[plass, poeng], …] fra aiAct; endres på stedet. */
function aiBig(B, u, t, iq, opts) {
  const mvOf = o => MOVES[u.mv[o[0]].i], dm = opts.map(o => mvOf(o)[4] > 0 ? estDmg(B, u, t, mvOf(o)) : 0);
  const anyDmg = opts.some((o, j) => mvOf(o)[4] > 0 && o[1] > 0), bench = B.me.filter((x, i) => i !== B.a && x.hp > 0);
  /* Den du ville byttet inn: den på benken som tar minst av bossens beste angrep, i andel av HP-en den har. */
  let bj = -1, bd = 0; dm.forEach((d, j) => { if (d > bd) { bd = d; bj = j; } });
  let c = null, cf = 9;
  if (bj >= 0 && bench.length && iq > 0) { const m = mvOf(opts[bj]); for (const x of bench) { const f = estDmg(B, u, x, m) / Math.max(1, x.hp); if (f < cf) { cf = f; c = x; } } }
  const tf = bd / Math.max(1, t.hp), p = c && cf < tf * 0.5 ? iq * Math.min(0.6, (tf >= 0.5 ? 0.3 : 0.1) + 0.18 * (B.swr || 0)) : 0, up = boosts(t) > 0;
  /* Hvor godt hvert angrep biter på den som står inne (0 = virker ikke, også med evnen), og om noe biter minst 1×. Målt 8.12 (v1): å gardere seg med et angrep
     som tas høyst 0,5× så dumt ut i kampen («It's not very effective»), og det var det Jazz klaget på. Så: bare angrep som biter garderer, et svakt angrep velges
     bare når ingenting biter, og når flere slår ut, velges det mest effektive. */
  const ef = opts.map(o => { const m = mvEff(B, u, mvOf(o)); return m[4] > 0 ? (abImm(u, t, m) ? 0 : effX(B, u, t, m[1])) : -1; });
  const bites = opts.some((o, j) => ef[j] >= 1 && o[1] > 0), tacOk = ((u.v.tacN || 0) + 1) * 4 <= (u.v.acts || 0) + 4;
  opts.forEach((o, j) => {
    const m = mvOf(o), n = m[0];
    if (m[4] > 0) {
      if (ef[j] < 1 && bites) { o[1] *= 0.5; return; }
      if (((CHARGE[n] && !(n === 'Solar Beam' && (B.wx.k === 'sun' || ab(u) === 'megasol'))) || rechOf(u, n)) && dm[j] < t.hp) { o[1] = 0; return; }
      if (p > 0 && ef[j] >= 1) { const d2 = estDmg(B, u, c, m); o[1] = (1 - p) * o[1] + p * (Math.min(100, d2 / Math.max(1, c.hp) * 100) + (d2 >= c.hp ? 30 : 0)); }
      if ((n === 'Dragon Tail' || n === 'Circle Throw') && up && bench.length) o[1] += 25 * Math.max(0.5, iq);
      /* Slår flere ut, velger den det som slår hardest (ikke et «not very effective» som bare så vidt holder). */
      if (dm[j] >= t.hp) o[1] += 20 * Math.log2(Math.max(0.25, ef[j])) + 5 * Math.min(3, dm[j] / Math.max(1, t.hp));
      return;
    }
    if ((u.v.tac || !tacOk) && anyDmg) { o[1] = 0; return; }   /* høyst ett statusangrep på rad, og høyst ett per fire runder (V.tacN) */
    if (n === 'Roar' || n === 'Whirlwind') o[1] = !bench.length || B.hold > 0 ? 0 : up ? 55 : (B.swr || 0) >= 1.2 ? 20 + 20 * iq : 2;
    else if (n === 'Haze') o[1] = up ? 50 : 0;
  });
}
/* ---------- KI-TRINNENE I LIGAEN (lg2: K0 og trinn 1; briefen 3.7, dev/steg7/v2/LIGA_MOTSTANDERE.md) ----------
   B.tr.ai (0–5) settes bare av newBattle i ligaen med nøkkelen lg2 (league.js: lgAi). Uten den er alt her av (kiOn), og aiAct, aiNext og byttet etter
   U-turn er som før. Doble (B.dbl) bruker bare K0 i estDmg.
   K0, i alle trinn: angrep som kommer til å feile, er verdt 0 (kiFail: Spit Up uten Stockpile, Last Resort før de andre er brukt, Synchronoise uten felles
   type); når flere slår ut, vinner det sikreste (kiSafe: 100 % treff, prioritet når den er tregere, ingen rekyl, krasj, lading eller senking av egne verdier);
   «late»-regelen gjelder ikke mot en som sover, er frosset eller må hvile; skaden regnes med tak på 100 % i innsendingen og byttet (kiPick), først
   «raskere og slår ut», så «tar minst»; heling bare når den heler mer enn den tar per runde; Hyper Beam og Giga Impact bare når de slår ut eller brukeren
   er ferdig uansett.
   Trinn 0: det beste med sjansen KIP[0], ellers vektet blant de gode; bytter ikke, og sender inn den neste i rekkefølgen.
   Trinn 1: det beste med KIP[1]; bytter når den er tregere, blir slått ut og har et trygt bytte på benken (uten 67 %-unntaket og myntkastet i aiSwitch),
   og sender inn den raskere som slår ut. Trinn 2–5 (fase 4, lg2e): se KIQ og kiAct under. */
const KIP = [0.5, 0.85, 0.92, 0.96, 0.98, 1];
const kiOn = B => !!B && !!B.tr && B.tr.ai != null && !B.dbl;
function kiFail(u, t, m) {
  const n = m[0], V = u.v || {};
  if (n === 'Spit Up') return !V.stock;
  if (n === 'Last Resort') { const k = u.mv.findIndex(x => MOVES[x.i][0] === 'Last Resort'); return !(u.mv.length > 1 && u.mv.every((x, j) => j === k || (V.used && V.used[j]))); }
  if (n === 'Synchronoise') return !(t.ty || []).some(x => x >= 0 && (u.ty || []).includes(x));
  return false;
}
/* Tillegget for et angrep som slår ut: det sikreste vinner (som aiBig). */
function kiSafe(B, u, t, m, slow) {
  const n = m[0]; let s = -60 * (1 - accOf(B, m, u, t));
  if (slow && m[5] > 0) s += 20;
  if (m[9] < 0) s -= 8;
  if (n === 'High Jump Kick' || n === 'Jump Kick') s -= 15;
  if ((CHARGE[n] && !(n === 'Solar Beam' && (B.wx.k === 'sun' || ab(u) === 'megasol'))) || rechOf(u, n)) s -= 25;
  if (m[6] === 7 && m[12].some(x => x[1] < 0)) s -= 6;
  return s;
}
/* Hvem av cand (plasser på benken) som går inn mot den som står inne hos spilleren: den raskere som slår ut (og tar minst tilbake), ellers den som tar
   minst og gir mest, med skaden regnet med tak på 100 %. */
function kiPick(B, cand) {
  const t = B.me[B.a]; if (!t || t.hp <= 0 || !cand.length) return cand[0];
  const inc = i => Math.min(1, bestDmg(B, t, B.foe[i]) / Math.max(1, B.foe[i].hp)), out = i => Math.min(1, bestDmg(B, B.foe[i], t) / Math.max(1, t.hp));
  const fk = cand.filter(i => !aiSlow(B, B.foe[i], t) && out(i) >= 1);
  if (fk.length) return fk.sort((a, b) => inc(a) - inc(b))[0];
  let best = cand[0], bs = -9;
  for (const i of cand) { let sc = (1 - inc(i)) + 0.5 * out(i) + Math.random() * 0.05; if (inc(i) >= 1 && aiSlow(B, B.foe[i], t)) sc -= 0.5; if (sc > bs) { bs = sc; best = i; } }
  return best;
}
/* Trinn 1: et trygt bytte når den som står inne er tregere og blir slått ut før den rekker å slå (og ikke selv slår ut med et raskt angrep). Trygt: den nye
   tar under 40 % av angrepet spilleren ventes å bruke, og overlever runden etter eller er raskere. Gir plassen, eller −1. */
function kiSwitch(B, bench) {
  const u = B.foe[B.b], t = B.me[B.a];
  if (!aiSlow(B, u, t) || bestDmg(B, t, u) < u.hp || t.status === 'slp' || t.status === 'frz' || t.v.rech) return -1;
  if (u.mv.some(x => x.pp > 0 && MOVES[x.i][5] > 0 && estDmg(B, u, t, MOVES[x.i]) >= t.hp)) return -1;
  let pm = null, pd = 0; for (const x of t.mv) { if (x.pp <= 0) continue; const d = estDmg(B, t, u, MOVES[x.i]); if (d > pd) { pd = d; pm = MOVES[x.i]; } }
  const ok = bench.filter(i => { const c = B.foe[i], first = pm ? estDmg(B, t, c, pm) / Math.max(1, c.hp) : 0, inc = Math.min(1, bestDmg(B, t, c) / Math.max(1, c.hp));
    return first < 0.4 && (first + inc < 1 || !aiSlow(B, c, t)); });
  return ok.length ? kiPick(B, ok) : -1;
}
/* ---------- Fase 4 (lg2e): trinn 2–5 ----------
   KIQ = taktikken (iq til aiStatus, aiTact, aiSwitch og esset i kiNext) per trinn: ingen i trinn 0–1, så stigende. KIB = tidsbudsjettet for framskrivingen
   (ms per valg) og KID = rundene etter den første. KIDEP > 0 mens en framskriving går (ingen framskriving i framskrivingen), og KIFAST > 0 slår den av. */
const KIQ = [0, 0, 0.6, 0.85, 1, 1], KIB = [0, 0, 0, 0, 15, 40], KID = [0, 0, 0, 0, 1, 2], KIR = [0, 0, 0, 0, 2, 3], KIM = 0.05;
/* Terningene i framskrivingen: et eget frø per runde (felles for alle kandidatene, så forskjellen er valget og ikke flaksen). */
function kiRng(s) { let a = s >>> 0; return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
let KIDEP = 0, KIFAST = 0;
const kiNow = () => typeof performance !== 'undefined' && performance.now ? performance.now() : Date.now();
/* Trinn 2: er en oppbygging verdt det nå? Ja når den overlever runden og etterpå slår ut før den selv blir slått ut (farten etter økningen er med).
   Gir poengene: 0 når den ikke vinner kappløpet og heller ikke står trygt, 45 når den står helt trygt, 100–110 når den vinner. null: ikke en oppbygging. */
function kiRace(B, u, t, m) {
  if (m[4] !== 0 || m[17] !== 1 || !m[12].length) return null;
  const up = i => m[12].reduce((a, s) => a + (s[0] === i && s[1] > 0 ? s[1] : 0), 0), aU = up(2), sU = up(4), vU = up(6);
  if (!aU && !sU && !vU) return null;
  let bd = 0, phys = true; for (const x of u.mv) { if (x.pp <= 0) continue; const mm = MOVES[x.i]; if (mm[4] === 0) continue; const d = estDmg(B, u, t, mm); if (d > bd) { bd = d; phys = mm[4] === 1; } }
  const mine = bd / Math.max(1, t.hp), threat = bestDmg(B, t, u) / Math.max(1, u.hp); if (threat >= 1 || mine <= 0) return 0;
  const st = phys ? 1 : 3, add = phys ? aU : sU, cur = u.sg[st], after = mine * (add && cur < 6 ? stgM(Math.min(6, cur + add)) / stgM(cur) : 1);
  const vA = spdB(B, u) * (vU && u.sg[5] < 6 ? stgM(Math.min(6, u.sg[5] + vU)) / stgM(u.sg[5]) : 1), fast = (vA > spdB(B, t)) !== !!B.troom;
  const nMe = Math.ceil(1 / Math.max(0.01, after)), nThem = threat > 0 ? Math.ceil((1 - threat) / threat) : 99, wins = fast ? nMe <= nThem : nMe < nThem;
  const nowWins = (!aiSlow(B, u, t) ? Math.ceil(1 / mine) <= Math.ceil(1 / Math.max(0.01, threat)) : Math.ceil(1 / mine) < Math.ceil(1 / Math.max(0.01, threat)));
  if (wins && (after >= 1 || !nowWins || nMe < Math.ceil(1 / mine))) return after >= 1 ? 110 : 100;   /* over et angrep som ikke slår ut (høyst 100), under et KO (130+) */
  return threat < 0.25 && cur < 2 && u.hp > u.max * 0.6 ? 45 : 0;
}
/* Trinn 3: den på benken din som ventes inn mot det opplagte angrepet (den som tar minst av det, av alle du har, ikke bare dem du har vist fram),
   og hvor mye den tar. null når ingen tar under halvparten av det den som står inne tar. */
function kiExp(B, m) {
  const t = B.me[B.a], a = estDmg(B, B.foe[B.b], t, m) / Math.max(1, t.hp); let c = -1, b = 9;
  B.me.forEach((x, j) => { if (j === B.a || x.hp <= 0) return; const e = estDmg(B, B.foe[B.b], x, m) / Math.max(1, x.hp); if (e < b) { b = e; c = j; } });
  return c >= 0 && b <= a * 0.5 && b < 0.5 ? { c, b, a } : null;
}
/* Trinn 3: dekning før du har byttet. Er det opplagte angrepet sterkt mot den som står inne og svakt mot den som ventes inn, velges noen ganger et angrep
   som biter på begge (minst 35 % så sterkt mot den som står inne, med treffsikkerheten, og minst 30 % av den som ventes inn). Gir plassen, eller −1. */
function kiCover(B, ok) {
  const u = B.foe[B.b], t = B.me[B.a]; if (!ok.length || stuck(B, 'me')) return -1;
  const m0 = MOVES[u.mv[ok[0][0]].i]; if (m0[4] === 0) return -1;
  const d0 = estDmg(B, u, t, m0) / Math.max(1, t.hp); if (d0 < 0.5 || d0 >= 1.6) return -1;
  const ex = kiExp(B, m0); if (!ex) return -1;
  const c = B.me[ex.c]; let k2 = -1, best = 0;
  for (const [k] of ok) { if (k === ok[0][0]) continue; const m = MOVES[u.mv[k].i]; if (m[4] === 0) continue; const dt = estDmg(B, u, t, m) / Math.max(1, t.hp), dc = estDmg(B, u, c, m) / Math.max(1, c.hp);
    if (d0 >= 1 && dt >= 1) continue;   /* slår begge ut, er det opplagte (det sikreste) bedre */
    if (dt >= Math.min(1, d0) * 0.35 && dc >= Math.max(0.3, ex.b + 0.2)) { const v = Math.min(1, dt) + Math.min(1, dc); if (v > best) { best = v; k2 = k; } } }
  const H = B.hab, h = H && H.n ? (H.sw + 1) / (H.n + 3) : 0.3;
  return k2 >= 0 && Math.random() < (d0 >= 1 ? Math.min(0.6, 0.1 + h) : Math.min(0.7, 0.15 + h)) ? k2 : -1;   /* sjeldnere når det opplagte slår ut */
}
/* Trinn 3: dobbeltbytte. Ventes den som tåler det opplagte angrepet inn, og den som står inne gjør lite mot den, kommer en som slår den hardt og tåler
   den som står inne hos deg. Gir plassen, eller −1. */
function kiDouble(B, bench) {
  const u = B.foe[B.b], t = B.me[B.a]; let km = null, kd = 0;
  for (const x of u.mv) { if (x.pp <= 0 || MOVES[x.i][4] === 0) continue; const d = estDmg(B, u, t, MOVES[x.i]); if (d > kd) { kd = d; km = MOVES[x.i]; } }
  if (!km || kd < t.hp * 0.55) return -1;
  const ex = kiExp(B, km); if (!ex) return -1;
  const c = B.me[ex.c]; if (bestDmg(B, u, c) / Math.max(1, c.hp) >= 0.3) return -1;
  let best = -1, bs = 0;
  for (const i of bench) { const f = B.foe[i], out = bestDmg(B, f, c) / Math.max(1, c.hp), inc = bestDmg(B, t, f) / Math.max(1, f.hp), inc2 = bestDmg(B, c, f) / Math.max(1, f.hp);
    if (out >= 0.5 && inc < 0.4 && inc2 < 0.5 && out - inc2 > bs) { bs = out - inc2; best = i; } }
  return best;
}
/* Trinn 4–5: en kopi av kampen (som den flinke boten: src kopieres grunt og uten u, så et bær som spises i kopien, ikke forsvinner fra den ekte). */
function kiClone(B) {
  const seen = new Map();
  const cp = x => {
    if (x === null || typeof x !== 'object') return typeof x === 'function' ? undefined : x;
    const s = seen.get(x); if (s !== undefined) return s;
    if (Array.isArray(x)) { const c = new Array(x.length); seen.set(x, c); for (let i = 0; i < x.length; i++) c[i] = cp(x[i]); return c; }
    const c = {}; seen.set(x, c);
    for (const k in x) { const v = x[k]; c[k] = k === 'src' && v && typeof v === 'object' ? Object.assign({}, v, { u: 0 }) : cp(v); }
    return c;
  };
  const C = {}; seen.set(B, C);
  for (const k in B) C[k] = k === 'tr' ? Object.assign({}, B.tr) : k === '_kim' ? undefined : cp(B[k]);
  return C;
}
/* Stillingen sett fra motstanderen: andelen av laget som står (vektet med HP og status), mot spillerens; økningene teller litt. */
function kiVal(C) {
  const part = arr => { let s = 0; for (const b of arr) if (b.hp > 0) s += (0.3 + 0.7 * b.hp / b.max) * (1 - (b.status === 'slp' || b.status === 'frz' ? 0.3 : b.status === 'par' ? 0.18 : b.status ? 0.12 : 0)); return s / arr.length; };
  const foe = part(C.foe), me = part(C.me);
  if (C.over === 'loss') return 1 + 0.25 * foe;
  if (C.over === 'win') return -1 - 0.25 * me;
  const up = b => b && b.hp > b.max * 0.4 ? Math.min(4, Math.max(0, b.sg[1]) + Math.max(0, b.sg[3]) + Math.max(0, b.sg[5])) * 0.012 : 0;
  return foe - me + up(C.foe[C.b]) - up(C.me[C.a]);
}
/* Spilleren i framskrivingen: det sterkeste angrepet mot den som står inne, og etter en besvimelse den som slår hardest. */
function kiMe(C) { const t = C.me[C.a], u = C.foe[C.b]; let k = -1, d = -1; t.mv.forEach((x, j) => { if (!moveOk(C, j)) return; const e = MOVES[x.i][4] > 0 ? estDmg(C, t, u, MOVES[x.i]) : 0; if (e > d) { d = e; k = j; } }); return { t: 'move', k }; }
function kiMeIn(C) { const u = C.foe[C.b]; let j = -1, d = -1; C.me.forEach((x, i) => { if (x.hp <= 0 || (C.need !== 2 && i === C.a)) return; const e = bestDmg(C, x, u) / Math.max(1, u.hp) - bestDmg(C, u, x) / Math.max(1, x.hp); if (e > d) { d = e; j = i; } }); return j < 0 ? C.a : j; }
/* Én framskriving: runden med motstanderens valg fa mot spillerens pa, så D runder til der begge spiller enkelt (motstanderen på trinn 1). */
function kiRoll(B, fa, pa, D, seed) {
  const C = kiClone(B); C.tr.ai = Math.min(C.tr.ai | 0, 1); C._kif = fa; KIDEP++;
  const r0 = Math.random; if (seed != null) Math.random = kiRng(seed);
  try {
    runTurn(C, pa);
    for (let d = 0, g = 0; !C.over && g < 12; g++) {
      if (C.need) { sendIn(C, kiMeIn(C)); continue; }
      if (d++ >= D) break;
      runTurn(C, autoAct(C) || kiMe(C));
    }
  } finally { KIDEP--; Math.random = r0; }
  return kiVal(C);
}
/* Trinn 4–5: kandidatene (de tre beste angrepene og et bytte) spilles fram mot spillerens sterkeste angrep (trinn 5 også mot et bytte til den som ventes
   inn, vekt 0,35). Det beste velges. Går tiden over KIB, er svaret null, og valget fra trinn 3 står. */
function kiLook(B, opts, swI, ai, pick) {
  const t0 = kiNow(), cand = opts.filter(o => o[1] > 0).slice(0, 3).map(o => ({ t: 'move', k: o[0] })), same = (a, b) => a.t === b.t && (a.t === 'switch' ? a.i === b.i : a.k === b.k);
  if (swI >= 0) cand.push({ t: 'switch', i: swI });
  if (pick && !cand.some(a => same(a, pick))) cand.unshift(pick);
  if (cand.length < 2) return null;
  const pa = autoAct(B) || kiMe(B), sc = [[pa, 1]];
  if (ai >= 5) { const k0 = opts[0] && MOVES[B.foe[B.b].mv[opts[0][0]].i], ex = k0 && k0[4] > 0 ? kiExp(B, k0) : null; if (ex && !stuck(B, 'me') && !autoAct(B)) { sc[0][1] = 0.65; sc.push([{ t: 'switch', i: ex.c }, 0.35]); } }
  const base = Math.floor(Math.random() * 2147483647), R = KIR[ai], val = new Map();
  for (const a of cand) {
    let v = 0; for (let r = 0; r < R; r++) sc.forEach(([p, w], j) => { v += w * kiRoll(B, a, p, KID[ai], base + r * 7919 + j * 104729) / R; });
    val.set(a, v);
    if (kiNow() - t0 > KIB[ai]) { KIT.over++; return null; }
  }
  let best = cand[0]; for (const a of cand) if (val.get(a) > val.get(best) + 1e-9) best = a;
  KIT.n++; KIT.ms.push(kiNow() - t0); if (KIT.ms.length > 400) KIT.ms.shift();
  /* Valget fra trinn 3 står med mindre framskrivingen er klart bedre (KIM). */
  const p0 = pick ? cand.find(a => same(a, pick)) : null;
  return p0 && val.get(best) < val.get(p0) + KIM ? p0 : best;
}
const KIT = { n: 0, over: 0, ms: [] };   /* tidsmålingene for framskrivingen (t_ki 10) */
function kiAct(B) {
  if (B._kif) { const a = B._kif; B._kif = null; return a; }   /* framskrivingen: motstanderens valg er gitt */
  const u = B.foe[B.b], t = B.me[B.a], V = u.v, ai = Math.max(0, Math.min(5, B.tr.ai | 0)), sk = KIP[ai], iq = KIQ[ai];
  if (V.rech || V.lock) return { t: 'move', k: V.lock ? V.lock.k : 0 };
  const look = ai >= 4 && !KIDEP && !KIFAST, key = look ? [B.turn, B.b, B.a, u.hp, t.hp, u.sg.join(''), t.sg.join('')].join('|') : '';
  if (look && B._kim && B._kim.k === key) return B._kim.a;   /* samme stilling (den flinke boten spør flere ganger): samme svar */
  const bench = B.foe.map((x, i) => i).filter(i => i !== B.b && B.foe[i].hp > 0 && !(B.tr.boss && i === B.foe.length - 1 && B.foe.filter(x => x.hp > 0).length > 2));
  const slow = aiSlow(B, u, t), threat = t.hp > 0 ? bestDmg(B, t, u) : 0, idle = t.status === 'slp' || t.status === 'frz' || !!t.v.rech, doomed = slow && threat >= u.hp && !idle;
  let swI = -1;
  if (ai >= 1 && bench.length && !B.nosw && !stuck(B, 'foe') && B.turn - B.aiSw > 1 && t.hp > 0) {
    const i = kiSwitch(B, bench), sac = ai >= 3 && doomed && u.hp < u.max * 0.4 && boosts(u) === 0;   /* trinn 3: ofrer den med lite HP */
    if (i >= 0 && !sac && Math.random() < (ai >= 2 ? 1 : sk)) swI = i;
    else if (ai >= 2 && i < 0 && !(boosts(u) > 0 && !doomed)) { const j = aiSwitch(B, bench, iq); if (j >= 0 && Math.random() < (ai >= 3 ? 0.9 : 0.7)) swI = j; }
    if (swI < 0 && ai >= 3 && !doomed) { const j = kiDouble(B, bench); if (j >= 0 && Math.random() < 0.3) swI = j; }
  }
  if (swI >= 0 && !look) return { t: 'switch', i: swI };
  const late = iq > 0 && doomed;
  const fut = iq > 0 && !!B.sd.me.fut, opts = [], benchMe = B.me.filter(x => x.hp > 0).length - 1;
  u.mv.forEach((x, k) => {
    if (x.pp <= 0 || (V.taunt && MOVES[x.i][4] === 0) || (V.hblock && (MOVES[x.i][6] === 3 || MOVES[x.i][6] === 8 || HEALS.has(MOVES[x.i][0]))) || (V.dis && V.dis.k === k) || (V.enc && V.enc.k !== k) || (V.torm && V.last === k && u.mv.length > 1) || (t.v.imprison && t.mv.some(y => y.i === x.i))) return;   /* mek7 L29 som aiAct */
    const m = MOVES[x.i]; let sc;
    if (m[4] > 0) {
      const d = estDmg(B, u, t, m), ko = d >= t.hp;
      sc = Math.min(100, d / Math.max(1, t.hp) * 100) + (ko ? 30 + (m[5] > 0 ? 12 : 0) + kiSafe(B, u, t, m, slow) : 0);
      if (late && d > 0) sc = m[5] > 0 ? sc + 45 * iq : sc * (1 - 0.6 * iq);
      if (fut && (m[0] === 'Future Sight' || m[0] === 'Doom Desire')) sc = 0;
      if (iq > 0 && !ko && m[6] === 7 && m[12].some(s => s[1] < 0 && (s[0] === 2 || s[0] === 4))) sc *= 1 - 0.45 * iq;
      if (t.v.away) sc = 1;
      if (BOOM.has(m[0]) || m[0] === 'Final Gambit') sc = u.hp < u.max * 0.25 ? sc * 0.8 : sc * 0.12;
      if (m[9] < 0 && u.hp < u.max * 0.2) sc *= 0.8;
      if (rechOf(u, m[0])) sc = ko || doomed ? Math.max(1, sc - RECHP) : 0;
    } else {
      sc = V.taunt || DEADMV.has(x.i) || aiBounced(u, t, m) ? 0 : aiStatus(B, u, t, m, iq);
      if (sc > 0 && (m[6] === 3 || m[0] === 'Rest') && (m[0] === 'Rest' ? u.max - u.hp : u.max * 0.5) <= threat) sc = 0;
      if (ai >= 2 && sc > 0) {
        /* Trinn 2: oppbygging bare når den vinner kappløpet (eller står helt trygt), aldri når den er dødsdømt. */
        const r = kiRace(B, u, t, m); if (r != null) sc = doomed ? 0 : r;
        /* Status der det betyr noe: lammelse mot en raskere, brannskade mot en fysisk, Toxic mot en vegg, søvn. */
        if (m[6] === 1 && m[7] <= 5 && !(t.v.sub || B.sd.me.safe) && ailOk(t, AIL[m[7]])) {
          let im = null, id = 0; for (const y of t.mv) { if (y.pp <= 0) continue; const e = estDmg(B, t, u, MOVES[y.i]); if (e > id) { id = e; im = MOVES[y.i]; } }
          const a = m[7], acc = m[3] ? m[3] / 100 : 1, wall = bestDmg(B, u, t) < t.hp * 0.3;
          sc = (a === 2 ? 60 : a === 1 ? (slow || id >= u.hp * 0.5 ? 55 : 12) : a === 4 ? (im && im[4] === 1 ? 55 : 10) : m[0] === 'Toxic' ? (wall ? 55 : 22) : 18) * acc;
        }
        /* Farer bare når spilleren har minst tre på benken. */
        if ((m[0] === 'Stealth Rock' || m[0] === 'Spikes' || m[0] === 'Toxic Spikes') && benchMe < 3) sc = 0;
      }
    }
    const isKO = m[4] > 0 && estDmg(B, u, t, m) >= t.hp;   /* K0: ingen støy på KO-ene, så det sikreste vinner */
    opts.push([k, isKO ? sc : sc * (0.97 + Math.random() * 0.06), isKO ? (kiSafe(B, u, t, m, slow) >= -2 ? 2 : 1) : 0]);
  });
  if (!opts.length) return { t: 'move', k: -1 };
  opts.sort((p, q) => q[1] - p[1]);   /* kiopts */
  const koTop = opts[0][2] >= 1;   /* K0: slår det beste ut, er de andre KO-ene (som er mindre sikre) aldri med i det tilfeldige valget */
  let pick = null;
  if (swI >= 0) pick = { t: 'switch', i: swI };
  else if (ai >= 3 && opts.length > 1) { const k = kiCover(B, opts); if (k >= 0) pick = { t: 'move', k }; }
  if (!pick && iq > 0 && opts.length > 1) { const k = aiCover(B, iq, opts); if (k >= 0) pick = { t: 'move', k }; }
  if (!pick) {
    if (Math.random() < sk || opts.length === 1) pick = { t: 'move', k: opts[0][0] };
    else { const top = opts[0][1], ok = opts.filter(x => x[1] > 0 && x[1] >= top * 0.4 && !(koTop && x !== opts[0] && x[2] >= 1)), pool = ok.length ? ok : opts, tot = pool.reduce((a, x) => a + x[1] * x[1] + 1, 0);
      let r = Math.random() * tot; for (const x of pool) { r -= x[1] * x[1] + 1; if (r <= 0) { pick = { t: 'move', k: x[0] }; break; } }
      if (!pick) pick = { t: 'move', k: pool[0][0] }; }
  }
  /* En ren KO (sikker, uten ulempe) tas uten framskriving. */
  if (look && !(pick.t === 'move' && pick.k === opts[0][0] && opts[0][2] === 2)) { const L = kiLook(B, opts, swI, ai, pick); if (L && Math.random() < sk) pick = L; }
  if (look) B._kim = { k: key, a: pick };
  return pick;
}
/* Etter en besvimelse: trinn 0 sender inn den neste i rekkefølgen, fra trinn 1 kiPick. Esset holdes igjen som før, og kommer tidlig bare fra trinn 2 (iq). */
function kiNext(B) {
  const alive = B.foe.map((x, i) => i).filter(i => B.foe[i].hp > 0), t = B.me[B.a], ai = B.tr.ai | 0;
  if (alive.length < 2 || !t || t.hp <= 0 || ai <= 0) return alive[0];
  const ace = B.tr.boss ? B.foe.length - 1 : -1, cand = alive.filter(i => i !== ace); if (!cand.length) return alive[0];
  const best = kiPick(B, cand);
  if (ai >= 2 && alive.includes(ace)) { const iq = KIQ[Math.min(5, ai)], v = f => Math.min(1, bestDmg(B, f, t) / Math.max(1, t.hp)) - Math.min(1, bestDmg(B, t, f) / Math.max(1, f.hp)), bs = v(B.foe[best]);
    if (iq >= 0.5 && bs < 0 && v(B.foe[ace]) - bs >= ACEM && Math.random() < ACEP * iq) return ace; }
  return best;
}
/* Gir { t: 'move', k } eller { t: 'switch', i }. skill (0–1) styrer hvor ofte det beste velges, og om treneren bytter ut. */
function aiAct(B) {
  if (kiOn(B)) return kiAct(B);   /* lg2: KI-trinnene i ligaen */
  const u = B.foe[B.b], t = B.me[B.a], V = u.v, sk = B.tr.skill, iq = aiIq(B);
  if (V.rech || V.lock) return { t: 'move', k: V.lock ? V.lock.k : 0 };
  /* Steg 7.0: raidbossen er bundet til signaturen den har varslet (B.nosig: ikke i den andre handlingen samme runde, bigAgain). */
  if (u.big && V.sigq != null && u.mv[V.sigq] && !B.nosig) return { t: 'move', k: V.sigq };
  /* Esset holdes igjen så lenge flere enn to står. */
  const bench = B.foe.map((x, i) => i).filter(i => i !== B.b && B.foe[i].hp > 0 && !(B.tr.boss && i === B.foe.length - 1 && B.foe.filter(x => x.hp > 0).length > 2));
  if (bench.length && sk >= 0.6 && !B.nosw && !stuck(B, 'foe') && B.turn - B.aiSw > (iq >= 0.5 ? 1 : 2) && t.hp > 0) {
    const i = aiSwitch(B, bench, iq);
    if (i >= 0 && Math.random() < sk - 0.25) return { t: 'switch', i };
  }
  /* Slår motstanderen den ut før den rekker å slå, er det bare et raskt angrep som kommer fram. */
  const late = iq > 0 && aiSlow(B, u, t) && bestDmg(B, t, u) >= u.hp;
  /* Et varslet angrep (Future Sight, Doom Desire) kan ikke varsles en gang til før det har truffet: de med taktikk, og de ville, prøver ikke. */
  const fut = (iq > 0 || B.tr.wild) && !!B.sd.me.fut;
  const opts = [];
  u.mv.forEach((x, k) => {
    if (x.pp <= 0 || (V.taunt && MOVES[x.i][4] === 0) || (V.hblock && (MOVES[x.i][6] === 3 || MOVES[x.i][6] === 8 || HEALS.has(MOVES[x.i][0]))) || (V.dis && V.dis.k === k) || (V.enc && V.enc.k !== k) || (V.torm && V.last === k && u.mv.length > 1) || (t.v.imprison && t.mv.some(y => y.i === x.i))) return;
    const m = MOVES[x.i]; let sc;
    if (m[4] > 0) {
      const d = estDmg(B, u, t, m);
      sc = Math.min(100, d / t.hp * 100) + (d >= t.hp ? 30 + (m[5] > 0 ? 12 : 0) : 0);
      if (late && d > 0) sc = m[5] > 0 ? sc + 45 * iq : sc * (1 - 0.6 * iq);
      if (fut && (m[0] === 'Future Sight' || m[0] === 'Doom Desire')) sc = 0;
      /* Angrep som senker brukerens egen slagkraft (Psycho Boost, Superpower, Overheat) spares til de avgjør. */
      if ((iq > 0 || B.tr.wild) && d < t.hp && m[6] === 7 && m[12].some(s => s[1] < 0 && (s[0] === 2 || s[0] === 4))) sc *= 1 - 0.45 * (B.tr.wild ? Math.max(iq, 0.8) : iq);
      if (t.v.away) sc = 1;
      if (BOOM.has(m[0]) || m[0] === 'Final Gambit') sc = u.hp < u.max * 0.25 ? sc * 0.8 : sc * 0.12;
      if (m[9] < 0 && u.hp < u.max * 0.2) sc *= 0.8;
      if (rechOf(u, m[0])) sc -= RECHP;   /* mek1: hvileturen koster, også når den slår ut */
    } else sc = V.taunt || DEADMV.has(x.i) || aiBounced(u, t, m) ? 0 : aiStatus(B, u, t, m, iq);
    opts.push([k, sc * (0.9 + Math.random() * 0.2)]);
  });
  if (u.big && opts.length) aiBig(B, u, t, iq, opts);   /* steg 7.0: raidbossen ser hele laget ditt */
  if (!opts.length) return { t: 'move', k: -1 };
  opts.sort((a, b) => b[1] - a[1]);
  if (iq > 0 && opts.length > 1) { const k = aiCover(B, iq, opts); if (k >= 0) return { t: 'move', k }; }
  if (Math.random() < sk || opts.length === 1) return { t: 'move', k: opts[0][0] };
  const ok = opts.filter(x => x[1] > 0), pool = ok.length ? ok : opts, tot = pool.reduce((a, x) => a + x[1] * x[1] + 1, 0);
  let r = Math.random() * tot;
  for (const x of pool) { r -= x[1] * x[1] + 1; if (r <= 0) return { t: 'move', k: x[0] }; }
  return { t: 'move', k: pool[0][0] };
}
/* Hvem sendes inn etter en besvimelse: dyktige trenere velger den som står best mot din Pokémon, og bosser sparer esset til slutt. Med taktikk
   teller det også hvem som slår først (en som er raskere og slår ut din, er best; en som blir slått ut før den rekker å slå, er verst).
   ESSET FØR DET ER SIST (iq fra 0,5): bare når den beste av de andre står dårlig (tar mer enn den gir) og esset er klart bedre (ACEM), og
   også da bare noen ganger (ACEP ganger iq), så det aldri er sikkert når det kommer. */
const ACEM = 0.6, ACEP = 0.6;
function aiNext(B) {
  if (kiOn(B)) return kiNext(B);   /* lg2 */
  const alive = B.foe.map((x, i) => i).filter(i => B.foe[i].hp > 0), t = B.me[B.a], iq = aiIq(B);
  if (alive.length < 2 || B.tr.skill < 0.6 || t.hp <= 0) return alive[0];
  const ace = B.tr.boss ? B.foe.length - 1 : -1;
  const val = i => {
    const f = B.foe[i], out = bestDmg(B, f, t) / t.hp, inc = bestDmg(B, t, f) / f.hp; let sc = out - inc + Math.random() * 0.25;
    if (iq > 0) { const slow = aiSlow(B, f, t); if (out >= 1 && !slow) sc += 0.4 * iq; else if (inc >= 1 && slow) sc -= 0.4 * iq; }
    return sc;
  };
  let best = -1, bs = -9;
  for (const i of alive) { if (i === ace) continue; const sc = val(i); if (sc > bs) { bs = sc; best = i; } }
  if (best < 0) return alive[0];
  if (iq >= 0.5 && alive.includes(ace) && bs < 0 && val(ace) - bs >= ACEM && Math.random() < ACEP * iq) return ace;
  return best;
}

/* VARSELET (steg 7.0): etter bossens handling teller den rundene sine (V.acts), og etter hver SIGEV-te samler den kraft til signaturen (SIGEV over). Ikke når den
   alt er bundet, hviler eller lader, og ikke mot en signaturen ikke biter på (da prøver den igjen etter neste runde). Kalles fra runQueue etter bossens første
   handling, ikke etter den andre i raseriet (bigAgain). */
function sigCheck(B, ev) {
  const u = B.foe[B.b], t = B.me[B.a]; if (!u || !u.big || !B.tr.sigm || B.over || u.hp <= 0) return;
  const V = u.v; V.acts = (V.acts || 0) + 1;
  if (V.sigq != null || V.rech || V.lock || V.acts - (V.sigl || 0) < SIGEV - 1) return;
  const k = u.mv.findIndex(x => x.i === B.tr.sigm); if (k < 0) return;
  const m = mvEff(B, u, MOVES[u.mv[k].i]);
  if (t && t.hp > 0 && m[4] > 0 && (effX(B, u, t, m[1]) <= 0.5 || abImm(u, t, m))) return;
  if ((m[0] === 'Doom Desire' || m[0] === 'Future Sight') && B.sd.me.fut) return;
  V.sigq = k;
  ev.push({ t: 'anim', side: 'foe', mi: u.mv[k].i, self: 1, charge: 1 }, { t: 'msg', s: `${nmOf('foe', u)} is gathering its power! ${m[0]} comes next turn.`, sigq: 1 });
}
/* TO HANDLINGER I RASERIET PÅ HARD (steg 7.0; Jazz 8.12: «ja»; dev/forslag_boss.md §5.4, «desperate» som i Dynamax Adventures). En rasende raidboss handler en
   gang til når begge har gjort sitt, før slutten av runden (B.rage2 settes av raidBattle på Hard; B.rage av raseriet i league.js). Ikke når din har besvimt (du
   velger en ny først), når bossen hviler, lader eller er borte, og aldri signaturen den nettopp har varslet. */
function bigAgain(B, ev) {
  const f = B.foe[B.b], b = B.me[B.a];
  if (B.xtra === B.turn || !B.rage2 || !B.rage || B.over || !f || !f.big || f.hp <= 0 || !b || b.hp <= 0 || f.v.rech || f.v.away || (f.v.lock && f.v.lock.kind === 'charge')) return;
  B.nosig = 1; const a = aiAct(B); B.nosig = 0;
  if (a.t !== 'move') return;
  ev.push({ t: 'fury', side: 'foe' }, { t: 'msg', s: `${nmOf('foe', f)} moves again in its fury!` });   /* div11b: 'fury' viser den andre handlingen */
  useMove(B, 'foe', a.k, ev, 1); settle(B, ev);
}
/* ---------- Runden ---------- */
/* Det spilleren kan gjøre akkurat nå. Skjermen bruker disse til å tegne menyen. */
const autoAct = B => { const V = B.me[B.a].v; return V.rech || V.lock ? { t: 'move', k: V.lock ? V.lock.k : 0 } : null; };
const canSwitch = B => { const b = B.me[B.a], V = b.v; return b.hp <= 0 || !(B.nosw || B.hold > 0 || stuck(B, 'me') || V.lock || V.rech); };   /* sak2: B.hold = Lugias virvel */
const moveOk = (B, k) => { const b = B.me[B.a], V = b.v, x = b.mv[k]; const f = B.foe[B.b], m = x ? MOVES[x.i] : null; return !!x && x.pp > 0 && !(V.dis && V.dis.k === k) && !(V.taunt && m[4] === 0) && (!V.enc || V.enc.k === k) && !(V.torm && V.last === k && b.mv.length > 1) && !(V.hblock && (m[6] === 3 || m[6] === 8 || HEALS.has(m[0]))) && !(f.hp > 0 && f.v.imprison && f.mv.some(y => y.i === x.i)); };
/* Én runde. a = { t: 'move', k } (k = -1 er Struggle) eller { t: 'switch', i }. */
/* Veska: gjenstander fra butikken brukt i kamp. Å bruke en koster turen din, akkurat som et bytte.
   hp = hvor mye som helbredes, cure = fjerner status, rev = vekker en som har besvimt (andel av HP). */
/* all = vekker alle som har besvimt (Sacred Ash, bare i raid): andelen av HP de står opp med. */
const BAG = { potion: { hp: 20 }, super: { hp: 60 }, hyper: { hp: 120 }, maxp: { hp: 9999 }, heal: { cure: 1 }, revive: { rev: 0.5 }, maxrev: { rev: 1 }, ash: { all: 0.5 } };
/* MAX REVIVE I RAID (v98, Jazz 26.11: «Gjerne ta en cap på antall max revives også eller på alle legendary raids?»): høyst MRCAP i hver kamp mot en legendarisk
   (B.raid). B.mr = hvor mange som er brukt i kampen (lagres med den). Veska ellers (B.bag), Revive og Sacred Ash er som før. */
const MRCAP = 1, mrCap = (B, k) => k === 'maxrev' && !!B.raid && (B.mr || 0) >= MRCAP;
function itemOk(B, k, i) {
  const d = BAG[k], b = B.me[i]; if (!d || !b || B.mroom || (i === B.a && b.v.embargo) || mrCap(B, k)) return false;
  if (d.all) return !!B.raid && B.me.some(x => x.hp <= 0);
  if (d.rev) return b.hp <= 0;
  if (b.hp <= 0) return false;
  return d.cure ? !!b.status || !!b.v.conf : b.hp < b.max;
}
function useItem(B, k, i, ev) {
  const d = BAG[k], b = B.me[i], on = i === B.a, nm = SHOP[k].n, say = s => ev.push({ t: 'msg', s });
  if (d.all) { say(`You scattered the ${nm}.`); let n = 0; for (const x of B.me) if (x.hp <= 0) { x.hp = Math.max(1, Math.floor(x.max * d.all)); x.out = 0; x.status = ''; x.tox = 0; x.slp = 0; x.sg = Z8(); x.v = {}; n++; } say(n === 1 ? 'One Pokémon is back on its feet!' : `${n} Pokémon are back on their feet!`); B.bag = Math.max(0, (B.bag || 0) - 1); return; }
  say(`You used ${/^[AEIOU]/.test(nm) ? 'an' : 'a'} ${nm} on ${b.name}.`);
  if (d.rev) { b.hp = Math.max(1, Math.floor(b.max * d.rev)); b.out = 0; b.status = ''; b.tox = 0; b.slp = 0; b.sg = Z8(); b.v = {}; say(`${b.name} is back on its feet!`); }
  else if (d.cure) { b.status = ''; b.tox = 0; b.slp = 0; b.v.conf = 0; if (on) ev.push({ t: 'status', side: 'me', st: '' }); say(`${b.name} is healthy again.`); }
  else { const h = Math.min(b.max - b.hp, d.hp); b.hp += h; if (on) ev.push({ t: 'heal', side: 'me', hp: b.hp }); say(`${b.name} recovered ${h} HP.`); }
  if (k === 'maxrev' && B.raid) B.mr = (B.mr || 0) + 1;
  B.bag = Math.max(0, (B.bag || 0) - 1);
}
/* Resten av runden etter at angrepene i køen q er gjort. Bytter spilleren ut midt i runden (U-turn, Volt Switch, Baton Pass),
   stopper runden her til den nye er valgt (B.need = 2), og sendIn gjør resten. Motstanderen velger selv og runden går videre. */
function runQueue(B, q, ev) {
  while (q.length) {
    const [s, k, who, ord] = q.shift();
    if (B.over || who.hp <= 0 || act(B, s) !== who) continue;
    useMove(B, s, k, ev, ord); B.moved[s] = 1; settle(B, ev); if (s === 'foe') sigCheck(B, ev);
    if (B.pivot) {
      const side = B.pivot; B.pivot = null;
      if (!B.over && act(B, side).hp > 0) {
        if (side === 'me') { if (!B.pass) ev.push({ t: 'msg', s: `${act(B, 'me').name} comes back to you!`, hold: 500 }); B.rest = q; B.need = 2; return false; }
        const c = B.foe.map((x, i) => i).filter(i => i !== B.b && B.foe[i].hp > 0), t = B.me[B.a];
        if (c.length) { let best = c[0], bs = -9; if (kiOn(B)) best = kiPick(B, c); else for (const i of c) { const f = B.foe[i], sc = bestDmg(B, f, t) / Math.max(1, t.hp) - bestDmg(B, t, f) / f.hp; if (sc > bs) { bs = sc; best = i; } } swapTo(B, 'foe', best, ev); B.aiSw = B.turn; }
      } else B.pass = null;
    }
  }
  return true;
}
function runTurn(B, a) {
  const ev = []; B.turn++; GRAV = B.grav || 0; WILD = !!B.tr.wild;
  B.me[B.a].seen = 1;
  const fa = aiAct(B);
  /* Vanen til spilleren (til aiCover): hvor ofte den bytter ut en som er truet. Telles når treneren ser en på benken som tåler angrepet,
     og når spilleren faktisk bytter. */
  if (aiIq(B) > 0) { const sp = aiSpot(B); if (sp && (sp.i >= 0 || a.t === 'switch')) { const H = B.hab || (B.hab = { n: 0, sw: 0 }); H.n++; if (a.t === 'switch') H.sw++; } }
  /* Hvor mye du har byttet den siste tiden (steg 7.0, raidbossens hjerne): 1 for hvert bytte, halvert hver runde. */
  B.swr = (B.swr || 0) * 0.5 + (a.t === 'switch' ? 1 : 0);
  /* Hva hver side har tenkt å gjøre denne runden: angrepets nummer, -1 for Struggle og -2 for alt annet (bytte, gjenstand). */
  const idx = (b, k) => b.v.rech ? -2 : k >= 0 && b.mv[k] ? b.mv[b.v.enc ? b.v.enc.k : k].i : -1;   /* mek2 H1b: den som hviler, har ikke tenkt å angripe */
  B.intent = { me: a.t === 'move' ? idx(B.me[B.a], a.k) : -2, foe: fa.t === 'move' ? idx(B.foe[B.b], fa.k) : -2 }; B.moved = { me: 0, foe: 0 }; B.pivot = null; B.rest = null;
  if (a.t === 'item') useItem(B, a.k, a.i, ev);
  /* Pursuit: bytter målet ut denne runden, rekker Pursuit å slå først, og da med dobbel styrke. */
  const isPur = (b, k) => k >= 0 && !!b.mv[k] && !b.v.rech && MOVES[b.mv[b.v.enc ? b.v.enc.k : k].i][0] === 'Pursuit', pur = (sd, k) => { B.pursuit = 1; useMove(B, sd, k, ev, 0); B.pursuit = 0; B.moved[sd] = 1; settle(B, ev); };
  const purF = a.t === 'switch' && fa.t === 'move' && isPur(B.foe[B.b], fa.k), purM = fa.t === 'switch' && a.t === 'move' && isPur(B.me[B.a], a.k);
  if (purF) pur('foe', fa.k);
  if (purM) pur('me', a.k);
  if (a.t === 'switch' && !B.over && B.me[B.a].hp > 0) swapTo(B, 'me', a.i, ev);
  if (fa.t === 'switch' && !B.over && B.foe[B.b].hp > 0) { swapTo(B, 'foe', fa.i, ev); B.aiSw = B.turn; }
  /* Mega Evolution kommer før angrepene, så farten i denne runden er den nye. Motstanderen gjør det så snart den som kan, skal angripe
     (ikke de ville i raid: de forvandles i raseri, se raidField). */
  if (!B.over) { if (a.t === 'move' && a.mega) megaEvolve(B, 'me', ev); if (fa.t === 'move' && !B.tr.wild) megaEvolve(B, 'foe', ev); }
  const q = [];
  if (a.t === 'move' && !purM) q.push(['me', a.k, B.me[B.a]]);
  if (fa.t === 'move' && !purF) q.push(['foe', fa.k, B.foe[B.b]]);
  if (q.length === 2) {
    const pr = ([, k, b]) => b.v.rech ? 0 : k >= 0 && b.mv[k] ? MOVES[b.mv[k].i][5] + (MOVES[b.mv[k].i][4] === 0 && ab(b) === 'prankster' ? 1 : 0) : 0, pa = pr(q[0]), pb = pr(q[1]), sa = spdB(B, q[0][2]), sb = spdB(B, q[1][2]);
    const first = pa !== pb ? pa > pb : sa !== sb ? (sa > sb) !== !!B.troom : Math.random() < 0.5;
    if (!first) q.reverse();
  }
  q.forEach((x, n) => x.push(q.length === 2 ? n : 1));
  if (!runQueue(B, q, ev)) return ev;
  if (typeof raidMekX === 'function') raidMekX(B, ev);   /* v2-kamp: Dialga sin ekstra handling når tiden stopper */
  bigAgain(B, ev);
  if (!B.over) endTurn(B, ev);
  afterTurn(B, ev);
  return ev;
}
/* Ny motstander kommer når runden er ferdig. Besvimer din, velger du selv (B.need). */
function afterTurn(B, ev) {
  for (let g = 0; g < 8 && !B.over && B.foe[B.b].hp <= 0; g++) sendOut(B, 'foe', aiNext(B), ev);
  B.need = !B.over && B.me[B.a].hp <= 0 ? 1 : 0;
}
/* Spilleren har valgt hvem som kommer inn: etter en besvimelse, eller midt i runden etter U-turn og lignende (da gjøres resten av runden etterpå). */
function sendIn(B, i) {
  const ev = []; GRAV = B.grav || 0; WILD = !!B.tr.wild;
  if (B.need === 2) {
    const q = B.rest || []; B.rest = null; B.need = 0;
    if (i !== B.a && B.me[i] && B.me[i].hp > 0) swapTo(B, 'me', i, ev); else B.pass = null;
    if (!runQueue(B, q, ev)) return ev;
    if (typeof raidMekX === 'function') raidMekX(B, ev);   /* v2-kamp: Dialga sin ekstra handling når tiden stopper */
  bigAgain(B, ev);
    if (!B.over) endTurn(B, ev);
    afterTurn(B, ev);
    return ev;
  }
  sendOut(B, 'me', i, ev); afterTurn(B, ev); return ev;
}
