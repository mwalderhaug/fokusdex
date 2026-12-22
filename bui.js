'use strict';
/* Fokusdex – kampskjermene: kortene på forsiden, oppstilling før kampen, selve kampen, oppgjøret etterpå, Battle Frontier og demoen.
   Reglene ligger i battle.js og league.js, effektene i bfx.js. */

const BT = { B: null, busy: false, v: null, menu: 'main', res: null, ty: 0, tap: null, lead: 0, fsel: [], tp: null, tg: null, fs: null };
/* Farten i kampene: vanlig fart er satt opp en fjerdedel etter tilbakemelding om at angrepene gikk for sakte, og FAST er litt over det dobbelte.
   FXSLOW er bare til testing: et tall under 1 spiller alt i sakte film. */
/* Farten i kamp. FAST er godt over det dobbelte. Lydene følger med: de innebygde krympes (SFXT), og pakkens spilles litt raskere og kuttes
   når animasjonen er over, så ingen lyd henger igjen inn i neste trekk. */
/* B.pace = en kamp med sin egen fart, uansett hva spilleren har valgt (klippet i traileren, show.js). B.quick = meldingene går som med FAST.
   RAID I VANLIG FART (rf1, Jazz 26.11): alle kamper mot legendariske (B.raid fra raidBattle: dagens raid, pakke-raidene, Dark/Shadow Mewtwo i begge fasene og
   raidene etter Cynthia og Ghetsis, også i Sandbox og når kampen hentes fram igjen) går i vanlig fart (PACEN), uansett FAST. Lydene følger (bFast, sfxTrim i pack.js). */
const PACEN = 1.25, raidPace = () => !!(BT.B && BT.B.raid && !BT.B.pace);
/* NØKKELEN TIL KAMPMOTOREN I v2 (v2-kamp, 15.12): kam = kameraet under angrepene (2 = ett rolig kamera, 1 = som i steg 7), flyt = meldingene om boost og
   status (2 = raskt i bildet, 1 = som før). Det gamle kan vises med localStorage 'fokusdex.kamv' = 'kam=1,flyt=1' (eller KAMV.kam = 1 i konsollen). */
const KAMV = (() => { const o = { kam: 2, flyt: 2 }; try { const q = localStorage.getItem('fokusdex.kamv'); if (q) q.split(',').forEach(p => { const [a, b] = p.split('='); if (a in o && b !== '' && !isNaN(+b)) o[a] = +b; }); } catch (_) {} return o; })();
const bPace = () => (BT.B && (BT.B.pace || (BT.B.raid ? PACEN : 0))) || 0, bFast = () => (bPace() ? !!BT.B.quick : !!S.bfast);
const spdF = () => (bPace() || (S.bfast ? 2.6 : PACEN)) * (window.FXSLOW || 1);
const ftap = () => (MIXOLD ? sfx.tap : sfx.btick)();   /* lyd1: Skip og Continue i filmene får den myke ticken */
const sfxFast = () => (bFast() && BT.B && document.getElementById('arena') ? { rate: 1.22, max: 0.9 } : null);
const bwait = ms => new Promise(r => setTimeout(r, ms / spdF()));
/* Hvor mye pynt en klasse får i kort og lister: vanlig trener, boss, toppboss, og de tre sjeldne som har hver sin stil:
   de onde lederne (mørkt og rødt), mesterne (hver sin farge) og de aller største (gull, bare klasse 9). */
const TIER = k => k === 'supreme' || k === 'legend' ? 'ultra' : k === 'champ' ? 'champ' : k === 'evilboss' ? 'evil' : k === 'trainer' ? 'reg' : k === 'gym' || k === 'evilteam' || k === 'brain' || k === 'warden' ? 'boss' : 'top';
const RARE = { evilboss: 'rare boss', champ: 'very rare boss', supreme: 'ultra rare boss', legend: 'legendary' };
const kst = tr => tr.cc ? ` style="--cc:${tr.cc}"` : '';
/* Hva hver klasse gir (vises før kampen) og hva den er (vises i demoen). */
const REW = { trainer: 'coins and a ball, sometimes a Potion, an encounter or a Rare Candy', gym: 'Rare Candy, Great Balls, a Super Potion and an encounter of their type', evilteam: 'Great Balls, stolen coins and an encounter', eviladmin: 'Ultra Balls, two encounters, maybe an evolution stone',
  e4: 'Rare Candy, a Hyper Potion and two rare encounters', rival: '2 Rare Candy, a Revive, an Egg and two encounters', evilboss: '3 Rare Candy, three rare encounters, maybe a pseudo-legendary or a Mega Stone', champ: 'the Mega Ring the first time, often a Mega Stone, 4 Rare Candy, a Max Revive and a pseudo-legendary encounter. Now and then a rare prize on top',
  supreme: 'a Mega Stone, a legendary and a pseudo-legendary encounter, 6 Rare Candy and a Shiny Charm. Often a rare prize on top' };
const LABD = { trainer: 'Regular trainers', gym: 'Gym bosses', evilteam: 'Grunts and members', eviladmin: 'Second in command of the evil teams', e4: 'The Pokémon League', rival: 'Rivals', evilboss: 'Leaders of the evil teams', champ: 'Regional champions', supreme: 'Iconic, extreme boss battles' };
/* ptx1 (polish 15.12): står tittelens første ord alt i navnet (Shadow Pokémon og Shadow Mewtwo), sies det bare én gang («Shadow Mewtwo»), så navnepillen ikke går utenfor. */
const who = tr => (tr.title && String(tr.n || '').indexOf(String(tr.title).split(' ')[0] + ' ') !== 0 ? tr.title + ' ' : '') + tr.n;
/* Trenerbildene hentes fra Showdown når appen brukes. Finnes ikke bildet, prøves neste navn, og til slutt vises en silhuett. */
const TSP = 'https://play.pokemonshowdown.com/sprites/trainers/';
const tsprite = (img, cls) => { if (img && img.slice(0, 3) === 'nf:') return `<span class="tsb ok nfw ${cls || ''}">${nfWarden(+img.slice(3))}</span>`; const l = img.split('|'), pk = l.map(x => PACK.portrait(x)).find(Boolean); if (pk) return `<span class="tsb ok ${cls || ''}"><img alt="" src="${pk}"></span>`; return `<span class="tsb ${cls || ''}"><img alt="" src="${TSP}${l[0]}.png" data-f="${l.slice(1).join('|')}" onload="this.parentNode.classList.add('ok')" onerror="tsErr(this)"></span>`; };
window.tsErr = img => { const f = (img.dataset.f || '').split('|').filter(Boolean); if (f.length) { img.dataset.f = f.slice(1).join('|'); img.src = TSP + f[0] + '.png'; } else img.remove(); };
/* Lydene i kamp når pakken ikke har egne. Tre tydelig forskjellige treff: supereffektivt (dypt drønn, skarpt smell og en lys klang som henger igjen),
   vanlig (et kort, tørt smekk) og lite effektivt (et dempet dunk). */
const BSFX = {
  swing: () => { noise(0, 0.14, 0.05, 900, 3200); },
  beam: () => { tone(900, 0, 0.28, 0.035, 'sawtooth', 2400); noise(0.05, 0.22, 0.025, 4000, 1500); },
  aura: () => { tone(520, 0, 0.3, 0.03, 'triangle', 1040); },
  hit: () => { noise(0, 0.09, 0.11, 1900, 420); tone(160, 0, 0.12, 0.09, 'square', 72); tone(92, 0.01, 0.1, 0.05, 'sine', 52); },
  hitS: () => { tone(120, 0, 0.34, 0.15, 'sine', 38); noise(0, 0.16, 0.17, 5200, 600); noise(0.07, 0.22, 0.1, 2400, 240); tone(1560, 0.015, 0.24, 0.05, 'square', 420); tone(2090, 0.03, 0.2, 0.03, 'sawtooth', 700); tone(72, 0.1, 0.32, 0.08, 'triangle', 34); },
  hitW: () => { noise(0, 0.06, 0.035, 520, 260); tone(124, 0, 0.07, 0.035, 'sine', 96); },
  crit: () => { if (!MIXOLD) { tone(659, 0, 0.09, 0.04, 'triangle'); tone(880, 0.05, 0.16, 0.03, 'triangle'); return; } tone(2637, 0, 0.09, 0.04, 'square'); tone(3520, 0.05, 0.16, 0.03, 'square'); },   /* lyd3 (R16): to oktaver ned, trekant */
  /* Oppladningen før angrepet: en tone som stiger. Sterkere angrep lader lenger og lysere. */
  charge: (tier, cls) => { const d = 0.26 + tier * 0.11; if (cls === 2) { tone(220, 0, d, 0.025 + tier * 0.006, 'sawtooth', 880 + tier * 220); tone(330, 0, d, 0.015, 'triangle', 1320 + tier * 300); } else if (cls === 1) { noise(0, d, 0.03 + tier * 0.008, 300, 1400 + tier * 300); tone(90, 0, d, 0.03, 'triangle', 150 + tier * 30); } else tone(520, 0, d, 0.02, 'triangle', 780); },
  /* Lyden til selve angrepet, etter hva slags bevegelse det har (samme inndeling som de kodetegnede animasjonene). */
  mv: (k, tier, ty) => {
    const t = tier || 0;
    switch (k) {
      case 'punch': noise(0, 0.12, 0.06, 500, 2400); tone(200, 0.02, 0.1, 0.03, 'square', 120); break;
      case 'slash': for (let i = 0; i < (t >= 2 ? 3 : 2); i++) noise(0.1 + i * 0.12, 0.09, 0.06, 5200, 1800); break;
      case 'bite': noise(0.12, 0.05, 0.08, 3000, 1200); tone(900, 0.13, 0.04, 0.04, 'square', 300); break;
      case 'jab': for (let i = 0; i < 2 + t; i++) noise(0.05 + i * 0.07, 0.05, 0.06, 3600, 1500); break;
      case 'needle': for (let i = 0; i < 4 + t * 2; i++) tone(1800 - i * 60, i * 0.055, 0.04, 0.025, 'square', 900); break;
      case 'ball': noise(0, 0.3, 0.04, 800, 2200); tone(300, 0, 0.32, 0.025, 'triangle', 620); break;
      case 'beam': { const d = 0.42 + t * 0.13; tone(900, 0, d, 0.035 + t * 0.006, 'sawtooth', 2400); tone(450, 0, d, 0.03, 'square', 620); noise(0.03, d, 0.03 + t * 0.008, 4000, 1500); break; }
      case 'stream': { const d = 0.5 + t * 0.11; noise(0, d, 0.05 + t * 0.008, ty === 10 ? 1200 : ty === 14 ? 5200 : 2200, ty === 9 || ty === 15 ? 700 : 2600); break; }
      case 'bolt': for (let i = 0; i < 2 + (t >= 2 ? 1 : 0) + (t >= 3 ? 1 : 0); i++) { noise(0.06 + i * 0.14, 0.1, 0.1, 6000, 900); tone(140, 0.06 + i * 0.14, 0.12, 0.06, 'sawtooth', 50); } break;
      case 'fall': for (let i = 0; i < 5 + t * 2; i++) { noise(0.17 + i * 0.08, 0.07, 0.06, 700, 240); tone(110, 0.17 + i * 0.08, 0.07, 0.04, 'square', 60); } break;
      case 'quake': { const d = 0.72 + t * 0.17; noise(0, d, 0.12, 160, 70); tone(52, 0, d, 0.1, 'sawtooth', 34); tone(104, 0.05, d, 0.05, 'square', 60); break; }
      case 'wave': noise(0, 0.8, 0.07, 500, 2600); noise(0.3, 0.5, 0.05, 2600, 600); break;
      case 'psy': for (let i = 0; i < 3 + t; i++) tone(700 + i * 90, i * 0.13, 0.16, 0.03, 'sine', 1400 - i * 60); break;
      case 'drain': for (let i = 0; i < 6; i++) tone(1200 - i * 110, 0.1 + i * 0.07, 0.07, 0.025, 'triangle'); break;
      case 'sound': tone(220, 0, 0.5, 0.05, 'sawtooth', 160); tone(331, 0.05, 0.45, 0.03, 'square', 250); break;
      case 'powder': noise(0, 0.7, 0.025, 5200, 3600); break;
      case 'buff': [392, 523, 659, 784].forEach((f, i) => tone(f, i * 0.07, 0.14, 0.03, 'triangle')); break;
      case 'heal': [659, 784, 988, 1319].forEach((f, i) => tone(f, i * 0.08, 0.14, 0.03, 'triangle')); break;
      case 'shield': tone(1320, 0, 0.3, 0.035, 'triangle', 1760); tone(880, 0.12, 0.3, 0.025, 'sine'); break;
      case 'weather': noise(0, 0.9, 0.05, 900, 3000); break;
      case 'boom': noise(0, 0.9, 0.2, 900, 60); tone(90, 0, 0.9, 0.16, 'sine', 30); noise(0.05, 0.4, 0.12, 4000, 300); break;
      case 'roll': noise(0, 0.38, 0.06, 240, 500); tone(70, 0, 0.38, 0.05, 'square', 110); break;
      case 'seed': [520, 620, 720].forEach((f, i) => tone(f, i * 0.1, 0.1, 0.03, 'triangle', f + 240)); break;
      case 'wind': noise(0, 0.7, 0.06, 500, 2400); noise(0.2, 0.5, 0.04, 2400, 700); break;
      case 'wisp': tone(600, 0, 0.5, 0.03, 'sine', 900); tone(605, 0.1, 0.4, 0.02, 'sine', 300); break;
      case 'hazard': for (let i = 0; i < 5; i++) tone(1400 + i * 100, i * 0.05, 0.05, 0.02, 'square'); break;
      default: noise(0, 0.14, 0.06, 700, 3000);
    }
  },
  faint: () => { tone(520, 0, 0.5, 0.05, 'square', 90); noise(0.25, 0.3, 0.04, 900, 200); },
  up: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.05, 0.07, 0.035)),
  down: () => [784, 659, 523, 392].forEach((f, i) => tone(f, i * 0.05, 0.07, 0.035)),
  /* Cutscenene i 3D (Jazz 18.11: «taggene opp må få en passende lydeffekt på hver tagg»): rise = forvarselet mens han løfter armene (d sekunder), slam = slaget i bakken,
     Taggene selv og Primal-forvandlingen: C3SND under (runde 8). */
  rise: d => { tone(42, 0, d, 0.13, 'sawtooth', 110); tone(63, d * 0.3, d * 0.7, 0.07, 'square', 190); noise(d * 0.2, d * 0.8, 0.1, 240, 1500); },
  slam: () => { noise(0, 0.9, 0.3, 700, 60); tone(84, 0, 0.8, 0.3, 'sine', 30); tone(126, 0.02, 0.35, 0.14, 'sawtooth', 44); noise(0.03, 0.3, 0.15, 3600, 400); },
  beat: () => { tone(58, 0, 0.16, 0.12, 'sine', 40); tone(52, 0.24, 0.2, 0.1, 'sine', 36); },
  dread: () => { noise(0, 1.3, 0.07, 140, 60); tone(46, 0, 1.3, 0.07, 'sawtooth', 30); },
  /* Mega Evolution: lyset samler seg (stigende toner), og så slipper det. megaArm = knappen slås på. */
  mega: () => { [523, 659, 784, 1047, 1319, 1568].forEach((f, i) => tone(f, i * 0.17, 0.24, 0.035, 'triangle', f * 1.5)); noise(0, 1.1, 0.03, 600, 6000); tone(2093, 1.13, 0.5, 0.05, 'square'); tone(1047, 1.13, 0.7, 0.05, 'triangle'); noise(1.12, 0.45, 0.07, 5000, 700); },
  megaArm: () => { tone(1175, 0, 0.08, 0.035, 'square'); tone(1760, 0.07, 0.14, 0.035, 'square'); },
  ail: () => { tone(300, 0, 0.12, 0.04, 'sawtooth', 220); tone(260, 0.14, 0.14, 0.04, 'sawtooth', 180); },
  heal: () => [659, 784, 988, 1319].forEach((f, i) => tone(f, i * 0.06, 0.1, 0.03, 'triangle')),
  ball: () => { noise(0, 0.1, 0.05, 1500, 3500); tone(700, 0.05, 0.12, 0.04, 'triangle', 1400); },
  recall: () => { tone(1200, 0, 0.18, 0.04, 'triangle', 400); },
  vs: key => { const r = keyRoot(key, 55) * 2; noise(0, 0.5, 0.08, 300, 4000); tone(r, 0, 0.5, 0.07, 'sawtooth', r * 4); tone(r * 8, 0.5, 0.25, 0.06, 'square'); },
  ace: () => { noise(0, 0.9, 0.09, 200, 5000); tone(80, 0, 0.9, 0.08, 'sawtooth', 640); [392, 523, 659, 784, 1047].forEach((f, i) => tone(f, 0.5 + i * 0.07, 0.2, 0.05, 'square')); },
  win: () => [523, 523, 523, 659, 784, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.11, 0.16, 0.05, 'triangle')),
  lose: () => [392, 370, 349, 330, 262].forEach((f, i) => tone(f, i * 0.2, 0.3, 0.05, 'triangle'))
};
/* LYDENE I CUTSCENENE I 3D (raid3c.js, signalene i cues). Pakken først (lydene fra spillene, med tidspunkt, fart og lengde), og en innebygd reserve uten pakken.
   Jazz 18.11 (runde 8): taggene i Precipice Blades var «altfor puslete»: hver tagg et tungt smell med dyp rumling under, sterkere og dypere for hver, og et stort
   smell til slutt. Primal-forvandlingen fikk lyd der krystallen dannes, der den mørkner og tegnet lyser, og der den knuses. Hver gir mønsteret til vibrasjonen (buzz).
   C3SFX: lydene fra pakken, som varmes opp (dekodes) før introen, så de er klare når de trengs (PACK.sfx spiller bare det som er dekodet). */
const C3SFX = ['Rock Blast 1hit', 'Magnitude', 'Self Destruct', 'Rock Smash', 'Power Gem', 'Light Screen', 'Shadow Force', 'Rock Polish', 'Shell Smash', 'Ice Shard'];
const c3p = (n, v, o) => typeof PACK !== 'undefined' && PACK.sfx(n, v, Object.assign({ keep: 1 }, o));
const c3h = i => { const x = Math.sin(i * 127.1 + 0.5) * 43758.5453; return x - Math.floor(x); };
/* Artenes egne lyder (c3/<art>.js legger dem i G3C.snd, og pakkelydene som skal varmes opp, i G3C.sfx): slås opp etter de felles under. */
const c3snd = n => C3SND[n] || (typeof G3C !== 'undefined' && G3C.snd[n]) || null, c3warm = () => C3SFX.concat(typeof G3C !== 'undefined' ? G3C.sfx : []).forEach(n => PACK.warm(n));
const C3SND = {
  /* Én tagg som skyter opp (k 0–1 ut i rekka; de siste er nærmest og størst): et skarpt, tungt smell (pakken: Rock Blast, dypere og sterkere for hver) og et dypt
     dunk under. Den siste får det store smellet (blast). */
  spike: k => { k = Math.max(0, Math.min(1, k || 0));
    /* Hvert smell er kort (rundt 0,15 s), så taggene høres hver for seg over rumlingen, og fra den første til den siste 7 dB sterkere og dypere. Holdt under
       begrenseren i lydgrafen (over rundt −8 dBFS blir alle like sterke): fra rundt −13 til −9 dBFS, og det store smellet til slutt mot taket, lenger og dypere. Målt med lufs_slag.py. */
    const g = Math.pow(10, k * 7 / 20);
    if (!c3p('Rock Blast 1hit', 0.27 * g, { rate: 1 - 0.22 * k, len: 0.1 + 0.05 * k, fade: 0.08, trim: 1 })) { noise(0, 0.06, 0.3 * g, 4200 - 1600 * k, 1100); noise(0.008, 0.16 + 0.05 * k, 0.33 * g, 1500 - 500 * k, 160); tone(230 - 90 * k, 0, 0.1, 0.1 * g, 'square', 70); }
    tone(112 - 46 * k, 0, 0.22 + 0.1 * k, 0.08 + 0.14 * k, 'sine', 36); noise(0, 0.16 + 0.06 * k, 0.13 * g, 700, 110);
    if (k >= 1) C3SND.blast(); return k >= 1 ? [120, 40, 260] : [30 + Math.round(40 * k)]; },
  /* Rumlingen under hele rekka, fra slaget til etter den siste taggen (d sekunder): jordskjelvet fra pakken lagt dypere (Magnitude), og et dypt drønn som vokser. */
  quake: d => { d = d || 1.6; if (!c3p('Magnitude', 0.42, { rate: 0.8, len: d, trim: 1 })) { swellN(0, d, 0.16, 260, 70, 0.08); swellN(0.2, d - 0.2, 0.12, 140, 50, 0.5); }
    tone(41, 0, d + 0.4, 0.16, 'sine', 31); swell(58, 0, d * 0.75, 0.07, 'sine', 44); swellN(0, d * 0.75, 0.08, 90, 160); return [20, 40, 20, 40, 20, 40, 20, 40]; },
  /* Slaget i bakken før taggene: litt svakere enn i resten av kampen, så rekka kan bygge seg opp fra det (den gamle slam var like sterk som den siste taggen). */
  slam: () => { noise(0, 0.6, 0.17, 700, 60); tone(84, 0, 0.7, 0.18, 'sine', 30); tone(126, 0.02, 0.3, 0.08, 'sawtooth', 44); noise(0.03, 0.25, 0.09, 3600, 400); return [90, 60, 240]; },
  /* Det store smellet til slutt (den siste taggen, rett foran linsa): eksplosjonen fra pakken (Self Destruct), et dypt fall i bassen og et skarpt knall på toppen. */
  blast: () => { if (!c3p('Self Destruct', 1, { off: 1.02, len: 1.8 })) BSFX.mv('boom', 3); c3p('Rock Smash', 1, { rate: 0.75, len: 1.3, trim: 1 });
    tone(74, 0, 1.7, 0.4, 'sine', 24); swellN(0, 1.5, 0.3, 760, 40, 0.02); noise(0.004, 0.3, 0.22, 5200, 700); return [120, 40, 300]; },
  /* Primal: lyset samler seg om ham (0 til d, der krystallen står): det stiger og glitrer (pakken: Power Gem, lagt så glitringen treffer d). */
  gather: d => { d = d || 1.75; if (!c3p('Power Gem', 0.85, { at: Math.max(0, d - 1.66) })) { swellN(0, d, 0.26, 900, 7000); swell(523, d * 0.4, d * 0.6, 0.08, 'triangle', 1568); }
    swell(220, 0, d, 0.035, 'triangle', 660); swell(55, 0, d, 0.08, 'sine', 82); return [20, 60, 20, 60, 20, 60]; },
  /* Krystallen står der (ut av lyset) og faller på plass: en klang av krystall (pakken: Light Screen) og et lite dunk når den lander. */
  gem: () => { const pk = c3p('Light Screen', 0.85, { len: 1.1, trim: 1 }); if (!pk) noise(0, 0.5, 0.14, 6000, 9000);
    [1568, 2349, 3136, 4699].forEach((f, i) => tone(f, i * 0.008, 1.3 - i * 0.22, (0.045 - i * 0.008) * (pk ? 1 : 1.8), i % 2 ? 'sine' : 'triangle'));
    tone(140, 0.14, 0.28, 0.16, 'sine', 62); noise(0.14, 0.14, 0.09, 1400, 300); return [50, 40, 90]; },
  /* Den mørkner (d sekunder): et mørkt drag nedover (pakken: Shadow Force) og en lav drone. */
  dark: d => { d = d || 0.8; if (!c3p('Shadow Force', 0.85, { off: 0.72, len: d + 0.5 })) { swellN(0, d + 0.2, 0.34, 2200, 180, 0.3); tone(196, 0, d + 0.3, 0.06, 'sawtooth', 62); }
    tone(330, 0, d + 0.4, 0.05, 'sawtooth', 82); tone(55, 0, d + 0.8, 0.14, 'sine', 41); return [30, 80, 30, 80]; },
  /* Tegnet tennes: en dyp gongong og et lyst glimt (pakken: Rock Polish). */
  sign: () => { if (!c3p('Rock Polish', 0.8, { off: 0.62, len: 0.95 })) { tone(1760, 0, 0.7, 0.04, 'triangle'); tone(2637, 0.02, 0.6, 0.03, 'sine'); }
    tone(55, 0, 2.3, 0.22, 'sine', 52); tone(110, 0, 1.9, 0.13, 'sine', 108); tone(165, 0, 1.4, 0.07, 'triangle', 162); tone(277, 0.01, 1.1, 0.04, 'sine', 274); noise(0, 0.26, 0.1, 2400, 7200); return [80, 40, 200]; },
  /* Sprekkene brer seg (d sekunder til den knuses): knitring som tetner, og en spenning som stiger. */
  crack: d => { d = d || 1.1; for (let i = 0; i < 16; i++) { const u = 1 - Math.pow(1 - i / 15, 1.7), a = u * (d - 0.05); noise(a, 0.035, 0.08 + 0.1 * u, 5200 + 1800 * c3h(i), 2400); tone(2200 + 1600 * c3h(i + 40), a, 0.025, 0.035 + 0.025 * u, 'square'); }
    swellN(0, d, 0.16, 500, 3600); swell(98, 0, d, 0.08, 'sawtooth', 196); return [15, 50, 15, 40, 15, 30, 15, 20, 15]; },
  /* Oppladningen før brølet (d sekunder, runde 9): en dyp rumling som stiger (pakken: Magnitude, lagt dypt) og en knurring som vokser mot brølet. */
  charge: d => { d = d || 1.1; if (!c3p('Magnitude', 0.35, { rate: 0.7, len: d, trim: 1 })) swellN(0, d, 0.2, 90, 420); swell(46, 0, d, 0.12, 'sine', 72); swell(110, d * 0.3, d * 0.7, 0.05, 'sawtooth', 196); swellN(d * 0.4, d * 0.6, 0.08, 300, 1400); return [20, 50, 20, 40, 20, 30, 20, 20, 20]; },
  /* Den knuses: et knus av krystall (pakken: Shell Smash), skår som klirrer etterpå (Ice Shard), og et dypt drønn under. */
  shatter: () => { if (!c3p('Shell Smash', 1, { off: 1.12, len: 1.1 })) { noise(0, 0.38, 0.55, 7200, 2400); noise(0.02, 0.6, 0.3, 3000, 900); }
    if (!c3p('Ice Shard', 0.75, { at: 0.06, off: 0.6, len: 1.9 })) for (let i = 0; i < 18; i++) tone(2800 + 4200 * c3h(i + 9), 0.06 + 0.95 * c3h(i + 77) * c3h(i + 3), 0.09, 0.05 * (1 - i / 22), i % 3 ? 'sine' : 'triangle');
    tone(66, 0, 1.3, 0.3, 'sine', 27); swellN(0, 1.1, 0.24, 900, 60, 0.02); return [120, 40, 90, 40, 260]; },
};
/* I FAST krympes de innebygde kamplydene like mye som animasjonene, så ingen lyd henger igjen inn i neste trekk. Seier, tap og de store
   øyeblikkene (Mega Evolution, introer) spilles som de er. */
{ const KEEP = new Set(['win', 'lose', 'dread', 'mega', 'megaArm', 'vs', 'ace', 'beat']);
  for (const k of Object.keys(BSFX)) { if (KEEP.has(k)) continue; const f = BSFX[k]; BSFX[k] = (...a) => { const o = SFXT; SFXT = sfxFast() ? 0.58 : 1; try { return f(...a); } finally { SFXT = o; } }; } }
/* Den episke introen til de sjeldne bossene (klasse 7 til 9), laget med lyd-API-et og uten lydfiler: en dyp drone som vokser, krigstrommer som tetner,
   et kor som stiger, et sus som bygger seg opp, og et drønn i det bossen viser seg. Da toner kamplåta inn over etterklangen.
   kind: 'evil' (mørk og skjev, med hjerteslag), 'champ' (staselig) eller 'ultra' (størst, med fanfare). T = sekunder fram til drønnet.
   bare = bare drønnet (når pakken har sin egen intro til bossen). Gir en funksjon som stopper lyden. */
/* Grunntonen til introen: tonikaen i kamplåta som følger (tonearten står i pakken), lagt nede i bassen (55–104 Hz). Uten kjent toneart brukes def. */
const keyRoot = (key, def) => key ? 55 * Math.pow(2, ((key[0] + 3) % 12) / 12) : def;
/* key = tonearten til kamplåta ([tonika, 0 moll / 1 dur / 2 uviss]): introen går i samme toneart, så drønnet glir rett over i låta.
   Er den ikke sikkert i moll, spilles akkordene uten ters (bare grunntone og kvint), som passer til begge. */
function epicIntro(kind, T, bare, key) {
  const m = S.sound ? out() : null; if (!m) return () => {};
  try {
    const a = AC, t0 = a.currentTime + 0.04, tE = t0 + T, bus = a.createGain(), cmp = a.createDynamicsCompressor(), evil = kind === 'evil', ultra = kind === 'ultra', root = keyRoot(key, evil ? 61.74 : 73.42), th = !key || key[1] === 0;
    bus.gain.value = 0.9; bus.connect(cmp); cmp.connect(m);
    const osc = (type, f, t1, t2, dest) => { const o = a.createOscillator(), g = a.createGain(); o.type = type; o.frequency.setValueAtTime(f, t1); g.gain.setValueAtTime(0.0001, t1); o.connect(g); g.connect(dest || bus); o.start(t1); o.stop(t2 + 0.1); return { o, g }; };
    const nb = a.createBuffer(1, a.sampleRate, a.sampleRate), ch = nb.getChannelData(0); for (let i = 0; i < ch.length; i++) ch[i] = Math.random() * 2 - 1;
    const hiss = (type, f1, f2, t1, t2, q) => { const s = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain(); s.buffer = nb; s.loop = true; f.type = type; f.Q.value = q || 1; f.frequency.setValueAtTime(f1, t1); f.frequency.exponentialRampToValueAtTime(f2, t2); g.gain.setValueAtTime(0.0001, t1); s.connect(f); f.connect(g); g.connect(bus); s.start(t1); s.stop(t2 + 0.1); return g; };
    if (!bare) {
      /* Dronen: sagtenner gjennom et filter som åpner seg. */
      const lp = a.createBiquadFilter(); lp.type = 'lowpass'; lp.Q.value = 0.8; lp.frequency.setValueAtTime(180, t0); lp.frequency.exponentialRampToValueAtTime(evil ? 1500 : 2600, tE); lp.connect(bus);
      for (const [mul, det, v] of [[1, 0, 0.1], [2, 6, 0.08], [evil ? 2.828 : 3, -5, 0.05], [4, 3, 0.03]]) { const x = osc('sawtooth', root * mul, t0, tE, lp); x.o.detune.value = det; x.g.gain.exponentialRampToValueAtTime(v * 0.25, t0 + T * 0.3); x.g.gain.exponentialRampToValueAtTime(v, tE - 0.05); x.g.gain.exponentialRampToValueAtTime(0.0001, tE + 0.08); }
      /* Koret: en akkord som toner inn. Mesterne løftes en tone mot slutten, de onde synker i en skjev klang. */
      (evil ? [1, 1.0595, 1.4142, 2] : ultra ? (th ? [1, 1.189, 1.498, 2, 2.378] : [1, 1.498, 2, 2.997, 4]) : th ? [1, 1.189, 1.498, 2] : [1, 1.498, 2, 2.997]).forEach((r, i) => {
        const f = root * 4 * r, x = osc('triangle', f, t0 + T * 0.22, tE), lfo = a.createOscillator(), lg = a.createGain();
        lfo.frequency.value = 5 + i * 0.4; lg.gain.value = 3 + i; lfo.connect(lg); lg.connect(x.o.frequency); lfo.start(t0); lfo.stop(tE + 0.2);
        x.o.frequency.setValueAtTime(f, tE - T * 0.24); x.o.frequency.exponentialRampToValueAtTime(f * (evil ? 0.944 : 1.1225), tE - 0.02);
        x.g.gain.exponentialRampToValueAtTime(0.03, tE - 0.1); x.g.gain.exponentialRampToValueAtTime(0.0001, tE + 0.1);
      });
      /* Suset som bygger seg opp. */
      const ng = hiss('bandpass', 220, 7000, t0, tE, 1.6); ng.gain.exponentialRampToValueAtTime(0.012, t0 + T * 0.5); ng.gain.exponentialRampToValueAtTime(0.1, tE); ng.gain.exponentialRampToValueAtTime(0.0001, tE + 0.06);
      /* Krigstrommene: tettere og sterkere fram mot drønnet. De onde får dobbeltslag som et hjerte. */
      const drum = (t, v) => { const x = osc('sine', 124, t, t + 0.4); x.o.frequency.exponentialRampToValueAtTime(44, t + 0.24); x.g.gain.exponentialRampToValueAtTime(v, t + 0.012); x.g.gain.exponentialRampToValueAtTime(0.0001, t + 0.36); const y = osc('triangle', 250, t, t + 0.12); y.o.frequency.exponentialRampToValueAtTime(92, t + 0.08); y.g.gain.exponentialRampToValueAtTime(v * 0.6, t + 0.006); y.g.gain.exponentialRampToValueAtTime(0.0001, t + 0.1); };
      const hits = evil ? [0, 0.07, 0.3, 0.37, 0.56, 0.63, 0.76, 0.81, 0.87, 0.91, 0.95, 0.98] : [0, 0.2, 0.4, 0.55, 0.66, 0.75, 0.82, 0.87, 0.91, 0.94, 0.965, 0.985];
      hits.forEach((f, i) => drum(t0 + T * f, 0.1 + 0.2 * (i / hits.length)));
      /* Fanfaren til de aller største: en stigende arpeggio like før drønnet. */
      if (ultra) (th ? [1, 1.189, 1.498, 2, 2.378, 2.997, 4] : [1, 1.335, 1.498, 2, 2.67, 2.997, 4]).forEach((r, i) => { const t = tE - 0.64 + i * 0.085, x = osc('square', root * 8 * r, t, t + 0.2); x.g.gain.exponentialRampToValueAtTime(0.028, t + 0.01); x.g.gain.exponentialRampToValueAtTime(0.0001, t + 0.18); });
    }
    /* Drønnet: dyp tromme, messing som faller, et smell og en cymbal som klinger ut. */
    const bo = osc('sine', 150, tE, tE + 1.6); bo.o.frequency.exponentialRampToValueAtTime(34, tE + 0.9); bo.g.gain.exponentialRampToValueAtTime(0.36, tE + 0.02); bo.g.gain.exponentialRampToValueAtTime(0.0001, tE + 1.5);
    const bl = a.createBiquadFilter(); bl.type = 'lowpass'; bl.frequency.setValueAtTime(1800, tE); bl.frequency.exponentialRampToValueAtTime(260, tE + 1.8); bl.connect(bus);
    for (const [mul, v] of [[1, 0.09], [2, 0.08], [3, 0.055], [evil ? 2.828 : th ? 2.378 : 6, evil || th ? 0.05 : 0.02], [4, 0.035]]) { const x = osc('sawtooth', root * mul, tE, tE + 2.4, bl); x.o.frequency.exponentialRampToValueAtTime(root * mul * 0.985, tE + 2); x.g.gain.exponentialRampToValueAtTime(v, tE + 0.03); x.g.gain.exponentialRampToValueAtTime(v * 0.5, tE + 0.7); x.g.gain.exponentialRampToValueAtTime(0.0001, tE + 2.3); }
    const cr = hiss('lowpass', 2600, 300, tE, tE + 0.5); cr.gain.exponentialRampToValueAtTime(0.2, tE + 0.01); cr.gain.exponentialRampToValueAtTime(0.0001, tE + 0.45);
    const cy = hiss('highpass', 5200, 7000, tE, tE + 2); cy.gain.exponentialRampToValueAtTime(0.07, tE + 0.02); cy.gain.exponentialRampToValueAtTime(0.0001, tE + 1.9);
    return () => { try { const t = a.currentTime; bus.gain.cancelScheduledValues(t); bus.gain.setValueAtTime(bus.gain.value, t); bus.gain.linearRampToValueAtTime(0.0001, t + 0.15); } catch (_) {} };
  } catch (_) { return () => {}; }
}
/* Hvilken innebygd låt som hører til kampen (music.js har sju: én for hver type motstander). Brukes når pakken ikke har en egen låt. */
const MKIND = { gym: 'gym', e4: 'gym', evilteam: 'evil', eviladmin: 'evil', evilboss: 'evil', rival: 'rival', champ: 'champ', supreme: 'champ', brain: 'champ', warden: 'champ', legend: 'legend' };
const musicKey = B => B.tr.nf ? (B.tr.kind === 'warden' ? 'warden' : MKIND[B.tr.kind] || 'night') : MKIND[B.tr.kind] || (B.tr.fr || B.mode === 'fac' || B.mode === 'pwt' ? 'frontier' : 'trainer');
/* Kampmusikken: trenerens egen låt fra ressurspakken hvis den finnes, ellers den innebygde. */
async function battleMusic(B, o) {
  if (dkOn(B) && B.dks && B.dks.ph) return dkMusic(B, o);
  if (kyOn(B)) return kyMusic(B, o);
  return battleMusic0(B, o);
}
async function battleMusic0(B, o) {
  const tk = PACK.trackFor(B);
  if (tk && await PACK.music(tk, o)) return music('');
  if (BT.B !== B || B.over) return;
  PACK.music(''); music(musicKey(B), o);
}
/* Musikken stopper aldri brått: den tones ut. sec = hvor lenge (kort når skjermen byttes, lang etter en kamp). */
const stopMusic = sec => { const f = sec == null ? 0.35 : sec; if (typeof clxEnd === 'function') clxEnd(Math.min(f, 0.4));   /* lyd2: klimakset slippes med uttoningen */ PACK.music('', { out: f }); PACK.stingOut(Math.min(f, 1.2)); if (PACK.seqStop) PACK.seqStop(Math.min(f, 1.2));   /* plyd2 (polish 15.12): bitene i en film med flere låter (PACK.seq) stopper med resten */ music('', { out: f }); };
/* plyd1 (polish 15.12): APPEN LAGT BORT OG HENTET FRAM IGJEN. Låta husker hvor den var (PACK.pos), og kommer tilbake der med en kort inntoning, i stedet for fra 0 med
   full styrke. Står en film eller VS-introen (#ov .lgi, #bwi), har den sin egen låt: kamplåta venter til den er borte, og kommer bare hvis ingenting spiller da. */
function musBack() {
  clearTimeout(BT.mbT); const B = BT.B; if (!B || B.over || document.visibilityState !== 'visible') return;
  if (document.querySelector('#ov .lgi, #bwi')) { BT.mbT = setTimeout(musBack, 400); return; }
  if (!$('#arena') || PACK.track() || (typeof MUSIC !== 'undefined' && MUSIC.playing())) return;
  const m = BT.mpos; BT.mpos = null; const at = m && m.B === B && m.tk && m.tk === PACK.trackFor(B) ? m.p : null;
  battleMusic(B, at != null ? { at, fade: 0.8, from: 0.15 } : { fade: 0.8, from: 0.15 });
}
document.addEventListener('visibilitychange', () => { if (document.visibilityState !== 'visible') { const p = PACK.pos(1); BT.mpos = BT.B && !BT.B.over && p >= 0 ? { B: BT.B, tk: PACK.track(), p } : null; clearTimeout(BT.mbT); dkPause(); kyPause(); stopMusic(0.05); } else musBack(); });

/* ---------- Forsiden ---------- */
const leagueTag = () => { const L = S.lad; return `${divOf().n} · Battle ${L.n + 1}/${LAPN}`; };
/* ---------- Divisjonene på skjermen (steg 7, område 2) ----------
   divBadge = merket (fargen til divisjonen og forbokstaven), divStars = de tre stjernene, divShield = skjoldet. divRow = linja på ligakortet, med opprykksrunden
   i gull. divResEl = det resultatskjermen viser etter et rundeutfall (res.div). divOpens = det som åpnes i en ny divisjon. */
const divBadge = (d, lg) => { if (typeof ligBadge === 'function') return ligBadge(divOf(d).i, { s: lg ? 54 : 28 }); const D0 = divOf(d); return `<span class="dvbg${lg ? ' lg' : ''}" style="--dc:${D0.c}" aria-hidden="true">${D0.n[0]}</span>`; };
const divStars = (n, d) => { if (typeof ligStars === 'function') return ligStars(n, d); const k = dvUpN(d); return `<span class="dvs" role="img" aria-label="${Math.min(n, k)} of ${k} ${k > 1 ? 'stars' : 'star'}">${Array.from({ length: k }, (_, i) => `<i class="${i < n ? 'on' : ''}"></i>`).join('')}</span>`; };   /* div10a: én plass der én runde holder */
const divShield = () => typeof ligShield === 'function' ? ligShield() : `<span class="dvsh" role="img" aria-label="A shield: your next loss at zero stars is free"></span>`;
const divOpp = D0 => D0.i <= 1 ? `Opponents at your level, up to Lv ${D0.hi}` : `Opponents Lv ${D0.lo === D0.hi ? D0.lo : D0.lo + '–' + D0.hi}${D0.xl ? ` +${D0.xl[0]}–${D0.xl[1]}` : ''}`;
const divChampN = () => { const c = divChamp(); return c ? POOL[c.k][c.i][0] : 'the champion'; };
function divRow() {
  const L = S.lad, D0 = divOf(), pro = divPromo();
  return `<div class="dvrow">${divBadge(D0.i)}<span class="sp"><b>${D0.n}</b><span class="sm tn">${D0.i >= DIVN && L.td ? `${L.td} ${L.td > 1 ? 'titles' : 'title'} defended · ` : ''}${divOpp(D0)}</span></span>${divStars(L.ds | 0, D0.i)}${L.dsh ? divShield() : ''}</div>
    <button type="button" class="btn sm2 dvlb" data-a="dladder">The League ladder</button>
    ${pro ? `<p class="sm dvpro">${D0.i >= DIVN ? `Title defense round · the final is ${esc(divChampN())}` : `Promotion round · the final is the ${D0.n} champion`}</p>` : ''}`;
}
/* div11a: hvilke legendariske som åpnes hvor, er en hemmelighet (Jazz 8.12): et trinn der en ny raidklasse, Arceus eller den første sjansen for skyggen
   kommer til, sier bare at legendariske blir mektigere herfra (txt1, Jazz 9.12). */
const divLegNew = d => { const D0 = divOf(d), P = divOf(Math.max(1, (D0.i || 1) - 1)); return (D0.raid || 0) > 1 || !!D0.arc || ((D0.sh || 0) > 0 && !((P.sh || 0) > 0)); };
const divOpens = d => divLegNew(d) ? `<p class="sm">${tl('You can now meet more powerful legendaries.')}</p>` : '';
function divResEl(res) {
  const o = res && res.div; if (!o) return '';
  const D1 = divOf(o.dv), pz = o.prize ? `<p class="sm au">${o.td ? 'Title prize' : 'Promotion prize'}: ${nb(o.prize.coins)} coins, ${o.prize.candy} Rare Candy${o.prize.pk ? ' and ' + aN(PACKS[o.prize.pk].n) : ''}.</p>` : '';
  const purse = o.purse ? `<p class="sm au">Tonight's ${divOf(o.dv0).n} prize: ${nb(o.purse)} coins.</p>` : '';
  if (o.up) return `<div class="card dvres up" style="--dc:${D1.c}"><div class="dvr-h">${divBadge(o.dv, 1)}<div class="sp"><div class="sm">Promoted</div><b class="dvr-n">${D1.n}</b></div>${divStars(o.ds)}${divShield()}</div>
    ${o.pkup ? `<p class="sm au">${esc(o.pkup)}.</p>` : ''}<p class="sm">${o.first ? `Your level cap is now Lv ${o.cap || D1.cap}.${o.lvs ? ` Saved XP gave your Pokémon ${o.lvs} ${o.lvs > 1 ? 'levels' : 'level'}.` : ''}` : 'Back up, with a new shield.'} ${divOpp(D1)}.</p>${pz}${o.first ? divOpens(o.dv) : ''}${purse}</div>`;
  if (o.td) return `<div class="card dvres up" style="--dc:${D1.c}"><div class="dvr-h">${divBadge(o.dv, 1)}<div class="sp"><div class="sm">${D1.n}</div><b class="dvr-n">Title defended</b><span class="sm tn">${o.td} ${o.td > 1 ? 'times' : 'time'}</span></div>${divStars(o.ds)}</div>${pz}${purse}</div>`;
  if (o.down) return `<div class="card dvres down"><div class="dvr-h">${divBadge(o.dv)}<div class="sp"><div class="sm">Back to ${D1.n}</div><b>Your cap stays at Lv ${lvCap()}</b></div>${divStars(o.ds)}</div>${purse}</div>`;
  const msg = o.won ? `+${o.d} ${o.d > 1 ? 'stars: two laps in a row' : 'star'}` : o.sh ? 'Your shield took this loss' : o.floor ? `${D1.n} holds: you stay` : '−1 star';
  return `<div class="card dvres${o.won ? ' win' : ''}"><div class="dvr-h">${divBadge(o.dv)}<div class="sp"><div class="sm">${D1.n}</div><b>${msg}</b></div>${divStars(o.ds)}${o.dsh ? divShield() : ''}</div>${!o.won && divPromo() ? '' : ''}${purse}</div>`;
}
/* Mandagskista: kortet på forsiden når den for forrige uke venter (S.lad.chest), og handlingen som åpner den. */
const divChestCard = () => { if (typeof ligChestCard === 'function') return ligChestCard(); const C = S.lad.chest; return C && C.b ? `<div class="card dvchest" style="--dc:${divOf(C.b).c}"><div class="dvrow">${divBadge(C.b)}<span class="sp"><b>Your weekly chest</b><span class="sm tn">Best division last week: ${divOf(C.b).n}</span></span><button type="button" class="btn gold sm2" data-a="dchest">Open</button></div></div>` : ''; };
/* Stigen (div9d): alle divisjonene med det nye, kveldspremien i dag og raidene, de fire øverst. */
const DVNEW = ['', 'Trainers at your level', 'Evolved teams', 'Better training', 'A berry on the ace', 'Better training', 'Natures and two items', 'The first at Lv 100',
  'Full training, stronger species', 'Tutor moves and smarter tactics', 'Mega on every boss team', 'Two Megas a team', 'Shiny Megas and a legendary', 'Two legendaries, true strength',
  'More true strength', 'Three legendaries'];
function divLadder() {
  const cur = divN(), best = divBest(), sm = smFor('league'), rows = [];
  for (let i = DIVN; i >= 1; i--) {
    const D0 = DIVS[i], purse = Math.round(DVPURSE * divRef(i) * sm), opens = divLegNew(i);
    const lv = D0.lo === D0.hi ? `Lv ${D0.lo}` : `Lv ${D0.lo}–${D0.hi}`, here = i === cur ? '<i class="dvl-t">You are here</i>' : i === cur + 1 ? `<i class="dvl-t nx">Next · promotion prize ${nb(Math.round(DVPROMO * DVPURSE * divRef(i)))}</i>` : '';
    rows.push(`<div class="dvl${i === cur ? ' cur' : ''}${i === cur + 1 ? ' nxt' : ''}${i > best ? ' lk' : ''}" style="--dc:${D0.c}">${divBadge(i)}<span class="sp"><b>${D0.n}</b><span class="sm tn">${lv}${D0.xl ? ` +${D0.xl[0]}–${D0.xl[1]}` : ''} · ${DVNEW[i]}${opens ? ` · ${tl('more powerful legendaries')}` : ''}</span>${here}</span><span class="dvl-p tn">${nb(purse)}</span></div>`);
  }
  const g4 = `<div class="dvl g4"><span class="dvbg" style="--dc:#fff3c4" aria-hidden="true">4</span><span class="sp"><b>The Final Four</b><span class="sm tn">${tl('After a title in {d}: four battles in a row, the hardest in the League', { d: DIVS[DIVN].n })} · Grandmaster${S.lad.g4w ? ` ×${S.lad.g4w}` : ''}</span></span></div>`;
  openSheet(`<h2 class="h" style="margin:0">The League ladder</h2><p class="sm">Up to ${DIVS[DVUPD].n}, a won lap moves you up. From ${DIVS[DVUPD + 1].n}, win a lap for a star, and three stars move you up. Every step up pays more every night.</p>
    <div class="dvls">${g4}${rows.join('')}</div><p class="sm tn">Coins: tonight's prize in each division with your focus today (×${sm}).</p><button type="button" class="btn wide" data-a="close">Close</button>`);
}
actReg({ dladder: () => divLadder() });
actReg({ dchest: () => { if (typeof ligChest === 'function') return ligChest(); const c = divChest(); if (!c) return render(); save(); sfx.coin(); toast(`Weekly chest · ${c.n}: ${nb(c.coins)} coins, ${c.candy} Rare Candy${c.pk ? ' and ' + aN(PACKS[c.pk].n) : ''}.`); render(); } }, { own: ['dchest'] });
/* Den legendariske som har vist seg. To forsøk, ett om dagen. Hvem det er, er hemmelig til du har stått foran den (R.seen settes når kampen starter og
   filmen går), og nivået sies aldri på forhånd. */
function raidCard() {
  const R = S.raid; if (!R || R.hid || !LEG[R.id]) return '';
  /* Har arten en cutscene i 3D og pakken 3D-filene, hentes artens fil, bunten og modellene nå, så den er klar når kampen starter.
     Er raidet åpent, bygges scenen også; ellers hentes bare filene i bakgrunnen. */
  try { if (typeof G3C !== 'undefined' && !calm() && G3D.can() && G3C.arn && G3C.arn(R.id)) G3C.load(R.id).then(() => G3D.has('c3:' + R.id + 'a') ? G3D.warm('c3:' + R.id + 'a') : 0).catch(() => {}); } catch (_) {}   /* arn1: bare arenaen */
  try { if (typeof G3C !== 'undefined' && !calm() && G3D.can() && G3C.has(R.id)) { if (!raidOpen()) G3C.warm(R.id).catch(() => {}); else G3C.load(R.id).then(() => G3D.ready('c3:' + R.id)).then(() => { const a = () => G3D.has('c3:' + R.id + 'a') && G3D.ready('c3:' + R.id + 'a'); return G3D.has('c3:' + R.id + 'b') ? G3D.ready('c3:' + R.id + 'b').catch(a) : a(); }).catch(() => {}); } } catch (_) {}
  const V = raidShow(R), L = V.L, open = raidOpen(), n = (R.tries || 0) + 1, last = n >= raidTries(R) && !R.ev;
  const rmb = typeof rmCan === 'function' && rmCan() && rmList().length ? `<p class="sm tn" style="margin-top:10px">${tl(nx('rmTxt', () => 'After a whole night: a new legendary, or a rematch to hunt a shiny. Not both.'))}</p><button type="button" class="btn wide" data-a="rmpick" style="margin-top:6px">${tl('Rematch (shiny hunt)')}</button>` : '';   /* pg11, pg12: valget står på kortet */
  const btn = `<button type="button" class="btn gold wide" data-a="raid" style="margin-top:10px"${open ? '' : ' disabled'}>${open ? (last ? rw('Fight · last attempt', 'Challenge it · last attempt') : rw('Fight', 'Challenge it')) : 'Again tomorrow'}</button>${rmb}${R.rm ? `<p class="sm tn" style="margin-top:6px">A rematch you chose · shiny chance ${Math.round((R.rmp || 0) * 100)} %</p>` : ''}`;
  if (!R.seen) return `<div class="card k-ultra raidc myst"><div class="pre-foe"><span class="raid-sp qm" aria-hidden="true"><i>?</i></span><div class="sp"><div class="sm">Legendary raid · attempt 1 of ${raidTries(R)}</div><b class="bossn">A legendary Pokémon</b><div class="sm tn">Who it is stays secret until you face it</div></div></div>${btn}</div>`;
  return `<div class="card k-ultra raidc" style="--cc:${L.cc}"><div class="pre-foe"><span class="raid-sp">${spr(R.id, { ani: 1, sh: V.sh, mega: defForm(R.id) })}</span><div class="sp"><div class="sm">Legendary raid · attempt ${n} of ${raidTries(R)}</div><b class="bossn">${esc(V.n)}</b><div class="sm tn">${TYN[D(R.id)[1]]}${D(R.id)[2] >= 0 ? ' / ' + TYN[D(R.id)[2]] : ''} · your own team of six</div></div></div>${btn}</div>`;
}
/* PAKKE-RAIDENE (pa2): en legendarisk fra en pakke venter her til du tar den. Ett forsøk, og hvem det er, er hemmelig til introen. Nivået ble satt da
   pakken ble åpnet, så trening før kampen hjelper. Artens filer i 3D hentes i bakgrunnen alt nå (som for raidkortet), så introen er klar.
   Et raid fra Cynthia eller Ghetsis (R.by, cg1) står her på samme måte, som «Legendary raid» med navnet på bossen i stedet for pakken. */
function praidCards() {
  const L = nx('praids', () => Array.isArray(S.praid) ? S.praid : []).filter(R => LEG[R.id]); if (!L.length || !S.party.length) return '';
  try { if (typeof G3C !== 'undefined' && !calm() && G3D.can()) L.forEach(R => { if (G3C.has(R.id)) G3C.warm(R.id).catch(() => {}); }); } catch (_) {}
  return L.map(R => nx('praidTxt', x => x, `<div class="card k-ultra raidc myst prc"><div class="pre-foe"><span class="raid-sp qm" aria-hidden="true"><i>?</i></span><div class="sp"><div class="sm">${R.by ? `Legendary raid · from ${esc(R.by)} · one&nbsp;attempt` : `Pack raid · ${PACKS[R.pk] ? PACKS[R.pk].n : 'a pack'} · one attempt`}</div><b class="bossn">A legendary Pokémon</b><div class="sm tn">Who it is, you see when you face it</div></div></div><button type="button" class="btn gold wide" data-a="praid" data-k="${R.k}" style="margin-top:10px">Face it</button>${prgOk(R) ? `<button type="button" class="btn wide nf prg-b" data-a="prgrass" data-k="${R.k}" style="margin-top:8px">${tl('Catch it in the grass instead')}</button>` : ''}</div>`, R, 'kort')).join('');   /* prg1 · praidTxt: NATT jakt */
}
function praidScreen(k) {
  const R = praidBy(k); if (!R || !LEG[R.id]) { closeOv(); return render(); }
  const P = PACKS[R.pk], party = S.party.map(monBy).filter(Boolean), lead = BT.lead && party.some(m => m.u === BT.lead) ? BT.lead : party[0] && party[0].u;
  /* Som et åpent raid: artens cutscene i 3D bygges nå, så den er klar når kampen starter. */
  try { if (typeof G3C !== 'undefined' && !calm() && G3D.can() && G3C.has(R.id)) G3C.load(R.id).then(() => G3D.ready('c3:' + R.id)).then(() => { const a = () => G3D.has('c3:' + R.id + 'a') && G3D.ready('c3:' + R.id + 'a'); return G3D.has('c3:' + R.id + 'b') ? G3D.ready('c3:' + R.id + 'b').catch(a) : a(); }).catch(() => {}); } catch (_) {}
  ov(`<div class="row" style="justify-content:space-between"><button type="button" class="btn sm2" data-a="home">Back</button><span class="pill tn">${rw('Raid', R.by ? 'Legendary raid' : 'Pack raid')}</span></div>
    ${nx('praidTxt', x => x, `<div class="card k-ultra raidc myst"><div class="pre-foe"><span class="raid-sp qm" aria-hidden="true"><i>?</i></span><div class="sp"><div class="sm">${R.by ? 'From beating ' + esc(R.by) : `From ${P ? 'a ' + P.n : 'a pack'}`} · you find out who when you face it</div><b class="bossn" style="font-size:21px">A legendary Pokémon</b><div class="sm tn" style="margin-top:4px">${RAIDHP[0]} to ${RAIDHP[3]}× the HP of a normal Pokémon</div></div></div>
      <p class="sm" style="margin-top:10px">A raid of its own, apart from the legendary raids that show up after your battles. One Pokémon against your whole team, with the Bag. Its level was set by your team when ${R.by ? 'you beat ' + esc(R.by) : 'you opened the pack'}, so training first helps.</p>
      <p class="sm" style="margin-top:6px">Its place fights with it: every third turn something happens on the field, and when it is hurt badly enough, it becomes enraged and grows stronger.</p>
      <p class="sm" style="margin-top:6px"><b>One attempt.</b> Win: it is yours, and your team gets XP. Lose: it is gone.</p>${prgOk(R) ? `<p class="sm" style="margin-top:6px">${tl('You have this species already. In the grass instead: four throws as usual, and it can flee. No XP for your team.')}</p><button type="button" class="btn wide prg-b" data-a="prgrass" data-k="${k}" style="margin-top:10px">${tl('Catch it in the grass instead')}</button>` : ''}</div>`, R, 'ark')}
    <div><div class="lab">Your team · tap the one that leads</div><div class="lineup">${party.map(m => `<button type="button" data-a="prlead" data-k="${k}" data-u="${m.u}" class="${m.u === lead ? 'lead' : ''}">${spr(m.id, { it: m.item, sh: m.sh, mega: m.mega })}<span class="sp"><b>${esc(mName(m))}</b><br><span class="sm tn">Lv ${m.lv}</span> ${evTag(m, 1)}</span>${m.u === lead ? '<span class="pill">Leads</span>' : ''}</button>`).join('')}</div></div>
    <div class="acts"><button type="button" class="btn gold" data-a="prgo" data-k="${k}"${party.length ? '' : ' disabled'}>${rw('Fight · one attempt', 'Start · one attempt')}</button><button type="button" class="btn nf" data-a="home">Later</button></div>`, 'tint', 'var(--gold)');
}
function raidScreen() {
  const R = S.raid; if (!R) return render();
  const V = raidShow(R), L = V.L, t = L.t, dom = raidDom({ dk: V.sh === 2, lbg: L.bg }), left = raidTries(R) - (R.tries || 0), party = S.party.map(monBy).filter(Boolean), lead = BT.lead && party.some(m => m.u === BT.lead) ? BT.lead : party[0] && party[0].u;
  const team = `<div><div class="lab">Your team · tap the one that leads</div><div class="lineup">${party.map(m => `<button type="button" data-a="rlead" data-u="${m.u}" class="${m.u === lead ? 'lead' : ''}">${spr(m.id, { it: m.item, sh: m.sh, mega: m.mega })}<span class="sp"><b>${esc(mName(m))}</b><br><span class="sm tn">Lv ${m.lv}</span> ${evTag(m, 1)}</span>${m.u === lead ? '<span class="pill">Leads</span>' : ''}</button>`).join('')}</div></div>
    <div class="acts"><button type="button" class="btn gold" data-a="raidgo"${raidOpen() && party.length ? '' : ' disabled'}>${raidOpen() ? rw('Fight', 'Start the raid') : 'Again tomorrow'}</button></div>`;
  const lose = left > 1 ? 'it stays, and you get one more attempt tomorrow, knowing who it is.' : 'this was your last attempt, and it moves on.';
  /* twfix: omkampen står også her, så den nås fra byens Raid-panel (som går rett hit): valget på én linje og knappen, og etter valget sjansen. */
  const rmb = typeof rmCan === 'function' && rmCan() && rmList().length ? `<div class="rmc"><p class="sm tn">${tl(nx('rmTxt', () => 'After a whole night: a new legendary, or a rematch to hunt a shiny. Not both.'))}</p><button type="button" class="btn wide" data-a="rmpick" style="margin-top:6px">${tl('Rematch (shiny hunt)')}</button></div>` : R.rm ? `<p class="sm tn rmc">A rematch you chose · shiny chance ${Math.round((R.rmp || 0) * 100)} %</p>` : '';
  /* Første forsøk: ingenting om hvem det er. Navn, type, sted og premie ville røpet den. */
  if (!R.seen) return ov(`<div class="row" style="justify-content:space-between"><button type="button" class="btn sm2" data-a="home">Back</button><span class="pill tn">Legendary raid</span></div>
    <div class="card k-ultra raidc myst"><div class="pre-foe"><span class="raid-sp qm" aria-hidden="true"><i>?</i></span><div class="sp"><div class="sm">Unknown · you find out when you face it</div><b class="bossn" style="font-size:21px">A legendary Pokémon</b><div class="sm tn" style="margin-top:4px">${RAIDHP[0]} to ${RAIDHP[3]}× the HP of a normal Pokémon</div></div></div>
      <p class="sm" style="margin-top:10px">One Pokémon against your whole team, with the Bag. Its level was set by your team when it appeared, so training before you try again helps.</p>
      <p class="sm" style="margin-top:6px">Its place fights with it: every third turn something happens on the field, and below half HP it becomes enraged and grows stronger.</p>
      <p class="sm" style="margin-top:6px">Win: it is yours, with ${nb(Math.round(RAIDCOIN[0] * diff().coin))} coins or more, Rare Candy and a lot of XP for the whole team. Lose: ${lose}</p></div>
    ${rmb}${team}`, 'tint', 'var(--gold)');
  ov(`<div class="row" style="justify-content:space-between"><button type="button" class="btn sm2" data-a="home">Back</button><span class="pill tn">Legendary raid</span></div>
    <div class="card k-ultra raidc" style="--cc:${L.cc}"><div class="pre-foe"><span class="raid-sp">${spr(R.id, { ani: 1, sh: V.sh, mega: defForm(R.id) })}</span><div class="sp"><div class="sm">${V.sh === 2 ? 'Shadow Pokémon · the rarest of all' : raidTitle(R.id, 0)}</div><b class="bossn" style="font-size:21px">${esc(V.n)}</b><div class="sm tn" style="margin-top:4px">${RAIDHP[t - 1]}× the HP of a normal Pokémon</div></div></div>
      <p class="sm" style="margin-top:10px">One Pokémon against your whole team, with the Bag. Its level was set by your team when it appeared, so training before you try again helps.</p>
      ${dom ? `<p class="sm" style="margin-top:6px"><b>${dom.n}.</b> The place fights with it: every third turn ${dom.d}. Below ${rageTxt(V.sh === 2 ? 0 : R.id)} it becomes enraged, grows stronger, shakes off every condition and wipes out your Pokémon's stat boosts, and the place strikes every second turn${RAGE2 && (S.diff == null ? 2 : S.diff) === 2 ? '. On Hard it moves twice every turn from then on' : ''}.</p>` : ''}
      ${raidSetTxt(R.id, V.sh === 2) ? `<p class="sm" style="margin-top:6px">${raidSetTxt(R.id, V.sh === 2)}</p>` : ''}
      <p class="sm" style="margin-top:6px">Win: it is yours, with ${nb(Math.round(RAIDCOIN[t - 1] * diff().coin))} coins, ${RAIDCANDY[t - 1]} Rare Candy and a lot of XP for the whole team. Lose: ${lose}</p></div>
    ${rmb}${team}`, 'tint', L.cc);
  if (V.sh === 1 && BT.rsh !== R.at + ':' + R.id) { BT.rsh = R.at + ':' + R.id; setTimeout(() => { const h = $('#ov .raid-sp'); if (h) { h.style.position = 'relative'; shinyFx(h); } }, 450); }
}
/* nfb1 (polish 15.12): NÅR KOMMER MODUSEN IGJEN. Med uka (ukaOn) har hver modus sine dager (UKAP): «Nightfall is back on Saturday». Uten uka som før («after your
   next day of focus»). modeBack(k, navn) gir '' uten uka. */
const DAYEN = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
function modeBack(k, name) {
  if (typeof ukaOn !== 'function' || !ukaOn() || typeof UKAP === 'undefined') return '';
  const d0 = dayKey(); for (let i = 1; i <= 7; i++) { const d = ukaAdd(d0, i); if (UKAP[ukaDow(d)] === k) return i === 1 ? tl('{m} is back tomorrow.', { m: name }) : tl('{m} is back on {d}.', { m: name, d: tl(DAYEN[ukaDow(d)]) }); }
  return '';
}
const nfBack = () => modeBack('factory', FACNAME) || `${FACNAME} opens again after your next day of focus.`;
if (typeof LNO !== 'undefined') for (const [k, v] of Object.entries({ '{m} is back tomorrow.': '{m} er tilbake i morgen.', '{m} is back on {d}.': '{m} er tilbake på {d}.', 'Sunday': 'søndag', 'Monday': 'mandag', 'Tuesday': 'tirsdag', 'Wednesday': 'onsdag', 'Thursday': 'torsdag', 'Friday': 'fredag', 'Saturday': 'lørdag',
  'packs': 'pakker', 'packs, and one more for 3 in a row': 'pakker, og én til for tre på rad', 'better packs': 'bedre pakker', 'Your Fortune Seal broke: a lucky run.': 'Lykkeseglet ditt brast: et heldig løp.',
  'In this lucky run, rare balls can turn up anywhere among the seven.': 'I dette heldige løpet kan sjeldne baller dukke opp hvor som helst blant de sju.', 'Getting the battle ready…': 'Gjør kampen klar …' })) if (LNO[k] == null) LNO[k] = v;
/* ---------- Rundt de legendariske i kampen (bildene ligger i raidx.js, reglene for stedet i league.js) ---------- */
/* Hvilken entré den legendariske har, og hvordan figuren kommer inn i det den viser seg. */
const entKind = tr => DOM[domKey(tr)] ? domKey(tr) : 'void';
const ENTC = { bolt: 'e-flash', ice: 'e-flash', magma: 'e-rise', sea: 'e-rise', sky: 'e-drop', void: 'e-warp', space: 'e-zoom', time: 'e-flash', forest: 'e-zoom', stone: 'e-slam', origin: 'e-descend', dark: 'e-zoom', night: 'e-warp' };
/* Lydene effektene ber om heter som angrep i pakken. Uten pakke spilles den innebygde lyden av samme slag. */
const SFXFB = { Thunder: 'bolt', Blizzard: 'wind', Eruption: 'boom', Surf: 'wave', Hurricane: 'wind', Psychic: 'psy', 'Cosmic Power': 'psy', 'Roar of Time': 'sound', Synthesis: 'heal', 'Rock Slide': 'fall', Judgment: 'beam', Psystrike: 'boom', Nightmare: 'psy' };
/* Lyd, risting og vibrasjon til effektene. more(n, v) tar det som er spesielt for én effekt. */
const fxCue = (B, more) => (n, v) => {
  if (BT.B !== B || !$('#arena')) return;
  if (n === 'tick') { tone(1800, 0, 0.04, 0.03, 'square', 900); buzz(15); shake(140, 1.5); }
  else if (n === 'thud') { BSFX.hit(); buzz(45); shake(220, 3); }
  else if (n === 'hit') { BSFX.hit(); buzz([30, 30, 70]); shake(320, 4); }
  else if (n === 'boom') { tone(60, 0, 0.5, 0.1, 'sine', 30); buzz([90, 60, 90, 60, 240]); shake(650, 6, 1); }
  else if (n === 'rumble') { BSFX.dread(); buzz([20, 40, 20, 40, 20, 40, 20]); shake(800, 2); }
  else if (n === 'beat') { BSFX.beat(); buzz([60, 80, 90]); }
  else if (n === 'wind') BSFX.mv('wind');
  else if (n === 'chime') BSFX.up();
  else if (n === 'sfx') { if (!PACK.sfx(v, 0.9)) BSFX.mv(SFXFB[v] || 'boom', 3); }
  else if (n === 'cry') cry(B.foe[B.b].id, 0, 0.6);
  else if (more) more(n, v);
};
/* Med den legendariske som 3D-figur (ARENA.run med fig3) finnes ikke bildet kampskjermen ellers flytter på: hendelsen sies til arenaen, og figuren spiller den selv. */
const fig3Mark = (n, v) => { const a = BT.arena; if (a && a.on && a.fig3 && a.mark) a.mark(n, v); };
/* sak1 (stor_arena 15.12): kampen sier fra til arenaen (alle arenaer, ikke bare 3D-figuren) om raidmekanikkene, været, Forvrengningsverdenen og søvnen,
   så en arena kan svare (dev/raids3d/STORE_EFFEKTER.md). arnSync kalles for hver hendelse; tilstandene (dw, slp, været) sendes bare når de endres. */
function arnSync(B, e) {
  const a = BT.arena; if (!a || !a.on || !a.mark || !B) return;
  if (e && e.t === 'mek') a.mark('mek', e.n);
  if (e && ((e.t === 'form' && e.side === 'foe') || (e.t === 'mega' && e.side === 'foe' && e.forme))) a.mark('form', e.mega || 0);   /* formbyttet uten cutscene: Mews Transform, og (sak2) Deoxys' former, Pirouette og Therian, som er Mega-hendelser med forme */
  const f = B.foe && B.foe[B.b], wx = B.wx && B.wx.k || '', pr = B.wx && B.wx.pr ? 1 : 0, dw = B.dw ? 1 : 0, m = B.me && B.me[B.a], slp = m && m.hp > 0 && m.status === 'slp' ? 1 : 0, S0 = a.sak || (a.sak = { wx: '', pr: 0, dw: 0, slp: 0, p3: 0, slow: -1, hold: 0, plate: -1 });
  /* sak2: Arceus under 25 % (fase 3, én gang, ikke Shadow Mewtwo), Slow Start-rundene som er igjen, og Lugias virvel. */
  const p3 = f && B.raid && !(B.tr && B.tr.dk) && f.id === 493 && f.hp > 0 && f.hp <= f.max * 0.25 ? 1 : 0, slow = f && f.v && f.v.slow != null ? f.v.slow : -1, hold = B.hold > 0 ? 1 : 0, plate = f && f.id === 493 && f.ty ? f.ty[0] : -1;
  if (wx !== S0.wx || pr !== S0.pr) { S0.wx = wx; S0.pr = pr; a.mark('wx', wx); a.mark('pr', pr); }
  if (dw !== S0.dw) { S0.dw = dw; a.mark('dw', dw); }
  if (slp !== S0.slp) { S0.slp = slp; a.mark('slp', slp); }
  if (p3 && !S0.p3) { S0.p3 = 1; a.mark('p3', 1); }
  if (slow !== S0.slow) { S0.slow = slow; if (slow >= 0) a.mark('slow', slow); }
  if (hold !== S0.hold) { S0.hold = hold; a.mark('hold', hold); }
  /* sak2: tilstandene som data på kampskjermen, til rammebruddene Fable bygger i stilarket (ingen stil her): data-dw, data-plate, data-p3, data-slp og et kort data-mk. */
  const ar = document.getElementById('arena'); if (!ar) return;
  const ds = (k, v) => { const s = v === 0 || v === -1 || v === '' || v == null ? null : String(v); if (s == null) { if (ar.hasAttribute('data-' + k)) ar.removeAttribute('data-' + k); } else if (ar.getAttribute('data-' + k) !== s) ar.setAttribute('data-' + k, s); };
  ds('dw', dw); ds('slp', slp); ds('p3', S0.p3); if (plate !== S0.plate) { S0.plate = plate; ds('plate', plate > 0 ? plate : null); }
  if (e && e.t === 'mek') { ar.setAttribute('data-mk', e.n); const n = e.n; setTimeout(() => { if (ar.getAttribute('data-mk') === n) ar.removeAttribute('data-mk'); }, 2600); }
}
/* Hvor de to står, i effektenes 512 × 384, og hvor stor figuren til den legendariske er. */
const fxAt = B => { const a = anc('foe', 0), m = anc('me', 0), ar = $('#arena'), sp = $('#s-foe'), cz = parseFloat(ar.style.getPropertyValue('--cz')) || 1.1, k = parseFloat(sp && sp.style.getPropertyValue('--k')) || 1; return { x: a.x * 2, y: a.y * 2, mx: m.x * 2, my: m.y * 2, cc: B.tr.cc || '#ffffff', s: 1.6 * k * cz }; };
/* Entréen: figuren er malt skjult, effekten spilles over banen, og i det den viser seg får figuren sin egen bevegelse inn. Gir false når det ikke finnes noen egen entré. */
async function raidEntry(B) {
  const tr = B.tr, sp = $('#s-foe'), cv = $('#rfx'), b = B.foe[B.b], kind = entKind(tr), name = 'in:' + kind;
  if (sp && BT.arena && BT.arena.on) { textAway(); sp.classList.remove('pre', 'gone'); sp.classList.add('ace'); cry(b.id, 60, 0.45); await BT.arena.ev('enter', fxCue(B)); return true; }
  if (!cv || !sp || calm() || typeof CINE === 'undefined' || !CINE.fxInfo(name)) return false;
  const f = CINE.FILM[tr.leg], sid = tr.dk ? 'dk' + tr.leg : (f && f.spid) || tr.leg, inf = CINE.fxInfo(name);
  await CINE.fxPrep(name, sid); if (BT.B !== B || !sp.isConnected) return true;
  textAway();
  let shown = false; const show = () => { if (shown || BT.B !== B || !sp.isConnected) return; shown = true; sp.className = 'bs foe ' + ENTC[kind] + ' ace'; cry(b.id, 60, 0.6); };
  const o = Object.assign(fxAt(B), { id: sid, cue: fxCue(B) });
  const tm = setTimeout(show, inf.R * 1000);
  await CINE.fx(cv, name, o); clearTimeout(tm); show();
  return true;
}
/* Stedet kjemper med: teksten skrives mens hendelsen spilles over banen. Raseriet blir stående: glød rundt den legendariske, og sterkere luft resten av kampen. */
async function envFx(B, e) {
  const cv = $('#rfx'), name = 'ev:' + e.k, arn = BT.arena && BT.arena.on ? BT.arena : null, ok = !arn && !!cv && !calm() && typeof CINE !== 'undefined' && !!CINE.fxInfo(name);
  if (e.k === 'rage') { const fo = $('#s-foe'), ar = $('#arena'); if (fo) fo.classList.add('rage'); if (ar) ar.classList.add('raging'); if (BT.airO) BT.airO.k = 1.5; }
  const tx = e.s ? typeOut(e.s) : null;
  /* Raseriet til en art som ikke forvandles, men har en cutscene i 3D (Arceus: løftet i låta, 'c3:493p'): teksten først, så cutscenen (primalCut). */
  if (e.k === 'rage' && arn && B.tr.wild && !B.tr.dk && B.tr.leg && !raidMega({ id: B.tr.leg }) && typeof G3D !== 'undefined' && G3D.has('c3:' + B.tr.leg + 'p')) { arn.mark('rage'); if (tx) await tx; if (BT.B !== B) return; if (await primalCut(B, { id: B.tr.leg })) return; await arn.ev('rage', fxCue(B)); return bwait(320); }
  if (arn) await arn.ev(e.k === 'rage' ? 'rage' : 'field', fxCue(B));
  else if (ok) await CINE.fx(cv, name, Object.assign(fxAt(B), { cue: fxCue(B) }));
  if (tx) await tx;
  await bwait(ok || arn ? 320 : 800);
}
/* ---------- Dark Mewtwo: to låter og forvandlingen (bildene ligger i darkf.js, reglene i darkShift i league.js) ----------
   Kampen mot Dark Mewtwo har sin egen låt, som spilles én gang (pakka: «Villain's Ascent»). Den starter i det forvandlingen starter (filmen, rett etter
   varselet), og går uavbrutt inn i kampen (dkStart). Når den er slutt – DKSEC sekunder ut i LÅTA, altså snaut to og et halvt minutt ut i kampen – og Dark Mewtwo
   fortsatt står, forvandles den. Det som spilles av, gjøres ferdig først. Så toner den første låta ut, «Something is happening…» skrives, og den neste låta
   («Where Is Your God Now», CINE.SIN.at sekunder inn) starter sammen med bildene. På utbruddet er den «provoked»: helsa løftes til 75 %, Sp. Atk og Speed går
   opp, og skyen og de lysende øynene blir stående resten av kampen (B.sin).
   Klokka går bare mens kampen vises (dkPause når appen legges bort), og hvor langt den er kommet, lagres med kampen (B.dks = { ph, el }: ph 1 = første låt,
   2 = forvandlet; el = sekunder), så en kamp som hentes fram igjen fortsetter der låta var. Uten pakke skjer det samme til samme tid, med innebygd musikk.
   B.dkq (sandkassa) kutter ventetiden til DKQUICK sekunder og starter låta tilsvarende langt ute, så slutten høres.
   SENEST ETTER DKTURNS RUNDER (tskip2, 1.12): med trykk forbi tekst går en runde dobbelt så fort, og forvandlingen kom da rundt runde 18 eller aldri.
   Nå kommer den når låta er slutt eller når DKTURNS runder er spilt, det som kommer først (som i simmene: DKTURN i sim/agent2.js). Den første låta
   tones ut som før. 0 = bare låta. */
const DKSEC = 172.2, DKQUICK = 22, DKTURNS = 12;
const dkOn = B => !!(B && B.raid && B.tr && B.tr.dk);
const dkSec = B => B.dkq ? DKQUICK : DKSEC;
const dkEl = B => BT.dkB === B ? (performance.now() - BT.dkT0) / 1000 : (B.dks && B.dks.el) || 0;
const dkDue = B => dkOn(B) && !!B.dks && B.dks.ph === 1 && !B.over && B.foe[B.b].hp > 0 && (dkEl(B) >= dkSec(B) || (DKTURNS > 0 && B.turn >= DKTURNS));
/* Hvor i den første låta klokka står (i sandkassa starter låta langt ute). */
const dkAt = (B, V) => dkEl(B) + (B.dkq ? Math.max(0, (PACK.lenOf(V) || DKSEC + 2.7) - 2.7 - DKQUICK) : 0);
function dkClock(B, el) {
  const s = B.dks; if (el != null) s.el = el; BT.dkB = B; BT.dkT0 = performance.now() - (s.el || 0) * 1000;
  clearTimeout(BT.dkTm); BT.dkTm = setTimeout(() => dkCheck(B), Math.max(250, (dkSec(B) - (s.el || 0)) * 1000 + 80));
}
function dkCheck(B) {
  if (BT.B !== B || BT.dkB !== B || B.over || !B.dks || B.dks.ph !== 1) return;
  if (dkEl(B) < dkSec(B)) return dkClock(B, dkEl(B));
  /* Spilles det av noe nå, tar playEv den når runden er vist. Ellers (menyen står åpen) skjer det med en gang. */
  if (BT.busy || !$('#arena')) { clearTimeout(BT.dkTm); BT.dkTm = setTimeout(() => dkCheck(B), 400); return; }
  dkShift(B);
}
function dkPause() { const B = BT.dkB; clearTimeout(BT.dkTm); if (B && B.dks && B.dks.ph === 1) B.dks.el = dkEl(B); BT.dkB = null; }
const dkTick = B => { if (BT.dkB === B && B.dks && B.dks.ph === 1) B.dks.el = dkEl(B); };
/* Filmen til Dark Mewtwo er lagt på slagene i X og Y-låta. Nå starter den første kamplåta («Villain's Ascent») i det forvandlingen starter, og da
   strekkes filmtiden så de samme bildene faller på slagene i DEN: [sekunder i låta, sekunder i filmen]. Skyggene kommer på 4.87, 6.67, 8.47 og 9.66,
   de fire tunge klippene på 12.07–15.67, utbruddet på 16.87, skuddet som knuser bildet på låtas sterkeste slag (21.67), og navnet på 22.86. */
const DKWARP = [[0, 0], [4.87, 3.74], [6.67, 5.07], [8.47, 6.4], [9.66, 7.74], [12.07, 9.07], [13.26, 9.74], [14.47, 10.41], [15.67, 11.07], [16.87, 11.74], [21.67, 15.73], [22.86, 17.07], [25.2, 19.6]];
const dkWarp = t => { for (let i = 1; i < DKWARP.length; i++) { const a = DKWARP[i - 1], b = DKWARP[i]; if (t <= b[0]) return a[1] + (b[1] - a[1]) * (t - a[0]) / (b[0] - a[0]); } const z = DKWARP[DKWARP.length - 1]; return z[1] + (t - z[0]); };
/* Kampen er tegnet. Spiller den første låta allerede (den startet med filmen), går den bare videre, og klokka stilles etter hvor langt den er kommet:
   forvandlingen midt i kampen kommer når låta er slutt. Ellers (uten film, eller i hurtigvarianten) starter låta her. */
function dkStart(B) {
  if (!dkOn(B)) return; const s = B.dks || (B.dks = { ph: 0, el: 0 }); if (s.ph) return;
  const V0 = PACK.special(/Villain/), on = !!V0 && !B.dkq && PACK.track() === V0, c0 = on ? PACK.clock() - (PACK.off ? PACK.off() : 0) : 0;
  s.ph = 1; dkClock(B, c0 > 0 ? c0 : 0);
  if (on) { music(''); const G = PACK.special(/God Now/); if (G) PACK.cue(G); return; }
  const V = PACK.special(/Villain/); if (!V) return;
  PACK.music(V, { loop: false, at: dkAt(B, V), fade: 1.2, from: 0.05, out: 1.4 }).then(ok => { if (!ok || BT.B !== B || s.ph !== 1) return; music(''); dkClock(B, 0); const G = PACK.special(/God Now/); if (G) PACK.cue(G); });
}
/* Musikken når kampen hentes fram igjen (appen har vært lagt bort, eller kampen fortsetter etter at appen ble lukket). */
async function dkMusic(B, o) {
  const s = B.dks, V = PACK.special(/Villain/), G = PACK.special(/God Now/);
  if (s.ph === 1) {
    if (BT.dkB !== B) dkClock(B);
    if (V && dkEl(B) < dkSec(B) - 1.5) { if (await PACK.music(V, Object.assign({ fade: 0.5 }, o, { loop: false, at: dkAt(B, V) }))) { music(''); if (G) PACK.cue(G); return; } }
    else if (V) { PACK.music('', { out: 0.4 }); return music(''); }
    if (BT.B !== B || B.over) return;
    return battleMusic0(B, o);
  }
  if (G && await PACK.music(G, Object.assign({ fade: 0.6 }, o, { at: CINE.SIN.loop }))) return music('');
  if (BT.B !== B || B.over) return;
  PACK.music(''); music('evil', o);
}
/* Øynene som lyser: to merker oppå figuren, plassert etter øynene i bildet (CINE.SIN.eye). */
/* DKEYE: øyepikslene i det 96 × 96 store bildet av nr. 150 sett forfra. hot = det hvite i det nære øyet, core = pupillen, far = glipa som er alt
   en ser av det bortre øyet (hodet er vendt mot venstre). dkEyePaint maler dem glødende i det mørke bildet og husker resultatet i DKC. */
const DKEYE = { hot: [[47, 31], [48, 31], [49, 31], [48, 32], [49, 32]], core: [[47, 32], [46, 33]], far: [[42, 31], [42, 32]] };
function dkEyePaint(img) {
  if (!img || typeof DKC === 'undefined') return false;
  const u = img.dataset.u || '', k = u + '#sin', have = DKC.get(k);
  if (have) { if (img.src !== have) img.src = have; return true; }
  if (!DKC.get(u) || img.classList.contains('dkf') || !img.complete || img.naturalWidth !== 96 || img.naturalHeight !== 96) return false;
  try {
    const c = document.createElement('canvas'), x = c.getContext('2d'); c.width = 96; c.height = 96; x.drawImage(img, 0, 0);
    const put = (l, col) => { x.fillStyle = col; l.forEach(p => x.fillRect(p[0], p[1], 1, 1)); };
    put(DKEYE.hot, '#fff3c8'); put(DKEYE.core, '#ff7a1e'); put(DKEYE.far, '#ff5a1a'); x.fillStyle = '#ffb060'; x.fillRect(DKEYE.far[1][0], DKEYE.far[1][1], 1, 1);
    const d = c.toDataURL(); DKC.set(k, d); img.src = d; return true;
  } catch (_) { return false; }
}
/* Øynene som lyser: pikslene males (dkEyePaint), og to svake skjær legges oppå, plassert etter øynene i bildet (CINE.SIN.eye). Er bildet ikke lastet
   ennå, males det når det er klart. */
const dkEyes = sp => {
  if (!sp || typeof CINE === 'undefined' || !CINE.SIN) return;
  const img = sp.querySelector('.sprb.dark img.spr');
  if (img && !dkEyePaint(img) && !img.dataset.sinw) { img.dataset.sinw = '1'; img.addEventListener('load', () => { delete img.dataset.sinw; if (sp.classList.contains('sin')) setTimeout(() => dkEyePaint(img), 0); }, { once: true }); }
  if (sp.querySelector('.sineye')) return;
  CINE.SIN.eye.forEach((e, i) => { const el = document.createElement('i'); el.className = 'sineye' + (i ? ' b' : ''); el.style.setProperty('--ex', e[0] + 'px'); el.style.setProperty('--ey', e[1] + 'px'); sp.appendChild(el); });
};
/* Det som blir stående etter forvandlingen: rød glød rundt den og langs kanten av banen, øynene, og skyen bak den (lufta får vite hvor den står). */
function dkLook(B) {
  const ar = $('#arena'), sp = $('#s-foe'); if (!ar || !sp || BT.B !== B) return;
  ar.classList.add('sinful'); ar.style.setProperty('--cc', '#ff2a2a'); sp.classList.add('sin'); dkEyes(sp);
  if (BT.arena && BT.arena.on && BT.arena.mark && B.tr.dk && !BT.arena.dk2) { BT.arena.dk2 = 1; BT.arena.mark('rage'); BT.arena.mark('primal'); }   /* sm20: arenaen i 3D står slik fase 2 sluttet */
  if (BT.airO) { const at = fxAt(B), cz = parseFloat(ar.style.getPropertyValue('--cz')) || 1.1, wx = 230.4 + (at.x - 230.4) / cz, wy = 307.2 + (at.y - 307.2) / cz, s = at.s / cz; BT.airO.sin = { x: wx, y: wy - 46 * s, r: 58 * s, fy: wy }; BT.airO.k = Math.max(BT.airO.k || 1, 1.5); }
}
/* Arceus svarer (darkShift, B.god): et gyllent lys stiger fra din side av banen, med skriket til Arceus. */
async function godLight(B) {
  const ar = $('#arena'); if (!ar || BT.B !== B) return;
  if (!PACK.sfx('Judgment', 0.8)) BSFX.mv('beam', 3); cry(DKGOD, 150);
  if (calm()) return bwait(500);
  const el = document.createElement('i'); el.className = 'godl'; ar.appendChild(el); await bwait(1500); el.remove();
}
/* Fase 2 i 3D: cutscenen 'c3:dk150p' over kampskjermen (som primalCut), på låtas klokke når den spiller. Kan hoppes over. */
async function dkCut(B, started) {
  const id = 'c3:dk150p', T = ms => new Promise(r => setTimeout(r, ms)), host = $('#ov'); if (!host) return false;
  await CINE.prep(id, 3000); if (BT.B !== B) return false;
  const root = document.createElement('div'); root.className = 'lgi c3 pcut'; root.id = 'pcut'; root.style.zIndex = 80; root.style.setProperty('--cc', B.tr.cc || '#fff');
  root.innerHTML = '<div class="lgi-s"><canvas class="lgi-cv" id="pcutcv" width="512" height="384"></canvas></div><button type="button" class="lgi-skip" id="pcutskip" hidden>Skip</button>';
  host.appendChild(root); const cv = root.querySelector('canvas'), sk = root.querySelector('button'), gone = () => BT.B !== B || !root.isConnected;
  const air = BT.air && BT.air.pause ? BT.air : null; if (air) air.pause(1);   /* lufta ('dk150') står stille under cutscenen, som arenaen i primalCut */
  c3warm(); buzz([30, 50, 30, 50]);
  const base = fxCue(B), cue = (n, v) => { if (gone()) return; if (n === 'cry') { cry(150, 0, 0.8, 1); buzz([80, 40, 260]); } else if (c3snd(n)) buzz(c3snd(n)(v) || 30); else base(n, v); };
  const pinf = CINE.info(id), bedF = started && pinf && pinf.mus && pinf.mus.bed ? pinf.mus.bed : ''; if (bedF) PACK.sting(bedF, false, () => Math.max(0, PACK.clock()), BEDFILM[id] || 0);
  const pl = CINE.play(cv, id, { name: B.tr.n, cc: B.tr.cc, cue, clock: started ? () => PACK.clock() : null }); requestAnimationFrame(() => root.classList.add('on'));
  let skipped = false; const skip = () => { if (skipped) return; skipped = true; ftap(); sk.hidden = true; if (bedF) PACK.stingOut(0.1); pl.skip(); };
  const tm = setTimeout(() => { if (!gone() && !skipped) sk.hidden = false; }, 900); sk.addEventListener('click', skip);
  const key = k => { if (k.key === 'Enter' || k.key === ' ' || k.key === 'Escape') skip(); }; document.addEventListener('keydown', key);
  const watch = setInterval(() => { if (gone()) pl.stop(); }, 300);
  await pl.done; clearInterval(watch); clearTimeout(tm); document.removeEventListener('keydown', key); G3D.out = 0;
  if (bedF) PACK.stingOut(0.3);
  if (air) air.pause(0);
  if (BT.B !== B) { root.remove(); return true; }
  shake(520, 4); root.classList.add('d'); await T(440); root.remove();
  return true;
}
async function dkShift(B) {
  const s = B.dks; if (!s || s.ph !== 1 || BT.B !== B || B.over || !$('#arena')) return;
  s.ph = 2; clearTimeout(BT.dkTm); BT.dkB = null; BT.busy = true; BT.menu = 'main'; drawMenu();
  const ok = () => BT.B === B && !!$('#arena'), T = ms => new Promise(r => setTimeout(r, ms)), f = B.foe[B.b], ev = [];
  /* Reglene først, så de står om appen lukkes midt i bildene. HP-streken og meldingene vises etter utbruddet. */
  darkShift(B, ev); liveSave(B);
  PACK.music('', { out: 1.6 }); music('', { out: 1.6 });
  /* I 3D (steg 3.2): 'c3:dk150p' over kampskjermen på Where Is Your God Now fra 0:20,4 (filmen har selv «Something is happening…»). Bare når introen også var i 3D
     (B.dk3: rett etter Mewtwo-kampen; B.show: Sandbox og showcase): et nytt forsøk dagen etter har 2D-introen, og da er fase 2 også som før. */
  const c3p = !calm() && typeof G3C !== 'undefined' && G3D.can() && (B.dk3 || B.show) && G3C.hasDk() && await Promise.race([G3C.load(150).then(() => G3D.ready('c3:dk150p')).then(() => true, () => false), T(G3D.isReady('c3:dk150p') ? 300 : 6000).then(() => false)]); if (!ok()) return;
  if (c3p) { const G3 = PACK.special(/God Now/), st3 = G3 ? await PACK.music(G3, { at: 20.4, fade: 0.1 }) : false; if (!ok()) return; if (st3) music(''); textAway();
    await dkCut(B, st3); if (!ok()) return; dkLook(B); if (!st3) { PACK.music(''); music('evil'); } typeOut(`${f.name} feels provoked!`);
    await bwait(400); for (const e of ev) { if (!ok()) return; await playOne(B, e); } if (!ok()) return; liveSave(B); BT.busy = false; if (B.over) return endBattle(); return turnIdle(B); }
  /* Teksten kan hoppes over, men pausen etter at den første låta toner ut (1,6 s), står som uten hopp (tskip2). */
  await Promise.all([say('Something is happening…', 1100), T(1300)]); if (!ok()) return;
  const G = PACK.special(/God Now/), cv = $('#rfx'), fxok = !!cv && !calm() && typeof CINE !== 'undefined' && !!CINE.fxInfo('ev:sin');
  if (fxok) await CINE.fxPrep('ev:sin', 'dk150');
  const started = G ? await PACK.music(G, { at: CINE.SIN.at, fade: 0.1 }) : false; if (!ok()) return;
  if (started) music('');
  /* Utbruddet: fra nå står skyen, og uten pakke tar den innebygde låta over her. */
  const look = () => { if (!ok()) return; dkLook(B); if (!started) { PACK.music(''); music('evil'); } typeOut(`${f.name} feels provoked!`); };
  if (fxok) { textAway(); const at = fxAt(B), E = CINE.SIN.eye; await CINE.fx(cv, 'ev:sin', Object.assign(at, { id: 'dk150', ex: at.x + E[0][0] * at.s, ey: at.y + E[0][1] * at.s, ex2: at.x + E[1][0] * at.s, ey2: at.y + E[1][1] * at.s, cue: fxCue(B, n => { if (n === 'sin') look(); }) })); }
  else { await T(1400); look(); await T(1800); }
  if (!ok()) return;
  await bwait(400);
  for (const e of ev) { if (!ok()) return; await playOne(B, e); }
  if (!ok()) return;
  liveSave(B); BT.busy = false;
  if (B.over) return endBattle();
  return turnIdle(B);
}
/* ---------- Låta styrer forvandlingen (Kyogre, Jazz 19.11; Groudon og enhver art med et kart over låta, 2b.2) ----------
   GENERELT FRA 2b.2: navnene (ky…) er Kyogres, men alt her gjelder den arten kartet hører til (tl.leg i manifestet; uten leg er det Kyogre). Nøklene kampskjermen
   bruker: pre (filmen starter her, og låta hoppes hit), cut (her er oppbyggingen slutt), stab (slaget Skip lander på), slam (der kampen fortsetter etterpå), hold
   ([fra, til]: låta venter her til filmen har startet) og slack (står låta alt så kort etter pre når filmen starter, hoppes det ikke). Avstander i låta regnes med
   PACK.rel, så pre kan ligge inne i sløyfa.
   GROUDON (Jazz 19.11: «Ja enig i primal på brudd i låta som kyogre»): kamplåta er «War Lord». Musikken faller ut 0:50,1 og smeller inn igjen 0:52,08, og sløyfa
   (0:50,1–2:52,1) gjør at bruddet kommer igjen hver runde. Filmen starter på de to taktene med trommer før bruddet (pre 2:48,1): under halv HP hopper låta dit, og
   har han ikke blitt Primal når låta kommer dit selv (det andre bruddet, rundt 2:50 inn i kampen), gjør heten ham rasende der, uten noe hopp i låta.
   KYOGRE:
   Kampen mot Kyogre går på «All-Devouring Narwhal» (pakken), og låta har et kart i manifestet (tl, PACK.tlOf): oppbyggingen fra 3:15, kuttet, slaget og stillheten
   3:43–3:46 (cut, stab, gap), phase 2 som smeller inn på 3:46,15 (slam) og dubstep-dropet på 4:26 (drop). Når låta nærmer seg cutscenens start (pre, 3:34,9) og Kyogre
   ikke er rasende, gjør stormen den rasende (stormRage i league.js), og Primal-cutscenen spilles på låta: han stuper på crashet, α lyser langt nede, han stiger,
   breachen kommer på slaget, han henger i lufta i stillheten, og brølet smeller inn med phase 2. Blir den rasende av HP før det, hoppes låta til pre når cutscenen
   starter (primalCut); hoppes cutscenen over, hoppes låta til like før slaget, og uten cutscene (lysringen) så slaget kommer i blinket. Etter forvandlingen går
   phase 2 i sløyfe (l i manifestet), og arenaen leser låtas tid selv (PACK.pos) og slår til på dropet. Spilles det av noe når låta når fram, venter raseriet til
   runden er vist (som Dark Mewtwo); når låta slutten av oppbyggingen (hold[1]) før cutscenen har startet, hoppes den 8 takter tilbake (hold[0]), så kuttet aldri
   kommer uten ham. Hvor langt låta er kommet, lagres med kampen (B.kys = { ph: 1 før og 2 etter forvandlingen, el: sekunder i låta }), og den fortsetter der når
   appen har vært lagt bort. Uten låta (en eldre pakke eller uten pakke) er alt som før: Primal ved halv HP. */
const KYLEAD = 2.6;   /* raseriet starter så lenge før pre: teksten og «Primal Reversion!» kommer før cutscenen */
const kyTk = B => B && B.raid && B.tr && !B.tr.dk && B.tr.leg && typeof PACK !== 'undefined' ? PACK.trackFor(B) : '';
const kyTl = B => { const tk = kyTk(B), tl = tk ? PACK.tlOf(tk) : null; return tl && (tl.leg || KYOGRE) === B.tr.leg ? tl : null; };   /* kartet gjelder bare arten det hører til (en annen legendarisk kan låne låta) */
const kyOn = B => !!kyTl(B);
const kyDone = B => !!(B.megaUsed && B.megaUsed.foe) || !!(B.kys && B.kys.ph === 2);
const kyS = B => B.kys || (B.kys = { ph: kyDone(B) ? 2 : 1, el: 0 });
function kyArm(B) { clearTimeout(BT.kyTm); if (BT.B !== B || B.over || !kyOn(B)) return; kyS(B); BT.kyTm = setTimeout(() => kyCheck(B), 200); }
function kyCheck(B) {
  if (BT.B !== B || B.over || !$('#arena')) return; const tl = kyTl(B), s = kyS(B); if (!tl) return;
  const p = PACK.pos(1); if (PACK.track() !== kyTk(B) || p < 0) return kyArm(B);
  s.el = p; if (s.ph === 1 && kyDone(B)) s.ph = 2;
  if (!s.cut) {
    const h = tl.hold; if (h && p >= h[1] - 0.45 && p < tl.cut) PACK.seek(h[0], { when: AC.currentTime + Math.max(0, h[1] - p), x: 0.05 });
    if (s.ph === 1 && p >= tl.pre - (tl.lead || KYLEAD) && p < tl.cut) s.due = 1;
    if (s.ph === 1 && s.due && !BT.busy && !B.rage && B.foe[B.b].hp > 0) return kyShift(B);
  }
  kyArm(B);
}
const kyDue = B => kyOn(B) && !!B.kys && B.kys.ph === 1 && !!B.kys.due && !B.rage && !B.over && B.foe[B.b].hp > 0;
function kyPause() { const B = BT.B; clearTimeout(BT.kyTm); if (B && B.kys && kyOn(B) && PACK.track() === kyTk(B)) { const p = PACK.pos(1); if (p >= 0) B.kys.el = p; } }
/* Musikken når kampen starter uten film, hentes fram igjen, eller appen har vært lagt bort: låta fortsetter der den var (aldri forbi oppbyggingen før forvandlingen). */
async function kyMusic(B, o) {
  const tk = kyTk(B), tl = kyTl(B), s = kyS(B), fresh = !s.el && o && o.at != null; let at = s.el || (o && o.at) || 0; if (tl && s.ph === 1 && tl.hold && at >= tl.hold[1]) at = tl.hold[0];   /* fresh: kampen ber om et sted å starte (Groudon: 1,6 s inn etter introlåta), og låta har ikke spilt ennå */
  if (tl && s.ph === 2) { s.cut = 1; if (at < tl.slam) at = tl.slam - 0.05; }
  if (PACK.track() === tk) { kyArm(B); return music(''); }
  if (await PACK.music(tk, Object.assign(fresh ? {} : { fade: 0.5 }, o, { at }))) { music(''); kyArm(B); return; }
  if (BT.B !== B || B.over) return;
  PACK.music(''); music(musicKey(B), o);
}
async function kyShift(B) {
  const s = B.kys; if (!s || s.ph !== 1 || BT.B !== B || B.over || !$('#arena') || B.rage) return;
  clearTimeout(BT.kyTm); BT.busy = true; BT.menu = 'main'; drawMenu();
  const ev = []; stormRage(B, ev); liveSave(B);
  for (const e of ev) { if (BT.B !== B || !$('#arena')) return; await playOne(B, e); }
  if (BT.B !== B || !$('#arena')) return;
  s.ph = 2; liveSave(B); BT.busy = false; kyArm(B);
  if (B.over) return endBattle();
  return turnIdle(B);
}
/* Filmen til de to helt spesielle i ligaens finale (bossf.js): spilles før oppstillingen, i takt med låta. Har bossen et eget introstykke i pakken
   (Cynthia), spiller det gjennom filmen og oppstillingen, og kamplåta starter når du går inn. Ellers starter kamplåta med filmen (Ghetsis).
   Uten pakke spilles den innebygde oppbyggingen, med lyder på slagene. Gir true når filmen er vist. */
async function bossFilm(B) {
  const tr = B.tr, id = tr.film, info = typeof CINE !== 'undefined' && id ? CINE.info(id) : null, T = ms => new Promise(r => setTimeout(r, ms));
  if (!info) return false;
  ov(`<div class="lgi" id="lgi" style="--cc:${tr.cc || '#fff'}"><div class="lgi-s"><canvas class="lgi-cv" id="lgicv" width="512" height="384"></canvas></div><i class="lgi-wait"></i><button type="button" class="lgi-skip" id="lgiskip" hidden>Skip</button></div>`, 'battle vsov');
  /* Filmen får laget som faktisk møter (det vises bare som skygger). */
  const root = $('#lgi'), cv = $('#lgicv'), gone = () => BT.B !== B || !root.isConnected, o = { name: tr.n, cap: tr.cn, cc: tr.cc || '#fff', team: B.foe.map(f => f.id) };
  try { await Promise.race([PACK.portraits([tr.img.split('|')[0]]), T(1500)]); } catch (_) {}
  await CINE.prep(id, 6000, o.team); if (gone()) return true;
  if (calm()) { root.classList.add('on'); await CINE.still(cv, id, Math.min(info.len - 0.6, info.R + 2), o); battleMusic(B, { fade: 1.2, from: 0.1 }); await T(2600); if (gone()) return true; root.classList.add('d'); await T(260); return true; }
  const it = PACK.introFor(B), tk = PACK.trackFor(B);
  let started = false, own = false, t0 = 0;
  if (it) { started = await PACK.sting(it, true); own = started; } else if (tk) started = await PACK.music(tk, { at: info.at });
  if (gone()) return true;
  let stop = () => {};
  if (started) music(''); else { PACK.music(''); stop = epicIntro(tr.th === 'evil' ? 'evil' : 'ultra', info.R); }
  t0 = performance.now(); root.classList.add('on'); sfx.appear(); buzz([40, 60, 40]);
  const ace = B.foe[B.foe.length - 1];
  const cue = n => { if (gone()) return;
    if (n === 'cry') { cry(ace.id, 0, 0.6); buzz([80, 40, 260]); }
    else if (n === 'boom') { if (!started) BSFX.mv('boom', 3); buzz([90, 60, 90, 60, 240]); }
    else if (n === 'hit') { if (!started) BSFX.hit(); buzz([30, 30, 70]); }
    else if (n === 'beat') { if (!started) BSFX.beat(); buzz([60, 80, 90]); }
    else if (n === 'rumble') { if (!started) BSFX.dread(); buzz([20, 40, 20, 40, 20]); }
    else if (n === 'chime') { if (!started) BSFX.up(); buzz(18); }
    else if (n === 'thud') buzz(45); else buzz(18); };
  const pl = CINE.play(cv, id, Object.assign({ clock: () => !started ? -1 : own ? (performance.now() - t0) / 1000 : PACK.clock(), cue }, o)), sk = $('#lgiskip');
  let skipped = false; const skip = () => { if (skipped) return; skipped = true; ftap(); stop(); pl.skip(); };
  setTimeout(() => { if (!gone() && sk) sk.hidden = false; }, 1200); if (sk) sk.addEventListener('click', skip);
  const key = e => { if (e.key === 'Enter' || e.key === ' ' || e.key === 'Escape') skip(); }; document.addEventListener('keydown', key);
  const watch = setInterval(() => { if (gone()) pl.stop(); }, 300);
  await pl.done; clearInterval(watch); document.removeEventListener('keydown', key);
  if (gone()) { stop(); PACK.stingOut(0.2); return true; }
  root.classList.add('d'); await T(240);
  return true;
}
/* HODETELEFONKORTET (Jazz 25.11): rett før introen til en legendarisk, så spilleren rekker å finne AirPods eller headset: et raid og et pakke-raid
   (startBattle, etter raidvarselet) og en mystisk legendarisk i gresset (mystIntro i ui.js; v95: «Ja på hver legendary»). Ingen tidsfrist: Continue starter
   introen. Fra v96 bare når introen som spilles, er en av de nye cutscenene i 3D (Jazz 25.11: «Kun varsel om hodetelefoner på de som har ny intro tenker
   jeg, så de ikke blir skuffa»): samme sjekk som legendIntro (c3Can), så en ny art i G3C.ARTS får kortet av seg selv. De andre artene, Dark Mewtwo, spillere
   uten pakken med 3D (eller uten WebGL 2) og redusert bevegelse (calm: bare et stillbilde) får ingen kort. Er lyden av, vises kortet likevel, med en rolig
   linje og en knapp som slår den på (v95: «Veldig gjerne hint om å skru på lyden»). Ikke i sandkassa, Films, showcase eller traileren (de kaller legendIntro
   selv, med mode 'lab'), og ikke når Dark Mewtwo reiser seg midt i raidet (B.rise, darkRise). Bildet er en egen strektegning i currentColor; kortet følger
   utseendet (lys eller mørk, fargesettet). Lydbølgene i bildet står stille og svake mens lyden er av. */
/* Spilles introen som cutscene i 3D? Arten har en fil i c3/ (G3C.ARTS), pakken har 3D-filene og nettleseren WebGL 2 (G3D.can), og det er ikke redusert
   bevegelse. Shadow Mewtwo ('c3:dk150', steg 3.2) bare rett etter Mewtwo-kampen (B.dk3, der B.rise holder hodetelefonkortet borte) og i Sandbox/showcase (B.show). legendIntro venter så på artens fil og modellene; lar de seg ikke hente i tide, går sprite-filmen som før. */
const CONTL = 1.0;   /* Continue låst så mange sekunder etter at det kommer (cont1, steg 0 mandag 30.11; fast fra v108) */
/* sm20: Shadow Mewtwos arena i 3D (c3/150.js er hentet og WebGL går; 'garena' i G3D.alt[150] = 2D-lufta som før), og et nytt forsøk uten Mewtwo-kampen foran (dkRetry): filmen i 3D fra rommet (def.mus.j2r). */
const dkOld = () => /(^|[^a-z])(fm|gammel|garena)([^a-z]|$)/.test(String((typeof G3D !== 'undefined' && G3D.alt && G3D.alt[150]) || ''));
const dkArn = tr => !calm() && typeof G3D !== 'undefined' && G3D.can() && typeof ARENA !== 'undefined' && ARENA.has('dk' + tr.leg) && G3D.has('c3:dk' + tr.leg + 'a') && !dkOld();
const dkRetry = B => !!B && B.mode === 'raid' && !B.dk3 && !B.show && !dkOld();
const c3Can = (tr, B) => !calm() && typeof G3C !== 'undefined' && G3D.can() && (tr.dk ? !!B && !!(B.dk3 || B.show || dkRetry(B)) && tr.leg === 150 && G3C.hasDk() : G3C.has(tr.leg));
const hpOn = B => (B.mode === 'raid' || B.mode === 'myst') && !B.rise && typeof CINE !== 'undefined' && !!CINE.info(B.tr.dk ? 'dk' + B.tr.leg : B.tr.leg) && (c3Can(B.tr, B) || dkAhead(B));
/* sm11 (mandag 1.12): raidet mot Mewtwo der Shadow Mewtwo reiser seg med filmen i 3D (finishRaid: ingen Shadow Mewtwo fra før), så kortet kommer før hele raidet. */
const dkAhead = B => B.mode === 'raid' && !!B.raid && B.tr.leg === 150 && !B.tr.dk && !hasDark() && !calm() && typeof G3C !== 'undefined' && G3D.can() && G3C.hasDk();
const HPSVG = '<svg viewBox="0 0 96 72" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M27 41v-1a21 21 0 0 1 42 0v1"/><rect x="20" y="41" width="14" height="24" rx="7"/><rect x="62" y="41" width="14" height="24" rx="7"/><path class="w1" d="M13.5 47q-3.2 6 0 12M82.5 47q3.2 6 0 12"/><path class="w2" d="M7.5 43q-5.5 10 0 20M88.5 43q5.5 10 0 20"/></svg>';
function hpCard(B) {
  const off = !S.sound;
  ov(`<div class="mid hpc${off ? ' off' : ''}"><span class="hpc-ic" aria-hidden="true">${HPSVG}</span><h1 class="big hpc-h">${tl('Headphones recommended')}</h1>
      <p class="mut hpc-p">${tl('A lot of time and planning has gone into developing and designing the intros. Headphones give the best experience.')}</p>
      <p class="sm hpc-s">${tl('Take your time. The intro starts when you tap Continue.')}</p>${off ? `
      <div class="hpc-snd" id="hpsnd" role="status"><span>${tl('Sound is off.')}</span><button type="button" class="btn sm2" id="hpson">${tl('Turn on sound')}</button></div>` : ''}</div>
    <div class="acts"><button type="button" class="btn gold" id="hpgo">Continue</button></div>`, 'tint hpov', 'var(--gold)');
  const go = $('#hpgo'), on = $('#hpson'); try { go.focus({ preventScroll: true }); } catch (_) {}
  /* LYDEN AV: knappen slår den på. Det er spillerens eget valg (S.sndc = 1, som i Settings, så Sync ikke rører den senere). Trykket låser opp lyden i selve
     trykket og henter kamplåta mens kortet står; linja sier at lyden er på, og bølgene i bildet begynner å puste. Continue går videre uansett. */
  if (on) on.addEventListener('click', () => { if (S.sound || !on.isConnected) return; PACK.unlock(); S.sound = 1; S.sndc = 1; save(); sfx.chip();
    try { const tk = PACK.trackFor(B); if (tk) PACK.cue(tk); } catch (_) {}
    const c = on.closest('.hpc'), s = $('#hpsnd'); if (c) c.classList.remove('off'); if (s) s.innerHTML = `<span>${tl('Sound is on.')}</span>`; try { go.focus({ preventScroll: true }); } catch (_) {} });
  return new Promise(res => {
    let done = false; const fin = () => { if (done) return; done = true; clearInterval(w); res(); };
    const w = setInterval(() => { if (BT.B !== B || !go.isConnected) fin(); }, 300);
    /* Trykket er det iPhone krever for å starte lyd: den låses opp her, i selve trykket, før introen starter (spilleren kan ha vært ute av appen og koblet til). */
    go.addEventListener('click', () => { if (done) return; PACK.unlock(); ftap(); go.disabled = true; fin(); });
  });
}
/* INTROENE SPILLEREN HAR SETT (S.isn, per art; Jazz 25.11): en film med noskip (Arceus: fløyta) kan hoppes over hele veien fra andre gang. */
const introSeen = id => !!(S.isn && S.isn[id]);
function introSaw(id) { if (!S.isn || typeof S.isn !== 'object') S.isn = {}; if (S.isn[id]) return; S.isn[id] = 1; save(true); }
/* Kampvinkelen (--cz, som camFit) og størrelsen den legendariske får (som sprK) når kampen starter: filmene som ender i arenaen, bruker dem. */
const foePose = B => { const f = B.foe[0], m = B.me[0], h = Math.max(htOf(f.id, f.mega), m ? htOf(m.id, m.mega) : 0); return { cz: h <= 1.6 ? 1.1 : h >= 4 ? 1 : 1.1 - 0.1 * (h - 1.6) / 2.4, k: B.tr && B.tr.wild ? raidK(f.id, hK(htOf(f.id, f.mega))) : hK(htOf(f.id, f.mega)) }; };   /* kg1: som sprK */
/* Filmen når en legendarisk Pokémon viser seg (raid.js og raidf.js). Hver av de store har sin egen, lagt på slagene i låta si, og trioene og de mindre har
   roligere filmer. Låta starter med filmen og fortsetter inn i kampen. Filmen kan hoppes over. Med «redusert bevegelse» vises bare et stillbilde. */
async function legendIntro(B) {
  const tr = B.tr, f = B.foe[0], T = ms => new Promise(r => setTimeout(r, ms)); let id = tr.dk ? 'dk' + tr.leg : tr.leg, info = typeof CINE !== 'undefined' ? CINE.info(id) : null;
  if (!info) { battleMusic(B); return; }
  ov(`<div class="lgi" id="lgi" style="--cc:${tr.cc}"><div class="lgi-s"><canvas class="lgi-cv" id="lgicv" width="512" height="384"></canvas></div><i class="lgi-wait"></i><button type="button" class="lgi-skip" id="lgiskip" hidden>Skip</button><button type="button" class="lgi-go" id="lgigo" hidden>Continue</button></div>`, 'battle vsov');
  const root = $('#lgi'), cv = $('#lgicv'), gone = () => BT.B !== B || !root.isConnected, o = { name: tr.n, cap: tr.title, lv: 0, cc: tr.cc, pose: foePose(B) };
  /* Genesect (c3/649.js, steg 5.2): filmen viser laget ditt som lysbilder og skuffen den valgte (f.src.drive), med hvor hardt hver av de fire skuffenes typer treffer hver av dine */
  if (tr.leg === 649 && !tr.dk && typeof legEff === 'function' && typeof DRIVES !== 'undefined') try { const tm = B.me.map(b => b.src).filter(Boolean).slice(0, 6); o.team = tm.map(m => m.id); o.x = { gn: { drive: f.src.drive, team: tm.map(m => ({ id: m.id, e: DRIVES.map(ty => legEff(ty, m)) })) } }; } catch (_) {}
  /* Cutscenen i 3D (raid3d.js, raid3c.js og artens fil i c3/): finnes den for arten, og har pakken 3D-filene, spilles den i stedet for sprite-filmen. Den ender i
     brølet med navnet og nivået og venter på Continue; så virvel og hvitt blink, og rett inn i kampen. Lar den seg ikke hente i tide, går sprite-filmen som før.
     Sjekken (c3Can) avgjør også hodetelefonkortet (hpOn): bare introene i 3D har det. Shadow Mewtwo ('c3:dk150', steg 3.2): bare rett etter Mewtwo-kampen (B.dk3) og i Sandbox/showcase (B.show). */
  const id3 = (tr.dk ? 'c3:dk' : 'c3:') + tr.leg, c3 = c3Can(tr, B) && await Promise.race([G3C.load(tr.leg).then(() => G3D.ready(id3)).then(() => true, () => false), T(G3D.isReady(id3) ? 300 : 12000).then(() => false)]);
  if (gone()) return;
  if (c3) { id = id3; if (G3C.pre) { try { G3C.pre(tr.leg, B); } catch (_) {} } info = CINE.info(id); o.lv = f.lv; root.classList.add('c3'); c3warm();   /* også Primal-lydene: de trengs senere i kampen */
    /* Arenaen i 3D (samme sted som cutscenen) må stå klar når kampen starter. Primal-cutscenen hentes når kampen er i gang (ikke mens introen spiller). */
    /* Med 3D-figuren i kampen ('b', begge modellene): den ventes på her. Kommer den ikke i tide, hentes arenaen uten figur ('a') som reserve, og 'b' brukes hvis den
       rekker å bli klar til kampen starter. */
    const rb = G3D.has(id3 + 'b') ? await Promise.race([G3D.ready(id3 + 'b').then(() => 1, () => 0), T(G3D.isReady(id3 + 'b') ? 300 : 4000).then(() => 0)]) : 0; if (gone()) return;
    if (!rb && G3D.has(id3 + 'a')) await Promise.race([G3D.ready(id3 + 'a').catch(() => 0), T(2500)]); if (gone()) return; }
  /* Dark Mewtwo: den første kamplåta starter med forvandlingen (filmen) og går rett videre inn i kampen. Finnes den ikke i pakken, er alt som før. */
  const V = tr.dk ? PACK.special(/Villain/) : '', tk = V || PACK.trackFor(B), ready = CINE.prep(id, 6000, o.team);
  if (V) PACK.cue(V);
  /* EGEN INTROLÅT (def.mus i artens cutscene i 3D; Groudon først): filmen har sin egen låt fra pakken (song, blant «special») og en lydseng som følger den (bed).
     Kamplåta kommer etter filmen: Continue venter til neste taktstrek (bar: [første, lengde]), introlåta tones ut (fade), det er stille (gap), kamplåta starter et
     stykke inn (at), og virvelen ender i hvitt på dens første slag (hit). Har ikke spilleren trykket innen auto, går det videre av seg selv. */
  const mus = c3 && info.mus ? info.mus : null, own = mus && mus.song ? PACK.special(new RegExp(mus.song)) : '', nx = (mus && mus.next) || {};
  /* SHADOW MEWTWO FRA KAMPEN I 2D (darkRise: B.dk3.j2d): kampen har alt vist fallet og teksten, så filmen starter på mus.j2d (kortet, i nærbildet), og alt på filmens
     klokke (bitene av låta, sengen, klokka og now) flyttes like mye (t0f). o.x: nivået, XP-en og myntene fra kampen (kortet i filmen). */
  const t0f = c3 && tr.dk && B.dk3 && B.dk3.j2d && mus && mus.j2d ? (B.dk3.fall && mus.j2f != null ? mus.j2f : mus.j2d) : c3 && tr.dk && dkRetry(B) && mus && mus.j2r ? mus.j2r : 0;   /* sm6e: fra KO-et (j2f, fallet) eller fra kortet (j2d); sm20: et nytt forsøk fra rommet (j2r) */
  if (c3 && tr.dk && B.dk3 && typeof B.dk3 === 'object') o.x = Object.assign({}, B.dk3, { j2d: t0f > 0 });
  else if (c3 && tr.dk && t0f > 0) o.x = { j2r: t0f };   /* sm31: et nytt forsøk (fra rommet): filmen vet hvor den startet, så teksten toner inn */
  /* FLERE LÅTER I FILMEN (def.mus.seq, Arceus): låter fra «special» på filmens klokke foran kamplåta (PACK.seq). noskip: ingen Skip før filmens klokke har passert så mange sekunder (hele fløyta), og bare første gang (S.isn). */
  const cold = V && mus && mus.cold ? mus.cold : null;   /* Shadow Mewtwo i 3D: Villain's Ascent på filmens klokke, med biter av seg selv foran (pre: [filmens tid, hvor i låta, slutt]) */
  const seq = cold ? (mus.pre || []).filter(q => q[2] - t0f > 0.02).map((q, i) => ({ f: V, at: q[0] - t0f, o: q[1], end: q[2] - t0f, xin: i ? mus.xf || 0 : 0, xout: mus.xf || 0 })) : mus && mus.seq && tk && !V ? mus.seq.map(q => ({ f: PACK.special(new RegExp(q[0])), at: q[1], out: q[2] || null, duck: q[3] || null })) : null;
  if (calm()) { await ready; if (gone()) return; root.classList.add('on'); await CINE.still(cv, id, Math.min(info.len - 0.6, info.R + 2), o); if (V) PACK.music(V, { loop: false, at: 0, fade: 1.2, from: 0.1 }).then(k => { if (k) music(''); }); else battleMusic(B, { fade: 1.2, from: 0.1 }); cry(f.id, 300, 0.5); await T(2600); if (gone()) return; root.classList.add('d'); await T(260); return; }
  /* Låta og filmen starter samtidig. Uten låt i pakken spilles den innebygde oppbyggingen, med drønnet i det den viser seg. */
  await ready; if (gone()) return;
  /* De aller sjeldneste varsles først: mørket puster, bildet slår sprekker, og så starter filmen. */
  if (info.omen) {
    await CINE.fxPrep('omen'); if (gone()) return; root.classList.add('on'); PACK.music(''); music(''); BSFX.dread();
    await CINE.fx(cv, 'omen', { cc: tr.cc, warn: tr.dk ? 'WARNING' : '', txt: tr.dk ? 'A power that could end\nthe galaxy is awakening' : tr.leg === 493 ? 'The one who shaped\nthe world draws near' : tr.leg === 150 ? 'It was made to be\nthe strongest of all' : 'Something from beyond\nthe sky draws near', cue: n => { if (gone()) return; if (n === 'beat') { BSFX.beat(); buzz([70, 90, 110]); } else if (n === 'boom') { BSFX.mv('boom', 3); buzz([90, 60, 240]); } } });
    if (gone()) return;
  }
  const started = own ? await PACK.music(own, mus.skip ? { at: info.at, loop: false, out: 0.3, skip: mus.skip, xin: mus.xin || 0 } : { at: info.at, loop: false, out: 0.3 }) : tk ? await (seq ? PACK.seq(tk, seq, cold ? { at: -(cold[0] - t0f), skip: cold[1], xin: mus.xf || 0, loop: false, out: 0.3 } : { at: info.at }) : PACK.music(tk, V ? { at: 0, loop: false, out: 0.3 } : { at: info.at })) : false; if (gone()) { PACK.seqStop(0.1); return; }
  const seqOn = !!seq && started, noskip = started && mus && mus.noskip && !introSeen(tr.leg) ? mus.noskip : 0;
  const ownOn = !!own && started, bedOn = !!(started && mus && mus.bed && (ownOn || !mus.song)); if (bedOn) PACK.sting(mus.bed, false, () => Math.max(0, PACK.clock()) + t0f, BEDFILM[id] || 0);   /* sengen følger låta: filmens egen introlåt, eller kamplåta når filmen går på den (Kyogre) */
  const hs = bedOn && mus.hold ? mus.hold : null; if (hs) PACK.loopWarm(hs[0]);   /* Hold-sløyfa (def.mus.hold: [fil, styrke, fra]): hører til sengen */
  let stop = () => {};
  if (started) music(''); else { PACK.music(''); stop = epicIntro('ultra', info.R); }
  root.classList.add('on'); sfx.appear(); buzz([40, 60, 40]);
  const cue = (n, v) => { if (gone()) return; if (n === 'cry') { cry(f.id, 0, (c3 ? 0.8 : 0.6) * (ROARK[f.id] || 1), c3 ? 1 : 0); buzz([80, 40, 260]); if (!started) battleMusic(B); } else if (c3snd(n)) buzz(c3snd(n)(v) || 30); else if (n === 'slam') { BSFX.slam(); buzz([90, 60, 240]); } else if (n === 'rise') { BSFX.rise(v || 1); buzz([20, 60, 20, 60, 20]); } else if (n === 'boom') buzz([90, 60, 90, 60, 240]); else if (n === 'thud') buzz(45); else buzz(18); };
  const tp0 = performance.now(), now = () => { const c0 = started ? PACK.clock() : -1, c = c0 < 0 ? -1 : c0 + t0f, w = t0f + (performance.now() - tp0) / 1000; return c >= 0 && Math.abs(c - w) < 1.5 ? c : w; };   /* filmens tid nå */
  /* CONTINUE LÅST RUNDT 1 S (steg 0 mandag 30.11; KORT §7, research/boss_introer.md 19): Continue tar ikke imot trykk før det har stått CONTL sekunder (det kommer når filmen
     står, etter skiltet, så navnet har alltid stått minst så lenge), og toner inn i mellomtiden (.lgi-go.lock). Før v108 tok den trykk med en gang. */
  let goAt = 0; const goLock = () => goAt > 0 && performance.now() - goAt < CONTL * 1000;
  const goOn = () => { if (!go) return; go.hidden = false; goAt = performance.now(); go.classList.add('lock'); setTimeout(() => go.classList.remove('lock'), CONTL * 1000); };
  const go = $('#lgigo'), pl = CINE.play(cv, id, Object.assign({ clock: () => { const c = started ? PACK.clock() : -1; return c < 0 ? -1 : c + t0f; }, from: t0f, cue, warp: V && started && !c3 ? dkWarp : null, onhold: () => { if (gone() || skipped || leaving) return; if (sk) sk.hidden = true; goOn(); if (ownOn && tk) PACK.cue(tk); } }, o)), sk = $('#lgiskip');
  let skipped = false, leaving = false; const tms = [], later = (fn, ms) => tms.push(setTimeout(() => { if (!gone()) fn(); }, Math.max(0, ms)));
  /* Ut av en film med egen låt, fra tidspunktet tb i filmen: låta og sengen tones ut, stillhet, kamplåta inn, og virvelen (0,85 s) ender i hvitt på kamplåtas første slag. */
  const leave = tb => { if (leaving || skipped) return; leaving = true; if (sk) sk.hidden = true; if (go) go.hidden = true;
    const d = (tb - now()) * 1000, fd = nx.fade == null ? 0.6 : nx.fade, gp = nx.gap == null ? 0.5 : nx.gap, lead = Math.max(0, (nx.hit || 0) - (nx.at || 0));
    later(() => { PACK.music('', { out: fd }); PACK.stingOut(fd); if (typeof filmLvl === 'function') filmLvl(id, 0); }, d); later(() => battleMusic(B, { at: nx.at || 0 }), d + (fd + gp) * 1000);   /* lyd2 (lydnivået 8.12): løftet glir ned med høyst FILMFALL dB/s også over den nye kamplåta, som når kampen går videre på filmens låt (før, lm3: ned i uttoningen og stillheten, så kamplåta startet rundt 10 dB under slutten av Groudon, Darkrai og Lugia) */
    later(() => { skipped = true; stop(); pl.skip(); }, d + (fd + gp + lead) * 1000 - 850); };
  /* SHADOW MEWTWO (sm9, mandag 1.12): filmen går på kamplåta (cold), og fase 2 kommer når låta er slutt, så fase 1 krympet så lenge spilleren ventet ved navnet. Continue lander
     på neste taktstrek (mus.bar: virvelen, 0,85 s, ender på den), og venter spilleren, går det videre av seg selv på mus.auto. Låta går videre inn i kampen som før. */
  const coldGo = tb => { if (leaving || skipped) return; leaving = true; if (sk) sk.hidden = true; if (go) go.hidden = true;
    later(() => { skipped = true; stop(); pl.skip(); if (seqOn) PACK.seqStop(0.3); }, (tb - now()) * 1000 - 850); };
  const skip = () => { if (skipped || leaving) return; const held = go && !go.hidden; if (held && goLock()) return; if (noskip && !held && now() < noskip) return;   /* hele fløyta spilles før en kan gå videre; Continue låst den første CONTL s */
    if (cold && held && c3 && mus && mus.bar) { ftap(); const t = now() + 0.9, b = mus.bar; return coldGo(b[0] + Math.ceil((t - b[0]) / b[1]) * b[1]); }   /* sm9: på neste taktstrek */
    if (ownOn && held) { ftap(); const t = now() + 0.1, b = mus.bar; return leave(b ? b[0] + Math.ceil((t - b[0]) / b[1]) * b[1] : t); }   /* Continue: på neste taktstrek */
    skipped = true; ftap(); stop(); if (c3) { if (sk) sk.hidden = true; if (go) go.hidden = true; if (!held) { cry(f.id, 0, 0.7, 1); buzz([80, 40, 260]); } } pl.skip();   /* Continue: brølet er over, ikke et nytt inn i kampen. Skip midt i filmen: brølet han ellers ville gitt */
    if (ownOn) { PACK.music('', { out: 0.3 }); PACK.stingOut(0.3); later(() => battleMusic(B, { at: nx.at || 0 }), 350); } else if (bedOn) PACK.stingOut(0.5);
    if (seqOn) { const early = now() < (cold ? cold[0] : -info.at) - 0.05; PACK.seqStop(0.3); if (early) { PACK.music('', { out: 0.3 }); if (!cold) later(() => battleMusic(B, { at: 0 }), 350); } } };   /* Shadow Mewtwo: kampen starter låta selv (dkStart) */   /* hoppet over før kamplåta kom: den starter fra 0 */
  /* Skip etter 1,2 s. Med noskip: når filmens klokke er forbi (watch under), samme klokke som skip() sjekker, så det første trykket alltid virker. */
  const skOn = () => { if (!gone() && sk && sk.hidden && !skipped && !leaving && (!go || go.hidden) && !(noskip && now() < noskip)) sk.hidden = false; };
  setTimeout(skOn, 1200); if (sk) sk.addEventListener('click', skip); if (go) go.addEventListener('click', skip);
  const key = e => { if (e.key === 'Enter' || e.key === ' ' || e.key === 'Escape') skip(); }; document.addEventListener('keydown', key);
  /* HOLD (Arceus): fingeren mot skjermen mens lyset regner. Filmen leser G3D.hold og gjør resten selv (valgfritt, bare for følelsen: filmen er den samme uten). */
  let hh = null; const holdT = hs ? setInterval(() => { const on = !gone() && !skipped && !leaving && !!G3D.hold && now() >= hs[2]; if (on && !hh) hh = PACK.loop(hs[0], hs[1]); else if (!on && hh) { hh.stop(0.5); hh = null; } }, 50) : 0;   /* sløyfa spilles mens fingeren holdes fra droppet, og tones ut når den slipper */
  const hold = v => { if (c3) { if (v && !G3D.hold) buzz(14); G3D.hold = v; } }; root.addEventListener('pointerdown', e => { if (!(e.target && e.target.closest && e.target.closest('button'))) hold(1); }); for (const n of ['pointerup', 'pointercancel', 'pointerleave']) root.addEventListener(n, () => hold(0));
  /* PEKEREN (Celebi 5.8, spillet i introen): hvor fingeren er på filmens lerret (512 × 384), om den er nede, og hvor mange trykk som er kommet. Filmen leser G3D.ptr selv. */
  G3D.ptr = c3 ? { x: 0, y: 0, on: 0, n: 0 } : null;
  if (c3) { const pt = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) / Math.max(1, r.width) * 512, (e.clientY - r.top) / Math.max(1, r.height) * 384]; }; if (tr.leg === 251 && !tr.dk) root.style.touchAction = 'none';
    root.addEventListener('pointerdown', e => { if (e.target && e.target.closest && e.target.closest('button')) return; const p = pt(e), q = G3D.ptr || { n: 0 }; G3D.ptr = { x: p[0], y: p[1], on: 1, n: q.n + 1 }; });
    root.addEventListener('pointermove', e => { const q = G3D.ptr; if (q && q.on) { const p = pt(e); q.x = p[0]; q.y = p[1]; } }); for (const n of ['pointerup', 'pointercancel', 'pointerleave']) root.addEventListener(n, () => { if (G3D.ptr) G3D.ptr.on = 0; }); }
  const watch = setInterval(() => { if (gone()) return pl.stop(); if (noskip) skOn(); if (ownOn && mus.auto && !leaving && !skipped && now() >= mus.auto - 0.5) leave(mus.auto);
    if (cold && c3 && mus && mus.auto && go && !go.hidden && !leaving && !skipped && now() >= mus.auto - 1.1) coldGo(mus.auto);   /* sm9: av seg selv på taktstreken */ }, 200);
  await pl.done; clearInterval(watch); document.removeEventListener('keydown', key); hold(0); if (holdT) clearInterval(holdT); if (hh) { hh.stop(0.3); hh = null; }
  if (gone()) { tms.forEach(clearTimeout); if (ownOn || bedOn) PACK.stingOut(0.2); PACK.seqStop(0.2); return stop(); }
  if (noskip && now() >= noskip) introSaw(tr.leg);   /* spilt helt ut, eller hoppet over etter fløyta: neste gang virker Skip hele veien */
  if (ownOn || bedOn) PACK.stingOut(0.3);
  if (!started && !PACK.playing() && !MUSIC.playing()) battleMusic(B);
  /* Filmen til en arena slutter i hvilestillingen. Bildet males på nytt, så animasjonen i kampen starter fra samme bilde. */
  if (info.arena && BT.arena && !skipped) { const sp = $('#s-foe'); if (sp && sp.classList.contains('pre')) paintSprite('foe', 'ace pre'); }
  root.classList.add('d'); await T(c3 ? 430 : 240); if (c3) G3D.out = 0;
  if (c3 && G3D.has(id3 + 'p')) setTimeout(() => { if (BT.B === B) G3D.ready(id3 + 'p').catch(() => {}); }, 3500);
  G3D.ptr = null;
}
/* CELEBI (5.8, fella i introen; Jazz 15.11): det spilleren fikk til å gro i introen, er kraften Celebi tok. Opptil +75 % HP (CELHP) og +35 % styrke (CELATK) ved 100 % (Jazz 14.12: «Celebi skal få litt mer kraft.»; før +60 og +25),
   lineært. Bare i et raid (ikke Sandbox, Films eller showcase), bare på det første forsøket (S.raid.tries = 0; Skip gir 0), og aldri lagret: B.cel lever bare i kampen. */
const CELHP = 0.75, CELATK = 0.35;
function celPower(B) { const f = B && B.foe && B.foe[0]; if (!f || !B.tr || B.tr.leg !== 251 || B.tr.dk || B.mode !== 'raid' || B.show || typeof G3C === 'undefined' || !G3C.cel) return 0;
  const R0 = S.raid, p = R0 && !(R0.tries > 0) ? Math.max(0, Math.min(1, +G3C.cel.pow() || 0)) : 0; if (!(p > 0.005)) return 0;
  const k = 1 + CELHP * p, a = 1 + CELATK * p; f.max = Math.round(f.max * k); f.hp = f.max; f.big = (f.big || 1) * k; if (f.st) { f.st[1] = Math.round(f.st[1] * a); f.st[3] = Math.round(f.st[3] * a); }
  B.cel = p; if (BT.v && BT.v.foe && BT.v.foe.i === 0) BT.v.foe.hp = f.hp; return p; }
/* AZELF (stor9, STORE_EGENSKAPER nr. 11): viljen. Holdt du fingeren på skjermen mot de falske varslene i introen (G3C.az.hold(): 0–1, Fable), er Azelf svakere:
   opptil −AZHP HP og −AZATK styrke ved 1, lineært. Bare i et raid, bare på det første forsøket, aldri lagret (B.az lever i kampen), som celPower. RAIDMK[482]. */
const AZHP = 0.3, AZATK = 0.2;
function azPower(B) { const f = B && B.foe && B.foe[0]; if (!f || !B.tr || B.tr.leg !== 482 || B.tr.dk || B.mode !== 'raid' || B.show || !RAIDMK[482] || typeof G3C === 'undefined' || !G3C.az) return 0;
  const R0 = S.raid, p = R0 && !(R0.tries > 0) ? Math.max(0, Math.min(1, +G3C.az.hold() || 0)) : 0; if (!(p > 0.005)) return 0;
  const k = 1 - AZHP * p, a = 1 - AZATK * p; f.max = Math.max(1, Math.round(f.max * k)); f.hp = f.max; f.big = (f.big || 1) * k; if (f.st) { f.st[1] = Math.round(f.st[1] * a); f.st[3] = Math.round(f.st[3] * a); }
  B.az = p; if (BT.v && BT.v.foe && BT.v.foe.i === 0) BT.v.foe.hp = f.hp; return p; }
/* Dagens event: dine egne som får noe ut av det (laget først, så de sterkeste i boksen). */
function evWho(e, n) {
  const l = S.mons.map(m => ({ m, b: evBoost(m, e), on: S.party.includes(m.u) })).filter(x => x.b.m > 1 || x.b.mega);
  return l.sort((a, b) => (b.on - a.on) || b.m.lv - a.m.lv).slice(0, n || 6);
}
/* rd = raidskjermen: Mega Surge gjelder ikke i raid (S2), så merket «Mega today» vises ikke der. */
const evTag = (m, rd) => { const b = evBoost(m); return b.mega ? (rd ? '' : '<span class="pill mgp">Mega today</span>') : b.m > 1 ? `<span class="pill evp">+${Math.round((b.m - 1) * 100)} %${b.lv ? ' · Lv ' + b.lv : ''}</span>` : ''; };
const evMon = x => `<button type="button" class="evm${x.on ? ' on' : ''}" data-a="mon" data-u="${x.m.u}">${spr(x.m.id, { sh: x.m.sh, mega: x.b.mega || x.m.mega, s: '52px' })}<b>${esc(mName(x.m))}</b><span class="sm tn">${x.b.mega ? 'Mega' : '+' + Math.round((x.b.m - 1) * 100) + ' %'}${x.b.lv ? ' · Lv ' + x.b.lv : ''}</span><span class="sm">${x.on ? 'on the team' : 'in the box'}</span></button>`;
/* Dagens event som symbol over modusen: ett trykk viser hva det gjør. Nytt (ikke åpnet ennå) pulserer det. */
function evChip(e) {
  const I = evInfo(e);
  return `<button type="button" class="evchip${e.seen ? '' : ' new'}" data-a="evinfo" style="--ec:${I.c};--ec2:${I.c2 || I.c}" aria-label="Special event: ${esc(I.n)}. Tap to see what it does"><span class="evc-ic" aria-hidden="true">${I.ic}</span><span class="sp"><span class="evc-k">Special event · today only</span><b>${esc(I.n)}</b><span class="evc-s">${esc(I.s)}</span></span><span class="evc-go">${e.seen ? 'Details' : 'Tap to see'} ›</span></button>`;
}
/* Mega Surge: de du kan velge blant (alle du eier som har en Mega-form, laget først). Et trykk velger eller velger bort; høyst SURGEN. */
function surgePickEl(e) {
  const on = surgeList(e), l = surgeCan().slice(0, 12);
  return `<p class="sm evpk-h" style="position:relative;text-align:center"><b class="tn">${on.length} of ${SURGEN}</b> chosen · tap to choose who starts Mega Evolved</p>
    <div class="evms">${l.map(m => { const k = megaOpts(m.id), g = k.includes(m.ms) ? m.ms : k[0], sel = on.includes(m.u), team = S.party.includes(m.u);
      return `<button type="button" class="evm pk${sel ? ' on' : ''}" data-a="evpick" data-u="${m.u}" aria-pressed="${sel}">${spr(m.id, { sh: m.sh, mega: sel ? g : m.mega, s: '52px' })}<b>${esc(mName(m))}</b><span class="sm tn">${sel ? 'Mega today' : 'Lv ' + m.lv}</span><span class="sm">${team ? 'on the team' : 'in the box'}</span></button>`; }).join('')}</div>`;
}
/* Hva dagens event gjør, og hvem av dine som har glede av det. Åpnes fra symbolet over modusen og fra regelarket. */
function evSheet(e) {
  const I = evInfo(e), who = evWho(e, 6), stat = e.k === 'surge' || EVSTAT[e.k], pick = e.k === 'surge' && surgeCan().length > 0, rent = modeOn('factory') && MODESN < MODES.length && (e.k === 'surge' || e.k === 'type');
  ov(`<div class="row" style="justify-content:space-between"><button type="button" class="btn sm2" data-a="home">Back</button><span class="pill tn">Today only</span></div>
    <div class="evrev"><div class="evr-rays"></div><div class="evr-ic">${I.ic}</div><div class="evr-k">Special event ${hq('events', 'What are special events?')}</div><h1 class="evr-n">${esc(I.n)}</h1><p class="evr-s">${esc(I.s)}</p>
      <p class="evr-d">${esc(I.d)}${EVSTAT[e.k] ? ' The bonus stays if one of them Mega Evolves in battle.' : ''}</p>${rent ? `<p class="sm" style="position:relative;text-align:center">In Nightfall it counts for the rental Pokémon you pick.${e.k === 'surge' ? '' : ' Your own get it in raids.'}</p>` : ''}${e.k === 'stars' ? `<button type="button" class="btn wide" data-a="spotgo" style="position:relative;margin-top:10px">★ ${tl('Show the Spotlight Pokémon')}</button>` : ''}
      ${pick ? `<div id="evpk" style="position:relative;width:100%">${surgePickEl(e)}</div>` : stat ? (who.length ? `<div class="evms">${who.map(evMon).join('')}</div>` : '<p class="sm" style="position:relative;text-align:center">None of your own Pokémon qualify today. It costs you nothing: everything else is as usual.</p>') : ''}
      <p class="sm" style="text-align:center">Events are only ever for you, never for your opponents. Nothing gets harder, and nothing is lost if you sit it out.</p></div>
    <div class="acts">${stat && (who.some(x => !x.on) || (pick && surgeCan().some(m => !S.party.includes(m.u)))) || e.k === 'camp' ? `<button type="button" class="btn" data-a="tab" data-k="lag">${e.k === 'camp' ? 'Open your team to train' : 'Change your team'}</button>` : e.k === 'lucky' ? '<button type="button" class="btn" data-a="tab" data-k="butikk">Packs are in the Shop</button>' : ''}<button type="button" class="btn gold" data-a="home">Got it</button></div>`, 'tint evov', I.c);
}
/* Rundens kamper som streker: de du har slått, i fargen til klassen (L.seen = klasse + nummer), den som venter, og finalen med gullkant.
   lgd1: dagens doble (lgdList i league.js) er delte streker med oransje kant, og linja under sier hvilke kamper det er. */
function lapPips() {
  const L = S.lad, cls = (L.seen || []).map(s => ORDER.find(k => s.indexOf(k) === 0 && /^\d+$/.test(s.slice(k.length))) || 'trainer'), dl = lgdList();
  return `<div class="lgp ten" role="img" aria-label="Battle ${L.n + 1} of ${LAPN} in this lap${dl.length ? ` · double battle${dl.length > 1 ? 's' : ''}: ${dl.map(n => n + 1).join(' and ')}` : ''}">${Array.from({ length: LAPN }, (_, n) => `<i class="${n < L.n ? 'on c' + clsI(cls[n] || 'trainer') : n === L.n ? 'cur' : ''}${n === LAPN - 1 ? ' ul' : ''}${dl.includes(n) ? ' d2' : ''}"></i>`).join('')}</div>${dl.length ? lgdLine(dl) : ''}`;
}
/* lgd1: merket for en dobbel (to ringer side om side), linja under rundens streker og kortet på oppstillingen. */
const LGDIC = '<svg class="lgdi" viewBox="0 0 24 14" aria-hidden="true"><circle cx="7.5" cy="7" r="5.6"/><circle cx="16.5" cy="7" r="5.6"/></svg>';
const lgdTag = big => `<span class="lgdb${big ? ' big' : ''}">${LGDIC}Double Battle</span>`;
const lgdLine = dl => `<div class="lgd-l">${lgdTag()}<span class="sm tn">${tl(dl.length > 1 ? 'Battles {a} and {b} today · two against two' : 'Battle {a} today · two against two', { a: dl[0] + 1, b: dl[1] + 1 })}</span></div>`;
const lgdPre = () => `<div class="card lgdpre">${lgdTag(1)}<p class="sm">${tl('Two of yours against two of theirs. The two you tap lead, side by side.')}</p></div>`;
/* Hvem som venter, sies ikke: bare det reglene alltid lover (en trener først, en Champion eller noen større til slutt). */
const nextHint = () => { const L = S.lad, n = L.n, t = L.next && L.next.n === n && L.next.lap === L.lap ? L.next : null; return t && t.ch ? 'A challenger is waiting' : n <= 0 ? 'A trainer to start with' : n >= LAPN - 1 && divPromo() ? (divN() >= DIVN ? 'The final: defend your title' : `The final: the ${divOf().n} champion`) : n >= LAPN - 1 ? 'The final: a Champion, or someone greater' : FORKN.includes(n) && (L.won || 0) >= FORKMIN && !(t && t.fail) ? 'Two trainers are waiting: you choose' : 'Who is next? You find out in the intro'; };
/* Det hver modus er, på valgskjermen og i teksten ellers. */
const MODEIC = { get league() { return icn('flag'); }, get factory() { return icn('tower'); }, get pwt() { return icn('cup'); }, get ''() { return icn('sword'); } };
const pipsEl = (n, used) => `<span class="pips" role="img" aria-label="${Math.max(0, n - used)} of ${n} attempts left today">${Array.from({ length: n }, (_, i) => `<i${i < n - used ? ' class="on"' : ''}></i>`).join('')}</span>`;
/* Valget av dagens modus. Åpnes av «Done for today», og fra kortet på forsiden hvis valget ble utsatt. Først velges et kort, så bekreftes det:
   valget gjelder hele kampdagen og kan ikke gjøres om. */
function modeSheet() {
  if (!S.lad.day || !modePicks()) { closeOv(); return render(); }
  const bo = dayBoost(), L1 = S.lad, R = S.fac.run, WR = pwtRun(), wc = WR ? CUPS[WR.wd] : cupNow(), W = pwt(), wo = wkOffer(), sel = MODES.includes(BT.msel) || (BT.msel === 'week' && wo) || (BT.msel === 'gym' && gd2()) ? BT.msel : '';
  const C = {
    league: { s: `${leagueTag()} · ${L1.n >= LAPN - 1 ? 'the final' : L1.n <= 0 ? 'a new lap' : 'the class rises'}`, d: 'Your own team', a: ladLives() > 1 ? 'You can lose once and try again' : 'One loss ends the lap', n: ladLives(), u: ladFails() },
    factory: { s: R ? `${FACACT[R.round] || ''} · ${R.w}/${FACN} · streak ${R.streak}` : `Rental Pokémon at Lv ${FACLV}${facBestTxt()}`, d: R ? 'Rental Pokémon' : '', a: `${FACLIVES} runs · a loss ends a run`, n: FACLIVES, u: facFails() },
    pwt: { s: `Today: ${wc.n}${(WR ? WR.dk : pwtDark(wc)) ? ' · mystery entrant' : ''}`, d: 'A cup, three on three', a: 'One cup · a loss ends it', n: 1, u: W.day === S.lad.day && !WR ? 1 : 0 }
  };
  ov(`<div class="row" style="justify-content:space-between"><button type="button" class="btn sm2" data-a="home">Not now</button><span class="pill tn">Choose 1 of ${MODES.length + (wo ? 1 : 0) + (gd2() ? 1 : 0)}</span></div>
    <div><h1 class="big" style="font-size:30px">Today's mode ${hq('modes', 'What are the modes?')}</h1><p class="sm" style="margin-top:6px">${tl('Pick one way to battle today.')}</p>${lgOpen() ? `<p class="sm" style="margin-top:6px"><b>${tl('The Trainer League is open for everyone today, whatever you pick.')}</b></p>` : ''}</div>
    <div class="mdl">${wo ? wkModeCard(wo, sel === 'week') : ''}${gd2() ? gdModeCard(sel === 'gym') : ''}${MODES.map(k => `<button type="button" class="mdc${sel === k ? ' on' : ''}${bo.mode === k ? ' bo' : ''}" data-a="msel" data-k="${k}" aria-pressed="${sel === k}">
      <span class="mdc-top"><span class="ficon">${MODEIC[k]}</span><span class="sp"><b>${MODEN[k]}${k === 'league' && jOn() && !(S.jx || {}).b ? ' <i class="mdc-st">Start here</i>' : ''}</b><span class="sm tn">${esc(C[k].d ? C[k].d + ' · ' : '')}${esc(C[k].s)}</span></span>${pipsEl(C[k].n, C[k].u)}</span>
      <span class="mdc-f"><span class="pill tn">Coins ×${smFor(k)}</span>${bo.mode === k ? `<span class="bonus">Bonus today · coins ×${DAYCOIN}</span>` : ''}${k === 'league' && lgOpen() ? `<span class="pill tn">${tl('Open today anyway')}</span>` : ''}<span class="sm">${esc(C[k].a)}</span></span></button>`).join('')}</div>
    <p class="sm" style="text-align:center">${tl('Coins ×{x} from your {t} of focus today.', { x: studyMult(), t: hm(ladMin()) })}</p>
    <div class="acts"><button type="button" class="btn gold" id="mgo" data-a="mgo"${sel ? '' : ' disabled'}>${sel === 'week' ? 'Set out on the Expedition' : sel === 'gym' ? tl('Be the Gym Leader today') : sel ? `Play the ${MODEN[sel]} today` : 'Tap a mode to choose it'}</button></div>`, 'tint modeov', 'var(--gold)');
}
/* Hva kampdagen heter når den ikke er i dag. */
const dayWord = d => { if (!d || d === dayKey()) return 'today'; if (d === dayKey(addDays(new Date(), -1))) return 'yesterday'; const q = d.split('-').map(Number); return 'on ' + new Date(q[0], q[1] - 1, q[2]).toLocaleDateString('en-US', { weekday: 'long' }); };
/* Simuler og «Not today»: står under knappen i modusen som er valgt. */
const simRow = () => `<div class="row simrow"><button type="button" class="btn sp nf" data-a="sim"${simCan() ? '' : ' disabled'}>${S.lad.simno === S.lad.day ? 'Simulation undone' : `Simulate · ${Math.round(SIMPAY * 100)} %`}</button><button type="button" class="btn sp nf" data-a="skipday">Not today</button></div>`;
/* Resultatet av en simulering som venter på svar: godta eller angre. Hvem du møtte, står ikke her. */
function simCard() {
  const Q = simPending(); if (!Q) return '';
  const xp = Q.xp.reduce((n, x) => n + x[1], 0);
  return `<div class="card stack simc"><div class="row" style="justify-content:space-between"><b>Simulated · ${MODEN[Q.k]}</b><span class="pill tn">Waiting for you</span></div>
    <p class="sm">The game played ${Q.played} ${Q.played === 1 ? 'battle' : 'battles'} with your team and won ${Q.won}.</p>
    <div class="gain"><div><b class="tn">+${nb(Q.coins)}</b><span class="sm">coins</span></div><div><b class="tn">+${nb(xp)}</b><span class="sm">XP for the team</span></div></div>
    <p class="sm tn">${Math.round(SIMPAY * 100)} % of what the battles paid. No Rare Candy, items, encounters or medals${Q.k === 'league' ? ', but the lap counts for your stars' : ''}.</p>
    <div class="row"><button type="button" class="btn sp gold" data-a="simok">Accept</button><button type="button" class="btn sp" data-a="simundo">Undo</button></div>
    <p class="sm tn">Undo, and nothing happened: the battles are yours to fight, but you cannot simulate again ${dayWord(Q.day)}.</p></div>`;
}
/* KAMPENE PÅ FORSIDEN (Dusk): ett kort per modus med navn, hvor du står, forsøkene og én knapp. Forklaringene (hva modusen er, hvordan myntene
   regnes, vanskelighetsgraden) ligger bak «i» (modeInfo). Tilstandene er de samme som før: ikke åpnet, gårsdagens kamper, valget som venter,
   stengt, og hver modus som åpen, tapt eller ferdig. */
const modeHead = (k, sub, right) => `<div class="mode-h"><span class="ficon">${MODEIC[k]}</span><span class="sp"><b>${k ? MODEN[k] : 'Battles'}</b><span class="sm tn">${sub}</span></span><button type="button" class="hq" data-a="minfo" data-k="${k}" aria-label="About ${k ? 'the ' + MODEN[k] : 'the battles'}">i</button></div>${right ? `<div class="mode-t">${right}</div>` : ''}`;
/* Arket bak «i»: det som før sto som avsnitt på forsiden. k = modusen, eller '' for kampene samlet. */
function modeInfo(k) {
  const L = S.lad, bo = dayBoost(), old = dayOld(), one = MODESN < MODES.length, on = MODES.filter(modeOn), R = S.fac.run, WR = pwtRun(), wc = WR ? CUPS[WR.wd] : cupNow();
  const what = {
    league: `${LAPN} battles a lap, and the class rises as you go: a trainer first, a Champion at the end. Your own team of six. XP for the whole team after each battle, and bosses give Rare Candy and items. ${ladLives() > 1 ? 'You can lose once and try again against the same trainer.' : 'One loss ends the lap, and the next one starts from battle 1.'} Before some battles you choose between two trainers, and now and then a wandering challenger takes the place of a battle.${lgd() ? ' Some battles are double battles, two against two: the lap shows which, so you know before you pick the two that lead.' : ''}`,
    factory: `A run through the night with rented Pokémon: rent 4 of 7, everything at Lv ${FACLV}. ${FACEND} acts of ${FACN - 1} trainers and a Warden. No Bag here. You win coins, items and encounters, and your own team gets XP for every win. A loss ends the run, and you have ${facLives()} runs a day. It gets harder with every battle, and the run is won at daybreak, after act ${FACEND}.`,
    pwt: `A knockout cup that changes with the day of the week: three rounds, three on three. You both see each other's whole team, and both pick three in secret. No Bag. Every round pays coins and XP for your own team, and the winner takes a trophy and ${aN(PACKS[wc.pk].n)}. Some days a mystery entrant waits in the final.`,
    gym: `You are the Gym Leader: pick a type and 3 to 6 of your own Pokémon of that type, at most one legendary and one Mega, all at Lv ${GDLV}. Five trainers come for your badge, and then a super challenger: a hero from the games. Win all six and the badge is yours, with shiny odds ×2 for the type and an Egg of the type. Then keep defending: every battle is harder and every win pays more. A loss ends the defense, and you have ${GDTRY} attempts a day. No Bag, and your team is fresh for every battle.`
  };
  const bonus = { league: '+30% XP and better odds for Rare Candy today.', factory: '1.5× luck on items and encounters today.', pwt: '' };
  const day = L.day ? `<div><div class="lab">Coins ${hq('bonus', 'What is the battle bonus?')}</div><p class="sm tn">Coins ×${k ? smFor(k) : evSm()}${k ? ` in the ${MODEN[k]}` : ''}: ×${studyMult()} from ${hm(ladMin())} of focus${L.day !== dayKey() ? ' that day' : ' today'}${k && bo.mode === k ? `, ×${DAYCOIN} for ${old ? "that day's" : "today's"} bonus mode` : ''}${evIs('gold') ? `, ×${EVCOIN} for the Gold Rush` : ''}. Your goal of ${hm(goalMin())} gives ×${goalTop().toFixed(1)} from focus.${k === 'league' && firstWin() && modeOn('league') && !dayShut() && DVPURSE ? ` Your first League win ${old ? 'of that day' : 'today'} earns the ${divOf().n} prize, paid when the lap ends.` : ''}</p>
      <p class="sm tn" style="margin-top:6px">Difficulty: ${diff().n} · coins ×${diff().coin}, XP ×${diff().xp}. Change it under Profile.</p></div>` : '';
  const off = MODES.filter(m => !modeOn(m)).map(m => 'the ' + MODEN[m]);
  openSheet(`<h2 class="h" style="margin:0">${k ? MODEN[k] : 'Battles'} ${hq('modes', 'What are the modes?')}</h2>
    <p class="sm">${k ? what[k] : `${MODES.includes('pwt') ? 'League, Nightfall or World Tournament' : 'League or Nightfall'}: ${one ? 'you choose one when the battles open' : 'all three are yours once the battles open'}. They open when today has ${OPENMIN} minutes of focus and you tap Done for today.`}</p>
    ${k && bo.mode === k && bonus[k] ? `<p class="sm" style="color:var(--gold)">${bonus[k]}</p>` : ''}
    ${k === 'league' && ladLost() ? '<p class="sm">Your team keeps the XP it earned in the lap.</p>' : ''}${k === 'league' && ladDone() ? '<p class="sm">The next lap has stronger trainers and better rewards.</p>' : ''}
    ${day}
    ${k && one && L.day && on.length === 1 && off.length ? `<p class="sm tn">${old ? 'That day\'s' : 'Today\'s'} mode is the ${MODEN[on[0]]}. ${off.join(' and ').replace(/^t/, 'T')} open again on your next battle day.</p>` : ''}
    ${old && L.day ? `<p class="sm">These are the battles you opened ${dayWord(L.day)}. They pay by that day's focus and that day's bonus mode, and they close when you start a focus session.</p>` : ''}
    <button type="button" class="btn wide" data-a="close">Close</button>`);
}
function ladderCard() {
  const L = S.lad, bo = dayBoost(), R = S.fac.run;
  const prog = lapPips(), row = `<div class="lrow myst"><span class="tsb qmb" aria-hidden="true"><i>?</i></span><div class="sp"><b>${nextHint()}</b>${lgdNext() && !ladDone() && !ladLost() ? `<div>${lgdTag()}</div>` : ''}</div></div>`;
  const tag = m => bo.mode === m ? `<span class="bonus">Bonus ×${DAYCOIN}</span>` : '';
  /* World Tournament: dagens cup. */
  const W = pwt(), WR = pwtRun(), wc = WR ? CUPS[WR.wd] : cupNow();
  const charm = S.charm > 0 ? `<p class="sm au" style="text-align:center">Shiny Charm: ${CHARM.m}× shiny odds for your next ${S.charm} focus session${S.charm > 1 ? 's' : ''}.</p>` : '';
  /* Ingen kampdag er åpen – eller den som står åpen, er fra en tidligere dag og ferdig: da er forsiden tilbake til vanlig, og kampene åpnes med «Done for today». */
  if (!L.day || (dayOld() && dayDone())) return `${rchCard()}${divChestCard()}<div class="card mode">${modeHead('', leagueTag())}${divRow()}${row}${prog}
    ${openNeed() > 0 ? `<p class="sm tn au" style="text-align:center">${openNeed()} more ${openNeed() === 1 ? 'minute' : 'minutes'} of focus today opens them.</p>` : ''}<button type="button" class="btn wide${openNeed() > 0 ? '' : ' pri'}" data-a="bdone"${openNeed() > 0 ? ' disabled' : ''}>Open the battles</button></div>${charm}`;
  /* Kamper fra en tidligere dag kan tas helt til en ny økt starter. Da gjelder den dagens fokus og den dagens bonus, og det skal være tydelig. */
  const old = dayOld(), when = dayWord(L.day), oldc = old ? `<div class="card oldday"><div class="row" style="justify-content:space-between"><b>Battles from ${when.replace(/^on /, '')}</b><span class="pill tn">${dayDone() ? 'Done' : 'Not played yet'}</span></div><p class="sm" style="margin-top:4px">Coins ×${studyMult()} from ${hm(ladMin())} that day. They close when you start a session.</p></div>` : '';
  /* Kampene er åpnet, men dagens modus er ikke valgt ennå (valget ble utsatt). */
  if (modePicks() > 0 && !dayShut()) return `${oldc}<div class="card mode modeask">${modeHead('', 'Pick one mode for the day', `<span class="pill tn">Choose 1 of ${MODES.length + (wkOffer() ? 1 : 0) + (gd2() ? 1 : 0)}</span>`)}${wkOffer() ? `<p class="sm" style="color:var(--gold)">${tl('The Expedition is open today.')}</p>` : ''}
    <button type="button" class="go" data-a="mopen">Choose ${old ? 'the' : "today's"} mode</button><button type="button" class="btn wide nf" data-a="skipday">Not today · no battles</button></div>${charm}`;
  /* Kampdagen er stengt uten at en modus er valgt («Not today» før valget). */
  if (modePicks() > 0) return `${oldc}<div class="card mode">${modeHead('', `No battles ${when}`, '<span class="pill tn">Closed</span>')}<p class="sm">They open again after your next day of focus.</p></div>${charm}`;
  const on = MODES.filter(modeOn), E = evNow();
  /* Stengt («Not today» eller simulert), eller en simulering som venter: da står det i stedet for kampknappen. */
  const shut = dayShut() ? `<p class="sm">${L.simd === L.day ? 'The game played these battles for you' : 'No battles'} ${when}. They open again after your next day of focus.</p>` : simPending() ? '<p class="sm">A simulated result is waiting above. Accept it or undo it first.</p>' : '';
  const keepb = S.fac.keep && S.fac.keep.length ? `<button type="button" class="btn wide gold" data-a="fkeeps">${icn('gift')}Keep one of your rentals</button>` : '';
  const coins = k => `<span class="pill tn au">Coins ×${smFor(k)}</span>`;
  const cards = {
    league: `<div class="card mode" id="mode-league">${modeHead('league', leagueTag(), `${tag('league')}${coins('league')}${pipsEl(ladLives(), ladFails())}`)}${divRow()}${row}${prog}
      ${shut || (ladLost() ? `<p class="sm">The lap ended at battle ${(L.fell || 0) + 1} of ${LAPN}. A new lap starts on your next battle day.</p>` : ladDone() ? '<p class="sm">You cleared the lap today. The next one opens on your next battle day.</p>' : `<button type="button" class="go${L.n >= LAPN - 1 ? ' gold' : ''}" data-a="bpre">${S.lad.next && S.lad.next.fail ? 'Rematch' : 'Battle'}</button>${betRow()}${simRow()}`)}</div>`,
    factory: `<div class="card mode" id="mode-factory">${modeHead('factory', R ? `${FACACT[R.round] || ''} · ${R.w}/${FACN} · streak ${R.streak}` : `Rent 4 of 7 · Lv ${FACLV}${facBestTxt()}`, `${tag('factory')}${coins('factory')}${pipsEl(facLives(), facFails())}`)}
      ${facLuck() > 0 ? `<button type="button" class="flkrow flkb" data-a="fluck" aria-label="Night luck"><span class="sm">Night luck</span>${luckBar(facLuck(), 'wide')}<span class="sm tn">${facLuck() >= FACLUCKN ? 'a rare ball next' : `${facLuck()} / ${FACLUCKN}`}</span></button>` : ''}
      ${keepb}${shut || (facLost() ? `<p class="sm">Your runs for today are used. ${esc(nfBack())}</p>` : `<button type="button" class="go" data-a="fenter">${R ? 'Continue the run' : 'Enter the night'}</button>${simRow()}`)}</div>`,
    pwt: `<div class="card mode" id="mode-pwt">${modeHead('pwt', `${esc(wc.n)}${(WR ? WR.dk : pwtDark(wc)) ? ' · mystery entrant' : ''} · ${WR ? `${ROUNDN[WR.r]} · round ${WR.r + 1} of ${PWTN}` : 'three on three'} · Lv ${WR ? WR.lv : pwtLv()}${W.won ? ` · ${W.won} ${W.won === 1 ? 'trophy' : 'trophies'}${W.gold ? `, ${W.gold} gold` : ''}` : ''}`, `${tag('pwt')}${coins('pwt')}${pipsEl(1, pwtOpen() ? 0 : 1)}`)}
      ${shut || (pwtOpen() ? `<button type="button" class="go" data-a="wenter">${WR ? 'Continue the cup' : 'Enter the cup'}</button>${simRow()}` : '<p class="sm">You have played today\'s cup. A new one opens after your next day of focus.</p>')}</div>`
  };
  return `${oldc}${rchCard()}${divChestCard()}${simCard()}${E ? evChip(E) : ''}${modeOn('week') ? wkCard() : ''}${gdOn() ? gdCard(shut) : ''}${on.map(k => cards[k]).join('')}${charm}`;
}
/* ---------- Steg 1c.5: utfordreren, veiskillet og premieballene på skjermen ---------- */
/* Utfordreren står på oppstillingen i stedet for spørsmålstegnet: hvem det er, sies, men ikke hvilken art esset er. */
const chlCard = t => `<div class="card chlc"><div class="pre-foe">${tsprite(POOL.trainer[t.i][1])}<div class="sp"><div class="chl-k">A challenger appears</div><b style="font-size:19px">Wanderer ${esc(t.ch.nm)}</b>
  <div class="sm" style="margin-top:4px">${tl('A team built around a shiny. Win, and its kind waits in your grass as a shiny, with double coins. Lose, and the lap simply goes on.')}</div></div></div>${lapPips()}</div>`;
/* Veiskillet: to kort, den høyeste klassen til høyre. Et trykk velger, og valget kan gjøres om til kampen starter. */
function forkCard(F) {
  return `<div class="card forkc"><div class="sm">${tl('Two trainers are waiting. Pick the one you want to battle.')}</div>
    <div class="fork">${F.o.map(forkInfo).map((x, i) => `<button type="button" class="fkb${F.s === i ? ' on' : ''}${i ? ' fk-b' : ''}" data-a="fork" data-i="${i}" aria-pressed="${F.s === i}"><span class="tsb qmb" aria-hidden="true"><i>?</i></span><b>${esc(x.cn)}</b><span class="ty" style="background:var(--t${x.ty})">${TYN[x.ty]}</span><span class="fk-l">${x.loot.map(s => `<i>${s}</i>`).join('')}</span><span class="sm tn">${x.n} Pokémon</span><span class="fk-c tn">${nb(x.coins)} coins</span></button>`).join('')}</div>
    <p class="sm" style="text-align:center">${tl('Who it is shows in the intro, as always.')}</p>${lapPips()}</div>`;
}
/* PREMIEBALLENE (W4): cuppremien åpnes som ballene i Frontier (samme scene, .fstage), én ball om gangen, og et trykk hopper over.
   res.pz = møtene, res.pzo = hvor mange som er åpnet, BT.pzr = { i, tm } mens en ball åpnes. Møtene ligger alt i gresset. */
const PZCALL = { sh: 'Shiny!', star: 'Born a star!' };
const pzBall = e => e.rr === 'star' ? 'dusk' : ['poke', 'poke', 'great', 'ultra', 'master'][e.t] || 'poke';
const pzTile = (e, open, lg) => open ? `<span class="pzt open${e.rr ? ' rr-' + e.rr : ''}">${spr(e.id, { sh: e.sh, s: lg ? '64px' : '46px' })}<small>${esc(D(e.id)[0])}</small>${e.rr ? `<em>${e.rr === 'sh' ? 'Shiny' : 'Born star'}</em>` : ''}</span>` : `<span class="pzt${e.rr ? ' rare' : ''}">${ballEl(pzBall(e), lg ? '48px' : '38px')}</span>`;
const pzCard = res => { const n = res.pzo || 0, l = res.pz; return `<div class="card stack pzc"><div class="row" style="justify-content:space-between"><b>Your prize</b><span class="sm tn">${n >= l.length ? 'waiting in the grass' : 'three encounters'}</span></div>
  <div class="pzr">${l.map((e, i) => pzTile(e, i < n)).join('')}</div>${n < l.length ? `<button type="button" class="btn wide gold" data-a="pzopen">${l.some((e, i) => i >= n && e.rr) ? 'Open the balls · one looks rare' : 'Open the balls'}</button>` : ''}</div>`; };
const pzStage = e => `<button type="button" class="fstage k-${e.rr === 'sh' ? 'sh' : e.rr === 'star' ? 'ace' : pzBall(e)}" id="fstage" data-a="pzopen" style="--tc:var(--t${D(e.id)[1]})" aria-label="Opening the ball. Tap to skip."><span class="fst-g" aria-hidden="true"></span><span class="fst-r" aria-hidden="true"></span><span class="fst-b">${ballEl(pzBall(e), '84px')}</span><span class="fst-s">${spr(e.id, { ani: 1, sh: e.sh, s: '132px' })}</span><b class="fst-c">${PZCALL[e.rr] || ''}</b><small class="fst-n">${esc(D(e.id)[0])}</small><span class="fst-k">tap to skip</span></button>`;
function pzScreen() {
  const res = BT.res, l = res && res.pz; if (!l) return overview();
  const n = res.pzo || 0, T = BT.pzr, all = n >= l.length && !T;
  ov(`<div class="row" style="justify-content:flex-end"><span class="pill tn">${esc(res.cup || 'World Tournament')}</span></div>
    <div><h1 class="big">${all ? 'Into the grass.' : 'Your prize.'}</h1><p class="mut" style="margin-top:6px">${all ? tl('All three are waiting in your encounters.') : tl('Three balls, three encounters. A ball that looks different holds something rare.')}</p></div>
    <div class="pzr lg">${l.map((e, i) => pzTile(e, i < n && !(T && T.i === i), 1)).join('')}</div>
    <div class="acts fact"><button type="button" class="btn gold" data-a="${all ? 'pzdone' : 'pzopen'}">${T ? 'Skip' : all ? 'Done' : n === l.length - 1 ? `Open the last ball · ${n}/${l.length}` : `Open the ${n ? 'next' : 'first'} ball · ${n}/${l.length}`}</button></div>
    ${T ? pzStage(l[T.i]) : ''}`, 'tint', 'var(--gold)');
}
function pzReveal() {
  const res = BT.res, T = BT.pzr, e = res && res.pz && T ? res.pz[T.i] : null, st = $('#fstage'); if (!e || !st) return pzEnd();
  const big = !!e.rr, n = Math.min(5, 1 + (e.t || 0) + (big ? 1 : 0)), wobs = big ? 3 : e.t >= 2 ? 2 : 1, gap = big ? 430 : 250; let t = big ? 380 : 140;
  T.tm = []; const at = (ms, f) => T.tm.push(setTimeout(() => { if (BT.pzr === T && $('#fstage')) f(); }, ms));
  preSpr(e.id, { ani: 1, sh: e.sh });
  if (big) { st.classList.add('grand'); sfx.frise(); buzz(20); }
  for (let k = 0; k < wobs; k++) { at(t, () => { const s = $('#fstage'); s.classList.remove('wob'); void s.offsetWidth; s.classList.add('wob'); sfx.wob(k + (big ? 2 : 0)); buzz(big ? 25 + 15 * k : 14); }); t += gap; }
  if (big) t += 260;
  at(t, () => { const s = $('#fstage'); s.classList.remove('wob'); s.classList.add('burst'); sfx.fpop(n, e.rr === 'sh' ? 'sh' : e.rr ? 'ace' : ''); buzz(big ? [40, 30, 40, 30, 220] : 30); cry(e.id, big ? 350 : 120, 0.38); if (e.sh) setTimeout(() => { if (BT.pzr === T) shinyFx($('#fstage .fst-s')); }, 420); });
  at(t + (big ? 2100 : 720), pzEnd);
}
function pzEnd() { const T = BT.pzr; if (T && T.tm) T.tm.forEach(clearTimeout); BT.pzr = null; pzScreen(); }
/* lgd1: en dobbel i ligaen. dbl.js og dblui.js hentes (står i sw.js, så det går uten nett), og kampen spilles i dblRun (dblui.js). */
/* vs1 (polish 15.12): KVITTERINGEN. Er dobbeltkampen ikke hentet ennå (dbl.js og dblui.js, rundt et sekund første gang), sier knappen fra med en gang og tar ikke
   flere trykk, så trykket synes. Starter ikke kampen (fairGate, en kamp på en annen enhet) eller feiler hentingen, står knappen som før. */
function lgdStart() {
  const b = typeof dblTest === 'function' ? null : $('#ov [data-a="bgo"]'), t0 = b ? b.innerHTML : '';
  if (b) { if (b.dataset.wait) return; b.dataset.wait = '1'; b.setAttribute('aria-busy', 'true'); b.style.opacity = '.75'; b.textContent = tl('Getting the battle ready…'); }
  const back = () => { if (b && b.isConnected) { delete b.dataset.wait; b.removeAttribute('aria-busy'); b.style.opacity = ''; b.innerHTML = t0; } };
  dblLoad().then(() => { if (!ladderOpen() || (BT.B && !BT.B.over && BT.busy)) return back(); const D = newBattle(BT.lead, BT.lead2); dblRun(D); if (BT.B !== D) back(); }, () => { back(); toast('The double battle could not be loaded. Check the connection and try again.'); });
}
/* Oppstilling før en ligakamp: hvem du møter, hva de gir, og hvem av dine som går ut først. */
function preBattle() {
  /* Motstanderen trekkes nå (og står fast), men vises ikke: den kommer fram i introen. */
  const t = nextTrainer(), L = S.lad, team = S.party.map(monBy).filter(Boolean), lv = Math.round(leagueLv());
  tPre(t && { kind: t.k });   /* vs1: trenerens arenafil hentes nå */
  if (!S.party.includes(BT.lead)) BT.lead = S.party[0];
  const F = forkNow(), D2 = lgdAt(L.n, t), led = u => u === BT.lead || (D2 && u === BT.lead2);   /* lgd1: en dobbel: to leder */
  if (D2 && (!S.party.includes(BT.lead2) || BT.lead2 === BT.lead)) BT.lead2 = S.party.find(u => u !== BT.lead && monBy(u));
  if (D2) dblLoad().catch(() => {});   /* hentes mens du velger (lgdStart) */
  ov(`<div class="row" style="justify-content:space-between"><button type="button" class="btn sm2" data-a="home">Back</button><span class="pill tn">${esc(leagueTag())}</span></div>
    ${t.ch ? chlCard(t) : F ? forkCard(F) : `<div class="card mystc"><div class="pre-foe"><span class="tsb qmb big" aria-hidden="true"><i>?</i></span><div class="sp"><div class="sm">${L.n <= 0 ? 'Class 1 of 9 · the lap starts here' : L.n >= LAPN - 1 && t.dch ? (divN() >= DIVN ? 'Title defense' : 'Division champion') : L.n >= LAPN - 1 ? 'The final of the lap' : 'The class rises as you go'}</div><b style="font-size:19px">${nextHint()}</b>
      <div class="sm tn" style="margin-top:4px">${t.dch ? `${divOf().n} champion · Lv ${leaguePlan(t).lv} · trained for ${divOf(Math.min(DIVN, divN() + 1)).n}` : divN() <= 1 ? `Around your team's level (Lv ${Math.min(lv, divOf().hi)})` : divOpp(divOf())}</div><div class="sm tn" style="margin-top:4px;color:var(--gold)">Higher class, more coins · ${diff().n}</div></div></div>${lapPips()}</div>`}
    ${D2 ? lgdPre() : ''}<div><div class="lab">${D2 ? 'Your team · tap the two that lead' : 'Your team · tap the one that leads'}</div><div class="lineup">${team.map(m => `<button type="button" data-a="blead" data-u="${m.u}" class="${led(m.u) ? 'lead' : ''}">${spr(m.id, { it: m.item, sh: m.sh, mega: m.mega })}<span class="sp"><b>${esc(mName(m))}</b><br><span class="sm tn">Lv ${m.lv} · ${m.mv.map(x => esc(MOVES[x][0])).join(', ')}</span> ${evTag(m)}</span>${hasNews(m) ? '<span class="bang">!</span>' : ''}${led(m.u) ? '<span class="pill">Leads</span>' : ''}</button>`).join('')}</div></div>
    ${tipEl('bat', tl('Tap FIGHT and pick a move. The number on a move shows how hard it hits: 2× is strong, ½ is weak.'), 0)}
    <div class="acts"><button type="button" class="btn gold" data-a="bgo"${F && F.s < 0 ? ' disabled' : ''}>${F && F.s < 0 ? 'Pick your opponent' : 'Start battle'}</button><button type="button" class="btn nf" data-a="bteam">Edit team</button></div>`, 'tint', 'var(--sage)');
}
/* ---------- Kampskjermen ---------- */
const hpCol = f => f > 0.5 ? '#48d868' : f > 0.2 ? '#f8c830' : '#f05038';
const STAG = { par: 'PAR', slp: 'SLP', frz: 'FRZ', brn: 'BRN', psn: 'PSN' };
/* Den taggete flaten bak FIGHT: en avrundet firkant med tenner hele veien rundt. */
const BURST = (() => { const pts = [], N = 40, pw = (v, e) => Math.sign(v) * Math.pow(Math.abs(v), e); for (let i = 0; i < N; i++) { const a = (i + 0.5) / N * 6.2832, r = i % 2 ? 0.86 : 1; pts.push((200 + pw(Math.cos(a), 0.6) * 196 * (i % 2 ? 0.93 : 1)).toFixed(1) + ',' + (55 + pw(Math.sin(a), 0.6) * 52 * r).toFixed(1)); }
  return `<svg viewBox="0 0 400 110" preserveAspectRatio="none" aria-hidden="true"><defs><radialGradient id="bfg"><stop offset="0" stop-color="#ff9a52"/><stop offset=".65" stop-color="#ea3c2e"/><stop offset="1" stop-color="#b81f1a"/></radialGradient></defs><polygon points="${pts.join(' ')}" fill="url(#bfg)" stroke="#2a0c0a" stroke-width="3" vector-effect="non-scaling-stroke"/></svg>`; })();
const teamOf = side => side === 'me' ? BT.B.me : BT.B.foe;
function boxEl(side) {
  const B = BT.B, v = BT.v[side], team = teamOf(side), b = team[v.i], f = v.hp / b.max;
  const xa = xpAt(b.lv), xb = xpAt(b.lv + 1), xf = b.src.xp != null ? Math.max(0, Math.min(1, (b.src.xp - xa) / (xb - xa))) : 0;
  return `<div class="hpn"><b>${esc(b.short || b.name)}${gs(b)}</b>${side === 'foe' && b.item && HELD[b.item] ? `<em class="hitm" title="${esc(HELD[b.item].n)}">${esc(HELD[b.item].n)}</em>` : ''}${v.st ? `<i class="st-${v.st}">${STAG[v.st]}</i>` : ''}<span class="blv tn"><small>Lv</small>${b.lv}${b.xl ? `<sup class="xl" title="${b.xl} levels of true strength above 100">+${b.xl}</sup>` : ''}</span></div>
    <div class="hpr"><em>HP</em><div class="hpbar"><b></b><i style="width:${(f * 100).toFixed(1)}%;background:${hpCol(f)}"></i></div></div>
    <div class="hpf"><span class="dots">${team.map((x, i) => `<i class="${x.out && !(i === v.i && v.hp > 0) ? 'out' : ''}"></i>`).join('')}</span>${side === 'me' ? `<span class="hpnum tn">${v.hp}/${b.max}</span>` : ''}</div>
    ${side === 'me' && (B.mode === 'league' || B.mode === 'wk') ? `<div class="xpr"><em>EXP</em><div class="xpbar"><i style="width:${Math.round(xf * 100)}%"></i></div></div>` : ''}`;
}
/* Med ressurspakken tegnes HP-boksene piksel for piksel fra arket, slik de ser ut i Black 2 og White 2: navn, nivå, HP-linje, tall og EXP.
   Uten pakke brukes de innebygde boksene over. Toppbossene i ligaen (klasse 7 til 9) får en glinsende gullramme rundt boksen sin. */
const HUDM = 3;
/* Ramme rundt motstanderens boks: gull bare for klasse 9, mørkerød som pulserer for de onde lederne, og mesterens egen farge for klasse 8. */
const hudRing = side => { const B = BT.B, tr = B.tr; return side !== 'foe' || B.mode === 'fac' ? '' : tr.gold ? 'gold' : tr.th === 'evil' ? 'evil' : tr.kind === 'champ' || tr.kind === 'legend' ? 'champ' : ''; };
let goldRing = null;
/* Omrisset av motstanderens boks, to piksler bredt: boksen stemplet rundt seg selv, med selve boksen skåret ut. */
function ringFor(H) {
  if (goldRing && goldRing.im === H.im) return goldRing.cv;
  const r = H.r.foe, c = document.createElement('canvas'), x = c.getContext('2d'); c.width = r[2] + 2 * HUDM; c.height = r[3] + 2 * HUDM;
  for (let dx = -2; dx <= 2; dx++) for (let dy = -2; dy <= 2; dy++) if (Math.abs(dx) + Math.abs(dy) <= 3) x.drawImage(H.im, r[0], r[1], r[2], r[3], HUDM + dx, HUDM + dy, r[2], r[3]);
  x.globalCompositeOperation = 'destination-out'; x.drawImage(H.im, r[0], r[1], r[2], r[3], HUDM, HUDM, r[2], r[3]);
  goldRing = { im: H.im, cv: c }; return c;
}
/* Den slanke boksen for din Pokémon i trenerkampene (g5, steg 7, C5): som i Black/White navn og HP-tall over en tynn HP-linje (platen til motstanderens
   boks) og en tynn EXP-linje under (104 × 25 mot 113 × 27 med den store platen). Nivået står ikke der, for det er ikke plass ved siden av tallene. */
/* Skarpe bokser (steg 7, Jazz 9.12): lerretet får W·S × H·S piksler og bredden W·S/dpr i stil, og tegnes med skala S. Uten dette strekkes boksene
   4,3 ganger (1,43 × dpr 3 på 390 px), og pikslene i bokstavene blir ujevne. Boksen blir litt mindre enn før (S rundes ned). */
function hudFit(cv, W, H) {
  const ar = $('#arena'), u = ar && ar.clientWidth ? ar.clientWidth / 256 : 1.5, dpr = window.devicePixelRatio || 1, S = Math.max(1, Math.floor(u * dpr + 0.01));
  if (cv.width !== W * S || cv.height !== H * S) { cv.width = W * S; cv.height = H * S; }
  cv.style.width = (W * S / dpr).toFixed(2) + 'px'; cv.style.height = (H * S / dpr).toFixed(2) + 'px';
  const g = cv.getContext('2d'); g.setTransform(S, 0, 0, S, 0, 0); g.imageSmoothingEnabled = false; return g;
}
function hudSlim(cv) {
  const H = PACK.hud, B = BT.B, v = BT.v.me, b = B.me[v.i]; if (!H || !b) return false;
  const M = HUDM, W = 104 + 2 * M, HH = 30 + 2 * M, R = H.r, py = 9 + M, hp = v.sh != null ? v.sh : v.hp;
  const g = hudFit(cv, W, HH), put = (n, x, y) => { const r = R[n]; if (!r) return 0; g.drawImage(H.im, r[0], r[1], r[2], r[3], x + M, y, r[2], r[3]); return r[4] || r[2]; };
  g.clearRect(0, 0, W, HH); put('foe', 0, py);
  const bx = 38 + M, f = Math.max(0, Math.min(1, hp / b.max)), wf = hp > 0 ? Math.max(1, v.sh != null ? 48 * f : Math.round(48 * f)) : 0, w = Math.floor(wf);
  let r = R.hp_empty; g.drawImage(H.im, r[0] + 1, r[1] + 1, 48, 3, bx, py + 2, 48, 3);
  if (v.gh != null && v.gh > hp) { const gw = Math.min(48, Math.ceil(48 * v.gh / b.max)); if (gw > w) { g.globalAlpha = 0.92; g.fillStyle = '#fff'; g.fillRect(bx + w, py + 2, gw - w, 3); g.globalAlpha = 1; } }
  r = R[f > 0.5 ? 'hp_green' : f > 0.2 ? 'hp_yellow' : 'hp_red']; if (w) g.drawImage(H.im, r[0] + 1, r[1] + 1, w, 3, bx, py + 2, w, 3);
  if (wf - w > 0.03 && w < 48) { g.globalAlpha = wf - w; g.drawImage(H.im, r[0] + 1 + Math.min(w, 46), r[1] + 1, 1, 3, bx + w, py + 2, 1, 3); g.globalAlpha = 1; }
  /* Som på bildet fra BW (Jazz 9.12): navn, kjønn og nivå øverst, og de store HP-tallene under linja, høyrestilt, med en skråstrek i samme stil. */
  const s1 = String(Math.max(0, Math.round(hp))), s2 = String(b.max); let x = 101 - 8 * (s1.length + s2.length) - 6;
  for (const c of s1) { put('h' + c, x, py + 6); x += 8; }
  for (const [col, d] of [['#18181c', 1], ['#f8f8f8', 0]]) { g.fillStyle = col; for (const [dx, dy] of [[4, 0], [4, 1], [3, 2], [3, 3], [2, 4], [2, 5], [1, 6], [1, 7]]) g.fillRect(x + M + dx - d, py + 6 + dy - d, 1 + 2 * d, 1 + 2 * d); }
  x += 6; for (const c of s2) { put('h' + c, x, py + 6); x += 8; }
  const gl = [...(b.short || b.name)].map(ch => ch === ' ' ? 4 : R['n' + ch] ? 'n' + ch : 2), wid = gl.reduce((a, q) => a + (q > 0 ? q : R[q][4]), 0), tight = wid > 56 ? 1 : 0;
  x = 14; for (const q of gl) x += q > 0 ? q : put(q, x, py - 9) - tight;
  if (b.g < 2 && !((b.id === 29 || b.id === 32) && !b.src.nn)) put(b.g ? 'female' : 'male', Math.min(x + 1, 70), py - 10);
  put('lv', 78, py - 7); x = 86; for (const ch of String(b.lv)) x += put('l' + ch, x, py - 9);
  if (v.st && R['st_' + v.st]) put('st_' + v.st, 4, py + 3);
  if (R.xp_empty) { const xa = xpAt(b.lv), xb = xpAt(b.lv + 1), xw = b.src.u && b.src.xp != null && (B.mode === 'league' || B.mode === 'wk') ? Math.round(80 * Math.max(0, Math.min(1, (b.src.xp - xa) / (xb - xa)))) : 0;
    r = R.xp_empty; g.drawImage(H.im, r[0], r[1], r[2], r[3], 22 + M, py + 15, r[2], r[3]); r = R.xp; if (xw && r) g.drawImage(H.im, r[0], r[1], 1 + xw, 4, 22 + M, py + 15, 1 + xw, 4); }
  return true;
}
function hudDraw(side) {
  const H = PACK.hud, cv = document.querySelector('#b-' + side + ' canvas'); if (!H || !cv) return false;
  { const ar = $('#arena'); if (side === 'me' && ar && ar.classList.contains('g5')) return hudSlim(cv); }
  const B = BT.B, v = BT.v[side], team = teamOf(side), b = team[v.i], me = side === 'me', g = hudFit(cv, (me ? 113 : 104) + 2 * HUDM, (me ? 33 : 28) + 2 * HUDM), R = H.r, M = HUDM, py = 9 + M, hp = v.sh != null ? v.sh : v.hp, bw = me ? 113 : 104, bh = me ? 18 : 12;
  const put = (n, x, y) => { const r = R[n]; if (!r) return 0; g.drawImage(H.im, r[0], r[1], r[2], r[3], x + M, y, r[2], r[3]); return r[4] || r[2]; };
  g.imageSmoothingEnabled = false; g.clearRect(0, 0, cv.width, cv.height);
  const rk = hudRing(side);
  if (rk) {
    const ring = ringFor(H), T = performance.now() / 1000, t = BT.tmp || (BT.tmp = document.createElement('canvas')), tx = t.getContext('2d');
    t.width = ring.width; t.height = ring.height; tx.drawImage(ring, 0, 0); tx.globalCompositeOperation = 'source-in';
    const gr = tx.createLinearGradient(0, 0, 0, t.height);
    if (rk === 'gold') { gr.addColorStop(0, '#fff3b0'); gr.addColorStop(0.45, '#f8c830'); gr.addColorStop(1, '#b8780c'); }
    else if (rk === 'evil') { const ph = (T % 1.15) / 1.15, k = Math.max(Math.exp(-Math.pow(ph - 0.06, 2) / 0.0016), 0.7 * Math.exp(-Math.pow(ph - 0.26, 2) / 0.003)), c = Math.round(110 + 145 * k); gr.addColorStop(0, `rgb(${c},${Math.round(20 * k)},${Math.round(24 * k)})`); gr.addColorStop(1, '#3a0508'); }
    else { gr.addColorStop(0, '#ffffff'); gr.addColorStop(0.5, B.tr.cc || '#b295e6'); gr.addColorStop(1, B.tr.cc || '#b295e6'); }
    tx.fillStyle = gr; tx.fillRect(0, 0, t.width, t.height);
    if (rk === 'gold') {
      /* Glansen som sveiper over ramma, og små stjerner som blinker langs kanten. */
      tx.globalCompositeOperation = 'source-atop'; const sx = ((T * 80) % (t.width + 70)) - 30, g2 = tx.createLinearGradient(sx - 12, 0, sx + 12, 0); g2.addColorStop(0, 'rgba(255,255,255,0)'); g2.addColorStop(0.5, 'rgba(255,255,255,.95)'); g2.addColorStop(1, 'rgba(255,255,255,0)'); tx.fillStyle = g2; tx.fillRect(sx - 12, 0, 24, t.height);
    }
    g.drawImage(t, 0, py - M);
    if (rk === 'gold') for (let i = 0; i < 4; i++) { const q = T * 1.5 + i * 0.25, ph = q % 1, k = Math.floor(q) * 7 + i * 13, x = M + 4 + (k * 37) % (bw - 12), y = (k % 2) ? py - 2 : py + bh + 1; g.globalAlpha = Math.sin(ph * Math.PI); g.fillStyle = '#fff'; g.fillRect(x - 1, y, 3, 1); g.fillRect(x, y - 1, 1, 3); }
    g.globalAlpha = 1;
  }
  put(side, 0, py);
  /* HP-linja: tom stripe, og den fylte delen i grønt, gult eller rødt. */
  const bx = (me ? 50 : 38) + M, f = Math.max(0, Math.min(1, hp / b.max)), wf = hp > 0 ? Math.max(1, v.sh != null ? 48 * f : Math.round(48 * f)) : 0, w = Math.floor(wf);
  let r = R.hp_empty; g.drawImage(H.im, r[0] + 1, r[1] + 1, 48, 3, bx, py + 2, 48, 3);
  /* Den lyse resten av det som nettopp ble slått bort, og så selve linja. Mens den glir, tegnes den siste pikselen delvis, så bevegelsen blir jevn. */
  if (v.gh != null && v.gh > hp) { const gw = Math.min(48, Math.ceil(48 * v.gh / b.max)); if (gw > w) { g.globalAlpha = 0.92; g.fillStyle = '#fff'; g.fillRect(bx + w, py + 2, gw - w, 3); g.globalAlpha = 1; } }
  r = R[f > 0.5 ? 'hp_green' : f > 0.2 ? 'hp_yellow' : 'hp_red']; if (w) g.drawImage(H.im, r[0] + 1, r[1] + 1, w, 3, bx, py + 2, w, 3);
  if (wf - w > 0.03 && w < 48) { g.globalAlpha = wf - w; g.drawImage(H.im, r[0] + 1 + Math.min(w, 46), r[1] + 1, 1, 3, bx + w, py + 2, 1, 3); g.globalAlpha = 1; }
  /* Navnet med spillets bokstaver. Er det for langt, står bokstavene én piksel tettere. */
  const gl = [...(b.short || b.name)].map(ch => ch === ' ' ? 4 : R['n' + ch] ? 'n' + ch : 2), wid = gl.reduce((a, q) => a + (q > 0 ? q : R[q][4]), 0), tight = wid > 62 ? 1 : 0;
  let x = me ? 10 : 14; for (const q of gl) x += q > 0 ? q : put(q, x, py - 9) - tight;
  /* Kjønnssymbolet rett etter navnet, som i spillene (Nidoran har det alt i navnet). */
  if (b.g < 2 && !((b.id === 29 || b.id === 32) && !b.src.nn)) put(b.g ? 'female' : 'male', Math.min(x + 1, (me ? 74 : 78) - 8), py - 10);
  put('lv', me ? 74 : 78, py - 7); x = me ? 82 : 86; for (const ch of String(b.lv)) x += put('l' + ch, x, py - 9);
  if (v.st && R['st_' + v.st]) put('st_' + v.st, me ? 15 : 4, py + 3);
  if (me) {
    const s = String(Math.max(0, Math.round(hp))); x = 74 - 8 * s.length; for (const ch of s) { put('h' + ch, x, py + 5); x += 8; }
    x = 82; for (const ch of String(b.max)) { put('h' + ch, x, py + 5); x += 8; }
    r = R.xp_empty; g.drawImage(H.im, r[0], r[1], r[2], r[3], 25 + M, py + 14, r[2], r[3]);
    const xa = xpAt(b.lv), xb = xpAt(b.lv + 1), xw = b.src.u && b.src.xp != null && (B.mode === 'league' || B.mode === 'wk') ? Math.round(80 * Math.max(0, Math.min(1, (b.src.xp - xa) / (xb - xa)))) : 0;
    r = R.xp; if (xw) g.drawImage(H.im, r[0], r[1], 1 + xw, 4, 25 + M, py + 14, 1 + xw, 4);
  }
  /* Små kuler under boksen viser hvor mange som er igjen på laget. */
  const n = team.length, y0 = py + bh + (me ? 2 : 3); let x0 = me ? M + bw - 8 - n * 5 : M + 8;
  team.forEach((q, i) => { const out = q.out && !(i === v.i && hp > 0); g.fillStyle = '#101014'; g.fillRect(x0, y0, 4, 4); g.fillStyle = out ? '#5a5a66' : '#f05a4e'; g.fillRect(x0 + 1, y0 + 1, 2, 1); g.fillStyle = out ? '#3c3c46' : '#fff'; g.fillRect(x0 + 1, y0 + 2, 2, 1); x0 += 5; });
  return true;
}
/* Hvor godt et angrep virker mot den som står ute hos motstanderen, etter typene (som i de nyere spillene). Vanlig effekt gir ingen merkelapp.
   Angrep med fast skade og statusangrep merkes bare når typen gjør dem virkningsløse. Kan slås av i innstillingene. */
/* ---------- HVA ET ANGREP GJØR (ønske 9) ----------
   Én forklaring, den samme overalt: kortet, angrepsvalget, «vil lære» og kampen. Linja lages av dataene (styrke, treff, tilstand, verdier,
   drenering, antall slag …). MVX har en egen setning for angrepene med egne regler, skrevet etter det kampmotoren faktisk gjør.
   Tegnet + først i MVX betyr «i tillegg til det dataene sier»; uten + erstatter setningen det. MVPW = styrken der motoren bruker et fast tall. */
const MVPW = { 'Return': 102, 'Frustration': 60, 'Natural Gift': 70, 'Fling': 50 };
const MVX = {
  'Pay Day': '+Scatters coins that you pick up after the battle.', 'Gust': '+Also hits a foe that is up in the air, twice as hard.', 'Twister': '+Also hits a foe that is up in the air, twice as hard.',
  'Jump Kick': '+If it misses or fails, the user crashes and loses half its HP.', 'High Jump Kick': '+If it misses or fails, the user crashes and loses half its HP.',
  'Thrash': 'Attacks for two or three turns in a row, then the user is confused.', 'Outrage': 'Attacks for two or three turns in a row, then the user is confused.', 'Petal Dance': 'Attacks for two or three turns in a row, then the user is confused.',
  'Sonic Boom': 'Always does 20 damage.', 'Dragon Rage': 'Always does 40 damage.', 'Seismic Toss': 'Does damage equal to the user\'s level.', 'Night Shade': 'Does damage equal to the user\'s level.',
  'Psywave': 'Does damage between half and one and a half times the user\'s level.', 'Super Fang': 'Halves the HP the foe has left.',
  'Low Kick': 'The heavier the foe, the harder it hits (power 20 to 120).', 'Grass Knot': 'The heavier the foe, the harder it hits (power 20 to 120).',
  'Heavy Slam': 'The heavier the user is compared with the foe, the harder it hits (power 40 to 120).', 'Heat Crash': 'The heavier the user is compared with the foe, the harder it hits (power 40 to 120).',
  'Counter': 'Returns double the damage of the last physical hit taken this turn. Strikes last.', 'Mirror Coat': 'Returns double the damage of the last special hit taken this turn. Strikes last.', 'Metal Burst': 'Returns one and a half times the damage of the last hit taken this turn.',
  'Bide': 'Takes hits for two turns, then strikes back with double the damage. Strikes first.',
  'Rage': '+Its Attack rises each time it is hit while it keeps using this.', 'Self-Destruct': 'The user faints after the blast.', 'Explosion': 'The user faints after the blast.',
  'Dream Eater': '+Only works on a sleeping foe.', 'Snore': '+Only works while the user is asleep.', 'Sleep Talk': 'Uses one of its other moves at random while asleep.',
  'Flail': 'The less HP the user has left, the harder it hits (power 20 to 200).', 'Reversal': 'The less HP the user has left, the harder it hits (power 20 to 200).',
  'Rollout': 'Keeps rolling for up to five turns, twice as strong with every hit.', 'Ice Ball': 'Keeps rolling for up to five turns, twice as strong with every hit.',
  'Fury Cutter': 'Twice as strong each time it is used in a row (up to 160).', 'Echoed Voice': 'Stronger each time it is used in a row (up to 200).',
  'False Swipe': '+Always leaves the foe with at least 1 HP.', 'Present': 'Power 40, 80 or 120 at random, but one time in five it heals the foe instead.', 'Magnitude': 'Power between 10 and 150, at random.',
  'Pursuit': '+Twice as strong against a foe that is switching out, and hits it before it leaves, also when it uses U-turn or Volt Switch.', 'Rapid Spin': '+Clears spikes, rocks, Leech Seed and traps from its own side.',
  'Hidden Power': 'Its type follows the IVs of the Pokémon that uses it.', 'Future Sight': 'Strikes two turns later.', 'Doom Desire': 'Strikes two turns later.',
  'Beat Up': 'One hit from every healthy Pokémon on the team.', 'Fake Out': 'Strikes first and makes the foe flinch. Only works on the first turn out.', 'Uproar': 'Attacks for three turns in a row. No one can fall asleep meanwhile, and sleepers wake up.',
  'Spit Up': 'Power 100 for each Stockpile. Fails without one.', 'Facade': '+Twice as strong when the user is burned, poisoned or paralyzed.', 'Focus Punch': 'Fails if the user is hit first. Strikes last.',
  'Smelling Salts': '+Twice as strong against a paralyzed foe, and cures it.', 'Wake-Up Slap': '+Twice as strong against a sleeping foe, and wakes it.',
  'Revenge': '+Twice as strong if the user was hit first this turn.', 'Avalanche': '+Twice as strong if the user was hit first this turn.', 'Brick Break': '+Breaks Reflect and Light Screen.',
  'Knock Off': "+Knocks off the foe's held item, and hits harder when it holds one.", 'Endeavor': "Cuts the foe's HP down to the user's own.",
  'Eruption': 'The more HP the user has left, the harder it hits.', 'Water Spout': 'The more HP the user has left, the harder it hits.', 'Secret Power': 'May paralyze the foe (30 %).',
  'Weather Ball': 'Twice as strong in any weather, and takes the type of the weather.', 'Brine': '+Twice as strong when the foe is at half HP or less.', 'Feint': '+Hits through Protect.',
  'Pluck': "+Eats the foe's berry and gets its effect.", 'Bug Bite': "+Eats the foe's berry and gets its effect.", 'U-turn': '+The user switches out after the hit.', 'Volt Switch': '+The user switches out after the hit.',
  'Payback': '+Twice as strong if the user moves after the foe, but not against one that just switched in.', 'Assurance': '+Twice as strong if the foe has already been hurt this turn.',
  'Trump Card': 'The less PP it has left, the harder it hits (power 40 to 200).', 'Wring Out': 'The more HP the foe has left, the harder it hits (up to 120).', 'Crush Grip': 'The more HP the foe has left, the harder it hits (up to 120).',
  'Punishment': 'Stronger for each stat boost the foe has (power 60 to 200).', 'Last Resort': 'Only works after every other move it knows has been used.', 'Sucker Punch': 'Strikes first, but fails unless the foe is about to attack.',
  'Gyro Ball': 'The slower the user is than the foe, the harder it hits (up to 150).', 'Electro Ball': 'The faster the user is than the foe, the harder it hits (power 40 to 150).', 'Judgment': 'Takes the type of the plate the user holds.',
  'Psyshock': "+Hits the foe's Defense, not its Sp. Def.", 'Psystrike': "+Hits the foe's Defense, not its Sp. Def.", 'Secret Sword': "+Hits the foe's Defense, not its Sp. Def.",
  'Venoshock': '+Twice as strong against a poisoned foe.', 'Hex': '+Twice as strong against a foe with a status condition.', 'Smack Down': '+Brings a flying or floating foe to the ground, so Ground moves hit it.',
  'Synchronoise': 'Only hits a foe that shares a type with the user.', 'Foul Play': "Uses the foe's Attack instead of the user's own.", 'Chip Away': "+Ignores the foe's stat changes.", 'Sacred Sword': "+Ignores the foe's stat changes.",
  'Clear Smog': "+Removes the foe's stat changes.", 'Stored Power': 'Stronger for each stat boost the user has (power 20 and up).', 'Circle Throw': '+Forces the foe to switch out. Strikes last.', 'Dragon Tail': '+Forces the foe to switch out. Strikes last.',
  'Incinerate': "+Burns up the foe's berry.", 'Acrobatics': '+Twice as strong when the user holds no item.', 'Retaliate': '+Twice as strong if a teammate fainted on the turn before.',
  'Final Gambit': 'The user faints, and the foe loses as much HP as the user had left.', 'Thunder': '+Never misses in rain, and is half as accurate in harsh sunlight.', 'Hurricane': '+Never misses in rain, and is half as accurate in harsh sunlight.',
  'Blizzard': '+Never misses in hail.', 'Triple Kick': 'Kicks up to three times, harder each time. Each kick can miss, and a miss ends it.', 'Tri Attack': 'May paralyze, burn or freeze the foe (20 %).', 'Solar Beam': '+Fires at once in harsh sunlight, and is weaker in other weather.',
  'Shadow Force': '+Hits through Protect.', 'Poison Fang': 'May badly poison the foe (50 %).', 'Skull Bash': '+Raises its Defense on the first turn.',
  'Fling': 'Throws its held item at the foe (power 50), and the item is gone for the rest of the battle. Fails without one.', 'Natural Gift': 'Uses up its held berry to attack (power 70). Fails without one.',
  'Thief': "+Takes the foe's held item when the user holds none (for the rest of the battle).", 'Covet': "+Takes the foe's held item when the user holds none (for the rest of the battle).", 'Sky Drop': 'Carries the foe into the sky on the first turn, where it cannot move, and drops it on the second. Fails against a substitute or a foe of 200 kg or more, and Flying types take no damage.',
  'Surf': '+Also hits a foe that is underwater, twice as hard.', 'Whirlpool': '+Also hits a foe that is underwater, twice as hard.', 'Earthquake': '+Also hits a foe that is underground, twice as hard.',
  /* statusangrep */
  'Whirlwind': 'Forces the foe to switch out. Strikes last.', 'Roar': 'Forces the foe to switch out. Strikes last.', 'Disable': 'Stops the foe from using its last move for four turns.', 'Mist': "The team's stats cannot be lowered for five turns.",
  'Growth': '+Twice the effect in harsh sunlight.', 'Toxic': 'Badly poisons the foe: the damage grows every turn.', 'Teleport': 'The user switches out.', 'Mimic': 'Copies the last move the foe used, for the rest of the battle.', 'Sketch': 'Copies the last move the foe used, for the rest of the battle.',
  'Defense Curl': '+Rollout hits twice as hard afterwards.', 'Light Screen': 'Halves the damage from special moves for five turns.', 'Reflect': 'Halves the damage from physical moves for five turns.', 'Haze': 'Removes all stat changes on both sides.',
  'Focus Energy': 'Raises its critical-hit rate.', 'Metronome': 'Uses a random attacking move.', 'Mirror Move': 'Uses the attack the foe used last.', 'Copycat': 'Uses the attack the foe used last.', 'Transform': 'Turns into the foe: its types, stats and moves.',
  'Rest': 'Heals all its HP, then sleeps for two turns.', 'Conversion': 'Changes its type to that of its first move.', 'Conversion 2': "Changes its type to one that resists the foe's last move.", 'Substitute': 'Spends a quarter of its HP on a decoy that takes the hits.',
  'Spider Web': 'The foe cannot switch out.', 'Mean Look': 'The foe cannot switch out.', 'Block': 'The foe cannot switch out.', 'Mind Reader': 'Its next move is sure to hit.', 'Lock-On': 'Its next move is sure to hit.',
  'Curse': 'Ghost types cut half their HP to curse the foe, which then loses a quarter of its HP every turn. Others get Attack and Defense up and Speed down.', 'Spite': "Takes 4 PP from the foe's last move.",
  'Protect': 'Blocks every move this turn. Less likely to work twice in a row, and fails if the user moves last.', 'Detect': 'Blocks every move this turn. Less likely to work twice in a row, and fails if the user moves last.', 'Endure': 'Survives any hit this turn with at least 1 HP. Less likely to work twice in a row, and fails if the user moves last.',
  'Belly Drum': 'Cuts half its HP to raise Attack to the maximum.', 'Spikes': 'Foes lose HP when they switch in. Can be laid three times.', 'Toxic Spikes': 'Foes are poisoned when they switch in. Two layers poison badly.', 'Stealth Rock': 'Foes lose HP when they switch in, more if they are weak to Rock.',
  'Destiny Bond': 'If the user faints from the next hit, the foe faints too.', 'Sandstorm': 'Five turns of sandstorm: it hurts all but Rock, Ground and Steel types.', 'Rain Dance': 'Five turns of rain: Water moves are stronger, Fire moves weaker.',
  'Sunny Day': 'Five turns of harsh sunlight: Fire moves are stronger, Water moves weaker.', 'Hail': 'Five turns of hail: it hurts all but Ice types.', 'Heal Bell': 'Cures the status conditions of the whole team.', 'Aromatherapy': 'Cures the status conditions of the whole team.',
  'Safeguard': 'Protects the team from status conditions for five turns.', 'Pain Split': 'Shares the HP of the user and the foe equally.', 'Baton Pass': 'Switches out and passes its stat changes to the next Pokémon.', 'Encore': 'Makes the foe repeat its last move for three turns.',
  'Morning Sun': 'Heals half its HP: two thirds in harsh sunlight, a quarter in other weather.', 'Synthesis': 'Heals half its HP: two thirds in harsh sunlight, a quarter in other weather.', 'Moonlight': 'Heals half its HP: two thirds in harsh sunlight, a quarter in other weather.',
  'Psych Up': "Copies the foe's stat changes.", 'Stockpile': 'Raises Defense and Sp. Def, up to three times. It powers Spit Up and Swallow, which take the raises away again.', 'Swallow': 'Heals a quarter, half or all of its HP, by the number of Stockpiles.',
  'Memento': "The user faints, and the foe's Attack and Sp. Atk drop harshly.", 'Nature Power': 'Turns into Tri Attack.', 'Charge': 'Raises Sp. Def and doubles the power of its next Electric move.', 'Taunt': 'The foe can only use attacking moves for three turns.',
  'Wish': 'Heals half its HP at the end of the next turn, also after a switch.', 'Assist': 'Uses a random move from a teammate.', 'Ingrain': 'Heals a little every turn, but the user cannot switch out.', 'Magic Coat': 'Sends status moves back at the foe this turn.',
  'Imprison': 'The foe cannot use any move the user also knows.', 'Refresh': 'Cures its own burn, poison or paralysis.', 'Grudge': 'If the user faints from a move, that move loses all its PP.', 'Snatch': 'Steals a helpful move the foe uses this turn.',
  'Camouflage': 'Becomes a Normal type.', 'Mud Sport': 'Electric moves are weaker for five turns.', 'Water Sport': 'Fire moves are weaker for five turns.', 'Roost': '+It is not a Flying type for the rest of the turn.',
  'Gravity': 'For five turns nothing can fly or float, and moves hit more easily. Brings down anything up in the air.', 'Miracle Eye': "Ignores the foe's evasiveness, and Psychic moves can hit Dark types.", 'Foresight': "Ignores the foe's evasiveness, and Normal and Fighting moves can hit Ghost types.",
  'Odor Sleuth': "Ignores the foe's evasiveness, and Normal and Fighting moves can hit Ghost types.", 'Healing Wish': 'The user faints, and the next Pokémon in is fully healed.', 'Lunar Dance': 'The user faints, and the next Pokémon in is fully healed.',
  'Tailwind': "Doubles the team's Speed for four turns.", 'Acupressure': 'Sharply raises one random stat.', 'Psycho Shift': 'Passes its own status condition on to the foe.', 'Power Trick': 'Swaps its Attack and Defense.',
  'Lucky Chant': 'The team cannot be struck by critical hits for five turns.', 'Me First': "Uses the foe's attack first, with more power. Fails if the foe moves first.", 'Power Swap': 'Swaps Attack and Sp. Atk changes with the foe.',
  'Guard Swap': 'Swaps Defense and Sp. Def changes with the foe.', 'Heart Swap': 'Swaps all stat changes with the foe.', 'Aqua Ring': 'Heals a little every turn.', 'Magnet Rise': 'Floats for five turns: Ground moves miss it.',
  'Defog': "Lowers the foe's evasiveness and clears screens, spikes and rocks.", 'Trick Room': 'For five turns the slower Pokémon moves first.', 'Guard Split': 'Evens out Defense and Sp. Def with the foe.', 'Power Split': 'Evens out Attack and Sp. Atk with the foe.',
  'Wonder Room': 'For five turns everyone has Defense and Sp. Def swapped.', 'Magic Room': 'For five turns held items have no effect.', 'Telekinesis': 'Lifts the foe for three turns: moves hit it easily, but Ground moves miss.',
  'Soak': 'Turns the foe into a Water type.', 'Reflect Type': "Takes the foe's types.", 'Shell Smash': 'Sharply raises Attack, Sp. Atk and Speed, but lowers Defense and Sp. Def.', 'Leech Seed': 'Plants a seed that drains the foe a little every turn and heals the user. No effect on Grass types.',
  'Nightmare': 'A sleeping foe loses a quarter of its HP every turn.', 'Yawn': 'The foe falls asleep at the end of the next turn.', 'Torment': 'The foe cannot use the same move twice in a row.', 'Heal Block': 'The foe cannot heal for five turns.',
  'Embargo': 'The foe cannot use its held item for five turns.', 'Perish Song': 'Every Pokémon that hears it faints in three turns, unless it switches out.', 'Attract': 'A foe of the opposite gender falls in love and often cannot attack, as long as the user stays in battle.',
  'Swagger': 'Confuses the foe, but sharply raises its Attack.', 'Flatter': 'Confuses the foe, but raises its Sp. Atk.'
};
const MVAIL = { 1: ['paralyze', 'Paralyzes the foe.'], 2: ['put the foe to sleep', 'Puts the foe to sleep.'], 3: ['freeze', 'Freezes the foe.'], 4: ['burn', 'Burns the foe.'], 5: ['poison', 'Poisons the foe.'], 6: ['confuse', 'Confuses the foe.'] };
const MVHOW = ['', '', 'sharply ', 'drastically '], MVLOW = ['', '', 'harshly ', 'severely '];
const mvAnd = l => l.length < 2 ? l.join('') : l.slice(0, -1).join(', ') + ' and ' + l[l.length - 1];
/* Det dataene sier om virkningen, som korte setninger. */
function mvAuto(mv) {
  const n = mv[0], cat = mv[6], out = [], pc = c => c && c < 100 ? ` (${c} %)` : '', a = mv[7], ac = mv[8];
  if (cat === 9) out.push('Knocks the foe out in one hit if it lands. Fails against a higher level.');
  if (CHARGE[n]) out.push(CHARGE[n][1] ? 'Out of reach on the first turn, strikes on the second.' : 'Charges on the first turn, strikes on the second.');
  if (mv[13]) out.push(mv[13] === mv[14] ? (mv[13] === 2 ? 'Hits twice.' : `Hits ${mv[13]} times.`) : `Hits ${mv[13]} to ${mv[14]} times.`);
  if (MVAIL[a]) out.push(mv[4] === 0 || !ac || ac >= 100 ? MVAIL[a][1] : `May ${a === 2 ? MVAIL[a][0] : MVAIL[a][0] + ' the foe'}${pc(ac)}.`);
  else if (a === 8) out.push('Traps the foe for four or five turns, and it loses an eighth of its HP each turn.');   /* mek10 L25 */
  if (mv[12].length) {
    const self = cat === 7 || (cat !== 6 && mv[17] === 1), c = mv[11], may = mv[4] > 0 && c && c < 100, who = self ? 'its' : "the foe's";
    /* mek11 L34: hver størrelse for seg (Shift Gear: «Raises its Attack and sharply raises its Speed.»). */
    const grp = sign => { const l = mv[12].filter(s => (s[1] > 0) === (sign > 0)); if (!l.length) return ''; const mg = s => Math.min(3, Math.abs(s[1]));
      if (may) return `May ${sign > 0 ? 'raise' : 'lower'} ${who} ${mvAnd(l.map(s => STN[s[0] - 1]))}${pc(c)}.`;
      return ([...new Set(l.map(mg))].map(mag => `${sign > 0 ? MVHOW[mag] : MVLOW[mag]}${sign > 0 ? 'raises' : 'lowers'} ${who} ${mvAnd(l.filter(s => mg(s) === mag).map(s => STN[s[0] - 1]))}`).join(' and ') + '.').replace(/^./, x => x.toUpperCase()); };
    [grp(1), grp(-1)].filter(Boolean).forEach(x => out.push(x));
  }
  if (mv[9] > 0) out.push(`The user heals by ${mv[9] === 50 ? 'half' : mv[9] === 75 ? 'three quarters of' : mv[9] + ' % of'} the damage dealt.`);
  if (mv[9] < 0) out.push(`The user takes ${mv[9] === -25 ? 'a quarter' : mv[9] === -33 ? 'a third' : mv[9] === -50 ? 'half' : -mv[9] + ' %'} of the damage in recoil.`);
  if (mv[10] > 0 && mv[4] === 0) out.push(`Heals ${mv[10] === 50 ? 'half' : mv[10] + ' %'} of its HP.`);
  if (mv[15]) out.push(mv[15] >= 100 ? 'Makes the foe flinch.' : `May make the foe flinch${pc(mv[15])}.`);
  if (mv[16] >= 3) out.push('Always lands a critical hit.'); else if (mv[16] > 0) out.push('High critical-hit rate.');   /* mek11 L34 */
  if (RECHARGE.has(n)) out.push('The user must rest on the next turn.');
  if (BOOM.has(n)) out.push('The user faints after the blast.');
  if (mv[5] > 0 && mv[4] > 0) out.push('Strikes first.'); else if (mv[5] < 0 && mv[4] > 0) out.push('Strikes last.');
  return out;
}
/* Alt om ett angrep: { n, ty, cls, pw, acc, pp, txt, dead }. m = Pokémonen (for Hidden Power, som følger IV-ene). */
function mvInfo(x, m) {
  const mv = m && MOVES[x][0] === 'Hidden Power' && m.iv ? mvEff(null, { src: m }, MOVES[x]) : MOVES[x], n = mv[0], dead = !!(window.DEADMV && DEADMV.has(x)), cx = MVX[n] || '';
  const auto = cx && cx[0] !== '+' ? [] : mvAuto(mv), txt = dead ? ['Has no effect in these battles yet.'] : auto.concat(cx ? [cx.replace(/^\+/, '')] : []);
  const pw = mv[4] ? (MVPW[n] != null ? String(MVPW[n]) : mv[2] ? String(mv[2]) : mv[6] === 9 ? 'KO' : FIXED[n] ? 'set' : 'varies') : '';
  const acc = mv[3] ? mv[3] + ' %' : mv[4] > 0 || (mv[17] !== 1 && (mv[6] === 1 || mv[6] === 5 || mv[7] > 0)) ? 'never misses' : '';
  return { n, ty: mv[1], cls: mv[4], pw, acc, pp: mv[18], txt: txt.length ? txt.join(' ') : mv[4] > 0 ? 'A plain attack with no extra effect.' : '', dead };
}
/* TYPEHJELPEN I KAMPEN (steg 1.8, ønske 7 og 9). Tre ting, alle på den nederste skjermen så kampen aldri dekkes:
     1. merket på hvert angrep skiller 4× fra 2× og ¼ fra ½ (fxTag; «Move hints» i Settings slår det av)
     2. trykk på en HP-boks (eller typemerkene): hvor hardt hver angrepstype treffer den som står der (BT.menu = 'types')
     3. «i» i angrepsmenyen, eller hold på et angrep: hva angrepet gjør, med samme forklaring som på kortet (mvInfo), og «USE» rett derfra.
   effOf = hvor hardt angrepet treffer den som står ute; null når typen ikke sier noe (statusangrep, faste tall, ett-slags-KO). */
function effOf(B, m) {
  const foe = B.foe[B.b]; if (!foe || foe.hp <= 0 || !m || m[4] == null) return null;
  const e = effX(B, B.me[B.a], foe, m[1]);
  if (m[4] === 0) return m[0] === 'Thunder Wave' && e === 0 ? 0 : null;
  if (e === 0) return 0;
  if ((typeof FIXED !== 'undefined' && FIXED[m[0]]) || m[6] === 9) return null;
  return e;
}
const effN = e => e >= 4 ? '4×' : e >= 2 ? '2×' : e === 0 ? '0×' : e <= 0.25 ? '¼' : e < 1 ? '½' : '1×';
const effC = e => e >= 4 ? 's s4' : e >= 2 ? 's' : e === 0 ? 'n' : e <= 0.25 ? 'w w4' : e < 1 ? 'w' : 'e1';
const effW = e => e > 1 ? 'Super effective' : e === 0 ? 'No effect' : e < 1 ? 'Not very effective' : '';
function fxTag(B, m) { if (S.hfx === 0) return ''; const e = effOf(B, m); return e == null || e === 1 ? '' : `<span class="mfx ${effC(e)}"><i>${effN(e)}</i>${effW(e)}</span>`; }
/* Hvorfor tallet ble som det ble, i én setning: hver av typene til motstanderen for seg. */
function effWhy(B, m) {
  const foe = B.foe[B.b], e = effOf(B, m); if (e == null || e === 1 || !foe) return '';
  const tys = (foe.v && foe.v.roost ? foe.ty.filter(t => t !== 2) : foe.ty).filter((t, i, a) => t >= 0 && a.indexOf(t) === i), one = t => typeEff(m[1], { ty: [t, -1], v: foe.v || {} });
  const pick = f => tys.filter(t => f(one(t))).map(t => TYN[t]), and = l => l.join(' and '), a = TYN[m[1]];
  if (Math.abs(tys.reduce((p, t) => p * one(t), 1) - e) > 0.001) return '';
  if (e === 0) { const im = pick(x => x === 0); return im.length ? tl('{b} is immune to {a} moves.', { a, b: and(im) }) : tl('{a} moves cannot reach it right now.', { a }); }
  const up = pick(x => x > 1), dn = pick(x => x > 0 && x < 1);
  if (up.length && dn.length) return tl('Strong against {b}, but {c} resists it.', { b: and(up), c: and(dn) });
  return up.length ? tl('{a} is strong against {b}.', { a, b: and(up) }) : dn.length > 1 ? tl('{b} both resist {a}.', { a, b: and(dn) }) : tl('{b} resists {a}.', { a, b: and(dn) });
}
/* Alle angrepstypene mot én som står ute, samlet etter hvor hardt de treffer. */
function typeChart(b) { const g = { 4: [], 2: [], 0.5: [], 0.25: [], 0: [] }; TYN.forEach((_, t) => { const e = typeEff(t, b); if (g[e]) g[e].push(t); }); return g; }
const tyPill = t => `<i style="background:var(--t${t})">${TYN[t]}</i>`;
function typesPanel(B, cancel) {
  const side = BT.tside === 'me' ? 'me' : 'foe', b = side === 'me' ? B.me[B.a] : B.foe[B.b], g = typeChart(b), ty = b.ty.filter((t, i) => t >= 0 && b.ty.indexOf(t) === i);
  const row = (k, cls) => g[k].length ? `<div class="tyh-r ${cls}"><b>${effN(+k)}</b><span>${g[k].map(tyPill).join('')}</span></div>` : '';
  const n = g[4].length + g[2].length + g[0.5].length + g[0.25].length + g[0].length;
  return `<div class="bw bw-list bw-types${n > 11 ? ' many' : ''}">${MVBG2}<div class="tyh"><p class="tyh-h"><b>${esc(b.short || b.name)}</b><span class="tyh-ty">${ty.map(tyPill).join('')}</span></p>
    <p class="tyh-s">${tl(side === 'me' ? 'How hard each type of move hits your Pokémon' : 'How hard each type of move hits it')}</p>
    ${row(4, 's s4')}${row(2, 's')}${row(0.5, 'w')}${row(0.25, 'w w4')}${row(0, 'n')}</div><p class="bw-tip">${tl('Every other type: normal damage')}</p>${cancel('btyback', 'Back')}</div>`;
}
/* RAIDST (bossb): et statusangrep som legger noe på en raidboss (tilstand, forvirring, Yawn, Leech Seed, Attract, Swagger og Flatter, Psycho Shift, Curse fra en
   Ghost), og som kan virke på den: i-en sier at bossen rister det av seg (stMenuTxt i battle.js). Tomt ellers. */
function stNote(B, u, m) {
  const foe = B.foe[B.b]; if (!stOn(foe) || foe.hp <= 0 || !m || m[4] !== 0) return '';
  const st = m[6] === 1 ? AIL[m[7]] : '', any = m[6] === 5 || m[0] === 'Psycho Shift' || (m[0] === 'Curse' && u.ty.includes(7)) || (m[6] === 1 && (!!st || [6, 7, 14, 18].includes(m[7])));
  if (!any || effOf(B, m) === 0 || (st && !ailOk(Object.assign({}, foe, { status: '' }), st)) || (m[6] === 1 && m[7] === 18 && foe.ty.includes(11)) || (m[6] === 1 && m[7] === 7 && !canLove(u, foe))) return '';
  return tl(stMenuTxt());
}
/* Foten i angrepsmenyen når «i» er på: forklaringen til det valgte angrepet, og «USE». */
function moveFoot(B, me, k) {
  const x = me.mv[k]; if (!x) return '';
  const m = mvEff(B, me, MOVES[x.i]), i = mvInfo(x.i, me.src), e = effOf(B, m), why = effWhy(B, m), ok = moveOk(B, k), sn = stNote(B, me, m);
  const nums = [i.cls ? `Power <b>${i.pw}</b>` : '', i.acc ? (i.acc === 'never misses' ? 'Never misses' : `Accuracy <b>${i.acc}</b>`) : ''].filter(Boolean).join('<u>·</u>');
  return `<div class="mvd${i.txt.length + why.length + sn.length > 120 ? ' lg' : ''}" style="--c:var(--t${m[1]})"><p class="mvd-n"><span class="mcat s ${['stt', 'ph', 'spc'][i.cls]}"></span>${['Status', 'Physical', 'Special'][i.cls]}${nums ? '<u>·</u>' + nums : ''}</p>
    ${i.txt ? `<p class="mvd-t">${esc(i.txt)}</p>` : ''}${e != null && e !== 1 ? `<p class="mvd-e ${effC(e)}"><i>${effN(e)}</i>${esc(why || effW(e))}</p>` : ''}${sn ? `<p class="mvd-e rst">${esc(sn)}</p>` : ''}</div>
    <button type="button" class="bw-use" data-a="buse" data-k="${k}" style="--c:#4fae5d"${ok ? '' : ' disabled'}>${MFR}<span>${ok ? 'USE' : 'NO PP'}</span></button>`;
}
/* Hold på et angrep: forklaringen åpnes med det angrepet valgt (det samme som «i»). */
let LPT = 0;
document.addEventListener('pointerdown', ev => {
  const el = ev.target.closest ? ev.target.closest('.bw-moves .bw-m[data-k]') : null; clearTimeout(LPT);
  if (!el || BT.info || +el.dataset.k < 0 || BT.busy) return;
  const k = +el.dataset.k;
  LPT = setTimeout(() => { if (BT.busy || BT.menu !== 'moves' || !BT.B || BT.B.over) return; BT.info = 1; BT.ik = k; BT.lp = performance.now(); if (typeof sfx !== 'undefined' && MIXOLD) sfx.open(); if (typeof buzz === 'function') buzz(15); drawMenu(); }, 430);   /* lyd1: stille i den nye miksen (panelet er svaret) */
});
['pointerup', 'pointercancel', 'pointermove'].forEach(t => document.addEventListener(t, ev => { if (t === 'pointermove' && Math.abs(ev.movementX || 0) + Math.abs(ev.movementY || 0) < 6) return; clearTimeout(LPT); }));
/* Typene til den som står ute, som små merker ved HP-boksen (kan slås av i innstillingene). */
const tyBadge = b => S.hty === 0 || !b ? '' : b.ty.filter((t, i) => t >= 0 && b.ty.indexOf(t) === i).map(t => `<span style="background:var(--t${t})">${TYN[t]}</span>`).join('');
function paintBox(side) {
  const el = $('#b-' + side); if (!el) return;
  const rk = hudRing(side), gold = rk ? ' ' + rk : '';
  if (PACK.hud) {
    if (!el.firstElementChild || el.firstElementChild.tagName !== 'CANVAS') { el.className = 'hpb pk ' + side + gold; el.innerHTML = `<canvas width="${(side === 'me' ? 113 : 104) + 2 * HUDM}" height="${(side === 'me' ? 33 : 28) + 2 * HUDM}"></canvas>`; }
    hudDraw(side);
  } else { el.className = 'hpb ' + side + gold; el.innerHTML = boxEl(side); }
  const cur = teamOf(side)[BT.v[side].i], th = tyBadge(cur) + (isMega(cur) ? `<span class="mgt">${megaOf(cur)[1] === 'Primal' ? 'Primal' : 'Mega'}</span>` : '') + (cur.evb && cur.evb !== 'surge' ? '<span class="evt">Event</span>' : '') + (cur.shd ? '<span class="shdt">Shadow</span>' : '');
  /* Dine egne merker står på den nederste skjermen (drawMenu setter dem inn, og de oppdateres her når en ny kommer ut). Motstanderens står oppå boksen dens. */
  if (side === 'me') { BT.tyme = th; const o0 = el.querySelector('.tyb'); if (o0) o0.remove(); const m = $('#bty-me'); if (m && m.dataset.h !== th) { m.dataset.h = th; m.innerHTML = th; } }
  else { const thq = th + tyQ(); let tb = el.querySelector('.tyb'); if (!tb) { tb = document.createElement('div'); tb.className = 'tyb'; el.appendChild(tb); } if (tb.dataset.h !== thq) { tb.dataset.h = thq; tb.innerHTML = thq; } }
  if (!el.dataset.a) { el.dataset.a = 'btypes'; el.dataset.s = side; el.setAttribute('role', 'button'); el.setAttribute('aria-label', side === 'me' ? 'What hits your Pokémon hard' : 'What hits the foe hard'); }
  el.hidden = false;
}
/* Størrelsen i kamp følger høyden i Pokédexen: de små litt mindre, de store tydelig større (Joltik 0,84 · 1 m = 1 · Charizard 1,1 · Lugia 1,3 · Wailord 1,42).
   Din egen står nærmest kameraet og er større enn motstanderen. De legendariske i raid får litt ekstra. */
const hK = h => Math.max(0.84, Math.min(1.42, 1 + (h < 1 ? 0.1 : 0.13) * Math.log2(h)));
/* Din egen står nærmest kameraet og tegnes rundt dobbelt så stor som motstanderen, som i Black og White (høyden teller mindre der, ellers fyller de største hele skjermen). */
/* kg1 (15.12): de små raidbossene blir større: en legendarisk i raid står aldri mindre enn RAIDK0 (før ned til 0,84). Taket i seat står. Nøkkelen 'gk1' i G3D.alt[art] gir det gamle. */
const RAIDK0 = 1.1;
const raidK = (id, k) => { try { if (typeof G3D !== 'undefined' && G3D.alt && /(^|[^a-z0-9])gk1([^a-z0-9]|$)/.test(String(G3D.alt[id] || ''))) return k; } catch (_) {} return Math.max(RAIDK0, k); };
const sprK = (side, b) => { const k = hK(htOf(b.id, b.mega)); return side === 'me' ? Math.min(2.3, 1.9 * Math.pow(k, 0.6)) : BT.B && BT.B.tr && BT.B.tr.wild ? raidK(b.id, k) : k; };
/* SPRFOT:START (laget av work/tools/sprfot.py: ikke rett for hånd) */
/* Hvor føttene og midten ligger i hvert kampbilde, slik Black/White plasserer figurene: per art seks tall (front dx2, dg og tp, så det samme for bak), hvert som to
   tegn i grunntall 36 med 648 lagt til. dx2 = rammens midte i forhold til bildets midte (halve bildepiksler), dg = rader av bildet under bakkelinja
   (negativt = svever), tp = rader fra toppen av hvilestillingen ned til bakkelinja. SPRFOT.d er artene 1–649 etter hverandre, SPRFOT.m formene og Mega-formene etter bildenummeret hos PokeAPI. */
const SPRFOT = { d: 'i3i0ixi2i1iui0i0jfi1i1j9i0i2jxi3i1jri1i0j6i4i1j5hhi0jkiji0jmhri0k9iii1k9hzi0j3i5i3j3hwi0jli6i2jpi2i0jqi2i3jphui1j0i6i1iyi1i1j1hti1j7hzhyjni0hyjnhti2j1ici0j2i3i1j3i0i0j3iehzjshghyjsi0i1j5hxi1j4i6ihkahvi2k5i0i0jwiai0juhxi0j7ibi0j6i1i0jfi4i0jghzi0j3i0i0j4i8idkmhyihknhli0j9i5i3jbiki1jvhpi1juhui0jaifi1jbiki1jphki1jthxi0j3i9i0j2i5i0jdhti2jci5i0iyhzi0j0i2i1jai3i3j7i3i0jxi3i3jwi5i1j0hzi1j4i4i0jfhti1jghui1jvi6i3jri3i0j3hwi0j4i6i0jghpi1jfhyi0jai2i1jchyi3jyi3i1jshzi0iyi4i2j0i0i2jli1i4jihzhrjjhzi1jmi0i8jvi5ibjvi3i0izhxi0j0i4i0j9i1i1j9i8i0jdhzi1jcibi0j1hzi0iwi2i3jlhui0jghwi0jhhwi0jgivi1k1hihzk2hwi0iri8i1iohwi0j5i2i0j6hui0jehui4jbhki0jqi0i1jki1i0j9i1i0j8i8i0jnhzi1jlhti0jdhzi1jciei0jki2i1jjhyi1j6i6i1jahvi0jxi8i1jwhni0iyiai1iyhyi0jahyi0jbi3i0jli0i1jkhsi4j8idi5j7i2i0jki3i3jli4i0jvhzi1jui2i0jei1i1jfi1i0jxhxi1jwi5i0jwhvi1jxhxi0j8i4i0jaiei1jdhui2jehzi0jzibi1jxi3hxjohsi2jpiji3joi0i4jphvi1iohti1isi1i0j8hti0j7i4i0jli2i1jjhoi0jliei0jnhsi0k1ici0k1hxi0j8i7i0j8hoi0joi4i0jlhzhhj9i0hfj9i4hxjkhzhyjii3i0jci0i0jehui0jhi1i0jii4i0k4hui2k2hki1j9i7i0j7hxi2jwhsi5jwi4i0j1i3i0j4hyi0jmi5i0jqhyi0ivi0i1irhvi0jpi9i0jkhxi3k0iai3k1hxi0jvhvi1jxi6i0jkhwi1jii0i0k2hyi1jzi2i0jghti0jgi3i0jqi1i0johzi0j3hxi1j6i2i0jnhvi1jrhui1iui2i1iwi0i1jahyi2jai0i1j0i1i2ixi0i0jyi1i1jyibi0j3hvi2j3i3i4jbi1i2jdibi0jxhsi1jvhwi0jni4i1jki6i0jghmi0jhhthvjohwhrjnhvhwjwi3hxjvi4i0jihvi0jihzi0jri2i1jqhzi1j8hyi2j8i1i0j6i1i2j5iai0jphwi1jti6hjjohthgjohthtjiiehtjjibhujrhohtjsi2i2jriii3jxi1i3j9i5i5jai3i3jkhzi0jihyi0jhhyi1jfhyi0jphpi2jqi3i2jihmi3jii6i0jphxi1jni3i0jphti0jnihi0jphyi1jphhi0jni4i1jihzi0jlhmi1jehki4k7i9i3k5hui2jvi0i6jzhxi0ithzi1ithwi0jbi5i3jchyi3jhi1i0jihti0jdi7i1jchmi0jdimi1jbhvhpjfi2hmjghzi1iyhwi4iyi0i1jchui1jehxi3iui9i3iwhui0jpi1i0jji4i5k1hxibk6i0i1jvhwi1jri1hukfi0hwkci4i0jzi3i0k1idibkdidi4k0hui4j8igiajai4i0jwi8i4jvhhi0k8iii0k9h8i0jtiri0jthjhpjihuhujghri0j8i5i0j9hwi1jpi1i1jphzi0kai2i0k8hsi0j1i6i0j0hvi0j9idi0jhhzi0jzi6i1jyi5i0j0i8i1j3i1i1jmi6i1jmhqi0k0iai1k1iei2jsi0i1jri1i0jjiei0jli5i3j7i1i0j8i2i0jui0i0jvi4i0jdhyi1jai1i0jhhzi0jfi1i2iqi1i2iui2i0jdi8i0j7i5i4jri1i0jni4hmjkhyhijji0hxjlhvhxjmici0j1hxi6j1i0i3iri1i3irhxi0ivhyi4iviei1ishsi2iti0htjki8hwjli3i1j1i4i3iwhvi0jhihi1jfhui0j3i6i1j4hyi0jfidi1jfhti1juhzi1johyi0j4i0i1j0hxi1izi2i2ixi1i0jnhui3jmifi0jjhfi1jhi7i1jmi4i1jlhyhzj8i3hyj9i2hkjlhyhljki0hxjii2hyjkhvi0jki8i0jgi0i0iwi2i0iwi6i0jci0i0jhhzhujrhyhnjqi1i0ivhxi1iuhxi1jhidi5jjhhi0jhiqi0jehzi0jfi7i0jfi1i0j8i2i0jbi2i0jwi7i1jvhwhujri6hvjhhzhljehzhkjfi3i0jfhxi0jlhti0jxigi1jyi2i6jahzi6j9hzi6jfhwi6jfi1i0j9ici1ithxhyjlhuhzjpiai3k7hzick8i4i0j4i1i0j0i1i0jii0i0jihxhwjkibhwjli3i0k1hsi1k2hwi0j9i0i2j8i1i0jrhri0jti8i0jchyi0jci0i0j0i1i1izhxi0jwhvi0jwhvi0j4hxi0j6i4i0jkhzi0jmi1i0imi0i1inhzi1jjhsi0jkhxi1j6hxi1j5hvhljjighujkhzi0j9i4i2jgi5i0jeici2jgi0i3jui6i7jvi1i0jwi3i0jri7i0j8hti0j8hri0jvihi0jui0i4k6i0i5k8i8i1ivhzi1iwi5i4jchoi0jci3hmjohyhsjoi3i0jyhzi1jyiii0jdhvi1jei2i0j9i0i1j9iai2jgi5i3jghzi3j0i2i3j1i7i0j4i1i2j4hyi1j3i0i2j4i4i2jci0i1jci1i2jihyi2jfi0i0jti2i1jshyi0jwidi1jyi3i0jxhui4juhzi0j8i5i2j8i2i0j7i1i1j9hui0k4ili3k7hnhzkjhshykmhvi0krhyi1kmi6htjdhyhwjfi1i6j9hyi5jai2i0jlhxi1jpi1i0jzi5i6k5hxi0j7i3i0j6i1i0jri1i0jthzi0k3hxi0k0hxi0j6hyi1j7hwi1jkhwi0jmi2i1jmhui0johsi0j4i3i0j5i8i0jsi0i0jthsi0j2hzi0j3hzi0iyi2i7j1hzi0j4iai0j9hyi1j7hyi1j3i0hwjihzhwjni1i0j3hyi0j3i0hqjhi0hvjii0i1ixi0i1iwhyi1j9i2i1jahui1k1hwi4jwhxi0j2hxi0j1i1i0jki4i0jii1i5juiii5jrhxi0j0i0i0iyhwi0jki0i0jjhzhojji1hmjji1icjshmi7jvhzi0j3i0i0j6hyi0jihzi0jhhzi3k1hoi1k3i0i1j6i1i0j6hxhyjohzi0jmi8i0ixi6i0ixhpi0jqi5i1jpi0i0ithxi0izi9i0jji6i2jmi1i1jlhzi1jjhzi1irhwi0ithzhtjmhvhpjmhzhrjlhzhsjmi8i0j2hzi0j2hzi0jphui0jpi0i0jwi2i1jyi1i0jhhui0jfhsi0k4hvi0k2hui0j7hyi0j7hwi0jahyi0jbhui0j4i4i0j2hzi0jji0i0jjhzi1j7i3i1j6iji0jbhgi1jbi2i0ivhyi0iwi5i0jdhsi0jei1i0k0i1i3k4hyi5j6i0i5j3hui0jui3i0jui2i0izi1i0iwi6i0jvi0i0jwhyi0j7i2i2j7i1i0j7i0i1j8i0hwjii3hwjihxhujmhzhsjhi0i0jahyi0jahzi0j3i0i0j2i0i1jni6i1jji0hvjki3hvjlhyhvk3i1hvk3i2i7jci3i7jchzi4k4i2i3jvi4i0jbhwi0jghxi0joi3i1johyi0jui3i0jri4i0jfi0i0jfi1i0jui3i1jri7i0jehvi1jii2i0j6hzi0j9i0hqjkhxhojki5hwk1hphwk0i6i0j1hxi0j1hyi0jyi1i0jyhzhpjoi2hsjphyhujyi2hvk3hui1jpi6i1jniai0jnhmi1jni0hxjlhzhvjohvhvjyi1hvjyi4hfjghwhfjhhvi0jci5i0j8i7i0j8hxi0j8i4i1johvi2jnhvi2j1i2i2j1i0hzjvhyhyjwi0i1jihsi0jii4i0k6hui1k6hzi1jei2i5j2hpi0jvi6i0juhyhtjmi4htjji0i2k4i9i2k4i7hjjghzhkjhihi0jih9i0jjhzhojfi3hojkhvi0jfi7i0jghzhojihnhpjjhwi0jwi4i1jwi4i0k8i5i0kei3hzjnhvi0jnhxi0jmi4i0jki0i1j4hvi2j5i0i0j3hzi0j2hvhyjshphyjqhzi0iyhzi0ixhxi0jbi6i1j9i3i0jui0i1jwhzi1j5i0i2j4i3i3jvhpi0jyhjhujkiphujri7hvjkhvhwjji4hijjhshijjidi1jdhti0jdhyhzjci5i0jdhxi0jzhvi4k5hthljhi1hljhi1hyjoiahxjli3i0jghzi0jgi2i0jxi1i0jwhzi0juhzi0jti5i0jpi0i0jvhthyjkhwhyjlhwhzk3hzhxk5hxigjrhvi0johqi0k2i1i4k2iihykhhnhzkti1hojgi0hnjghyi0k5hxi1k4i1i0j6i0i0j7hzi0jmi1i0jnhui0k5i6i0k6hxi1j9hzi0jahqi0jgi0i1jihqi0jwi7i0jwi6i1izi3i1izi9i1jlhui2jji2i0k5hvi0k2hyi0j3i6i0j3hti0jgiai0jfi5i0jshwi2jphzi1j3i2i1j1hyi0jkhyi0jli4i0j9i3i0jbi4i0jmi2i0jmi1i0j0i2i0j2hyi0jchzi0jghxi0jqhzi0juhzi0j4hzi0j4hzi0jmi1i0jmibi1jkhui1jmi1i0k6i1i0k8i5i0j3hvi2j3i1i2jlhzi1jphohrjki4hrjjhxi6jki5i7jki0hrjlhzhwjni0hjjei1hjjehzi3jqi3i6johxi0jdi1i2jdhni0jdhyi0jdhvi0jxidi0jxhti2iwhzi2iwhzi1jchzi1jdi1i1j2hzi1j4hxi2jihxi1jki5i0jyhvi0jxhihyjniohzjnhxi4jji1i1jni2i1jlhqi1jliai0jqhqi1jqhxi2k0hzi5k3ili0jkhii5jmhoi0jmiai0jii4i0jmhxi0jlhwi0j1i7i0j0hvi0j6i3i0j6i0i0jii0i0jrhzhsjii0hvjhi2i4jsi2i4jshyi1jehwi1jehxi1jmhyi2jnhzi0j6i1i1j6hxi1j5hyi7j6i2i0jghui0jgi1i0jfhzi0jci1i0jphxi1johvi0k4i1i5k2i4i0jbhxi2jbi1i1j9hvi1j8i1i0jri5i0jui0i0j4hzi0j7hvi1jpi0i2jvhvi0jai4i1j8i4i0jqhri0jthxi1j6hxi1j8i2i0jmhti1joi1hwjvi1hyjthlhpjfi4hljai7i3jvhwi0k5i0hvjgi1hwjhi0i3jfhyi2jfhwi0jxhvi4jyhui0jti1i0jpi2hxjoi4hwjki6i0juhii0juhxi1jwi2i1jui1i2jthzi2jti5i2jzhri2jwhli0k2ici0jyi0hsjghyhsjhi3icjuhyidjqhsi0jei0i0jfhwi0jhhxi0jihyi5jvhxi4k0i0i0jxi1i0jxhxhvjlhvhvjlhwi1jxi1i0jxhzi1jqi0igjpi4hzjuhwhzjxhxi2jpi0i2jmi1hyjhhyhyjghkhojii1htjmhyi7jihsi4jqi2hwjkhyi3jli4i1kfhyi0kdi4i0jvi1i0jzi1i0jjhwi1jdi1i1jwhxi1jzi2i0k9hyi0k7i0hxk1hzhwk4hthnjfijhmjlhyhkjji2hijpi6i8k0i1i7jzi6i1ivi2i2ithxi2k2iai1k4i1i0jihyi0jihwi0j1i8i0j2i4i0jmibi0joi6i1jwhvi1k0i1i2j3iai1j5hvi0jli7i2jnhri0k1ibi1jzi3i0j0hzi3j0i4i0jki2i0jkidi0k8hsi0k8hri0j4iei0j4hhi0jxiai0jui0i1j7i1i1j6i1i0jgi4i0jhi4i1jwi2i3jwi1i0jdhyi1jdhsi0jqiai0jqi6i1j6hzi0j8hzi0jyi7i0jxi2i1j7hyi1j8hzi0jni5i2jniai0j8hvi0j7i2i0jmibi4jmhzhkjii0hnjihzhyjsi0hyjqhui0j1i6i0j2hpi0jkiei1jkhni0k3ioi0k2i4i0jphxi0jphmi0k0iai0k0i0i0j0i0i0izi4i1jehxi0jehyi2k4i5i0k4i3htjhi1hqjihzifjti2igjxi0i0jei1i0j7hti7jribi9jwiai0jghyi0jfi0i0j5i7i0j6hti0jzi4i0jrifi0jthxi0jmhri3iviai5iyi0i0jbhxi0j8ifi1jthbi0jsi8i0jfhxi0jfhxi0jmi4i2jli1i0j0hri0j1hzi1j5i6i1jbhxi0k3hui0k5hui0izi9i0izi4i1j7hui2j8i1i0kahzi0k7i1hgjai0hhjchzi1jgi3i0jehzi0j9i1i0j9hzi0jvi0i0jvi4hmjki5hmjli2i4iqi8i0ixhri0joiki0jriji0k0i7i0k3hzi1j0i4i2j0ibi2juhzi2jpi0i0jthqi0jzi0i2j0hyi2ivi2i2jsi2i3johzi0j4hyi2j4i1i1joiai2jphui2kki0i2khi6hqjii5hpjjhqi1kaidhyk7i0i7j1hzi4j3hzi2joi1i2jqhyi4j3hzi1j1hxhwkihxhwkqi1i2j1i0i4j1i6i0jxhti6k4hyi2jbi1i0jbhvi0jsibi0jui4i3jdi5i4jdi2i0jli0i2jki0i0j3hwi0j4i1i0jihvi0jfi1i0k1hxi0k1hwhejghyhejgi3hxjji3i0jgi0hyjki1hxjoi9i0j4hni2j4i1i0jsh9i0jrithljjh8hqjlhwhxjui4hxjri3hzjvi0hzjui6i0jdhqi0jehzi0k3i1i0k4hii9jmh6i8jmi4i0j6i3i0j8iei1jzhqi6jwhzi1iwhyi0ivi5i0jii1i0jkhxhwjwi0hwjyi2i2k2i0i1k3i0hykahyhzk8i9i0iwi4i1iui8i2jghzi1j6hzi0j0hzi0j0hzicjuhuicjthzhkjkhzhmjki0hvjli6hvjoi0hvjri1hvjui1hdj6i1hdj7i0hvjxi1huk1hqi1jthzi1jwi2htjhhzhsjii2i1jphxi0jpi0i0j1hzi0j1i3i8jki0i5jli0i5jzi0i4jzi1i0j9i3i0j9hxi0jmi2i1jli1i0kcigi1kehzi1j0hyi1iyi2i0k2i2i0k2hui3k5hui3jyi0i0izi0i0iyh1i0jjiwi0jmi2i1j6i1i1ishyi1j8hxi0j7hxi0jxi2i2jpi5i0jzibi4k2i0i0jki0i0jni0i0k3i2i0k8iki0j4hpi0j7hsi0jxi8i0k0hqi0jlhxi0jfi0i0jchxi0jdiaiekhhni7kpi5i1jnhui0jmi2i0jxi0i1jxiki0jlhqi3jki2i0iwi1i3ivibi0jehxi0jei1i0joi8i0jqhqi5kaiai9k8i2i0j9hwi1j6i0i2k1hzhwk2hyi1k3i2i1k5i7i0jnhsi0jki5i0jyhui0jvhwhzk7i6hzk9hti1kbidi2kfi2i0kahxi1kgi2i0kjhpi0kfi1hwkbi2hxk7i3i0k2hyi1jwhyi0jnhzi0jnhxi2jfhyi4jfi6i0jxhzi0jv',
  m: {10001:'hzi1kchyi1kb',10002:'hvi0k5hvi2k3',10003:'hyi0k6i1i0k5',10006:'i1i0jghui0jh',10007:'hzhyk9hrhykb',10018:'i2i2jsi6i2jp',10019:'i9hvkmhahvki',10020:'hdiak3iui6ki',10021:'i4i0kfi2i1kf',10022:'i5i6knhri2ko',10023:'hyi0kjhyi3kl',10024:'ici0jthwi0jv',10033:'i0ibk2i0iejw',10034:'i0i7kai0i8k9',10035:'i0i0kji0i1kj',10036:'i0i5kfi0i8k5',10037:'i0hykni0hykn',10038:'i0ihjqi0ijjm',10039:'i0ihjqi0igjt',10040:'i0i9k1i0i6k8',10041:'i0i4khi0i4ki',10042:'i0icjvi0i8k2',10043:'i0iejwi0iak5',10044:'i0idjvi0ifjv',10045:'i0ibk2i0ibk2',10046:'i0i8k9i0i5ke',10047:'i0ibk3i0ibk3',10048:'i0i7kbi0i8kb',10049:'i0i6kci0i2kk',10050:'i0i0koi0i2ki',10051:'i0ibk3i0i9k6',10052:'i0iejwi0idjz',10053:'i0i8k8i0i4kh',10054:'i0iejwi0ibjz',10055:'i0ibk2i0i7kb',10056:'i0igjti0ihjr',10057:'i0idjyi0ihjn',10058:'i0i9k7i0ibk1',10059:'i0ifjui0iejw',10060:'i0ibk2i0ibk2',10062:'i0i7k4i0iajy',10063:'i0i7k4i0iajy',10064:'i0ifjvi0iejs',10065:'i0i3khi0i9k6',10066:'i0igjti0iejx',10067:'i0hwkqi0i0ki',10068:'i0ibk2i0iejy',10069:'i0ihjri0igjs',10070:'i0i6k7i0i4ka',10071:'i0ibk1i0i8k4',10072:'i0i3kii0i6kf',10073:'i0i2kfi0hvks',10074:'i0i9k0i0iajy',10076:'i0i4kbi0iejp',10077:'i0ick1i0i6jt',10078:'i0i7k6i0iak2',10079:'i0hukui0huku',10087:'i0iejwi0iejx',10088:'i0iejwi0idju',10089:'i0i6k6i0i2kf',10090:'i0i5k8i0i7k3',10278:'i0icjti0icjt',10279:'i0i0koi0i1km',10280:'i0i6kbi0i6kb',10281:'i0hykmi0i0ki',10282:'i0i2kji0i1kl',10283:'i0i9k6i0i9k5',10284:'i0i1kfi0hzkk',10285:'i0hvksi0hwkq',10286:'i0i0koi0i2kj',10287:'i0ibk2i0ihjp',10288:'i0i0koi0i0ko',10289:'i0ifjti0igjr',10290:'i0iajxi0i4ka',10291:'i0hukui0huku',10304:'i0iejji0ifjj',10305:'i0idjsi0idjs',10306:'i0i2kei0i2ke',10307:'i0iejvi0ifjt',10308:'i0hvksi0hukt',10309:'i0i5kdi0i6kc',10310:'i0idjxi0idjx',10311:'i0ihjqi0ihjp',10312:'i0i1kgi0i5k8',10313:'i0i0koi0i0ko'} };
/* SPRFOT:END */
/* PLASSERINGEN FRA BLACK/WHITE (steg-7-kamp, Jazz 11.12), målt på ekte skjermbilder i 256 × 192 (work/steg7/kamp/README.md):
   BW tegner motstanderen med 1 skjermpiksel per bildepiksel og din med 2, og setter hver figur slik at det laveste punktet i hvilestillingen står på en
   fast bakkelinje og rammens midte på en fast x. BWP = [x, bakkelinja, størrelsen] i én mot én; doble står i dblui.js (DBLBW). */
const BWP = { foe: [189, 98, 1], me: [59, 212, 2] };
/* Tabellens tall for bildet som faktisk er lastet: [dx2, dg, tp] (se SPRFOT). Et reservebilde (statisk, fra et annet sted) får 0, 0 og hele høyden. */
function sprFot(im) {
  const src = im.currentSrc || im.src || '', m = /\/(\d+)\.(gif|png)(?:$|[?#])/.exec(src), n = m ? +m[1] : 0, def = [0, 0, im.naturalHeight || 60];
  if (!n || !/PokeAPI\/sprites/.test(src)) return def;
  const ani = /\/animated\//.test(src), aniForm = n > 649 && MEGA.some(e => e[5] === n && e[6]);
  if (n <= 649 ? !ani : aniForm !== ani) return def;
  const c = n <= 649 ? SPRFOT.d.substr((n - 1) * 12, 12) : SPRFOT.m[n]; if (!c || c.length < 12) return def;
  const o = /\/back\//.test(src) ? 6 : 0, v = i => parseInt(c.substr(o + i, 2), 36) - 648;
  return [v(0), v(2), v(4)];
}
/* Setter et kampbilde i hele enhetspiksler: tgt = spillpiksler per bildepiksel i BW (1 eller 2), (fx, fy) = rammens midte og bakkelinja i spillpiksler.
   N = hele enhetspiksler per bildepiksel, det nærmeste hele tallet til BW-størrelsen (på en iPhone på 390 px: 4 for motstanderen og 9 for din, mot 4,29 og
   8,58 i BW-mål), men bare når det ligger nær BW-størrelsen (szr1 under). Bildet får bredde og høyde i stedet for en CSS-skalering, og står på hele enhetspiksler, så hver
   bildepiksel blir like stor (ingen ujevne kolonner). o.me: din egen løftes så minst 24 spillpiksler synes over tekstboksen (i BW skinner den gjennom
   boksen; her er boksen tett). Gir størrelsen i spillpiksler per bildepiksel.
   szr1 (v2-kamp 15.12, Jazz: «Pass på at størrelsene er korrekte nå etter baneskifte da pidgeot er veldig stor»): hele enhetspiksler bare når det nærmeste
   hele tallet ligger innenfor SNAPT av BW-størrelsen; ellers står bildet i BW-størrelsen med desimaler. Med én enhetspiksel per CSS-piksel (opptakene og en
   vanlig PC-skjerm) og banen på 366 px er BW-størrelsen 1,43 enhetspiksler per bildepiksel for motstanderen: før ble det rundet opp til 2, så motstanderen
   sto 1,4 ganger for stor (Pidgeot og Machamp i mekanikk-videoen). På telefonen (3 enhetspiksler: 4 og 9) og Macen (2: 3 og 6) er alt som før. */
const SNAPT = 0.15;
function sprSnap(el, im, tgt, fx, fy, o = {}) {
  const ar = $('#arena'); if (!ar || !ar.clientWidth || !im.naturalWidth) return 0;
  const u = ar.clientWidth / 256, dpr = window.devicePixelRatio || 1, P = u * dpr, want = tgt * P;
  let N = Math.max(1, Math.round(want)); if (Math.abs(N / want - 1) > SNAPT) N = want;   /* szr1 */
  const s = N / dpr, S = s / u, [dx2, dg, tp] = sprFot(im), nw = im.naturalWidth, nh = im.naturalHeight;
  if (o.me) { const top = fy - tp * S, need = Math.min(24, 0.6 * tp * S); if (144 - top < need) fy -= need - (144 - top); }
  const st = im.style;
  st.width = (nw * N / dpr).toFixed(4) + 'px'; st.height = (nh * N / dpr).toFixed(4) + 'px';
  st.left = (-Math.round((nw + dx2) / 2 * N) / dpr).toFixed(4) + 'px'; st.bottom = (-dg * N / dpr).toFixed(4) + 'px'; st.transform = 'none';
  el.style.left = (Math.round(fx * P) / dpr).toFixed(4) + 'px'; el.style.top = (Math.round(fy * P) / dpr).toFixed(4) + 'px';
  /* EBDX (geom i ebxp.js) og arenaen regner størrelsen som --z × --k × --cz. */
  const z = parseFloat(getComputedStyle(ar).getPropertyValue('--z')) || u * 0.8, cz = parseFloat(ar.style.getPropertyValue('--cz')) || 1.1;
  el.style.setProperty('--k', (s / (z * cz)).toFixed(4)); el.dataset.n = N; el.dataset.fy = fy.toFixed(1);
  return S;
}
/* Din Pokémon står midt på plattformen sin, som ligger nederst i bildet bak tekstboksen. Er den så liten at den ville forsvunnet bak boksen,
   flyttes den så langt bakover på plattformen at godt over halve kroppen vises (--ly = hvor mye). Regnes ut når bildet er lastet,
   sammen med taket på størrelsen (--k) for begge sider. */
function seat(side) {
  const el = $('#s-' + side), ar = $('#arena'), img = el && el.querySelector('img.spr'); if (!el || !ar || !img) return;
  const set = () => {
    if (!img.naturalHeight || !img.isConnected) return;
    const me = side === 'me', cz = parseFloat(ar.style.getPropertyValue('--cz')) || 1.1, k0 = parseFloat(el.dataset.k) || (me ? 1.9 : 1);
    /* px (steg-7-kamp): trenerkampene står som i Black/White, i hele enhetspiksler (sprSnap). Doble setter sine egne (dblSeat i dblui.js). */
    if (ar.classList.contains('px')) { if (ar.classList.contains('g5')) { const p = BWP[side]; sprSnap(el, img, p[2], p[0], p[1], { me }); el.style.setProperty('--ly', '0%'); } return; }
    /* De aller største holdes innenfor skjermen: bredden og høyden har et tak. Motstanderen står nær høyre kant og øverst i bildet,
       så taket hennes regnes fra der føttene faktisk står: hun skal aldri kuttes av kanten eller toppen. */
    const u = ar.clientWidth / 256, fx = u ? el.offsetLeft / u : 190, fy = u ? el.offsetTop / u : 95;
    const mw = me ? 165 : Math.max(60, Math.min(150, 2 * (256 - fx) - 6)), mh = me ? 140 : Math.max(50, Math.min(106, fy - 5));
    const k = Math.min(k0, mw / (img.naturalWidth * 0.8 * cz), mh / (img.naturalHeight * 0.8 * cz));
    el.style.setProperty('--k', k.toFixed(3));
    if (!me) return;
    const H = img.naturalHeight * 0.8 * k * cz, feet = (0.8 + (ar.classList.contains('fig3') ? 0.377 : 0.17) * cz) * 192, want = Math.max(152, 144 + 0.42 * H);
    el.style.setProperty('--ly', (Math.max(0, feet - want) / 192 * 100).toFixed(2) + '%');
  };
  if (img.complete && img.naturalHeight) set(); else img.addEventListener('load', set, { once: true });
}
/* Venter til bildet av den som skal ut, er lastet (høyst ms), så den ikke dukker opp et øyeblikk etter at ballen har åpnet seg. */
const sprReady = (side, ms) => new Promise(res => { const im = document.querySelector('#s-' + side + ' img.spr'); if (!im || (im.complete && im.naturalWidth)) return res(); let done = false; const fin = () => { if (!done) { done = true; res(); } }; im.addEventListener('load', fin, { once: true }); setTimeout(fin, ms); });
/* Der en Pokémon står (til effektene rundt den), i spillskjermens 256 × 192. dy = hvor langt over føttene. */
const anc = (side, dy) => { const sp = $('#s-' + side), ar = $('#arena'); if (!sp || !ar || !ar.clientWidth) return side === 'foe' ? { x: 189, y: 72 } : { x: 80, y: 124 }; const u = ar.clientWidth / 256; return { x: sp.offsetLeft / u, y: Math.min(152, sp.offsetTop / u) - (dy == null ? 28 : dy) }; };
/* Kameraet står til vanlig litt nærmere enn selve banebildet (--cz 1,10). Når en stor Pokémon står ute, trekker det seg ut (ned mot 1,0),
   så den får plass og ruver over plattformen sin. Plattformene og begge Pokémonene følger med (se .cam og .bs i stilarket). */
function camFit() {
  const ar = $('#arena'); if (!BT.B || !ar) return;
  const h = Math.max(...['me', 'foe'].map(s => { const v = BT.v[s], b = v && teamOf(s)[v.i]; return b && v.hp > 0 ? htOf(b.id, b.mega) : 0; }));
  /* Trenerkampene (g5): banebildet står 1:1, som i Black/White, så plattformene ligger der spillet har dem. */
  ar.style.setProperty('--cz', ar.classList.contains('g5') ? '1' : (h <= 1.6 ? 1.1 : h >= 4 ? 1 : 1.1 - 0.1 * (h - 1.6) / 2.4).toFixed(3));
  seat('me'); seat('foe');
}
function paintSprite(side, cls) {
  const b = teamOf(side)[BT.v[side].i], el = $('#s-' + side);
  if (el) { el.className = 'bs ' + side + ' ' + (cls || ''); el.dataset.k = sprK(side, b).toFixed(3); el.style.setProperty('--k', el.dataset.k); el.innerHTML = spr(b.id, { ani: 1, sh: b.sh, back: side === 'me', mega: b.mega, it: b.src && b.src.item }); el.dataset.shd = b.shd ? '1' : ''; if (side === 'foe' && BT.B && BT.B.rage) el.classList.add('rage'); if (side === 'foe' && BT.B && BT.B.sin) { el.classList.add('sin'); dkEyes(el); } camFit(); }
}
/* Forvandlingen ved raseriet i et raid som cutscene i 3D ('c3:<art>p' i artens fil; Primal Reversion hos Groudon: krystallen, Ω-tegnet, den knuses, og vulkanen bryter ut).
   Gjelder enhver form som har en slik cutscene (Primal, Mega).
   Den kan hoppes over. Bildet og boksen byttes mens skjermen er dekket, og cutscenen ender i et hvitt blink rett tilbake til kampen.
   Gir false når den ikke kan spilles (da går lysringen som før). */
async function primalCut(B, e) {
  const id = 'c3:' + e.id + 'p', T = ms => new Promise(r => setTimeout(r, ms)), host = $('#ov');
  if (calm() || !host || typeof G3D === 'undefined' || typeof CINE === 'undefined' || !G3D.can() || !CINE.has(id)) return false;
  if (!await Promise.race([G3D.ready(id).then(() => true, () => false), T(G3D.isReady(id) ? 400 : 3500).then(() => false)])) return false;
  await CINE.prep(id, 3000); if (BT.B !== B) return false;
  const root = document.createElement('div'); root.className = 'lgi c3 pcut'; root.id = 'pcut'; root.style.zIndex = 80; root.style.setProperty('--cc', B.tr.cc || '#fff');
  root.innerHTML = '<div class="lgi-s"><canvas class="lgi-cv" id="pcutcv" width="512" height="384"></canvas></div><button type="button" class="lgi-skip" id="pcutskip" hidden>Skip</button>';
  host.appendChild(root); const cv = root.querySelector('canvas'), sk = root.querySelector('button'), gone = () => BT.B !== B || !root.isConnected, f = teamOf('foe')[BT.v.foe.i];
  const arn = BT.arena && BT.arena.on && BT.arena.pause ? BT.arena : null; if (arn) arn.pause(1);   /* arenaen står stille under cutscenen */
  c3warm(); buzz([30, 50, 30, 50]);   /* lydene til forvandlingen er signalene i cutscenen (C3SND), ikke den vanlige Mega-lyden */
  const base = fxCue(B), cue = (n, v) => { if (gone()) return; if (n === 'cry') { cry(e.id, 0, 0.8, 1); buzz([80, 40, 260]); } else if (c3snd(n)) buzz(c3snd(n)(v) || 30); else base(n, v); };
  /* Cutscenen går på låta (Kyogre, Groudon: arter med et kart over låta). Låta hoppes til filmens start (tl.pre), og filmens tid er låtas tid derfra (PACK.rel: med
     sløyfa regnet inn); hoppes filmen over, hoppes låta til like før slaget. Står låta alt rett etter pre (tl.slack, Groudon ved det andre bruddet), hoppes det ikke. */
  const tl = kyOn(B) && PACK.track() === kyTk(B) ? kyTl(B) : null; if (tl) { kyS(B).cut = 1; const r0 = PACK.rel(tl.pre, PACK.pos(1)); if (!(tl.slack && r0 >= 0 && r0 <= tl.slack)) PACK.seek(tl.pre, { x: 0.12 }); }
  const pl = CINE.play(cv, id, { name: B.tr.n, cc: B.tr.cc, cue, clock: tl ? () => { const q = PACK.pos(); return q < 0 ? -1 : PACK.rel(tl.pre, q); } : null }); requestAnimationFrame(() => root.classList.add('on'));
  /* Filmens lydseng (def.mus.bed, Kyogre): følger låtas klokke fra filmens start, og kuttes ved Skip og når filmen er over. */
  const pinf = CINE.info(id), bedF = tl && pinf && pinf.mus && pinf.mus.bed ? pinf.mus.bed : ''; if (bedF) PACK.sting(bedF, false, () => Math.max(0, PACK.rel(tl.pre, PACK.pos())), BEDFILM[id] || 0);
  let skipped = false; const skip = () => { if (skipped) return; skipped = true; ftap(); sk.hidden = true; if (bedF) PACK.stingOut(0.1); if (tl && PACK.rel(tl.pre, PACK.pos(1)) < PACK.rel(tl.pre, tl.stab) - 0.75) PACK.seek(tl.stab - 0.72, { x: 0.06 }); pl.skip(); };
  const tm = setTimeout(() => { if (!gone() && !skipped) sk.hidden = false; }, 900); sk.addEventListener('click', skip);
  const key = k => { if (k.key === 'Enter' || k.key === ' ' || k.key === 'Escape') skip(); }; document.addEventListener('keydown', key);
  const watch = setInterval(() => { if (gone()) pl.stop(); }, 300);
  await pl.done; clearInterval(watch); clearTimeout(tm); document.removeEventListener('keydown', key); G3D.out = 0;   /* arenaen deler motoren med cutscenen: overgangen ut skal ikke følge med tilbake */
  if (bedF) PACK.stingOut(0.3);
  if (arn) arn.pause(0);
  if (BT.B !== B) { root.remove(); return true; }
  /* Under det hvite: den nye formen står der når kampen kommer tilbake. */
  const sp = $('#s-foe'); if (sp) { const keep = [...sp.classList].filter(c => !['bs', 'foe', 'megaev', 'megain', 'in', 'gone'].includes(c)).join(' '); paintSprite('foe', keep); paintBox('foe'); }
  if (skipped && f) cry(f.id, 50, 0.5);
  if (arn) arn.ev('primal');   /* arenaen: vulkanen er i utbrudd og stedet røyklagt fra nå */
  if (B.kys) B.kys.ph = 2;
  shake(520, 4); root.classList.add('d'); await T(440); root.remove();
  return true;
}
/* Mega Evolution på skjermen: lyset samler seg om Pokémonen mens den blir hvit, og når det slipper, står den nye formen der. Bildet, navnet og
   typene byttes i det lyset er på sitt sterkeste. */
async function megaShow(B, side, e) {
  let sp = $('#s-' + side); if (!sp) return;
  await say(e.txt, 500);
  if (BT.B !== B || !sp.isConnected) return;
  if (side === 'foe' && B.tr.wild && await primalCut(B, e)) return;
  if (side === 'foe' && kyOn(B) && PACK.track() === kyTk(B)) { const s = kyS(B); s.cut = 1; s.ph = 2; PACK.seek(kyTl(B).stab - 1.15, { x: 0.1 }); }   /* uten cutscene (Kyogre, Groudon): slaget i låta kommer i blinket */
  const img = sp.querySelector('img,canvas'), h = Math.max(56, Math.min(230, img ? img.getBoundingClientRect().height : 90));
  const ring = cls => { const fx = document.createElement('i'); fx.className = 'megafx ' + cls + (e.primal ? ' primal' : ''); fx.style.setProperty('--h', h.toFixed(0) + 'px'); sp.appendChild(fx); return fx; };
  ring('gather'); BSFX.mega(); buzz([30, 50, 30, 50, 30, 50, 220]); sp.classList.add('megaev'); if (side === 'foe') fig3Mark('mega', 1);
  await bwait(1150); if (BT.B !== B || !sp.isConnected) return;
  const keepCls = [...sp.classList].filter(c => !['bs', side, 'megaev', 'in', 'gone'].includes(c)).join(' ');
  if (!calm()) { const fxl = $('#fx'); if (fxl) { const d = document.createElement('i'); d.className = 'flashov'; d.style.background = '#fff'; d.style.animationDuration = '520ms'; fxl.append(d); setTimeout(() => d.remove(), 580); } }
  shake(520, 4); paintSprite(side, keepCls + ' megain'); paintBox(side); if (side === 'foe' && BT.arena && BT.arena.on && (e.primal || BT.arena.fig3)) BT.arena.ev('primal');   /* drm3: også Mega når arenaen har 3D-figuren (Darkrai), ellers sto den hvit i den gamle formen */
  sp = $('#s-' + side); if (sp) { const fx = ring('burst'); setTimeout(() => fx.remove(), 800); }
  const b = teamOf(side)[BT.v[side].i]; if (b) cry(b.id, 120, 0.5);
  await bwait(850);
  sp = $('#s-' + side); if (sp) sp.classList.remove('megain');
}
/* HP-linja glir mot det nye tallet, og tallet teller med. Farten følger treffet: et supereffektivt treff får linja til å rase ned,
   et vanlig går jevnt, og et lite effektivt siger sakte. Bak linja står en lys rest av det som ble slått bort et øyeblikk før den synker etter,
   så det synes hvor mye som forsvant. o = { e: hvor effektivt, crit, hit: et treff fra et angrep }. Løftet holder til selve linja er framme. */
const EASE = { out: k => 1 - Math.pow(1 - k, 3), io: k => k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2, sine: k => -(Math.cos(Math.PI * k) - 1) / 2 };
function hpTo(side, hp, o = {}) {
  const B = BT.B, v = BT.v[side], b = teamOf(side)[v.i], from = v.hp, el = $('#b-' + side), pk = !!(PACK.hud && el && el.querySelector('canvas')), bar = pk ? el : $('#b-' + side + ' .hpbar i'), gh = pk ? null : $('#b-' + side + ' .hpbar b'), num = $('#b-' + side + ' .hpnum');
  const e = o.e == null ? 1 : o.e, dmg = hp < from, frac = Math.abs(from - hp) / b.max;
  /* Fart i «andel av full linje per sekund», og korteste og lengste tid. */
  const rate = !dmg ? 0.55 : e > 1 ? 1.3 : e < 1 ? 0.26 : o.crit ? 0.85 : 0.58, lim = !dmg ? [420, 1300] : e > 1 ? [230, 780] : e < 1 ? [520, 1700] : [400, 1400];
  const dur = Math.max(lim[0], Math.min(lim[1], frac / rate * 1000)) / spdF(), ease = !dmg ? EASE.io : e > 1 ? EASE.out : e < 1 ? EASE.sine : EASE.io;
  const ghost = dmg && !!o.hit, lag = (e > 1 ? 220 : 130) / spdF(), gdur = ghost ? dur + (e > 1 ? 420 : 260) / spdF() : dur, t0 = performance.now(), my = v.tk = (v.tk || 0) + 1;
  v.hp = hp;
  if (from === hp || !bar) return Promise.resolve();
  if (ghost && e > 1) jolt(el);
  return new Promise(res => (function f(t) {
    const k = Math.min(1, (t - t0) / dur), x = from + (hp - from) * ease(k), kg = ghost ? Math.min(1, Math.max(0, (t - t0 - lag) / (gdur - lag))) : 1, gx = from + (hp - from) * EASE.io(kg);
    if (BT.B !== B || BT.v[side] !== v || v.tk !== my || !bar.isConnected) { v.gh = null; return res(); }
    if (pk) { v.sh = k < 1 ? x : null; v.gh = kg < 1 ? gx : null; hudDraw(side); }
    else { bar.style.width = (x / b.max * 100).toFixed(2) + '%'; bar.style.background = hpCol(x / b.max); if (gh) gh.style.width = kg < 1 ? `calc((100% - 2px) * ${(gx / b.max).toFixed(4)})` : '0'; if (num) num.textContent = Math.round(x) + '/' + b.max; }
    if (k >= 1) res();
    if (k < 1 || kg < 1) requestAnimationFrame(f);
  })(t0));
}
/* HP-boksen får et lite rykk og et lysglimt når treffet var supereffektivt. */
function jolt(el) { if (!el || !el.animate || calm()) return; try { el.animate([{ transform: 'translate(0,0)', filter: 'brightness(2.4)' }, { transform: 'translate(-3px,2px)', filter: 'brightness(1.7)' }, { transform: 'translate(3px,-2px)', filter: 'brightness(1.3)' }, { transform: 'translate(-2px,-1px)', filter: 'brightness(1.1)' }, { transform: 'translate(0,0)', filter: 'brightness(1)' }], { duration: 260 / spdF() }); } catch (_) {} }
/* Midten av en Pokémon i effektlerretets piksler (256 × 192). */
function fxPos(side) {
  const ar = $('#arena'), img = document.querySelector('#s-' + side + ' img'), def = side === 'foe' ? { x: 189, y: 66 } : { x: 62, y: 146 };
  if (!ar || !img || !img.naturalWidth) return def;
  const A = ar.getBoundingClientRect(), r = img.getBoundingClientRect(), k = 256 / A.width;
  return r.width ? { x: (r.left + r.width / 2 - A.left) * k, y: Math.min(184, (r.top + r.height * 0.55 - A.top) * k) } : def;
}
/* Spritene forstørres etter bredden på arenaen (spillskjermen er 256 piksler bred). */
function fitArena() { if (typeof $ !== 'function') return; const a = $('#arena'), m = $('#bmenu');   /* fit1: en resize før ui.js er lastet */ if (a) { const u = (a.clientWidth / 256).toFixed(3) + 'px'; a.style.setProperty('--z', (a.clientWidth / 256 * 0.8).toFixed(2)); a.style.setProperty('--u', u); a.parentNode.style.setProperty('--u', u); if (m) m.style.setProperty('--u', u);
    /* px: figurene står i hele enhetspiksler og regnes på nytt når banen får en annen bredde. */
    if (a.classList.contains('px') && typeof BT !== 'undefined' && BT.B && a.dataset.w !== String(a.clientWidth)) { a.dataset.w = a.clientWidth; if (a.classList.contains('g5')) { seat('me'); seat('foe'); } else if (typeof dblSeatAll === 'function') dblSeatAll(); } } }
window.addEventListener('resize', fitArena);
function battleTag(B) { return B.tag ? B.tag : B.raid && raidDom(B.tr) ? `${B.mode === 'raid' ? (B.pkr && !B.pkb ? rw('Raid', 'Pack raid') : 'Raid') : 'Sandbox'} · ${raidDom(B.tr).n}` : B.mode === 'raid' ? (B.pkr && !B.pkb ? 'Pack raid' : 'Legendary raid') : B.mode === 'pwt' ? `${B.cup} · ${ROUNDN[B.r]}` : B.mode === 'fac' ? `${FACNAME} · ${FACACT[B.round] || ''} · ${B.w + 1}/${FACN}` : B.mode === 'lab' ? `${B.exh ? 'Showcase' : 'Sandbox'} · ${B.tr.cn}` : `${B.dv ? divOf(B.dv).n + ' · ' : B.lap ? 'Lap ' + (B.lap + 1) + ' · ' : ''}${B.n + 1}/${LAPN} · ${B.tr.cn}`; }
const calm = () => { try { return matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (_) { return false; } };
function drawBattle() {
  const B = BT.B, tr = B.tr, tier = TIER(tr.kind);
  /* De legendariske og klasse 9 har sin egen luft over banen (raidf.js): tåke, lyn, glør, snøstorm … De legendariske har også sitt eget sted bak plattformene (raidx.js). */
  const airId = tr.wild ? (tr.dk ? 'dk' + tr.leg : tr.leg) : tr.kind === 'supreme' && B.mode !== 'fac' ? 's:' + tr.n : 0, ainf = airId && typeof CINE !== 'undefined' ? CINE.info(airId) : null, arn = tr.wild && typeof ARENA !== 'undefined' ? (tr.dk ? (dkArn(tr) ? 'dk' + tr.leg : 0) : ARENA.has(tr.leg) ? tr.leg : 0) : !tr.wild && typeof G3C !== 'undefined' && G3C.tKey ? G3C.tKey(tr) || 0 : 0, own = !!arn || !!(ainf && ainf.bg);   /* sm20: Shadow Mewtwos arena i 3D ('c3:dk150a') */
  /* Med eget sted står de to som i trenerkampene (oppstillingen til banebildene), og plattformene tegnes sammen med stedet. */
  const scene = own ? '' : PACK.now(PACK.sceneFor(B));
  ov(`<div class="btop k-${tier}"${kst(tr)}><span class="pill tn">${esc(B.raid && raidDom(tr) ? raidDom(tr).n : battleTag(B))}</span><span class="btn-n"><b class="${tr.boss ? 'bossn' : ''}">${esc(who(tr))}</b></span>${B.ev && evNow() ? `<span class="pill evp" style="--ec:${evInfo(evNow()).c}">${esc(evInfo(evNow()).n)}</span>` : ''}${SBX && B.mode !== 'lab' ? '<span class="pill sbxp">Sandbox</span>' : ''}${B.exh ? '<button type="button" class="pill exx" id="exx" data-a="exexit">Exit</button>' : ''}</div>
    <div class="bscreen t-${tier}"${kst(tr)}><div class="arena a-${tr.arena} v${tr.v} t-${tier} i${tr.int}${tr.th ? ' th-' + tr.th : ''}${scene || own ? ' has-scene' : ''}${tr.wild ? ' rv lg' + (tr.dk ? 'dk' : tr.leg) : ''}" id="arena" style="--ac:var(--t${tr.ty});--cc:${tr.cc || 'var(--t' + tr.ty + ')'}">
      <div class="cam" id="cam"><div class="world" id="world">${scene ? `<img class="scene" alt="" src="${scene}">` : ''}<div class="abg"></div>${own ? '<canvas class="fxc bgc evc" id="evc" width="512" height="384"></canvas>' : ''}<canvas class="fxc bgc" id="bgc" width="256" height="192"></canvas><canvas class="fxc amc" id="amc" width="512" height="384"></canvas><div class="plat pf"></div><div class="plat pm"></div></div></div><div class="dim"></div>
      ${tr.wild ? '' : `<div class="trn" id="trn">${tsprite(tr.img)}</div>`}
      <div class="bs foe gone" id="s-foe"></div>${arn && ARENA.defs[arn].fig3 ? '<div class="cam f3k"><div class="world" id="f3w"><canvas class="fxc" id="f3c" width="256" height="192"></canvas></div></div>' : ''}${arn && ARENA.defs[arn].mid ? '<canvas class="fxc amd" id="amd" width="512" height="384"></canvas>' : ''}<div class="bs me gone" id="s-me"></div>${arn ? '<canvas class="fxc afc" id="afc" width="512" height="384"></canvas>' : ''}${tr.wild ? '<canvas class="fxc rfx" id="rfx" width="512" height="384"></canvas>' : ''}
      <canvas class="fxc" id="fxc" width="256" height="192"></canvas><canvas class="fxc" id="axc" width="512" height="384"></canvas><div class="fx" id="fx"></div>
      <div class="hpb foe" id="b-foe" hidden></div><div class="hpb me" id="b-me" hidden></div>
    </div><button type="button" class="btext" id="btext" data-a="btap" aria-live="polite"><span id="btx"></span><i></i></button></div>
    <div id="bmenu" class="bmenu"></div>`, 'battle k-' + tier, `var(--t${tr.ty})`);
  FX.attach($('#fxc')); FX.speed = spdF();
  /* Steg 7 (område 7, Jazz 8.12): trenerkampene vises som i Black/White (klassen g5): din Pokémon stor nede til venstre, kameraet under angrepene og en tett
     tekstboks. Raidene har egne arenaer og står som før, og doble (B.dbl) har sitt eget oppsett. */
  $('#arena').classList.toggle('g5', !tr.wild && !B.dbl); $('#arena').classList.toggle('px', !tr.wild && !B.dbl);
  EBXP.attach($('#arena'));
  BT.sh = null; BT.atk = null;
  FX.hooks.shake = (ms, amp, kind) => shake(ms, amp == null ? 3 : amp, kind);
  /* Bakgrunnsshowet følger klassen og temaet. Rammene som beveger seg (gull og de ondes røde puls) tegnes på nytt mange ganger i sekundet. */
  FX.hooks.glitch = ms => { const a = $('#arena'); if (!a) return; a.classList.add('glitch'); setTimeout(() => a.classList.remove('glitch'), ms); };
  /* Med egen luft dempes det vanlige showet, så det ikke blir for mye. BT.airO.k er styrken: den økes når den legendariske blir rasende. */
  const air = !!airId && !calm() && typeof CINE !== 'undefined' && CINE.has(airId);
  if (BT.air) BT.air(); BT.arena = null; BT.airO = { cc: tr.cc || '#ffffff', k: 1, bg: $('#evc'), mid: $('#amd'), figc: $('#f3c'), figw: $('#f3w') };
  /* Arenaen (arena.js) tegner stedet selv, bak og foran figurene. Med «redusert bevegelse» står den som et stillbilde. */
  /* Den legendariske som 3D-figur (raid3c.js, bare når pakken har modellene og de er klare): bildet i #s-foe skjules (boksen står), og de to står der figurene står i 3D-bildet (.arena.fig3). */
  const f3 = arn && !calm() ? ARENA.defs[arn].fig3 : null; BT.airO.fig3 = !!(f3 && f3.ok()); $('#arena').classList.toggle('fig3', BT.airO.fig3); $('#arena').classList.toggle('fig0', !!(ASJ && f3 && !BT.airO.fig3)); $('#arena').classList.toggle('arn', !!arn);   /* rg2: egen arena (CSS-gløden i fase 2 av) */   /* asj: fig0 = 3D-arenaen med Gen 5-bildet, fordi 3D-figuren ikke var klar (style.css og c3/382.js: Kyogre i havet) */
  if (arn) { if (calm()) { BT.air = null; CINE.arenaStill($('#evc'), arn, 12, { cc: tr.cc, noFig: 1, plain: 1, pose: { cz: 1, k: 1 } }); } else { BT.air = BT.arena = ARENA.run($('#evc'), $('#afc'), arn, BT.airO);
    /* En kamp som hentes fram igjen: arenaen får vite om platen (Arceus) og om fase 2 er i gang. */
    const f0 = B.foe[B.b]; if (f0 && f0.id === 493 && !tr.dk) { if (f0.ty && f0.ty[0] > 0) BT.arena.mark('plate', f0.ty[0]); if (B.rage) { BT.arena.mark('rage'); BT.arena.mark('primal'); } } } }
  else { BT.air = air ? CINE.air($('#amc'), airId, BT.airO) : null; if (own && !air) CINE.bgStill($('#evc'), airId, 12, { cc: tr.cc }); }
  if (arn) Object.values(ARENA.defs[arn].ev || {}).forEach(E => (E.cues || []).forEach(q => { if (q[1] === 'sfx') PACK.warm(q[2]); }));
  /* Lydene til entréen og stedets hendelser hentes nå. */
  if (tr.wild && typeof CINE !== 'undefined' && typeof raidDom === 'function') for (const n of ['in:' + entKind(tr), 'ev:' + domKey(tr), 'ev:rage']) ((CINE.FXS[n] || {}).cues || []).forEach(q => { if (q[1] === 'sfx') PACK.warm(q[2]); });
  FX.show($('#bgc'), calm() ? 0 : air ? (tr.wild ? 0 : 4) : tr.int, tr.ty, tr);
  clearInterval(BT.goldT);
  const rk = hudRing('foe');
  if (rk === 'gold' || rk === 'evil') BT.goldT = setInterval(() => { const el = $('#b-foe'); if (!$('#arena') || BT.B !== B) return clearInterval(BT.goldT); if (el && !el.hidden && PACK.hud) hudDraw('foe'); }, 66);
  fitArena();
}
/* Teksten skrives fram bokstav for bokstav. Trykk på boksen for å hoppe fram. */
function setText(s) { const el = $('#btx'); if (el) el.textContent = s; const b = $('#btext'); if (b) b.classList.remove('wait', 'hid'); }
/* Tekstboksen viker mens et angrep spilles av (som i spillene), og kommer tilbake med neste melding. */
const textAway = () => { const b = $('#btext'); if (b) b.classList.add('hid'); };
async function typeOut(s) {
  const el = $('#btx'), B = BT.B; if (!el) return;
  let i = 0, skip = false; BT.tap = () => { skip = true; };
  $('#btext').classList.remove('wait', 'hid');
  while (i < s.length && !skip) { i = Math.min(s.length, i + (bFast() ? 4 : 1)); el.textContent = s.slice(0, i); await new Promise(r => setTimeout(r, 17)); if (BT.B !== B || !el.isConnected) return; }
  el.textContent = s; BT.tap = null;
}
/* div11b: viktige meldinger står etter lengden, 1,3–2,6 s (0,8 av det i rask kamp); de andre som før. */
const BIGMSG = /is enraged!|fury wiped out|moves again in its fury|is gathering its power|unleashes the power it gathered|restored its strength|primal power|Mega Evolved|reverted to its primal|is starting to stir|finally got its act together|is about to stop|is starting to twist|is starting to distort|is studying your team|sacred flames are still burning|rose from its ashes|true form is stirring|is starting to rise|is starting to burn|is shifting its shape|song is changing|sea is starting to swirl|whirlpool holds your team|chose Doom Desire as its destiny/;   /* sak2: Deoxys, Meloetta, Lugia og Doom Desire */   /* v2-kamp: varslene om raidmekanikkene (RAIDM) */
const bigReadMs = s => Math.min(2600, Math.max(1300, 42 * String(s || '').length)) * (bFast() ? 0.8 : 1);
async function say(s, hold, big) {
  await typeOut(s);
  const b = $('#btext'); if (!b) return;
  if (big) { b.classList.add('big'); await new Promise(r => { const id = setTimeout(r, bigReadMs(s)); BT.tap = () => { clearTimeout(id); r(); }; }); BT.tap = null; b.classList.remove('big'); return; }
  if (hold) { await new Promise(r => { const id = setTimeout(r, hold / spdF()); BT.tap = () => { clearTimeout(id); r(); }; }); BT.tap = null; return; }
  b.classList.add('wait');
  await new Promise(r => { const id = setTimeout(r, (bFast() ? 320 : 760)); BT.tap = () => { clearTimeout(id); r(); }; });
  BT.tap = null; b.classList.remove('wait');
}
/* TRYKK FORBI TEKST (tskip1, Jazz 30.11: «som A på DS»). Mens kampen venter på tekst (BT.tap: teksten skrives fram eller står og venter), gjør et trykk
   hvor som helst på kampskjermen (banen, tekstboksen, den nederste skjermen), Enter eller mellomrom meldingen ferdig, og neste kommer med en gang.
   Bare ventingen på tekst hoppes over: angrepene, HP-baren og filmene går i vanlig fart, så låsen fra rf1 står for resten.
   ET TRYKK TAR ALDRI EN KNAPP VED ET UHELL (tskip2, kontrollen 1.12: hoppetrykket tok knappen på resultatskjermen, og hamring valgte angrep):
   - Klikket fra et trykk som hopper over tekst eller holdes tilbake, spises uansett hvor det lander, også når resultatskjermen har kommet fram under fingeren.
     Det gjelder bare det samme trykket (BT.eat): neste pointerdown eller en pointercancel nullstiller det, så det aldri blir hengende (iPhone gir ikke
     alltid et klikk for et trykk på banen).
   - Mens kampen spilles av, holdes trykk på kampskjermen tilbake (de gjør ingenting der uansett), og de teller som hopp.
   - Hamring: et trykk under TAPGAP ms etter forrige hopp eller holdte trykk holdes tilbake i kampen og i det som kommer etter den (#ov), høyst TAPMAX ms
     etter det siste hoppet.
   - Det som kommer fram rett etter et hopp (tapLock), tar ikke trykk på en liten stund: menyen TAPLOCK ms (drawMenu), resultatskjermen TAPRES ms (overview).
   - Angrepslista som åpner av seg selv etter et angrep (ff1), tar ikke trykk de første TAPMV ms, heller ikke etter en pause: et trykk som var ment for den
     siste teksten og lander i det lista kommer fram, skal aldri velge et angrep. Ingen rekker å se lista og sikte på et angrep så fort.
     Rett etter et hopp tar den ikke trykk på TAPRES ms, som resultatskjermen (ff4, kontrollen 1.12): med TAPLOCK fikk den som trykker seg gjennom teksten
     i rolig takt (0,4–0,8 s), angrepet under fingeren, der det samme trykket før ff1 bare åpnet FIGHT. Et bevisst trykk så tidlig spises (et nytt virker).
   Første trykk etter en pause virker, og Exit, «Auto · take over» og «Skip to Dark Mewtwo» virker alltid. Uten hopp er alt som før (BT.lastTap er 0). */
const TAPLOCK = 450, TAPRES = 700, TAPGAP = 350, TAPMAX = 2000, TAPMV = 250;
const skipText = () => { if (!BT.tap || !BT.busy || !BT.B) return false; BT.lastTap = BT.skipAt = performance.now(); BT.tap(); return true; };
const tapNo = el => !!el.closest('#exx, #exb, #dkskip');
const tapZone = el => !!(el && el.closest && el.closest('.bscreen, #bmenu') && !tapNo(el));
const tapHeld = (el, now) => !!(el && el.closest && el.closest('#ov') && !tapNo(el))
  && ((BT.lastTap > 0 && now - BT.lastTap < TAPGAP && now - BT.skipAt < TAPMAX) || (BT.lockAt > 0 && now - BT.lockAt < BT.lockMs));
const tapLock = (ms, min) => { const now = performance.now(), hot = BT.lastTap > 0 && now - BT.lastTap < 1500; BT.lockAt = hot || min ? now : 0; BT.lockMs = hot ? Math.max(ms, min || 0) : min || 0; };
document.addEventListener('pointerdown', ev => {
  const now = performance.now(), el = ev.target; BT.eat = 0;
  if (ev.button > 0) return;
  if (tapZone(el) && (skipText() || (BT.busy && BT.B))) { BT.eat = 1; BT.lastTap = BT.skipAt = now; return; }
  if (tapHeld(el, now)) { BT.eat = 1; BT.lastTap = now; return; }
  BT.lastTap = 0; BT.lockAt = 0;
}, true);
document.addEventListener('pointercancel', () => { BT.eat = 0; }, true);
document.addEventListener('click', ev => { if (!BT.eat) return; BT.eat = 0; ev.stopPropagation(); ev.preventDefault(); }, true);
document.addEventListener('keydown', ev => {
  if ((ev.key !== 'Enter' && ev.key !== ' ') || !$('#arena') || (ev.target && /^(BUTTON|INPUT|TEXTAREA|SELECT)$/.test(ev.target.tagName))) return;   /* en knapp med fokus: dens eget klikk (btap) */
  const sh = $('#sheet'); if (sh && !sh.hidden) return;
  if (skipText()) ev.preventDefault();
});
/* Menyen under banen er bygd som den nederste skjermen i Black og White: den store ballen med FIGHT, og BAG, RUN og POKÉMON under.
   Angrepene ligger i fire felt i typens farge, og laget i paneler i to kolonner (blå, rød for besvimt, turkis for den som står inne).
   Bildene kommer fra ressurspakken. Uten den tegnes det samme med farger. Mens noe spilles av, hviler skjermen med ballen alene. */
const mim = k => PACK.menu && PACK.menu[k] ? `background-image:url(${PACK.menu[k]})` : '';
/* Menyene med valg er tegnet som i Black 2 og White 2. MFR = rammen rundt ett valg: mørkt felt med nett og skrå ender i valgets farge (--c),
   og røde hjørnemerker mens det trykkes. MVBG = flaten bak: røde felt øverst og den lyse V-en nederst. */
const MFR = '<svg class="mfr" viewBox="0 0 124 44" preserveAspectRatio="none" aria-hidden="true"><polygon class="a" points="1,22 13,1 111,1 123,22 111,43 13,43"/><polygon class="b" points="1,22 13,1 20,1 8,22 20,43 13,43"/><polygon class="h" points="6.4,22 18.4,1 20,1 8,22 20,43 18.4,43"/><polygon class="b" points="123,22 111,1 104,1 116,22 104,43 111,43"/><polygon class="h" points="117.6,22 105.6,1 104,1 116,22 104,43 105.6,43"/><path class="l" d="M20,1.4H104M20,42.6H104"/><polygon class="o" points="1,22 13,1 111,1 123,22 111,43 13,43"/><path class="k" d="M-2,9V-3H12M112,-3H126V9M126,35V47H112M12,47H-2V35"/></svg>';
const MVDEF = '<defs><pattern id="mvmesh" width="2" height="2" patternUnits="userSpaceOnUse"><rect width="2" height="2" fill="#1a1b1f"/><rect width="1" height="1" fill="#2a2b30"/></pattern><pattern id="mvdot" width="4" height="4" patternUnits="userSpaceOnUse"><rect width="1" height="1" fill="#2c2d32"/></pattern></defs><rect width="256" height="192" fill="#37383d"/><rect width="256" height="192" fill="url(#mvdot)"/>';
const MVRED = '<polygon points="0,3 91,3 83,19 0,13" fill="#b93226"/><polygon points="0,3 91,3 90,5.5 0,5.5" fill="#d9594a"/><path d="M0,14.2L84,20.2L92,3.6" fill="none" stroke="#e8e8ec" stroke-width="1.2"/><polygon points="256,3 165,3 173,19 256,13" fill="#b93226"/><polygon points="256,3 165,3 166,5.5 256,5.5" fill="#d9594a"/><path d="M256,14.2L172,20.2L164,3.6" fill="none" stroke="#e8e8ec" stroke-width="1.2"/>';
const MVSVG = x => `<svg class="mvbg" viewBox="0 0 256 192" preserveAspectRatio="none" aria-hidden="true">${MVDEF}${x}</svg>`;
/* Angrepsmenyen har den lyse V-en nederst. Listene (veska og RUN) har en rett fot i stedet, så feltene får plass. */
const MVBG = MVSVG(MVRED + '<polygon points="0,126 82,133 97,157 128,166 159,157 174,133 256,126 256,192 0,192" fill="#4a4c52"/><path d="M0,126L82,133L97,157L128,166L159,157L174,133L256,126" fill="none" stroke="#e8e8ec" stroke-width="1.4"/><path d="M0,128.4L80.6,135.2L95.4,159L128,168.6L160.6,159L175.4,135.2L256,128.4" fill="none" stroke="#1d1e22" stroke-width="1"/>');
/* Når forklaringen til angrepene vises: de røde feltene øverst som i angrepsmenyen, og en rett fot med plass til teksten. */
const MVBG3 = MVSVG(MVRED + '<polygon points="0,117 256,117 256,192 0,192" fill="#4a4c52"/><path d="M0,117H256" stroke="#e8e8ec" stroke-width="1.4"/><path d="M0,119.2H256" stroke="#1d1e22" stroke-width="1"/>');
const MVBG2 = MVSVG('<polygon points="0,0 256,0 256,6 0,6" fill="#b93226"/><path d="M0,6.6H256" stroke="#e8e8ec" stroke-width="1.2"/><polygon points="0,148 256,148 256,192 0,192" fill="#4a4c52"/><path d="M0,148H256" stroke="#e8e8ec" stroke-width="1.4"/><path d="M0,150.2H256" stroke="#1d1e22" stroke-width="1"/>');
const RET = '<span class="ret"><svg viewBox="0 0 18 12" aria-hidden="true"><path d="M6,0V3H12A4.5,4.5 0 0 1 12,12H3V9H12A1.5,1.5 0 0 0 12,6H6V9L0,4.5Z"/></svg></span>';
/* Ett panel på lagskjermen. act = handlingen når det trykkes, ok = kan velges, cur = står inne i kampen nå. */
function partyPanel(b, i, act, ok, cur) {
  const row = b.hp <= 0 ? 1 : cur ? 2 : 0, col = i ? 2 : 0, f = Math.max(0, b.hp / b.max);
  return `<button type="button" class="bw-p ${i % 2 ? 'r' : 'l'} s${row}${PACK.menu ? '' : ' np'}" data-a="${act}" data-k="${i}" style="--row:${Math.floor(i / 2)};${PACK.menu ? `--bg:url(${PACK.menu['p' + row + col]});--bgs:url(${PACK.menu['p' + row + (col + 1)]})` : ''}"${ok ? '' : ' disabled'}>
    <span class="ic">${spr(b.id, { sh: b.sh, mega: b.mega })}</span><b class="nm">${esc(b.short || b.name)}${gs(b)}${isMega(b) ? ' <u>M</u>' : ''}</b><span class="plv tn">Lv${b.lv}</span>${b.status ? `<i class="st st-${b.status}">${STAG[b.status]}</i>` : ''}
    <span class="hpl"><em>HP</em><span><i style="width:${(f * 100).toFixed(1)}%;background:${hpCol(f)}"></i></span></span><span class="hpn tn">${b.hp <= 0 ? 'FNT' : b.hp + '/' + b.max}</span></button>`;
}
/* «?» ved typemerkene: boksen kan trykkes. Borte når Type tags er slått av. */
const tyQ = () => S.hty === 0 ? '' : '<i class="tyq">?</i>';
/* Hintet om at motstanderens HP-boks kan trykkes (v81, Jazz: «gjør det tydelig i starten at man skal trykke på der»). De første kampene,
   hver gang du skal velge: en gul «TAP»-pil står ved boksen og peker på den, boksen lyser, «?» pulserer, og i tekstboksen står det hva
   trykket gir. Det gir seg når panelet er åpnet to ganger (S.tip.bty), eller etter åtte kamper (S.tip.btyn). */
const tyHintOn = () => { const t = S.tip || {}; return S.hty !== 0 && (t.bty || 0) < 2 && ((t.btyn || 0) < 8 || BT.hintB === BT.B); };
function tyHint() {
  const bx = $('#btext'), B = BT.B, h = $('#bhint'), root = $('#ov'), box = $('#b-foe'), tp = $('#btap'); if (!bx) return;
  const on = !!(B && !B.over && !BT.busy && !B.need && box && !box.hidden && (!BT.menu || BT.menu === 'main' || BT.menu === 'moves') && tyHintOn());
  if (on && !h) { bx.insertAdjacentHTML('beforeend', `<small id="bhint"><em class="tyq">?</em>${tl('Tap the foe\'s HP box to see its weaknesses')}</small>`); if (BT.hintB !== B) { BT.hintB = B; const t = S.tip || (S.tip = {}); t.btyn = (t.btyn || 0) + 1; } }
  else if (!on && h) h.remove();
  /* Pila står rett til høyre for boksen, midt på høyden, og peker på den. Et trykk på pila er et trykk på boksen. */
  if (on) { const par = box.parentElement, r = box.getBoundingClientRect(), p = par.getBoundingClientRect(), t = tp || par.appendChild(Object.assign(document.createElement('button'), { type: 'button', id: 'btap', className: 'btap', innerHTML: '<i></i>TAP' }));
    if (!tp) { t.dataset.a = 'btypes'; t.dataset.s = 'foe'; t.setAttribute('aria-label', 'What hits the foe hard'); }
    t.style.left = Math.round(r.right - p.left) + 'px'; t.style.top = Math.round(r.top - p.top + r.height / 2) + 'px'; }
  else if (tp) tp.remove();
  if (root) root.classList.toggle('tyhint', on);
}
function drawMenu() {
  const el = $('#bmenu'); if (!el) return;
  tyHint();
  /* Demoen «Mewtwo → Dark» i Sandbox: mens du står mot den vanlige Mewtwo, kan du hoppe rett til forvandlingen. */
  { const B0 = BT.B, ar = $('#arena'), on = !!(B0 && !B0.over && !BT.busy && B0.mode === 'lab' && B0.raid && B0.tr && B0.tr.leg === 150 && !B0.tr.dk), b = $('#dkskip');
    if (on && ar && !b) ar.insertAdjacentHTML('beforeend', '<button type="button" id="dkskip" class="dkskip" data-a="dkskip">Skip to Shadow Mewtwo ›</button>'); else if (!on && b) b.remove(); }
  const B = BT.B, pk = PACK.menu ? ' pk' : '', bg = mim('pbg'), cancel = (a, t) => `<button type="button" class="bw-cancel bback" data-a="${a || 'bback'}" aria-label="${t || 'Back'}" style="--c:#2f84e6">${MFR}${RET}</button>`;
  const myTy = `<button type="button" class="tyb bw-ty" id="bty-me" data-a="btypes" data-s="me" data-h="" aria-label="What hits your Pokémon hard">${BT.tyme || ''}</button>`;
  if (!B || BT.busy || B.over) { BT.mIdle = 1; el.innerHTML = `<div class="bw bw-main bw-idle${pk}" style="${mim('ball')}">${B && !B.over ? myTy : ''}</div>`; return; }
  /* Menyen kommer fram: rett etter et hopp forbi tekst tar den ikke trykk på en liten stund (tskip1, tskip2). Angrepslista som åpner av seg selv (ff1):
     TAPMV ms alltid, og TAPRES ms rett etter et hopp (ff4). */
  if (BT.mIdle) { BT.mIdle = 0; const auto = BT.menu === 'moves' && !B.need; tapLock(auto ? TAPRES : TAPLOCK, auto ? TAPMV : 0); }
  const me = B.me[B.a];
  if (BT.menu === 'types') { el.innerHTML = typesPanel(B, cancel); return; }
  if (BT.menu !== 'moves') BT.info = 0;
  if (B.need || BT.menu === 'team') {
    el.innerHTML = `<div class="bw bw-party bsw${pk}" style="${bg}">${B.me.map((b, i) => partyPanel(b, i, 'bsw', b.hp > 0 && !(i === B.a && B.need !== 1), i === B.a && B.need !== 1)).join('')}<p class="bw-tip">${B.need === 1 ? 'Choose a Pokémon.' : 'Switch to which Pokémon?'}</p>${B.need ? '' : cancel()}</div>`;
    return;
  }
  if (BT.menu !== 'moves') BT.mega = 0;
  if (BT.menu === 'moves') {
    const any = me.mv.some((x, k) => moveOk(B, k)), fv = BT.v.foe, mg = canMega(B, 'me'); if (!mg) BT.mega = 0;
    const inf = any && BT.info ? 1 : 0; if (!inf) BT.info = 0; else if (!(BT.ik >= 0 && BT.ik < me.mv.length)) BT.ik = Math.max(0, me.mv.findIndex((x, k) => moveOk(B, k)));
    const mvb = (k, m, pp, ok) => `<button type="button" class="bw-m${TYN[m[1]].length > 6 ? ' lg' : ''}${inf && k === BT.ik ? ' sel' : ''}${inf && !ok ? ' nopp' : ''}" data-a="bmove" data-k="${k}" style="--c:var(--b${uxHid(B, k) ? 0 : m[1]})"${ok || inf ? '' : ' disabled'}${inf ? ` aria-pressed="${k === BT.ik}"` : ''}>${MFR}<b>${uxHid(B, k) ? '???' : esc(m[0])}</b><span class="mty">${uxHid(B, k) ? '???' : TYN[m[1]]}</span><span class="pp tn">${pp}</span>${k >= 0 && !uxHid(B, k) ? fxTag(B, m) : ''}</button>`;
    el.innerHTML = `<div class="bw bw-moves bmv${S.hfx === 0 ? '' : ' hfx'}${inf ? ' inf' : ''}">${inf ? MVBG3 : MVBG}<span class="mv-foe">${B.foe.map((b, i) => `<i class="${b.hp <= 0 ? 'out' : i === fv.i ? 'on' : ''}"></i>`).join('')}</span>
      ${any ? me.mv.map((x, k) => mvb(k, mvEff(B, me, MOVES[x.i]), `<em>PP</em>${x.pp}/${x.max}`, moveOk(B, k))).join('') : mvb(-1, ['Struggle', 0], '<em>No PP left</em>', true)}
      <span class="mv-balls">${Array.from({ length: 6 }, (_, i) => { const b = B.me[i]; return `<i class="${!b ? 'no' : b.hp <= 0 ? 'out' : b.status ? 'st' : ''}${i === B.a ? ' cur' : ''}"></i>`; }).join('')}</span>${myTy}${mg ? `<button type="button" class="bw-mega${BT.mega ? ' on' : ''}" data-a="bmega" aria-pressed="${!!BT.mega}" aria-label="${MEGA[me.mg - 1][1] === 'Primal' ? 'Primal Reversion' : 'Mega Evolve'} with the next move"><span>${MEGA[me.mg - 1][1] === 'Primal' ? 'PRIMAL' : 'MEGA'}</span></button>` : ''}${any && !inf ? '<button type="button" class="bw-info" data-a="binfo" aria-label="What the moves do">i</button>' : ''}${inf ? moveFoot(B, me, BT.ik) : ''}${cancel(inf ? 'binfo' : 'bback')}</div>`;
    return;
  }
  if (BT.menu === 'pause') {
    const tt = PACK.title(), row = (a, l, v, x) => `<button type="button" class="bw-row${x || ''}" data-a="${a}"${a === 'bmusic' && !S.sound ? ' disabled' : ''}>${MFR}<span>${l}</span><b>${v}</b></button>`;
    el.innerHTML = `<div class="bw bw-list bsw${PACK.ebx ? ' r4' : ''}">${MVBG2}${row('bfast', 'SPEED', S.bfast && !raidPace() ? 'FAST' : 'NORMAL')}${row('bmusic', 'MUSIC', S.music === 0 ? 'OFF' : 'ON')}${PACK.ebx ? row('bdx', 'MOVES', S.dx === 0 ? 'CLASSIC' : 'DX') : ''}${row('bforfeit', 'FORFEIT', 'give up', ' red')}${tt ? `<p class="bw-tip">♪ ${esc(tt)}</p>` : ''}${cancel('bback', 'Back')}</div>`;
    return;
  }
  /* Veska: velg gjenstand, og så hvem den brukes på. Den koster turen din. I demoen er alt gratis, så det kan prøves. */
  const free = B.mode === 'lab', own = k => free ? 1 : S.items[k] || 0;
  if (BT.menu === 'bag') {
    const have = Object.keys(BAG).filter(k => own(k) > 0);
    el.innerHTML = `<div class="bw bw-bag">${MVBG2}<p class="bw-tip">Bag · ${B.bag} use${B.bag === 1 ? '' : 's'} left${free ? ' · free here' : ''}</p><div class="bw-items">${have.length ? have.map(k => `<button type="button" class="bw-m it" data-a="bitem" data-k="${k}" style="--c:var(--b${BAG[k].rev || BAG[k].all ? 12 : BAG[k].cure ? 11 : 13})"${B.me.some((_, i) => itemOk(B, k, i)) ? '' : ' disabled'}>${MFR}<b>${esc(SHOP[k].n)}</b><span class="mty">${k === 'maxrev' && B.raid ? tl('1 per raid') : BAG[k].all ? 'Revive all' : BAG[k].rev ? 'Revive' : BAG[k].cure ? 'Status' : 'Heal'}</span><span class="pp tn">${free ? '∞' : '× ' + own(k)}</span></button>`).join('') : '<p class="bw-tip">Your Bag is empty. Potions and Revives are sold in the Shop.</p>'}</div>${cancel()}</div>`;
    return;
  }
  if (BT.menu === 'bagt') {
    const k = BT.item;
    el.innerHTML = `<div class="bw bw-party bsw${pk}" style="${bg}">${B.me.map((b, i) => partyPanel(b, i, 'btarget', itemOk(B, k, i), i === B.a)).join('')}<p class="bw-tip">${esc(SHOP[k].n)} · on who?</p>${cancel('bbag')}</div>`;
    return;
  }
  const bag = B.bag != null && B.mode !== 'fac' && !(B.mode === 'lab' && B.rent);
  el.innerHTML = `<div class="bw bw-main${pk}" style="${mim('ball')}"><button type="button" class="bw-fight bm-fight" data-a="bfightm" aria-label="Fight"><i style="${mim('fight')}"></i><span>FIGHT</span></button>
    <button type="button" class="bw-b bw-bag bm-bag" data-a="bbag" style="${mim('bag')}"${bag && B.bag > 0 ? '' : ' disabled'}><span>BAG</span></button><button type="button" class="bw-b bw-run bm-pa" data-a="bpause" style="${mim('run')}"><span>RUN</span></button><button type="button" class="bw-b bw-pk bm-pk" data-a="bswitch" style="${mim('pkmn')}"${B.me.filter(b => b.hp > 0).length > 1 && canSwitch(B) ? '' : ' disabled'}><span>POKÉMON</span></button>
    <span class="bw-balls">${B.me.map(b => `<i class="${b.hp <= 0 ? 'out' : b.status ? 'st' : ''}"></i>`).join('')}</span>${myTy}</div>`;
}
/* Ballen kastes inn mot plattformen. Bosser bruker finere baller. */
function tossBall(side) {
  const fx = $('#fx'); if (!fx) return Promise.resolve();
  const tier = TIER(BT.B.tr.kind), ms = 520 / spdF(), el = document.createElement('i'), kind = side === 'me' || tier === 'reg' ? 'poke' : tier === 'boss' ? 'great' : 'ultra', pk = PACK.now(`ui/ball_${kind}ball.png`);
  el.className = 'pball ' + side; el.style.setProperty('--d', ms + 'ms'); el.innerHTML = pk ? `<b class="ball pk" style="background-image:url(${pk})"></b>` : ballEl(kind);
  fx.append(el); sfx.thr();
  return new Promise(r => setTimeout(() => { el.remove(); r(); }, ms));
}
/* Krokene ark-animasjonene bruker for å flytte Pokémonene, blinke skjermen og skjule målet. */
function animHooks(side, self) {
  const ar = $('#arena'), k = ar ? ar.clientWidth / 512 : 1, el = { u: $('#s-' + side), t: $('#s-' + (self ? side : opp(side))) };
  const tmp = (e, prop, val, ms) => { if (!e) return; e.style[prop] = val; setTimeout(() => { e.style[prop] = ''; }, ms); };
  return {
    sprite: (who, dx, dy, vis) => { const e = el[who]; if (!e || (self && who === 't')) return; e.style.translate = dx || dy ? `${(dx * k).toFixed(1)}px ${(dy * k).toFixed(1)}px` : ''; e.style.visibility = vis ? '' : 'hidden'; },
    flash: (css, ms) => { const fx = $('#fx'); if (!fx) return; const d = document.createElement('i'); d.className = 'flashov'; d.style.background = css; d.style.animationDuration = Math.max(120, ms) + 'ms'; fx.append(d); setTimeout(() => d.remove(), Math.max(120, ms) + 40); },
    tflash: (css, ms) => tmp(el.t, 'filter', 'brightness(2.4)', Math.max(100, ms)),
    thide: ms => tmp(el.t, 'visibility', 'hidden', Math.max(100, ms))
  };
}
/* Felles animasjoner (status, stat opp/ned, helbredelse) fra pakken. Gir false hvis pakken ikke har den. */
async function common(k, side) {
  if (k && await ebxPlay(PACK.ebxCommon(k), side, { self: true }, 'main')) return true;
  const n = k && PACK.common(k), cv = $('#axc'); if (!n || !cv) return false;
  const p = fxPos(side), q = { x: p.x * 2, y: p.y * 2 };
  return PACK.play(n, cv, q, q, false, spdF(), null);
}
const wob = (side, ms) => { const sp = $('#s-' + side); if (sp) { sp.classList.add('wob'); setTimeout(() => sp.classList.remove('wob'), ms / spdF()); } };

/* ---------- Angrepslaget ----------
   Hvert angrep spilles som en liten scene, enten animasjonen kommer fra pakken eller er tegnet med kode:
   1. banen dempes i typens farge, så angrepet lyser, og angriperen lader opp
   2. angriperen kaster seg mot målet (eller rykker bakover når den skyter, eller hopper og slår i bakken)
   3. i det angrepet treffer står alt stille et øyeblikk, målet lyser hvitt, og så rister skjermen og målet slås bakover
   Sterkere angrep får mer av alt: lengre oppladning, lengre stopp, kraftigere risting. */
const sleep = ms => new Promise(r => setTimeout(r, ms));
/* Hvor voldsomt et angrep er, 0–3, etter styrken. Rulling vokser for hvert treff. */
function mvTier(m, e) {
  if (m[4] === 0) return 0;
  const n = m[0], p = (m[2] || (VPOW[n] ? 80 : 60)) * (e && e.roll ? Math.pow(2, Math.min(4, e.roll)) : 1);
  return m[6] === 9 || BOOM.has(n) || p >= 120 ? 3 : p >= 90 ? 2 : p >= 60 ? 1 : 0;
}
/* Hvordan angriperen beveger seg: 'dash' kaster seg mot målet, 'cast' lader og skyter, 'stomp' hopper og slår i bakken, 'swell' eser ut (eksplosjon),
   'pulse' samler kraft (statusangrep på seg selv) og 'nod' vender seg mot motstanderen (statusangrep mot den). */
function styleOf(m, kind, self) {
  if (m[4] === 0) return self ? 'pulse' : 'nod';
  if (kind === 'boom') return 'swell';
  if (kind === 'quake' || kind === 'fall') return 'stomp';
  return m[4] === 1 && FX.contact(m) ? 'dash' : 'cast';
}
/* Små bevegelser på en sprite (Web Animations). Den siste stillingen holdes til clearMot, så neste bevegelse kan ta over der den forrige slapp. */
function mot(el, kf, ms, ease) {
  if (!el || !el.animate || calm()) return sleep(ms / spdF());
  try { const a = el.animate(kf, { duration: Math.max(30, ms / spdF()), easing: ease || 'ease-out', fill: 'both', id: 'atk' }); return a.finished.then(() => {}, () => {}); } catch (_) { return sleep(ms / spdF()); }
}
function clearMot(el) { try { if (el && el.getAnimations) for (const a of el.getAnimations()) if (a.id === 'atk') a.cancel(); } catch (_) {} }
/* Vektoren fra a til b i skjermpiksler (a og b er i spillpiksler), og hvor stor en spillpiksel er på skjermen (u). */
const vec = (a, b) => { const ar = $('#arena'), u = ar ? ar.clientWidth / 256 : 1.5; return { x: (b.x - a.x) * u, y: (b.y - a.y) * u, u }; };
const T2 = (x, y, sx, sy, r) => `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) scale(${sx},${sy == null ? sx : sy})${r ? ` rotate(${r}deg)` : ''}`;
function stageOn(K, a, b) {
  const ar = $('#arena'); if (!ar) return;
  const m = K.m, f = K.self ? a : b;
  ar.style.setProperty('--tc', `var(--t${m[1]})`);
  ar.style.setProperty('--dim', (m[4] === 0 ? 0.4 : 0.5 + K.tier * 0.09).toFixed(2));
  ar.style.setProperty('--fx', (f.x / 2.56).toFixed(1) + '%'); ar.style.setProperty('--fy', (f.y / 1.92).toFixed(1) + '%');
  ar.classList.add('atk');
}
/* Scenen er over: angriperen går tilbake på plass, resten av effekten får spille ferdig, og banen lysner igjen. */
async function stageOff() {
  const K = BT.atk; if (!K) return; BT.atk = null;
  if (K.back) K.back();
  if (K.done) await Promise.race([K.done, sleep((K.ebx ? 4000 : 900) / spdF())]);
  const ar = $('#arena'); if (ar) ar.classList.remove('atk');
  for (const s of ['me', 'foe']) { const el = $('#s-' + s); if (el) el.classList.remove('cast'); }
}
/* Oppladningen: angriperen trekker seg sammen, lener seg bakover eller hopper, etter hva slags angrep det er. d = vektoren mot målet. */
function windUp(K, sp, d, ms) {
  const Z = T2(0, 0, 1);
  switch (K.style) {
    case 'dash': return mot(sp, [{ transform: Z }, { transform: T2(-d.x * 0.1, -d.y * 0.1, 1.06, 0.92) }], ms, 'cubic-bezier(.3,0,.3,1)');
    case 'cast': return mot(sp, [{ transform: Z }, { transform: T2(-d.x * 0.05, -d.y * 0.05, 1.07), offset: 0.7 }, { transform: T2(-d.x * 0.06, -d.y * 0.06, 1.04, 1.08) }], ms);
    case 'stomp': return mot(sp, [{ transform: Z }, { transform: T2(0, 3 * d.u, 1.08, 0.88), offset: 0.45 }, { transform: T2(0, -16 * d.u, 0.96, 1.08) }], ms + 60, 'cubic-bezier(.3,0,.2,1)');
    case 'swell': return mot(sp, [{ transform: Z }, { transform: T2(0, 0, 1.12), offset: 0.5 }, { transform: T2(0, 0, 1.03), offset: 0.7 }, { transform: T2(0, 0, 1.25) }], ms + 200, 'ease-in');
    case 'pulse': return mot(sp, [{ transform: Z }, { transform: T2(0, -3 * d.u, 1.08), offset: 0.5 }, { transform: Z }], ms, 'ease-in-out');
    default: return mot(sp, [{ transform: Z }, { transform: T2(d.x * 0.06, d.y * 0.06, 1.04), offset: 0.5 }, { transform: Z }], ms, 'ease-in-out');
  }
}
/* Selve angrepet. hit = millisekunder til det treffer. Den som kaster seg fram, blir stående hos målet til treffet er over (K.back henter den hjem). */
function launch(K, sp, d, hit) {
  const far = K.side === 'me' ? 0.84 : 1.22, Z = T2(0, 0, 1);
  switch (K.style) {
    case 'dash':
      mot(sp, [{ transform: T2(-d.x * 0.1, -d.y * 0.1, 1.06, 0.92) }, { transform: T2(d.x * 0.62, d.y * 0.62, far) }], Math.max(70, Math.min(140, hit - 10)), 'cubic-bezier(.5,0,.9,.5)');
      K.back = () => { K.back = null; mot(sp, [{ transform: T2(d.x * 0.62, d.y * 0.62, far) }, { transform: T2(d.x * 0.3, d.y * 0.3 - 6 * d.u, (1 + far) / 2), offset: 0.5 }, { transform: Z }], 300, 'cubic-bezier(.2,.6,.3,1)').then(() => clearMot(sp)); };
      break;
    case 'cast': mot(sp, [{ transform: T2(-d.x * 0.06, -d.y * 0.06, 1.04, 1.08) }, { transform: T2(d.x * 0.07, d.y * 0.07, 1.03), offset: 0.18 }, { transform: T2(-d.x * 0.05, -d.y * 0.05, 1), offset: 0.5 }, { transform: Z }], Math.max(320, hit + 120)).then(() => clearMot(sp)); break;
    case 'stomp': mot(sp, [{ transform: T2(0, -16 * d.u, 0.96, 1.08) }, { transform: T2(0, 2 * d.u, 1.14, 0.82), offset: 0.35 }, { transform: Z }], 300, 'cubic-bezier(.6,0,.4,1)').then(() => clearMot(sp)); break;
    case 'swell': mot(sp, [{ transform: T2(0, 0, 1.25) }, { transform: Z }], 260).then(() => clearMot(sp)); break;
    default: clearMot(sp);
  }
}
/* Første runde av et to-runders angrep: opp i lufta, ned i bakken eller en puls av kraft. Spriten skjules av motoren rett etterpå. */
function gatherMot(sp, name, d) {
  const Z = T2(0, 0, 1);
  if (/Fly|Bounce/.test(name)) return mot(sp, [{ transform: Z }, { transform: T2(0, 4 * d.u, 1.1, 0.86), offset: 0.4 }, { transform: T2(0, -130 * d.u, 0.9, 1.2) }], 460, 'cubic-bezier(.5,0,.8,.4)');
  if (/Dig|Dive/.test(name)) return mot(sp, [{ transform: Z }, { transform: T2(0, -6 * d.u, 1), offset: 0.3 }, { transform: T2(0, 14 * d.u, 1, 0.1) }], 480, 'ease-in');
  if (/Shadow/.test(name)) return mot(sp, [{ opacity: 1 }, { opacity: 0 }], 380);
  return mot(sp, [{ transform: Z }, { transform: T2(0, 0, 1.06), offset: 0.3 }, { transform: Z, offset: 0.6 }, { transform: T2(0, 0, 1.08), offset: 0.85 }, { transform: Z }], 800, 'ease-in-out').then(() => clearMot(sp));
}
/* Målet slås bakover fra angriperen og fjærer tilbake. sev = 0–1: hvor mye treffet tok. */
function knock(sp, side, sev, eff) {
  const ar = $('#arena'), u = ar ? ar.clientWidth / 256 : 1.5, s = side === 'foe' ? 1 : -1, k = (eff < 1 ? 1.5 : 3 + sev * 8 + (eff > 1 ? 3 : 0)) * u, Z = T2(0, 0, 1);
  mot(sp, [{ transform: Z }, { transform: T2(s * k, -s * k * 0.45, 1, 1, s * (eff > 1 ? 5 : 2)), offset: 0.2 }, { transform: T2(-s * k * 0.2, s * k * 0.1, 1), offset: 0.65 }, { transform: Z }], 300 + sev * 160, 'cubic-bezier(.1,.7,.3,1)').then(() => clearMot(sp));
}
/* Skjermen rister. amp = styrke i spillpiksler. kind: 0 = et rykk som dør ut, 1 = rumling (jordskjelv, stråler), 2 = svaier sidelengs (vind).
   zoom = et lite kamerarykk inn mot punktet at. De sterkeste ristene tar med hele kampskjermen, ikke bare banen. Flere rist legges oppå hverandre. */
function shake(ms, amp, kind, zoom, at) {
  const ar = $('#arena'); if (!ar || calm() || !(amp > 0)) return;
  const Q = BT.sh || (BT.sh = { id: 0, list: [] });
  Q.list.push({ t0: performance.now(), ms, amp, kind: kind || 0, zoom: zoom || 0 });
  const k2 = KAMV.kam >= 2 && kamOk(BT.B);
  if (at) { if (k2) { Q.at = at; ar.style.transformOrigin = '0 0'; } else ar.style.transformOrigin = `${(at.x / 2.56).toFixed(1)}% ${(at.y / 1.92).toFixed(1)}%`; }
  if (Q.id) return;
  const scr = ar.closest('.bscreen');
  Q.id = requestAnimationFrame(function f(t) {
    Q.list = Q.list.filter(q => t - q.t0 < q.ms);
    if (!Q.list.length || !ar.isConnected || BT.sh !== Q) { Q.id = 0; Q.list = []; ar.style.transform = ''; if (scr) scr.style.transform = ''; return; }
    const u = ar.clientWidth / 256; let x = 0, y = 0, z = 0, big = 0;
    for (const q of Q.list) {
      const k = Math.max(0, (t - q.t0) / q.ms), A = q.amp * (q.kind ? Math.min(1, k * 8) * Math.min(1, (1 - k) * 4) : Math.pow(1 - k, 1.5));
      if (q.kind === 2) { x += A * Math.sin((t - q.t0) / 70); y += A * 0.15 * Math.sin((t - q.t0) / 45); }
      else { x += A * (Math.random() * 2 - 1); y += A * 0.7 * (Math.random() * 2 - 1); }
      z = Math.max(z, q.zoom * Math.pow(1 - k, 2)); big = Math.max(big, A);
    }
    const zz = 1 + z + Math.min(0.04, big * 0.004), P = k2 && Q.at ? Q.at : null, cx = P ? P.x * u * (1 - zz) : 0, cy = P ? P.y * u * (1 - zz) : 0;
    ar.style.transform = `translate(${(x * u + cx).toFixed(1)}px,${(y * u + cy).toFixed(1)}px) scale(${zz.toFixed(3)})`;
    if (scr) scr.style.transform = big >= 4 ? `translate(${(x * u * 0.4).toFixed(1)}px,${(y * u * 0.4).toFixed(1)}px)` : '';
    Q.id = requestAnimationFrame(f);
  });
}
/* Spiller en EBDX-animasjon (se ebx.js og ebxp.js) og venter til den treffer ('hit') eller til selve animasjonen er over ('main');
   kameraet glir hjem i bakgrunnen etterpå. Gir null hvis animasjonen ikke finnes eller bildene ikke er klare: da brukes den gamle. */
const EBXR = 1.5;
/* Så lenge (sekunder) klinger lyden til et angrep ut etter at det har truffet. */
const MVTAIL = 0.5;
/* Angrep som låner animasjonen til et annet (pakka har ingen egen), men skal ha en annen farge: lagene med effektene farges om så lenge animasjonen går.
   Pokémonene ligger ikke i de lagene, så de beholder fargene sine. */
const EBXTINT = { 'Blue Flare': 'hue-rotate(195deg) saturate(1.15)', 'Fusion Bolt': 'hue-rotate(150deg) saturate(1.1)' };
/* De samme angrepene i effektene som tegnes med kode (treffet, og hele angrepet uten pakke): fargene til en annen type (10 = blå, 14 = isblå). */
const MVPAL = { 'Blue Flare': 10, 'Fusion Bolt': 14 };
async function ebxPlay(key, side, o, until) {
  const B = BT.B, sp = $('#s-' + side);
  if (!key || !sp) return null;
  /* Var ikke animasjonene lastet da kampskjermen ble tegnet, kobles lerretene inn nå. */
  if (!EBXP.on() && !EBXP.attach($('#arena'))) return null;
  /* v2-kamp: i trenerkampene og doble står EBDX-kameraet alltid i ro (også i statusanimasjonene), så bare kameraet her flytter bildet. */
  const rec = EBXP.record(key, side, KAMV.kam >= 2 && kamOk(B) ? Object.assign({}, o, { still: 1 }) : o);
  /* Noen få animasjoner i EBDX er tomme (de overlater alt til spillmotoren). Da brukes den gamle. */
  if (!rec || rec.main < 3 || !(await EBXP.load(rec, EBXP.warmed(key) ? 1500 : 250))) return null;
  if (BT.B !== B || !sp.isConnected) return null;
  if (o.away) sp.classList.remove('away');
  /* De aller lengste animasjonene spilles litt fortere, så ingen angrep tar mye lengre tid enn de andre. */
  const rate = spdF() * EBXR * Math.min(1.5, Math.max(1, Math.sqrt(rec.busy / 140))), pl = EBXP.play(rec, rate); if (!pl) return null;
  /* sky1: målet Sky Drop slipper, står i opptaket skjult til kula har falt (hide); figuren selv tas fram nå som opptaket styrer bildet inne i den. */
  if (o.awayT) { const tp = $('#s-' + opp(side)); if (tp) { tp.classList.remove('away'); clearMot(tp); } }
  if (KC.on && until === 'hit') kamLead(1000 * rec.hit / (40 * rate));
  if (o.sound) textAway();
  { const tint = o.sound ? EBXTINT[o.sound[0]] : '', cvs = tint ? [...document.querySelectorAll('#arena canvas.ebx')] : [];
    if (cvs.length) { cvs.forEach(c => { c.style.filter = tint; }); const off = () => cvs.forEach(c => { if (c.style.filter === tint) c.style.filter = ''; }); if (pl.done && pl.done.then) pl.done.then(off); else setTimeout(off, 4000); } }
  /* Lyden til angrepet tones ut når animasjonen er over (PACK.mvEnd). */
  const mh = o.sound ? PACK.mvSfx(o.sound[0]) : null;
  if (o.sound && !mh) BSFX.mv(FX.kindOf(o.sound), mvTier(o.sound), o.sound[1]);
  if (mh && pl.done && pl.done.then) pl.done.then(() => PACK.mvEnd(mh));
  await pl.at(until === 'hit' ? rec.hit : rec.busy);
  if (mh && until === 'hit') PACK.mvEnd(mh, MVTAIL);
  return pl;
}
/* Et angrep: oppladning, selve angrepet og fram til det treffer. Treffet (lyd, stopp, risting og HP-linja) hører til hendelsen som kommer etter. */
/* KAMERAET UNDER ANGREPENE (steg 7, område 7, Jazz 8.12: «En forbedring er moveanimation … De fjerner healthbarene»), som i Black/White: inn mot den som
   angriper, glir mot målet mens angrepet går, står på målet i det det treffer, og går tilbake ved neste hendelse mens HP-en tappes. HP-boksene glir ut så lenge.
   Hele banen forstørres med scale og translate (shake bruker transform, så ristingen legges oppå), rundt øvre venstre hjørne og holdt innenfor rammen;
   .bscreen skjærer bort resten. Effektene ligger på lerreter inne i banen og følger med. Bare trenerkampene (g5), og ikke med redusert bevegelse. */
const BC = { on: 0, tm: 0, b: null };
const bcamOk = () => { const a = $('#arena'); return !!a && a.classList.contains('g5') && !calm() && !(BT.B && BT.B.cam); };
function bcamSet(fx, fy, s, ms) {
  const ar = $('#arena'); if (!ar) return;
  const W = ar.clientWidth, H = ar.clientHeight, u = W / 256, px = fx * u, py = fy * u, Tx = px + (W * 0.5 - px) * 0.55, Ty = py + (H * 0.42 - py) * 0.55;
  const tx = Math.min(0, Math.max(W - W * s, Tx - px * s)), ty = Math.min(0, Math.max(H - H * s, Ty - py * s));
  ar.classList.add('camon'); ar.style.transition = `scale ${Math.round(ms)}ms cubic-bezier(.3,.6,.2,1),translate ${Math.round(ms)}ms cubic-bezier(.3,.6,.2,1)`;
  ar.style.scale = s.toFixed(3); ar.style.translate = `${tx.toFixed(1)}px ${ty.toFixed(1)}px`;
}
function bcamStart(B, e) {
  const ar = $('#arena'); if (!ar) return;
  clearTimeout(BC.tm); BC.on = 1; ar.classList.add('camoff');
  const f = spdF(), a = fxPos(e.side), b = e.self ? a : fxPos(opp(e.side));
  BC.b = b; bcamSet(a.x, a.y, 1.32, 360 / f);
  if (!e.self) BC.tm = setTimeout(() => { if (BC.on) bcamSet((a.x + b.x) / 2, (a.y + b.y) / 2, 1.2, 650 / f); }, 520 / f);
}
function bcamHit() { if (!BC.on || !BC.b) return; clearTimeout(BC.tm); bcamSet(BC.b.x, BC.b.y, 1.34, 220 / spdF()); }
function bcamEnd(delay) {
  if (!BC.on) return; BC.on = 0; clearTimeout(BC.tm);
  const f = spdF();
  BC.tm = setTimeout(() => { const ar = $('#arena'); if (!ar) return; bcamSet(128, 96, 1, 420 / f); ar.classList.remove('camoff');
    setTimeout(() => { if (!BC.on && ar.isConnected) { ar.style.scale = ''; ar.style.translate = ''; ar.style.transition = ''; ar.classList.remove('camon'); } }, 450 / f + 40); }, (delay || 0) / f);
}
/* ---------- KAMERAET UNDER ANGREPENE, v2 (v2-kamp, Jazz 14.12: «Rar posisjonering ved attacks når kamera flyttes. Kameraflytting må gjøres bedre ved angrep.») ----------
   Ett kamera: bare banen (#arena) flyttes og forstørres, rundt øvre venstre hjørne, så figurene, effektlerretene og banebildet følger det samme. EBDX-opptakene
   lages med sitt eget kamera i ro (ebxPlay: still). Utsnittet regnes ut fra kassene til figurene det gjelder (kamBox), og kamFit finner den største zoomen
   (høyst KZ) der kassen står helt inne i rammen og banebildet dekker hele rammen. Bevegelsen er en kritisk dempet fjær per tall (zoom og forskyvning),
   så kameraet kan få et nytt mål midt i en bevegelse uten rykk. Rekkefølgen: inn mot den som angriper (kamStart), over til målet i god tid før treffet
   (kamLead, eller etter KAMT.go), står på målet gjennom treffet (KAMT.hold), og glir hjem mens HP-en tappes (kamEnd). Trenerkampene (g5) og doble (B.cam). */
const KZ = { atk: 1.12, tgt: 1.16, self: 1.16, dbl: 1.1 };
const KAMT = { w: 6.5, home: 5.2, go: 700, hold: 480 };
const KC = { on: 0, raf: 0, last: 0, x: [1, 0, 0], v: [0, 0, 0], to: [1, 0, 0], w: KAMT.w, tm: 0, tgt: null, ar: null, cls: '' };
const kamOk = B => { if (KAMV.kam < 2 || calm() || !B) return false; const a = $('#arena'); return !!a && (B.cam ? true : a.classList.contains('g5')); };
/* Kassen rundt figurene (elementene .bs) i spillpiksler (256 × 192), slik de står nå. Borte og besvimte teller ikke. */
function kamBox(els) {
  const ar = $('#arena'); if (!ar) return null;
  const A = ar.getBoundingClientRect(), k = 256 / (A.width || 1); let b = null;
  for (const el of els) {
    const im = el && el.querySelector('img.spr'); if (!im || el.classList.contains('gone') || el.classList.contains('faint')) continue;
    const r = im.getBoundingClientRect(); if (!r.width || !r.height) continue;
    const q = [(r.left - A.left) * k, (r.top - A.top) * k, (r.right - A.left) * k, (r.bottom - A.top) * k];
    b = b ? [Math.min(b[0], q[0]), Math.min(b[1], q[1]), Math.max(b[2], q[2]), Math.max(b[3], q[3])] : q;
  }
  return b;
}
/* Utsnittet for kassen b: [zoom, tx, ty] med skjerm = t + zoom · bane (spillpiksler). Kassen står minst m fra kanten (eller så langt fra den som den gjør
   i ro), og banebildet dekker alltid hele rammen. Den største zoomen opp til sW der begge deler går; kassen så nær midten som mulig innenfor det. */
function kamFit(b, sW) {
  if (!b) return [1, 0, 0];
  const m = 6, x0 = Math.max(0, b[0]), y0 = Math.max(0, b[1]), x1 = Math.min(256, b[2]), y1 = Math.min(192, b[3]);
  if (x1 - x0 < 2 || y1 - y0 < 2) return [1, 0, 0];
  const mL = Math.min(m, x0), mR = Math.min(m, 256 - x1), mT = Math.min(m, y0), mB = Math.min(m, 192 - y1);
  const iv = (s, L, a0, a1, m0, m1) => [Math.max(L * (1 - s), m0 - s * a0), Math.min(0, L - m1 - s * a1)];
  const ok = s => { const X = iv(s, 256, x0, x1, mL, mR), Y = iv(s, 192, y0, y1, mT, mB); return X[0] <= X[1] + 1e-6 && Y[0] <= Y[1] + 1e-6; };
  let lo = 1, hi = Math.max(1, sW);
  if (ok(hi)) lo = hi; else for (let i = 0; i < 20; i++) { const mid = (lo + hi) / 2; if (ok(mid)) lo = mid; else hi = mid; }
  const s = lo, X = iv(s, 256, x0, x1, mL, mR), Y = iv(s, 192, y0, y1, mT, mB), cl = (v, a) => Math.min(a[1], Math.max(a[0], v));
  return [s, cl(128 - s * (x0 + x1) / 2, X), cl(96 - s * (y0 + y1) / 2, Y)];
}
/* Fjæren: ett steg per bilde (i delsteg på høyst 8 ms), til kameraet står stille der det skal. */
function kamStep(ts) {
  const ar = KC.ar;
  if (!ar || !ar.isConnected) { KC.raf = 0; KC.on = 0; return; }
  let dt = KC.last ? Math.min(0.1, (ts - KC.last) / 1000) : 1 / 60; KC.last = ts;
  const w = KC.w * spdF();
  while (dt > 1e-6) { const h = Math.min(0.008, dt); dt -= h; for (let i = 0; i < 3; i++) { KC.v[i] += (w * w * (KC.to[i] - KC.x[i]) - 2 * w * KC.v[i]) * h; KC.x[i] += KC.v[i] * h; } }
  /* Framme: de siste 0,4 % av zoomen og 0,6 spillpiksler er usynlige, så fjæra slippes der (halen ville ellers vart nesten et sekund til). */
  let still = true; for (let i = 0; i < 3; i++) if (Math.abs(KC.to[i] - KC.x[i]) > (i ? 0.6 : 0.004) || Math.abs(KC.v[i]) > (i ? 4 : 0.03)) still = false;
  if (still) { KC.x = KC.to.slice(); KC.v = [0, 0, 0]; }
  const u = ar.clientWidth / 256, home = still && KC.x[0] === 1 && !KC.x[1] && !KC.x[2];
  if (home && !KC.on) { ar.style.scale = ''; ar.style.translate = ''; ar.style.transition = ''; if (KC.cls === 'camon') ar.classList.remove('camon'); KC.raf = 0; return; }   /* c3 blir stående, som før */
  ar.style.transition = 'none'; ar.style.scale = KC.x[0].toFixed(4); ar.style.translate = `${(KC.x[1] * u).toFixed(2)}px ${(KC.x[2] * u).toFixed(2)}px`;
  if (still) { KC.raf = 0; return; }
  KC.raf = requestAnimationFrame(kamStep);
}
function kamTo(f, w) {
  KC.to = f.slice(); KC.w = w || KAMT.w;
  if (!KC.raf) { KC.last = 0; KC.raf = requestAnimationFrame(kamStep); }
}
function kamStart(B, e) {
  const ar = $('#arena'); if (!ar) return;
  clearTimeout(KC.tm); KC.on = 1; KC.ar = ar;
  /* Klassene fra før: c3 (doble) og camon (trenerkampene) setter dreiepunktet øverst til venstre, camoff skyver HP-boksene ut. */
  const cl = B.dbl || B.cam ? 'c3' : 'camon'; if (KC.cls && KC.cls !== cl) ar.classList.remove(KC.cls); KC.cls = cl; ar.classList.add(cl, 'camoff');
  const os = opp(e.side), me = $('#s-' + e.side), sp = B.dbl && e.mi >= 0 && MOVES[e.mi] && typeof dblSpread === 'function' && dblSpread(MOVES[e.mi]);
  const tg = e.self ? [] : sp ? [...ar.querySelectorAll('.bs.' + os)] : [$('#s-' + os)];
  const za = e.self ? KZ.self : B.dbl ? Math.min(KZ.atk, KZ.dbl) : KZ.atk, zt = B.dbl ? KZ.dbl : KZ.tgt;
  KC.tgt = tg.length ? kamFit(kamBox(tg), zt) : null;
  kamTo(kamFit(kamBox([me]), za));
  if (KC.tgt) KC.tm = setTimeout(() => { if (KC.on && KC.tgt) kamTo(KC.tgt); }, KAMT.go / spdF());
}
/* Treffet kommer om ms millisekunder: kameraet går over til målet så det er framme i tide. */
function kamLead(ms) {
  if (!KC.on || !KC.tgt) return;
  clearTimeout(KC.tm); const go = Math.max(140 / spdF(), ms - 3.9 / (KAMT.w * spdF()) * 1000);
  KC.tm = setTimeout(() => { if (KC.on && KC.tgt) kamTo(KC.tgt); }, go);
}
function kamHit() { if (!KC.on || !KC.tgt) return; clearTimeout(KC.tm); kamTo(KC.tgt, KAMT.w * 1.4); }
function kamEnd(delay) {
  if (!KC.on) return; KC.on = 0; clearTimeout(KC.tm);
  KC.tm = setTimeout(() => { KC.tm = 0; const ar = KC.ar; if (!ar || !ar.isConnected) return; ar.classList.remove('camoff'); if (!KC.on) kamTo([1, 0, 0], KAMT.home); }, (delay || 0) / spdF());
}
/* Runden er ferdig: kameraet skal stå hjemme før menyen kommer. Resten av veien går litt raskere, høyst 0,6 s (i spillets fart); så settes det på plass. */
async function kamDone() {
  if (!KC.raf && !KC.on && !KC.tm) return;
  KC.on = 0; clearTimeout(KC.tm); KC.tm = 0;
  const ar = KC.ar; if (!ar || !ar.isConnected) return;
  ar.classList.remove('camoff'); kamTo([1, 0, 0], KAMT.home * 1.8);
  const t0 = performance.now();
  while (KC.raf && performance.now() - t0 < 600 / spdF()) await new Promise(r => setTimeout(r, 30));
  if (KC.raf) { cancelAnimationFrame(KC.raf); KC.raf = 0; KC.x = [1, 0, 0]; KC.v = [0, 0, 0]; ar.style.scale = ''; ar.style.translate = ''; ar.style.transition = ''; if (KC.cls === 'camon') ar.classList.remove('camon'); }
}
async function playAnim(B, e) {
  if (KAMV.kam >= 2) {
    if (!kamOk(B)) return playAnim0(B, e);
    kamStart(B, e); const r = await playAnim0(B, e); if (!e.self && !e.charge) kamHit(); return r;
  }
  if (!bcamOk()) return playAnim0(B, e);
  bcamStart(B, e); const r = await playAnim0(B, e); if (!e.self && !e.charge) bcamHit(); return r;
}
/* En signatur kan løfte angriperen ut av bildet og sette den hjem igjen (Dragon Ascent: Rayquaza stiger til værs med lyset og er tilbake i det kometen slår ned).
   Opp fra t0, hjemme ved t1 (millisekunder i spillets tid). Med 3D-figuren sier arenaen fra selv (away), som ved Fly. fade = bare borte (Shadow Force). */
function sigLift(B, side, sp, d, t0, t1, fade) {
  if (calm() || !sp) return;
  const ok = () => BT.B === B && sp.isConnected, f3 = side === 'foe';
  setTimeout(() => { if (!ok()) return; sp.dataset.lift = '1'; if (f3) fig3Mark('away', 1);
    if (fade) { sp.classList.add('away'); return; }   /* bare borte (Shadow Force), uten oppstigning */
    mot(sp, [{ transform: T2(0, 0, 1) }, { transform: T2(0, 5 * d.u, 1.08, 0.88), offset: 0.3 }, { transform: T2(0, -170 * d.u, 0.9, 1.25) }], 330, 'cubic-bezier(.5,0,.8,.4)').then(() => { if (sp.isConnected && sp.dataset.lift === '1') sp.classList.add('away'); }); }, t0 / spdF());
  setTimeout(() => { if (!sp.isConnected || sp.dataset.lift !== '1') return; sp.dataset.lift = ''; sp.classList.remove('away'); clearMot(sp); if (f3 && BT.B === B) fig3Mark('away', 0); }, t1 / spdF());
}
async function playAnim0(B, e) {
  const side = e.side, sp = $('#s-' + side), m0 = e.mi >= 0 ? MOVES[e.mi] : STRUGGLE, m = e.ty != null && e.ty !== m0[1] ? Object.assign(m0.slice(), { 1: e.ty }) : m0, self = !!e.self, a = fxPos(side), b = self ? a : fxPos(opp(side)), kind = FX.kindOf(m), tier = mvTier(m, e), d = vec(a, b);
  BT.ty = m[1];
  /* Signaturene (v2): arten som angriper avgjør om angrepet har en egen animasjon (SIG i bfx.js), og hvordan angriperen beveger seg under den. */
  let uid = 0; try { const v = BT.v && BT.v[side], t = v ? teamOf(side)[v.i] : null; uid = t && !t.tf ? t.id : 0; } catch (_) {}
  const K = BT.atk = { side, m, kind, tier, self, n: 0, style: (!self && FX.ownStyle(m, uid)) || styleOf(m, kind, self), back: null, done: null };
  if (side === 'foe') { if (e.away) fig3Mark('away', 0); fig3Mark('atk', self || e.charge ? 0.5 : 1); }
  /* Animasjonen fra Elite Battle DX hvis pakken har den: den styrer selv kamera, lys og bevegelser, så resten av scenen her hoppes over. */
  const xk = calm() || FX.own(m, uid) ? '' : PACK.ebxFor(m);   /* v2-kamp: de egne animasjonene (kamp7) går foran de lånte */
  if (xk) {
    const pl = await ebxPlay(xk, side, { self: self && !e.charge, hitNum: e.charge ? 1 : 0, hide: (e.away ? [side] : []).concat(e.awayT ? [opp(side)] : []), keep: e.keep || [], away: e.away, awayT: e.awayT, sound: m }, e.charge || m[4] === 0 || self ? 'main' : 'hit');   /* sky1: awayT */
    if (pl) { K.style = 'own'; K.ebx = 1; K.done = pl.done; if (e.awayT) skyBack(opp(side)); return; }
  }
  if (e.away) { sp.classList.remove('away'); await bwait(200); }
  textAway(); stageOn(K, a, b); sp.classList.add('cast');
  if (e.charge) { BSFX.charge(2, m[4]); const ms = FX.gather(m[0], a, m[1], uid); await Promise.all([gatherMot(sp, m[0], d), bwait(ms)]); return; }
  /* En signatur har oppladningen i selve animasjonen: den felles (ring og gnister) hoppes over, og angriperen spenner seg bare kort. */
  const sgn = !self && !!FX.ownStyle(m, uid), wms = sgn ? 140 : m[4] === 0 ? 300 : 250 + tier * 110;
  if (!sgn) FX.charge(a, m[1], tier, wms, m[4]); if ((tier >= 1 || m[4] !== 1) && (MIXOLD || !PACK.sfxReady(m[0]))) BSFX.charge(tier, m[4]);   /* lyd3 (R7): ikke oppå pakkens angrepslyd */
  await windUp(K, sp, d, wms);
  if (BT.B !== B || !sp.isConnected) return;
  const an = FX.own(m, uid) ? null : PACK.animFor(m);
  const mh = PACK.mvSfx(m[0]); if (!mh) BSFX.mv(kind, tier, m[1]);
  const mvDone = p => { if (mh) Promise.resolve(p).then(() => PACK.mvEnd(mh)); };
  if (an && PACK.ready(an)) {
    /* Arkanimasjonen fra pakken. Flytter den selv på angriperen, gjør ikke vi det også. */
    const T = PACK.frames(an) * 50, hit = m[4] ? PACK.hitAt(an) * 50 : T;
    if (K.style === 'dash' && PACK.movesUser(an)) K.style = 'own';
    K.done = PACK.play(an, $('#axc'), { x: a.x * 2, y: a.y * 2 }, { x: b.x * 2, y: b.y * 2 }, side === 'foe', spdF(), animHooks(side, self));
    if (KC.on && m[4]) kamLead(hit / spdF());
    PACK.sfxTrim(T / spdF() / 1000 + 0.15); mvDone(bwait(T));
    launch(K, sp, d, hit);
    if (kind === 'quake' || kind === 'boom') shake(T / spdF(), kind === 'boom' ? 8 : 4 + tier * 1.5, 1);
    else if (kind === 'beam' && tier >= 2) shake(hit / spdF(), 1 + tier * 0.8, 1);
    await bwait(hit); if (m[4]) PACK.mvEnd(mh, MVTAIL);
    if (e.awayT) skyBack(opp(side), 1);   /* sky1: målet kommer ned i det angrepet treffer */
  } else {
    const r = FX.move(m, a, b, { roll: e.roll, self: BOOM.has(m[0]), tier, pal: MVPAL[m[0]], uid, lift: (t0, t1, fade) => sigLift(B, side, sp, d, t0, t1, fade), wobble: ms => wob(opp(side), ms) });
    if (KC.on && m[4]) kamLead(r.hit / spdF());
    PACK.sfxTrim(r.ms / spdF() / 1000 + 0.15);
    launch(K, sp, d, r.hit);
    K.done = bwait(r.ms); mvDone(K.done);
    await bwait(m[4] ? r.hit : r.ms); if (m[4]) PACK.mvEnd(mh, MVTAIL);
    if (e.awayT) skyBack(opp(side), 1);   /* sky1 */
  }
}
/* ---------- MINDRE STOPP (v2-kamp, Jazz 14.12: «det blir så sykt mye stopp og informering av booster osv.»; V2_PLAN 9.2) ----------
   Kampen skal flyte: boost og status vises raskt i bildet (et merke med pil og tall over figuren, og et kort blink) i stedet for tekstbokser man må vente
   på. flowEv går gjennom hendelsene fra motoren før de spilles: en endring i stats og meldingen etter blir ett merke (flere på rad på samme figur slås
   sammen: «Atk +1  Spe +1»), statusen får merket sitt sammen med animasjonen, og de vanlige småmeldingene (effektiviteten, kritisk treff, Protect, søvn,
   lammelse, brannskade, Leftovers, bom …) blir merker ved den det gjelder. Det viktige står fortsatt som en linje: hvem som bruker hva, besvimer, bytter
   og kommer inn, evnene, været, og det som varsler en mekanikk før den skjer (BIGMSG). KAMV.flyt = 1 gir tekstboksene som før. */
const FLOWST = { Attack: 'Atk', Defense: 'Def', 'Sp. Atk': 'SpA', 'Sp. Def': 'SpD', Speed: 'Spe', accuracy: 'Acc', evasiveness: 'Eva' };
const FLOWSTL = { 'was burned': 'Burned', 'was poisoned': 'Poisoned', 'was badly poisoned': 'Badly poisoned', 'is paralyzed! It may be unable to move': 'Paralyzed', 'fell asleep': 'Asleep', 'was frozen solid': 'Frozen', 'became confused': 'Confused', 'was seeded': 'Seeded', 'fell in love': 'In love' };
const FLOWSTK = { brn: 'brn', psn: 'psn', par: 'par', slp: 'slp', frz: 'frz', conf: 'conf', seed: 'ok', love: 'conf' };
/* Småmeldingene som blir merker: [mønster, slag (farge), tekst, hvem: 1 = navnet i meldingen, 'o1' = motstanderen til navnet, 'hit' = den som sist ble truffet,
   'user' = den som sist brukte et angrep]. */
const FLOWQ = [
  [/^It's super effective!$/, 'eff', 'Super effective', 'hit'], [/^It's not very effective…$/, 'weak', 'Not very effective', 'hit'],
  [/^It's super effective on (.+)!$/, 'eff', 'Super effective', 1], [/^It's not very effective on (.+)…$/, 'weak', 'Not very effective', 1],
  [/^A critical hit!$/, 'crit', 'Critical hit', 'hit'], [/^It doesn't affect (.+)…$/, 'weak', 'No effect', 1],
  [/^(.+)'s attack missed!$/, 'weak', 'Missed', 'o1'], [/^(.+) avoided the attack!$/, 'weak', 'Avoided', 1], [/^But it failed!$/, 'weak', 'Failed', 'user'],
  [/^(.+) protected itself!$/, 'prot', 'Protected', 1], [/^(.+) flinched!$/, 'weak', 'Flinched', 1],
  [/^(.+) is fast asleep\.$/, 'slp', 'Asleep', 1], [/^(.+) woke up!$/, 'ok', 'Woke up', 1],
  [/^(.+) is paralyzed! It can't move!$/, 'par', "Can't move", 1], [/^(.+) is frozen solid!$/, 'frz', 'Frozen', 1], [/^(.+) thawed out!$/, 'ok', 'Thawed out', 1],
  [/^(.+) is confused!$/, 'conf', 'Confused', 1], [/^(.+) became confused!$/, 'conf', 'Confused', 1], [/^(.+) snapped out of its confusion!$/, 'ok', 'Snapped out', 1],
  [/^(.+) is hurt by its burn!$/, 'brn', 'Burn', 1], [/^(.+) is hurt by poison!$/, 'psn', 'Poison', 1],
  [/^(.+) is buffeted by the sandstorm!$/, 'wx', 'Sandstorm', 1], [/^(.+) is pelted by hail!$/, 'wx', 'Hail', 1],
  [/^(.+) restored a little HP using its Leftovers!$/, 'ok', 'Leftovers', 1], [/^(.+) is hit with recoil!$/, 'weak', 'Recoil', 1],
  [/^(.+) had its energy drained!$/, 'weak', 'Drained', 1], [/^Hit (\d+) times?!$/, 'eff', 'n', 'hit'],
];
const flowOn = B => KAMV.flyt >= 2 && !!B && !B.clip && !B.pace;
const flowSide = n => /^(the foe's|the wild) /i.test(n) ? 'foe' : 'me';
function flowEv(B, ev) {
  const out = [], plain = e => Object.keys(e).every(k => k === 't' || k === 's' || k === 'pm' || k === 'pf' || k === 'mid'), copyP = (e, o) => { if (e.pm != null) o.pm = e.pm; if (e.pf != null) o.pf = e.pf; if (e.mid) o.mid = 1; return o; };
  const stM = /^(.+)'s (Attack|Defense|Sp\. Atk|Sp\. Def|Speed|accuracy|evasiveness) (rose|fell)( sharply| drastically)?!$/, mxM = /^(.+)'s (Attack|Defense|Sp\. Atk|Sp\. Def|Speed|accuracy|evasiveness) won't go any (higher|lower)!$/;
  const usedM = /^(.+) used (.+)!$/, stTx = /^(.+) (was burned|was poisoned|was badly poisoned|is paralyzed! It may be unable to move|fell asleep|was frozen solid|became confused|was seeded|fell in love)!$/;
  let hitS = '', user = '';
  for (let i = 0; i < ev.length; i++) {
    const e = ev[i], n = ev[i + 1];
    if (e.t === 'hit' && !e.quiet) hitS = e.side;
    if (e.t === 'anim') user = e.side;
    /* Stats: hendelsen og meldingen blir én, og flere på rad på samme figur blir ett merke. */
    if (e.t === 'stat' && n && n.t === 'msg' && stM.test(n.s || '')) {
      const m = stM.exec(n.s), d = (m[3] === 'rose' ? 1 : -1) * (m[4] === ' drastically' ? 3 : m[4] === ' sharply' ? 2 : 1), lab = FLOWST[m[2]] || m[2], pv = out[out.length - 1];
      if (pv && pv.t === 'stat' && pv.q && pv.side === e.side && pv.pm === e.pm && pv.pf === e.pf) { pv.q.push([lab, d]); pv.up = pv.up || d > 0; }
      else out.push(Object.assign({}, e, { q: [[lab, d]], up: d > 0 }));
      i++; continue;
    }
    /* Status som settes: merket kommer med animasjonen, meldingen faller bort. */
    if (e.t === 'status' && e.fx && n && n.t === 'msg' && plain(n) && stTx.test(n.s || '')) { const m = stTx.exec(n.s); out.push(Object.assign({}, e, { chip: FLOWSTL[m[2]] || 'Status' })); i++; continue; }
    if (e.t === 'msg' && plain(e) && typeof e.s === 'string') {
      const u = usedM.exec(e.s); if (u) user = flowSide(u[1]);
      const mx = mxM.exec(e.s);
      if (mx) { out.push(copyP(e, { t: 'chip', side: flowSide(mx[1]), k: mx[3] === 'higher' ? 'up' : 'dn', s: (FLOWST[mx[2]] || mx[2]) + (mx[3] === 'higher' ? ' max' : ' min') })); continue; }
      const q = FLOWQ.find(r => r[0].test(e.s));
      if (q) {
        const m = q[0].exec(e.s), who = q[3], side = who === 'hit' ? (hitS || (user ? opp(user) : 'foe')) : who === 'user' ? (user || 'me') : who === 'o1' ? opp(flowSide(m[1])) : flowSide(m[1]);
        out.push(copyP(e, { t: 'chip', side, k: q[1], s: q[2] === 'n' ? '×' + m[1] : q[2] }));
        continue;
      }
    }
    out.push(e);
  }
  return out;
}
/* Merket i bildet: over hodet til figuren, inne i banen (følger kameraet). Flere på samme figur stables. h = innholdet (HTML), k = slaget (fargen). */
const FCS = {};
function flowChip(side, k, h) {
  const fx = $('#fx'), sp = $('#s-' + side), ar = $('#arena'); if (!fx || !sp || !ar || !ar.clientWidth) return;
  const im = sp.querySelector('img.spr'), A = ar.getBoundingClientRect(), g = 256 / (A.width || 1);
  let x = side === 'foe' ? 189 : 70, y = side === 'foe' ? 34 : 104;
  if (im) { const r = im.getBoundingClientRect(); if (r.width) { x = (r.left + r.width / 2 - A.left) * g; y = (r.top + r.height * 0.12 - A.top) * g; } }
  const key = side + (sp.dataset.p || '0'), now = performance.now(), S0 = FCS[key] && now - FCS[key].t < 900 / spdF() ? FCS[key] : { n: 0 };
  FCS[key] = { n: S0.n + 1, t: now };
  x = Math.min(222, Math.max(34, x)); y = Math.min(128, Math.max(18, y + (side === 'foe' ? 1 : -1) * 13 * S0.n));
  const el = document.createElement('div'); el.className = 'fchip ' + k; el.innerHTML = h;
  el.style.left = (x / 2.56).toFixed(2) + '%'; el.style.top = (y / 1.92).toFixed(2) + '%';
  const life = Math.max(950, 1650 / spdF()); el.style.setProperty('--fl', life + 'ms');
  fx.append(el); setTimeout(() => el.remove(), life + 60);
  /* Et kort blink på figuren i merkets farge. */
  if (!calm() && k !== 'st') { sp.classList.remove('fbl'); void sp.offsetWidth; sp.dataset.fk = k; sp.classList.add('fbl'); setTimeout(() => sp.classList.remove('fbl'), 360); }
}
const flowStat = q => q.map(([l, d]) => `<b class="${d > 0 ? 'up' : 'dn'}"><i></i>${esc(l)} ${d > 0 ? '+' : '−'}${Math.abs(d)}</b>`).join('');
/* En egenskap slår inn: et bånd med navnet glir inn fra den siden Pokémonen står på, som i Black 2 og White 2. Teksten kommer i tekstboksen. */
function abBanner(side, name) {
  const fx = $('#fx'), b = teamOf(side)[BT.v[side].i]; if (!fx || !name || !b) return;
  fx.querySelectorAll('.abb.' + side).forEach(x => x.remove());
  const el = document.createElement('div'); el.className = 'abb ' + side; el.innerHTML = `<span>${esc(b.short || b.name)}'s</span><b>${esc(name)}</b>`; fx.append(el);
  setTimeout(() => el.classList.add('out'), 1500 / spdF() + 300); setTimeout(() => el.remove(), 1500 / spdF() + 700);
}
/* Spiller av én hendelse fra motoren. */
async function playOne(B, e) {
  arnSync(B, e);   /* sak1 */
  if (BC.on && e.t !== 'anim') bcamEnd(e.t === 'hit' && !e.quiet ? 170 : 0);   /* kameraet går tilbake (se bcamStart) */
  if (KC.on && e.t !== 'anim') kamEnd((e.t === 'hit' && !e.quiet) || e.t === 'stat' || e.t === 'status' || e.t === 'chip' ? KAMT.hold : 0);   /* det nye kameraet (kamStart): står på målet gjennom treffet */
  const side = e.side, sp = side ? $('#s-' + side) : null, v = side ? BT.v[side] : null;
  if (e.t === 'msg') { if (e.sigq != null) { const fo = $('#s-foe'); if (fo) fo.classList.toggle('sigq', !!e.sigq); } if (B.dkf === 1 && / fainted!$/.test(e.s || '')) { B.dkf = 2; return; } return say(e.s, e.hold, e.big); }
  if (e.t === 'fury') {   /* div11b: bossen handler to ganger (bigAgain): blink, glød, «×2» og en kort pause før det andre angrepet */
    const ar = $('#arena'); if (ar && !calm()) { const o = document.createElement('div'); o.className = 'furyov'; ar.appendChild(o); setTimeout(() => o.remove(), 1000); }
    if (sp) { sp.classList.add('furyp'); setTimeout(() => sp.classList.remove('furyp'), 2600); }
    if (typeof abBanner === 'function') abBanner('foe', 'Fury ×2');   /* banneret som når en evne slår til: «Zapdos's Fury ×2» */
    if (!PACK.sfx('Stat Rise Up')) BSFX.up(); buzz([30, 50, 30]);
    return bwait(560);
  }   /* sm6e: filmen viser fallet (dkFallTo); sigq: steg 7.0, signaturen samles */   /* sm6e: filmen viser fallet (dkFallTo) */
  if (e.t === 'god') return godLight(B);
  if (e.t === 'held') { abBanner(e.side, e.n); if (!PACK.sfx('In-Battle Held Item Activate', 0.9)) BSFX.up(); buzz(15); return bwait(380); }
  if (e.t === 'env') return envFx(B, e);
  if (e.t === 'abil') { abBanner(e.side, e.n); buzz(20); return say(e.s); }
  if (e.t === 'chip') { flowChip(side, e.k, esc(e.s)); return bwait(170); }
  if (e.t === 'mek') { abBanner(e.side, e.n); buzz([30, 40, 30]); return bwait(640); }   /* v2-kamp: en raidmekanikk slår inn (RAIDM i league.js) */   /* v2-kamp: et merke i bildet (flowEv) */
  if (e.t === 'anim') return playAnim(B, e);
  if (e.t === 'hit') {
    const b = teamOf(side)[v.i], K = BT.atk && !e.quiet && BT.atk.side !== side ? BT.atk : null, tier = K ? K.tier : 0, sev = Math.min(1, Math.max(0, v.hp - e.hp) / b.max * 1.3);
    if (!e.quiet) {
      const pos = fxPos(side), n = K ? K.n++ : 0, ef = e.e;
      if (side === 'foe' && e.hp <= 0 && typeof clxFx === 'function') clxFx(0, 0.05);   /* lyd2 (R10): KO-treffet for fullt i klimaks */
      if (!MIXOLD) PACK.mvDip();   /* lyd3 (R7): angrepslyden går 6 dB ned når treffet kommer */
      const hpk = PACK.sfx(ef > 1 ? 'Hit Super Effective' : ef < 1 ? 'Hit Weak Not Very Effective' : 'Hit Normal Damage', MIXOLD ? 1 : 0.9);   /* lyd3 (R6): treffet 3 dB under musikken */
      if (!hpk) { if (ef > 1) BSFX.hitS(); else if (ef < 1) BSFX.hitW(); else BSFX.hit(); }
      if (e.crit && (MIXOLD || !hpk)) BSFX.crit();   /* lyd3 (R16): pinget bare uten pakkens treff */
      if (BT.arena && BT.arena.on) BT.arena.hit(side, ef > 1 || !!e.crit);
      FX.hit(pos, K && MVPAL[K.m[0]] != null ? MVPAL[K.m[0]] : BT.ty, ef, e.crit, tier, n); buzz(ef > 1 ? [40, 30, 60] : 25);
      /* Treff-stopp: et øyeblikk der alt står stille og målet lyser hvitt. Lengst for supereffektive og kritiske treff. */
      const fz = calm() || e.sub ? 0 : ((ef > 1 ? 95 : ef < 1 ? 0 : 50) + tier * 22 + (e.crit ? 50 : 0)) * (n ? 0.45 : 1) / spdF();
      if (fz) { sp.classList.add('imp'); FX.hold(fz); PACK.hold(fz); EBXP.hold(fz); await sleep(fz); sp.classList.remove('imp'); }
      if (BT.B !== B || !sp.isConnected) return;
      if (K && K.back) K.back();
      else if (K && n && K.style === 'dash') { const asp = $('#s-' + K.side), d = vec(fxPos(K.side), pos); mot(asp, [{ transform: T2(0, 0, 1) }, { transform: T2(d.x * 0.35, d.y * 0.35, 1), offset: 0.4 }, { transform: T2(0, 0, 1) }], 200).then(() => clearMot(asp)); }
      if (!e.sub) knock(sp, side, sev, ef);
      sp.classList.add('hurt');
      if (ef >= 1) shake((170 + sev * 260 + tier * 60 + (ef > 1 ? 90 : 0)) / spdF(), 1.6 + sev * 5 + tier * 1.1 + (ef > 1 ? 1.6 : 0) + (e.crit ? 1.4 : 0) + B.tr.int * 0.1, 0, tier >= 2 || ef > 1 || e.crit ? 0.02 + sev * 0.045 : 0, pos);
      else shake(120 / spdF(), 0.8 + sev * 1.5, 0);
    }
    if (e.sub) await bwait(320); else await Promise.all([hpTo(side, e.hp, { e: e.quiet ? 1 : e.e, crit: e.crit, hit: !e.quiet }), bwait(e.quiet ? 250 : 400)]);
    sp.classList.remove('hurt');
  }
  else if (e.t === 'heal') { if (!PACK.sfx('In-Battle Heal HP Restore')) BSFX.heal(); if (!e.q && !(await common('HealthUp', side))) FX.heal(fxPos(side)); await Promise.all([hpTo(side, e.hp), bwait(400)]); }
  else if (e.t === 'status') {
    v.st = e.st; paintBox(side);
    if (e.off) { if (!calm()) wob(side, 600); await bwait(260); }   /* RAIDST: bossen rister noe av seg */
    if (e.fx && e.chip) flowChip(side, FLOWSTK[e.fx] || 'weak', esc(e.chip));   /* v2-kamp: merket i stedet for meldingen */
    if (e.fx) { if (!PACK.sfx({ brn: 'Status Burned', psn: 'Status Poisoned', par: 'Status Paralyzed', frz: 'Status Frozen' }[e.fx])) BSFX.ail(); if (!(await common({ slp: 'Sleep', psn: 'Poison', brn: 'Burn', par: 'Paralysis', frz: 'Frozen', conf: 'Confusion', seed: 'LeechSeed' }[e.fx], side))) { FX.status(e.fx, fxPos(side)); await bwait(520); } }
  }
  else if (e.t === 'stat' && e.q) {   /* v2-kamp: alle endringene på rad som ett merke med pil og tall, og en kort animasjon */
    if (!PACK.sfx(e.up ? 'Stat Rise Up' : 'Stat Fall')) (e.up ? BSFX.up : BSFX.down)();
    sp.classList.add(e.up ? 'sup' : 'sdn'); if (side === 'foe') fig3Mark('stat', e.up ? 1 : -1);
    flowChip(side, 'st', flowStat(e.q));
    const c = common(e.up ? 'StatUp' : 'StatDown', side);
    await Promise.race([Promise.resolve(c).then(ok => { if (!ok) { FX.stat(fxPos(side), e.up); return bwait(420); } }), bwait(640)]);
    sp.classList.remove('sup', 'sdn');
  }
  else if (e.t === 'stat') { if (!PACK.sfx(e.up ? 'Stat Rise Up' : 'Stat Fall')) (e.up ? BSFX.up : BSFX.down)(); sp.classList.add(e.up ? 'sup' : 'sdn'); if (side === 'foe') fig3Mark('stat', e.up ? 1 : -1); if (!(await common(e.up ? 'StatUp' : 'StatDown', side))) { FX.stat(fxPos(side), e.up); await bwait(520); } sp.classList.remove('sup', 'sdn'); }
  else if (e.t === 'faint' && side === 'foe' && dkFallTo(B)) { if (!PACK.sfx('In-Battle Faint No Health')) BSFX.faint(); cry(teamOf(side)[v.i].id, 0, 0.3);   /* sm6e/f: spriten står; filmen tar over med fallet */
    if (await Promise.race([dk3Warm(), bwait(1500).then(() => false)])) { B.dkf = 1; await bwait(60); }
    else { clearMot(sp); sp.classList.remove('ace'); sp.classList.add('faint'); await bwait(850); paintBox(side); $('#b-' + side).hidden = true; } }
  else if (e.t === 'faint') { if (!PACK.sfx('In-Battle Faint No Health')) BSFX.faint(); cry(teamOf(side)[v.i].id, 0, 0.3); clearMot(sp); sp.classList.remove('ace'); sp.classList.add('faint'); if (side === 'foe') fig3Mark('faint'); await bwait(850); paintBox(side); $('#b-' + side).hidden = true; }
  else if (e.t === 'recall') { if (e.txt) await typeOut(e.txt); if (!PACK.sfx('In-Battle Recall Switch Pokeball')) BSFX.recall(); clearMot(sp); sp.classList.remove('ace', 'subd', 'away'); sp.classList.add('recall'); $('#b-' + side).hidden = true; await bwait(420); sp.classList.add('gone'); EBXP.unhide(side); }
  else if (e.t === 'send') {
    const team = teamOf(side), b = team[e.i], wild = side === 'foe' && !!B.tr.wild, ace = wild || (side === 'foe' && B.tr.boss && team.length > 1 && e.i === team.length - 1), big = ace && B.tr.int >= 4;
    BT.v[side] = { i: e.i, hp: e.hp, st: e.st };
    if (side === 'foe' && !wild && team.length > 1 && !team.some((x, j) => j !== e.i && x.hp > 0) && typeof climax === 'function') climax();   /* lyd2 (R10): motstanderens siste Pokémon */
    /* Esset kan komme før det er sist (steg 1b.2): da sier teksten det som er sant. */
    if (big && !wild) { music(''); await say(team.some((x, j) => j !== e.i && x.hp > 0) ? `${B.tr.n} is not saving the best for last…` : `${B.tr.n} is down to the last Pokémon…`); }
    if (BT.B !== B || !sp.isConnected) return;
    if (!wild) await typeOut(e.txt);
    if (BT.B !== B || !sp.isConnected || !$('#b-' + side)) return;
    clearMot(sp); $('#b-' + side).hidden = true;
    /* Bildet males skjult med en gang, så det hentes mens ballen er i lufta. I en arena står den legendariske der alt (malt i startBattle). */
    if (!(wild && sp.classList.contains('pre'))) paintSprite(side, 'gone');
    if (!wild) await tossBall(side);
    await sprReady(side, 1500); if (BT.B !== B || !sp.isConnected) return;
    if (wild && await raidEntry(B)) { if (BT.B !== B || !sp.isConnected) return; if (!PACK.playing() && !MUSIC.playing()) music(musicKey(B)); }
    else {
      if (big) { BSFX.ace(); buzz([80, 40, 80, 40, 240]); await FX.ace(anc(side, 26), B.tr.ty, B.tr); if (!PACK.playing()) music(musicKey(B)); }
      sp.className = 'bs ' + side + ' in' + (ace ? ' ace' : ''); BSFX.ball(); FX.open(anc(side), big ? '#ffe9a8' : '');
      cry(b.id, 200, big ? 0.5 : 0.35); if (big) shake(500 / spdF(), 4, 1);
    }
    await bwait(380); paintBox(side);
    if (side === 'foe' && b.sh === 1 && sp.isConnected) { shinyFx(sp); await bwait(650); }
    if (B.mode !== 'lab') S.seen[b.id] = 1;
    await bwait(big ? 1100 : 620);
    sp.classList.remove('in', ...Object.values(ENTC));
  }
  else if (e.t === 'vanish') { sp.classList.toggle('away', !!e.on); if (side === 'foe') fig3Mark('away', e.on ? 1 : 0); await bwait(260); clearMot(sp); EBXP.unhide(side); }
  else if (e.t === 'sub') { sp.classList.toggle('subd', !!e.on); await bwait(200); }
  else if (e.t === 'mega') await megaShow(B, side, e);
  /* Arceus bytter plate i raid: et lysglimt i typens farge, og figuren, typen og fargen byttes. */
  else if (e.t === 'plate') {
    await typeOut(e.s); if (BT.B !== B || !sp.isConnected) return;
    if (!PACK.sfx('Judgment', 0.55)) BSFX.aura(); buzz([30, 40, 140]); if (BT.arena && BT.arena.on && BT.arena.mark) BT.arena.mark('plate', e.ty);   /* arenaen: hallen tar platens farge */
    if (!calm()) { const fxl = $('#fx'); if (fxl) { const d = document.createElement('i'); d.className = 'flashov'; d.style.background = `var(--t${e.ty})`; d.style.animationDuration = '560ms'; fxl.append(d); setTimeout(() => d.remove(), 620); } }
    const keep = [...sp.classList].filter(c => !['bs', side, 'in', 'gone'].includes(c)).join(' '); paintSprite(side, keep); paintBox(side); await bwait(460);
  }
  else if (e.t === 'form') { const el = $('#s-' + side); if (el) { FX.open(fxPos(side), ''); BSFX.ball(); el.innerHTML = spr(e.id, { ani: 1, sh: e.sh, back: side === 'me', mega: e.mega }); } await bwait(480); }
  else if (e.t === 'wx') { const a = $('#arena'); if (e.k) { a.dataset.wx = e.k; FX.weather(e.k); await bwait(640); } else delete a.dataset.wx; }
}
/* sky1 (v2-kamp 15.12, Jazz: «machamp og pokemons må komme tilbake når den blå kula droppes ned, ikke før»): i andre runde av Sky Drop slipper motoren
   brukeren og målet (to vanish av, så «… used Sky Drop!» og animasjonen). Er ev[i] en av dem, merkes animasjonen: brukeren hentes fram av den (away) og
   målet også (awayT), så begge står skjult til kula har falt (EBDX SKYDROP_DOWN viser dem selv etter fallet; uten pakken kommer målet i det angrepet treffer).
   I doble må plassen stemme (pm og pf fra dblTag og skyFree). Gir true når hendelsen er tatt hånd om (og skal hoppes over). */
function skyRel(ev, i) {
  const e = ev[i]; if (!e || e.t !== 'vanish' || e.on) return false;
  let j = i + 1; while (j < ev.length && (ev[j].t === 'msg' || (ev[j].t === 'vanish' && !ev[j].on))) j++;
  const a = ev[j], sl = e.side === 'me' ? 'pm' : 'pf';
  if (!a || a.t !== 'anim' || a.charge || !(a.mi >= 0) || !MOVES[a.mi] || MOVES[a.mi][0] !== 'Sky Drop' || e[sl] !== a[sl]) return false;
  if (a.side === e.side) a.away = 1; else a.awayT = 1;
  return true;
}
/* sky1: målet som kula slapp, står fram (fra playAnim0 i det kula treffer, og når EBDX-opptaket har tatt over figuren). un = også bildet inne i figuren. */
function skyBack(side, un) { const sp = $('#s-' + side); if (sp) { sp.classList.remove('away'); clearMot(sp); } if (side === 'foe') fig3Mark('away', 0); if (un) EBXP.unhide(side); }
async function playEv(ev) {
  BT.busy = true; drawMenu();
  const B = BT.B;
  if (flowOn(B)) ev = flowEv(B, ev);   /* v2-kamp: mindre stopp */
  /* Runden er avgjort i det den vises: stillingen lagres nå, så det å lukke appen ikke gir en ny sjanse. */
  dkTick(B); liveSave(B);
  for (let i = 0; i < ev.length; i++) {
    const e = ev[i];
    if (BT.B !== B || !$('#arena')) return;
    if (BT.atk && e.t !== 'hit' && !e.mid) await stageOff();   /* mek9: mid = midt i et flertreff */
    if (e.t === 'anim') {
      /* Den som skal være borte etter animasjonen (flyr opp, byttes ut) blir stående skjult der animasjonen slapp den. */
      e.keep = []; for (let j = i + 1; j < ev.length && ev[j].t !== 'anim'; j++) if ((ev[j].t === 'vanish' && ev[j].on) || ev[j].t === 'recall') e.keep.push(ev[j].side);
    }
    /* Den som kommer ned igjen fra lufta, hentes fram av selve angrepsanimasjonen (hvis angrepet blir noe av: bare tekst imellom, og så animasjonen). */
    if (e.t === 'vanish' && !e.on) { let j = i + 1; while (j < ev.length && ev[j].t === 'msg') j++; if (j < ev.length && ev[j].t === 'anim' && ev[j].side === e.side && !ev[j].charge) { ev[j].away = 1; continue; } }
    if (skyRel(ev, i)) continue;   /* sky1: Sky Drop slipper begge først når kula treffer */
    /* Første runde av et to-runders angrep: teksten («… flew up high!») kommer før animasjonen, så den gamle teksten ikke blir stående. */
    if (e.t === 'anim' && e.charge && !e.sw && ev[i + 1] && ev[i + 1].t === 'msg') { const m2 = ev[i + 1]; m2.hold = 200; e.sw = 1; ev[i + 1] = e; ev[i] = m2; i--; continue; }
    /* Teksten «… used …!» står bare et øyeblikk: animasjonen er det som skal ha tiden. */
    if (e.t === 'msg' && BIGMSG.test(e.s || '')) e.big = 1;   /* div11b: viktige meldinger får tid til å leses */
    if (e.t === 'msg' && !e.big && ev[i + 1] && ev[i + 1].t === 'anim') e.hold = 260;
    await playOne(B, e);
  }
  await stageOff();
  if (KAMV.kam >= 2) await kamDone();   /* v2-kamp: kameraet står hjemme før menyen kommer */
  if (BT.B !== B || !$('#arena')) return;
  /* Et klipp (traileren): skjermen blir stående slik hendelsene slapp den, uten meny og uten oppgjør. */
  if (B.clip) return;
  BT.busy = false;
  if (B.over) return endBattle();
  /* Dark Mewtwo: er den første låta slutt, forvandles den nå som runden er vist ferdig. */
  if (dkDue(B)) return dkShift(B);
  if (kyDue(B)) return kyShift(B);
  return turnIdle(B);
}
/* Runden er vist: en tvungen runde (lading, hvile) går av seg selv, ellers er det spilleren sin tur. */
async function turnIdle(B) {
  if (!B.need) { const a = autoAct(B); if (a) { BT.busy = true; await bwait(260); if (BT.B !== B) return; return playEv(runTurn(B, a)); } }
  setText(B.need ? 'Choose your next Pokémon.' : `What will ${B.me[B.a].name} do?`);
  /* FIGHT HUSKES (ff1, Jazz 1.12): var det siste spilleren valgte et angrep (BT.mvNext), åpner turen rett på angrepslista. Etter et bytte, en gjenstand
     eller et valg av ny Pokémon kommer hovedmenyen som før, og B.need viser valget uansett. */
  BT.menu = !B.need && BT.mvNext ? 'moves' : 'main'; drawMenu();
}
/* Boss-introen, som i Black og White: fargebånd som feier inn fra hver side med treneren og din første Pokémon, lyn, og «VS» som smeller inn.
   De sjeldne bossene i ligaen har hvert sitt klipp først, i hver sin stil:
   - de onde lederne (klasse 7): mørkt og rødt, hjerteslag, forstyrrelser i bildet, røde lyn og en silhuett som vokser mot deg
   - mesterne (klasse 8): rolig og staselig, i mesterens egen farge og med sitt eget tema i bakgrunnen (snø, bobler, flammer, krystaller …)
   - de aller største (klasse 9): gull, lyn og stjerner
   Bildene (bånd, VS, lyn, stjerner) kommer fra ressurspakken. Uten den tegnes det samme med farger og tekst. */
/* vs1 (polish 15.12): DET KAMPEN VENTER PÅ FØR DEN TEGNES. Før sto introen på det hvite blinket (s5) i opptil flere sekunder mens startBattle ventet på bildene og
   arenaen. Nå venter introen selv (båndene går) til alt er klart, og blinket kommer rett før kampen tegnes. bwCap = en jobb med frist. bwLoads = de to første
   bildene (høyst 2 s) og trenerens arena (høyst 3 s), for en kamp som ikke sender sin egen liste (dobbeltkampen i dblui.js); jobbene er de samme (preSpr,
   G3C.tLoad og G3D.ready husker sine), så ingenting hentes to ganger. tPre(tr) = trenerens arenafil hentes alt når skjermen før kampen åpnes. */
const bwCap = (p, ms) => p ? Promise.race([p, new Promise(r => setTimeout(r, ms))]) : null;
const tArn = tr => { try { return tr && !tr.wild && typeof G3C !== 'undefined' && G3C.tHas && G3C.tHas(tr) ? G3C.tLoad(tr).then(() => { const k = G3C.tKey(tr); return k && !calm() && G3D.can() && G3D.has('c3:' + k + 'a') ? G3D.ready('c3:' + k + 'a') : 0; }).catch(() => 0) : null; } catch (_) { return null; } };
function bwLoads(B) {
  const sp = [B.me[0], B.foe[0]].filter(Boolean).map((b, i) => preSpr(b.id, i ? { ani: 1, sh: b.sh, mega: b.mega } : { ani: 1, back: 1, sh: b.sh, mega: b.mega }));
  return Promise.all([bwCap(Promise.all(sp), 2000), B.dbl && !B.lgd ? null : bwCap(tArn(B.tr), 3000)]);
}
function tPre(tr) { try { if (tr && typeof G3C !== 'undefined' && G3C.tHas && G3C.tHas(tr)) G3C.tLoad(tr).catch(() => {}); } catch (_) {} }
const BARC = ['grey', 'brown', 'cyan', 'purple', 'brown', 'brown', 'lime', 'purple', 'steel', 'orange', 'blue', 'green', 'yellow', 'purple', 'cyan', 'blue', 'grey', 'purple'];
async function bossIntro(B, o = {}) {
  /* o.quick = vanlig trener: samme oppstilling, men raskere og uten trykk. Den blir stående (båndene går) til kampen er lastet (o.until), så skjermen aldri er svart. */
  const quick = !!o.quick, tr = B.tr, lead = B.me[0], tier = TIER(tr.kind), V = PACK.vs, clip = tr.ultra && B.mode !== 'fac' && !o.filmed, evil = tr.th === 'evil', sp = (S.bfast ? 0.6 : 1) * (quick ? 0.7 : 1), T = ms => new Promise(r => setTimeout(r, ms * sp));
  const im = k => V && V[k] ? `url(${V[k]})` : 'none', plasma = /Plasma/.test(tr.title) || tr.n === 'Ghetsis';
  ov(`<div class="bwi bwi-${tier} i${tr.int}${V ? ' pk' : ''}${tr.th ? ' th-' + tr.th : ''}" id="bwi" style="--ac:var(--t${tr.ty});--cc:${tr.cc || (evil ? '#e02020' : 'var(--t' + tr.ty + ')')};--bar:${im(evil ? 'bar_me' : 'bar_' + BARC[tr.ty])};--barme:${im(evil ? 'bar_steel' : 'bar_me')};--vsi:${im(tr.int >= 6 && !evil ? 'vs2' : 'vs')};--bolt:${im('bolt')};--vbolt:${im('vbolt')};--stars:${im(evil ? 'cloud' : 'stars')};--orb:${im('flash')};--em:${plasma ? im('plasma') : 'none'}">
    <div class="bwi-s"><div class="bwi-bg"></div><canvas class="bwi-cv" id="bwicv" width="256" height="192"></canvas><div class="bwi-em"></div>
      ${clip ? `<div class="bwi-pre"><span>${esc(RARE[tr.kind])}</span><b>${esc(evil ? tr.title : tr.cn)}</b></div><div class="bwi-sil">${tsprite(tr.img, 'big')}<i class="vb a"></i><i class="vb b"></i><i class="orb"></i><div class="nm"><span>${esc(tr.title)}</span><b>${esc(tr.n)}</b></div></div>` : ''}
      <div class="bwi-bar foe"><div class="bwi-bb"></div>${tsprite(tr.img, 'big')}<div class="bwi-n"><span>${esc(tr.title)}</span><b>${esc(tr.n)}</b></div></div>
      <div class="bwi-bar me${S.av ? ' av' : ''}${B.dbl ? ' d2' : ''}"><div class="bwi-bb"></div>${S.av ? tsprite(S.av, 'big') : ''}${spr(lead.id, { ani: 1, sh: lead.sh, mega: lead.mega, back: 1 })}${B.dbl && B.me[1] ? spr(B.me[1].id, { ani: 1, sh: B.me[1].sh, mega: B.me[1].mega, back: 1 }) : ''}<div class="bwi-n"><span>${esc(battleTag(B))}</span><b>You</b></div></div>
      <div class="bwi-bolt"></div><div class="bwi-vs"><b>VS</b></div><div class="bwi-cls">${esc(tr.cn)}${B.dbl ? ' · Double Battle' : ''}</div><div class="bwi-go">Press to enter</div><div class="bwi-fl"></div>
    </div></div>`, 'battle vsov');
  const root = $('#bwi'), st = root.querySelector('.bwi-s'), on = c => { if (root.isConnected) root.classList.add(c); }, gone = () => BT.B !== B || !root.isConnected;
  st.style.setProperty('--u', (st.clientWidth / 256).toFixed(3) + 'px');
  /* Vanlig kampmusikk først hvis treneren ikke har egen låt, og så slår den over til bossmusikken når de viser seg. De sjeldne bossene har sin egen intro i stedet. */
  if (!clip && !PACK.trackFor(B)) music('battle');
  sfx.appear(); buzz([40, 40, 40]); on('s0');
  await T(440); if (gone()) return;
  if (clip) {
    /* Temaet til bossen spiller i bakgrunnen av klippet (aske og rød puls, snø, bobler, gull …). */
    if (!calm()) { FX.hooks.glitch = ms => { st.classList.add('glitch'); setTimeout(() => st.classList.remove('glitch'), ms); }; FX.show($('#bwicv'), tr.int, tr.ty, tr); }
    /* Introen: bossens egen fra pakken hvis den finnes, ellers den innebygde episke. Drønnet faller i det bossen viser seg (c3), og da glir kamplåta inn. */
    const d1 = evil ? 1900 : 1600, d2 = evil ? 2100 : tr.gold ? 1900 : 1600, it = PACK.introFor(B), stop = epicIntro(evil ? 'evil' : tr.gold ? 'ultra' : 'champ', (d1 + d2) * sp / 1000, !!it, PACK.keyOf(PACK.trackFor(B))), quit = () => { stop(); PACK.stingOut(0.2); };
    /* Har bossen sin egen introlåt, spiller den gjennom hele introen og helt til spilleren trykker seg inn i kampen. Kamplåta starter først da. */
    if (it) PACK.sting(it, true);
    on('c1'); buzz(evil ? [90, 150, 90] : [40, 40, 40]);
    await T(d1); if (gone()) return quit();
    on('c2'); buzz(evil ? [90, 150, 90, 400, 90, 150, 90] : [30, 30, 30, 30, 120]);
    await T(d2); if (gone()) return quit();
    on('c3'); if (!it) battleMusic(B, { fade: 1.8, from: 0.12 }); buzz([80, 40, 240]); await T(1300); if (gone()) return PACK.stingOut(0.2);
    on('c4'); await T(240); if (gone()) return;
  }
  on('s1'); await T(330); on('s2'); await T(380); if (gone()) return;
  on('s3'); if (!clip && !PACK.stinging()) battleMusic(B); BSFX.vs(PACK.keyOf(PACK.trackFor(B))); buzz([60, 40, 60, 40, 200]);
  await T(520); on('s4');
  /* vs1: o.until er en funksjon (startBattle: alt kampen venter på) eller et løfte (dobbeltkampen: pakken), og da ventes det også på bildene og arenaen (bwLoads). */
  const until = () => typeof o.until === 'function' ? o.until() : Promise.all([o.until, bwLoads(B)]);
  if (quick) { await Promise.race([Promise.all([until(), T(640)]), new Promise(r => setTimeout(r, 12000))]); if (gone()) return; on('s5'); await T(260); return; }
  await T(clip ? 1100 : 800); if (gone()) return PACK.stingOut(0.2);
  /* Introen blir stående til spilleren trykker («Press to enter»), så introlåta får spille så lenge man vil. */
  await enterGate(root, gone);
  if (gone()) return PACK.stingOut(0.2);
  await Promise.race([until(), new Promise(r => setTimeout(r, 12000))]); if (gone()) return PACK.stingOut(0.2);   /* vs1: trykket er tatt imot (lyden, «Press to enter» går bort), og båndene står til kampen er klar */
  if (PACK.stinging()) { PACK.stingOut(0.9); battleMusic(B, { fade: 1.4, from: 0.12 }); }
  on('s5'); await T(300);
}
function enterGate(root, gone) {
  return new Promise(res => {
    let done = false;
    const fin = () => { if (done) return; done = true; clearInterval(id); root.removeEventListener('pointerdown', tap); document.removeEventListener('keydown', key); root.classList.remove('go'); res(); };
    const tap = e => { e.preventDefault(); sfx.tap(); fin(); }, key = e => { if (e.key === 'Enter' || e.key === ' ') { sfx.tap(); fin(); } };
    const id = setInterval(() => { if (gone()) fin(); }, 250);
    root.classList.add('go'); root.addEventListener('pointerdown', tap); document.addEventListener('keydown', key);
  });
}
/* Uten ressurspakke brukes det innebygde. Det sies fra de første gangene, så det ikke er tvil om hva som vises. */
function packHint() {
  if (PACK.ok) return;
  let n = 0; try { n = +localStorage.getItem('fokusdex.packhint') || 0; if (n < 3) localStorage.setItem('fokusdex.packhint', n + 1); } catch (_) {}
  if (n < 3) toast(GH && GH.ok ? 'Built-in graphics and music: your pack was not found.' : 'Built-in graphics and music. Your own pack loads when Sync is connected (Profile).');
}
/* Starter en kamp: overgang, treneren på plattformen, ballkast fra begge sider, og så menyen. */
async function startBattle(B) {
  if (BT.busy && BT.B && !BT.B.over) return;
  if (B.mode !== 'lab') {
    /* Klokka må være i orden, og en kamp som er i gang på en annen enhet, må gjøres ferdig der (eller gis opp her) før en ny kan starte. */
    if (typeof fairGate === 'function' && fairGate()) return;
    if (S.live && !liveMine()) return liveOther();
    if (B.pkr) praidUse(B);   /* pakke-raidet (pa1): ett forsøk, brukt her */
    liveBegin(B);
  }
  BT.B = B; BT.menu = 'main'; BT.res = null; BT.ty = 0; BT.busy = true; BT.mvNext = 0;
  BT.v = { me: { i: 0, hp: B.me[0].hp, st: '' }, foe: { i: 0, hp: B.foe[0].hp, st: '' } };
  const prep = PACK.prep(B).catch(() => {});
  /* Bildene til begge lagene hentes mens introen går. De to første ventes det på (litt), resten kommer i bakgrunnen. */
  const pre = Promise.all([preSpr(B.me[0].id, { ani: 1, back: 1, sh: B.me[0].sh, mega: B.me[0].mega }), preSpr(B.foe[0].id, { ani: 1, sh: B.foe[0].sh, mega: B.foe[0].mega })]);
  B.me.slice(1).forEach(b => preSpr(b.id, { ani: 1, back: 1, sh: b.sh, mega: b.mega })); B.foe.slice(1).forEach(b => preSpr(b.id, { ani: 1, sh: b.sh, mega: b.mega }));
  /* tarn1: en trener hvis familie har en arenafil (G3C.tHas), får fila og arenaens 3D-scene hentet mens introen går. */
  const tarn0 = !B.tr.wild && typeof G3C !== 'undefined' && G3C.tHas && G3C.tHas(B.tr) ? G3C.tLoad(B.tr).then(() => { const k = G3C.tKey(B.tr); return k && !calm() && G3D.can() && G3D.has('c3:' + k + 'a') ? G3D.ready('c3:' + k + 'a') : 0; }).catch(() => 0) : null;
  /* arn1: en art med bare kamparenaen i c3/ (G3C.arn) får fila og arenaens 3D-scene hentet mens introen går. */
  const arn0 = B.tr.wild && !B.tr.dk && !calm() && typeof G3C !== 'undefined' && G3C.arn && G3D.can() && G3C.arn(B.tr.leg) ? G3C.load(B.tr.leg).then(() => G3D.has('c3:' + B.tr.leg + 'a') ? G3D.ready('c3:' + B.tr.leg + 'a') : 0).catch(() => 0) : null;
  /* vs1: alt kampen venter på, samlet: pakken, de to første bildene (høyst 2 s) og arenaen (høyst 3 s). Fristene teller fra introen begynner å vente på det. */
  let rdy = null; const ready = () => rdy || (rdy = Promise.all([prep, bwCap(pre, 2000), bwCap(arn0, 3000), bwCap(tarn0, 3000)]));
  /* Et raid: hodetelefonkortet først (hpCard; bare når introen er i 3D, hpOn), mens kampen gjøres klar bak det, og så introen. */
  if (B.tr.wild) { const pw = Promise.race([prep, new Promise(r => setTimeout(r, 2500))]); if (hpOn(B)) { await hpCard(B); if (BT.B !== B) return; } await pw; if (BT.B !== B) return; await legendIntro(B); if (BT.B === B) { celPower(B); azPower(B); } }   /* stor9 */
  else {
    await PACK.introPrep(B); if (BT.B !== B) return;
    /* De to helt spesielle har sin egen film før oppstillingen. */
    const filmed = B.tr.film && B.mode !== 'fac' ? await bossFilm(B) : false; if (BT.B !== B) return;
    await bossIntro(B, B.tr.boss ? { filmed, until: ready } : { quick: 1, until: ready });
  }
  await ready();   /* arn1 og tarn1: arenaen fra c3/ er klar (høyst 3 s); vs1: introen har ventet på det samme */
  if (BT.B !== B) return;
  drawBattle(); drawMenu(); packHint(); dkStart(B); kyArm(B);
  try { if (B.raid && B.tr.leg === 150 && !B.tr.dk && !calm() && typeof G3C !== 'undefined' && G3D.can() && G3C.hasDk() && (B.mode === 'lab' || !hasDark())) G3C.load(150).then(() => G3D.warm('c3:dk150')).catch(() => {}); } catch (_) {}   /* Shadow Mewtwos filer hentes mens kampen mot Mewtwo går (bygges i darkRise) */
  if (BT.arena && B.tr.wild) paintSprite('foe', 'ace pre');
  await bwait(350);
  await say(B.tr.wild ? (/^The /.test(B.tr.title) ? `${B.tr.n}, ${B.tr.title.replace(/^The /, 'the ')}, appeared!` : who(B.tr) === B.tr.n ? `${B.tr.n} appeared!` : `The ${B.tr.title.replace(' Pokémon', '').toLowerCase()} ${B.tr.n} appeared!`) : `${who(B.tr)} wants to battle!`);
  if (BT.B !== B || !$('#arena')) return;
  if ($('#trn')) $('#trn').classList.add('out');
  await playOne(B, { t: 'send', side: 'foe', i: 0, hp: B.foe[0].hp, st: '', txt: `${B.tr.n} sent out ${B.foe[0].name}!` });
  if (BT.B !== B || !$('#arena')) return;
  await playOne(B, { t: 'send', side: 'me', i: 0, hp: B.me[0].hp, st: '', txt: `Go! ${B.me[0].name}!` });
  if (BT.B !== B || !$('#arena')) return;
  /* Egenskapene til de to som står inne (Intimidate, Pressure, været …) slår inn før første runde. */
  for (const e of startAbil(B)) { if (BT.B !== B || !$('#arena')) return; await playOne(B, e); }
  if (BT.B !== B || !$('#arena')) return;
  if (B.raid && raidDom(B.tr)) { await say(`${B.tr.n}'s domain: ${raidDom(B.tr).n}!`); if (BT.B !== B || !$('#arena')) return; }
  if (B.over) return endBattle();
  BT.busy = false; setText(`What will ${B.me[B.a].name} do?`); drawMenu();
}
/* SEIERSLÅTA (steg 1c.5, Jazz 16.11): «Hall of Fame» spilles når en hel modus er vunnet, og bare da, så den beholder tyngden: ligarunden
   (mesteren i finalen), finalen i World Tournament, og et nytt symbol eller hele løpet i Battle Frontier. Kamplåta toner ut på under et
   sekund, seiersfanfaren er broen, og låta kommer inn rett etter (FAMEAT). Fra pakken er det låta i «special» med Hall of Fame i tittelen
   (52 s, spilles én gang); uten pakken den innebygde «fame» (music.js). Den spiller ut av seg selv, og en ny kamp tar over som vanlig. */
const FAMEAT = 950;
const fameWin = res => !!res && !!res.win && (res.mode === 'league' ? !!res.lapDone : res.mode === 'pwt' ? !!res.done : res.mode === 'fac' ? !!(res.sym || res.done) : res.mode === 'wk' ? !!res.sym : res.mode === 'gd' ? !!res.badge : false);
function fameSong(res) {
  const f = PACK.special(/Hall of Fame/); if (f) PACK.cue(f);
  /* pks20 (Jazz 9.12): låta toner ut når resultatskjermen (.hof) er borte, med mindre en ny kamp har tatt over. */
  clearInterval(fameSong.w); const w0 = Date.now(); fameSong.w = setInterval(() => { if (Date.now() - w0 < 1500) return; const nb2 = BT.B && !BT.B.over; if (nb2 || !document.querySelector('#ov .hof') || Date.now() - w0 > 90000) { clearInterval(fameSong.w); if (!nb2 && Date.now() - w0 <= 90000) stopMusic(0.8); } }, 300);
  setTimeout(() => { if (BT.res !== res || BT.B && !BT.B.over) return; if (f) PACK.music(f, { loop: false, fade: 0.5, from: 0.35, out: 0.2 }).then(ok => { if (!ok && BT.res === res) music('fame', { fade: 0.4, from: 0.3 }); }); else music('fame', { fade: 0.4, from: 0.3 }); }, FAMEAT);
}
const fameHead = res => res.mode === 'gd' ? 'GYM BADGE' : res.mode === 'wk' ? (res.sym === 2 ? 'GOLD SYMBOL' : 'SILVER SYMBOL') : res.mode === 'fac' ? (res.done ? 'FIRST LIGHT' : 'NEW SIGIL') : 'CHAMPION';
function endBattle() {
  /* Kampmusikken klinger ut over et par sekunder i stedet for å stoppe: først dukker den, så seierslyden slipper til. */
  const B = BT.B; BT.busy = false; clearTimeout(BT.dkTm); BT.dkB = null; clearTimeout(BT.kyTm);
  if (B.mode !== 'lab') liveEnd();
  clearInterval(BT.goldT); FX.show(null); if (BT.air) { BT.air(); BT.air = null; }
  const res = BT.res = B.mode === 'wk' ? finishWeek(B) : B.mode === 'fac' ? finishFactory(B) : B.mode === 'lab' ? finishLab(B) : B.mode === 'raid' ? (B.pkr ? finishPraid(B) : finishRaid(B)) : B.mode === 'pwt' ? finishPwt(B) : B.mode === 'gd' ? finishGd(B) : finishLeague(B);
  if (jOn() && B.mode !== 'raid' && B.mode !== 'lab' && !(S.jx || {}).b) { (S.jx = S.jx || {}).b = 1; jRaid(); }
  /* En hel modus er vunnet: kamplåta toner kort ut, og seierslåta tar over etter fanfaren (fameSong). Ellers klinger den ut som før. */
  res.fame = fameWin(res) ? 1 : 0; stopMusic(res.fame ? 0.9 : 2.6); if (res.fame) fameSong(res);
  BT.tp = null; BT.tg = null; BT.fs = null;
  if (res.dark && $('#arena')) return darkRise(B);
  if (res.win && !res.cau && $('#arena')) return winHold(B, res);   /* vin1 */
  if (res.win) BSFX.win(); else BSFX.lose();
  /* Raidet er vunnet: ballen lukker seg rundt den (show.js), og så kommer oppsummeringen. */
  if (res.cau && typeof raidCaught === 'function') return raidCaught(B, res);
  overview();
}
/* vin1 (polish 15.12): SEIERSØYEBLIKKET. Før ble kampen byttet ut med resultatet rundt 0,3 s etter «… fainted!». Nå står kampen et knapt sekund med
   «You defeated …!» mens seierslyden spiller (pakkens 'done' når ingen fanfare eller rekordlyd kommer etter, ellers den korte innebygde), og så kommer
   resultatet. Et trykk hopper over (BT.tap, som teksten ellers). Et fanget raid (raidCaught), Shadow Mewtwo (darkRise) og et tap går videre som før. */
async function winHold(B, res) {
  BT.busy = true; const mn = $('#bmenu'); if (mn) mn.innerHTML = '';
  if (!(!res.fame && !(res.rec || []).length && PACK.sys && PACK.sys('done'))) BSFX.win();
  setText(`You defeated ${B.tr.wild ? B.tr.n : who(B.tr)}!`);
  await new Promise(r => { const id = setTimeout(r, 900); BT.tap = () => { clearTimeout(id); r(); }; }); BT.tap = null;
  BT.busy = false; if (BT.B !== B || BT.res !== res || !$('#arena')) return;
  overview();
}
/* ---------- En kamp som ble forlatt ----------
   liveGate kalles ved oppstart. Er det en kamp i gang på denne enheten, er det bare to veier videre: fortsette der den var, eller gi opp (som er et tap). */
const LIVEN = { league: 'League battle', fac: 'Nightfall battle', pwt: 'cup match', raid: 'raid', wk: 'expedition battle', gd: 'Gym defense' };
function liveGate() {
  if (!S.started || !S.live || !liveMine()) return false;
  const B = liveLoad(), L = S.live;
  if (!B) {
    const w = liveLoss(); render();
    ov(`<div class="mid"><div><h1 class="big">You left a battle.</h1><p class="mut" style="margin-top:10px">The ${esc(w)}${L.n ? ' against ' + esc(L.n) : ''} was not finished, and it could not be brought back. It counts as a loss.</p></div></div>
      <div class="acts"><button type="button" class="btn pri" data-a="home">Continue</button></div>`, 'tint', 'var(--red)');
    return true;
  }
  BT.live = B;
  const f = B.foe[B.b], m = B.me[B.a], left = t => t.filter(x => x.hp > 0).length;
  ov(`<div class="mid"><div><div class="evr-k" style="color:var(--gold)">Battle in progress</div><h1 class="big" style="margin-top:6px">${esc(who(B.tr))}</h1><p class="mut" style="margin-top:8px">You left in the middle of this ${LIVEN[B.mode] || 'battle'}. It is saved after every turn and goes on where it was.</p></div>
      <div class="card stack" style="width:100%"><div class="row" style="justify-content:space-between"><span class="row" style="gap:10px">${spr(m.id, { it: m.item, sh: m.sh, mega: m.mega, s: '44px' })}<span><b>${esc(m.name)}</b><br><span class="sm tn">${left(B.me)} of ${B.me.length} left</span></span></span><span class="sm">turn ${B.turn}</span><span class="row" style="gap:10px;text-align:right"><span><b>${esc(f.name)}</b><br><span class="sm tn">${left(B.foe)} of ${B.foe.length} left</span></span>${spr(f.id, { sh: f.sh, mega: f.mega, s: '44px' })}</span></div></div></div>
    <div class="acts"><button type="button" class="btn gold" data-a="lresume">Continue the battle</button></div>
    <button type="button" class="btn wide nf" data-a="lgive">Give up · counts as a loss</button>`, 'tint', `var(--t${B.tr.ty})`);
  return true;
}
function liveOther() {
  const L = S.live;
  openSheet(`<h2 class="h" style="margin-top:0">A battle is in progress</h2><p class="sm">You started a ${LIVEN[L.m] || 'battle'}${L.n ? ' against ' + esc(L.n) : ''} on another device, and it is not finished. Finish it there first.</p><p class="sm" style="margin-top:8px">If that is not possible, you can give it up here. It then counts as a loss.</p>
    <button type="button" class="btn wide danger" data-a="lgiveo" style="margin-top:12px">Give it up · counts as a loss</button><button type="button" class="btn wide" data-a="close">Close</button>`);
}
/* Tegner kampen slik den sto: de to som er inne, HP, vær og raseri. Ingen intro, og ingen ny utsendelse. */
async function resumeBattle(B) {
  if (B.dbl) return (typeof dblResume === 'function' ? Promise.resolve() : dblLoad()).then(() => dblResume(B), () => toast('The battle could not be loaded. Check the connection and try again.'));   /* lgd1 */
  BT.B = B; BT.menu = 'main'; BT.res = null; BT.ty = 0; BT.busy = true; BT.live = null; BT.mvNext = 0;
  const vis = s => { const i = s === 'me' ? B.a : B.b, b = (s === 'me' ? B.me : B.foe)[i]; return { i, hp: b.hp, st: b.status }; };
  BT.v = { me: vis('me'), foe: vis('foe') };
  ov('<div class="mid"><p class="mut">Back to the battle…</p></div>', 'battle');
  try { await Promise.race([PACK.prep(B), new Promise(r => setTimeout(r, 4000))]); } catch (_) {}
  if (BT.B !== B) return;
  drawBattle(); drawMenu(); packHint();
  if ($('#trn')) $('#trn').classList.add('out');
  for (const side of ['foe', 'me']) { const b = teamOf(side)[BT.v[side].i], sp = $('#s-' + side); if (b.hp > 0) { paintSprite(side, b.v && b.v.away ? 'away' : ''); if (b.v && b.v.sub && sp) sp.classList.add('subd'); paintBox(side); } }
  const ar = $('#arena'); if (B.wx && B.wx.k) ar.dataset.wx = B.wx.k;
  if (B.rage) { ar.classList.add('raging'); if (BT.airO) BT.airO.k = 1.5; }
  if (B.sin) { dkLook(B); setTimeout(() => { if (BT.B === B && $('#arena')) dkLook(B); }, 600); }
  battleMusic(B);
  await bwait(350); if (BT.B !== B || !$('#arena')) return;
  if (B.over) return endBattle();
  BT.busy = false; setText(B.need ? 'Choose your next Pokémon.' : `What will ${B.me[B.a].name} do?`); BT.menu = 'main'; drawMenu();
  /* Sto en tvungen runde for tur (lading eller hvile), går den av seg selv som ellers. */
  if (!B.need) { const a = autoAct(B); if (a) { BT.busy = true; await bwait(400); if (BT.B === B) playEv(runTurn(B, a)); } }
}
/* Mewtwo er slått, men reiser seg som Dark Mewtwo (finishRaid): en kort overgang på banen, og så runde to. Det er en helt ny kamp, så laget er friskt,
   og filmen til Dark Mewtwo spilles først, som ved et vanlig raid. */
const dk3Warm = () => G3C.load(150).then(() => G3D.ready('c3:dk150')).then(() => true, () => false);
/* SHADOW MEWTWO: FILMEN TAR OVER VED KO-ET (sm6e, mandag 1.12; oppdrag §5.2.1, KORT §7 «Fra kamp til film»). Når Mewtwo faller og skyggen reiser seg (som finishRaid og
   finishLab avgjør: raidet mot Mewtwo uten en Shadow Mewtwo fra før, eller Sandbox), og filmen i 3D er klar, står spriten, og filmen starter i kampkameraet der han segner med
   spillets eget fall (def.mus.j2f), i stedet for at spriten synker og filmen starter på kortet. G3D.alt[150] med 'gfall', 'fm' eller 'gammel': som før (v108).
   sm25 (kontrollen bør 1): bare når kampen er vunnet (B.over er satt før hendelsene spilles) og skyggen reiser seg: Sandbox, eller raidet mot Mewtwo i S.raid uten pakke-raid (B.pkr). */
const dkFallTo = B => !!B && !!B.raid && !!B.tr && B.tr.leg === 150 && !B.tr.dk && B.over === 'win' && (B.mode === 'lab' || (B.mode === 'raid' && !B.pkr && !!S.raid && S.raid.id === 150 && !S.raid.dk && !hasDark())) && !calm() && typeof G3C !== 'undefined' && G3D.can() && G3C.hasDk()
  && !/(^|[^a-z])(fm|gammel|gfall)([^a-z]|$)/.test(String((G3D.alt && G3D.alt[150]) || ''));   /* scenen bygges ved KO-et (dk3Warm i playOne), ikke under kampen */
async function darkRise(B) {
  const ar = $('#arena'), ok = () => BT.B === B && !!$('#arena');
  BT.busy = true;
  /* I 3D (steg 3.2): én sammenhengende film fra Mewtwo faller til kampen, uten tekstbokser imellom. Filmen hentes mens kampen mot Mewtwo går (dk3Warm). */
  if (!calm() && typeof G3C !== 'undefined' && G3D.can() && G3C.hasDk()) { await Promise.race([dk3Warm(), new Promise(r => setTimeout(r, G3D.isReady('c3:dk150') ? 50 : 9000))]); if (!ok()) return;
    if (G3D.isReady('c3:dk150')) { BT.busy = false; const nb = raidBattle(BT.lead, B.mode === 'lab' ? 'dk' : undefined), f0 = B.foe[0], r = BT.res || {};
      /* j2d: kampen mot Mewtwo var i 2D (til 4.6), så filmen starter på kortet. Nivået er Mewtwos, XP og mynter det raidet ga (Sandbox gir ingen: filmens egne tall). rise: hodetelefonkortet er alt vist. */
      nb.dk3 = Object.assign({ j2d: BT.arena && G3D.isReady('c3:150a') && G3C.has(150) && !calm() ? 0 : 1, fall: B.dkf ? 1 : 0, mlv: f0 && f0.lv }, B.mode === 'raid' ? { xp: (r.ups || []).reduce((s, u) => s + (u.xp || 0), 0), coins: r.coins || 0 } : {}); nb.rise = 1; return startBattle(nb); } }
  if (B.dkf) { const sp = $('#s-foe'); if (sp) sp.classList.add('faint'); }   /* sm6e: filmen kom ikke likevel: spriten synker som før */
  await bwait(600); if (!ok()) return;
  await say(BT.res && BT.res.mew ? 'Mewtwo is beaten, and it is yours…' : 'Mewtwo is beaten…'); if (!ok()) return;
  BSFX.dread(); buzz([40, 60, 40, 60, 200]); shake(1100, 3); ar.classList.add('dkrise');
  await Promise.all([say('…but its shadow stays behind, and it is rising!'), new Promise(r => setTimeout(r, 1400))]); if (!ok()) return;
  await say('Your team is restored. This is not over.'); if (!ok()) return;
  const B2 = raidBattle(BT.lead, B.mode === 'lab' ? 'dk' : undefined); B2.rise = 1;   /* midt i raidet: hodetelefonkortet er alt vist (hpOn) */
  BT.busy = false; startBattle(B2);
}

/* ---------- Etter kampen ---------- */
const encLine = res => res.encs.length ? `<div class="row" style="justify-content:space-between"><span>Encounters</span><b>${res.encs.length} waiting in the grass${res.encs.some(e => e.t >= 4) ? ' · legendary' : res.encs.some(e => e.t >= 3) ? ' · epic' : ''}</b></div>` : '';
const tyEl = x => mTypes(x).filter(t => t >= 0).map(t => `<span class="ty" style="background:var(--t${t})">${TYN[t]}</span>`).join(' ');
const monCard = (x, a, k, on, tag) => `<button type="button" data-a="${a}" data-k="${k}" aria-pressed="${!!on}" class="${x.mega ? 'mega' : ''}" style="--tc:var(--t${mTypes(x)[0]})">${tag ? `<span class="trd-tag">${tag}</span>` : ''}${spr(x.id, { ani: 1, mega: x.mega, sh: x.sh })}<b>${x.sh ? 'Shiny ' : ''}${esc(mName(x))}</b><span class="sm tn">Lv ${x.lv}${x.iv ? ' · ' + judge(x).t : ''}</span><span class="row" style="gap:4px;justify-content:center;flex-wrap:wrap">${tyEl(x)}</span>${x.mv ? `<span class="mvl">${x.mv.map(i => esc(MOVES[i][0])).join(' · ')}</span>` : ''}</button>`;
/* Premien for en klar runde i Battle Frontier: behold én av de fire du leide. Brukes på resultatskjermen og fra forsiden (hvis valget ble utsatt). */
function keepCard(sheet) {
  const kl = facKeepList(); if (!kl.length) return '';
  return `<div class="${sheet ? 'stack' : 'card stack'}"><div class="row" style="justify-content:space-between"><b>Keep one of your rentals</b><span class="sm tn">act reward</span></div><p class="sm">You cleared the act. One of the ${kl.length < 4 ? 'rentals' : 'four'} you rented can join your own Pokémon, at Lv ${kl[0].lv} and in the form that level allows.${kl.length < 4 ? ' The legend was on loan and has gone back.' : ''}</p>
    <div class="rent">${kl.map((x, i) => monCard({ id: x.id, lv: x.lv, iv: x.iv, nat: x.nat, sh: x.sh }, 'fkeep', i)).join('')}</div>
    <button type="button" class="btn wide" data-a="fkeepno">No thanks</button></div>`;
}
/* BYTTET I LIGAEN (v86, Jazz 18.11: en kompis byttet bort sin shiny Electivire på nivå 54 med ett trykk ved et uhell). Tre trinn, og ingenting
   skjer før det er bekreftet: 1) velg en av deres (tpick) · 2) velg hvem fra laget som går (tsel, BT.tg; kortene er merket, og trykket tar ikke
   byttet) · 3) byttet side om side, hva du mister (shiny, legendarisk, partneren, nivåer, trening, gjenstanden), og «Trade away» (tgive).
   En shiny, en legendarisk eller partneren krever to trykk på knappen (tradeDear). «Back» går ett trinn tilbake (tback). */
const tradeDear = m => !!m && (!!m.sh || isLeg(m.id) || S.party[0] === m.u);
const tradeTag = m => S.party[0] === m.u ? 'Partner' : isLeg(m.id) ? 'Legendary' : '';
function tradeLines(m, x) {
  const out = [];
  if (m.sh) out.push(tl('It is shiny, and shinies are rare.'));
  if (isLeg(m.id)) out.push(tl('It is legendary.'));
  if (S.party[0] === m.u) out.push(tl('It is your partner: {x} takes its place.', { x: D(x.id)[0] }));
  if (m.lv > x.lv) out.push(tl('It is {n} levels above the one you get.', { n: m.lv - x.lv }));
  if ((m.ev || []).some(v => v > 0) || (m.ht || []).some(Boolean)) out.push(tl('Its training leaves with it.'));
  if (heldOf(m)) out.push(tl('The {it} it holds goes back to your bag.', { it: heldOf(m).n }));
  if (m.ms && !isLeg(m.id) && megaOpts(m.id).includes(m.ms)) out.push(tl('Its Mega Stone goes back to your bag.'));
  return out;
}
function tradeCard(res, tr) {
  const x = BT.tp == null ? null : res.trade[BT.tp], mine = x && BT.tg != null && S.party.includes(BT.tg) ? monBy(BT.tg) : null;
  if (!x) return `<div class="card stack trd"><b>${esc(tr.n)} offers a trade</b><p class="sm">${tl('You get one of these.')} <b class="trd-q">${tl('One of your team leaves you for good in return.')}</b> ${tl('Or keep your team and get an extra encounter instead.')}</p>
      <div class="rent">${res.trade.map((y, i) => monCard(y, 'tpick', i)).join('')}</div>
      <button type="button" class="btn wide" data-a="tskip">Keep my team · extra encounter</button></div>`;
  if (!mine) return `<div class="card stack trd"><b>${esc(tr.n)} offers a trade</b><div class="trd-get">${spr(x.id, { s: '40px' })}<span class="sp"><span class="sm">${tl('You get')}</span> <b>${esc(D(x.id)[0])}</b> <span class="sm tn">Lv ${x.lv}</span></span></div>
      <p class="sm"><b class="trd-q">${tl('Who leaves your team for it?')}</b> ${tl('Tap one to see the trade. Nothing happens before you confirm.')}</p>
      <div class="rent give">${S.party.map(monBy).filter(Boolean).map(m => monCard(m, 'tsel', m.u, false, tradeTag(m))).join('')}</div>
      <button type="button" class="btn wide" data-a="tback">Back</button></div>`;
  const nm = esc(mName(mine)), side = (m, giv) => `<div class="trd-s${giv ? ' give' : ''}"><span class="sm">${giv ? tl('You give') : tl('You get')}</span>${spr(m.id, { ani: 1, sh: m.sh, mega: m.mega, s: '72px' })}<b>${m.sh ? 'Shiny ' : ''}${esc(mName(m))}</b><span class="sm tn">Lv ${m.lv}${m.iv ? ' · ' + judge(m).t : ''}</span></div>`;
  const ls = tradeLines(mine, x);
  return `<div class="card stack trd"><b>Trade with ${esc(tr.n)}?</b>
      <div class="trd-vs">${side(mine, 1)}<span class="trd-ar">${icn('swap')}</span>${side(x, 0)}</div>
      <div class="trd-warn" role="note"><b>${esc(tl('{n} leaves you for good.', { n: mName(mine) }))}</b> ${tl('A trade cannot be undone.')}${ls.length ? `<ul>${ls.map(l => `<li>${esc(l)}</li>`).join('')}</ul>` : ''}</div>
      <button type="button" class="btn wide trd-go" data-a="tgive" data-k="${mine.u}"${tradeDear(mine) ? ' data-dear="1"' : ''}>Trade away ${nm}</button>
      <button type="button" class="btn wide" data-a="tback">Back</button></div>`;
}
/* Etter hvert trinn står kortet for byttet øverst i bildet, så det nye trinnet synes (det kan ligge langt nede på resultatskjermen). */
const tradeShow = () => { const c = document.querySelector('#ov .trd'); if (c && c.scrollIntoView) c.scrollIntoView({ block: 'start', behavior: calm() ? 'auto' : 'smooth' }); };
/* Bildet til en gjenstand fra butikken (ball, stein, godteri), i samme form som i butikken. */
const itPic = (k, s) => !SHOP[k] ? '' : SHOP[k].img ? ballEl(k, s || '30px') : SHOP[k].ic === 'egg' ? '<span class="egg" style="transform:scale(.7)"></span>' : `<span class="${SHOP[k].ic}${k === 'mstone' ? ' mg' : ''}"></span>`;
/* RESULTATSKJERMEN (steg 1.9): ett sammendrag øverst (vant eller tapte, laget med XP-streker, myntene og det du fikk som ikoner), valgene som
   krever et svar (nytt angrep, bytte, behold en leie-Pokémon), hva som kommer nå, og knappene. Tallene per Pokémon og hver linje i premien
   ligger bak «Details» (BT.rdet). Belønningskortet for Cynthia og Ghetsis står som før. */
/* En premie som et lite ikon med antall: «2 × Great Ball» → ballen og ×2. Navnet står når det er få, og alltid i Details. */
function resItem(x, names) {
  const m = /^(\d+) × (.+)$/.exec(x), n = m ? +m[1] : 1, nm = m ? m[2] : x;
  const sk = Object.keys(SHOP).find(k => SHOP[k].n === nm), hk = sk ? '' : Object.keys(HELD).find(k => HELD[k].n === nm);
  const pic = sk ? itPic(sk, '24px') : hk ? heldEl(hk, '24px') : nm === 'Egg' ? '<span class="egg" style="transform:scale(.62)"></span>' : icn('gift');
  return `<span class="rs-it" title="${esc(x)}" aria-label="${esc(x)}"><span class="rs-ic">${pic}</span>${n > 1 ? `<b class="tn">×${n}</b>` : ''}${names ? `<span class="rs-nm">${esc(nm)}</span>` : ''}</span>`;
}
/* Premiene som er verdt en egen linje i sammendraget (resten av res.perks forklarer bare hvorfor tallet ble som det ble). */
const resHi = res => (res.perks || []).filter(x => /^(A rare prize|You found|Champion of|You earned|You beat the challenger|You unmasked|A legendary raid)/.test(x));
function overview() {
  tapLock(TAPRES);   /* rett etter et hopp forbi tekst tar resultatskjermen ikke trykk på en liten stund (tskip2) */
  const B = BT.B, res = BT.res, tr = B.tr, fac = res.mode === 'fac', gd = res.mode === 'gd', lab = res.mode === 'lab', raid = res.mode === 'raid', cup = res.mode === 'pwt', first = !res.shown, nm = esc(tr.wild ? tr.n : who(tr));
  if (first) BT.rdet = 0;
  /* Laget: XP-linja fylles opp etter kampen, og nye nivåer og angrep vises her. */
  /* I ligaen og raidet er det de som kjempet. I Frontier og turneringen er det ditt eget lag som får XP for seieren (leie-Pokémonene er ikke dine). */
  const own = fac || cup || gd, rows = lab ? [] : own ? (gd ? res.ups.map(x => monBy(x.u)) : S.party.map(monBy)).filter(m => m && res.ups.some(x => x.u === m.u)).map(m => ({ src: m, id: m.id, sh: m.sh, mega: m.mega, name: mName(m), hp: 1 })) : raid && !res.ups.length ? [] : B.me;
  const st0 = b => { const m = b.src, u = res.ups.find(x => x.u === m.u), l = first && u ? u.l0 : m.lv, x = first && u ? u.x0 : m.xp; return { m, u, l, f: Math.max(0, Math.min(1, (x - xpAt(l)) / (xpAt(l + 1) - xpAt(l)))), up: !!(u && u.l1 > u.l0) }; };
  const any = rows.some(b => res.ups.some(x => x.u === b.src.u));
  /* XP-stripa i sammendraget: én strek per Pokémon, under bildet på scenen (eller med et lite bilde når det er ditt eget lag som får XP-en). */
  const strip = !any ? '' : `<div class="hof-xp${own ? ' own' : ''}" style="--n:${rows.length}">${rows.map(b => { const q = st0(b); return `<span data-xs="${q.m.u}" class="${q.up && !first ? 'lvup' : ''}${q.u ? '' : ' no'}">${own ? spr(b.id, { sh: b.sh, mega: b.mega, s: '30px' }) : ''}<i class="xpbar"><i style="width:${Math.round(q.f * 100)}%"></i></i><em class="tn">${q.up && !first ? q.u.l1 : q.l}</em></span>`; }).join('')}</div>${own ? `<p class="hof-xl">${tl('XP for your own team')}</p>` : ''}`;
  const team = !rows.length ? '' : `<div class="card stack">${own ? '<div class="lab">XP for your own team</div>' : ''}${rows.map(b => {
    const q = st0(b), m = q.m, u = q.u;
    return `<div class="hofr${q.up && !first ? ' lvup' : ''}" data-row="${m.u}">${spr(b.id, { sh: b.sh, mega: b.mega, s: '48px' })}<div class="sp"><div class="row" style="justify-content:space-between"><b>${esc(b.name)}</b><b class="sm tn lvt">${q.up && !first ? `Lv ${u.l0} → ${u.l1}` : 'Lv ' + q.l}</b></div>
      <div class="xpbar" style="margin-top:6px;height:6px"><i style="width:${Math.round(q.f * 100)}%"></i></div>
      <div class="sm tn" style="margin-top:4px">${u ? '+' + nb(u.xp) + ' XP' : 'No XP this time'}${b.hp <= 0 ? ' · fainted' : ''}${u && (u.learned || []).length ? ' · learned ' + esc(u.learned.join(', ')) : ''}</div></div></div>`; }).join('')}</div>`;
  /* Nye angrep som venter på et svar: alltid synlige. */
  const want = (lab ? [] : S.party.map(monBy).filter(m => m && (m.nm || []).length && (rows.some(b => b.src.u === m.u) || res.ups.some(x => x.u === m.u))));
  const learn = want.length ? `<div class="card stack rs-learn">${want.map(m => `<button type="button" class="newmv" data-a="blearn" data-u="${m.u}">${spr(m.id, { sh: m.sh, mega: m.mega, s: '34px' })}<span class="sm sp" style="color:var(--ink)"><b>${esc(mName(m))}</b> wants to learn <b>${esc(MOVES[m.nm[0]][0])}</b>${m.nm.length > 1 ? ' +' + (m.nm.length - 1) : ''}</span><span class="bang">!</span></button>`).join('')}</div>` : '';
  const learned = rows.map(b => { const u = res.ups.find(x => x.u === b.src.u); return u && (u.learned || []).length ? `${esc(b.name)} learned ${esc(u.learned.join(', '))}` : ''; }).filter(Boolean);
  /* Cynthia og Ghetsis: det de gir, i et eget kort over resten (res.sp, se finishLeague). Det legendariske er raid med ett forsøk (P.lr = hvor mange, cg1). */
  /* Mesterens ess (bel2): kortet over resten, som Cynthia sitt. */
  const AC = res.ace, acec = AC ? `<div class="card spw ace" style="--cc:${tr.cc || 'var(--gold)'}"><div class="sm">${esc(tr.cn || 'Champion')}</div><b class="spw-h">${esc(AC.by)}'s ace is yours</b>
      <div class="spw-r"><span class="spw-i">${spr(AC.id, { sh: AC.sh, ani: 1, s: '64px' })}</span><span class="sp"><b>${esc(D(AC.id)[0])}${AC.raid ? '' : ' · Lv ' + AC.lv}</b><span class="sm tn">${AC.raid ? 'a legendary raid · one attempt' : `fully trained · IVs 31${AC.item && HELD[AC.item] ? ' · ' + esc(HELD[AC.item].n) : ''}`}</span><span class="sm tn">From ${esc(AC.by)}</span></span></div></div>` : '';
  const P = res.sp, spRow = (pic, b, s) => `<div class="spw-r"><span class="spw-i">${pic}</span><span class="sp"><b>${b}</b>${s ? `<span class="sm tn">${s}</span>` : ''}</span></div>`;
  const spc = P ? `<div class="card spw" style="--cc:${P.cc || 'var(--gold)'}"><div class="sm">${esc(P.cn || 'The greatest')}</div><b class="spw-h">${esc(P.n)} is beaten</b>
      ${spRow('<span class="coin"><i></i></span>', 'Double coins', '+' + nb(P.extra) + ' on top of the win')}${P.sig ? spRow(spr(P.sig, { sh: 1, s: '40px' }), 'A shiny ' + esc(D(P.sig)[0]), 'waiting in your encounters · shinies are stronger') : ''}
      ${P.lr ? spRow('<span class="raid-sp qm"><i>?</i></span>', P.lr === 1 ? 'A legendary raid' : P.lr === 2 ? 'Two legendary raids' : P.lr + ' legendary raids', (P.lr === 1 ? 'one attempt' : 'one attempt each') + ' · who it is shows when you face it') : spRow('<span class="raid-sp qm"><i>?</i></span>', 'A legendary encounter', 'who it is shows when you meet it')}${spRow(itPic('candy'), P.candy + ' Rare Candy', '')}${spRow(itPic('mstone'), 'A Mega Stone', '')}
      ${P.first ? spRow(itPic('master'), 'A Master Ball', 'the first time you beat ' + esc(P.n)) : ''}</div>` : '';
  const bonus = `×${B.sm} study bonus${B.boost.mode === (fac ? 'factory' : 'league') ? ' · today\'s bonus' : ''}`;
  /* Sammendraget av premien: myntene store, så ikonene. */
  const encW = res.encs.some(e => e.t >= 4) ? 'legendary' : res.encs.some(e => e.t >= 3) ? 'epic' : '', hi = resHi(res), caught = res.cau && monBy(res.cau.u);
  const chips = (res.items.length > 5 ? res.items.slice(0, 4) : res.items).map(x => resItem(x, res.items.length <= 2)).join('') + (res.items.length > 5 ? `<span class="rs-it more"><b class="tn">+${res.items.length - 4}</b></span>` : '')
    + (res.encs.length ? `<span class="rs-it enc${encW ? ' ' + encW : ''}" title="Encounters waiting in the grass" aria-label="${res.encs.length} encounters waiting in the grass${encW ? ', one ' + encW : ''}"><span class="rs-ic">${icn('grass')}</span><b class="tn">${res.encs.length}</b>${encW ? `<span class="rs-nm">${encW}</span>` : res.items.length <= 2 ? '<span class="rs-nm">in the grass</span>' : ''}</span>` : '');
  const sum = res.win && !lab ? `<div class="rs"><div class="rs-c">${res.coins > 0 ? `<span class="coin rs-coin"><i></i><b class="tn" id="rs-coin" data-n="${res.coins}">${first && !calm() ? '0' : nb(res.coins)}</b></span><span class="pill tn">${bonus}</span>` : ''}</div>
      ${chips ? `<div class="rs-l">${chips}</div>` : ''}${caught ? `<p class="rs-hi">Caught ${esc(mName(caught))}${res.cau.isNew ? ' · new species' : ''}</p>` : ''}${res.got ? `<p class="rs-hi">Traded for ${esc(res.got)}</p>` : ''}${hi.map(x => `<p class="rs-hi">${esc(x)}</p>`).join('')}${learned.map(x => `<p class="rs-hi lv">${x}</p>`).join('')}</div>` : '';
  /* Alt i premien, linje for linje (bak «Details»). */
  const rew = res.win && !lab ? `<div class="card stack"><div class="row" style="justify-content:space-between"><b>Rewards${tr.boss ? ' · ' + esc(tr.cn) : ''}</b><span class="pill tn">${bonus}</span></div>
      <div class="row" style="justify-content:space-between"><span>Coins</span>${coinEl(res.coins)}</div>
      ${res.items.map(x => `<div class="row" style="justify-content:space-between"><span>Item</span><b>${esc(x)}</b></div>`).join('')}${encLine(res)}
      ${res.got ? `<div class="row" style="justify-content:space-between"><span>Traded for</span><b>${esc(res.got)}</b></div>` : ''}${caught ? `<div class="row" style="justify-content:space-between"><span>Caught</span><b>${esc(mName(caught))}${res.cau.isNew ? ' · new species' : ''}</b></div>` : ''}${res.note && !raid ? `<p class="sm">${esc(res.note)}</p>` : ''}${(res.perks || []).map(x => `<p class="sm" style="color:var(--gold)">${esc(x)}</p>`).join('')}</div>` : '';
  /* Byttetilbud (ligaen) og bytte av leie-Pokémon (Frontier). */
  let extra = '';
  if (res.snag) extra = wkSnagCard(res);
  else if (res.pz && res.pz.length) extra = pzCard(res);
  else if (res.trade) extra = tradeCard(res, tr);
  else if (res.keep && S.fac.keep && S.fac.keep.length) {
    extra = keepCard();
  } else if (res.kept && monBy(res.kept)) {
    const km = monBy(res.kept); extra = `<div class="card stack"><div class="row" style="gap:12px;align-items:center">${spr(km.id, { sh: km.sh, s: '56px' })}<div class="sp"><div class="sm">Round reward</div><b>${esc(mName(km))} joined you</b><div class="sm tn">Lv ${km.lv} · ${judge(km).t} · it is in your box</div></div></div></div>`;
  } else if (res.swap) {
    extra = `<div class="card rs-swap"><div class="sp"><b>Swap one in?</b><div class="swprev">${res.swap.map(x => spr(x.id, { mega: x.mega, s: '38px' })).join('')}</div></div><button type="button" class="btn" data-a="swopen">Their team</button></div>`;
  }
  if (res.mode === 'fac') extra = (res.win ? fbStreak(res) : '') + nfEndEl(res) + extra;
  if (gd) extra = gdResEl(res) + extra;   /* gd1 */
  const L = S.lad, R = S.fac.run;
  const wk = res.mode === 'wk';
  const next = wk ? (!res.win ? tl('The expedition ends here. Everything you won on the way is yours.') : res.end ? tl('That was everything your tickets opened this week.') : tl('Back to the map: choose your next room.')) : raid ? esc(res.note) : cup ? (!res.win ? esc(res.note) : res.done ? `You won the ${esc(res.cup)}. A new cup opens after your next day of focus.` : `Next: the ${ROUNDN[res.r + 1].toLowerCase()} of the ${esc(res.cup)}. Your team is healed.`) : lab ? (B.exh ? 'Showcase battle: nothing was at stake, and your progress is untouched.' : 'Sandbox battle: no XP or rewards, and your League and Nightfall progress are untouched.')
    : fac ? (res.win ? (res.done ? `First light. You fought through the whole night: all ${FACEND} acts, ${res.streak} wins in a row. ${nfBack()}` : res.roundDone ? `${FACACT[res.round]} is cleared. ${FACACT[res.round + 1]} has stronger rentals and opponents.` : `Next: battle ${R.w + 1} of ${FACN}${R.w === FACN - 1 ? ' · the Warden' : ''}`) : `The night ends here, at a streak of ${res.streak}. ${res.sc ? `${FACNAME} is tough, so you get one extra run today.` : res.left ? 'You have one more run today.' : `${nfBack()}`}`)
    : gd ? gdNextTx(res)
    : res.chl && !res.win ? `The challenger moves on, and so does your lap: battle ${L.n + 1} of ${LAPN} is next. No attempt was used.`
    : res.win ? (res.lapDone ? `Lap cleared: that was today's lap. The next one opens on your next battle day.` : 'Next: ' + esc(leagueTag()) + (L.n >= LAPN - 1 ? ' · the final' : '')) : (res.left ? `You have one more attempt: ${esc(tr.n)} is still waiting.` : `The lap ends here, at battle ${(res.at || 0) + 1} of ${LAPN}. A new lap starts from battle 1 on your next battle day, and your team keeps the XP it earned.`);
  const open = lab ? true : raid ? false : cup ? !!pwtRun() : fac ? facOpen() && (!!R || !!res.left) : gd ? gdOpen() && (!!gdSt().run || !!res.left) : ladderOpen();
  /* Et tap uten XP har ingenting bak «Details»: da står det bare at ingen fikk XP. */
  const det = (any || rew ? team : '') + rew, dopen = !!BT.rdet;
  ov(`<div class="hof${res.win ? '' : ' lost'}${res.fame ? ' fame' : ''}">${res.fame && first && !calm() ? `<div class="fame-c" aria-hidden="true">${Array.from({ length: 14 }, (_, i) => `<i style="--x:${4 + (i * 37) % 92}%;--d:${(i % 7) * 0.13}s;--r:${(i * 53) % 360}deg;--k:${i % 3}"></i>`).join('')}</div>` : ''}<div class="hof-h"><span>${res.win ? (res.fame ? fameHead(res) : res.done ? (fac ? 'FIRST LIGHT' : 'CONQUERED') : 'VICTORY') : 'DEFEAT'}</span><span class="tn">${esc(battleTag(B))}</span></div>
      <div class="hof-stage">${B.me.map((b, i) => `<span style="--i:${i};--n:${B.me.length}" class="${b.hp <= 0 ? 'ko' : ''}">${spr(b.id, { ani: 1, sh: b.sh, mega: b.mega })}</span>`).join('')}</div>
      ${strip}<p class="hof-t">${res.win ? (res.cau ? `You beat ${nm}, and it is yours.` : `You beat ${nm}.`) : lab ? `${nm} won this time.` : cup ? `${nm} knocked you out of the cup.` : fac ? `${nm} stopped your run.` : `${nm} won this time.`}</p>${sum}</div>
    ${recEl(res)}${betResEl(res)}${rchResEl(res)}${acec}${spc}${learn}${divResEl(res)}${extra}${res.ring ? `<div class="card mgring"><div class="row" style="gap:12px;align-items:center"><span class="gem mg" style="width:34px;height:34px;flex:none"></span><div class="sp"><div class="sm">A Champion's gift</div><b style="font-size:19px">The Mega Ring</b><p class="sm" style="margin-top:4px">Give your Mega Stone to a Pokémon that has a Mega form, on its card. It can then Mega Evolve once a battle, from the move menu.</p></div></div></div>` : ''}
    <p class="rs-next">${next}</p>
    ${fac && res.pkn ? fbPkBox(res) : ''}
    <div class="acts">${wk ? (res.end ? '<button type="button" class="btn gold" data-a="wkend">The expedition</button>' : '<button type="button" class="btn gold" data-a="wkopen">Back to the map</button><button type="button" class="btn nf" data-a="home">Done</button>') : lab ? (B.exh ? '<button type="button" class="btn gold" data-a="show">Back to the showcase</button>' : isAdmin() ? '<button type="button" class="btn gold" data-a="lab">Back to the Sandbox</button>' : '') + '<button type="button" class="btn nf" data-a="home">Done</button>' : (res.win || res.left) && open ? `<button type="button" class="btn gold" data-a="${gd ? 'gdenter' : cup ? 'wenter' : fac && res.win && res.swap ? 'swopen' : fac ? 'fenter' : 'bpre'}">${gd ? (res.win ? (res.badge ? tl('Keep defending') : tl('Next challenger')) : tl('A new defense')) : cup ? 'Next round' : !res.win ? (fac ? 'Start a new run' : res.chl ? 'Next battle' : 'Rematch') : fac && res.roundDone ? (S.fac.run && S.fac.run.offer ? 'Pick new rentals' : 'Next act') : fac && res.swap ? tl('See their team') : 'Next battle'}</button><button type="button" class="btn nf" data-a="home">Done</button>` : '<button type="button" class="btn pri" data-a="home">Done</button>'}</div>
    ${SBX && !SBX.jp && !lab ? `<div class="row sbxacts">${fac && !res.win && SBX.fr && !(res.left && open) ? `<button type="button" class="btn sp gold" data-a="sbxagain">Act ${SBX.fr.r} again</button>` : ''}<button type="button" class="btn sp nf" data-a="lab">Sandbox</button></div>` : ''}
    ${det ? `<button type="button" class="rs-more" data-a="rdet" aria-expanded="${dopen}" aria-controls="rs-det"><span>Details</span>${icn('down')}</button><div class="rs-det stack" id="rs-det"${dopen ? '' : ' hidden'}>${det}</div>` : ''}`, 'tint ovtop', res.win ? 'var(--gold)' : 'var(--red)');
  if (first && (team || sum)) setTimeout(animXp, 500);
  if (first && (res.rec || []).length && !calm()) setTimeout(() => sfx.rank(), 700);   /* bel6: lyden til en ny rekord */
  res.shown = 1;
}
/* RAIDKISTENE (bel3): karakteren på resultatskjermen, arket med de ni kistene, og kortet på forsiden når det står valg igjen. */
const RCHC = ['#9aa3ad', '#6fa8ff', '#b48cff', 'var(--gold)'];
const rchIc = x => x.k === 'coins' ? '<span class="coin"><i></i></span>' : x.k === 'pack' ? `<span class="pk-ic" style="--pc:${PACKS.div.c}"><i></i></span>` : itPic(x.k, '30px');
const rchTx = x => x.k === 'coins' ? `${nb(x.n)} coins` : x.k === 'candy' ? `${x.n} Rare Candy` : x.k === 'pack' ? 'League Pack' : SHOP[x.k] ? SHOP[x.k].n : x.k;
const rchGradeEl = C => `<div class="rchh"><span class="rchg" style="--gc:${RCHC[C.g]}">${RCHL[C.g]}</span><span class="sp">${[['Won', 1], ['No one fainted', C.cr[0]], ['Nothing from the Bag', C.cr[1]], [`Under ${C.md} turns (${C.tn})`, C.cr[2]]].map(([t, v]) => `<span class="sm rchk${v ? ' on' : ''}">${icn(v ? 'check' : 'x')}${t}</span>`).join('')}</span></div>`;
function rchResEl(res) { const C = S.rch; if (!res.rch || !C) return ''; const l = rchLeft(); return `<div class="card rchr">${rchGradeEl(C)}<button type="button" class="btn gold wide" data-a="rch">${l ? `Open ${l === 1 ? 'a chest' : l + ' chests'}` : 'Your chests'}</button></div>`; }
const rchCard = () => { const l = rchLeft(); return l ? `<div class="card rchcd"><div class="dvrow"><span class="rchg sm" style="--gc:${RCHC[S.rch.g]}">${RCHL[S.rch.g]}</span><span class="sp"><b>Raid chests</b><span class="sm tn">${l === 1 ? 'One pick left' : l + ' picks left'}</span></span><button type="button" class="btn gold sm2" data-a="rch">Open</button></div></div>` : ''; };
function rchSheet(re) {
  const C = S.rch; if (!C) return; const l = rchLeft(), done = !l;
  const html = `<div class="shead"><div class="sp"><div class="pn">Raid chests${C.id ? ' · ' + esc(D(C.id)[0]) : ''}</div><div class="sm tn rch-n">${done ? 'All your picks are open' : `Pick ${l === 1 ? 'one more' : l}`}</div></div></div>
    ${rchGradeEl(C)}<div class="rch-g">${C.c.map((x, i) => { const op = C.o.includes(i), ms = done && !op; return `<button type="button" class="rch-c${op ? ' open' : ''}${ms ? ' miss' : ''}" data-a="rchp" data-k="${i}"${op || done ? ' disabled' : ''} aria-label="${op || ms ? rchTx(x) : 'A closed chest'}"><span class="bx"><i class="kh"></i></span><span class="ld"></span><span class="in">${op || ms ? rchIc(x) + `<b class="tn">${rchTx(x)}</b>` : ''}</span></button>`; }).join('')}</div>
    <p class="sm">${tl('The grade decides how many you open: C one, B two, A three, S four. What is inside was set when you won.')}</p>
    <div class="acts">${done ? '<button type="button" class="btn gold" data-a="rchdone">Done</button>' : '<button type="button" class="btn nf" data-a="close">Later</button>'}</div>`;
  re ? reSheet(html) : openSheet(html);
}
actReg({
  rch: () => rchSheet(),
  rchp: el => { const i = +el.dataset.k, x = rchPick(i); if (!x) return;
    const inn = el.querySelector('.in'); if (inn) inn.innerHTML = rchIc(x) + `<b class="tn">${rchTx(x)}</b>`; el.classList.add('open'); el.disabled = true; el.setAttribute('aria-label', rchTx(x));
    if (x.k === 'master') sfx.pkgold(); else if (x.k === 'coins') sfx.coin(); else sfx.got(); buzz(20);
    const l = rchLeft(), h = document.querySelector('#sheet .rch-n'); if (h) h.textContent = l ? `Pick ${l === 1 ? 'one more' : l}` : 'All your picks are open';
    if (!l) setTimeout(() => { if (document.querySelector('#sheet .rch-g')) rchSheet(1); }, 900); },
  rchdone: () => { S.rch = null; save(); closeSheet(); const b = document.querySelector('#ov .rchr [data-a="rch"]'); if (b) b.outerHTML = `<p class="sm tn" style="text-align:center">${tl('Your chests are open.')}</p>`; render(); }
});
/* SATS PÅ DEG SELV (bel4): knappen under kampknappen før finalen (eller satsen som står), arket med oddsene, og linja på resultatskjermen. */
const betRow = () => { const T = S.bet; if (T && T.k === betKey()) return `<p class="sm tn au bet-on">${icn('cup')}Your bet: ${nb(T.s)} at ×${T.m} on the final</p>`; return betCan() ? `<button type="button" class="btn wide nf bet-b" data-a="bet">${icn('cup')}Bet on yourself</button>` : ''; };
function betSheet() {
  const cap = () => Math.min(betCap(), S.coins), q0 = S.betq && S.betq.k === betKey() ? S.betq : null;
  const body = p => { const m = betOdds(p); if (!m) return `<div class="bet-o"><span class="bet-p"><b class="tn">${Math.round(p * 100)} %</b><small>your chance</small></span></div><p class="sm">${p > BETMAX ? tl('Too sure a thing for odds. Good luck in the final.') : tl('Too long a shot for odds. Train, and try another day.')}</p>`;
    const st = [0.1, 0.25, 0.5, 1].map(f => Math.max(10, Math.round(cap() * f / 10) * 10)).filter((x, i, a) => a.indexOf(x) === i);
    return `<div class="bet-o"><span class="bet-p"><b class="tn">${Math.round(p * 100)} %</b><small>your chance</small></span><span class="bet-p"><b class="tn">×${m}</b><small>pays</small></span></div>
      <p class="sm">${tl('Played')} ${BETN} ${tl('times with your team')}${betOwn() > 0 ? ' ' + tl('and your record in finals') : ''}. ${tl('Your first try at the final counts. At most one evening prize.')}</p>
      <div class="bet-s">${st.map(s => `<button type="button" class="btn" data-a="betgo" data-n="${s}"${s > S.coins ? ' disabled' : ''}><b class="tn">${nb(s)}</b><small>wins ${nb(Math.round(s * m))}</small></button>`).join('')}</div>`; };
  const html = p => `<div class="shead"><div class="sp"><div class="pn">Bet on yourself</div><div class="sm tn">The final of today's lap</div></div>${coinEl(S.coins)}</div><div id="betb">${p == null ? `<p class="sm bet-wait">${tl('Playing the final for the odds…')}</p>` : body(p)}</div><div class="acts"><button type="button" class="btn nf" data-a="close">Not this time</button></div>`;
  if (q0 && q0.p != null) return openSheet(html(q0.p));
  openSheet(html(null));
  const step = () => { if (!document.getElementById('betb')) return; const q = betSim(20); if (q.p != null) { save(); const b = document.getElementById('betb'); if (b) b.innerHTML = body(q.p); } else setTimeout(step, 0); };
  setTimeout(step, 80);
}
/* bet1: raden og arket for veddemålet i finalen i Nightfall ('fac'), Gym Leader ('gd') og turneringen ('pwt'); us = oppstillingen i turneringen. */
const betfRow = (m, us) => { if (!BETF || !BETFM[m]) return ''; const T = S.betf; if (T && T.md === m && T.k === betfKey(m, us)) return `<p class="sm tn au bet-on">${icn('cup')}Your bet: ${nb(T.s)} at ×${T.x} on the final</p>`;
  return betfCan(m, us) ? `<button type="button" class="btn wide nf bet-b" data-a="betf" data-m="${m}">${icn('cup')}Bet on yourself</button>` : ''; };
function betfSheet(m) {
  const us = m === 'pwt' ? (BT.wsel || []).slice() : null, cap = () => Math.min(BETFM[m].cap(), S.coins), k = betfKey(m, us), q0 = S.betfq && S.betfq.k === k ? S.betfq : null;
  const body = p => { const x = betOdds(p); if (!x) return `<div class="bet-o"><span class="bet-p"><b class="tn">${Math.round(p * 100)} %</b><small>your chance</small></span></div><p class="sm">${p > BETMAX ? tl('Too sure a thing for odds. Good luck in the final.') : tl('Too long a shot for odds. Train, and try another day.')}</p>`;
    const st = [0.1, 0.25, 0.5, 1].map(f => Math.max(10, Math.round(cap() * f / 10) * 10)).filter((v, i, a) => a.indexOf(v) === i);
    return `<div class="bet-o"><span class="bet-p"><b class="tn">${Math.round(p * 100)} %</b><small>your chance</small></span><span class="bet-p"><b class="tn">×${x}</b><small>pays</small></span></div>
      <p class="sm">${tl('Played')} ${BETN} ${tl('times with your team')}. ${tl('At most what the final pays.')}</p>
      <div class="bet-s">${st.map(s => `<button type="button" class="btn" data-a="betfgo" data-m="${m}" data-n="${s}"${s > S.coins ? ' disabled' : ''}><b class="tn">${nb(s)}</b><small>wins ${nb(Math.round(s * x))}</small></button>`).join('')}</div>`; };
  const html = p => `<div class="shead"><div class="sp"><div class="pn">Bet on yourself</div><div class="sm tn">${{ fac: 'The last night of Nightfall', gd: 'The challenger at the gym', pwt: 'The final of the cup' }[m]}</div></div>${coinEl(S.coins)}</div><div id="betb">${p == null ? `<p class="sm bet-wait">${tl('Playing the final for the odds…')}</p>` : body(p)}</div><div class="acts"><button type="button" class="btn nf" data-a="close">Not this time</button></div>`;
  if (q0 && q0.p != null) return openSheet(html(q0.p));
  openSheet(html(null));
  const step = () => { if (!document.getElementById('betb')) return; const q = betfSim(m, 20, us); if (q.p != null) { save(); const b = document.getElementById('betb'); if (b) b.innerHTML = body(q.p); } else setTimeout(step, 0); };
  setTimeout(step, 80);
}
actReg({ betf: el => betfSheet(el.dataset.m), betfgo: el => { const m = el.dataset.m, T = betfPlace(m, +el.dataset.n, m === 'pwt' ? (BT.wsel || []).slice() : null); if (!T) return toast(tl('The bet could not be placed.')); sfx.coin(); buzz(20); closeSheet(); render(); const b = $('#ov .bet-b'); if (b) b.outerHTML = betfRow(m, m === 'pwt' ? (BT.wsel || []).slice() : null); toast(`Bet placed: ${nb(T.s)} coins at ×${T.x}.`); } });   /* bet2: raden sier satsen med en gang */
/* stor5: Uxies minne: et angrep i plass k som ikke er brukt i kampen ennå, vises som «???». */
const uxHid = (B, k) => !!B && !!B.uxs && k >= 0 && !!B.me[B.a] && !!B.me[B.a].mv[k] && !B.uxs[B.me[B.a].mv[k].i];
const betResEl = res => { const T = res.bet; if (!T) return ''; return T.back ? `<div class="card bet-r"><b>Your bet is back</b><span class="sm tn">${nb(T.s)} coins: the final was played with another team</span></div>`
  : T.w > 0 ? `<div class="card bet-r won"><b>Your bet paid ${nb(T.w)} coins</b><span class="sm tn">${nb(T.s)} at ×${T.m}</span></div>` : `<div class="card bet-r"><b>Your bet is lost</b><span class="sm tn">${nb(T.s)} coins at ×${T.m}${T.lost ? ', on a final that was never played' : ''}</span></div>`; };
actReg({ bet: () => betSheet(), betgo: el => { const T = betPlace(+el.dataset.n); if (!T) return toast(tl('The bet could not be placed.')); sfx.coin(); buzz(20); closeSheet(); render(); toast(`Bet placed: ${nb(T.s)} coins at ×${T.m}.`); } });
/* NEW RECORD (bel6): én gull-linje per ny rekord, med den gamle og premien. */
const recEl = res => (res.rec || []).map(r => `<div class="card recb"><b class="recb-h">NEW RECORD</b><span class="sp"><b>${esc(r.n)}${r.id ? ' · ' + esc(D(r.id)[0]) : ''}</b><span class="sm tn">${r.k === 'raid' ? `${r.v} turns, was ${r.old}` : r.k === 'purse' ? `${nb(r.v)} coins, was ${nb(r.old)}` : r.k === 'fac' ? `${r.v} wins in a row, was ${r.old}` : `${r.v}, was ${r.old}`} · +${r.c} Rare Candy</span></span></div>`).join('');
/* XP-linjene fylles (i stripa og i Details), de som går opp i nivå får ny linje og gullfarget nivå, og myntene telles opp. */
function animXp() {
  const res = BT.res; if (!res) return;
  let up = false;
  for (const u of res.ups) {
    const m = monBy(u.u); if (!m) continue;
    const f1 = Math.round(Math.max(0, Math.min(1, (m.xp - xpAt(m.lv)) / (xpAt(m.lv + 1) - xpAt(m.lv)))) * 100);
    for (const row of document.querySelectorAll(`[data-row="${u.u}"],[data-xs="${u.u}"]`)) {
      const bar = row.querySelector('.xpbar i'), strip = row.hasAttribute('data-xs'), lvt = row.querySelector(strip ? 'em' : '.lvt'); if (!bar) continue;
      if (u.l1 > u.l0) { up = true; bar.style.width = '100%'; setTimeout(() => { if (!bar.isConnected) return; bar.style.transition = 'none'; bar.style.width = '0%'; void bar.offsetWidth; bar.style.transition = ''; bar.style.width = f1 + '%'; row.classList.add('lvup'); lvt.textContent = strip ? String(u.l1) : `Lv ${u.l0} → ${u.l1}`; }, 900); }
      else bar.style.width = f1 + '%';
    }
  }
  if (up) setTimeout(() => { if (BT.res === res) sfx.lvl(); }, 900);
  const c = $('#rs-coin'); if (c && +c.dataset.n > 0 && c.textContent === '0') { const n = +c.dataset.n, t0 = performance.now(), step = t => { if (!c.isConnected) return; const k = Math.min(1, (t - t0) / 800), e = 1 - Math.pow(1 - k, 3); c.textContent = nb(n * e); if (k < 1) requestAnimationFrame(step); }; requestAnimationFrame(step); }
}
/* «Vil lære»: som i spillene. Velg hvilket angrep som skal glemmes, eller la være. back = hvor vi kom fra. */
function learnSheet(m, back) {
  const x = (m.nm || [])[0];
  if (x == null) { closeSheet(); if (back === 'ov') overview(); else { render(); monSheet(m); } return; }
  U.learn = { u: m.u, back };
  const mv = MOVES[x];
  /* Det nye angrepet med hele forklaringen, og de fire den kan, med sine, så det er lett å se hva som er verdt å bytte ut. */
  openSheet(`<h2 class="h">${esc(mName(m))} wants to learn ${esc(mv[0])}</h2>
    <div class="lrn">${mvxEl(x, m)}</div>
    <p class="sm">It already knows four moves. Tap the one to forget, or keep them as they are.</p>
    <div class="mvls">${m.mv.map(k => mvRow(k, m, { act: 'lforget', x: '<span class="pill tn">forget</span>' })).join('')}</div>
    <button type="button" class="btn wide" data-a="lskip">Don't learn ${esc(mv[0])}</button>`);
}

/* ---------- Battle Frontier ---------- */
/* Det beste du har gjort i Frontier, til kortet på forsiden: symbolet og den lengste rekka. */
const facBestTxt = () => (S.fac.sym ? ` · ${FACSYM[S.fac.sym]} Sigil` : '') + (S.fac.best ? ' · best streak ' + S.fac.best : '');
/* World Tournament: runden som venter. Hele laget til motstanderen vises (som i ekte turneringer), og du velger hvem av dine som spiller.
   De velger sine uten å se dine, og du ser ikke hvem de tar med før kampen (steg 1b.3). Esset er merket: det er alltid med. */
function pwtScreen() {
  const R = pwtRun(); if (!R) { closeOv(); return render(); }
  const f = pwtFoe(), c = f.c, tr = f.tr, tier = TIER(tr.kind), party = S.party.map(monBy).filter(Boolean), sel = BT.wsel = (BT.wsel || []).filter(u => party.some(m => m.u === u)).slice(0, R.n);
  ov(`<div class="row" style="justify-content:space-between"><button type="button" class="btn sm2" data-a="home">Back</button><span class="pill tn">${esc(c.n)}</span></div>
    <div class="card stack k-${tier}${f.mys ? ' mysc' : ''}"${kst(tr)}><div class="lgp" aria-hidden="true">${ROUNDN.map((_, i) => `<i class="${i < R.r ? 'on' : i === R.r ? 'cur' : ''}${R.dk && i === PWTN - 1 ? ' mys' : ''}"></i>`).join('')}</div>
      ${f.mys ? `<div class="mys-k">The mask falls · mystery entrant</div>` : R.dk ? `<p class="sm mys-w">${tl('A mystery entrant is in this cup. You meet them in the final.')}</p>` : ''}
      <div class="pre-foe">${tsprite(tr.img)}<div class="sp"><div class="sm">${ROUNDN[R.r]} · ${esc(tr.cn)}</div><b class="bossn" style="font-size:19px">${esc(who(tr))}</b><div class="sm tn" style="margin-top:4px">${Math.max(2, R.n)} of these ${f.team.length} at Lv ${R.flv || R.lv} · yours play at Lv ${R.lv}</div></div></div>
      <div class="pvs six">${f.team.map((x, i) => `<div class="pv${i === f.team.length - 1 ? ' ace' : ''}">${i === f.team.length - 1 ? '<span class="pvb acep">Ace</span>' : ''}${x.ms ? '<span class="pvb mgp" title="Mega Stone">Mega</span>' : ''}${spr(x.id, { ani: 1, mega: x.mega })}<b>${esc(D(x.id)[0])}</b><span class="pvt">${tyEl(x)}</span></div>`).join('')}</div>
      <p class="sm blind">${tl("You both see each other's whole team, and both pick {n} in secret. Their ace always comes, but never first.", { n: Math.max(2, R.n) })}</p>
      <p class="sm">Win this round: ${nb(Math.round(pwtCoins(c, R.r) * (f.mys ? DARKF : 1)))} coins.${R.r === PWTN - 1 ? ` Win the cup: a ${f.mys ? 'gold ' : ''}trophy, ${PWTCANDY} Rare Candy and ${aN(PACKS[f.mys ? PKUP[c.pk] : c.pk].n)}, opened ball by ball.` : ''} No Bag, and one loss ends the cup.</p></div>
    <div><div class="lab">Your team · pick ${R.n}, the first one leads</div><div class="lineup">${party.map(m => { const i = sel.indexOf(m.u); return `<button type="button" data-a="wsel" data-u="${m.u}" class="${i >= 0 ? 'lead' : ''}">${spr(m.id, { it: m.item, sh: m.sh, mega: m.mega })}<span class="sp"><b>${esc(mName(m))}</b><br><span class="sm tn">${m.lv === R.lv ? 'Lv ' + m.lv : `Lv ${m.lv} → ${R.lv}`}</span> ${tyEl(m)} ${evTag(m)}</span>${i >= 0 ? `<span class="pill">${i + 1}</span>` : ''}</button>`; }).join('')}</div></div>
    ${R.r === PWTN - 1 && sel.length === R.n ? betfRow('pwt', sel) : ''}<div class="acts"><button type="button" class="btn gold" data-a="wgo"${sel.length === R.n ? '' : ' disabled'}>${sel.length === R.n ? 'Start the ' + ROUNDN[R.r].toLowerCase() : `Pick ${R.n - sel.length} more`}</button></div>`, 'tint', `var(--t${tr.ty})`);
}
/* Reglene samlet: hva som gir hva, og når det skjer. Tallene hentes fra de samme tabellene som spillet bruker. */
/* REGELKORTET (steg 1.11): rulesSheet skriver alt som før, og rulesFold folder det etter tema. Hvert tema blir en rad som åpnes, med tabellen
   (radene med tall) først og forklaringen under. RULGRP = gruppene; et tema som ikke står der, havner i «More». */
const RULGRP = [['Study', ['Today', 'Focus sessions', 'Battle bonus']], ['Battles', ['One mode a day', 'No time to battle', 'Trainer League', 'Nightfall', ...(PWTOFF ? [] : ['World Tournament']), 'Legendary raids', 'Special events']],
  ['Your Pokémon', ['Catching', 'Encounter packs', 'Training: IVs and EVs', 'Shiny Pokémon', 'Items to hold', 'Mega Evolution']], ['More', []]];
function rulesFold() {
  const sh = document.querySelector('#sheet .sheet'), host = sh && sh.querySelector('.stack'); if (!host) return;
  sh.classList.add('rulsh');
  const secs = RULGRP.map(([n]) => { const s = document.createElement('section'); s.className = 'rulg'; s.innerHTML = `<h3 class="lab">${tl(n)}</h3>`; return s; }), last = secs[secs.length - 1];
  [...host.querySelectorAll(':scope > .card.stack')].forEach(c => {
    const t = c.querySelector(':scope > b'); if (!t) return;
    const name = t.textContent, gi = RULGRP.findIndex(g => g[1].includes(name)), kids = [...c.children].filter(x => x !== t);
    const d = document.createElement('details'); d.className = 'card rul'; if (name === 'Today') d.open = true;
    const s = document.createElement('summary'); s.innerHTML = `<b>${t.innerHTML}</b>${icn('down')}`;
    const tb = document.createElement('div'); tb.className = 'rul-t'; kids.filter(x => x.classList.contains('row')).forEach(r => tb.appendChild(r));
    const tx = document.createElement('div'); tx.className = 'rul-x'; kids.filter(x => !x.classList.contains('row')).forEach(r => tx.appendChild(r));
    d.append(s); if (tb.children.length) d.append(tb); if (tx.children.length) d.append(tx);
    d.dataset.o = gi >= 0 ? RULGRP[gi][1].indexOf(name) : 99; (gi >= 0 ? secs[gi] : last).appendChild(d); c.remove();
  });
  secs.filter(s => s.children.length > 1).forEach(s => { [...s.querySelectorAll(':scope > .rul')].sort((a, b) => a.dataset.o - b.dataset.o).forEach(d => s.appendChild(d)); host.appendChild(s); });
}
function rulesSheet() {
  const d = diff(), g = hm(goalMin()), pk = k => `${PACKS[k].n} ${nb(PACKS[k].p)}`, row = (a, b) => `<div class="row" style="justify-content:space-between;gap:12px;align-items:flex-start"><span class="sm" style="color:var(--ink);flex:none">${a}</span><span class="sm tn" style="text-align:right">${b}</span></div>`;
  openSheet(`<h2 class="h" style="margin-top:0">Rules and rewards</h2><p class="sm rul-i">${tl('Every number in the game. Tap a topic to open it.')}</p>
    <div class="stack">
    ${S.lad.day && MODESN < MODES.length && !modePicks() ? `<div class="card stack"><b>Today</b>${row('Mode', modeSt().ks.map(k => MODEN[k]).join(', '))}${lgOpen() && !modeSt().ks.includes('league') ? row(MODEN.league, tl('Open for everyone today')) : ''}${row('Bonus coins today', `${MODEN[dayBoost().mode]} · ×${DAYCOIN}`)}${evNow() ? row('Special event', esc(evInfo(evNow()).n) + ' · ' + esc(evInfo(evNow()).s)) + '<button type="button" class="btn sm2 wide" data-a="evinfo">See what today\'s event does</button>' : row('Special event', 'none today')}</div>` : ''}
    <div class="card stack"><b>Focus sessions</b><p class="sm">Your subjects count in full: 10 XP and 3 coins a minute, an encounter every 20 minutes, and every minute moves the battle bonus. Other things you log, such as job applications, music or reading, give encounters and coins the same way, but count at half value for the battle bonus and your daily goal, give a little less XP and do not train your partner. Their hours are kept apart from your subject hours. The first session of the day gives ×1.5.</p>
      ${row('Subjects', 'full value')}${row('Other things', '×' + OTHERW)}</div>
    <div class="card stack"><b>Battle bonus</b><p class="sm">Battles are where most coins come from, and every minute of focus raises today's bonus: from ×0.5 up to ×${goalTop().toFixed(1)} at your goal of ${g}. It multiplies the coins you win in the League, Nightfall and the Tournament. XP and the odds for Rare Candy grow the same way, from ×0.7 to ×1.3, in all three modes. Raid rewards are fixed.</p>
      ${row('Right now', '×' + studyMult())}${row('Exam period', examOn() ? 'on: full bonus' : `off: bonus peak and XP ×${EXN}`)}${S.work ? row('Work days', `each hour of work +${WORKB} min<br>study after work ×${1 + AFTERB}`) : ''}${row('League prize', 'your first League win of the day earns the division prize, paid when the lap ends that day')}${row('Difficulty · ' + d.n, `coins ×${d.coin} · XP ×${d.xp} · Rare Candy ×${d.candy}<br>Bag ${d.bag} · raids ×${d.rf} as often`)}${row('All three', DIFF.map(x => `${x.n} ×${x.coin}`).join(' · ') + '<br>Hard pays the most of everything')}${row('Battles open', `after ${OPENMIN} minutes of focus that day`)}${row('A day of battles', `League: one lap, and one loss ends it${DIFF[0].lives > 1 ? ' (two on Easy)' : ''}<br>Nightfall ${FACLIVES} runs · Tournament 1 cup · Raid 1 attempt`)}</div>
    ${MODESN < MODES.length ? `<div class="card stack"><b>One mode a day</b><p class="sm">When you press Done for today, you choose ${MODESN === 1 ? 'one' : MODESN} of the ${MODES.length === 3 ? 'three' : 'two'} modes for that battle day. ${MODES.length === 3 ? 'The other two stay' : 'The other stays'} closed until your next battle day, and the choice cannot be changed. Each day one of the ${MODES.length === 3 ? 'three' : 'two'} pays bonus coins: which one is shown when you choose. Raids are separate: one that is waiting shows itself when the day's battles are done.</p>
      ${row('Bonus mode', `coins ×${DAYCOIN}`)}${row('League on its bonus day', '+30 % XP, better odds for Rare Candy')}${row('Nightfall on its bonus day', '1.5× luck on items and encounters')}</div>` : ''}
    <div class="card stack"><b>No time to battle</b><p class="sm">Playing the battles yourself always pays best, but a day is never lost. <b>Not today</b> closes the day without battles. <b>Simulate</b> lets the game play the day's battles with your team: you see what it won before you accept, and you can undo it once (then there is no more simulating that day). You can also leave the battles until the next day: they are marked as yesterday's, pay yesterday's bonus, and stay open until you start a new session.</p>
      ${row('A simulated day', `${Math.round(SIMPAY * 100)} % of the coins and the XP`)}${row('Not included', 'Rare Candy, items, encounters and trades<br>medals, lap wins and the extra raid draw')}${row('Either way', 'a raid that was waiting shows itself')}</div>
    <div class="card stack"><b>League divisions</b><p class="sm">The League has ${DIVN} divisions, from ${DIVS[1].n} to ${DIVS[DIVN].n}. The division sets your opponents: their level, training, items and Mega Evolution, and in ${DIVS[DIVN].n} true strength above Lv 100. From ${DIVS[1].n} to ${DIVS[DVUPD].n}, every final is the division champion, trained for the division above, and a lap you win moves you up. From ${DIVS[DVUPD + 1].n}, a lap you win gives one star, two if you also won your last lap, and a lap you lose takes one. Three stars move you up, and the lap that can give the third has the division champion in the final. At zero stars a loss moves you down, unless your shield takes it (you get one on every promotion). Once you reach ${DIVS.filter(d => d && d.fl).map(d => d.n).join(', ').replace(/, ([^,]*)$/, ' or $1')}, you never drop below it. Your Pokémon can level up to ${DIVS[1].cap} in ${DIVS[1].n} and 15 above the top of the best division you have reached; XP beyond that is saved for the next promotion. In ${DIVS[DIVN].n} the third star defends your title. A simulated day counts its lap, and every Monday a chest waits for the best division you reached last week.</p></div>
    <div class="card stack"><b>Trainer League</b><p class="sm">Your own team, ${LAPN} battles a lap. The first is always a trainer. From there the class usually rises one step for every battle, sometimes two, and sometimes it stays, so no two laps are the same. Who is waiting, you find out in the intro. The whole team gets XP after every battle, and bosses give Rare Candy and items. <b>One loss ends the lap</b>: the League closes for the day, and your next lap starts from battle 1. On Easy you can lose once and try again against the same trainer. A lap you win is the lap for that day, so the Mega Ring and the later laps are earned one clean run at a time.</p>
      ${row('Battle ' + LAPN, 'always a Champion')}${lgd() ? row('Double battles', `0–2 a lap, never the final<br>shown in the lap before you pick your team`) : ''}${row('Or one of the greatest', `${Math.round(SUPP(0) * 100)} % in the first lap, up to ${Math.round(SUPP(99) * 100)} %`)}${row('Cynthia or Ghetsis beaten', `double coins · ${SPCANDY} Rare Candy · a Mega Stone<br>a shiny Gible or Deino · a legendary raid<br>the first time: a Master Ball`)}
      ${row('Rare prizes', `Champion ${Math.round(RAREP[0] * 100)} % · Supreme Boss ${Math.round(RAREP[1] * 100)} %, in all three modes<br>a purse: your next battle day pays ${Math.round((PURSEM - 1) * 100)} % more coins<br>a bag of coins: ${RAREGOLD} times what the battle paid<br>gear for a Pokémon to hold · a Prism Lure<br>a shiny Pokémon in the grass`)}
      ${row('Their teams', 'the ace and the signature Pokémon are fixed<br>the rest change a little from time to time')}
      ${row('Coins per win', `${TCL.trainer.coin} for a trainer up to ${TCL.champ.coin} for a Champion<br>${TCL.supreme.coin} for one of the greatest`)}
      <p class="sm"><b>Cynthia</b> and <b>Ghetsis, Champions Edition</b> are the rarest finals. Each has a film of their own and a team to match, and pays half again as many coins, with one more legendary, Rare Candy and a Mega Stone on top. A legendary from them is a raid of its own, with one attempt.</p></div>
    <div class="card stack"><b>Nightfall</b><p class="sm">A run through the night, from dusk to daybreak, with rental Pokémon at Lv ${FACLV}: you open seven balls and pick four, at the start and again after ${FACACT[2]}. Each one is rated with one to five marks: how well it does against the Pokémon you meet here, worked out from its stats, moves, Ability and types. ${FACEND} acts, each with ${FACN - 1} trainers and then a Warden. After a win you may swap one of theirs for one of yours. You win coins, items and encounters, and your own team gets XP for every win. A loss ends the run, and you can start ${FACLIVES} runs a day.</p>
      <p class="sm">Every trainer is stronger than the one before, act after act, and the rentals get better with every act too. Clear ${FACACT[FACEND]} and you reach first light: the night is won for the day.</p>
      ${row('The Wardens', FACBOSS.map((b, i) => `${FACACT[i + 1]}: ${nf2() ? NFWD[i].map(k => POOL.warden[k][0]).join(', ').replace(/, ([^,]+)$/, ' or $1') : POOL.warden[b.wd][0]}, the ${FACSYM[b.sym]} Sigil`).join('<br>'))}${row('Rewards', 'every win: a pack · every 3rd win in a row: one more · the first Warden: a Sigil Pack · the other Wardens: a Warden Pack · a loss after two wins or more: a Night Pack. The packs get better the further you go.')}${row('Sigils', 'kept under Profile, Achievements, with a prize the first time')}
      ${row('Coins per win', `${Math.round(FACCOIN * 30)} to ${Math.round(FACCOIN * (30 + 12 * (FACN - 1)))} × bonus in act 1<br>${Math.round(FACCOIN * 15)} more for every act up to act 4`)}${row('Act cleared', `${FACROUND(1)} and up × bonus<br>and you keep one of your four rentals`)}${row('League division', facDv() > 1 ? `${divOf().n}: all coins ×${facDv().toFixed(1)}` : `coins grow as you climb, from ${divOf(FACDV0).n}`)}
      ${row('Rare balls', 'a shiny rental: keep it, shiny, if you clear the act<br>an ace: one of the very best, with the right nature<br>a legend on loan: it goes back after the act')}${row('How often', 'about one set of seven in four holds one<br>it is always the last ball')}${row('Night luck', `${FACLUCKN} balls without a rare one,<br>and the next seven hold one for sure`)}</div>
    ${MODES.includes('pwt') ? `<div class="card stack"><b>World Tournament</b><p class="sm">One cup a day, a new one each day of the week. Quarter-final, semi-final and final, three on three. Your three all play at your team's level, whatever level they really are, and the opponents stand at the same level on Hard and a little below it on Normal and Easy. Both sides see each other's whole team, and both pick three without seeing the other's choice. Their ace always comes, but never first. No Bag, and one loss ends the cup. Every round you win gives your own team XP.</p>
      ${row('Coins per round', PWTCOIN.join(' · ') + ' × cup × bonus')}${row('Leaders cups · Elite Four · Champions', CUPS.slice(1, 2).concat(CUPS[6], CUPS[0]).map(c => '×' + c.f).join(' · '))}${row('Winner', `trophy · ${PWTCANDY} Rare Candy · a pack`)}</div>` : ''}
    <div class="card stack"><b>Legendary raids</b><p class="sm">Rare, and never on a fixed day. One legendary against your whole team, and who it is stays secret until you stand in front of it. You get ${RAIDTRIES} attempts, one a day: the first without knowing who is waiting, the second knowing. Then it moves on. It stands well above your team's level and has ${RAIDHP[0]} to ${RAIDHP[4]} times the HP of a normal Pokémon. Beat it and it is yours: winning is the catch. One Max Revive per raid battle.</p>
      <p class="sm">It cannot be knocked out in one hit, and Super Fang, Endeavor, Counter, Mirror Coat, Metal Burst, Pain Split, Destiny Bond and Perish Song do nothing to it. Poison, a burn, Leech Seed and a curse take the same HP as from any Pokémon, which is a small part of its long HP bar. ${raidStTxt()} Lowered stats work as usual.</p>
      ${row('It appears', 'more often the higher your League division<br>nearly twice as often on Hard<br>likelier the longer since the last one')}
      ${row('Healing', `Bag: ${DIFF.map(x => x.n + ' ' + x.bag).join(' · ')} items a battle<br>Revive half HP · Max Revive full HP<br>Sacred Ash: every fainted one back at half HP`)}
      ${row('Boss rules', 'Counter, Mirror Coat, Metal Burst do nothing<br>its rage wipes your stat boosts<br>its signature move is announced a turn before<br>its level follows your strongest Pokémon')}
      ${row('It shows itself', 'when the day\'s battles are played, simulated or skipped')}${row('Repeats', 'one you own comes half as often<br>a repeat gets 31 in its three best stats<br>and three times the shiny odds')}${row('Higher up', tl('the strongest legendaries come more often'))}${row('Your first raid', 'one of the very strongest:<br>it shows how far there is to go')}
      ${row('One more draw', 'reaching your daily goal<br>winning a League lap or a Nightfall act')}
      ${row('League divisions', tl('some steps on the League ladder bring more powerful legendaries'))}
      ${row('Its place fights too', `an event every ${RAIDEV}rd turn<br>enraged below half HP`)}
      ${row('Coins', RAIDCOIN.map(nb).join(' · '))}${row('Rare Candy', RAIDCANDY.join(' · '))}
      ${row('Shiny', `1 in ${nb(SHINYN)} · 1 in ${Math.round(1 / prismP())} with a Prism Lure`)}${row('Sacred Ash', 'once in a raid: every fainted Pokémon is back at half HP')}
      <p class="sm">The five steps are: legendary, the great ones, mythical, Arceus, and Shadow Mewtwo. Mewtwo and Deoxys stand among the great ones. A win also gives a lot of XP, and the legendary is yours.</p>
      <p class="sm"><b>Arceus</b> and <b>Shadow Mewtwo</b> are in a class of their own. Next come <b>Rayquaza</b>, <b>Giratina</b> and <b>Mewtwo</b>. In a raid every legendary has six moves: three it always has, two it picks against your team when the battle starts, and one that punishes switching and stat boosts. None of them runs out of PP. After every ${ORDW[SIGEV]} turn it gathers power for its signature move and says so: the next turn that move hits half again as hard and cannot miss, so switch, protect, or strike first. When it is enraged it shakes off every condition and wipes out your Pokémon's stat boosts${RAGE2 ? ', and on Hard it moves twice every turn from then on' : ''}. <b>Arceus</b> changes plate every ${ARCEV}rd turn: it takes a type that resists what you last hit it with, and Judgment follows, so you have to vary your attacks. <b>Deoxys</b> changes shape: it opens in Attack Forme, turns to Defense Forme after ${DEOXT} turns, and goes back to Attack Forme when it is enraged. ${primTxt(1)}</p>
      <p class="sm"><b>Shadow Mewtwo</b> has no raid of its own. Beat Mewtwo and it is yours, and now and then its shadow rises as Shadow Mewtwo. You keep what Mewtwo gave, your team is restored, and you fight once more, right away, with ${RAIDTRIES} attempts. Win, and Shadow Mewtwo takes the place of your Mewtwo, with perfect IVs, a Timid nature and full training (a shiny Mewtwo is never taken: then Shadow Mewtwo joins you as its own). Lose, and you still have Mewtwo. Partway through that fight it is provoked and restores its strength. With <b>Arceus</b> on your team and still standing at that moment, it cannot: the light holds the darkness back.</p></div>
    <div class="card stack"><b>Items to hold</b><p class="sm">Each Pokémon can hold one item, given from its card. It works by itself in the League, the tournament and raids. ${nxOn('gjen') ? 'Only one of each per team: if two hold the same, one of them borrows another for the battle. Strong opponents hold items too.' : 'The rentals in Nightfall hold nothing, and neither do your opponents.'}</p>
      ${row(nxOn('gjen') ? 'Berries · once a battle' : 'Berries · used up', 'Sitrus: a quarter of its HP back at half HP<br>Lum: cures a status condition<br>one against each type: halves one super effective hit')}${row('Plates · they last', `one type hits ${Math.round((PLATEX - 1) * 100)} % harder`)}
      ${row('Gear · it lasts', 'Leftovers: 1/16 HP every turn · Shell Bell: 1/8 of the damage dealt<br>Life Orb: ×1.3, costs 1/10 HP per attack · Expert Belt: ×1.2 when super effective<br>Muscle Band and Wise Glasses: ×1.1 · Scope Lens: more critical hits<br>Rocky Helmet: contact costs the attacker 1/6 HP · Eviolite: Def and Sp. Def ×1.5 for one that can still evolve')}
      ${row(nxOn('gjen') ? 'Focus Sash · once a battle' : 'Focus Sash · used up', 'at full HP it survives a knockout hit')}${row('Found', `a berry after some sessions of ${BERRYMIN} minutes or more<br>the plate of its type from every legendary you beat`)}</div>
    <div class="card stack"><b>Special events</b><p class="sm">Some battle days are special. You find out once you have chosen today's mode: the event shows as a symbol above it, and a tap tells you what it does. An event is only ever for you, never for your opponents: nothing gets harder, and a day you sit out costs nothing. They are counted in battle days, come about every third one, and never two days running.</p>
      ${Object.keys(EVENTS).map(k => row(k === 'type' ? 'Type Festival' : EVENTS[k].n, k === 'surge' ? `${SURGEN} of your Pokémon with a Mega form start in it, and you choose which (not in raids)` : k === 'type' ? 'one type gets +15 % in every stat' : k === 'stars' ? 'three from your box: team level and +20 %' : k === 'little' ? '+35 % for those that can still evolve' : k === 'gold' ? 'coins ×1.5 from every battle' : k === 'wind' ? 'one more attempt in the League, one more run in Nightfall' : k === 'lucky' ? 'shiny odds ×5, one more encounter from bosses' : 'training costs 40 % less')).join('')}</div>
    <div class="card stack"><b>Mega Evolution</b><p class="sm">The first Champion or Supreme Boss you beat gives you the Mega Ring and a Mega Stone. A Pokémon that has a Mega form and holds a stone can Mega Evolve from the move menu: once a battle for your team, before it attacks, and it stays that way until the battle is over. Its HP is the same, its other stats and sometimes its types change, and some get an Ability of their own (Mega Mawile has Huge Power, Mega Charizard Y brings the sun, Mega Gengar no longer levitates). Stones are given on the Pokémon's card, and you get the stone back if you sell or trade it.</p>
      ${row('Mega Stone', `${nb(SHOP.mstone.p)} coins in the Shop, with the ring`)}${row('Won from', `Supreme Boss: always · Champion: ${Math.round(MSTONE[1] * 100)} % · Evil Leader: ${Math.round(MSTONE[0] * 100)} %<br>the Champions Cup · raids against the great ones`)}${row('Opponents', 'Champions and Supreme Bosses, on Normal and Hard')}
      <p class="sm"><b>Arceus</b> takes the type of the plate it holds, and Judgment with it.</p>
      <p class="sm"><b>Legendaries</b> do not use ordinary stones. Rayquaza, Kyogre, Groudon, Latias, Latios, Heatran and Darkrai change form when they become enraged in a raid, and the shadow of a beaten Mewtwo rises as Shadow Mewtwo. Beat one, and you have its stone: every one of that species you own can then do the same.</p></div>
    ${typeof tutOn === 'function' && tutOn() ? `<div class="card stack"><b>Moves beyond levels</b><p class="sm">Four tutors teach in the Shop. Who can learn what follows the games (the TMs and tutors of Black 2 and White 2). A move you have paid for stays with that Pokémon, also when it evolves.</p>
      ${row('Tutor prices', 'status moves 400 · attacks 300, 800 or 1,500 by power')}${row('This week', `${tutBy(tutWeek()).n}: ${Math.round((1 - TUTOFF) * 100)} % off, a new tutor every Monday`)}
      ${row('The Night Master', `${FACSYM[1]} Sigil: the Pledge moves, Volt Tackle<br>${FACSYM[2]} Sigil: Blast Burn, Hydro Cannon, Frenzy Plant<br>${FACSYM[3]} Sigil: Draco Meteor · ${FACSYM[4]} Sigil: all of it free`)}
      ${row('Earlier forms', 'an evolved Pokémon can pick what the forms before it learned, free')}${row('Egg moves', 'a Pokémon from an egg knows one<br>sold, it passes the move on to another of its family')}
      ${row('The top trainers', 'from the Elite Four and up they have been to the tutors too:<br>the ace, and with Champions and the greatest a few more')}</div>` : ''}
    <div class="card stack"><b>Training: IVs and EVs</b><p class="sm">As in the games. <b>IVs</b> are what a Pokémon was born with, 0 to 31 in each stat, and cannot be trained: from Lv ${HTLV} Hyper Training makes a stat count as 31. <b>EVs</b> are what training adds, at most ${EVMAX} in one stat and ${EVTOT} in all, so two stats can be maxed. Your partner gains 1 EV for every two minutes of focus, in the stat it has trained the most. Both are bought under Train on the Pokémon's card, both count more the higher its level, and neither can pass its cap. EVs can be cleared from a stat and placed somewhere else, but the coins are not returned.</p>
      ${row('At Lv 100', 'perfect IV: +31 in a stat<br>full EVs: +63 in a stat')}${row('One EV', `${EVP} coins`)}${row('Hyper Training', `${nb(HTP)} coins a stat, from Lv ${HTLV}`)}${row('One Pokémon, fully trained', `${nb(EVTOT * EVP)} coins for the EVs<br>up to ${nb(6 * HTP)} for Hyper Training`)}</div>
    <div class="card stack"><b>Shiny Pokémon</b><p class="sm">A shiny is born with perfect IVs in every stat and has ${Math.round((SHINYST - 1) * 100)} % higher stats than an ordinary one of its kind (a shiny Arceus ${Math.round((SHINYARC - 1) * 100)} %, and it glows), so the best Pokémon you can own is a fully trained shiny. The odds follow your streak, and incense from the Shop multiplies them for a while in the grass, in packs and in eggs. They can never pass 1 in ${Math.round(1 / SHINYCAP)}.</p>
      ${row('Incense', ['glint', 'gleam', 'radiant'].map(k => `×${SHOP[k].sb[0]} for ${SHOP[k].sb[1]} h`).join(' · '))}${row('Prism Lure', `the next raid: 1 in ${Math.round(1 / prismP())}`)}${row('Sold', 'five times the price')}</div>
    <div class="card stack"><b>Catching</b><p class="sm">Every encounter gives you three throws, four for a legendary. The Pokémon itself shapes the throw: a skittish one gives you two throws and a wide zone, a heavy one four throws and a small zone, a restless one a marker that changes speed, and a fierce one a zone that moves. Its level follows the species, not your team: one that still evolves comes below the level it evolves at, the rarest come low, and legendaries come at Lv ${LEGLV[0]} or ${LEGLV[1]}. Stop the marker in the green zone for a good throw and in the gold for a perfect one. The dots at the top show how many are still waiting. Who they are, and how rare, you see when you meet them. A catch shows the Pokémon's potential (its IVs) in stars: from Lv ${HTLV} Hyper Training can make up for low ones.</p>
      ${row('New species', NEWCOIN.map((c, i) => `${TIERS[i].toLowerCase()} ${c}`).join(' · ') + ' coins')}
      ${row('Chains', nx('kjedeRad', () => `the same Pokémon again and again: shiny 1 in ${Math.round(1 / chainOdds(10))} at 10, 1 in ${Math.round(1 / chainOdds(20))} at 20, 1 in ${Math.round(1 / chainOdds(40))} at 40`))}
      ${row('Perfect throw', `+${PERFCOIN} coins`)}${row('Catches in a row', `+${STREAKC} coins each from the third, up to ${STREAKMAX}`)}
      ${row('Critical capture', 'now and then the ball holds extra well')}
      ${row('Dusk Ball', `Ultra Ball odds, ×${LEGBALL} on legendary Pokémon`)}${row('Golden Razz Berry', `one more throw and ×${BERRYM} odds, once per encounter`)}${row('Master Ball', `never fails · you can carry one<br>from Cynthia and Ghetsis the first time, or the Shop from trainer level ${SHOP.master.lv}`)}${row('Lure · Super Lure', `${LUREN} sessions: one more encounter · rarer Pokémon`)}</div>
    <div class="card stack"><b>Achievements and rank</b><p class="sm">Tap your picture to see them. An achievement has up to five steps. Every step you claim pays a reward and counts as one medal, and medals raise your rank: the frame and stamp around your picture. There are ${achTotal()} medals in all.</p>
      ${row('Reward for each step', ACOIN.map(nb).join(' · ') + ' coins')}${row('Type collectors', ATY.map(nb).join(' · ') + ' coins')}
      ${row('Some also give', 'Rare Candy or a Mega Stone')}
      ${row('Ranks', RANKS.map(r => `${r[0]} ${r[1]}`).join(' · ') + ' medals')}</div>
    <div class="card stack"><b>Fair play</b><p class="sm">The game trusts you with the clock and the timer, and closes the shortcuts it can.</p>
      ${row('Opening the battles', `needs ${OPENMIN} minutes of focus that day`)}${row('A battle you leave', 'is saved after every turn and goes on where it was<br>giving up counts as a loss')}
      ${row('During a run', 'from the first battle until the lap, the run or the cup is over:<br>team, levels, training, items, moves and difficulty are locked<br>raids are not')}
      ${row('The device clock', 'set back or ahead: sessions and battles pause until it is right again')}
      ${row('Backups and sync', 'only a newer save can replace the one on the device')}
      ${row('Badge rewards', `in an exam period: ${MSGATE / 60}, ${MSGATE / 30} and ${MSGATE / 20} h logged in the subject, ${BADGEGATE / 60} h for the legendary`)}
      ${row('Honest check', 'at night, after a very long day, or after four hours without a break')}
      <p class="sm">Nothing stops you from leaving the timer on without studying. Cheating is optional, but your integrity pays for it.</p></div>
    <div class="card stack"><b>Encounter packs</b><p class="sm">3 to 8 cards a pack, bought in the Shop. The dearer the pack, the more cards and the better they are. Pokémon from packs sell for ${Math.round(PKSELL * 100)} % of the usual price, and at least ${SELLMIN} coins.</p>
      ${row('Prices', PKBUY().map(pk).join('<br>'))}
      ${row('Legendary per pack', PKBUY().map(k => `${PACKS[k].n.replace(' Pack', '')} ${pkPct(packOdds(k).leg)}`).join(' · '))}
      ${pkBetOn() ? row('Double or nothing', `stake unopened packs on a coin flip (${Math.round(PKBETP * 100)} %): heads doubles them, tails and they are gone. Up to ${PKBETMAX}.`) : ''}
      <p class="sm">A legendary card does not say who it is: it becomes a pack raid, and you see who when the raid starts. You get one attempt. It can be any legendary from your areas, also one you already have: the odds stay the same however many you own. Mythical Pokémon come a little more often, and the greatest ones are rare in packs. They are more often met in raids.</p></div>
    </div><button type="button" class="btn wide" data-a="close" style="margin-top:12px">Close</button>`);
  rulesFold();
}
/* v146: boksen på resultatkortet: pakkene i løpet per sort (billigste først), med +n for det denne kampen ga (res.pk). Slutten av løpet (res.pke) får en
   knapp rett til My packs. Lagringer fra før v146 har bare totalen (res.pkn). */
function fbPkBox(res) {
  const kk = res.pkk || {}, now = {}; (res.pk || []).forEach(([k, n]) => { now[k] = (now[k] || 0) + n; });
  /* nf4: VOKTERENS KISTE. Når en vokter er slått, legges pakkene kampen ga, fram én og én (høyst ti), med en tone som stiger for hver. Én gang per kort (res._nfc). */
  const bo = res.roundDone && res.win && typeof facBossOf === 'function' ? facBossOf(res.round) : null, wi = bo ? (res.wd != null ? res.wd : bo.wd) : -1, wd = bo && POOL.warden[wi] ? POOL.warden[wi] : null;   /* nf13: res.wd */
  const won = wd ? (res.pk || []).reduce((l, [k, n]) => l.concat(Array.from({ length: n }, () => k)), []).filter(k => PACKS[k]).slice(0, 10) : [];
  /* nf11: med pakken står vokteren ved kista (figuren fra pakken). */
  const wp = won.length ? nfWardenPic(wi) : '';
  const cache = !won.length ? '' : `<div class="nfcache${wp ? ' pic' : ''}" style="--wc:${wd[6].cc}">${wp ? `<span class="nfcache-w" aria-hidden="true">${nfWardenFig(wi, wp)}</span>` : ''}<span class="nfcache-h">${tl("{n}'s cache", { n: wd[0] })}</span><div class="nfcache-r">${won.map((k, i) => `<span class="nfcache-p" style="--i:${i};--pc:${PACKS[k].c}" title="${esc(PACKS[k].n)}"><span class="pk-ic pt${PACKS[k].tr || 0}"><i></i></span></span>`).join('')}</div><span class="nfcache-n tn">${(res.pk || []).filter(([k]) => PACKS[k]).map(([k, n]) => `${n} × ${esc(PACKS[k].n)}`).join(' · ')}</span></div>`;
  if (cache && !res._nfc) { res._nfc = 1; if (!calm()) won.forEach((k, i) => setTimeout(() => { if (!$('#ov .nfcache')) return; try { tone(392 * Math.pow(2, i * 2 / 12), 0, 0.16, 0.05, 'triangle'); noise(0, 0.05, 0.025, 3000, 900); } catch (_) {} buzz(10); }, 900 + i * 170)); }
  const ks = Object.keys(kk).filter(k => PACKS[k] && kk[k] > 0).sort((a, b) => PACKS[a].p - PACKS[b].p);
  const rows = ks.map(k => { const P = PACKS[k]; return `<span class="fbpk-k" style="--pc:${P.c}"><span class="pk-ic pt${P.tr || 0}"><i></i></span><b class="tn">${kk[k]} × ${P.n}</b>${now[k] ? `<em class="tn">+${now[k]}</em>` : ''}</span>`; }).join('');
  return `<div class="fbpkt${ks.length ? ' kk' : ''}">${cache}<div class="fbpk-h"><span>${tl('Packs this run')}</span><b class="tn">${res.pkn}</b></div>${rows ? `<div class="fbpk-l">${rows}</div>` : ''}${res.pke ? `<button type="button" class="btn gold wide" data-a="claim">${tl('Open my packs')}</button>` : ''}</div>`;
}
const fbPkLine = () => { const kk = S.fac.pkk || {}, ks = Object.keys(kk).filter(k => PACKS[k] && kk[k] > 0).sort((a, b) => PACKS[a].p - PACKS[b].p); return ks.length ? ks.map(k => `${kk[k]} ${PACKS[k].n.replace(/ Pack$/, '')}`).join(' · ') : String(S.fac.pkn || 0); };
/* ---------- NIGHTFALL (nf3, 11.12): seglene, vokterne og kartet over natta ----------
   Alt tegnes i kode (SVG og CSS), ingenting er hentet fra spillene. Reglene står i league.js (WARDEN, FACACT, FACSYM, R.map).
   NFSIG = de fire seglene (Wolf, Moon, Dream, Sun) som stier i en rute på 24 × 24. nfSigil(n) = seglet som SVG i fargen rundt (currentColor). */
const NFSIG = ['',
  'M3.5 2.5 8.6 7.4 12 5.6l3.4 1.8 5.1-4.9-1 9.3-3.3 5.6L12 21.5l-4.2-4.2-3.3-5.6zM7.9 10.4l3.2 1.7-2.5 1.1zM16.1 10.4l-3.2 1.7 2.5 1.1z',
  'M14.6 2.4a9.8 9.8 0 1 0 7 13.4A7.9 7.9 0 0 1 14.6 2.4zM18.9 3.9l.7 1.7 1.7.7-1.7.7-.7 1.7-.7-1.7-1.7-.7 1.7-.7z',
  'M1.6 11.6C5.3 5.6 18.7 5.6 22.4 11.6 18.7 17.6 5.3 17.6 1.6 11.6zM12 7.9a3.7 3.7 0 1 0 0 7.4 3.7 3.7 0 0 0 0-7.4zM12 10.2a1.4 1.4 0 1 1 0 2.8 1.4 1.4 0 0 1 0-2.8zM6 17.3l1 .5-1.5 3-1-.5zM11.5 18.3h1.1v3.4h-1.1zM18 17.3l-1 .5 1.5 3 1-.5z',
  'M12 7a5 5 0 1 0 0 10 5 5 0 0 0 0-10zM11 .8h2l-.4 4.4h-1.2zM11 23.2h2l-.4-4.4h-1.2zM.8 11v2l4.4-.4v-1.2zM23.2 11v2l-4.4-.4v-1.2zM3.4 4.8l1.4-1.4 2.9 3.3-.9.9zM20.6 4.8l-1.4-1.4-2.9 3.3.9.9zM3.4 19.2l1.4 1.4 2.9-3.3-.9-.9zM20.6 19.2l-1.4 1.4-2.9-3.3.9-.9z'];
const nfSigil = (n, cls) => `<svg class="nfsg${cls ? ' ' + cls : ''}" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" fill-rule="evenodd" d="${NFSIG[n] || NFSIG[1]}"/></svg>`;
/* VOKTERNE. nfWarden(i) = portrettet (96 × 96): en skikkelse i motlys med en lysende maske. Hver vokter har sin egen silhuett og sitt eget lys bak seg:
   Skoll er et ulvehode med skrå øyne og hoggtenner foran den synkende sola, Mani en hettekledd skikkelse foran fullmånen med en månesigd som maske,
   Mara har hår som driver oppover og ett øye som aldri lukkes, og Dag står med hjelm og visir foran sola som bryter fram.
   Gløden er en uskarp kopi under de skarpe formene (SVG-filter, så det virker likt i Safari). NFU gir hvert bilde egne navn på filtre og overganger. */
/* nf11 (11.12, Jazz: «… så får man folk istedet for ikonene bare»): VOKTERNE SOM FOLK. Med pakken står hver vokter som en trenerfigur fra pakken
   (manifest.trainers['nf:<nr>'], skaper, kilde og vilkår i kredittfila ved bildene): i entréen, på kortet, i VS, på trenerplassen i kampen og ved kista.
   Uten pakke, eller til bildet er hentet, er det tegningen (nfWarden under), og der en tegning står, byttes figuren inn når bildet kommer (data-nfp).
   nfWardenPic(i) = adressen til figuren når den er hentet, ellers '' (og alle fire hentes på én gang). nfWardenFig(i, u) = figuren i lyset i vokterens farge. */
const nfWardenSrc = i => { const T = PACK.ok && PACK.man && PACK.man.trainers; return (T && T['nf:' + i]) || ''; };
let NFWP = null;
function nfWardenPic(i) {
  if (!nfWardenSrc(i)) return '';
  const u = PACK.portrait('nf:' + i); if (u || NFWP) return u;
  NFWP = Promise.all(POOL.warden.map((_, k) => nfWardenSrc(k) ? PACK.url(nfWardenSrc(k)) : '')).then(() => {
    NFWP = null; document.querySelectorAll('svg.nfwd[data-nfp]').forEach(s => { const k = +s.dataset.nfp, p = PACK.portrait('nf:' + k); if (p && s.parentNode) s.outerHTML = nfWardenFig(k, p); });
  });
  return '';
}
const nfWardenFig = (i, u) => { const d = POOL.warden[i] || POOL.warden[0]; return `<span class="nfwi w${i}" style="--wc:${(d[6] || {}).cc || '#ffffff'}" role="img" aria-label="${esc(d[0])}"><i class="nfwi-l" aria-hidden="true"></i><img class="nfwi-i" alt="" src="${u}" draggable="false"></span>`; };
/* nf13 (15.12, Nightfall v2 del 1, bak nøkkelen nf2): DE ÅTTE NYE VOKTERNE TEGNET I KODE, månen og det heldige løpet.
   Tegningen er reserven: med pakken står trenerfiguren fra pakken (manifest.trainers['nf:<plass>']), uten den (vennene) er det disse.
   NFDRAW[i](c, ink, body, rim) = { back, fig, lit, dark } i samme rute (96 × 96) og samme lag som de fire første (nfWarden): lyset bak, skikkelsen i motlys,
   det som lyser (tegnes uskarpt og skarpt) og mørke streker oppå. Hati er en ulv som jager månen, Huginn og Muninn er ravnene (Muninn speilvendt, med vinger),
   Nótt en tilslørt skikkelse med stjerner i kappa, Hrímfaxi og Skinfaxi er hestene (rim i manen, lys i manen), Draug en død konge med brukket krone,
   og Sól har solkrone foran sola med hjulets eiker. nfStar(x, y, r) = en firtakket stjerne. */
const nfStar = (x, y, r) => { const q = r * 0.28, f = v => v.toFixed(1); return `M${f(x)} ${f(y - r)}L${f(x + q)} ${f(y - q)}L${f(x + r)} ${f(y)}L${f(x + q)} ${f(y + q)}L${f(x)} ${f(y + r)}L${f(x - q)} ${f(y + q)}L${f(x - r)} ${f(y)}L${f(x - q)} ${f(y - q)}Z`; };
const NFMIR = s => `<g transform="matrix(-1 0 0 1 96 0)">${s}</g>`;
const nfRaven = (c, ink, body, rim) => ({
  fig: `<path d="M96 98 92 80 82 66 76 56 78 44 74 32 66 22 54 18 42 22 34 28 20 34 8 42 20 44 34 44 40 52 36 58 44 60 40 66 50 66 46 74 40 84 34 98Z" fill="${body}" stroke="${rim}" stroke-width="1.3" stroke-linejoin="round"/>
    <path d="M70 70 86 86 78 90ZM62 24 66 14 70 26ZM56 19 58 9 62 20Z" fill="#0a0910"/>`,
  lit: `<circle cx="46" cy="31" r="3.4" fill="${c}"/>`,
  dark: `<path d="M34 37.5 13 41.5" stroke="${ink}" stroke-width="1.3" stroke-linecap="round"/><circle cx="46.8" cy="30.2" r="1" fill="#fff"/>`
});
const nfHorse = (c, ink, body, rim) => ({
  fig: `<path d="M84 98 80 80 76 62 70 46 62 30 60 22 58 10 54 22 48 26 40 34 30 46 20 56 14 62 10 68 12 74 20 76 28 74 36 70 44 68 52 72 56 84 58 98Z" fill="${body}" stroke="${rim}" stroke-width="1.3" stroke-linejoin="round"/>
    <path d="M57 14 56.5 21 54.5 22Z" fill="#0a0910"/>`,
  eye: `<path d="M40 39.5 49 36.5 46 41.5Z" fill="${c}"/>`,
  dark: `<path d="M44 68C47 61 46 55 41 51" fill="none" stroke="#0a0910" stroke-width="1.3" stroke-linecap="round"/><ellipse cx="15.5" cy="66.5" rx="1.6" ry="1.1" fill="${ink}"/>`
});
const NFDRAW = {
  4: (c, ink, body, rim) => ({
    back: `<circle cx="70" cy="24" r="22" fill="${c}" opacity=".32"/><circle cx="70" cy="24" r="15" fill="#eefaff" opacity=".72"/><circle cx="65" cy="20" r="3" fill="${c}" opacity=".35"/><circle cx="75" cy="29" r="2.2" fill="${c}" opacity=".3"/>`
      + [[12, 18], [30, 8], [88, 60], [8, 44], [92, 84], [26, 50], [84, 8]].map(([x, y], k) => `<circle cx="${x}" cy="${y}" r="${k % 2 ? 0.9 : 1.3}" fill="#eefaff" opacity=".7"/>`).join(''),
    fig: `<path d="M10 98 16 76 20 60 22 46 26 36 28 16 36 30 42 18 46 32 54 36 70 40 84 42 88 46 86 50 72 52 64 54 70 58 60 62 50 62 46 70 44 84 42 98Z" fill="${body}" stroke="${rim}" stroke-width="1.3" stroke-linejoin="round"/>
      <path d="M29.5 23 33.5 30.5 30.5 32ZM42.5 25 44.5 32 41.5 31.5Z" fill="#0a0910"/><path d="M16 80 11 84 17 85ZM19 66 13 70 19 72Z" fill="#15131b"/>`,
    lit: `<path d="M50 43.5 60 40 57 45.5Z" fill="${c}"/><path d="M67.5 54 69.5 58.5 71.5 54Z" fill="${c}" opacity=".9"/><circle cx="92.5" cy="52" r="1.6" fill="${c}" opacity=".7"/><circle cx="96" cy="48.5" r="1.1" fill="${c}" opacity=".55"/>`,
    dark: `<circle cx="86.5" cy="46" r="1.7" fill="${ink}"/><path d="M64 54 75 53" stroke="${ink}" stroke-width="1" stroke-linecap="round"/>`
  }),
  5: (c, ink, body, rim) => { const R = nfRaven(c, ink, body, rim); return {
    back: `<circle cx="58" cy="40" r="38" fill="none" stroke="${c}" stroke-width=".8" stroke-dasharray="3 5" opacity=".35"/><circle cx="58" cy="40" r="28" fill="none" stroke="${c}" stroke-width=".8" opacity=".25"/><circle cx="58" cy="40" r="32" fill="${c}" opacity=".12"/>`
      + [[22, 14], [86, 18], [14, 70], [90, 52]].map(([x, y]) => `<path d="${nfStar(x, y, 2.6)}" fill="${c}" opacity=".5"/>`).join(''),
    fig: R.fig, lit: R.lit, dark: R.dark }; },
  6: (c, ink, body, rim) => ({
    back: `<circle cx="48" cy="40" r="38" fill="${c}" opacity=".16"/>` + [[10, 12, 1.1], [24, 30, 0.8], [84, 16, 1.2], [76, 40, 0.8], [90, 34, 0.7], [14, 48, 0.9], [62, 6, 0.8]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff" opacity=".75"/>`).join(''),
    fig: `<path d="M0 98C4 78 18 64 32 58 28 48 27 36 31 25 35 15 41 10 48 10 55 10 61 15 65 25 69 36 68 48 64 58 78 64 92 78 96 98Z" fill="${body}" stroke="${rim}" stroke-width="1.2" stroke-linejoin="round"/>
      <path d="M48 21C41 21 37 29 37 38 37 47 42 53 48 53 54 53 59 47 59 38 59 29 55 21 48 21Z" fill="${ink}"/>`,
    lit: `<path d="M40.5 38.5q3 2.6 6 0M49.5 38.5q3 2.6 6 0" fill="none" stroke="${c}" stroke-width="1.7" stroke-linecap="round"/><path d="${nfStar(48, 27, 3.6)}" fill="${c}"/>`
      + [[18, 84, 2.6, 1], [30, 72, 1.8, 0.8], [70, 76, 2.4, 0.95], [82, 88, 1.7, 0.7], [58, 90, 2, 0.85], [40, 88, 1.5, 0.7], [10, 94, 1.4, 0.6], [88, 70, 1.3, 0.6]].map(([x, y, r, o]) => `<path d="${nfStar(x, y, r)}" fill="${c}" opacity="${o}"/>`).join(''),
    dark: ''
  }),
  7: (c, ink, body, rim) => { const H = nfHorse(c, ink, body, rim); return {
    back: `<circle cx="58" cy="50" r="36" fill="${c}" opacity=".2"/>` + [[16, 20], [84, 14], [30, 8], [8, 40]].map(([x, y]) => `<path d="M${x - 3} ${y}h6M${x} ${y - 3}v6M${x - 2.1} ${y - 2.1}l4.2 4.2M${x + 2.1} ${y - 2.1}l-4.2 4.2" stroke="#e6f6ff" stroke-width=".7" opacity=".7"/>`).join(''),
    fig: H.fig,
    lit: H.eye + `<path d="M62 26C72 30 80 40 84 52M64 32C76 38 86 50 90 64M68 40C80 48 88 62 92 78M72 50C82 58 88 72 90 88" fill="none" stroke="${c}" stroke-width="2.2" stroke-linecap="round"/><path d="M84 52 83 57M90 64 89 69M92 78 91 83" stroke="${c}" stroke-width="1.2" stroke-linecap="round"/><circle cx="6" cy="74" r="1.5" fill="${c}" opacity=".7"/><circle cx="2.5" cy="70" r="1.1" fill="${c}" opacity=".55"/>`,
    dark: H.dark }; },
  8: (c, ink, body, rim) => ({
    back: `<ellipse cx="48" cy="90" rx="48" ry="14" fill="${c}" opacity=".2"/><circle cx="48" cy="44" r="34" fill="${c}" opacity=".12"/>
      <path d="M18 70C14 58 22 50 16 38M80 70C84 58 76 50 82 38M30 18C28 10 34 6 32 0M66 18C68 10 62 6 64 0" fill="none" stroke="${c}" stroke-width="1.4" stroke-linecap="round" opacity=".35"/>`,
    fig: `<path d="M-2 98 4 80 12 74 22 70 30 72 36 66H60L66 72 74 70 84 74 92 80 98 98 88 92 80 98 70 92 60 98 48 92 36 98 26 92 16 98 8 92Z" fill="${body}" stroke="${rim}" stroke-width="1.2" stroke-linejoin="round"/>
      <path d="M48 14 32 20 27 42 31 66H65L69 42 64 20Z" fill="#15131b" stroke="${rim}" stroke-width="1.3" stroke-linejoin="round"/><path d="M32 20 33 9 38 15 42 6 46 14 50 4 54 13 59 8 62 16 64 20Z" fill="#15131b" stroke="${rim}" stroke-width="1.1" stroke-linejoin="round"/>
      <path d="M48 24 37 30 34 44 39 60H57L62 44 59 30Z" fill="${ink}"/>`,
    lit: `<circle cx="42" cy="41" r="3.1" fill="${c}"/><circle cx="54" cy="41" r="3.1" fill="${c}"/><path d="M40.5 53.5h15" stroke="${c}" stroke-width="2.2" stroke-dasharray="2.2 1.6"/><circle cx="50" cy="9" r="1.3" fill="${c}" opacity=".8"/>`,
    dark: `<path d="M48 45 46.4 49.5h3.2Z" fill="${ink}"/><path d="M42 6 44 12M59 8 57.5 13" stroke="#0a0910" stroke-width="1"/>`
  }),
  9: (c, ink, body, rim) => { const R = nfRaven(c, ink, body, rim); return {
    back: `<circle cx="40" cy="40" r="34" fill="${c}" opacity=".13"/><path d="M40 6A34 34 0 0 1 74 40M40 74A34 34 0 0 1 6 40" fill="none" stroke="${c}" stroke-width="1.2" opacity=".4"/><path d="M40 14A26 26 0 0 0 14 40M40 66A26 26 0 0 0 66 40" fill="none" stroke="${c}" stroke-width=".8" opacity=".3"/>`,
    fig: NFMIR(`<path d="M74 66C82 52 92 46 104 44L98 60C92 62 86 66 82 74ZM82 76C92 68 100 66 108 66L102 80C96 80 90 82 86 86Z" fill="#100f16" stroke="${rim}" stroke-width=".9" stroke-linejoin="round"/>` + R.fig),
    lit: NFMIR(R.lit), dark: NFMIR(R.dark) }; },
  10: (c, ink, body, rim) => ({
    back: `<circle cx="48" cy="40" r="40" fill="${c}" opacity=".3"/><circle cx="48" cy="40" r="30" fill="#ffe1a6" opacity=".72"/><circle cx="48" cy="40" r="30" fill="none" stroke="${c}" stroke-width="2" opacity=".7"/>`
      + Array.from({ length: 8 }, (_, k) => { const a = k * Math.PI / 4, p = r => `${(48 + r * Math.cos(a)).toFixed(1)} ${(40 + r * Math.sin(a)).toFixed(1)}`; return `<path d="M${p(9)}L${p(29)}" stroke="${c}" stroke-width="1.6" opacity=".55"/>`; }).join(''),
    fig: `<path d="M2 98C6 80 20 70 34 66H62C76 70 90 80 94 98Z" fill="${body}" stroke="${rim}" stroke-width="1.2"/>
      <path d="M48 22C38 22 32 30 32 42 32 54 38 62 48 62 58 62 64 54 64 42 64 30 58 22 48 22Z" fill="#14121c" stroke="${rim}" stroke-width="1.2"/><path d="M48 30C42 30 38 36 38 43 38 51 42 57 48 57 54 57 58 51 58 43 58 36 54 30 48 30Z" fill="${ink}"/>`,
    lit: Array.from({ length: 7 }, (_, k) => { const a = (-150 + k * 20) * Math.PI / 180, w = 0.11, p = (r, t) => `${(48 + r * Math.cos(t)).toFixed(1)} ${(42 + r * Math.sin(t)).toFixed(1)}`; return `<path d="M${p(21, a - w)}L${p(k % 2 ? 27 : 31, a)}L${p(21, a + w)}Z" fill="${c}"/>`; }).join('')
      + `<path d="M41 43.5h5.5M50 43.5h5.5" stroke="${c}" stroke-width="2.1" stroke-linecap="round"/><circle cx="48" cy="35.5" r="1.9" fill="${c}"/>`,
    dark: ''
  }),
  11: (c, ink, body, rim) => { const H = nfHorse(c, ink, body, rim); return {
    back: `<circle cx="60" cy="42" r="38" fill="${c}" opacity=".24"/><circle cx="60" cy="42" r="24" fill="#fff6d4" opacity=".5"/>`
      + Array.from({ length: 12 }, (_, k) => { const a = k * Math.PI / 6, p = r => `${(60 + r * Math.cos(a)).toFixed(1)} ${(42 + r * Math.sin(a)).toFixed(1)}`; return `<path d="M${p(28)}L${p(k % 2 ? 38 : 46)}" stroke="${c}" stroke-width="1.6" stroke-linecap="round" opacity="${k % 2 ? '.4' : '.65'}"/>`; }).join(''),
    fig: NFMIR(H.fig),
    lit: NFMIR(H.eye + `<path d="M62 26C72 30 80 40 84 52M64 32C76 38 86 50 90 64M68 40C80 48 88 62 92 78M72 50C82 58 88 72 90 88" fill="none" stroke="${c}" stroke-width="3" stroke-linecap="round"/>`
      + [[84, 52], [90, 64], [92, 78], [90, 88], [70, 30]].map(([x, y]) => `<path d="${nfStar(x + 3, y + 2, 3)}" fill="${c}"/>`).join('')),
    dark: NFMIR(H.dark) }; }
};
/* Lyden i entréen til de nye: klangen til aktens første vokter, transponert ned (q < 1), så den aldri blir lysere. */
function nfWdSnd(s, q) {
  if (s === 0) { tone(392 * q, 1.15, 0.5, 0.045, 'sine', 587 * q); tone(587 * q, 1.6, 0.9, 0.04, 'sine', 440 * q); }
  else if (s === 1) { tone(880 * q, 1.15, 1.4, 0.035, 'triangle'); tone(1319 * q, 1.45, 1.4, 0.028, 'triangle'); tone(1760 * q, 1.8, 1.5, 0.02, 'sine'); }
  else if (s === 2) { tone(311 * q, 1.15, 1.6, 0.035, 'sine'); tone(330 * q, 1.15, 1.6, 0.035, 'sine'); tone(622 * q, 1.7, 1.2, 0.02, 'sine', 587 * q); }
  else [392, 523, 659, 784, 1047].forEach((f, k) => tone(f * q, 1.15 + k * 0.11, 0.5, 0.04, 'triangle'));
}
/* MÅNEN ER FLAKSMÅLEREN. Ny måne når måleren er tom, så fire faser (7, 14, 21 og 28 av FACLUCKN), og fullmåne når den er full: da har neste utkast
   en sjelden ball. nfMoonD(p, r) = den lyse delen (p fra 0 til 1) av en voksende måne med radius r (lyset fra høyre). nfMoonEl tar plassen til
   luckBar med nøkkelen, og nfMoonRow (arket «Night luck») viser fasene med den du står i. */
const nfMoonD = (p, r) => { p = Math.max(0, Math.min(1, p)); if (p < 0.01) return ''; if (p > 0.99) return `M0 ${-r}A${r} ${r} 0 1 1 0 ${r}A${r} ${r} 0 1 1 0 ${-r}Z`; return `M0 ${-r}A${r} ${r} 0 0 1 0 ${r}A${(r * Math.abs(1 - 2 * p)).toFixed(2)} ${r} 0 0 ${p < 0.5 ? 0 : 1} 0 ${-r}Z`; };
const nfMoonSvg = (v, sz) => `<svg class="nfmo-s" viewBox="-12 -12 24 24" width="${sz}" height="${sz}" aria-hidden="true"><circle class="nfmo-d" r="10"/><path class="nfmo-l" d="${nfMoonD(v / FACLUCKN, 10)}"/><circle class="nfmo-r" r="10"/></svg>`;
const nfMoonEl = (v, cls) => `<span class="nfmoon${cls ? ' ' + cls : ''}${v >= FACLUCKN ? ' full' : ''}" role="img" aria-label="Night luck ${v} of ${FACLUCKN}">${nfMoonSvg(v, cls === 'wide' ? 40 : 30)}</span>`;
const NFMOONS = [0, 7, 14, 21, 28, 35];
const nfMoonRow = v => { const on = NFMOONS.filter(x => x * FACLUCKN / 35 <= v).length - 1; return `<div class="nfmo-row" aria-hidden="true">${NFMOONS.map((x, k) => `<span class="${k === on ? 'on' : ''}${k === NFMOONS.length - 1 ? ' full' : ''}">${nfMoonSvg(x * FACLUCKN / 35, 26)}<small>${k === 0 ? tl('new') : k === NFMOONS.length - 1 ? tl('full') : ''}</small></span>`).join('')}</div>`; };
/* Vokteren til akt a (0–3) på kartet: natta sin (o.wds på kartet etter løpet, ellers løpets), ellers aktens faste. */
const nfMapWd = (R, o, a) => POOL.warden[o && o.wds && o.wds[a] != null ? o.wds[a] : R ? nfWdAt(R, a + 1) : FACBOSS[a].wd] || POOL.warden[a];
let NFU = 0;
function nfWarden(i) {
  const pic = nfWardenPic(i); if (pic) return nfWardenFig(i, pic);
  const d = POOL.warden[i] || POOL.warden[0], c = (d[6] || {}).cc || '#ffffff', u = 'nfw' + (++NFU), ink = '#07060c', body = `url(#${u}c)`, rim = `url(#${u}r)`;
  /* back = lyset bak skikkelsen, fig = skikkelsen (mørk, med kantlys), lit = det som lyser (tegnes to ganger: uskarpt og skarpt), dark = mørke streker oppå det lyse. */
  let back = '', fig = '', lit = '', dark = '';
  if (NFDRAW[i]) ({ back, fig, lit, dark } = NFDRAW[i](c, ink, body, rim));   /* nf13: de åtte nye */
  else if (i === 0) {
    back = `<circle cx="48" cy="76" r="36" fill="${c}" opacity=".5"/><circle cx="48" cy="76" r="25" fill="#ffd9a8" opacity=".55"/>`;
    fig = `<path d="M-2 98 3 78 12 86 18 70 28 80 34 66 48 78 62 66 68 80 78 70 84 86 93 78 98 98Z" fill="${body}" stroke="${rim}" stroke-width="1.2" stroke-linejoin="round"/>
      <path d="M21 2 37 18C44 15 52 15 59 18L75 2C73 17 75 28 74 38L81 47 73 50 76 58 67 58 63 66 56 63 48 76 40 63 33 66 29 58 20 58 23 50 15 47 22 38C21 28 23 17 21 2Z" fill="#15131b" stroke="${rim}" stroke-width="1.3" stroke-linejoin="round"/>
      <path d="M26 12 35 21 29 29ZM70 12 61 21 67 29Z" fill="#0a0910"/><path d="M48 36 43 58 48 70 53 58Z" fill="#0c0b12"/>`;
    lit = `<path d="M29 36 45 43 33 47.5ZM67 36 51 43 63 47.5Z" fill="${c}"/><path d="M41.5 60.5 43.4 66.5 45.6 61.6ZM54.5 60.5 52.6 66.5 50.4 61.6Z" fill="${c}"/><path d="M45 66 48 71 51 66Z" fill="${c}" opacity=".9"/>`;
  } else if (i === 1) {
    back = `<circle cx="48" cy="38" r="33" fill="${c}"/><circle cx="37" cy="27" r="5" fill="#8aa6dc" opacity=".35"/><circle cx="60" cy="20" r="3" fill="#8aa6dc" opacity=".3"/><circle cx="64" cy="45" r="6.5" fill="#8aa6dc" opacity=".28"/><circle cx="30" cy="48" r="3.5" fill="#8aa6dc" opacity=".28"/>`;
    fig = `<path d="M2 98C4 80 20 70 34 67H62C76 70 92 80 94 98Z" fill="${body}" stroke="${rim}" stroke-width="1.2"/>
      <path d="M48 12C33 12 26 27 26 44 26 56 30 64 35 70H61C66 64 70 56 70 44 70 27 63 12 48 12Z" fill="#12111a" stroke="#0a0910" stroke-width="1"/>
      <path d="M48 24C40 24 35 33 35 44 35 54 40 62 48 62 56 62 61 54 61 44 61 33 56 24 48 24Z" fill="${ink}"/><circle cx="48" cy="74" r="2.4" fill="${c}" opacity=".85"/>`;
    lit = `<path d="M52 29a13.5 15 0 1 0 0 28 10.5 14 0 1 1 0-28z" fill="${c}"/>`;
  } else if (i === 2) {
    back = `<circle cx="48" cy="42" r="40" fill="none" stroke="${c}" stroke-width=".8" opacity=".3"/><circle cx="48" cy="42" r="30" fill="none" stroke="${c}" stroke-width=".8" opacity=".22"/><circle cx="48" cy="42" r="34" fill="${c}" opacity=".14"/>
      <path d="M30 34C18 26 22 14 10 6M26 44C10 40 12 26 0 20M66 34C78 26 74 14 86 6M70 44C86 40 84 26 96 20M34 26C28 16 34 8 28 0M62 26C68 16 62 8 68 0" fill="none" stroke="#1d1827" stroke-width="6" stroke-linecap="round"/>
      <path d="M30 34C18 26 22 14 10 6M66 34C78 26 74 14 86 6M34 26C28 16 34 8 28 0M62 26C68 16 62 8 68 0" fill="none" stroke="${c}" stroke-width="1" stroke-linecap="round" opacity=".5"/>`;
    fig = `<path d="M2 98C4 82 20 72 34 68H62C76 72 92 82 94 98Z" fill="${body}" stroke="${rim}" stroke-width="1.2"/>
      <path d="M48 14C33 14 25 28 25 44 25 56 30 64 36 70H60C66 64 71 56 71 44 71 28 63 14 48 14Z" fill="#14121c" stroke="${rim}" stroke-width="1.2"/>
      <path d="M48 24C39 24 33 33 33 44 33 55 39 63 48 63 57 63 63 55 63 44 63 33 57 24 48 24Z" fill="${ink}"/>`;
    lit = `<path d="M48 26C40 26 35 34 35 44 35 54 40 61 48 61Z" fill="${c}"/><circle cx="55.5" cy="43" r="6" fill="none" stroke="${c}" stroke-width="1.8"/><circle cx="55.5" cy="43" r="2.4" fill="${c}"/><path d="M55.5 33.5v2.2M62 36.5l-1.6 1.6M49 36.5l1.6 1.6M55.5 52.5v-2.2M62 49.5l-1.6-1.6" stroke="${c}" stroke-width="1.1" stroke-linecap="round" fill="none"/>`;
    dark = `<path d="M38 43.5Q41.5 47 45 43.5" fill="none" stroke="${ink}" stroke-width="1.8" stroke-linecap="round"/><path d="M45 27 42.5 34 46 38.5 43.5 46 46.5 52" fill="none" stroke="${ink}" stroke-width="1" stroke-linejoin="round" opacity=".85"/>`;
  } else {
    back = `<circle cx="48" cy="70" r="40" fill="${c}" opacity=".3"/><circle cx="48" cy="70" r="29" fill="#fff0c4" opacity=".75"/>` + Array.from({ length: 11 }, (_, k) => { const a = (-170 + k * 16) * Math.PI / 180, w = 0.055, r1 = 33, r2 = k % 2 ? 46 : 58, p = (r, t) => `${(48 + r * Math.cos(t)).toFixed(1)} ${(70 + r * Math.sin(t)).toFixed(1)}`; return `<path d="M${p(r1, a - w)}L${p(r2, a)}L${p(r1, a + w)}Z" fill="${c}" opacity="${k % 2 ? '.55' : '.9'}"/>`; }).join('');
    fig = `<path d="M-2 98 4 74 30 66 36 72H60L66 66 92 74 98 98Z" fill="${body}" stroke="${rim}" stroke-width="1.2" stroke-linejoin="round"/><path d="M4 74 30 66 33 76 8 84ZM92 74 66 66 63 76 88 84Z" fill="#1d1a24" stroke="${rim}" stroke-width="1" stroke-linejoin="round"/>
      <path d="M48 10 31 18 25 44 31 68H65L71 44 65 18Z" fill="#15131b" stroke="${rim}" stroke-width="1.3" stroke-linejoin="round"/><path d="M48 10V22M31 18 40 27M65 18 56 27" stroke="#0a0910" stroke-width="1.2" fill="none"/>
      <path d="M48 24 37 30 33 44 38 60H58L63 44 59 30Z" fill="${ink}"/>`;
    lit = `<path d="M35 41H61L59 48H37Z" fill="${c}"/><circle cx="48" cy="32" r="2.6" fill="${c}"/><path d="M45 53H51L50 58H46Z" fill="${c}" opacity=".7"/>`;
  }
  return `<svg class="nfwd w${i}"${nfWardenSrc(i) ? ` data-nfp="${i}"` : ''} viewBox="0 0 96 96" role="img" aria-label="${esc(d[0])}"><defs><radialGradient id="${u}g" cx="50%" cy="46%" r="62%"><stop offset="0" stop-color="${c}" stop-opacity=".42"/><stop offset=".6" stop-color="${c}" stop-opacity=".08"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient><linearGradient id="${u}c" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#262330"/><stop offset="1" stop-color="#0a090f"/></linearGradient><linearGradient id="${u}r" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c}" stop-opacity=".85"/><stop offset="1" stop-color="${c}" stop-opacity=".12"/></linearGradient><filter id="${u}b" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="2.6"/></filter><filter id="${u}s" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="5"/></filter></defs>
    <rect class="nfw-bg" width="96" height="96" fill="#0b0a11"/><rect class="nfw-bg" width="96" height="96" fill="url(#${u}g)"/><g filter="url(#${u}s)" opacity=".7">${back}</g>${back}${fig}
    <g filter="url(#${u}b)" opacity=".95">${lit}</g>${lit}${dark}</svg>`;
}
/* Det vokteren sier i entréen, og i én linje på kortet før kampen. Typen og stilen til laget røpes ikke (Jazz 9.12). */
const NFQ = ['The sun is going down. So are you.', 'The tide comes in at midnight.', 'Sleep, if you can. I never do.', 'You made it to morning. Now earn it.'];
/* nf13: de åtte nye (plass 4–11). */
NFQ.push('I chase the moon every night. Tonight I caught you.', 'I fly out at dusk and see everything. I saw you coming.', 'I am the night. You are only passing through.', 'Frost falls from my mane. Feel it settle.',
  'I left my grave for this. Make it worth it.', 'I remember every trainer who fell here.', 'I drive the sun across the sky. Out of my way.', 'My mane lights the whole sky. Try to look.');
/* KARTET OVER NATTA. De 16 stegene ligger i fire bånd, nederst til øverst: Dusk, Midnight, The Small Hours og Daybreak. Veien snor seg oppover fra
   byen i skumringen (NFROAD[0]), og hver akt ender hos vokteren (hvert fjerde punkt). Himmelen er framdriften: skumring nederst, natt i midten og første lys øverst.
   Hvert bånd har sitt eget kjennetegn, så du ser hvor i natta du er: byen og den lave sola, månen og et stjerneskudd, nordlyset i de små timene, og gryet.
   NFPT = punktene i en rute på 360 × 300, nfRoadD(a, b) = veien fra punkt a til b som en myk kurve, NFSTARS = stjernene (faste, så de ikke hopper).
   Flammen på markøren er seiersrekka: nfHeat(n) = 1 ved én seier, 3 ved fem og rundt 4,5 ved seksten (logaritmisk, så den har rom å vokse). */
const NFPT = [[46, 274], [118, 262], [192, 270], [284, 250], [226, 204], [154, 192], [86, 202], [44, 172], [106, 128], [178, 116], [250, 126], [316, 100], [256, 54], [186, 42], [118, 52], [58, 30]];
const NFROAD = [[13, 289]].concat(NFPT);
const nfRoadD = (a, b) => { const P = NFROAD; let d = `M${P[a][0]} ${P[a][1]}`; for (let i = a; i < b; i++) { const p0 = P[Math.max(0, i - 1)], p1 = P[i], p2 = P[i + 1], p3 = P[Math.min(P.length - 1, i + 2)]; d += `C${(p1[0] + (p2[0] - p0[0]) / 6).toFixed(1)} ${(p1[1] + (p2[1] - p0[1]) / 6).toFixed(1)} ${(p2[0] - (p3[0] - p1[0]) / 6).toFixed(1)} ${(p2[1] - (p3[1] - p1[1]) / 6).toFixed(1)} ${p2[0]} ${p2[1]}`; } return d; };
const NFSTARS = (() => { let s = 7; const r = () => (s = s * 16807 % 2147483647) / 2147483647, l = []; for (let i = 0; i < 52; i++) { const y = 18 + r() * 214, x = 6 + r() * 348; l.push([+x.toFixed(1), +y.toFixed(1), +(0.5 + r() * 0.8).toFixed(2), i % 3]); } return l; })();
const nfHeat = n => n > 0 ? Math.min(6, 1 + 2 * Math.log(n) / Math.log(5)) : 0;
/* o.pos = steget du står foran (ellers løpets), o.streak = rekka, o.walk = markøren går fra forrige punkt, o.done = natta er klar (første lys), o.lost = flammen er ute. */
/* Lucky Run (Jazz sitt bilde 19.36, hubens valg 1A): månen på kartet er flaksmåleren, og ved flaks 0 sto den som en tom sirkel uten forklaring (til høyre mellom
   Midnight og Daybreak); i et heldig løp gjelder den heller ikke (hver ball er bedre). Den vises først når det er flaks å vise, og ikke i et heldig løp.
   localStorage fokusdex.nfmo = '0' gir det gamle. */
const nfMoonHide = lucky => { try { if (localStorage.getItem('fokusdex.nfmo') === '0') return false; } catch (_) {} return !!lucky || !(facLuck() > 0); };
function nfMapEl(R, o = {}) {
  const N = FACN * FACEND, pos = Math.max(0, Math.min(N, o.pos != null ? o.pos : (R.round - 1) * FACN + R.w)), act = Math.min(FACEND, Math.floor(pos / FACN) + 1), st = o.streak != null ? o.streak : R.streak | 0, heat = o.lost ? 0 : nfHeat(st);
  const u = 'nfm' + (++NFU), W = POOL.warden, sym = S.fac.sym | 0, cc = a => (nfMapWd(R, o, a)[6] || {}).cc, dawn = !!o.done, lucky = nf2() && !!R && !!(R.seal || R.gx) && !dawn && !o.lost;
  const stars = NFSTARS.map(([x, y, r, k]) => `<circle class="nf-st k${k}" cx="${x}" cy="${y}" r="${r}" opacity="${(Math.max(0.1, 1 - Math.abs(y - 140) / 150) * (dawn && y < 110 ? 0.2 : 0.9)).toFixed(2)}"/>`).join('');
  const nodes = NFPT.map(([x, y], i) => { const boss = i % FACN === FACN - 1, a = Math.floor(i / FACN), s = i < pos ? 'done' : i === pos && !o.lost ? 'next' : 'far';
    if (boss) return `<g class="nf-w ${s}${sym > a ? ' held' : ''}${dawn && i === N - 1 ? ' sun' : ''}" style="--wc:${cc(a)}" transform="translate(${x} ${y})">${dawn && i === N - 1 ? `<g class="nf-rays">${Array.from({ length: 12 }, (_, k) => `<path d="M0 -24V-${k % 2 ? 31 : 38}" transform="rotate(${k * 30})"/>`).join('')}</g>` : ''}<circle class="nf-wh" r="23"/><circle class="nf-wb" r="16.5"/><g class="nf-wi" transform="translate(-11 -11) scale(.917)"><path fill-rule="evenodd" d="${NFSIG[a + 1]}"/></g></g>`;
    return `<g class="nf-n ${s}" transform="translate(${x} ${y})">${s === 'next' ? '<circle class="nf-np" r="9"/>' : ''}<circle class="nf-nb" r="${s === 'done' ? 5 : s === 'next' ? 6 : 4}"/></g>`; }).join('');
  const lab = FACACT.slice(1).map((n, a) => `<text class="nf-al${a + 1 === act && !dawn && !o.lost ? ' on' : ''}" x="${a === 2 ? 10 : 350}" y="${[291, 218, 146, 70][a]}" text-anchor="${a === 2 ? 'start' : 'end'}">${['I', 'II', 'III', 'IV'][a]} · ${esc(n.toUpperCase())}</text>`).join('');
  /* Markøren står på det siste steget du klarte (byen før det første). På en vokter løftes den, så seglet synes. Når natta er klar, er sola markøren. */
  const m = NFROAD[pos], p = NFROAD[Math.max(0, pos - 1)], lift = pos > 0 && pos % FACN === 0 ? -15 : 0;
  const fc = heat >= 4 ? ['#fff6d8', '#ffd76a', '#bfe2ff'] : heat >= 3 ? ['#ffeab0', '#ffb347', '#ffffff'] : heat >= 2 ? ['#ffd690', '#ff9a3c', '#fff6dc'] : ['#ffc27e', '#ff8a3c', '#fff1d0'];
  const sparks = heat < 2 ? '' : Array.from({ length: heat >= 4 ? 6 : heat >= 3 ? 4 : 2 }, (_, k) => `<circle class="nf-sp" style="--d:${(k * 0.31).toFixed(2)}s;--x:${(k % 2 ? 1 : -1) * (3 + k * 1.6)}px" r="1" cy="-17" fill="#ffe0a8"/>`).join('');
  const flame = o.lost ? `<g class="nf-out"><path d="M0 -4C-3 -9 3 -12 0 -18C-2 -22 2 -25 0 -29" fill="none" stroke="#b9b6c4" stroke-width="1.4" stroke-linecap="round" opacity=".7"/><circle r="2.6" cy="-1" fill="#5a5766"/></g>`
    : `<circle class="nf-fg" r="${(13 + 3 * heat).toFixed(1)}" cy="-6" fill="url(#${u}f)"/><g class="nf-fl" transform="scale(${(0.72 + 0.14 * heat).toFixed(2)})"><path class="nf-f1" fill="${fc[1]}" d="M0 -22C6 -14 10 -9 10 -2A10 10 0 0 1 -10 -2C-10 -8 -5 -11 0 -22Z"/><path class="nf-f2" fill="${fc[0]}" d="M0 -14C3.5 -9 5.5 -6 5.5 -1.5A5.5 5.5 0 0 1 -5.5 -1.5C-5.5 -5 -3 -7 0 -14Z"/><circle r="2.2" cy="-1.5" fill="${fc[2]}"/></g>${sparks}`;
  const me = dawn ? '' : `<g transform="translate(${m[0]} ${m[1] + lift})"><g class="nf-me${o.walk && pos > 0 ? ' walk' : ''}" style="--fx:${p[0] - m[0]}px;--fy:${p[1] - m[1] - lift}px">${flame}</g></g>`;
  return `<div class="nfmap${dawn ? ' dawn' : ''}${o.lost ? ' lost' : ''}${lucky ? ' lucky' : ''}" role="img" aria-label="${esc(dawn ? tl('The night is cleared: first light.') : tl('The night: {a}, step {n} of {m}. {s} wins in a row.', { a: FACACT[act], n: Math.min(FACN, pos % FACN + 1), m: FACN, s: st }))}">
    <svg class="nfmap-s" viewBox="0 0 360 300" preserveAspectRatio="xMidYMid slice"><defs>
      <linearGradient id="${u}s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4b3a5e"/><stop offset=".11" stop-color="#2b264a"/><stop offset=".3" stop-color="#121a3c"/><stop offset=".52" stop-color="#080a1b"/><stop offset=".72" stop-color="#17123b"/><stop offset=".86" stop-color="#4a215c"/><stop offset=".95" stop-color="#a8424c"/><stop offset="1" stop-color="#e2803f"/></linearGradient>
      <radialGradient id="${u}d" cx="4%" cy="100%" r="46%"><stop offset="0" stop-color="#ffd48a" stop-opacity=".95"/><stop offset=".3" stop-color="#ff8f4f" stop-opacity=".5"/><stop offset="1" stop-color="#ff8f4f" stop-opacity="0"/></radialGradient>
      <linearGradient id="${u}a" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe9ad"/><stop offset=".12" stop-color="#f6a56d"/><stop offset=".26" stop-color="#8d5a8a" stop-opacity=".8"/><stop offset=".42" stop-color="#3c3a72" stop-opacity="0"/></linearGradient>
      <radialGradient id="${u}b" cx="16%" cy="10%" r="56%"><stop offset="0" stop-color="#fff6d6" stop-opacity=".95"/><stop offset=".35" stop-color="#ffcf80" stop-opacity=".4"/><stop offset="1" stop-color="#ffcf80" stop-opacity="0"/></radialGradient>
      <radialGradient id="${u}m"><stop offset="0" stop-color="#bcd4ff" stop-opacity=".3"/><stop offset="1" stop-color="#bcd4ff" stop-opacity="0"/></radialGradient>
      <radialGradient id="${u}f"><stop offset="0" stop-color="#ffbf5e" stop-opacity=".7"/><stop offset="1" stop-color="#ff8a3c" stop-opacity="0"/></radialGradient>
      <linearGradient id="${u}h" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#04040a" stop-opacity=".6"/><stop offset="1" stop-color="#04040a" stop-opacity="0"/></linearGradient>
      <linearGradient id="${u}k" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#04040a" stop-opacity=".34"/><stop offset=".8" stop-color="#04040a" stop-opacity=".3"/><stop offset="1" stop-color="#04040a" stop-opacity="0"/></linearGradient></defs>
    <rect width="360" height="300" fill="url(#${u}s)"/><rect width="360" height="300" fill="url(#${u}d)"/>${dawn ? `<g class="nf-dawn"><rect width="360" height="300" fill="url(#${u}a)"/><rect width="360" height="300" fill="url(#${u}b)"/></g>` : ''}
    ${stars}${nf2() ? nfMoonHide(lucky) ? '' : `<g class="nf-moon nfmo-map${facLuck() >= FACLUCKN ? ' full' : ''}" transform="translate(322 172)"><circle r="27" fill="url(#${u}m)"/><circle class="nfmo-d" r="9.4"/><path class="nfmo-l" d="${nfMoonD(facLuck() / FACLUCKN, 9.4)}"/><circle class="nfmo-r" r="9.4"/></g>` : `<g class="nf-moon" transform="translate(322 172)"><circle r="27" fill="url(#${u}m)"/><path d="M2.5 -9a9.4 9.4 0 1 0 6.7 12.3A7.5 7.5 0 0 1 2.5 -9z" fill="#e8efff"/></g>`}
    <path class="nf-shoot" d="M108 164l22 7" fill="none" stroke="#fff" stroke-width="1.1" stroke-linecap="round"/>
    <path class="nf-au a" d="M-10 121C52 98 118 133 198 106S318 98 372 114" fill="none" stroke="#6fffd2" stroke-width="11" stroke-linecap="round"/><path class="nf-au b" d="M-10 104C70 122 140 86 214 110S322 118 372 96" fill="none" stroke="#b28cff" stroke-width="8" stroke-linecap="round"/>
    <path d="M0 238C40 224 76 242 124 230S214 216 262 232 330 224 360 234V266H0Z" fill="url(#${u}h)"/><path d="M0 162C50 148 96 166 150 154S250 142 300 156 340 152 360 158V190H0Z" fill="url(#${u}h)"/><path d="M0 88C44 76 100 92 160 80S256 70 306 84 344 78 360 86V116H0Z" fill="url(#${u}h)"/>
    <g class="nf-city"><path d="M0 300V283h5v-6h6v6h3v-11h7v11h4v-5h6v5h3v-8h6v8h5v-4h6v4h7v-2h8v17Z" fill="#1b0f26"/><path d="M7 285h2v2H7zM16 277h2v2h-2zM16 284h2v2h-2zM27 282h2v2h-2zM36 280h2v2h-2zM47 284h2v2h-2z" fill="#ffd58a"/></g>
    ${dawn || o.lost || act >= FACEND ? '' : `<rect width="360" height="${(FACEND - act) * 75 + 6}" fill="url(#${u}k)"/>`}
    ${pos < N ? `<path class="nf-rd far" d="${nfRoadD(pos, N)}"/>` : ''}${pos > 0 ? `<path class="nf-rd done" d="${nfRoadD(0, pos)}"/>` : ''}${pos < N && !o.lost ? `<path class="nf-rd nxt" d="${nfRoadD(pos, pos + 1)}"/>` : ''}
    ${lab}${nodes}${me}${lucky ? `<path class="nf-lk" d="M0 1H360"/><text class="nf-lkt" x="352" y="14" text-anchor="end">${esc(tl('LUCKY RUN'))}</text>` : ''}</svg></div>`;
}
/* VOKTERENS ENTRÉ, første gang kortet før kampen viser vokteren i løpet: mørket senker seg, seglet tennes, navnet slår inn på ett tungt slag, og skikkelsen
   trer fram fra silhuett. Rundt tre sekunder, og et trykk hopper over. Uten bevegelse (calm) vises bare kortet. Lyden er syntetisert, én klang per vokter. */
function nfEntrance(i) {
  const o = $('#ov'), d = POOL.warden[i]; if (!o || !d || calm()) return;
  const e = d[6] || {}, el = document.createElement('button'); el.type = 'button'; el.className = 'nfent w' + i; el.dataset.a = 'nfentskip'; el.style.setProperty('--wc', e.cc); el.setAttribute('aria-label', `${d[0]}, ${e.ep}. Tap to skip.`);
  el.innerHTML = `<span class="nfent-sg">${nfSigil(nfWdAct(i) + 1)}</span><span class="nfent-rg" aria-hidden="true"></span><span class="nfent-p${nfWardenSrc(i) ? ' pic' : ''}">${nfWarden(i)}</span><span class="nfent-k">${esc(e.cn.toUpperCase())}</span><b class="nfent-n">${esc(d[0].toUpperCase())}</b><span class="nfent-e">${esc(e.ep)}</span><span class="nfent-q">“${esc(tl(NFQ[i]))}”</span><small class="nfent-s">${tl('tap to skip')}</small>`;
  o.appendChild(el); BT.nfent = setTimeout(nfEntEnd, 3900);
  try {
    /* Slaget kommer 0,9 s inn, sammen med navnet. Før det: en lav tone som stiger. Etter: vokterens egen klang. */
    tone(49, 0, 1.0, 0.06, 'sawtooth', 62); noise(0.1, 0.8, 0.022, 300, 1600);
    tone(55, 0.9, 1.3, 0.11, 'sawtooth', 36); tone(110, 0.9, 0.7, 0.06, 'triangle', 55); noise(0.9, 0.35, 0.07, 1800, 180); setTimeout(() => buzz([70, 40, 180]), 900);
    if (i >= 4) nfWdSnd(nfWdAct(i), NFWD[nfWdAct(i)].indexOf(i) === 1 ? 0.891 : 0.794);   /* nf13 */
    else if (i === 0) { tone(392, 1.15, 0.5, 0.045, 'sine', 587); tone(587, 1.6, 0.9, 0.04, 'sine', 440); }
    else if (i === 1) { tone(880, 1.15, 1.4, 0.035, 'triangle'); tone(1319, 1.45, 1.4, 0.028, 'triangle'); tone(1760, 1.8, 1.5, 0.02, 'sine'); }
    else if (i === 2) { tone(311, 1.15, 1.6, 0.035, 'sine'); tone(330, 1.15, 1.6, 0.035, 'sine'); tone(622, 1.7, 1.2, 0.02, 'sine', 587); }
    else [392, 523, 659, 784, 1047].forEach((f, k) => tone(f, 1.15 + k * 0.11, 0.5, 0.04, 'triangle'));
  } catch (_) {}
}
function nfEntEnd() { clearTimeout(BT.nfent); BT.nfent = 0; const el = $('#ov .nfent'); if (!el) return; el.classList.add('out'); setTimeout(() => { if (el.parentNode) el.parentNode.removeChild(el); }, 420); }
/* nf7: AKTKORTET, når en ny akt begynner. NFACTQ = linja under navnet. */
const NFACTQ = ['', 'The sun goes down over the city.', 'The moon is up, and the road is long.', 'Everyone else is asleep.', 'One last climb before the sun.'];
function nfActCard(a) {
  const o = $('#ov'); if (!o || calm() || !FACACT[a]) return;
  const el = document.createElement('button'); el.type = 'button'; el.className = 'nfact a' + a; el.dataset.a = 'nfactskip'; el.setAttribute('aria-label', `Act ${a}: ${FACACT[a]}. Tap to skip.`);
  el.innerHTML = `<span class="nfact-k">${esc(FACNAME.toUpperCase())} · ACT ${['', 'I', 'II', 'III', 'IV'][a]}</span><span class="nfact-r">${['', 'I', 'II', 'III', 'IV'][a]}</span><b class="nfact-n">${esc(FACACT[a].toUpperCase())}</b><span class="nfact-q">${esc(tl(NFACTQ[a]))}</span>`;
  o.appendChild(el); BT.nfactT = setTimeout(nfActEnd, 2300);
  try { const f = [147, 131, 117, 196][a - 1]; tone(f, 0, 1.6, 0.05, 'sine'); tone(f * 1.5, 0.12, 1.4, 0.03, 'sine'); tone(f * 4, 0.45, 0.9, 0.03, 'triangle'); tone(f * 6, 0.62, 1.1, 0.02, 'triangle'); } catch (_) {}
}
function nfActEnd() { clearTimeout(BT.nfactT); BT.nfactT = 0; const el = $('#ov .nfact'); if (!el) return; el.classList.add('out'); setTimeout(() => { if (el.parentNode) el.parentNode.removeChild(el); }, 380); }
/* fd4 (v138) og nf3: «stigen» er nå kartet over natta, med linja om neste premie og pakkene i løpet under. */
function fbLadder(R, o) {
  const st = R.streak || 0, boss = R.w === FACN - 1, hunt = !!(R.node && R.node.k === 'h');
  const next = boss ? (R.round >= 2 ? 'Warden Packs' : 'Sigil Packs') : hunt ? 'better packs' : (st + 1) % 3 === 0 ? 'packs, and one more for 3 in a row' : 'packs';   /* ptx4 (polish 15.12): en seier gir ofte flere pakker (fbPacks), så linja sier «packs» */
  return `<div class="fblad nflad">${nfMapEl(R, o)}<p class="sm"><b>${tl('Next win')}:</b> ${tl(next)} · ${tl('Packs this run')}: <b class="tn">${fbPkLine()}</b>${R.round <= 2 ? ' · ' + tl('A new draft after {a}', { a: FACACT[2] }) : ''}</p></div>`;
}
const nfHead = (R, right) => `<div class="row" style="justify-content:space-between"><button type="button" class="btn sm2" data-a="home">Back</button><span class="pill tn">${esc(right)}</span></div>`;
/* Veivalget (bare med FACFORK = 1 i league.js): nodene som tilbys på steget, med premien på hver. Valget er bindende (facNode). */
const NFOPT = { b: ['Battle', 'A trainer. The team stays hidden until the battle.', 'a pack'], h: ['Hunter', 'A stronger team, with an ace worth taking.', 'a better pack'], s: ['Scout', 'No battle. Three new rentals: take one in, or leave them.', 'no pack'] };
function nfChoose(R, opts) {
  const act = Math.max(1, Math.min(FACEND, R.round));
  ov(`${nfHead(R, `${FACACT[act]} · ${R.w + 1} / ${FACN}`)}${fbLadder(R, { walk: BT.nfwalk })}
    <div><div class="lab">${tl('Choose your next stop')}</div><div class="nfopts">${opts.map(k => `<button type="button" class="nfopt k-${k}" data-a="nfgo" data-k="${k}"><b>${tl(NFOPT[k][0])}</b><span class="sm">${tl(NFOPT[k][1])}</span><small class="tn">${tl('Prize')}: ${tl(NFOPT[k][2])}</small></button>`).join('')}</div></div>`, 'tint fbbg nfbg a' + act, 'var(--t8)');
  BT.nfwalk = 0;
}
/* Scout (bare med FACFORK = 1): tre nye mot dine fire. BT.nfsc = { j: den nye du ser på, i: den av dine som går ut }. */
function nfScout(R) {
  const l = R.node.offer || [], W = BT.nfsc || (BT.nfsc = { j: -1, i: fbWeak(R.team) }), act = Math.max(1, Math.min(FACEND, R.round));
  const tile = (m, k, a, on) => `<button type="button" class="ft open${on ? ' on sel' : ''}" data-a="${a}" data-k="${k}" style="--tc:var(--t${mTypes(m)[0]})">${spr(m.id, { mega: m.mega, sh: m.sh })}<b>${esc(mName(m))}</b><b class="fbn tn">${fbNum(m)}</b>${rateEl(m, { sm: 1 })}</button>`;
  ov(`${nfHead(R, `${FACACT[act]} · ${tl('Scout')}`)}<div><h1 class="big">${tl('Scout')}</h1><p class="mut" style="margin-top:6px">${tl('Three new rentals. Take one in for one of yours, or leave them. No battle here, and no pack.')}</p></div>
    <div><div class="lab">${tl('New')}</div><div class="fts pickn nfsc">${l.map((m, j) => tile(m, j, 'nfscj', W.j === j)).join('')}</div></div>
    <div><div class="lab">${tl('Yours · tap the one that leaves')}</div><div class="fts pickn nfsc">${R.team.map((m, k) => tile(m, k, 'nfsci', W.i === k)).join('')}</div></div>
    ${W.j >= 0 && l[W.j] && R.team[W.i] ? fbDuel(l[W.j], R.team[W.i], { la: 'New', lb: 'Yours' }) : ''}
    <div class="acts"><button type="button" class="btn gold" data-a="nfsctake"${W.j >= 0 ? '' : ' disabled'}>${W.j >= 0 ? tl('Take it in') : tl('Pick one of the three')}</button><button type="button" class="btn" data-a="nfscskip">${tl('Leave them')}</button></div>`, 'tint fbbg nfbg a' + act, 'var(--t8)');
}
/* ptx4 (polish 15.12): det første løpet etter at seglet ble gitt, bryter det av seg selv (facStart: S.fac.fs1, R.fsb). Nå sies det fra, én gang. */
const fsBroke = () => { const R = S.fac.run; if (!R || !R.fsb) return; delete R.fsb; save(); setTimeout(() => { sfx.fav(); toast(tl('Your Fortune Seal broke: a lucky run.')); }, 450); };
function facScreen() {
  const R = S.fac.run; if (!R) return;
  tPre({ nf: 1 });   /* vs1: arenafila til natta hentes nå */
  if (R.offer) return facDraw(R);
  /* nf3: veivalget og Scout (bare med FACFORK), ellers kartet over natta og kortet før kampen. */
  if (R.node && R.node.k === 's') return nfScout(R);
  { const opts = facOpts(R); if (!R.node && !R.foe && opts.length > 1) return nfChoose(R, opts); }
  const f = facFoe(), tr = facInfo(f), tier = TIER(tr.kind), act = Math.max(1, Math.min(FACEND, R.round)), wd = f.boss && f.k === 'warden' ? POOL.warden[f.i] : null, W = wd ? wd[6] || {} : null;
  const foe = wd
    ? `<div class="card nfwc" style="--wc:${W.cc}"><span class="nfwc-p">${tsprite(tr.img)}</span><div class="nfwc-t"><span class="nfwc-k">${esc(W.cn)}</span><b class="nfwc-n">${esc(wd[0])}</b><span class="nfwc-e">${esc(W.ep)}</span><span class="nfwc-q">“${esc(tl(NFQ[f.i]))}”</span></div><div class="nfwc-s">${nfSigil(f.sym)}<span><b>${tl('{s} Sigil at stake', { s: FACSYM[f.sym] })}</b><small class="tn">${(S.fac.sym | 0) >= f.sym ? tl('You hold it already') + ' · ' : ''}${f.team.length} Pokémon · Lv ${FACLV}</small></span></div></div>`
    : `<div class="card k-${tier}"${kst(tr)}><div class="pre-foe">${tsprite(tr.img)}<div class="sp"><div class="sm">${f.boss ? `${esc(RARE[tr.kind] ? RARE[tr.kind][0].toUpperCase() + RARE[tr.kind].slice(1) : 'Boss')} · ${esc(tr.cn)} · extra rewards` : f.hunt ? tl('Hunter · a stronger team, with an ace') : `${FACNAME} · ${FACACT[act]}${tr.ep ? ' · ' + esc(tl(tr.ep)) : ''}`}</div><b class="${f.boss ? 'bossn' : ''}" style="font-size:19px">${esc(who(tr))}</b><div class="sm tn" style="margin-top:4px">${f.team.length} Pokémon at Lv ${FACLV}</div></div></div></div>`;
  ov(`${nfHead(R, `${FACACT[act]} · ${R.w + 1} / ${FACN}`)}${R.team ? fbLadder(R, { walk: BT.nfwalk }) : ''}
    ${foe}
    <div><div class="lab">Your rentals · tap the one that leads</div><div class="lineup${BT.fmarch ? ' march' : ''}">${R.team.map((m, i) => `<button type="button" data-a="flead" data-k="${i}" style="--i:${i}" class="${i ? '' : 'lead'}">${spr(m.id, { it: m.item, mega: m.mega, sh: m.sh })}<span class="sp"><b>${esc(mName(m))}</b> ${frStars(m)}<br><span class="sm tn">${m.mv.map(x => esc(MOVES[x][0])).join(', ')}</span></span>${i ? '' : '<span class="pill">Leads</span>'}</button>`).join('')}</div></div>
    <button type="button" class="btn wide nf" data-a="fstats">Stats and moves of your four</button>
    ${betfRow('fac')}<div class="acts"><button type="button" class="btn gold" data-a="fgo">${wd ? tl('Face {n}', { n: wd[0] }) : 'Start battle'}</button></div>`, 'tint fbbg nfbg a' + act, 'var(--t8)');
  if (BT.nfwalk && !calm()) { try { tone(294, 0.55, 0.12, 0.035, 'triangle'); tone(440, 0.68, 0.2, 0.03, 'triangle'); } catch (_) {} }
  BT.nfwalk = 0;
  if (!R.t0) R.t0 = Date.now();
  if (wd && BT.fbrSeen !== R.t0 + ':' + R.round + ':' + R.w) { BT.fbrSeen = R.t0 + ':' + R.round + ':' + R.w; nfEntrance(f.i); }
  /* nf7: aktkortet første gang kartet vises i en ny akt (R.w === 0), én gang per akt i løpet. */
  if (!wd && R.w === 0 && BT.nfact !== R.t0 + ':' + act) { BT.nfact = R.t0 + ':' + act; nfActCard(act); }
  if (BT.fmarch) { BT.fmarch = 0; if (!calm()) [0, 1, 2, 3].forEach(i => setTimeout(() => { if ($('#ov .lineup.march')) { tone(330 * Math.pow(2, i * 4 / 12), 0, 0.1, 0.045, 'triangle'); buzz(12); } }, 140 + i * 130)); }
}
/* Typene minst to på laget er svake mot. */
function teamWeak(list) {
  const bad = TYN.map((n, t) => [n, list.filter(m => { const ty = mTypes(m); return CH[t][ty[0]] * (ty[1] >= 0 && ty[1] !== ty[0] ? CH[t][ty[1]] : 1) >= 2; }).length]).filter(x => x[1] >= 2).sort((a, b) => b[1] - a[1]).slice(0, 3);
  return bad.length ? 'Careful: ' + bad.map(x => `${x[1]} of them are weak to ${x[0]}`).join(', ') + '.' : 'No shared weakness so far. A good spread.';
}
/* fb1 (9.12): TALLET, DOMMEN OG DUELLEN. fbP = vurderingen som tall (facRate, 0–100). fbBest/fbWeak = plassen til den beste og den svakeste i et lag.
   fbDuel(a, b, o) = to Pokémon side om side (a til venstre: deres, b til høyre: din): tallet, rollen, de seks verdiene mot hverandre og angrepene.
   o.la/o.lb = merkelappene over hver side, o.step = pilene som blar (handlingen swstep). */
const fbP = m => { const r = facRate(m); return r.p + (r.x || 0); }, fbPT = m => facRate(m).p, fbNum = m => { const r = facRate(m); return r.x ? `${r.p}<sup class="fbx">+${r.x}</sup>` : `${r.p}`; };   /* fx2: sorteringen på 100 + n, «Team power» høyst 100 per Pokémon, og visningen */
const fbBest = l => l.reduce((b, m, i) => fbP(m) > fbP(l[b]) ? i : b, 0), fbWeak = l => l.reduce((b, m, i) => fbP(m) < fbP(l[b]) ? i : b, 0);
function fbDuel(a, b, o = {}) {
  const A = fvals(a), Bv = fvals(b), pa = fbP(a), pb = fbP(b), mx = A.bm ? 180 : 220;
  const side = (m, p, win, s, lab) => `<div class="fbd-s ${s}${win ? ' w' : ''}" style="--tc:var(--t${mTypes(m)[0]})"><small>${esc(lab)}</small><div class="fbd-sp">${o.step ? `<button type="button" class="fbd-ar" data-a="${o.step}" data-s="${s}" data-d="-1" aria-label="Previous">‹</button>` : ''}${spr(m.id, { it: m.item, mega: m.mega, sh: m.sh, ani: 1, s: '64px' })}${o.step ? `<button type="button" class="fbd-ar" data-a="${o.step}" data-s="${s}" data-d="1" aria-label="Next">›</button>` : ''}</div><b class="fbd-n">${esc(mName(m))}</b><span class="fbd-ty">${tyEl(m)}${megaOf(m) ? ' <span class="pill megap">MEGA</span>' : ''}${m.sh ? ' <span class="pill au">Shiny</span>' : ''}</span><span class="fbd-r sm">${esc(facRate(m).role)}</span><b class="fbd-p tn">${fbNum(m)}</b>${rateEl(m, { sm: 1 })}</div>`;
  const rows = STN6.map((n, i) => { const x = A.v[i], y = Bv.v[i], w = x > y ? 'l' : y > x ? 'r' : ''; return `<div class="fbd-row ${w}"><em class="tn">${x}</em><i class="l"><b style="width:${Math.min(100, x / mx * 100).toFixed(0)}%"></b></i><span>${n}</span><i class="r"><b style="width:${Math.min(100, y / mx * 100).toFixed(0)}%"></b></i><em class="tn">${y}</em></div>`; }).join('');
  const mv = m => `<div class="fbd-ml">${m.mv.map(x => { const mi = mvInfo(x, m), own = mi.cls > 0 && mTypes(m).includes(mi.ty); return `<span class="fbd-m${own ? ' own' : ''}" style="--c:var(--t${mi.ty})"><b>${esc(mi.n)}</b><small class="tn">${mi.cls ? (mi.pw || '–') : 'status'}</small></span>`; }).join('')}</div>`;
  /* fb11: det tallet bygger på (duellene mot feltet og ordene fra vurderingen), og evnen, naturen og gjenstanden. */
  const why = m => { const r = facRate(m); return `<div class="fbd-w"><span class="fbd-win tn"><b>${r.p}</b> ${tl('of 100 duels won')}</span>${r.why.map(x => `<span class="${x[1] > 0 ? 'p' : 'n'}">${esc(x[0])}</span>`).join('')}</div>`; };
  const info = m => { const ab = abShow(m.id, m.mega), up = natUp(m.nat), dn = natDn(m.nat), it = m.item && typeof SHOP !== 'undefined' && SHOP[m.item] ? SHOP[m.item].n : ''; return `<div class="fbd-ab">${ab ? `<b>${esc(ab.n)}</b><span>${esc(ab.d)}</span>` : ''}<small class="tn">${NAT[m.nat]}${up !== dn ? ` · +${STN6[up]}, −${STN6[dn]}` : ''}${it ? ' · ' + esc(it) : ''}</small></div>`; };
  const d = pa - pb, say = Math.abs(d) < 4 ? 'About even. Look at the moves and the types.' : d > 0 ? `${mName(a)} rates ${d} higher than ${mName(b)}.` : `${mName(b)} rates ${-d} higher than ${mName(a)}.`;
  return `<div class="fbd" id="fbd"><div class="fbd-h">${side(a, pa, d >= 4, 'th', o.la || 'Theirs')}<span class="fbd-vs" aria-hidden="true">VS</span>${side(b, pb, d <= -4, 'my', o.lb || 'Yours')}</div>
    <div class="fbd-st">${rows}</div><div class="fbd-mv fbd-wy">${why(a)}${why(b)}</div><div class="fbd-mv">${mv(a)}${mv(b)}</div><div class="fbd-mv">${info(a)}${info(b)}</div><p class="sm fbd-say">${esc(say)} ${tl('The number is how many of 100 one-on-one battles against the Nightfall field it wins, measured with real battles.')}</p></div>`;
}
/* fb8: FORKLARINGEN FØRSTE GANG (som engIntro i eng.js). fbIntroMaybe kalles når tilbudet eller byttet tegnes, og viser arket én gang per spiller. */
function fbIntro() {
  openSheet(`<h2 class="h" style="margin-top:0">${tl('The numbers in Nightfall')}</h2>
    <div class="eint">
      <div class="eint-r"><span class="eint-a fb1" aria-hidden="true"><b class="tn">64</b><span class="frt sm"><i class="on"></i><i class="on"></i><i class="on"></i><i class="on"></i><i></i></span></span><span class="sp"><b>${tl('The number is the rating')}</b><span class="sm">${tl('How many of 100 one-on-one battles against the Nightfall field it wins, with its moves, ability and nature. Higher is better. The squares show the same in five steps.')}</span></span></div>
      <div class="eint-r"><span class="eint-a fb2" aria-hidden="true"><u class="l"></u><u class="r"></u><u class="l s"></u><u class="r s"></u></span><span class="sp"><b>${tl('Two, side by side')}</b><span class="sm">${tl('The one you look at stands against another. Gold marks the higher value, and the arrows step through the team.')}</span></span></div>
      <div class="eint-r"><span class="eint-a fb3" aria-hidden="true"><span class="fbt up tn">▲ +22</span><span class="fbt wk">weakest</span></span><span class="sp"><b>${tl('After a win: swap?')}</b><span class="sm">${tl('The verdict sets their best against your weakest. ▲ +22 means it rates 22 higher, and Swap them does it in one tap.')}</span></span></div>
    </div>
    <div class="acts"><button type="button" class="btn gold" data-a="fbintro">${tl('Got it')}</button></div>`);
}
function fbIntroMaybe() { const T = S.tip || {}; if (T.fbn && T.fbi) return; setTimeout(() => { const U = S.tip || {}; if ((U.fbn && U.fbi) || !$('#sheet').hidden || $('#ov').hidden || !($('#ov .fts') || $('#ov .swg'))) return; if (!U.fbn) fbNew(0); else fbIntro(); }, 500); }
/* fbn1 (v136): DET NYE I BATTLE FRONTIER, første gang etter oppdateringen (S.tip.fbn). Se patchen fbn1.py. */
const FBN = 6;
function fbNewMon(k) {
  if (k === 3) return facSet({ id: 47, lv: FACLV, sh: 0, iv: [12, 12, 12, 12, 12, 12], ev: [0, 0, 0, 0, 0, 0], nat: facNat(47) }, 1);
  return facRayquaza();
}
function fbNew(k) {
  k = Math.max(0, Math.min(FBN - 1, k | 0)); BT.fbnK = k;
  const dots = `<div class="fbn-dots" aria-hidden="true">${Array.from({ length: FBN }, (_, i) => `<i${i === k ? ' class="on"' : ''}></i>`).join('')}</div>`;
  let body = '';
  if (k === 0) body = `<div class="fbn-big" aria-hidden="true">!</div><h2 class="h">${tl('Read this first')}</h2><p class="fbn-lead">${tl("It's short, and it helps you win.")}</p><p class="sm">${tl('Nightfall is a run through the night with rented Pokémon. Five quick cards show how it works. Take half a minute: it pays off in your first run.')}</p>`;
  else if (k === 1) body = `<h2 class="h">${tl('This is Nightfall')}</h2><ul class="fbn-l"><li>${tl('Four acts, from dusk to daybreak, and a Warden at the end of each.')}</li><li>${tl('Far more exciting rewards: packs for every win.')}</li><li>${tl('Many more different Pokémon, with varied moves.')}</li></ul>`;
  else if (k === 2) body = `<h2 class="h">${tl('The number')}</h2><div class="fbn-num" aria-hidden="true"><b class="tn">64</b><span class="frt sm"><i class="on"></i><i class="on"></i><i class="on"></i><i class="on"></i><i></i></span></div><p class="sm">${tl('Every Pokémon has a number from 0 to 100: how many of 100 one-on-one battles against the Nightfall field it wins. Higher is better.')}</p>`;
  else if (k === 3) { const m = fbNewMon(3), r = facRate(m); body = `<h2 class="h">${tl("Sometimes you're unlucky")}</h2><div class="fbn-mon">${spr(m.id, { ani: 1, s: '96px' })}<b>${esc(mName(m))}</b><span class="fbn-p tn">${r.p}</span>${rateEl(m, { sm: 1 })}</div><p class="sm">${tl('A ball can hold a weak Pokémon, like this Parasect. Pick around it: the other balls are often better.')}</p>`; }
  else if (k === 4) body = `<h2 class="h">${tl('You can also be extremely lucky')}</h2><div class="fbn-ball" aria-hidden="true">${ballEl('master', '84px')}<b>?</b></div><p class="sm">${tl('…and get an insanely good Pokémon that makes it all easier. Any draft can hold one, so open every ball.')}</p>`;
  else { const m = fbNewMon(5), r = facRate(m), st = statsOf(m); body = `<h2 class="h">${tl('The very best you can get')}</h2><div class="fstage k-ex grand walk burst fbn-star" style="--tc:var(--t15)"><span class="fst-g" aria-hidden="true"></span><span class="fst-r" aria-hidden="true"></span><span class="fst-s">${spr(m.id, { ani: 1, mega: m.mega, sh: 1, s: '132px' })}</span><b class="fst-c">SUPERSTAR!</b><small class="fst-n">${esc(mName(m))}</small></div><div class="fbn-pills"><span class="pill frp ex">SUPERSTAR</span><span class="pill frp ace">SHINY</span><span class="pill frp jp">MEGA</span><span class="pill frp leg">LEGEND</span></div><div class="fbn-p100"><b class="tn">${fbNum(m)}</b>${rateEl(m, { sm: 1 })}</div><div class="fbn-st">${STN6.map((s, i) => `<span>${tl(s)}</span><b class="tn">${st[i]}</b>`).join('')}</div><p class="sm">${tl('A shiny Mega Rayquaza: the rarest SUPERSTAR of all. A legend on loan, with full IVs and the best set. Rarer than anything else.')}</p>`; }
  openSheet(`<div class="fbn k${k}">${dots}${body}<div class="acts fbn-a">${k > 0 ? `<button type="button" class="btn" data-a="fbn" data-k="${k - 1}">${tl('Back')}</button>` : ''}${k < FBN - 1 ? `<button type="button" class="btn gold" data-a="fbn" data-k="${k + 1}">${tl('Next')}</button>` : `<button type="button" class="btn gold" data-a="fbnok">${tl("Let's go")}</button>`}</div></div>`);
  if (k === 5 && !calm()) { try { sfx.fpop(5, 'jp'); buzz([40, 30, 40, 30, 220]); } catch (_) {} setTimeout(() => fbSparks($('.fbn-star'), 48, '#ffe27a'), 300); setTimeout(() => fbSparks($('.fbn-star'), 48, '#7cffb0'), 900); setTimeout(() => { fbSparks($('.fbn-star'), 48, '#ffffff'); try { sfx.fpop(5, 'jp'); } catch (_) {} }, 1500); }
}
/* fb9: SCENEN I ÅPNINGEN. fbHero = den du ser på, stort i lyskjeglen med navnet, rollen og tallet (samme høyde som facStage, så siden ikke hopper). */
function fbHero(m, fresh) { const r = facRate(m), kind = m.rr === 'jp' ? 'jp' : m.mega ? 'mega' : facRare(m);
  return `<div class="fbhero q${r.n}${fresh ? ' in' : ''}${kind ? ' k-' + kind : ''}" style="--tc:var(--t${mTypes(m)[0]})"><span class="fbh-g" aria-hidden="true"></span>${spr(m.id, { ani: 1, mega: m.mega, sh: m.sh, s: '132px' })}<div class="fbh-i"><b class="fbh-n">${esc(mName(m))}</b><span class="fbh-r">${esc(r.role)}${(ab => ab ? ' · ' + esc(ab.n) : '')(abShow(m.id, m.mega))}</span><span class="row" style="gap:4px;justify-content:center">${tyEl(m)}</span></div><div class="fbh-p"><b class="tn">${fbNum(m)}</b>${rateEl(m, { sm: 1 })}</div></div>`; }
/* fb4 og nf3: SEIERSREKKA på resultatkortet, og seglet når en vokter er slått. res.streak = seire på rad i løpet, res.w = steget i akten (FACN i en akt),
   S.fac.rb = det beste før dette løpet. Flammen ved tallet vokser med rekka (--fh = nfHeat). BT.nfwalk: markøren på kartet går ett steg neste gang det vises. */
function fbStreak(res) {
  const n = res.streak | 0, best = S.fac.rb | 0, w = res.roundDone ? FACN : res.w | 0, rec = best > 0 && n > best;
  const bo = res.roundDone && typeof facBossOf === 'function' ? facBossOf(res.round) : null, sy = bo ? bo.sym | 0 : 0, wd = bo ? POOL.warden[res.wd != null ? res.wd : bo.wd] || null : null;   /* nf13: res.wd */
  const medal = !sy || !wd ? '' : `<div class="fbmedal nfmedal${res.sym ? ' new' : ''}" style="--mc:${wd[6].cc};--mc2:${wd[6].cc}"><i class="nfm-d" aria-hidden="true">${nfSigil(sy)}</i><span class="sp"><b>${tl('{s} Sigil', { s: FACSYM[sy] })}</b><span class="sm">${tl('{n} is beaten. {a} is cleared.', { n: wd[0], a: FACACT[res.round] })}${res.sym ? ' ' + tl('Yours for the first time.') : ''}</span></span></div>`;
  if (sy && wd && !res._fbm) { res._fbm = 1; setTimeout(() => { const el = $('#ov .nfmedal .nfm-d'); if (!el) return; fbSparks(el, 18, 'var(--mc)'); try { seq(sy >= 3 ? [523, 659, 784, 1047, 1319, 1568] : [523, 659, 784, 1047], 0.09, 0.2, 0.05, 'triangle'); tone(sy >= 3 ? 2093 : 1568, 0.55, 0.6, 0.035, 'triangle'); buzz([40, 40, 40, 40, 200]); } catch (_) {} }, 650); }
  BT.nfwalk = 1;
  return medal + `<div class="fbsk nfsk${n >= 6 ? ' fire' : n >= 3 ? ' hot' : ''}${rec ? ' rec' : ''}" style="--fh:${nfHeat(n).toFixed(2)}" role="img" aria-label="${n} wins in a row, ${w} of ${FACN} in ${esc(FACACT[res.round] || '')}"><span class="nfsk-f" aria-hidden="true"><i></i><i></i></span><b class="tn fbsk-n">${n}</b><span class="sp"><b>${n === 1 ? tl('First win of the run') : tl('{n} wins in a row', { n })}${rec ? ` · <u>${tl('new record')}</u>` : best > n ? ` <small class="tn">· ${tl('best')} ${best}</small>` : ''}</b><span class="fbsk-p">${Array.from({ length: FACN }, (_, i) => `<i class="${i < w ? 'on' : ''}${i === w - 1 ? ' new' : ''}"></i>`).join('')}<small class="tn">${esc(FACACT[res.round] || '')}</small></span></span></div>`;
}
/* nf3: SLUTTEN PÅ NATTA på resultatkortet. Klart løp: kartet med første lys over hele himmelen. Tap: kartet der flammen sloknet. */
function nfEndEl(res) {
  if (res.win && !res.done) return '';
  const pos = res.done ? FACN * FACEND : Math.max(0, ((res.round | 0) - 1) * FACN + (res.w | 0));
  if (res.done && !res._nfd && !calm()) { res._nfd = 1; try { [262, 330, 392, 523, 659, 784].forEach((f, k) => tone(f, 0.5 + k * 0.16, 1.6 - k * 0.12, 0.04, 'triangle')); tone(131, 0.5, 2.2, 0.05, 'sine'); } catch (_) {} }
  return `<div class="nfend">${nfMapEl(null, { pos, streak: res.streak | 0, done: !!res.done, lost: !res.done, wds: res.wds })}</div>`;
}
/* ---------- Byttet etter en seier i Battle Frontier ----------
   Begge lag vises hver for seg og med navn. Ett trykk velger og viser sammendraget (verdier og angrep) nederst. Når én fra hvert lag er valgt,
   bytter de to plass med en liten animasjon, og du ser laget slik det blir. Ingenting er gjort før «Next»: da låses laget (handler swnext). */
function facSwapScreen() {
  const R = S.fac.run, res = BT.res, B = BT.B; if (!R || !R.team || !res || !res.swap) return overview();
  const W = BT.sw || (BT.sw = { a: null, b: null, view: null }), theirs = res.swap, mine = R.team, done = W.a != null && W.b != null;
  const myRow = mine.map((m, i) => done && i === W.b ? theirs[W.a] : m), thRow = theirs.map((m, i) => done && i === W.a ? mine[W.b] : m);
  const wk = fbWeak(mine), wkP = fbP(mine[wk]), bt = fbBest(theirs), gain = fbP(theirs[bt]) - wkP;
  const card = (m, side, i) => { const sel = side === 'th' ? W.a === i : W.b === i, on = W.view && W.view[0] === side && W.view[1] === i, dp = fbP(m) - wkP;
    const tag = done ? '' : side === 'th' ? (dp >= 4 ? `<span class="fbt up tn">▲ +${dp}</span>` : '<span class="fbt no">no gain</span>') : i === wk ? '<span class="fbt wk">weakest</span>' : '';
    return `<button type="button" class="swc${sel ? ' sel' : ''}${done && sel ? ' moved' : ''}${on ? ' on' : ''}${m.mega ? ' mega' : ''}" data-a="swtap" data-s="${side}" data-k="${i}" id="sw-${side}-${i}" style="--tc:var(--t${mTypes(m)[0]})" aria-pressed="${sel}">${spr(m.id, { it: m.item, mega: m.mega, sh: m.sh, s: '52px' })}<b>${esc(mName(m))}</b><b class="fbn tn">${fbNum(m)}</b>${rateEl(m, { sm: 1 })}${tag}${evPct(m)}${sel ? `<span class="swt">${done ? (side === 'my' ? 'NEW' : 'GIVEN') : side === 'my' ? 'OUT' : 'IN'}</span>` : ''}</button>`; };
  const v = W.view, vm = v ? (v[0] === 'th' ? thRow : myRow)[v[1]] : null;
  /* Pilene på kortet: mot den fra det andre laget som er valgt, ellers mot laget ditt. */
  const other = !vm || done ? null : v[0] === 'th' ? (W.b != null ? mine[W.b] : null) : (W.a != null ? theirs[W.a] : null), vref = other ? [other] : myRow, vcap = other ? 'against ' + mName(other) : 'against your team';
  ov(`<div class="row" style="justify-content:space-between"><button type="button" class="btn sm2" data-a="swback">Back</button><span class="row" style="gap:8px"><span class="pill tn">${FACACT[R.round] || ''} · ${R.w + 1} of ${FACN}</span><button type="button" class="btn sm2 engq" data-a="fbq" aria-label="What the numbers mean">?</button></span></div>
    <div><h1 class="big" style="font-size:26px">${done ? 'Swapped. For now.' : 'Swap one in?'}</h1><p class="sm" style="margin-top:6px">${done ? 'This is your team if you go on. Undo if you change your mind: nothing is final until you press Next.' : W.a != null ? 'Now tap the one of yours that leaves.' : W.b != null ? 'Now tap the one of theirs that comes in.' : 'Tap one of theirs and one of yours, in any order. Or keep your four.'}</p></div>
    ${done ? '' : gain >= 4 ? `<div class="fbv up"><span class="sp"><b>${esc(mName(theirs[bt]))} <i class="tn">${fbP(theirs[bt])}</i> beats your ${esc(mName(mine[wk]))} <i class="tn">${wkP}</i></b><span class="sm">${tl('The number is the rating: how well it does against the field.')}</span></span><button type="button" class="btn gold" data-a="swbest">${tl('Swap them')}</button></div>` : `<div class="fbv"><span class="sp"><b>${tl('Your four are stronger.')}</b><span class="sm">${tl('Nothing here beats your weakest. Keep your four, or swap for the types.')}</span></span></div>`}
    <div class="swg"><div class="swl th"><span>${esc(who(B.tr))}</span><b>Their team</b></div><div class="swr th">${thRow.map((m, i) => card(m, 'th', i)).join('')}</div>
      <div class="swmid" aria-hidden="true"><i></i><span>${done ? 'swapped' : 'swap'}</span><i></i></div>
      <div class="swl my"><span>Lv ${FACLV} rentals</span><b>Your team</b></div><div class="swr my">${myRow.map((m, i) => card(m, 'my', i)).join('')}</div></div>
    ${facViewCtl()}${BT.fcmp ? facTable(thRow.map((m, i) => ({ m, a: 'swview', s: 'th', k: i, sel: W.a === i, g: i ? '' : 'Their team' })).concat(myRow.map((m, i) => ({ m, a: 'swview', s: 'my', k: i, sel: W.b === i, g: i ? '' : 'Your team' })))) : (() => { if (done) return vm ? sumCard(vm, 0, { ref: vref, cap: vcap }) : ''; const ai = v && v[0] === 'th' ? v[1] : W.a != null ? W.a : bt, bi = v && v[0] === 'my' ? v[1] : W.b != null ? W.b : wk; W.da = ai; W.db = bi;
      return fbDuel(theirs[ai], mine[bi], { step: 'swstep', la: 'Theirs', lb: 'Yours' }) + (W.full && vm ? sumCard(vm, 0, { ref: vref, cap: vcap }) : vm ? `<button type="button" class="btn wide nf" data-a="swfull">Full card of ${esc(mName(vm))}</button>` : ''); })()}
    <div class="acts fbstick">${done ? '<button type="button" class="btn nf" data-a="swundo">Undo</button>' : ''}<button type="button" class="btn gold" data-a="swnext">${done ? 'Next · lock this team' : 'Next · keep my four'}</button></div>`, 'tint fbbg', 'var(--t8)');
  fbIntroMaybe();
}

/* ---------- Battle Frontier: leie-Pokémonene på skjermen (steg 1c.3 og 1c.4) ----------
   rateEl      vurderingen (facRate i league.js) som 1–5 RUTER. Ruter og ikke stjerner, så de ikke blandes med IV-stjernene på kortet.
   statMini    de seks verdiene som små søyler (flisene med de sju), den høyeste i gull.
   facCmp      pil opp eller ned per verdi mot snittet av de andre i ref (de andre i tilbudet, laget ditt, eller den du vurderer å bytte med).
   facMvEl     ett angrep: type, klasse, styrke, og hva det faktisk gjør (mvInfo, samme forklaring som i kampen).
   sumCard     hele kortet: bildet, vurderingen med noen få ord om hvorfor, evnen, verdiene som streker med piler, og angrepene.
               o.ref = hvem pilene måles mot, o.cap = teksten under strekene, o.pick = { i, on, full } gir velg-knappen på kortet. */
const STN6 = ['HP', 'Attack', 'Defense', 'Sp. Atk', 'Sp. Def', 'Speed'];
/* LEIE-LISTA (Lucky Run, hubens valg 4B og punkt 3): «Your rentals» viste karakteren som fem gule ruter og poengene (100, 90, 91), som leses som nivåer mot
   trenerens «Lv 50» og blandes med shiny = diamant. Nå står leie-Pokémonens fødte stjerner (starRow, st2: gull, diamant for shiny) og det ekte nivået.
   localStorage fokusdex.frst = '0' gir det gamle. */
const frStars = m => { try { if (localStorage.getItem('fokusdex.frst') === '0') return rateEl(m, { sm: 1, num: 1 }); } catch (_) {} return `${typeof starRow === 'function' ? starRow(m, 'frs') : rateEl(m, { sm: 1 })}<span class="frlv tn">Lv ${m.lv}</span>`; };
const rateEl = (m, o = {}) => { const r = facRate(m); return `<span class="frt${o.sm ? ' sm' : ''}" role="img" aria-label="Rated ${r.n} of 5">${[1, 2, 3, 4, 5].map(i => `<i${i <= r.n ? ' class="on"' : ''}></i>`).join('')}${o.num ? `<b class="tn">${r.p}</b>` : ''}</span>`; };
/* VERDIENE ELLER BASE STATS (Jazz 28.11). fvals(m) = det kortene, flisene og tabellen viser: v = med dagens event, b = uten, bm = 1 når det er
   artens base stats. Eventet regnes om til base: økningen i verdien delt på det ett basepoeng gir på nivået (2 × nivå / 100, med naturen).
   SHINY (ff2, Jazz 1.12): verdiene har alltid shiny-boosten i seg (statsOf); sh = gangeren (0 = ikke shiny). I base stats regnes den om på samme måte som
   eventet: økningen fra gangeren (statsOf med og uten, samme IV-er, nivå og natur) delt på det ett basepoeng gir. Eventet ganges oppå shiny-verdien (evStats),
   så de to legges sammen uten å telle noe to ganger. ds og de = shiny-delen og eventets del i base, avrundet (linjene på kortet). */
const FBVK = 'fokusdex-fbv';
const fbv = () => { if (typeof U === 'undefined') return 0; if (U.fbv == null) { try { U.fbv = localStorage.getItem(FBVK) === '1' ? 1 : 0; } catch (_) { U.fbv = 0; } } return U.fbv; };
function fvals(m) {
  const E = evStats(m), ev = E.m > 1, sx = shMul(m), sh = sx > 1 ? sx : 0; if (!fbv()) return { v: E.st, b: E.base, ev, sh, bm: 0 };
  const bs = m.mega ? MEGA[m.mega - 1][4] : BST[m.id - 1], L = E.lv || m.lv, up = natUp(m.nat), dn = natDn(m.nat);
  const per = i => 2 * L / 100 * (i && up !== dn ? (i === up ? 1.1 : i === dn ? 0.9 : 1) : 1);
  const s1 = sh ? statsOf(Object.assign({}, m, { lv: L })) : null, s0 = sh ? statsOf(Object.assign({}, m, { lv: L, sh: 0 })) : null;
  const ds = bs.map((B, i) => sh ? (s1[i] - s0[i]) / per(i) : 0), de = bs.map((B, i) => ev ? (E.st[i] - E.st[i] / E.m) / per(i) : 0);
  return { v: bs.map((B, i) => Math.round(B + ds[i] + de[i])), b: bs.slice(), ev, sh, bm: 1, ds: ds.map(Math.round), de: de.map(Math.round) };
}
const statMini = m => { const F = fvals(m), st = F.v, top = Math.max(...st.slice(1)); return `<span class="fmb" aria-hidden="true">${st.map((v, i) => `<i style="height:${Math.max(10, Math.min(100, v / (F.bm ? 1.6 : 1.9))).toFixed(0)}%"${i && v === top ? ' class="hi"' : ''}></i>`).join('')}</span>`; };
function facCmp(m, ref) {
  const l = (ref || []).filter(x => x && x !== m); if (!l.length) return [0, 0, 0, 0, 0, 0];
  const st = fvals(m).v, all = l.map(x => fvals(x).v); return st.map((v, i) => { const av = all.reduce((a, s) => a + s[i], 0) / all.length; return v >= av * 1.12 ? 1 : v <= av * 0.88 ? -1 : 0; });
}
/* Dagens event på kortene: +15 % på flisen, og linja over verdiene på kortet (tallene under er med eventet). */
const evPct = m => { const x = evStats(m).m; return x > 1 ? `<span class="ft-ev tn">+${Math.round((x - 1) * 100)} %</span>` : ''; };
function evStLine(m, own) {
  const E = evStats(m), e = evNow(); if (!e || E.m <= 1) return '';
  const I = evInfo(e), p = Math.round((E.m - 1) * 100), lv = E.lv ? `, at Lv ${E.lv}` : '', mg = !m.mega && megaOpts(m.id).length ? ' It keeps the bonus if it Mega Evolves.' : '';
  if (own) return `<div class="mc-x evx" style="--ec:${I.c}"><span><b>${esc(I.n)}</b> · +${p} % in every stat in battle today${lv}: ${SN.map((n, i) => `${n} <b class="tn">${E.st[i]}</b>`).join(' · ')}.${mg}</span></div>`;
  const F = fvals(m), d = F.bm ? F.de : [0], lo = Math.min(...d), hi = Math.max(...d);
  return `<div class="fs-ev sm"><span class="pill evp" style="--ec:${I.c}">${esc(I.n)}</span><span>+${p} % in every stat today${lv}${F.bm ? `. As base stats that is about +${lo === hi ? lo : lo + ' to +' + hi}` : ''}, shown below.</span></div>`;
}
/* Shiny-linja på kortet (ff2), under eventets: prosenten og IV-ene i verdiene (tallene under har den med), og i base stats det samme regnet om (ds). */
function shStLine(m) {
  const F = fvals(m); if (!F.sh) return '';
  const p = Math.round((F.sh - 1) * 100), iv = [0, 1, 2, 3, 4, 5].every(i => ivOf(m, i) >= 31), lo = F.bm ? Math.min(...F.ds) : 0, hi = F.bm ? Math.max(...F.ds) : 0;
  const t = !F.bm ? tl(iv ? 'Perfect IVs and +{p} % in every stat, included below.' : '+{p} % in every stat, included below.', { p })
    : lo === hi ? tl('+{p} % in every stat. As base stats that is about +{d}, shown below.', { p, d: lo }) : tl('+{p} % in every stat. As base stats that is about +{lo} to +{hi}, shown below.', { p, lo, hi });
  return `<div class="fs-sh sm"><b class="au">${m.sh === 2 ? 'Shadow' : 'Shiny'}</b> · ${esc(t.replace(/ %/g, '\u00a0%'))}</div>`;   /* «+5 %» brytes ikke */
}
/* SAMMENLIGNINGEN (Jazz 28.11: «se direkte hvem som er best på hva»). rows = [{ m, a, k, s, sel, g }]: én rad hver, beste i hver kolonne i gull,
   og over tabellen hvem som er raskest, slår hardest og tåler mest. g = overskrift før raden (lagene på bytteskjermen). Et trykk viser kortet. */
const STN3 = ['HP', 'Atk', 'Def', 'SpA', 'SpD', 'Spe'];
function facTable(rows) {
  if (!rows.length) return '';
  const V = rows.map(r => fvals(r.m).v), bm = fbv(), tot = V.map(v => v.reduce((a, b) => a + b, 0)), best = STN3.map((_, i) => Math.max(...V.map(v => v[i]))), bt = Math.max(...tot);
  const shy = Math.max(0, ...rows.map(r => fvals(r.m).sh));   /* den største shiny-gangeren blant radene (0 = ingen shiny): linja under tabellen */
  const top = f => { let k = 0; V.forEach((v, j) => { if (f(v) > f(V[k])) k = j; }); return esc(mName(rows[k].m)); };
  const hit = v => Math.max(v[1], v[3]), bulk = v => v[0] + v[2] + v[4];
  const one = rows.length > 1;
  return `<div class="fct" role="table" aria-label="${bm ? 'Base stats' : 'Stats'} side by side">
    ${one ? `<div class="fct-best"><span>Fastest <b>${top(v => v[5])}</b></span><span>Hits hardest <b>${top(hit)}</b></span><span>Toughest <b>${top(bulk)}</b></span></div>` : ''}
    <div class="fct-r h" role="row"><span class="nm">${bm ? 'Base stats' : 'Stats'}${rows.some(r => fvals(r.m).ev) ? ' · with today\'s event' : ''}</span>${STN3.map(n => `<i>${n}</i>`).join('')}<i>Sum</i></div>
    ${rows.map((r, j) => `${r.g ? `<div class="fct-g">${esc(r.g)}</div>` : ''}<button type="button" class="fct-r${r.sel ? ' sel' : ''}" role="row" data-a="${r.a}" data-k="${r.k}"${r.s ? ` data-s="${r.s}"` : ''} style="--tc:var(--t${mTypes(r.m)[0]})"><span class="nm">${spr(r.m.id, { mega: r.m.mega, sh: r.m.sh, s: '28px' })}<span class="nmt"><b>${esc(mName(r.m))}</b><small class="frl">${esc(facRole(r.m))}</small></span>${fvals(r.m).ev ? '<small class="pe">+</small>' : ''}${fvals(r.m).sh ? '<small class="psh" aria-label="shiny">✦</small>' : ''}</span>${V[j].map((v, i) => `<i class="tn${one && v === best[i] ? ' b' : ''}">${v}</i>`).join('')}<i class="tn s${one && tot[j] === bt ? ' b' : ''}">${tot[j]}</i></button>`).join('')}
    <p class="fct-k sm">Gold is the best in each column.${rows.some(r => fvals(r.m).ev) ? ' <b class="pe">+</b> gets today\'s event bonus, and the numbers include it.' : ''}${shy ? ` <b class="psh">✦</b> ${esc(tl('is shiny, with +{p} % in every stat, and the numbers include it.', { p: Math.round((shy - 1) * 100) }).replace(/ %/g, '\u00a0%'))}` : ''} Tap a row to see the card.</p></div>`;
}
/* Bryteren over kortet: verdiene eller base stats, og ett kort om gangen eller alle i en tabell. */
const facViewCtl = () => `<div class="fvc"><div class="seg sm2" role="group" aria-label="Show"><button type="button" data-a="fbv" data-k="0" aria-pressed="${!fbv()}">Stats</button><button type="button" data-a="fbv" data-k="1" aria-pressed="${!!fbv()}">Base stats</button></div><button type="button" class="btn sm2${BT.fcmp ? ' pri' : ''}" data-a="fcmp" aria-pressed="${!!BT.fcmp}">${BT.fcmp ? 'One at a time' : 'Compare all'}</button></div>`;
const FACCALL = { ex: 'SUPERSTAR!', mega: 'Mega!', sh: 'Shiny!', ace: 'An ace!', leg: 'A legend on loan!', jp: 'JACKPOT!' };
const rarePill = m => m.ex ? '<span class="pill frp ex">SUPERSTAR</span>' : m.rr === 'jp' ? '<span class="pill frp jp">JACKPOT</span>' : m.rr === 'leg' ? '<span class="pill frp leg">LEGEND ON LOAN</span>' : m.rr === 'ace' ? '<span class="pill frp ace">ACE</span>' : m.sh ? '<span class="pill frp sh">SHINY</span>' : '';
function facMvEl(x, m) {
  const mi = mvInfo(x, m), own = mi.cls > 0 && mTypes(m).includes(mi.ty), fit = mi.cls === 0 && MOVES[x][12].length && MOVES[x][17] === 1 && MOVES[x][12].some(s => (s[0] === 2 || s[0] === 4) && s[1] > 0);
  const head = `${TYN[mi.ty]}${mi.cls ? ` · ${mi.cls === 1 ? 'Physical' : 'Special'}${mi.pw ? ' ' + mi.pw : ''}` : ' · Status'}${mi.acc && /^\d/.test(mi.acc) && mi.acc !== '100 %' ? ' · hits ' + mi.acc : ''}`;
  return `<div class="fs-m" style="--c:var(--t${mi.ty})"><div class="fs-mh"><b>${esc(mi.n)}</b><span class="tn">${head}</span></div><p>${own ? '<em>Its own type: half again as strong.</em> ' : ''}${esc(mi.txt)}${fit ? ' <em>Fits its attacks.</em>' : ''}</p></div>`;
}
/* PLANEN PÅ KORTET (gx4, v112): én kort linje under rollen, laget av angrepene settet har (roleOfSet i league.js), for eksempel «Dragon Dance, then
   attack.» eller «Stealth Rock, then U-turn.». Forklaringen går gjennom tl (norsk i LNO); rollene og angrepene er navn og står på engelsk. */
function facPlan(m) {
  if (typeof roleOfSet !== 'function') return '';   /* en gammel league.js (stille slipp): ingen plan */
  const mv = m.mv || [], nm = x => MOVES[x][0], st = mv.filter(x => MOVES[x][4] === 0), dm = mv.filter(x => MOVES[x][4] > 0), k = roleOfSet(mv);
  const one = (l, f) => { const x = l.find(y => f(nm(y), MOVES[y])); return x == null ? '' : nm(x); };
  const ail = one(st, (x, d) => d[6] === 1 && R_AIL.includes(d[7])), piv = one(dm, x => R_PIV.has(x)), fld = x => R_HAZ.has(x) || R_SCR.has(x) || x === 'Tailwind';
  const then = (a, b) => b ? tl('{a}, then {b}.', { a, b }) : tl('{a}, then attack.', { a });
  switch (k) {
    case 'tr': return then('Trick Room');
    case 'wx': return then(one(st, x => R_WX[x]), one(dm, x => ['Thunder', 'Hurricane', 'Solar Beam', 'Blizzard'].includes(x)));
    case 'wall': { const h = one(st, x => R_HEAL.has(x) || x === 'Rest'); return ail ? tl('{a}, then {b} to wear them down.', { a: ail, b: h }) : tl('{a} to stay in, then attack.', { a: h }); }
    case 'support': { const s = one(st, fld); return then(s, one(st, x => x !== s && (fld(x) || R_UTIL.has(x))) || piv); }
    case 'setup': return then(one(st, (x, d) => d[12].length && d[17] === 1 && d[12].some(q => q[1] > 0 && (q[0] === 2 || q[0] === 4 || q[0] === 6))));
    case 'status': { const u = one(st, x => R_PROT.has(x) || x === 'Substitute' || x === 'Taunt' || x === 'Encore'); return ail && u ? tl('{a} and {b}, then attack.', { a: ail, b: u }) : then(ail || one(st, () => true)); }
    default: { const p = one(dm, (x, d) => d[5] > 0); return p ? tl('Attack, and finish with {a}.', { a: p }) : piv ? tl('Attack, and {a} out of bad matchups.', { a: piv }) : tl('Attack from the first turn.'); }
  }
}
/* STILEN FØR KAMPEN (gx4): har to eller flere av motstanderens Pokémon samme rolle, sier linja det («likes to set up»), som Emerald gjør. Ved likt
   antall vinner den sjeldneste rollen (rekkefølgen under), så «attacks head-on» bare står når ingen annen er like vanlig. */
const FACSTY = { tr: 'uses Trick Room', wx: 'uses the weather', support: 'likes hazards and screens', wall: 'likes to stall', status: 'likes to disrupt', setup: 'likes to set up', atk: 'attacks head-on' };
function facStyle(team) {
  if (typeof roleOfSet !== 'function') return '';
  const c = {}; for (const m of team || []) { const k = roleOfSet(m.mv || []); c[k] = (c[k] || 0) + 1; }
  const k = Object.keys(FACSTY).sort((a, b) => (c[b] || 0) - (c[a] || 0))[0]; return (c[k] || 0) >= 2 ? FACSTY[k] : '';
}
function sumCard(m, fresh, o = {}) {
  const g = megaOf(m), F = fvals(m), st = F.v, ty = mTypes(m), top = Math.max(...st.slice(1)), r = facRate(m), up = natUp(m.nat), dn = natDn(m.nat), ab = abShow(m.id, m.mega), cmp = facCmp(m, o.ref), kind = facRare(m);
  const arw = F.ev || (F.bm && !!F.sh);   /* pilene «uten → med»: eventet i verdiene; i base stats eventet og shiny-boosten (ff2) */
  const pk = o.pick ? `<button type="button" class="btn ${o.pick.on ? 'nf' : 'gold'} wide fs-pk" data-a="fsel" data-k="${o.pick.i}"${!o.pick.on && o.pick.full ? ' disabled' : ''}>${o.pick.on ? `Picked · tap to take ${esc(mName(m))} out` : o.pick.full ? 'Four are picked' : `Pick ${esc(mName(m))}`}</button>` : '';
  return `<div class="fsum${g ? ' mega' : ''}${kind ? ' rr-' + kind : ''}${fresh ? ' pop' : ''}" style="--tc:var(--t${ty[0]})">
    <div class="fs-top">${spr(m.id, { it: m.item, ani: 1, mega: m.mega, sh: m.sh })}<div class="sp"><b class="fs-n">${esc(mName(m))}</b>
      <div class="fs-role">${rateEl(m, { num: 1 })}<b>${r.role}</b></div>${(p => p ? `<div class="fs-plan">${esc(p)}</div>` : '')(facPlan(m))}
      ${r.why.length ? `<div class="fs-why">${r.why.map(w => `<span class="${w[1] > 0 ? 'p' : 'n'}">${esc(w[0])}</span>`).join('')}</div>` : ''}
      <div class="row" style="gap:4px;margin-top:6px;flex-wrap:wrap">${tyEl(m)}${g ? '<span class="pill megap">MEGA</span>' : ''}${rarePill(m)}</div></div></div>
    <div class="sm tn fs-sub">Lv ${m.lv} · ${NAT[m.nat]}${up !== dn ? ` (+${STN6[up]}, −${STN6[dn]})` : ''}${ab ? ` · <b>${esc(ab.n)}</b>: ${esc(ab.d)}` : ''}</div>
    ${evStLine(m)}${shStLine(m)}${F.bm ? '<div class="fs-bl sm">Base stats of the species</div>' : ''}<div class="fs-st${arw ? ' ev' : ''}">${STN6.map((n, i) => `<div><span>${n}${cmp[i] ? `<u class="far ${cmp[i] > 0 ? 'u' : 'd'}" aria-label="${cmp[i] > 0 ? 'higher' : 'lower'}">${cmp[i] > 0 ? '▲' : '▼'}</u>` : ''}</span><i><b style="width:${Math.min(100, st[i] / (F.bm ? 180 : 220) * 100).toFixed(0)}%;background:${i && st[i] === top ? 'var(--gold)' : 'var(--tc)'}"></b></i><em class="tn">${arw ? `<small>${F.b[i]} →</small> ` : ''}${st[i]}</em></div>`).join('')}</div>
    ${o.cap && cmp.some(Boolean) ? `<div class="fs-cap sm"><u class="far u">▲</u><u class="far d">▼</u> ${esc(o.cap)}</div>` : ''}
    <div class="fs-ml">${m.mv.map(x => facMvEl(x, m)).join('')}</div>${m.rr === 'leg' ? '<p class="sm fs-loan">On loan for this act: it cannot be kept.</p>' : m.sh ? '<p class="sm fs-loan">Clear the act with it and you can keep it, shiny.</p>' : ''}${pk}</div>`;
}
/* ÅPNINGEN (steg 1c.3). Alt skjer på én skjerm: de sju som fliser (ballen før den er åpnet; etterpå bildet, vurderingen og verdiene som små
   søyler), flaksmåleren i den åttende ruta, og kortet til den du ser på. Når alle sju er åpne, velges de fire her: trykk på en flis for å se
   den, og en gang til (eller knappen på kortet) for å velge den. Hver ball er et lite øyeblikk (facReveal): den rister én til tre ganger etter
   klassen og spretter opp; en sjelden ball eller en Mega får lengre oppbygging, lys, sitt eget rop og sin egen lyd. Et trykk hopper over. */
const facBallImg = m => m.rr === 'leg' || m.rr === 'jp' ? 'master' : m.rr === 'ace' ? 'dusk' : facBall(m), facBallK = m => m.rr === 'jp' ? 'jp' : m.mega ? 'mega' : facRare(m) || facBall(m);
/* Det måleren viser mens ballene åpnes: den fylles ball for ball i et tilbud uten en sjelden ball, og tømmes når en sjelden ball er åpnet. */
function facLuckShow(R, n) { const F = S.fac, l0 = Math.max(0, Math.min(FACLUCKN, F.lk0 || 0)); return R.offer.some(facRare) ? (n < 7 ? l0 : facLuck()) : Math.min(FACLUCKN, l0 + n); }
const luckBar = (v, cls) => nf2() ? nfMoonEl(v, cls) : `<span class="flk${cls ? ' ' + cls : ''}${v >= FACLUCKN ? ' full' : ''}" role="img" aria-label="Night luck ${v} of ${FACLUCKN}"><i style="width:${Math.round(v / FACLUCKN * 100)}%"></i></span>`;
const facStage = m => { const kind = m.ex ? 'ex' : m.rr === 'jp' ? 'jp' : m.mega ? 'mega' : facRare(m); return `<button type="button" class="fstage k-${kind || facBall(m)}" id="fstage" data-a="fskip" style="--tc:var(--t${mTypes(m)[0]})" aria-label="Opening the ball. Tap to skip."><span class="fst-g" aria-hidden="true"></span><span class="fst-r" aria-hidden="true"></span><span class="fst-b">${ballEl(facBallImg(m), '84px')}</span><span class="fst-s">${spr(m.id, { ani: 1, mega: m.mega, sh: m.sh, s: '132px' })}</span><b class="fst-c">${kind ? FACCALL[kind] : ''}</b><small class="fst-n">${esc(mName(m))}</small><span class="fst-k">tap to skip</span></button>`; };
/* c: aktene. FBAE = ballene som er åpne når akten velger, FBAN = valgte etter akten, FBAT = navnet. fbAct = akten (0–2) etter hvor mange som er valgt. */
const FBAE = [3, 6, 7], FBAN = [1, 3, 4], FBAT = ['The starter', 'The team', 'The joker'];
const fbActOn = () => !!(typeof window !== 'undefined' && window.__fbActs), fbAct = sel => sel.length < 1 ? 0 : sel.length < 3 ? 1 : 2;
const fbCanPick = (a, i, sel) => a === 0 ? i < 3 : a === 1 ? i >= 3 && i < 6 : !sel.includes(i);
const fbOpenEnd = sel => fbActOn() ? FBAE[fbAct(sel)] : 7;
function fbBestOf(off, a, sel, n) { let b = -1; off.forEach((m, i) => { if (i < n && (a < 0 || (fbCanPick(a, i, sel) && !sel.includes(i))) && (b < 0 || fbP(m) > fbP(off[b]))) b = i; }); return b; }
function facDraw(R) {
  const n = R.open == null ? 7 : Math.min(7, R.open), sel = BT.fsel, rev = BT.frev && BT.frev.i < n ? BT.frev : (BT.frev = null), act = fbActOn() ? fbAct(sel) : -1, all = n >= (act >= 0 ? FBAE[act] : 7) && !rev;
  const vi = BT.fview != null && (BT.fview < n || BT.fview >= 7) && BT.fview < R.offer.length ? BT.fview : n - 1, cur = vi >= 0 ? R.offer[vi] : null, fresh = !!BT.fnew && vi === n - 1, opened = R.offer.slice(0, n), nx = n < 7 ? R.offer[n] : null, lk = facLuckShow(R, rev ? n - 1 : n);
  BT.fnew = false;
  const tile = (m, i) => (i < n || i >= 7) && !(rev && rev.i === i)
    ? `<button type="button" class="ft open${fresh && i === vi ? ' nw q' + facRate(m).n : ''}${all && act >= 0 && sel.length < 4 && !sel.includes(i) && !fbCanPick(act, i, sel) ? ' lk' : ''}${m.mega ? ' mega' : ''}${facRare(m) ? ' rr-' + facRare(m) : ''}${i === vi && !rev ? ' on' : ''}${sel.includes(i) ? ' sel' : ''}" data-a="fview" data-k="${i}" style="--tc:var(--t${mTypes(m)[0]})" aria-label="${esc(mName(m))}, rated ${facRate(m).n} of 5${sel.includes(i) ? ', picked' : ''}">${sel.includes(i) ? `<span class="ord">${sel.indexOf(i) + 1}</span>` : ''}${all && i === (act >= 0 ? fbBestOf(R.offer, act, sel, n) : fbBest(R.offer)) ? '<span class="fbt best">BEST</span>' : ''}${spr(m.id, { mega: m.mega, sh: m.sh })}<b>${esc(mName(m))}</b><b class="fbn tn">${fbNum(m)}</b>${rateEl(m, { sm: 1 })}${statMini(m)}${evPct(m)}</button>`
    : `<span class="ft shut b-${facBallK(m)}${i === n && !rev ? ' next' : ''}${n === 0 ? ' drop' : ''}${rev && rev.i === i ? ' gone' : ''}" style="--i:${i}">${ballEl(facBallImg(m))}</span>`;
  const head = n === 0 ? ['Seven Poké Balls.', 'Open them one at a time, or all at once. Then pick four. The ball tells you a little: a Great Ball holds a better Pokémon than a Poké Ball, and an Ultra Ball the best. A ball that looks different holds something rare.']
    : act >= 0 ? [`Act ${act + 1} · ${FBAT[act]}`, !all ? ['Three balls. You keep one, and it leads.', 'Three more. You keep two.', 'The last ball: your joker.'][act] : act === 0 ? 'Pick one of these three. It leads your team.' : act === 1 ? `Pick ${FBAN[1] - sel.length} of these three.` : sel.length >= 4 ? 'Your four are ready.' : 'The joker: the last ball, or one you left behind.']
    : !all ? [`Pokémon ${rev ? rev.i + 1 : Math.min(n, vi + 1)} of 7`, n >= 7 ? 'The last one.' : 'Look it over, then open the next ball.'] : [R.offer.length > 7 ? 'Pick 4 of 11: your four and seven new.' : 'Pick 4 of 7.', 'Tap one to look at it, and tap it again to pick it. The first one you pick leads.'];
  /* fb2: den du ser på, mot en annen: den svakeste du har valgt, ellers den beste av de andre (BT.fvs = valgt med pilene). */
  let duel = '';
  if (all && cur && !BT.fcmp) { const oth = R.offer.map((m, i) => i).filter(i => i !== vi), pk = sel.filter(i => i !== vi); let vs = BT.fvs != null && BT.fvs !== vi && BT.fvs < 7 ? BT.fvs : pk.length ? pk.reduce((b, i) => fbP(R.offer[i]) < fbP(R.offer[b]) ? i : b, pk[0]) : oth.reduce((b, i) => fbP(R.offer[i]) > fbP(R.offer[b]) ? i : b, oth[0]);
    BT.fvsNow = vs; duel = fbDuel(cur, R.offer[vs], { step: 'fstep', la: sel.includes(vi) ? 'Looking at · picked' : 'Looking at', lb: sel.includes(vs) ? 'Against · picked' : 'Against' }); }
  /* fb7: lagstripa. tot = summen av tallene til de valgte, top4 = det beste de sju kan gi. grew = et nytt valg siden sist (smellet og lyden). */
  const tot = sel.reduce((a, i) => a + fbPT(R.offer[i]), 0), top4 = all ? R.offer.map(fbPT).sort((a, b) => b - a).slice(0, 4).reduce((a, b) => a + b, 0) : 0, grew = all && sel.length > (BT.fselN | 0);
  const team = !all ? '' : `<div class="fbteam${sel.length === 4 ? ' full' : ''}"><div class="fbslots">${[0, 1, 2, 3].map(k => { const i = sel[k], m = i == null ? null : R.offer[i];
      return m ? `<button type="button" class="fbs on${grew && k === sel.length - 1 ? ' slam' : ''}" data-a="fsel" data-k="${i}" style="--tc:var(--t${mTypes(m)[0]})" aria-label="${esc(mName(m))}, picked. Tap to take it out.">${k ? '' : '<span class="fbs-l">LEADS</span>'}${spr(m.id, { mega: m.mega, sh: m.sh, s: '46px' })}<b>${esc(mName(m))}</b><b class="fbn tn">${fbNum(m)}</b></button>` : `<span class="fbs${k === sel.length ? ' next' : ''}" aria-hidden="true"><i>${k + 1}</i></span>`; }).join('')}</div>
    <div class="fbtp"><span>${tl('Team power')}</span><b class="tn" id="fbtp-n">${grew && !calm() ? BT.fselT | 0 : tot}</b><span class="bar"><i style="width:${Math.min(100, top4 ? tot / top4 * 100 : 0).toFixed(0)}%"></i></span><small class="tn">${sel.length === 4 && tot >= top4 ? tl('the best four') : tl('best possible') + ' ' + top4}</small></div></div>`;
  const stage = all ? '' : `<div class="fbstg">${rev ? facStage(R.offer[rev.i]) : cur ? fbHero(cur, fresh) : `<div class="fbhero zero"><span class="fbh-g" aria-hidden="true"></span><p>${tl('Seven balls on the shelf. What is inside?')}</p></div>`}</div>`;
  const cmp = !rev && n >= 2 && BT.fcmp, card = rev ? facStage(R.offer[rev.i]) : cmp ? facTable(opened.map((m, i) => ({ m, a: 'fcrow', k: i, sel: sel.includes(i) }))) : cur ? sumCard(cur, fresh, { ref: opened, cap: opened.length > 2 ? 'against the other rentals here' : '', pick: all ? { i: vi, on: sel.includes(vi), full: sel.length >= 4 } : null }) : '<div class="fsum empty"><p class="mut">Nothing opened yet.</p></div>';
  /* Et heldig løp (R.gx, gitt i lagringen: facGx i league.js) får en liten, rolig linje under overskriften. */
  const gx = R.gx ? `<p class="sm" style="margin-top:4px">${esc(tl('Lucky run: stronger rentals and more rare balls this run.'))}</p>` : '';
  ov(`<div class="row" style="justify-content:space-between"><button type="button" class="btn sm2" data-a="home">Back</button><span class="row" style="gap:8px"><span class="pill tn">${FACNAME} · ${FACACT[R.round] || ''}</span><button type="button" class="btn sm2 engq" data-a="fbq" aria-label="What the numbers mean">?</button></span></div>
    <div><h1 class="big">${head[0]}</h1>${!all && n > 0 ? '' : `<p class="mut" style="margin-top:6px">${head[1]}</p>`}${gx}${R.seal ? (nf2() ? `<p class="sm fbseal-on nf2">${tl('Lucky run: every ball for the rest of the run holds a better Pokémon.')}</p>` : `<p class="sm fbseal-on">${tl('Fortune Seal: every ball in this run holds a better Pokémon.')}</p>`) : ''}</div>${n === 0 && !rev && !R.seal && (S.items.fseal || 0) > 0 ? `<button type="button" class="btn wide fbseal" data-a="fseal"><b>${tl(nf2() ? 'Break a Fortune Seal' : 'Use a Fortune Seal')} · ${S.items.fseal}</b><small>${tl(nf2() ? 'A lucky run: every ball for the rest of the run holds a better Pokémon.' : 'Every ball in this run holds a better Pokémon.')}</small></button>` : ''}
    ${team}${stage}<div class="fts${all ? ' pickn' : ' shelf'}">${R.offer.map(tile).join('')}<button type="button" class="ft luck${lk >= FACLUCKN ? ' full' : ''}" data-a="fluck"><b>Luck</b>${luckBar(lk)}<small class="tn">${lk >= FACLUCKN ? 'full' : `${lk} / ${FACLUCKN}`}</small></button></div>
    ${all && sel.length >= 2 ? `<p class="sm" style="text-align:center">${teamWeak(sel.map(i => R.offer[i]))}</p>` : ''}
    <div class="acts fact">${!all ? `<div class="fbopen2"><button type="button" class="btn gold" data-a="fopen">${rev ? 'Skip' : nx && (facRare(nx) || nx.mega) ? `Open the ${nx.mega ? 'Mega' : 'rare'} ball` : n === 0 ? 'Open the first ball' : n === 6 ? 'Open the last ball' : 'Open the next ball'} · ${n}/7</button>${!rev && !BT.fcas && n < 6 ? '<button type="button" class="btn" data-a="fopenall">Open all</button>' : ''}</div>` : `<button type="button" class="btn gold" data-a="fpick"${sel.length === 4 ? '' : ' disabled'}>${sel.length === 4 ? 'Take these four' : act >= 0 ? (act === 2 ? 'Pick your joker' : `Pick ${FBAN[act] - sel.length} more`) : `Pick ${4 - sel.length} more`}</button>`}</div>
    ${!rev && n >= 2 ? facViewCtl() : ''}${duel}${!all && (rev || !cur) ? '' : card}`, 'tint fbbg', 'var(--t8)');
  /* fb9: ballen flyr fra hylla til midten av scenen. */
  if (rev && !rev.fly) { rev.fly = 1; const a = $('#ov .fts .ft.gone'), b = $('#fstage .fst-b'); if (a && b && b.animate && !calm()) { const ra = a.getBoundingClientRect(), rb = b.getBoundingClientRect(); try { b.animate([{ transform: `translate(${(ra.left + ra.width / 2 - rb.left - rb.width / 2).toFixed(0)}px,${(ra.top + ra.height / 2 - rb.top - rb.height / 2).toFixed(0)}px) scale(.4)` }, { transform: 'none' }], { duration: 300, easing: 'cubic-bezier(.2,.9,.3,1.2)', composite: 'add' }); } catch (_) {} } }
  if (all) { const el = $('#fbtp-n'), a = BT.fselT | 0;
    if (grew) { fbSparks($('#ov .fbs.slam'), 10, 'var(--tc)'); noise(0, 0.1, 0.05, 2600, 500); tone(196, 0, 0.12, 0.07, 'triangle', 98); tone(523 * Math.pow(2, (sel.length - 1) * 3 / 12), 0.05, 0.14, 0.045, 'triangle'); if (sel.length === 4) seq([784, 988, 1175, 1568], 0.07, 0.14, 0.04, 'triangle'); buzz(sel.length === 4 ? [30, 40, 30, 40, 100] : 30); }
    if (grew && el && !calm()) { const t0 = performance.now(); (function f(t) { const k = Math.min(1, (t - t0) / 480); el.textContent = Math.round(a + (tot - a) * k); if (k < 1 && el.isConnected) requestAnimationFrame(f); })(t0); }
    BT.fselT = tot; BT.fselN = sel.length; } else { BT.fselT = 0; BT.fselN = 0; }
  if (!rev) fbIntroMaybe();
}
function facReveal(i) {
  const R = S.fac.run, m = R && R.offer && R.offer[i], st = $('#fstage'), T = BT.frev; if (!m || !st || !T) return facRevealEnd();
  /* kas1: q = den korte avsløringen i «Open all» (ett vipp, smellet og ropet, rundt et sekund), for en stor ball når flere store kommer etter den. */
  const kind = m.ex ? 'ex' : m.rr === 'jp' ? 'jp' : m.mega ? 'mega' : facRare(m), big = !!kind, ex = kind === 'ex', q = !!T.q && !ex, n = facRate(m).n, wobs = q ? 1 : ex ? 4 : big ? 3 : n >= 4 ? 2 : 1, gap = q ? 180 : ex ? 560 : big ? 430 : 250; let t = q ? 120 : ex ? 700 : big ? 380 : 140;
  T.tm = []; const at = (ms, f) => T.tm.push(setTimeout(() => { if (BT.frev === T && $('#fstage')) f(); }, ms));
  preSpr(m.id, { ani: 1, sh: m.sh, mega: m.mega });
  if (ex) st.classList.add('walk');
  if (big && !q) { st.classList.add('grand'); sfx.frise(); buzz(20); const o = $('#ov'); if (o) o.classList.add('fbgrand'); }
  for (let k = 0; k < wobs; k++) { at(t, () => { const s = $('#fstage'); s.classList.remove('wob'); void s.offsetWidth; s.classList.add('wob'); sfx.wob(k + (big ? 2 : 0)); buzz(big ? 25 + 15 * k : 14); }); t += gap; }
  if (big && !q) t += 260;
  fbRoll(t);
  at(t, () => { const s = $('#fstage'); s.classList.remove('wob'); s.classList.add('burst'); sfx.fpop(n, kind); fbBurst(s, n, kind); buzz(big ? [40, 30, 40, 30, 220] : 30); cry(m.id, big && !q ? 350 : 120, 0.38); if (kind === 'sh') setTimeout(() => { if (BT.frev === T) shinyFx($('#fstage .fst-s')); }, 420); });
  if (ex) { at(t + 350, () => fbSparks($('#fstage'), 40, '#ffe27a')); at(t + 950, () => fbSparks($('#fstage'), 40, '#ffffff')); }
  at(t + (q ? 850 : ex ? 3600 : big ? 2100 : 720), facRevealEnd);
}
function facRevealEnd() { const T = BT.frev; if (T && T.tm) T.tm.forEach(clearTimeout); BT.frev = null; BT.fnew = true; facScreen(); const R = S.fac.run, m = T && R && R.offer ? R.offer[T.i] : null; if (m) fbDing(facRate(m).n); if (BT.fcas) setTimeout(fbCas, 450); }
/* fd1: kaskaden. fbBig = en ball med sin egen store avsløring. kas1 (polish 15.12): i et heldig løp kan fem av sju være store, og «Open all» tok rundt 25 s.
   Nå får de store en kort avsløring, og bare den siste av dem den lange. fbCasAll = «Skip» midt i kaskaden: resten åpnes med en gang (ett smell for den beste). */
const FBCASMS = 320, fbBig = m => !!(m && (m.rr === 'jp' || m.mega || facRare(m)));
function fbCas() {
  const R = S.fac.run; if (!BT.fcas || BT.frev) return; if (!R || !R.offer || (R.open | 0) >= 7 || !document.querySelector('[data-a="fopen"]')) { BT.fcas = 0; if (R && R.offer && (R.open | 0) >= 7 && document.querySelector('.ft')) facScreen(); return; }
  const i = R.open | 0, m = R.offer[i];
  if (fbBig(m) && !calm()) { if (!R.offer.slice(i + 1, 7).some(fbBig)) return BA.fopen(); R.open = i + 1; save(); BT.fview = null; BT.frev = { i, q: 1 }; facScreen(); return facReveal(i); }
  R.open = (R.open | 0) + 1; save(); BT.fview = null; BT.fnew = true; if ((R.open | 0) >= 7) BT.fcas = 0; sfx.fpop(facRate(m).n, m.mega ? 'mega' : facRare(m)); buzz(12); facScreen(); if (BT.fcas) setTimeout(fbCas, FBCASMS);
}
function fbCasAll() {
  const R = S.fac.run, T = BT.frev; if (T && T.tm) T.tm.forEach(clearTimeout); BT.frev = null; BT.fcas = 0;
  if (!R || !R.offer) return facScreen();
  const i0 = R.open | 0, rest = R.offer.slice(i0, 7); R.open = Math.max(i0, 7); save(); BT.fview = null; BT.fnew = true; facScreen();
  const best = rest.slice().sort((a, b) => facRate(b).n - facRate(a).n)[0]; if (best) { sfx.fpop(facRate(best).n, best.mega ? 'mega' : facRare(best)); buzz(20); } else if (T) { const m = R.offer[T.i]; if (m) fbDing(facRate(m).n); }
}
/* fb10: SPENNINGEN OG FESTEN. fbRoll(ms) = trommevirvelen fram mot smellet: slagene kommer tettere og lysere. fbBurst = det smellet gir etter
   vurderingen: gnister og et rop for fire og fem ruter (når ballen ikke alt har sitt eget rop), en fanfare, eller et dumpt slag for en svak. */
function fbRoll(ms) { try { const N = Math.max(4, Math.round(ms / 70)); for (let i = 0; i < N; i++) { const at = ms / 1000 * (1 - Math.pow((N - i) / N, 1.8)); tone(120 + 200 * i / N, at, 0.045, 0.02 + 0.03 * i / N, 'square'); } noise(0, ms / 1000, 0.022, 400, 5200); } catch (_) {} }
function fbSparks(host, n, col) { if (!host || calm()) return; const el = document.createElement('span'); el.className = 'fbspk'; el.setAttribute('aria-hidden', 'true');
  el.innerHTML = Array.from({ length: n }, (_, k) => { const a = k / n * 6.283 + Math.random() * 0.4, d = 70 + Math.random() * 90; return `<i style="--dx:${Math.round(Math.cos(a) * d)}px;--dy:${Math.round(Math.sin(a) * d * 0.8)}px;--dl:${(k % 5) * 0.03}s${col ? ';--c:' + col : ''}"></i>`; }).join('');
  host.appendChild(el); setTimeout(() => el.remove(), 1300); }
function fbBurst(st, n, kind) { try {
  if (kind) fbSparks(st, 26, 'var(--rc,#ffd75e)');
  if (kind === 'jp') { [0, 240, 480].forEach((d, j) => setTimeout(() => { fbSparks(st, 20, ['#ff7ae0', '#7ad7ff', '#ffe27a'][j]); }, d)); try { shinyFx(st.querySelector('.fst-s')); seq([523, 659, 784, 1047, 1319, 1568, 2093], 0.08, 0.22, 0.05, 'triangle'); buzz([60, 40, 60, 40, 60, 40, 300]); } catch (_) {} }
  if (n >= 4) { fbSparks(st, n >= 5 ? 22 : 14); if (!kind) { const c = st.querySelector('.fst-c'); if (c) { c.textContent = n >= 5 ? 'TOP PICK!' : 'STRONG!'; c.classList.add('fbcall'); } seq(n >= 5 ? [784, 988, 1175, 1568, 1976] : [784, 988, 1175, 1568], 0.075, 0.16, 0.045, 'triangle'); tone(n >= 5 ? 2637 : 2093, 0.4, 0.4, 0.03, 'triangle'); buzz(n >= 5 ? [40, 30, 40, 30, 160] : [40, 30, 90]); } }
  else if (n <= 2 && !kind) tone(150, 0.02, 0.18, 0.05, 'triangle', 90);
} catch (_) {} }
/* fb5: tonene når tallet slår inn, én per rute i vurderingen. */
function fbDing(n) { try { seq([523, 659, 784, 1047, 1319].slice(0, Math.max(1, n)), 0.07, 0.1, 0.04, 'triangle'); if (n >= 4) { tone(2093, 0.07 * n, 0.22, 0.03, 'triangle'); buzz(n >= 5 ? [30, 40, 30, 40, 90] : [30, 40, 60]); } } catch (_) {} }

/* ---------- Sandkassa ---------- */
/* Skjermen ligger i show.js (sbxScreen): enkeltkamper, raid, filmer, pakker, og en kopi av lagringen der hele spillet kan prøves. Bare for admin. */
function labScreen() { return sbxScreen(); }

/* Handlingene (kobles inn i klikk-håndteringen i ui.js). */
const BA = {
  lab: () => { if (!isAdmin()) { closeOv(); return render(); } BT.B = null; BT.busy = false; stopMusic(); labScreen(); },
  raid: () => { BT.B = null; BT.busy = false; stopMusic(); sfx.open(); raidScreen(); },
  /* pg11: rematch. Arket viser de legendariske du har, med shiny-sjansen for hver; et trykk bytter raidet. */
  rmpick: () => { if (!rmCan()) return render(); openSheet(`<div class="lab">Rematch</div><p class="sm">${nx('rmArk', () => `You finished a whole night, so tonight's raid can be a rematch instead of a new legendary. Pick a legendary you have: the shiny chance is ${Math.round(PGRM * 100)} % and grows by ${Math.round(PGRM * 100)} % with every rematch against the same one, up to ${Math.round(PGRMX * 100)} %${S.raid && S.raid.pz ? `, and your Prism Lure gives at least ${Math.round((typeof prismP === 'function' ? prismP() : PRISMP) * 100)} %` : ''}. The new legendary is then gone for tonight.`)}</p>
    <div class="gdlist" style="margin-top:8px">${rmList().map(id => `<button type="button" class="gdrow" data-a="rmgo" data-k="${id}">${spr(id, { s: '40px', mega: defForm(id) })}<span class="sp"><b>${esc(D(id)[0])}</b><span class="sm tn">${(S.rmc || {})[id] ? (S.rmc[id] === 1 ? 'one rematch so far' : S.rmc[id] + ' rematches so far') : 'no rematch yet'}</span></span><span class="pill tn">shiny ${Math.round(rmChance(id) * 100)} %</span></button>`).join('')}</div>
    <button type="button" class="btn wide" data-a="close" style="margin-top:10px">Keep the raid as it is</button>`); },
  rmgo: el => { const rs = !!$('#ov [data-a="raidgo"]'), ok = rmGo(+el.dataset.k); closeSheet(); render(); if (ok && rs) raidScreen(); if (ok) toast('Rematch: ' + D(+el.dataset.k)[0] + ' is waiting.'); },
  rlead: el => { BT.lead = +el.dataset.u; raidScreen(); },
  /* Pakke-raidet (pa2): skjermen, hvem som leder, og kampen (raidBattle med raidet; forsøket brukes når den starter, praidUse). */
  praid: el => praidScreen(+el.dataset.k),
  prlead: el => { BT.lead = +el.dataset.u; praidScreen(+el.dataset.k); },
  /* prg1: et pakke-raid med en art du har, til gresset i stedet (bare eieren; praidGrass i game.js). */
  prgrass: el => { const e = typeof praidGrass === 'function' ? praidGrass(+el.dataset.k) : null; if (!e) return; snd('ok'); if ($('#ov [data-a="prgo"]')) closeOv(); render(); toast(tl('It is waiting in the grass.')); },
  prgo: el => { const R = praidBy(+el.dataset.k); if (!R || !LEG[R.id] || !S.party.map(monBy).filter(Boolean).length) return; PACK.unlock(); sfx.start(); BT.busy = false; startBattle(raidBattle(BT.lead, undefined, R)); },
  raidgo: () => { if (!raidOpen() || !S.party.map(monBy).filter(Boolean).length) return; PACK.unlock(); sfx.start(); BT.busy = false; startBattle(raidBattle(BT.lead)); },
  labraid: el => { if (!isAdmin()) return; if (!S.party.map(monBy).filter(Boolean).length) { snd('warn'); return toast('You need a Pokémon in your team.'); } const q = el.dataset.k === 'dkq', id = q || el.dataset.k === 'dk' ? 'dk' : +el.dataset.k; if (id !== 'dk' && !LEG[id]) return; PACK.unlock(); sfx.start(); BT.busy = false; const B = raidBattle(BT.lead, id); if (q) B.dkq = 1; startBattle(B); },
  bbag: () => { if (BT.busy || !BT.B || BT.B.over) return; BT.menu = 'bag'; drawMenu(); },
  bitem: el => { const k = el.dataset.k; if (BAG[k] && BAG[k].all) { const B = BT.B; if (BT.busy || !(B.bag > 0) || !itemOk(B, k, B.a)) return; if (B.mode !== 'lab') { if (!(S.items[k] > 0)) return; S.items[k]--; save(true); } BT.menu = 'main'; BT.mvNext = 0; return playEv(runTurn(B, { t: 'item', k, i: B.a })); } BT.item = k; BT.menu = 'bagt'; drawMenu(); },
  btarget: el => { if (BT.busy) return; const B = BT.B, k = BT.item, i = +el.dataset.k; if (!(B.bag > 0) || !itemOk(B, k, i)) return; if (B.mode !== 'lab') { if (!(S.items[k] > 0)) return; S.items[k]--; save(true); } BT.menu = 'main'; BT.mvNext = 0; playEv(runTurn(B, { t: 'item', k, i })); },
  labmode: el => { if (!isAdmin()) return; BT.labRent = el.dataset.k === '1'; labScreen(); },
  labgo: el => { if (!isAdmin()) return; if (!BT.labRent && !S.party.map(monBy).filter(Boolean).length) { snd('warn'); return toast('You need a Pokémon in your team, or pick Rentals.'); } closeSheet(); PACK.unlock(); sfx.start(); BT.busy = false; startBattle(labBattle(el.dataset.k, !!BT.labRent, el.dataset.i === '' || el.dataset.i == null ? null : +el.dataset.i)); },
  bdone: () => { if (typeof fairGate === 'function' && fairGate()) return; if (openNeed() > 0) { snd('warn'); return toast(`Study ${openNeed()} more ${openNeed() === 1 ? 'minute' : 'minutes'} today to open the battles.`); } S.lad.day = dayKey(); purseOpen(); stamp(); if (MODESN >= MODES.length) evRoll(); save(); render(); if (modePicks() > 0) { BT.msel = ''; sfx.open(); modeSheet(); } else { sfx.ok(); toast('Battles are open. Fight now or later tonight.'); } },
  mopen: () => { if (!S.lad.day) return; BT.msel = ''; sfx.open(); modeSheet(); },
  /* Simulering av kampdagen: advarsel først (kan slås av), så resultatet på forsiden, der det godtas eller angres. */
  sim: () => { if (!simCan()) return; if (S.simok) return BA.simgo(); sfx.warn(); openSheet(`<h2 class="h" style="margin-top:0">Simulate ${dayOld() ? 'these' : "today's"} battles?</h2>
    <p class="sm">The game plays them for you, with your team and simple choices. It is for the days you have no time to fight.</p>
    <div class="card2 simw"><b>You get much less</b><p class="sm">${Math.round(SIMPAY * 100)} % of the coins and XP the battles pay. No Rare Candy, items, encounters, trades, medals or lap win, and beating a Champion this way does not count.</p></div>
    <p class="sm">You see the result before you take it. Undo it, and you can fight yourself instead, but you cannot simulate again that day.</p>
    <label class="chk"><input type="checkbox" id="simchk"> Do not warn me again</label>
    <div class="acts"><button type="button" class="btn gold" data-a="simgo">Simulate</button><button type="button" class="btn nf" data-a="close">Cancel</button></div>`); },
  simgo: () => { const c = $('#simchk'); if (c && c.checked) { S.simok = 1; save(true); } closeSheet(); const Q = simDay(); if (!Q) return toast('The battles could not be simulated.'); sfx.ok(); buzz([30, 40, 30]); render(); const el = document.querySelector('.simc'); if (el && el.scrollIntoView) el.scrollIntoView({ block: 'center' }); },
  simok: () => { const A = simAccept(); render(); if (!A) return; sfx.coin(); buzz(40); if (!(typeof raidArrive === 'function' && raidArrive())) toast(`+${nb(A.R.coins)} coins${A.ups.some(u => u.l1 > u.l0) ? ', and your team levelled up' : ' and XP for your team'}.`); },
  simundo: el => { if (el.dataset.ok !== '1') { el.dataset.ok = '1'; el.textContent = 'Tap again to undo'; return; } if (simUndo()) { sfx.close(); render(); toast('Undone. The battles are yours to fight.'); } },
  skipday: el => { if (el.dataset.ok !== '1') { el.dataset.ok = '1'; el.textContent = 'Tap again: no battles'; return; } if (daySkip()) { sfx.close(); render(); if (!(typeof raidArrive === 'function' && raidArrive())) toast('No battles this time.'); } },
  fkeep: el => { const K0 = facKeep(+el.dataset.k); closeSheet(); if (K0) { sfx.got(); buzz([40, 40, 120]); if (BT.res && BT.res.mode === 'fac' && $('.hof')) { BT.res.keep = 0; BT.res.kept = K0.m.u; overview(); } else render(); toast(`${mName(K0.m)} joined you${K0.isNew ? ' · new species' : ''}.`); } else render(); },
  fkeepno: () => { S.fac.keep = null; save(); closeSheet(); if (BT.res && BT.res.mode === 'fac' && $('.hof')) { BT.res.keep = 0; overview(); } else render(); },
  fkeeps: () => { if (!(S.fac.keep && S.fac.keep.length)) return render(); sfx.open(); openSheet(keepCard(true)); },
  lresume: () => { const B = BT.live; if (!B) { closeOv(); return render(); } PACK.unlock(); sfx.start(); BT.busy = false; resumeBattle(B); },
  lgive: el => { if (el.dataset.ok !== '1') { el.dataset.ok = '1'; el.textContent = 'Tap again to give up'; return; } const B = BT.live; BT.live = null; if (!B) { liveLoss(); closeOv(); return render(); } BT.B = B; BT.busy = false; B.over = 'loss'; endBattle(); },
  lgiveo: el => { if (el.dataset.ok !== '1') { el.dataset.ok = '1'; el.textContent = 'Tap again to give it up'; return; } const w = liveLoss(); sfx.close(); closeSheet(); closeOv(); render(); toast(`The ${w} counts as a loss.`); },
  msel: el => { const k = el.dataset.k; if (!MODES.includes(k) && !(k === 'week' && wkOffer()) && !(k === 'gym' && gd2())) return; BT.msel = k; document.querySelectorAll('#ov .mdc').forEach(x => { const on = x === el; x.classList.toggle('on', on); x.setAttribute('aria-pressed', on ? 'true' : 'false'); }); const b = $('#mgo'); if (b) { b.disabled = false; b.textContent = k === 'week' ? 'Set out on the Expedition' : k === 'gym' ? tl('Be the Gym Leader today') : `Play the ${MODEN[k]} today`; } sfx.tap(); buzz(12); },
  /* Valget står for hele kampdagen. Dagens event trekkes i det samme (modePick), og viser seg som et symbol over modusen. */
  mgo: () => {
    const k = BT.msel; if (!k || !modePick(k)) { closeOv(); return render(); }
    BT.msel = ''; closeOv(); render();
    const e = evNow(), c = $('#mode-' + k), chip = document.querySelector('.evchip');
    if (e) { sfx.event(); buzz([40, 60, 40, 60, 180]); toast(`Special event: ${evInfo(e).n}. Tap the symbol to see what it does.`); } else { sfx.ok(); buzz(30); toast(`${MODEN[k]} it is. Fight now or later tonight.`); }
    const to = chip || c; if (to && to.scrollIntoView) to.scrollIntoView({ block: 'start', behavior: calm() ? 'auto' : 'smooth' });
  },
  evinfo: () => { const e = evNow(); if (!e) return; closeSheet(); if (!e.seen) { e.seen = 1; save(true); } sfx.open(); evSheet(e); },
  evpick: el => { const e = evNow(), u = +el.dataset.u; if (!e || e.k !== 'surge') return; if (!surgeToggle(u)) { sfx.warn(); return toast(`Three at most. Tap one of the chosen to free a place.`); } save(true); sfx.tap(); const box = $('#evpk'); if (box) box.innerHTML = surgePickEl(e); },
  bpre: () => { if (!ladderOpen()) { closeOv(); return render(); } BT.B = null; BT.busy = false; preBattle(); },
  blead: el => { const u = +el.dataset.u; if (lgdNext() && u !== BT.lead) BT.lead2 = BT.lead; BT.lead = u; preBattle(); },   /* lgd1: i en dobbel leder de to siste du trykket på */
  fork: el => { if (!ladderOpen()) { closeOv(); return render(); } if (forkPick(+el.dataset.i)) preBattle(); },
  pzopen: () => { const res = BT.res; if (!res || !res.pz) return; if (BT.pzr) return pzEnd(); const n = res.pzo || 0; if (n >= res.pz.length) return pzScreen(); res.pzo = n + 1; BT.pzr = { i: n }; pzScreen(); pzReveal(); },
  pzdone: () => { BT.pzr = null; overview(); },
  bteam: () => { closeOv(); U.tab = 'lag'; U.lag = 'lag'; render(); },
  bgo: () => { if (!ladderOpen()) { closeOv(); return render(); } if (!S.party.map(monBy).filter(Boolean).length) { snd('warn'); return toast('You need a Pokémon in your team.'); } { const F = forkNow(); if (F && F.s < 0) { snd('warn'); return toast('Pick your opponent first.'); } } PACK.unlock(); sfx.start(); BT.busy = false; if (lgdNext()) return lgdStart(); startBattle(newBattle(BT.lead)); },
  btap: () => { skipText(); },
  bfightm: () => { BT.menu = 'moves'; drawMenu(); },
  bswitch: () => { BT.menu = 'team'; drawMenu(); },
  bpause: () => { BT.menu = 'pause'; drawMenu(); },
  bback: () => { BT.menu = 'main'; drawMenu(); },
  dkskip: () => { const B = BT.B; if (!B || BT.busy || B.over || B.mode !== 'lab' || !(B.tr && B.tr.leg === 150 && !B.tr.dk)) return; const b = $('#dkskip'); if (b) b.remove(); B.foe.forEach(f => { f.hp = 0; }); B.over = 'win'; BT.busy = true; paintBox('foe'); endBattle(); },
  bfast: () => { if (raidPace()) return toast(tl('Raids always run at normal speed.')); S.bfast = S.bfast ? 0 : 1; save(true); FX.speed = spdF(); drawMenu(); },   /* et raid er låst (rf1) */
  /* Angrepsanimasjonene: de store fra Elite Battle DX, eller de enklere arkene og kodetegnede effektene (for den som vil ha det raskere, eller hvis noe ser rart ut). */
  bdx: () => { S.dx = S.dx === 0 ? 1 : 0; save(true); drawMenu(); },
  bmusic: () => { S.music = S.music === 0 ? 1 : 0; save(true); if (S.music === 0) stopMusic(); else battleMusic(BT.B); drawMenu(); },
  bmove: (el, use) => { if (BT.busy || BT.B.over) return; if (BT.info && use !== true) { BT.ik = +el.dataset.k; if (MIXOLD) sfx.tap(); return drawMenu(); } if (performance.now() - (BT.lp || 0) < 500) return; BT.info = 0; const mega = BT.mega ? 1 : 0; BT.mega = 0; BT.menu = 'main'; BT.mvNext = 1; playEv(runTurn(BT.B, { t: 'move', k: +el.dataset.k, mega })); },
  /* Typehjelpen (steg 1.8): «i» slår forklaringen av og på, USE bruker angrepet derfra, og en HP-boks viser hva som treffer hardt. */
  binfo: () => { if (BT.busy || !BT.B || BT.B.over) return; BT.info = BT.info ? 0 : 1; BT.ik = -1; snd(MIXOLD ? (BT.info ? 'open' : 'close') : 'btick'); drawMenu(); },
  buse: el => { if (BT.busy || !BT.B || BT.B.over || !moveOk(BT.B, +el.dataset.k)) return; BA.bmove(el, true); },
  btypes: el => { const B = BT.B; if (!B || B.over) return; if (BT.busy) { skipText(); return; } if (BT.menu === 'types' && BT.tside === el.dataset.s) return BA.btyback(); if (BT.menu !== 'types') BT.tprev = BT.menu; BT.tside = el.dataset.s === 'me' ? 'me' : 'foe'; BT.menu = 'types'; { const t = S.tip || (S.tip = {}); if ((t.bty || 0) < 2) { t.bty = (t.bty || 0) + 1; save(); } } (MIXOLD ? sfx.open : sfx.btick)(); drawMenu(); },
  btyback: () => { BT.menu = BT.tprev && BT.tprev !== 'types' ? BT.tprev : 'main'; BT.tprev = ''; drawMenu(); },
  bmega: () => { if (BT.busy || !BT.B || !canMega(BT.B, 'me')) return; BT.mega = BT.mega ? 0 : 1; if (!MIXOLD) sfx.btick(); else if (BT.mega) BSFX.megaArm(); else sfx.chip(); drawMenu(); },   /* lyd1 (R16): ticken begge veier, ikke firkantbølgene på 1,2–1,8 kHz */
  bsw: el => { if (BT.busy) return; const B = BT.B, i = +el.dataset.k; BT.menu = 'main'; BT.mvNext = 0; playEv(B.need ? sendIn(B, i) : runTurn(B, { t: 'switch', i })); },
  bforfeit: el => { if (BT.busy) return; if (el.dataset.ok !== '1') { el.dataset.ok = '1'; el.innerHTML = MFR + '<span>TAP AGAIN</span><b>to give up</b>'; return; } BT.B.over = 'loss'; endBattle(); },
  packre: async () => { toast('Looking for your pack…'); const ok = await PACK.init(true); toast(ok ? `Pack found: ${Object.keys(PACK.man.scenes || {}).length} arenas, ${(PACK.man.music || []).length} tracks.` : 'No pack found in your sync repo.'); if (BT.B == null && $('.lablist')) labScreen(); },
  blearn: el => { const m = monBy(+el.dataset.u); if (m) learnSheet(m, 'ov'); },
  lforget: el => { const L = U.learn, m = monBy(L.u); if (!m) return closeSheet(); const x = m.nm[0], old = +el.dataset.k; resolveMove(m, x, old); sfx.learn(); toast(`${mName(m)} forgot ${MOVES[old][0]} and learned ${MOVES[x][0]}.`); learnSheet(m, L.back); },
  lskip: () => { const L = U.learn, m = monBy(L.u); if (!m) return closeSheet(); const x = m.nm[0]; resolveMove(m, x, null); toast(`${mName(m)} did not learn ${MOVES[x][0]}.`); learnSheet(m, L.back); },
  tpick: el => { BT.tp = +el.dataset.k; BT.tg = null; overview(); tradeShow(); },
  /* Trinn 2: trykket velger bare hvem som går. Byttet skjer først på «Trade away» i trinn 3. */
  tsel: el => { const m = monBy(+el.dataset.k), res = BT.res; if (!m || !res || !res.trade || BT.tp == null || !S.party.includes(m.u)) return; BT.tg = m.u; overview(); tradeShow(); },
  tback: () => { if (BT.tg != null) BT.tg = null; else BT.tp = null; overview(); tradeShow(); },
  tgive: el => { const res = BT.res, x = res && res.trade && res.trade[BT.tp], mine = monBy(+el.dataset.k); if (!x || !mine || !S.party.includes(mine.u) || mine.u !== BT.tg) return;
    if (el.dataset.dear === '1' && el.dataset.ok !== '1') { el.dataset.ok = '1'; el.textContent = `Tap again: ${mName(mine)} is gone for good`; return; }
    const got = doTrade(x, mine); res.got = `${D(got.id)[0]} · Lv ${got.lv} (for ${mine.sh ? 'shiny ' : ''}${mName(mine)})`; res.trade = null; BT.tp = null; BT.tg = null; sfx.got(); cry(got.id, 200); overview(); },
  tskip: () => { const res = BT.res; pushEnc(res, genEnc({ min: 2, luck: 1.2 })); save(); res.trade = null; sfx.found(); overview(); },
  wenter: () => { if (!pwtOpen()) { closeOv(); return render(); } if (!S.party.map(monBy).filter(Boolean).length) { snd('warn'); return toast('You need a Pokémon in your team.'); } if (!pwtRun()) { pwtStart(); BT.wsel = []; } BT.B = null; BT.busy = false; sfx.open(); pwtScreen(); },
  wsel: el => { const R = pwtRun(); if (!R) return; const u = +el.dataset.u, s = BT.wsel || (BT.wsel = []), i = s.indexOf(u); if (i >= 0) s.splice(i, 1); else if (s.length < R.n) s.push(u); else return snd('warn'); pwtScreen(); },
  wgo: () => { const R = pwtRun(); if (!R || (BT.wsel || []).length !== R.n) return; PACK.unlock(); sfx.start(); BT.busy = false; BT.lead = BT.wsel[0]; startBattle(pwtBattle(BT.wsel.slice())); },
  rules: () => { sfx.open(); rulesSheet(); },
  /* Resultatskjermen: «Details» folder ut tallene uten å tegne skjermen på nytt (XP-strekene skal ikke starte om igjen). */
  rdet: el => { BT.rdet = BT.rdet ? 0 : 1; const d = $('#rs-det'); if (d) d.hidden = !BT.rdet; el.setAttribute('aria-expanded', String(!!BT.rdet)); if (BT.rdet && d && d.scrollIntoView) d.scrollIntoView({ block: 'nearest', behavior: calm() ? 'auto' : 'smooth' }); },
  fenter: () => { if (!facOpen()) { closeOv(); return render(); } if (!S.fac.run) { if (SBX && SBX.fr && typeof sbxFac === 'function') sbxFac(SBX.fr.r, SBX.fr); else facStart(); BT.fsel = []; } BT.B = null; BT.busy = false; sfx.open(); facScreen(); fsBroke(); },
  /* Åpne neste ball: den er åpnet og lagret med en gang, og så spilles øyeblikket (facReveal). Et trykk til hopper over. */
  fopen: () => { const R = S.fac.run; if (!R || !R.offer) return; if (BT.frev) return BT.fcas ? fbCasAll() : facRevealEnd(); if (!(R.open < fbOpenEnd(BT.fsel))) return; const i = R.open, m = R.offer[i]; R.open++; save(); BT.fview = null;
    if (calm()) { BT.fnew = true; sfx.fpop(facRate(m).n, m.mega ? 'mega' : facRare(m)); buzz(30); cry(m.id, 250, 0.35); return facScreen(); }
    BT.frev = { i }; facScreen(); facReveal(i); },
  fskip: () => BT.fcas ? fbCasAll() : facRevealEnd(),   /* kas1: midt i «Open all» åpner «Skip» resten */
  /* fd1: «Open all». De sjeldne legges sist blant dem som er igjen, så kaskaden ender med dem. */
  fopenall: () => { const R = S.fac.run; if (!R || !R.offer || BT.frev || BT.fcas || (R.open | 0) >= 7) return; const o = R.open | 0, rest = R.offer.slice(o, 7);
    R.offer = R.offer.slice(0, o).concat(rest.filter(m => !fbBig(m)), rest.filter(fbBig), R.offer.slice(7)); save(); BT.fcas = 1; sfx.open(); fbCas(); },
  /* En flis: første trykk viser den, et trykk til på den samme velger den (når alle sju er åpne). */
  fview: el => { const R = S.fac.run, i = +el.dataset.k; if (BT.frev) return BT.fcas ? fbCasAll() : facRevealEnd(); if (R && R.offer && R.open >= fbOpenEnd(BT.fsel) && BT.fview === i) return BA.fsel(el); BT.fview = i; facScreen(); },
  fteam: () => facScreen(),
  fsel: el => { const R = S.fac.run; if (!R || !R.offer || R.open < fbOpenEnd(BT.fsel)) return; const i = +el.dataset.k, s = BT.fsel, k = s.indexOf(i), a = fbActOn() ? fbAct(s) : -1;
    if (a >= 0 && k >= 0 && k !== s.length - 1) { sfx.warn(); return toast('Take out the last one you picked first.'); }
    if (a >= 0 && k < 0 && !fbCanPick(a, i, s)) { sfx.warn(); return toast(a === 1 ? 'This act picks from balls 4 to 6.' : 'Pick one of the first three.'); } if (k >= 0) { s.splice(k, 1); sfx.close(); } else if (s.length < 4) { s.push(i); sfx.ok(); buzz(15); } else { sfx.warn(); return toast('Four are picked. Take one out first.'); } BT.fview = i; facScreen(); },
  fpick: () => { if (BT.fsel.length !== 4) return; facPick(BT.fsel.slice()); BT.fsel = []; BT.fpick = false; BT.fview = null; sfx.ok(); BT.fmarch = 1; facScreen(); },
  fluck: () => { sfx.open(); openSheet(`<h2 class="h" style="margin-top:0">Night luck</h2>
    <div class="flkrow" style="grid-template-columns:1fr auto">${luckBar(facLuck(), 'wide')}<b class="tn">${facLuck()} / ${FACLUCKN}</b></div>${nf2() ? nfMoonRow(facLuck()) : ''}
    <p class="sm" style="margin-top:10px">Now and then one of the seven balls is rare: a <b>shiny</b> rental, an <b>ace</b> (one of the very best, with the nature that suits it) or a <b>legend on loan</b>. A rare ball is usually the last one you open.${S.fac.run && (S.fac.run.seal || S.fac.run.gx) ? ' ' + tl('In this lucky run, rare balls can turn up anywhere among the seven.') : ''}</p>
    <p class="sm">Every ball in a set without a rare one fills the meter, and it stays with you between runs and days. When it is full, your next seven hold a rare ball for sure.</p>${nf2() ? `<p class="sm">${tl('The moon is the meter: a new moon when it is empty, one phase for every set of seven without a rare ball, and at full moon your next seven hold one.')}</p><p class="sm">${tl('A Fortune Seal makes a lucky run: break it before a draft, and every ball for the rest of the run holds a better Pokémon. A gold line on the map shows it.')}</p>` : ''}
    <p class="sm">Clear the act, and a shiny or an ace you rented can be the one you keep. A legend is on loan and goes back.</p>
    <button type="button" class="btn wide" data-a="close" style="margin-top:12px">Close</button>`); },
  flead: el => { const R = S.fac.run, i = +el.dataset.k; if (i > 0) { R.team.unshift(R.team.splice(i, 1)[0]); save(); } facScreen(); },
  fgo: () => { if (!facOpen() || !S.fac.run || !S.fac.run.team) return; PACK.unlock(); sfx.start(); BT.busy = false; startBattle(facBattle()); },
  swopen: () => { if (!BT.res || !BT.res.swap || !S.fac.run) return; BT.sw = { a: null, b: null, view: null }; sfx.open(); facSwapScreen(); },
  /* Ett trykk velger og viser sammendraget. Når én fra hvert lag er valgt, bytter de plass (foreløpig) med en liten animasjon. */
  fbv: el => { U.fbv = +el.dataset.k ? 1 : 0; try { localStorage.setItem(FBVK, String(U.fbv)); } catch (_) {} sfx.tap(); if ($('#ov .swg')) facSwapScreen(); else facScreen(); },
  fcmp: () => { BT.fcmp = !BT.fcmp; sfx.tap(); if ($('#ov .swg')) facSwapScreen(); else facScreen(); },
  fcrow: el => { BT.fview = +el.dataset.k; BT.fcmp = false; sfx.tap(); facScreen(); const c = $('#ov .fsum'); if (c) c.scrollIntoView({ block: 'start', behavior: calm() ? 'auto' : 'smooth' }); },
  swview: el => { const W = BT.sw; if (!W) return; W.view = [el.dataset.s, +el.dataset.k]; W.full = 1; BT.fcmp = false; sfx.tap(); facSwapScreen(); const c = $('#ov .fsum'); if (c) c.scrollIntoView({ block: 'start', behavior: calm() ? 'auto' : 'smooth' }); },
  swtap: el => {
    const W = BT.sw, side = el.dataset.s, k = +el.dataset.k; if (!W) return;
    W.view = [side, k];
    if (W.a != null && W.b != null) { sfx.tap(); return facSwapScreen(); }
    if (side === 'th') W.a = W.a === k ? null : k; else W.b = W.b === k ? null : k;
    if (W.a != null && W.b != null) {
      const ea = $('#sw-th-' + W.a), eb = $('#sw-my-' + W.b), ra = ea && ea.getBoundingClientRect(), rb = eb && eb.getBoundingClientRect();
      W.view = ['my', W.b]; facSwapScreen(); sfx.ok(); buzz([30, 40, 60]);
      const na = $('#sw-th-' + W.a), nb2 = $('#sw-my-' + W.b);
      if (ra && rb && na && nb2 && na.animate && !calm()) { const o = { duration: 560, easing: 'cubic-bezier(.2,.8,.2,1)' }, dx = ra.left - rb.left, dy = ra.top - rb.top;
        nb2.animate([{ transform: `translate(${dx}px,${dy}px) scale(1.06)`, zIndex: 2 }, { transform: `translate(${dx * 0.5}px,${dy * 0.5 - 14}px) scale(1.14)`, zIndex: 2 }, { transform: 'none', zIndex: 2 }], o);
        na.animate([{ transform: `translate(${-dx}px,${-dy}px) scale(1.06)` }, { transform: `translate(${-dx * 0.5}px,${-dy * 0.5 + 14}px) scale(.94)` }, { transform: 'none' }], o); }
      return;
    }
    sfx.tap(); facSwapScreen();
  },
  swundo: () => { const W = BT.sw; if (!W) return; W.a = W.b = null; W.view = null; sfx.tap(); facSwapScreen(); },
  /* fb1: pilene i duellen blar gjennom laget på den siden, «Swap them» gjør byttet dommen foreslår, og «Full card» folder ut kortet under duellen. */
  swstep: el => { const W = BT.sw, res = BT.res, R = S.fac.run; if (!W || !res || !res.swap || !R) return; const s = el.dataset.s, l = s === 'th' ? res.swap : R.team, cur = s === 'th' ? W.da | 0 : W.db | 0, k = (cur + (+el.dataset.d) + l.length) % l.length;
    const y = window.scrollY, o = $('#ov'), st = o ? o.scrollTop : 0; W.view = [s, k]; if (s === 'th' && W.a != null) W.a = k; if (s === 'my' && W.b != null) W.b = k; sfx.tap(); facSwapScreen(); if (o) o.scrollTop = st; },
  swbest: () => { const W = BT.sw, res = BT.res, R = S.fac.run; if (!W || !res || !res.swap || !R) return; W.a = null; W.b = fbWeak(R.team); const k = fbBest(res.swap); facSwapScreen(); const el = $('#sw-th-' + k); if (el) BA.swtap(el); },
  fseal: () => { const R = S.fac.run; if (!R || !R.offer || (R.open | 0) > 0 || R.seal || !(S.items.fseal > 0)) return; S.items.fseal--; if (S.fac.lk0 != null) S.fac.luck = S.fac.lk0;   /* lk1 */ R.offer = (R.old && R.old.length ? facOffer2(R.round, { gx: Math.max(FACSEALGX, R.gx | 0), seal: 1, mg: 1 }, R.old) : facOffer(R.round, { gx: Math.max(FACSEALGX, R.gx | 0), seal: 1, mg: 1 })); R.seal = 1; BT.fsel = []; BT.fview = null; save(); facScreen();
    const f = $('#ov .fts'); if (f) { f.classList.add('fbsealfx'); fbSparks(f, 26, '#ffd75e'); } try { seq([523, 659, 784, 1047, 1319, 1568], 0.06, 0.18, 0.05, 'triangle'); buzz([30, 40, 30, 40, 120]); } catch (_) {} },
  fstep: el => { const R = S.fac.run; if (!R || !R.offer) return; const d = +el.dataset.d, o = $('#ov'), st = o ? o.scrollTop : 0, nx = (i, skip) => { let k = i; do { k = (k + d + 7) % 7; } while (k === skip); return k; };
    if (el.dataset.s === 'th') { BT.fview = nx(BT.fview == null ? 6 : BT.fview, BT.fvsNow); } else BT.fvs = nx(BT.fvsNow | 0, BT.fview == null ? 6 : BT.fview); sfx.tap(); facScreen(); if (o) o.scrollTop = st; },
  fbintro: () => { (S.tip || (S.tip = {})).fbi = 1; save(true); closeSheet(); },
  fbq: () => { sfx.open(); fbIntro(); },
  fbn: el => { sfx.open(); fbNew(+el.dataset.k); },
  fbnok: () => { const T = S.tip || (S.tip = {}); T.fbn = 1; T.fbi = 1; save(true); closeSheet(); },
  swfull: () => { const W = BT.sw; if (!W) return; W.full = !W.full; sfx.tap(); const o = $('#ov'), st = o ? o.scrollTop : 0; facSwapScreen(); if (o) o.scrollTop = st; },
  swback: () => { BT.sw = null; overview(); },
  /* Next låser laget: byttet gjennomføres (hvis det er gjort), og neste kamp venter. */
  swnext: () => {
    const W = BT.sw, res = BT.res, R = S.fac.run; if (!res || !R) return;
    if (W && W.a != null && W.b != null && res.swap && res.swap[W.a]) { const x = res.swap[W.a], old = R.team[W.b]; facSwap(W.b, x); toast(`${D(x.id)[0]} joined your rentals in place of ${D(old.id)[0]}.`); }
    res.swap = null; BT.sw = null; sfx.ok(); if (!facOpen()) { closeOv(); return render(); } BT.B = null; BT.busy = false; facScreen();
  },
  fstats: () => { const R = S.fac.run; if (!R || !R.team) return; sfx.open(); openSheet(`<h2 class="h" style="margin-top:0">Your rentals</h2><div class="stack">${R.team.map(m => sumCard(m)).join('')}</div><button type="button" class="btn wide" data-a="close" style="margin-top:12px">Close</button>`); }
};
/* nf3: handlingene til Nightfall. nfentskip = hopp over vokterens entré. nfgo, nfscj, nfsci, nfsctake og nfscskip = veivalget og Scout (bare med FACFORK). */
Object.assign(BA, {
  nfentskip: () => nfEntEnd(),
  nfactskip: () => nfActEnd(),
  nfgo: el => { if (!S.fac.run || !facNode(el.dataset.k)) return; BT.nfsc = null; sfx.ok(); buzz(20); facScreen(); },
  nfscj: el => { const W = BT.nfsc; if (!W) return; W.j = +el.dataset.k; sfx.tap(); const o = $('#ov'), st = o ? o.scrollTop : 0; facScreen(); if (o) o.scrollTop = st; },
  nfsci: el => { const W = BT.nfsc; if (!W) return; W.i = +el.dataset.k; sfx.tap(); const o = $('#ov'), st = o ? o.scrollTop : 0; facScreen(); if (o) o.scrollTop = st; },
  nfsctake: () => { const W = BT.nfsc, R = S.fac.run; if (!W || !R || !R.node || W.j < 0) return; const x = R.node.offer[W.j], old = R.team[W.i]; if (facScout(W.i, W.j)) { toast(`${D(x.id)[0]} joined your rentals in place of ${D(old.id)[0]}.`); BT.nfsc = null; BT.nfwalk = 1; sfx.ok(); facScreen(); } },
  nfscskip: () => { if (facScout(0, -1)) { BT.nfsc = null; BT.nfwalk = 1; sfx.tap(); facScreen(); } }
});
/* nf3: norsk for tekstene i Nightfall (LNO står i game.js). Navnene på aktene, vokterne, seglene og pakkene står på engelsk, som resten av navnene i appen. */
Object.assign(LNO, {
  'The night is cleared: first light.': 'Natta er klar: første lys.',
  'The night: {a}, step {n} of {m}. {s} wins in a row.': 'Natta: {a}, steg {n} av {m}. {s} seire på rad.',
  'The sun is going down. So are you.': 'Sola går ned. Det gjør du også.', 'The tide comes in at midnight.': 'Tidevannet kommer ved midnatt.',
  'Sleep, if you can. I never do.': 'Sov, om du kan. Jeg gjør det aldri.', 'You made it to morning. Now earn it.': 'Du kom deg til morgenen. Nå må du fortjene den.',
  'tap to skip': 'trykk for å hoppe over', 'The sun goes down over the city.': 'Sola går ned over byen.', 'The moon is up, and the road is long.': 'Månen er oppe, og veien er lang.',
  'Everyone else is asleep.': 'Alle andre sover.', 'One last climb before the sun.': 'En siste stigning før sola.', 'a Warden Pack': 'en Warden Pack', 'a Sigil Pack': 'en Sigil Pack', 'a better pack': 'en bedre pakke',
  'A new draft after {a}': 'Nytt utkast etter {a}', 'Choose your next stop': 'Velg neste stopp', 'Prize': 'Premie', 'no pack': 'ingen pakke',
  'Battle': 'Kamp', 'Hunter': 'Jeger', 'Scout': 'Speider', 'A trainer. The team stays hidden until the battle.': 'En trener. Laget er skjult til kampen.',
  'A stronger team, with an ace worth taking.': 'Et sterkere lag, med et ess som er verdt å ta.', 'No battle. Three new rentals: take one in, or leave them.': 'Ingen kamp. Tre nye leie-Pokémon: ta én inn, eller la dem ligge.',
  'Three new rentals. Take one in for one of yours, or leave them. No battle here, and no pack.': 'Tre nye leie-Pokémon. Ta én inn for en av dine, eller la dem ligge. Ingen kamp her, og ingen pakke.',
  'New': 'Nye', 'Yours · tap the one that leaves': 'Dine · trykk på den som går ut', 'Take it in': 'Ta den inn', 'Pick one of the three': 'Velg én av de tre', 'Leave them': 'La dem ligge',
  '{s} Sigil at stake': '{s} Sigil står på spill', 'You hold it already': 'Du har det alt', 'Hunter · a stronger team, with an ace': 'Jeger · et sterkere lag, med et ess', 'Face {n}': 'Møt {n}',
  '{s} Sigil': '{s} Sigil', "{n}'s cache": 'Kista til {n}', '{n} is beaten. {a} is cleared.': '{n} er slått. {a} er klart.', 'Yours for the first time.': 'Ditt for første gang.',
  'The numbers in Nightfall': 'Tallene i Nightfall',
  'The number is how many of 100 one-on-one battles against the Nightfall field it wins, measured with real battles.': 'Tallet er hvor mange av 100 dueller én mot én mot feltet i Nightfall den vinner, målt med ekte kamper.',
  'How many of 100 one-on-one battles against the Nightfall field it wins, with its moves, ability and nature. Higher is better. The squares show the same in five steps.': 'Hvor mange av 100 dueller én mot én mot feltet i Nightfall den vinner, med angrepene, evnen og naturen. Høyere er bedre. Rutene viser det samme i fem trinn.',
  'Every Pokémon has a number from 0 to 100: how many of 100 one-on-one battles against the Nightfall field it wins. Higher is better.': 'Hver Pokémon har et tall fra 0 til 100: hvor mange av 100 dueller én mot én mot feltet i Nightfall den vinner. Høyere er bedre.',
  'Nightfall is a run through the night with rented Pokémon. Five quick cards show how it works. Take half a minute: it pays off in your first run.': 'Nightfall er et løp gjennom natta med leie-Pokémon. Fem korte kort viser hvordan det virker. Bruk et halvt minutt: det lønner seg i det første løpet.',
  'This is Nightfall': 'Dette er Nightfall', 'Four acts, from dusk to daybreak, and a Warden at the end of each.': 'Fire akter, fra skumring til daggry, og en vokter i enden av hver.'
});
/* nf14: norsk for Nightfall v2, del 1 (bak nøkkelen nf2). */
Object.assign(LNO, {
  'Break a Fortune Seal': 'Bryt et lykkesegl', 'A lucky run: every ball for the rest of the run holds a better Pokémon.': 'Et heldig løp: hver ball resten av løpet har en bedre Pokémon.',
  'Lucky run: every ball for the rest of the run holds a better Pokémon.': 'Heldig løp: hver ball resten av løpet har en bedre Pokémon.', 'LUCKY RUN': 'HELDIG LØP',
  'The moon is the meter: a new moon when it is empty, one phase for every set of seven without a rare ball, and at full moon your next seven hold one.': 'Månen er måleren: ny måne når den er tom, en fase for hvert sett på sju uten en sjelden ball, og ved fullmåne har de neste sju en.',
  'A Fortune Seal makes a lucky run: break it before a draft, and every ball for the rest of the run holds a better Pokémon. A gold line on the map shows it.': 'Et lykkesegl gir et heldig løp: bryt det før et utkast, så har hver ball resten av løpet en bedre Pokémon. En gull-linje på kartet viser det.',
  'new': 'ny', 'full': 'full',
  'I chase the moon every night. Tonight I caught you.': 'Jeg jager månen hver natt. I natt tok jeg deg.', 'I fly out at dusk and see everything. I saw you coming.': 'Jeg flyr ut i skumringen og ser alt. Jeg så deg komme.',
  'I am the night. You are only passing through.': 'Jeg er natta. Du går bare gjennom.', 'Frost falls from my mane. Feel it settle.': 'Rimet faller fra manen min. Kjenn det legge seg.',
  'I left my grave for this. Make it worth it.': 'Jeg forlot graven min for dette. Gjør det verdt det.', 'I remember every trainer who fell here.': 'Jeg husker hver trener som falt her.',
  'I drive the sun across the sky. Out of my way.': 'Jeg kjører sola over himmelen. Vekk fra veien min.', 'My mane lights the whole sky. Try to look.': 'Manen min lyser opp hele himmelen. Prøv å se.',
  'Night Owl': 'Nattugla', 'Night Patrol': 'Nattpatruljen', 'Night Shift': 'Nattskiftet', 'Shadow Agent': 'Skyggeagenten', 'Moon Watch': 'Månevakta', 'Night Fishing': 'Nattfiske',
  'Moonlit Slope': 'Måneskinnsbakken', 'Moonlight Ball': 'Måneskinnsballet', 'Sleepwalker': 'Søvngjengeren', 'Witching Hour': 'Heksetimen', 'Séance': 'Seansen', 'Dawn Drill': 'Morgentreningen', 'Sunrise': 'Soloppgangen',
  'Morning Run': 'Morgenløpet', 'Morning Tide': 'Morgenfloen', 'Early Shift': 'Tidligskiftet', 'Sunrise Nursery': 'Morgenbarnehagen'   /* nfo3: de nye nattrenerne (bare med NFO) */
});
/* ---------- GYM LEADER (gd1, 15.12): SKJERMENE (dev/steg7/v2/GYM_LEADER.md) ----------
   Kortet på forsiden (gdCard) og i valget av dagens modus (gdModeCard), og gym-skjermen (gdScreen): først typen (merkeskrinet og de 18 typene), så laget
   (boksen filtrert på typen, tellerne for legendarisk og Mega, svakhetene), og under forsøket stigen 1–6 med superutfordreren på 6, neste utfordrer og
   neste premie. Etter kampen: gdResEl (merket, rekka og neste premie) og gdNextTx i oversikten. BT.gdty = typen som velges, BT.gdsel = laget (u-ene). */
Object.defineProperty(MODEIC, 'gym', { get() { return icn('gym'); }, enumerable: true });
const gdBadgeEl = (t, on, s) => `<span class="gdb${on ? ' on' : ''}" style="--c:var(--t${t})${s ? ';--s:' + s : ''}" title="${TYN[t]}">${on ? tyIc(t) : ''}</span>`;
const gdCaseEl = () => { const G = gdSt(); return `<div class="gdcase" role="img" aria-label="${gdBadges()} of 18 badges">${TYN.map((n, t) => gdBadgeEl(t, !!G.b[t])).join('')}</div>`; };
const gdSub = () => { const G = gdSt(), R = G.run; return R ? `${TYN[R.ty]} · ${R.k <= GDN ? `battle ${R.k} of ${GDN}` : `battle ${R.k} · record ${G.best[R.ty] || 0}`}` : `${gdBadges()} of 18 badges · Lv ${GDLV}`; };
function gdCard(shut) {
  const G = gdSt(), R = G.run;
  const body = shut || (gdOpen() ? `<button type="button" class="go gold" data-a="gdenter">${R ? tl('Continue the defense') : tl('Defend your title')}</button>` : `<p class="sm">${tl('Your attempts for today are used. The gym opens again on your next Gym Leader day.')}</p>`);
  return `<div class="card mode" id="mode-gym">${modeHead('gym', gdSub(), `<span class="pill tn au">Coins ×${smFor('gym')}</span>${pipsEl(GDTRY, gdFails())}`)}${gdCaseEl()}${body}</div>`;
}
const gdModeCard = sel => `<button type="button" class="mdc${sel ? ' on' : ''}" data-a="msel" data-k="gym" aria-pressed="${sel}">
  <span class="mdc-top"><span class="ficon">${MODEIC.gym}</span><span class="sp"><b>Gym Leader</b><span class="sm tn">${esc(tl('Your own Pokémon of one type · Lv 50'))} · ${gdBadges()} of 18 badges</span></span>${pipsEl(GDTRY, gdFails())}</span>
  <span class="mdc-f"><span class="pill tn">Coins ×${smFor('gym')}</span><span class="sm">${esc(tl('Five trainers, then a super challenger'))}</span></span></button>`;
/* Stigen i forsøket: 1–6, der 6 er superutfordreren. Etter merket: rekka, og premiene i ringen fram til neste hovedperson. */
function gdLadderEl(R, G) {
  const k = R.k;
  if (k <= GDN) return `<div class="gdlad">${Array.from({ length: GDN }, (_, i) => { const n = i + 1, st = n < k ? 'done' : n === k ? 'now' : ''; return `<span class="gds ${st}${n === GDN ? ' pro' : ''}"><i>${n < k ? icn('check') : n === GDN ? icn('star') : n}</i><small>${n === GDN ? tl('Super challenger') : 'Battle ' + n}</small></span>`; }).join('')}</div>`;
  const nx = Array.from({ length: 6 }, (_, i) => k + i);
  return `<div class="gdstr"><div class="row" style="justify-content:space-between"><b class="gdbig">Battle ${k}</b><span class="pill tn au">${tl('Record')} ${G.best[R.ty] || 0}</span></div>
    <div class="gdring">${nx.map((n, i) => { const q = gdPrize(n); return `<span class="gdp${i ? '' : ' now'}${n % GDN === 0 ? ' pro' : ''}" style="--pc:${q && PACKS[q.pk] ? PACKS[q.pk].c : 'var(--gold)'}"><small>${n}</small><span class="pk-ic" aria-hidden="true"><i></i></span><b>${esc(gdPkTx(q) || 'coins')}</b></span>`; }).join('')}</div></div>`;
}
/* Neste utfordrer: en trener (klassen og hvor mange), eller hovedpersonen som silhuett (hvem det er, vises i introen). */
function gdFoeEl(R) {
  const f = gdFoe(), q = gdPrize(R.k), win = `${nb(gdCoins(R.k, R.k === GDN && !gdSt().b[R.ty]))} coins${q ? ' + ' + gdPrizeTx(q) : ''}`;   /* gd2 */
  if (f.pro) return `<div class="card gdnx pro">${tsprite(GDPRO[f.pi][1], 'gdsil')}<div class="sp"><div class="sm" style="color:var(--gold)">Battle ${R.k} · ${tl('Super challenger')}</div><b>${tl('Someone you know')}</b><div class="sm tn">${f.team.length} Pokémon${typeof gd3 === 'function' && gd3() && !f.team.some(m => m.ms) ? '' : ' · ' + tl('a Mega')} · ${tl('their region\'s starter')}</div><div class="sm gdwin">${tl('Win')}: ${win}</div></div></div>`;
  const t = POOL.trainer[f.ci];
  return `<div class="card gdnx">${tsprite(t[1])}<div class="sp"><div class="sm">Battle ${R.k}${R.k <= GDN ? ' of ' + GDN : ''}</div><b>${esc(t[0])}</b><div class="sm tn">${f.team.length} Pokémon · ${tl('wants your badge')}</div><div class="sm gdwin">${tl('Win')}: ${win}</div></div></div>`;
}
const gdTeamEl = l => `<div class="gdteam">${l.map(m => `<span>${spr(m.id, { sh: m.sh, s: '44px' })}</span>`).join('')}</div>`;
function gdScreen() {
  const G = gdSt(), R = G.run;
  tPre({ gd: 1 });   /* vs1: arenafila til Gym-hallene hentes nå (ptx3: tapet sier det ikke to ganger, se gdNextTx) */
  if (!gd2()) { closeOv(); return render(); }
  const top = `<div class="row" style="justify-content:space-between"><button type="button" class="btn sm2" data-a="home">${R ? 'Later' : 'Not now'}</button>${pipsEl(GDTRY, gdFails())}</div>`;
  if (R) {
    ov(`${top}<div><div class="evr-k" style="color:var(--t${R.ty})">${TYN[R.ty]} Gym</div><h1 class="big" style="margin-top:6px">${R.k <= GDN ? tl('Defend your title') : tl('Keep defending')}</h1>
      <p class="sm" style="margin-top:6px">${R.k < GDN ? tl('Trainers come for your badge. Win all six and it is yours.') : R.k === GDN ? (typeof gd3 === 'function' && gd3() && !gdFoe().team.some(m => m.ms) ? tl('The last one is a super challenger: a hero from the games, with their region\'s starter.') : tl('The last one is a super challenger: a hero from the games, with their region\'s starter and a Mega.')) : tl('Every battle is harder, and every win pays more. A loss ends the defense, and you keep everything you won.')}</p></div>
      ${gdLadderEl(R, G)}${gdFoeEl(R)}<div><div class="lab">${tl('Your team')} · Lv ${GDLV}</div>${gdTeamEl(R.team)}</div>
      ${betfRow('gd')}<div class="acts"><button type="button" class="btn gold" data-a="gdgo">${tl('Open the doors')}</button></div>`, 'tint gdov', `var(--t${R.ty})`);
    return;
  }
  if (!gdOpen()) { closeOv(); return render(); }
  const T = BT.gdty;
  if (T == null) {
    const cnt = TYN.map((_, t) => new Set(S.mons.filter(m => gdOfTy(m, t)).map(m => m.id)).size);
    ov(`${top}<div><div class="evr-k" style="color:var(--gold)">${tl('Tonight you are the Gym Leader')}</div><h1 class="big" style="margin-top:6px">${tl('Choose your type')}</h1>
      <p class="sm" style="margin-top:6px">${tl('Trainers come for your badge: five of them, and then a super challenger. Win all six and the badge is yours.')}</p></div>
      ${gdCaseEl()}<div class="gdtys">${TYN.map((n, t) => `<button type="button" class="gdt${G.b[t] ? ' has' : ''}" data-a="gdty" data-k="${t}" style="--c:var(--t${t})"${cnt[t] < 3 ? ' disabled' : ''}>${tyIc(t)}<b>${n}</b><small>${cnt[t] < 3 ? tl('fewer than 3') : G.best[t] ? tl('record') + ' ' + G.best[t] : cnt[t] + ' ' + tl('kinds')}</small></button>`).join('')}</div>`, 'tint gdov', 'var(--gold)');
    return;
  }
  const sel = BT.gdsel || (BT.gdsel = []), why = gdWhy(T, sel), bt = gdBeats(T);
  const list = S.mons.filter(m => gdOfTy(m, T)).sort((a, b) => (gdPw(b.id) - gdPw(a.id)) || (b.lv - a.lv));
  const nl = sel.map(monBy).filter(m => m && isLeg(m.id)).length, nm = sel.map(monBy).filter(m => m && m.ms).length;
  ov(`${top}<div><button type="button" class="btn sm2 nf" data-a="gdtyb">${icn('back')}${tl('Types')}</button><h1 class="big" style="margin-top:8px">${TYN[T]} Gym</h1>
      <p class="sm" style="margin-top:6px">${tl('Weak to')} ${bt.map(t => `<span class="ty" style="background:var(--t${t})">${TYN[t]}</span>`).join(' ')}</p></div>
    <div class="gdslots">${Array.from({ length: 6 }, (_, i) => { const m = monBy(sel[i]); return m ? `<button type="button" class="gdslot on" data-a="gdm" data-u="${m.u}" aria-label="Take out ${esc(mName(m))}">${spr(m.id, { sh: m.sh, s: '46px' })}</button>` : `<span class="gdslot"></span>`; }).join('')}</div>
    ${sel.length ? `<div class="gdtr"><p class="sm">${tl('Train them before the doors open: Rare Candy, training, moves and items. The team locks at the first battle, until the defense is over.')}</p><div class="gdtrr">${sel.map(monBy).filter(Boolean).map(m => `<button type="button" class="gdtb" data-a="gdtrain" data-u="${m.u}">${spr(m.id, { sh: m.sh, s: '30px' })}<span>${tl('Train')}</span></button>`).join('')}</div></div>` : ''}
    <div class="row gdcnt"><span class="pill tn${nl > 1 ? ' bad' : ''}">${tl('Legendary')} ${nl}/1</span><span class="pill tn${nm > 1 ? ' bad' : ''}">Mega ${nm}/1</span><span class="sp"></span><button type="button" class="btn sm2" data-a="gdsug">${tl('Suggest')}</button></div>
    <div class="gdlist">${list.map(m => { const on = sel.includes(m.u); return `<button type="button" class="gdrow${on ? ' on' : ''}" data-a="gdm" data-u="${m.u}" aria-pressed="${on}">${spr(m.id, { sh: m.sh, s: '40px' })}<span class="sp"><b>${esc(mName(m))}</b><span class="sm tn">Lv ${m.lv}${m.lv !== GDLV ? ' → ' + GDLV : ''}${isLeg(m.id) ? ' · ' + tl('Legendary') : ''}${m.ms ? ' · Mega' : ''}</span></span>${tyEl(m)}</button>`; }).join('')}</div>
    <div class="acts"><button type="button" class="btn gold" data-a="gdgo"${why ? ' disabled' : ''}>${why ? esc(tl(why)) : tl('Lock the team · open the doors')}</button></div>`, 'tint gdov', `var(--t${T})`);
}
/* Kortet i oversikten etter kampen. */
function gdResEl(res) {
  const G = gdSt(), T = res.ty, R = G.run;
  /* gd2: pakkene og myntene for et nytt merke, med ikonene */
  const pk = (res.pkw || []).filter(x => PACKS[x[0]]).map(x => `<span class="gdpk" style="--pc:${PACKS[x[0]].c}"><span class="pk-ic" aria-hidden="true"><i></i></span><b>${x[1] > 1 ? x[1] + ' × ' : ''}${esc(PACKS[x[0]].n)}</b></span>`).join('')
    + (res.nbc ? `<span class="gdpk"><span class="coin"><i></i></span><b>+${nb(res.nbc)} ${tl('for a new badge')}</b></span>` : ''), pkc = pk ? `<div class="card gdpks"><div class="sm">${tl('Your prize')}</div><div class="gdpkr">${pk}</div></div>` : '';
  if (res.badge) return pkc + `<div class="card gdbadge" style="--c:var(--t${T})"><div class="gdbb">${gdBadgeEl(T, 1, '84px')}</div><div class="sp"><div class="sm">${tl('Gym badge')}</div><b class="spw-h">The ${TYN[T]} Badge</b>
    <div class="sm tn">${tl('Shiny odds ×2 for {t} while you hold it', { t: TYN[T] })} · ${tl('a {t} Egg', { t: TYN[T] })}</div></div></div>${gdCaseEl()}`;
  if (!res.win) return `<div class="card gdres"><div class="row" style="justify-content:space-between"><b>${TYN[T]} Gym</b><span class="pill tn au">${tl('Record')} ${res.best || 0}</span></div><p class="sm">${tl('The defense ended at battle {k}.', { k: res.k })}</p></div>`;
  return pkc + (R ? gdLadderEl(R, G) : '');
}
function gdNextTx(res) {
  const T = res.ty, nx = res.next;
  if (!res.win) return `${res.left ? tl('You have one more attempt today.') : tl('No attempts left today.')}${res.cp && res.left ? ' ' + tl('Your next try today starts at the super challenger.') : ''}`;   /* gd3: sjekkpunktet */
  if (res.badge) return `${tl('The {t} Badge is yours.', { t: TYN[T] })} ${tl('Keep defending: every win pays more.')}`;
  if (!nx) return '';
  return `${tl('Next')}: ${nx.k <= GDN ? `battle ${nx.k} of ${GDN}` : `battle ${nx.k}`}${nx.pro ? ' · ' + tl('a super challenger') : ''}${nx.prize ? ' · ' + gdPrizeTx(nx.prize) : ''}`;
}
actReg({
  gymgo: el => actFind('gdenter')(el),   /* gdwk: «Go» på Gym-dagen i uka (twfix: gdenter står i denne tabellen, ikke i BA) */
  gdenter: () => { if (!gd2()) { closeOv(); return render(); } BT.B = null; BT.busy = false; BT.res = null; if (!gdSt().run) { BT.gdty = null; BT.gdsel = []; } sfx.open(); gdScreen(); },
  gdty: el => { const t = +el.dataset.k, G = gdSt(); BT.gdty = t; BT.gdsel = ((G.teams || {})[t] || []).filter(u => gdOfTy(monBy(u), t)); if (!BT.gdsel.length) BT.gdsel = gdBest(t, 6); sfx.tap(); gdScreen(); const o = $('#ov'); if (o) o.scrollTop = 0; },
  gdtyb: () => { BT.gdty = null; sfx.tap(); gdScreen(); },
  gdm: el => { const u = +el.dataset.u, s = BT.gdsel || (BT.gdsel = []), i = s.indexOf(u), o = $('#ov'), st = o ? o.scrollTop : 0;
    if (i >= 0) s.splice(i, 1); else if (s.length < 6) s.push(u); else { sfx.warn(); return toast(tl('Six are picked. Take one out first.')); }
    sfx.tap(); gdScreen(); if (o) o.scrollTop = st; },
  gdsug: () => { if (BT.gdty == null) return; BT.gdsel = gdBest(BT.gdty, 6); sfx.ok(); gdScreen(); },
  gdgo: () => {
    const G = gdSt(); if (!gdOpen()) { closeOv(); return render(); }
    if (!G.run) { const why = gdWhy(BT.gdty, BT.gdsel || []); if (why) { sfx.warn(); return toast(tl(why)); } if (!gdStart(BT.gdty, BT.gdsel)) return; if (G.run && G.run.k === GDN && betfRow('gd')) { sfx.open(); return gdScreen(); } }   /* bet2: et forsøk som starter ved superutfordreren stopper ved veddemålet */
    PACK.unlock(); sfx.start(); BT.busy = false; startBattle(gdBattle());
  }
});
/* gd1: norsk for tekstene i Gym Leader (tl). */
Object.assign(LNO, {
  'Continue the defense': 'Fortsett forsvaret', 'Defend your title': 'Forsvar tittelen', 'Keep defending': 'Forsvar videre', 'Open the doors': 'Åpne dørene',
  'Your attempts for today are used. The gym opens again on your next Gym Leader day.': 'Forsøkene for i dag er brukt. Gymmet åpner igjen neste gang du er Gym Leader.',
  'Your own Pokémon of one type · Lv 50': 'Dine egne Pokémon av én type · Lv 50', 'Five trainers, then a super challenger': 'Fem trenere, så en superutfordrer',
  'After a whole night: a new legendary, or a rematch to hunt a shiny. Not both.': 'Etter en hel natt: en ny legendarisk, eller en rematch for å jakte shiny. Ikke begge.', 'Rematch (shiny hunt)': 'Rematch (shiny-jakt)',
  'Super challenger': 'Superutfordrer', 'Record': 'Rekord', 'record': 'rekord', 'Win': 'Seier', 'Someone you know': 'En du kjenner', 'a Mega': 'en Mega',
  "their region's starter": 'starteren fra regionen', 'wants your badge': 'vil ha merket ditt', 'Your team': 'Laget ditt',
  'Trainers come for your badge. Win all six and it is yours.': 'Trenere kommer for å ta merket ditt. Vinn alle seks, så er det ditt.',
  "The last one is a super challenger: a hero from the games, with their region's starter and a Mega.": 'Den siste er en superutfordrer: en hovedperson fra spillene, med starteren fra regionen og en Mega.',
  "The last one is a super challenger: a hero from the games, with their region's starter.": 'Den siste er en superutfordrer: en hovedperson fra spillene, med starteren fra regionen.',
  'Every battle is harder, and every win pays more. A loss ends the defense, and you keep everything you won.': 'Hver kamp er tøffere, og hver seier betaler mer. Et tap avslutter forsvaret, og du beholder alt du har vunnet.',
  'Tonight you are the Gym Leader': 'I kveld er du Gym Leader', 'Choose your type': 'Velg typen din',
  'Trainers come for your badge: five of them, and then a super challenger. Win all six and the badge is yours.': 'Trenere kommer for å ta merket ditt: fem av dem, og så en superutfordrer. Vinn alle seks, så er merket ditt.',
  'fewer than 3': 'færre enn 3', 'kinds': 'arter', 'Types': 'Typene', 'Weak to': 'Svak mot', 'Legendary': 'Legendarisk', 'Suggest': 'Foreslå', 'Gym badge': 'Gym-merke',
  'Shiny odds ×2 for {t} while you hold it': 'Shiny ×2 for {t} så lenge du har det', 'a {t} Egg': 'et {t}-egg',
  'The defense ended at battle {k}.': 'Forsvaret endte i kamp {k}.', 'Your next try today starts at the super challenger.': 'Neste forsøk i dag starter ved superutfordreren.', 'The defense ends here, at battle {k}.': 'Forsvaret ender her, i kamp {k}.',
  'You have one more attempt today.': 'Du har ett forsøk til i dag.', 'No attempts left today.': 'Ingen forsøk igjen i dag.',
  'The {t} Badge is yours.': '{t}-merket er ditt.', 'Keep defending: every win pays more.': 'Forsvar videre: hver seier betaler mer.', 'Next': 'Neste', 'a super challenger': 'en superutfordrer',
  'Six are picked. Take one out first.': 'Seks er valgt. Ta en ut først.', 'Be the Gym Leader today': 'Vær Gym Leader i dag', 'Next challenger': 'Neste utfordrer', 'A new defense': 'Et nytt forsvar',
  'Pick at least 3.': 'Velg minst 3.', 'Six at most.': 'Høyst seks.', 'Each one only once.': 'Hver bare én gang.', 'One legendary at most.': 'Høyst én legendarisk.', 'One Mega at most.': 'Høyst én Mega.',
  'One of them is not in your box any more.': 'En av dem er ikke i boksen lenger.'
});
/* ---------- gd2 (15.12): TRENINGEN FØR KAMP 1, OG PAKKENE (Jazz: «mulighet til å trene opp laget sitt og justere før man entrer kampmodus og laget låses») ----------
   «Train» åpner Pokémon-kortet (monSheet) for en av de seks: Rare Candy, trening, angrep og gjenstander, som ellers i appen. Når kortet lukkes, tegnes gym-skjermen
   på nytt med det nye. Laget låses ved første kamp (runLock gir 'gym' på kampdagen til forsøket er over), og kampene bruker kopiene fra da (gdStart). */
actReg({
  gdtrain: el => { const m = monBy(+el.dataset.u); if (!m || gdSt().run) return; BT.gdtr = 1; sfx.open(); monSheet(m); }
});
/* closeSheet står i ui.js, som lastes etter bui.js: innpakningen legges på når alt er lastet. */
document.addEventListener('DOMContentLoaded', () => { if (typeof closeSheet !== 'function') return; const c0 = closeSheet; closeSheet = function () { const r = c0.apply(this, arguments); if (BT.gdtr) { BT.gdtr = 0; const o = $('#ov'); if (o && o.classList.contains('gdov') && !gdSt().run && BT.gdty != null) { const st = o.scrollTop; gdScreen(); o.scrollTop = st; } } return r; }; });
Object.assign(LNO, {
  'Train': 'Tren', 'Train them before the doors open: Rare Candy, training, moves and items. The team locks at the first battle, until the defense is over.': 'Tren dem før dørene åpnes: Rare Candy, trening, angrep og gjenstander. Laget låses ved første kamp, til forsvaret er over.',
  'Lock the team · open the doors': 'Lås laget · åpne dørene', 'for a new badge': 'for et nytt merke', 'Your prize': 'Premien din',
  'Locked during your Gym defense.': 'Låst under gymforsvaret.', 'It opens when the defense is over.': 'Det åpnes når forsvaret er over.'
});
