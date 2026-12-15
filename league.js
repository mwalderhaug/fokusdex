'use strict';
/* Fokusdex – trenere, ligaen, Battle Frontier, demoen og belønninger. Reglene for selve kampen ligger i battle.js, skjermene i bui.js.

   To moduser, begge åpnes med «Done for today» og står åpne til neste økt starter:
   - Ligaen: ditt eget lag mot trenere på ditt nivå, uten ende. To trenere og så en boss, gjennom de ni klassene. Gir XP, Rare Candy og
     en egen belønning per klasse. Et tap stenger ligaen for dagen, og du beholder plassen.
   - Battle Frontier: du leier 4 av 7 tilfeldige Pokémon, alt er på nivå 50, og du kan bytte til deg én fra hver trener du slår.
     Seks trenere og så en boss. Gir gjenstander og møter.
   Hver dag har én av modusene en bonus, så det lønner seg å veksle. */

/* De ni klassene, i stigende vanskelighetsgrad (nøklene er de samme som musikkmappene i ressurspakken):
   1 Trainer · 2 Gym Leader · 3 Evil Team · 4 Evil Admin · 5 Elite Four · 6 Rival · 7 Evil Leader · 8 Champion · 9 Supreme Boss.
   Klasse 7–9 er de sjeldne toppbossene: de får gullramme, egen intro og mest effekter.
   mons = antall Pokémon, rel = nivå i forhold til de tre sterkeste på laget ditt, sk = hvor godt de spiller, iv/ev = hvor godt oppdrettet laget er,
   q = hvor gjennomtenkte angrepene er, coin = mynter (× studiebonus), xp = XP-faktor, slack = hvor tidlig de får utvikle.
   Nivået stiger bare litt fra klasse til klasse. Det som gjør de høye klassene vanskelige, er fulle lag, bedre oppdrett, bedre angrep og smartere spill.
   De sjeldneste får også utvikle laget tidligst (slack), så de er farlige selv på lave nivåer: klasse 9 stiller nesten alltid med ferdig utviklede Pokémon.
   Tallene er stilt inn med simulerte kamper (et jevnt lag på samme nivå, uten EV og uten veske). */
const TCL = {
  trainer: { i: 1, n: 'Trainer', mons: 3, rel: 0.93, sk: 0.5, iv: 6, ev: 0, q: 0, coin: 60, xp: 1 },
  gym: { i: 2, n: 'Gym Leader', mons: 4, rel: 0.97, sk: 0.84, iv: 18, ev: 24, q: 2, coin: 250, xp: 1.3, slack: 5 },
  evilteam: { i: 3, n: 'Evil Team', mons: 5, rel: 0.97, sk: 0.85, iv: 18, ev: 24, q: 2, coin: 220, xp: 1.35 },
  eviladmin: { i: 4, n: 'Evil Admin', mons: 5, rel: 0.975, sk: 0.87, iv: 17, ev: 20, q: 2, coin: 330, xp: 1.4, slack: 6 },
  e4: { i: 5, n: 'Elite Four', mons: 5, rel: 0.98, sk: 0.9, iv: 21, ev: 28, q: 2, tut: 1, coin: 420, xp: 1.5, slack: 8 },
  rival: { i: 6, n: 'Rival', mons: 6, rel: 0.985, sk: 0.93, iv: 19, ev: 22, q: 2, tut: 1, coin: 500, xp: 1.6, slack: 8 },
  evilboss: { i: 7, n: 'Evil Leader', mons: 6, rel: 0.99, sk: 0.96, iv: 20, ev: 28, q: 2, tut: 1, coin: 750, xp: 1.75, slack: 12 },
  champ: { i: 8, n: 'Champion', mons: 6, rel: 1, sk: 1, iv: 28, ev: 56, q: 2, tut: 2, coin: 1100, xp: 1.9, slack: 16 },
  supreme: { i: 9, n: 'Supreme Boss', mons: 6, rel: 1.01, sk: 1, iv: 31, ev: 60, q: 2, tut: 4, coin: 2000, xp: 2.2, slack: 30 }
};
/* Vanskelighetsgrad (S.diff): 0 Easy, 1 Normal, 2 Hard. Tallene i klassetabellen over er Hard, slik spillet var før valget kom.
   lives = forsøk i ligaen per dag (Easy tåler ett tap, slik Battle Frontier alltid har gjort). coin/xp/candy = belønningen: mynter, XP og sjansen
   for Rare Candy følger graden, så Hard lønner seg for et lag som tåler det, og Easy koster noe.
   På lavere grad stiller motstanderne svakere: lavere nivå (rel), dummere spill (sk), dårligere oppdrett (iv, ev), enklere angrep (q), færre Pokémon (mons)
   og senere utvikling (slack) – og du får flere gjenstander i veska (bag). Belønningen følger graden (coin, xp), så det lønner seg å gå opp når laget tåler det.
   rlv/rhp = nivå og HP for de legendariske i raid (Normal rhp 0,9 → 1 fra 1.12, Jazz: «Normal må også bli litt vanskeligere»: før hadde Normal samme HP
   som Easy, nå ligger den mellom Easy og Hard). rdk = HP-en til Shadow Mewtwo i raid, det rhp var før 1.12 (norm2): Normal-HP-en kom samtidig med
   DKLV 5 i v108, og sammen ble det mye mer enn «litt». rf = hvor ofte en legendarisk viser seg (ganges med sjansen i raidRoll), rc = dager lagt til eller
   trukket fra pausen etter et raid (RAIDCOOL), lg = sjansen for det legendariske møtet fra de aller største (rareLoot). Målt over 28 dager med tre timer
   om dagen gir Hard rundt 30 % flere mynter og seks nivåer mer enn Normal, og nesten dobbelt så mange raid. */
const DIFF = [
  { n: 'Easy', rel: -0.1, sk: 0.6, iv: 0.4, ev: 0, q: 1, tut: -9, mons: -1, slack: 0.5, coin: 0.75, xp: 0.9, candy: 0.87, lives: 2, bag: 5, rlv: 0.96, rhp: 0.9, rdk: 0.9, rf: 0.87, rc: 0, lg: 0.87 },   /* easy1/easy1b (v135): nær Normal (før 0,5–0,75); myntene 0,75, så totalen er litt under Normal */
  { n: 'Normal', rel: -0.05, sk: 0.85, iv: 0.75, ev: 0.5, q: 2, tut: -1, mons: 0, slack: 0.8, coin: 1, xp: 1, candy: 1, lives: 1, bag: 4, rlv: 1, rhp: 1, rdk: 0.9, rf: 1, rc: 0, lg: 1 },
  { n: 'Hard', rel: 0, sk: 1, iv: 1, ev: 1, q: 2, tut: 0, mons: 0, slack: 1, coin: 2.3, xp: 1.5, candy: 1.7, lives: 1, bag: 3, rlv: 1.02, rhp: 1.05, rdk: 1.05, rf: 1.8, rc: -1, lg: 1 }
];
const diff = () => DIFF[S.diff == null ? 2 : S.diff] || DIFF[2];
/* easy1 (v135; Jazz 9.12): graden kan senkes bare én gang (S.diffDn), men heves så ofte du vil. Reisen (begin) teller ikke.
   diffCan(k): 'same', 'up', 'down' (lov, men spør først) eller 'no' (brukt). diffSet(k, sure): setter graden og gir 'ok', ellers svaret fra diffCan. */
const diffCan = k => { const d = S.diff == null ? 2 : S.diff; return !DIFF[k] || k === d ? 'same' : k > d ? 'up' : S.diffDn ? 'no' : 'down'; };
function diffSet(k, sure) { const c = diffCan(k); if (c === 'same' || c === 'no' || (c === 'down' && !sure)) return c; if (c === 'down') S.diffDn = 1; S.diff = k; return 'ok'; }
carryReg(p => { if (p && p.diffDn) S.diffDn = 1; });   /* synken: en lagring uten feltet tar ikke bort at det er brukt */
const diffSt = st => { const d = diff(); return d.rel === 0 ? st : Object.assign({}, st, { mons: Math.max(st.i >= 2 ? 3 : 2, st.mons + d.mons), rel: st.rel + d.rel, sk: st.sk * d.sk, iv: Math.round(st.iv * d.iv), ev: Math.round(st.ev * d.ev), q: Math.min(st.q, d.q), tut: Math.max(0, (st.tut || 0) + (d.tut || 0)), slack: Math.round((st.slack || 0) * d.slack) }); };
const ORDER = ['trainer', 'gym', 'evilteam', 'eviladmin', 'e4', 'rival', 'evilboss', 'champ', 'supreme'];
const ULTRA = new Set(['evilboss', 'champ', 'supreme']);
const clsI = k => (TCL[k] || TCL.trainer).i;
/* ---------- Ligaen i divisjoner (steg 7, område 2; dev/steg7/oppdrag/omr2_liga.md) ----------
   Jazz 8.12: «Liga var snakk om å rykke opp og ned, og motstandere får bedre og bedre pokemons desto høyere opp man er, og man får også følgende bedre
   belønninger.» Om taket: «tak på, men det skal være høyt og det skal virkelig være verdt det å komme høyere liganivå og vinne noen få kamper enn å vinne
   mange kamper i ligaen under.»
   NI DIVISJONER (DIVS[1] til DIVS[9]). Divisjonen setter motstanderne, ikke laget ditt: nivået (lo til hi, stiger gjennom runden), oppdrettet (iv, ev;
   evf = full trening i de to viktigste verdiene), og øverst en natur som passer (nat), gjenstander (held = så mange på laget som holder noe, berry = et bær
   på esset), Mega (mega) og legendariske (leg). Legend står over nivå 100 med ekte styrke (xl = [fra, til] nivåer over). Rookie følger laget ditt, høyst hi.
   cap = nivåtaket: toppen av divisjonen + 15, og det følger den høyeste divisjonen du har nådd (S.lad.dvb), så et nedrykk tar ikke nivåer fra noen.
   fl = gulv: har du nådd divisjonen, rykker du aldri ned under den. raid = raidklassen som åpnes fra denne divisjonen (1 vanlige, 3 mytiske, 2 de største,
   4 Mewtwo og Arceus, 5 Shadow Mewtwo). pack = pakken i butikken åpnes. c = fargen på merket. i = nummeret (settes under).
   STJERNENE (S.lad): dv = divisjonen, ds = stjerner (0–2), dsh = skjold, dvb = den høyeste du har nådd, dw = forrige runde vunnet, td = titler forsvart i
   Legend, dr = antall rundeutfall (to enheter: stjernene følger lagringen med flest), dwk = uka (mandagskista). */
const DIVS = [null,
  { n: 'Rookie', lo: 10, hi: 20, iv: 10, ev: 0, cap: 40, c: '#a6c59c', raid: 1 },
  { n: 'Bronze', lo: 30, hi: 35, iv: 15, ev: 24, cap: 55, c: '#c98f5a' },
  { n: 'Silver', lo: 45, hi: 50, iv: 18, ev: 40, cap: 70, c: '#c4ccd6', raid: 3 },
  { n: 'Gold', lo: 60, hi: 65, iv: 21, ev: 60, cap: 85, c: '#e3c577', fl: 1, berry: 1 },
  { n: 'Platinum', lo: 75, hi: 80, iv: 24, ev: 85, cap: 100, c: '#a9dcd6', berry: 1, raid: 2 },
  { n: 'Diamond', lo: 90, hi: 95, iv: 28, ev: 85, cap: 100, c: '#7fd4f5', nat: 1, held: 2 },
  { n: 'Master', lo: 100, hi: 100, iv: 28, ev: 85, cap: 100, c: '#b295e6', fl: 1, nat: 1, held: 2, raid: 4, pack: 1 },
  { n: 'Ultra', lo: 100, hi: 100, iv: 31, evf: 1, cap: 100, c: '#f2a65a', nat: 1, held: 2, bst: 500, sh: 0.2 },
  { n: 'Elite', lo: 100, hi: 100, iv: 31, evf: 1, cap: 100, c: '#e38fb4', nat: 1, held: 4, bst: 500, q3: 1, sk: 1, sh: 0.35 },
  { n: 'Champion', lo: 100, hi: 100, iv: 31, evf: 1, cap: 100, c: '#f5d76e', fl: 1, nat: 1, held: 4, bst: 520, q3: 1, sk: 1, mega: 1, sh: 0.5 },
  { n: 'Titan', lo: 100, hi: 100, iv: 31, evf: 1, cap: 100, c: '#9fb4d8', nat: 1, held: 4, bst: 520, q3: 1, sk: 1, mega: 2, sh: 0.65 },
  { n: 'Mythic', lo: 100, hi: 100, iv: 31, evf: 1, cap: 100, c: '#c79bff', nat: 1, held: 6, bst: 540, q3: 1, sk: 1, mega: 2, shm: 1, leg: 1, arc: 1, sh: 0.8 },
  { n: 'Apex', lo: 100, hi: 100, xl: [3, 6], iv: 31, evf: 1, cap: 100, c: '#ff7a5a', nat: 1, held: 6, bst: 540, q3: 1, sk: 1, mega: 2, shm: 1, leg: 2, rxl: 3, sh: 1 },
  { n: 'Legend', lo: 100, hi: 100, xl: [8, 13], iv: 31, evf: 1, cap: 100, c: '#ff9a4a', nat: 1, held: 6, bst: 540, q3: 1, sk: 1, mega: 2, shm: 1, leg: 2, rxl: 6, sh: 1 },
  { n: 'Zenith', lo: 100, hi: 100, xl: [12, 16], iv: 31, evf: 1, cap: 100, c: '#ffe9a8', nat: 1, held: 6, bst: 560, q3: 1, sk: 1, mega: 2, shm: 1, leg: 3, rxl: 8, sh: 1 }];
DIVS.forEach((d, i) => { if (d) d.i = i; });
const DIVN = DIVS.length - 1;
/* Divisjonen du står i (1–9), divisjonen d (eller din), den høyeste du har nådd, nivåtaket og gulvet. */
const divN = () => Math.max(1, Math.min(DIVN, (S.lad && S.lad.dv) | 0 || 1));
const divOf = d => DIVS[d == null ? divN() : Math.max(1, Math.min(DIVN, d | 0 || 1))];
const divBest = () => Math.max(divN(), Math.min(DIVN, (S.lad && S.lad.dvb) | 0));
const lvCap = () => divOf(divBest()).cap;
const divFloor = () => { let f = 1; for (let i = 1; i <= divBest(); i++) if (DIVS[i].fl) f = i; return f; };
/* Runden som kan gi den tredje stjernen: vinnes den, rykker du opp (i Legend: tittelen er forsvart). Finalen er da divisjonens mester. */
/* RASKERE OPPRYKK NEDERST (div10a): i Rookie til Platinum (DVUPD) er hver finale mesteren, og en vunnet runde er et opprykk; fra Diamond tre stjerner. */
const DVUPD = 5, dvUpN = d => (d || divN()) <= DVUPD ? 1 : 3;
const divPromo = () => { const L = S.lad; return ((L.ds | 0) + (L.dw ? 2 : 1)) >= dvUpN(divN()); };
/* Nivået på motstanderne i kamp n (0-basert) i divisjon d: fra lo i første kamp til hi i finalen. Rookie følger laget (som før), høyst hi. */
/* To enheter (kontroll.md «På tvers»): stjernene, skjoldet, divisjonene og titlene følger lagringen med flest rundeutfall (dr), uansett hvem som vinner synken
   (mergeReg, k0). Ellers kunne en runde tapt på telefonen bli visket ut av en lagring med høyere rev fra et nettbrett. */
const DIVK = ['dv', 'ds', 'dsh', 'dvb', 'dw', 'td', 'dr', 'dwk', 'chest', 'chw', 'g4', 'g4w', 'ace', 'acs', 'fin'];
/* De fire (div9c): kampene på rad etter Zenith, i denne rekkefølgen. */
const DVG4 = ['Red', 'Cynthia', 'Ghetsis', 'Blue'];
mergeReg(o => { const a = o && o.lad; if (!a || !((a.dr | 0) > (S.lad.dr | 0))) return false; for (const k of DIVK) if (a[k] !== undefined) S.lad[k] = a[k] && typeof a[k] === 'object' ? JSON.parse(JSON.stringify(a[k])) : a[k]; return true; });
/* Vanskelighetsgraden i divisjonene (fra Bronze): bare taktikken (sk) og angrepene (q, lærerne), og veska (bagN). Nivået, laget og treningen er like. */
const divSt = st => { const d = diff(); return d.rel === 0 ? st : Object.assign({}, st, { sk: st.sk * d.sk, q: Math.min(st.q, d.q), tut: Math.max(0, (st.tut || 0) + (d.tut || 0)) }); };
/* Divisjonens trening på motstanderne (st videre til foeMon og bossTeam): IV, EV (jevnt, eller full i de to viktigste: evf), natur (nat), gjenstander
   (held, berry), Mega for bossene (mg), ferdig utviklede lag (f2, F2) og ekte styrke i Legend (xl: fra DIVS.xl[0] i første kamp til xl[1] i finalen). */
function divTrain(st, D0, n) {
  const f = Math.max(0, Math.min(1, n / (LAPN - 1))), xl = D0.xl ? Math.round(D0.xl[0] + (D0.xl[1] - D0.xl[0]) * f) : 0;
  return Object.assign({}, st, { iv: D0.iv, ev: D0.ev || 0, evf: D0.evf || 0, nat: D0.nat || 0, held: D0.held || 0, berry: D0.berry || 0, mg: D0.mega || st.mg || 0, shm: D0.shm || 0, bst: D0.bst || 0, tut: D0.q3 ? 6 : st.tut, sk: D0.sk ? Math.max(st.sk, D0.sk * (diff().sk || 1)) : st.sk, f2: 1, slack: 99, xl, dv: D0.i });
}
/* Full trening slik en spiller gjør det: 252 i den sterkeste angrepsverdien og i Speed (eller HP for de trege), og resten i HP. Naturen løfter det samme. */
const divPhys = id => { const b = BST[id - 1]; return b[1] >= b[3]; }, divFast = id => BST[id - 1][5] >= 85;
function divEv(id) { const e = [6, 0, 0, 0, 0, 0]; e[divPhys(id) ? 1 : 3] = 252; if (divFast(id)) e[5] = 252; else e[0] += 252; return e; }
const divNat = id => divPhys(id) ? (divFast(id) ? 13 : 3) : (divFast(id) ? 10 : 15);   /* Jolly, Adamant, Timid, Modest */
/* Gjenstandene (fra Platinum): et bær på esset, og fra Diamond held stykker på laget, esset først (Life Orb for den som slår hardt, ellers Leftovers). */
function divHeld(team, st) {
  if (!team.length || (!st.held && !st.berry)) return team;
  const ace = team[team.length - 1], hard = id => Math.max(BST[id - 1][1], BST[id - 1][3]) >= 110;
  if (!st.held) { ace.item = 'sitrus'; return team; }
  ace.item = hard(ace.id) ? 'lifeorb' : 'leftovers';
  const rest = ['sitrus', 'sash', 'expertbelt', 'leftovers', 'lum'];
  for (let k = 1, j = team.length - 2; k < st.held && j >= 0; k++, j--) team[j].item = rest[rnd(rest.length)];
  return team;
}
/* Divisjonens mester (steg 7): finalen i runden som kan gi den tredje stjernen. [klasse, navn]; i Legend forsvarer du tittelen mot Red. */
const DVCH = [null, ['champ', 'Blue'], ['champ', 'Wallace'], ['champ', 'Alder'], ['champ', 'Steven'], ['champ', 'Lance'], ['champ', 'Zinnia'], ['supreme', 'Iris'], ['supreme', 'Colress'], ['champ', 'Steven', 'supreme'], ['champ', 'Blue', 'supreme'], ['supreme', 'Cynthia'], ['supreme', 'Ghetsis'], ['supreme', 'Red'], ['supreme', 'Red'], ['supreme', 'Red']];
/* ur1: et tredje ledd i DVCH = klassen kampen betaler som (lk): Steven og Blue er vanlige mestere, men kampene betaler som før. */
const divChamp = d => { const c = DVCH[d || divN()], i = c ? POOL[c[0]].findIndex(x => x[0] === c[1] && !(x[6] || {}).off) : -1; return i >= 0 ? { k: c[0], i, lk: c[2] } : null; };
/* MYNTENE I LIGAEN (steg 7): per seier klassens sats × dvCoin (DVCR per trinn) × lgDc (LGDC: Easy, Normal, Hard) × studiebonusen. KVELDSPREMIEN: DVPURSE
   vunne runder i divisjonen (divRef = en typisk runde, DVREF i klassens satser), betalt med rundeutfallet når det var en seier samme ligadag (L.fw), én gang
   per ligadag (L.pd). Simuleringen gir SIMPAY av den som av resten. */
/* ANKERET (Jazz 8.12: «enig i nummer 1»): Rookie som nye spillere i dag, Legend rundt fire ganger laget til Jazz per ligakveld før divisjonene. K2 ≥ 1,2 i hvert
   trinn (kontroll.md) krever at kvelden betales mest av premien: DVPURSE vunne runder (divRef), og myntene per seier er DVW av klassens sats (div6e: K2 1,20–1,31). */
const DVCR = 1.4, LGDC = [0.75, 1, 1.3], DVREF = 3600, DVW = 0.045, DVPURSE = 19;   /* easy1/easy1b: Easy 0,75 */
/* ×1,4 per trinn til Master (7) og ×1,32 videre (K2 ≥ 1,2 krever rundt 1,3 når kveldspremien bærer kvelden; bygg15.md). */
const DVCR2 = 1.32, dvCoin = d => { const i = divOf(d).i; return Math.pow(DVCR, Math.min(i, 7) - 1) * Math.pow(DVCR2, Math.max(0, i - 7)); };
const lgDc = () => LGDC[S.diff == null ? 2 : S.diff] || 1;
/* div10a: kveldspremien i Rookie er DVR1 av regelen, så steget til Bronze lønner seg (K2 1 → 2 var 1,18 med et lag som vinner i Rookie). */
const DVR1 = 0.94, divRef = d => Math.round(LGCOIN * DVREF * dvCoin(d) * lgDc() * DVW * (divOf(d).i === 1 ? DVR1 : 1));
function divPurse(res) {
  const L = S.lad, d = L.day || dayKey(); if (!DVPURSE || L.fw !== d || L.pd === d) return 0;
  const c = Math.round(DVPURSE * divRef() * smFor('league') * purseM()); L.pd = d; S.coins += c;
  if (res) { res.coins = (res.coins || 0) + c; res.purse = c; res.perks.push(`Tonight's ${divOf().n} prize: ${c.toLocaleString('en-US')} coins.`); }
  return c;
}
/* PREMIENE I DIVISJONENE (steg 7): opprykk første gang (DVPROMO vunne runder i den nye divisjonen, 2 Rare Candy per trinn og en pakke), tittelforsvaret i Legend
   (DVTD runder og 3 Rare Candy), og mandagskista (DVCHEST runder i den beste divisjonen i uka, Rare Candy og en pakke). Pakken følger divisjonen (divPack). */
const DVPROMO = 2, DVTD = 0.5, DVCHEST = 2;   /* i kveldspremier (DVPURSE × divRef, uten studiebonusen) */
const divPack = () => 'div';   /* bel1: premiepakken er alltid ligapakken, som følger divisjonen */
/* LIGAPAKKEN VOKSER MED DIVISJONEN (bel1): PACKS.div er pakken for den høyeste divisjonen du har nådd (en getter, så butikken, arket og åpningen alltid ser
   den riktige). divPackDef(d) = pakken i divisjon d (huskes i DVPK). PKDVK = prisen i en ligakvelds verdi på Hard (rundt en tredel). DVPKACE = sjansen for et
   mesteress i pakken fra Ultra (DVACE: esset til mesteren i en divisjon du har nådd, fullt trent som i bel2). */
const PKDVK = 11.5, DVPKACE = 0.1, DVPK = {};
const divPkTier = d => d <= 2 ? 1 : d <= 5 ? 2 : d <= 7 ? 3 : d <= 11 ? 4 : 5;
const divPkPrice = d => { const x = PKDVK * LGCOIN * DVREF * dvCoin(d) * LGDC[2] * DVW, q = Math.pow(10, Math.max(0, Math.floor(Math.log10(x)) - 1)); return Math.round(x / q) * q; };
const dvPct = x => (x >= 0.1 ? Math.round(x * 100) : +(x * 100).toFixed(1)) + ' %';
function divPackDef(d) {
  d = Math.max(1, Math.min(DIVN, d | 0)); const T = divPkTier(d), D0 = divOf(d), f = (a, b, lo, hi) => a + (b - a) * (d - lo) / (hi - lo), on = typeof pkFacts === 'function';
  let sl, shm, leg, ace = 0;
  if (T === 1) { leg = 0.005; shm = 1.5; sl = [{ luck: 0, f: 1 }, { luck: 0.5 }, { min: 1, luck: 0.8 }, { min: 2, luck: 1, leg }]; }
  else if (T === 2) { leg = 0.02; shm = 2; sl = [{ luck: 0, f: 1 }, { min: 1, luck: 1 }, { min: 1, luck: 1.5 }, { min: 2, luck: 1.5 }, { min: 2, luck: 2, ep: 0.45, leg }]; }
  else if (T === 3) { leg = 0.06; shm = 3; sl = [{ min: 2, luck: 2 }, { min: 2, luck: 2 }, { min: 2, luck: 2, nw: 1 }, { min: 2, luck: 2 }, { min: 2, luck: 2, ep: 0.5 }, { min: 2, luck: 2.5, ep: 0.7, leg }]; }
  else if (T === 4) { leg = +f(0.15, 0.25, 8, 11).toFixed(3); shm = Math.round(f(4, 6, 8, 11) * 2) / 2; ace = DVPKACE; sl = [{ min: 2, luck: 2 }, { min: 2, luck: 2 }, { min: 2, luck: 2, nw: 1 }, { min: 2, luck: 2.5, st: 4 }, { min: 2, luck: 2.5, ep: 0.5 }, { min: 2, luck: 2.5, ep: 0.6 }, { min: 2, luck: 3, ep: 0.7, leg }]; }
  else { leg = +f(0.35, 0.5, 12, 15).toFixed(3); shm = Math.round(f(8, 10, 12, 15) * 2) / 2; ace = DVPKACE; sl = [{ min: 2, luck: 2.5 }, { min: 2, luck: 2.5, nw: 1 }, { min: 2, luck: 2.5, nw: 1 }, { min: 2, luck: 3, st: 4 }, { min: 2, luck: 3, ep: 0.6 }, { min: 2, luck: 3, ep: 0.7, st: 4 }, { min: 2, luck: 3, ep: 0.7 }].concat(d >= DIVN ? [{ min: 2, luck: 3, ep: 0.7, st: 5 }] : [], [{ min: 2, luck: 3.5, ep: 0.8, leg }]); }
  const n = sl.length, rare = sl.filter(x => (x.min || 0) >= 2).length, nw = sl.filter(x => x.nw).length, st = sl.filter(x => x.st), W = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine'];
  const d1 = [`${D0.n}: it grows as you climb.`, `${W[n]} Pokémon${rare === n ? ', all rare or better' : `, ${W[rare].toLowerCase()} rare or better`}.`,
    on && nw ? `${nw === 1 ? 'One is' : W[nw] + ' are'} always a species you have not caught, while any are left.` : '',
    on && st.length ? `${st.length === 1 ? 'One has' : W[st.length] + ' have'} four stars or more${st.some(x => x.st >= 5) ? ', one five' : ''}.` : '',
    `The last one is legendary ${dvPct(leg)} of the time.`, ace ? 'Now and then a champion\'s ace, fully trained.' : '', `Shiny odds ×${shm}.`].filter(Boolean).join(' ');
  return { n: 'League Pack', p: divPkPrice(d), c: D0.c, d: d1, slots: sl, shm, evo: [0, 0.3, 0.5, 0.6, 0.65, 0.7][T], god: [0, 0.01, 0.015, 0.025, 0.03, 0.035][T], tr: T, ace, dvt: d };
}
Object.defineProperty(PACKS, 'div', { configurable: true, enumerable: true, get: () => { const d = divBest(); return DVPK[d] || (DVPK[d] = divPackDef(d)); } });
/* Det opprykket sier om pakken: flere kort og nye garantier når trinnet skifter, ellers den høyere sjansen for en legendarisk. */
function divPkUp(a, b) {
  const A = divPackDef(a), B = divPackDef(b), la = A.slots[A.slots.length - 1].leg, lb = B.slots[B.slots.length - 1].leg; if (B.p === A.p && lb === la) return '';
  const g = [B.slots.length > A.slots.length ? `${B.slots.length} Pokémon` : '', typeof pkFacts === 'function' && B.slots.filter(x => x.st).length > A.slots.filter(x => x.st).length ? (B.slots.some(x => x.st >= 5) ? '★5' : '★4') : '', B.ace && !A.ace ? "a champion's ace now and then" : '', lb > la ? `legendary ${dvPct(lb)}` : ''].filter(Boolean);
  return g.length ? 'League Pack grew: ' + g.join(', ').replace(/, ([^,]*)$/, ' and $1') : '';
}
/* Mesteresset i ligapakken (fra Ultra): esset til mesteren i en divisjon du har nådd (den første på laget hans), fullt trent, på taket ditt (aldri over nivået
   han hadde), i plassen til pakkens svakeste kort. e.ace = navnet; openPacks gir det full trening og «From …» når kortet er blitt en Pokémon. */
const DVACE = d => { const c = DVCH[d], x = c && POOL[c[0]].find(y => y[0] === c[1]); return x ? { id: x[4][0], by: c[1], d } : null; };
{ const pd = packDraw; packDraw = function (k, demo, ...a) { const p = pd(k, demo, ...a), P = PACKS[k];   /* a: resten av argumentene (ex fra v130) går videre */
    if (k === 'div' && P && P.ace && !demo && Array.isArray(p) && p.length && Math.random() < P.ace) {
      const a = DVACE(1 + rnd(divBest()));
      if (a && !isLeg(a.id)) { let w = -1; p.forEach((e, i) => { if (!e.myst && (w < 0 || (e.t || 0) < (p[w].t || 0))) w = i; });
        if (w >= 0) { const e = packCard(genEnc({ ids: [a.id] })); e.iv = [31, 31, 31, 31, 31, 31]; e.nat = divNat(a.id); e.lv = Math.max(1, Math.min(lvCap(), divOf(Math.min(DIVN, a.d + 1)).hi)); e.ace = a.by; delete e.sh; p[w] = e; } } }
    return p; }; }
{ const op = openPacks; openPacks = function (k, n) { const out = op(k, n);
    if (out && k === 'div') { let ch = 0; for (const p of out) for (const e of p) if (e.ace && e.u != null) { const m = monBy(e.u); if (m) { m.ev = divEv(m.id); m.from = e.ace; ch = 1; } } if (ch) save(); }
    return out; }; }
function divGive(o, coins, candy, pk) {
  S.coins += coins; S.items.candy = (S.items.candy || 0) + candy; if (pk && PACKS[pk]) { S.fpk = S.fpk || {}; S.fpk[pk] = (S.fpk[pk] || 0) + 1; }
  return Object.assign(o || {}, { coins, candy, pk });
}
/* Uka (mandag til søndag) etter ligadagen. Første rundeutfall i en ny uke legger kista for forrige uke klar (S.lad.chest), og den åpnes med divChest. */
const divWk = d => { const t = new Date((d || dayKey()) + 'T12:00:00'), w = (t.getDay() + 6) % 7; return dayKey(new Date(t.getTime() - w * 864e5)); };
function divWeek(dv) {
  const L = S.lad, w = divWk(L.day || dayKey()), W = L.dwk;
  if (!W || W.w !== w) { if (W && W.w && W.w < w && L.chw !== W.w && !(L.chest && L.chest.w === W.w)) L.chest = { w: W.w, b: W.b | 0 }; L.dwk = { w, b: dv }; }
  else W.b = Math.max(W.b | 0, dv);
}
function divChest() {
  const L = S.lad, C = L.chest; if (!C || !C.b) return null;
  L.chest = null; L.chw = C.w;
  return divGive({ w: C.w, b: C.b, n: divOf(C.b).n }, Math.round(DVCHEST * DVPURSE * divRef(C.b)), C.b + 1, divPack(C.b));
}
carryReg(p => { if (p.lad && p.lad.pd && (p.lad.pd || '') > (S.lad.pd || '')) S.lad.pd = p.lad.pd; });
/* Et rundeutfall i divisjonen: won = runden vunnet (åtte seire), ellers tapt (ingen forsøk igjen). Gir det resultatskjermen viser (res.div):
   d = stjerner inn eller ut, up/down = opprykk og nedrykk, first = første gang i divisjonen, sh = skjoldet tok tapet, floor = gulvet holdt, td = titler forsvart. */
function divRound(won, res) {
  const L = S.lad, dv0 = divN(), o = { dv0, ds0: L.ds | 0, won: won ? 1 : 0, d: 0 };
  L.dr = (L.dr | 0) + 1; o.purse = divPurse(res); if (o.purse) recCheck('purse', o.purse, res); divWeek(dv0);
  /* De fire (div9c): alle fire slått gir tittelen og premien; et tap avslutter forsøket med én stjerne igjen i Zenith. */
  if (L.g4) {
    L.g4 = 0; L.dw = 0; L.ds = 1;
    if (won) { L.g4w = (L.g4w | 0) + 1; o.g4 = L.g4w; o.prize = divGive(null, Math.round(5 * DVPURSE * divRef(DIVN)), 10, 'div'); S.items.master = (S.items.master || 0) + 1; try { const e = legEnc(); e.sh = 1; praidAdd(e, '', 'The Final Four'); } catch (_) {} }
    else o.g4lost = 1;
    o.dv = divN(); o.ds = L.ds; o.dsh = L.dsh ? 1 : 0; if (res) res.div = o; return o;
  }
  if (won) {
    const inc = L.dw ? 2 : 1; o.d = inc; L.dw = 1; L.ds = (L.ds | 0) + inc;
    if (L.ds >= dvUpN(dv0)) {
      if (dv0 >= DIVN) { L.td = (L.td | 0) + 1; L.ds = 1; L.dw = 0; o.td = L.td; L.g4 = 1; o.g4open = 1; o.prize = divGive(null, Math.round(DVTD * DVPURSE * divRef(DIVN)), 3, ''); }
      else { L.dv = dv0 + 1; L.ds = 1; L.dsh = 1; o.up = 1; if (L.dv > (L.dvb | 0)) { L.dvb = L.dv; o.first = 1; o.cap = lvCap(); o.lvs = divCapUp(); o.pkup = divPkUp(L.dv - 1, L.dv); o.prize = divGive(null, Math.round(DVPROMO * DVPURSE * divRef(L.dv)), 2 * L.dv, divPack(L.dv)); } divWeek(L.dv); }
    }
  } else {
    L.dw = 0;
    if ((L.ds | 0) > 0) { L.ds = (L.ds | 0) - 1; o.d = -1; }
    else if (L.dsh) { L.dsh = 0; o.sh = 1; }
    else if (dv0 > divFloor()) { L.dv = dv0 - 1; L.ds = 1; o.down = 1; }
    else o.floor = 1;
  }
  o.dv = divN(); o.ds = L.ds | 0; o.dsh = L.dsh ? 1 : 0;
  if (res) res.div = o;
  return o;
}
/* Taket er løftet (opprykk til en ny divisjon): de som har spart XP, får nivåene sine nå. Gir hvor mange nivåer det ble til sammen. */
function divCapUp() { let n = 0; const cap = lvCap(); for (const m of S.mons) { const l0 = m.lv, l1 = Math.max(l0, Math.min(cap, lvOf(m.xp))); if (l1 > l0) { m.lv = l1; learnUp(m, l0); n += l1 - l0; } } return n; }
const divLv = (n, d) => { const D0 = divOf(d), f = Math.max(0, Math.min(1, n / (LAPN - 1))); return Math.round(D0.lo + (D0.hi - D0.lo) * f); };
/* Vanlige trenere: [navn, bilde, typer de helst bruker, arena]. Nesten halve laget hentes utenfor temaet, så lagene ikke blir ensformige. */
const TCLASS = [['Youngster', 'youngster', [0, 2, 6], 'field'], ['Lass', 'lass', [0, 17, 11], 'field'], ['Bug Catcher', 'bugcatcher|bugcatcher-gen4dp', [6, 11, 3], 'forest'], ['Hiker', 'hiker', [5, 4, 1], 'cave'],
  ['Swimmer', 'swimmer|swimmerm|swimmer-gen4', [10, 14], 'beach'], ['Bird Keeper', 'birdkeeper', [2, 0], 'field'], ['Black Belt', 'blackbelt', [1, 5], 'dojo'], ['Psychic', 'psychic', [13, 7], 'night'], ['Fisherman', 'fisherman', [10, 4], 'beach'],
  ['Scientist', 'scientist', [12, 8, 3], 'lab']];
const TACE = [['Ace Trainer', 'acetrainer', [], 'field'], ['Ace Trainer', 'acetrainerf', [], 'field'], ['Veteran', 'veteran', [], 'cave'], ['Veteran', 'veteranf|veteran', [], 'field'],
  ['Pokémon Ranger', 'pokemonranger', [11, 10, 2], 'forest'], ['Dragon Tamer', 'dragontamer', [15, 9, 2], 'cave'], ['Battle Girl', 'battlegirl', [1, 5, 8], 'dojo']];
/* Bossene: [navn, bilde, tittel, type (farge), lag med esset først, hvilken låt i pakken som hører til (søk i låttittelen)]. Til og med generasjon 5. */
const gymL = (m, l) => l.map(x => [x[0], x[1], 'Gym Leader', x[2], x[3], m]);
const POOL = {
  trainer: TCLASS.concat(TACE),
  gym: gymL('Kanto', [['Brock', 'brock', 5, [95, 76, 141, 139, 112, 142]], ['Misty', 'misty', 10, [121, 55, 119, 134, 131, 130]], ['Lt. Surge', 'ltsurge', 12, [26, 101, 82, 125, 135, 181]], ['Erika', 'erika', 11, [45, 114, 71, 182, 103, 189]],
      ['Koga', 'koga', 3, [110, 89, 49, 168, 73, 169]], ['Sabrina', 'sabrina', 13, [65, 122, 97, 124, 80, 196]], ['Blaine', 'blaine', 9, [59, 78, 126, 38, 219, 136]]])
    .concat(gymL('Johto', [['Falkner', 'falkner', 2, [18, 164, 22, 85, 227, 169]], ['Bugsy', 'bugsy', 6, [212, 214, 127, 469, 168, 205]], ['Whitney', 'whitney', 0, [241, 36, 40, 162, 203, 115]], ['Morty', 'morty', 7, [94, 429, 426, 354, 477, 200]],
      ['Chuck', 'chuck', 1, [62, 57, 107, 68, 308, 286]], ['Jasmine', 'jasmine', 8, [208, 82, 227, 437, 306, 462]], ['Pryce', 'pryce', 14, [473, 87, 221, 131, 362, 91]], ['Clair', 'clair', 15, [230, 148, 334, 130, 142, 149]]]))
    .concat(gymL('Hoenn|Omega', [['Roxanne', 'roxanne', 5, [476, 76, 142, 139, 141, 208]], ['Brawly', 'brawly', 1, [297, 68, 308, 286, 237, 448]], ['Wattson', 'wattson', 12, [310, 82, 101, 181, 135, 466]], ['Flannery', 'flannery', 9, [324, 323, 219, 78, 38, 229]],
      ['Norman', 'norman', 0, [289, 335, 264, 327, 128, 115]], ['Winona', 'winona', 2, [334, 227, 279, 277, 357, 169]], ['Tate & Liza', 'tateandliza|tate', 13, [338, 337, 344, 178, 282, 376]], ['Juan', 'juan', 10, [230, 370, 340, 365, 342, 350]]]))
    .concat(gymL('Sinnoh', [['Roark', 'roark', 5, [409, 95, 76, 185, 142, 348]], ['Gardenia', 'gardenia', 11, [407, 421, 389, 465, 357, 189]], ['Maylene', 'maylene', 1, [448, 308, 68, 107, 106, 214]], ['Crasher Wake', 'crasherwake', 10, [419, 130, 195, 272, 319, 367]],
      ['Fantina', 'fantina', 7, [429, 426, 94, 354, 442, 477]], ['Byron', 'byron', 8, [411, 208, 437, 462, 227, 306]], ['Candice', 'candice', 14, [478, 460, 461, 473, 124, 362]], ['Volkner', 'volkner', 12, [405, 466, 26, 135, 181, 462]]]))
    .concat(gymL('B2 W2 Gym', [['Cilan', 'cilan', 11, [512, 591, 549, 556, 598, 465]], ['Chili', 'chili', 9, [514, 555, 609, 631, 59, 467]], ['Cress', 'cress', 10, [516, 537, 565, 594, 581, 593]], ['Lenora', 'lenora', 0, [505, 508, 531, 573, 626, 115]],
      ['Burgh', 'burgh', 6, [542, 545, 558, 589, 617, 212]], ['Elesa', 'elesa', 12, [523, 587, 596, 604, 181, 310]], ['Clay', 'clay', 4, [530, 553, 537, 623, 450, 232]], ['Skyla', 'skyla', 2, [581, 521, 528, 561, 567, 630]],
      ['Brycen', 'brycen', 14, [614, 615, 584, 461, 473, 362]], ['Drayden', 'drayden', 15, [612, 621, 611, 334, 373, 149]], ['Roxie', 'roxie', 3, [545, 569, 110, 169, 452, 544]], ['Marlon', 'marlon', 10, [593, 565, 594, 537, 130, 73]]])),
  /* Evil Team: fotfolket. Lagene trekkes innenfor typene deres (femte felt er typene, ikke et fast lag). */
  evilteam: [['Grunt', 'rocketgrunt', 'Team Rocket', 3, [3, 16, 0], 'Rocket'], ['Grunt', 'aquagrunt', 'Team Aqua', 10, [10, 16, 3], 'Aqua'], ['Grunt', 'magmagrunt', 'Team Magma', 9, [9, 4, 16], 'Aqua'],
    ['Grunt', 'galacticgrunt', 'Team Galactic', 16, [3, 16, 6], 'Galactic'], ['Grunt', 'plasmagrunt', 'Team Plasma', 16, [16, 3, 0], 'White - Team Plasma'], ['Grunt', 'plasmagrunt-gen5bw2|plasmagrunt', 'Neo Team Plasma', 14, [16, 14, 3], 'Neo']],
  eviladmin: [['Archer', 'archer', 'Rocket Executive', 9, [229, 110, 169, 24, 20, 215], 'Rocket'], ['Ariana', 'ariana', 'Rocket Executive', 3, [24, 45, 430, 110, 73, 169], 'Rocket'], ['Petrel', 'petrel', 'Rocket Executive', 3, [110, 20, 169, 89, 101, 49], 'Rocket'], ['Proton', 'proton', 'Rocket Executive', 3, [169, 110, 20, 24, 89, 229], 'Rocket'],
    ['Mars', 'mars', 'Galactic Commander', 0, [432, 437, 169, 430, 229, 461], 'Galactic Commander'], ['Jupiter', 'jupiter', 'Galactic Commander', 3, [435, 437, 169, 452, 407, 430], 'Galactic Commander'], ['Saturn', 'saturn', 'Galactic Commander', 3, [454, 437, 169, 65, 472, 474], 'Galactic Commander'],
    ['Shelly', 'shelly|shelly-gen3', 'Aqua Admin', 10, [319, 262, 73, 342, 130, 272], 'Aqua'], ['Matt', 'matt|matt-gen3', 'Aqua Admin', 10, [319, 89, 169, 262, 342, 68], 'Aqua'], ['Tabitha', 'tabitha|tabitha-gen3', 'Magma Admin', 9, [323, 262, 110, 169, 219, 229], 'Aqua'], ['Courtney', 'courtney|courtney-gen3', 'Magma Admin', 9, [323, 262, 38, 169, 324, 229], 'Aqua'],
    ['Zinzolin', 'zinzolin', 'Plasma Sage', 14, [615, 461, 584, 614, 478, 473], 'Neo'], ['Shadow Triad', 'shadowtriad', 'Team Plasma', 16, [625, 359, 354, 617, 461, 430], 'Neo']],
  e4: [['Lorelei', 'lorelei-gen3|lorelei|lorelei-lgpe', 'Elite Four', 14, [131, 87, 91, 124, 80, 473], 'FireRed'], ['Bruno', 'bruno', 'Elite Four', 1, [68, 106, 107, 95, 237, 448], 'FireRed'], ['Agatha', 'agatha-gen3|agatha|agatha-lgpe', 'Elite Four', 7, [94, 93, 169, 24, 429, 42], 'FireRed'],
    ['Will', 'will', 'Elite Four', 13, [178, 103, 124, 80, 196, 282], 'HeartGold'], ['Karen', 'karen', 'Elite Four', 16, [197, 229, 94, 45, 461, 430], 'HeartGold'], ['Sidney', 'sidney', 'Elite Four', 16, [359, 262, 275, 332, 342, 319], 'Sapphire - Elite'], ['Phoebe', 'phoebe', 'Elite Four', 7, [477, 354, 302, 429, 94, 442], 'Sapphire - Elite'],
    ['Glacia', 'glacia', 'Elite Four', 14, [365, 362, 478, 91, 131, 473], 'Sapphire - Elite'], ['Drake', 'drake', 'Elite Four', 15, [373, 334, 330, 230, 149, 612], 'Sapphire - Elite'], ['Aaron', 'aaron', 'Elite Four', 6, [452, 469, 416, 214, 212, 402], 'Diamond'], ['Bertha', 'bertha', 'Elite Four', 4, [450, 340, 76, 472, 464, 195], 'Diamond'],
    ['Flint', 'flint', 'Elite Four', 9, [392, 467, 78, 229, 136, 59], 'Diamond'], ['Lucian', 'lucian', 'Elite Four', 13, [437, 65, 122, 196, 203, 308], 'Diamond'], ['Shauntal', 'shauntal', 'Elite Four', 7, [609, 623, 563, 593, 426, 354], 'Black'], ['Grimsley', 'grimsley', 'Elite Four', 16, [625, 560, 510, 553, 461, 430], 'Black'],
    ['Caitlin', 'caitlin', 'Elite Four', 13, [576, 579, 518, 561, 475, 376], 'Black'], ['Marshal', 'marshal', 'Elite Four', 1, [534, 620, 538, 539, 448, 68], 'Black']],
  rival: [['Blue', 'blue', 'Rival', 0, [18, 65, 112, 130, 59, 103], 'Rival Blue>>FireRed'], ['Silver', 'silver', 'Rival', 16, [160, 215, 169, 82, 94, 65], 'HeartGold'], ['Barry', 'barry', 'Rival', 10, [395, 398, 214, 78, 407, 143], 'Brilliant'], ['Wally', 'wally|wally-rse', 'Rival', 13, [282, 334, 301, 315, 82, 475], 'Wally'],
    ['Hugh', 'hugh', 'Rival', 9, [500, 521, 512, 626, 330, 604], 'Rival \\(B2'], ['Cheren', 'cheren', 'Rival', 0, [508, 521, 510, 512, 573, 628], 'White - Rival'], ['Bianca', 'bianca', 'Rival', 13, [518, 508, 516, 609, 591, 500], 'White - Rival'], ['N', 'n', 'Rival', 16, [571, 565, 567, 584, 601, 530], 'B2 W2 - N']],
  evilboss: [['Giovanni', 'giovanni', 'Team Rocket Boss', 4, [34, 31, 464, 53, 115, 51], 'Rocket', { sc: 'building' }], ['Cyrus', 'cyrus', 'Team Galactic Boss', 16, [461, 430, 169, 130, 229, 462], 'Galactic Boss', { sc: 'mountain' }], ['Archie', 'archie-gen3|archie', 'Team Aqua Leader', 10, [319, 262, 169, 89, 342, 321], 'Leader', { sc: 'water' }],
    ['Maxie', 'maxie-gen3|maxie', 'Team Magma Leader', 4, [323, 262, 169, 110, 324, 229], 'Leader', { sc: 'mountain' }], ['Ghetsis', 'ghetsis', 'Team Plasma Leader', 16, [635, 563, 537, 626, 604, 625], 'B2 W2 - Ghetsis>>Ghetsis', { sc: 'kyurem_cave' }], ['N', 'n', 'King of Team Plasma', 15, [644, 571, 567, 565, 584, 601], 'N Final', { sc: 'black_tower_10' }]],
  /* Champion og Supreme Boss stiller ikke med nøyaktig samme lag hver gang (fx, se drawTeam): [antall faste først i laget, de som kan komme inn,
     høyst så mange legendariske blant de som kommer inn]. Esset og signaturene er faste. Alle som kan komme inn, er Pokémon treneren har brukt i
     et av spillene (omkamper, World Tournament), eller som hører til typen og stilen deres. */
  champ: [['Blue', 'blue', 'Champion', 0, [65, 18, 112, 130, 59, 103], 'Champion Blue', { sc: 'pwt', th: 'spark', cc: '#5aa2ff', fx: [2, [68, 142, 214, 248]] }],
    ['Lance', 'lance', 'Champion', 15, [149, 130, 6, 142, 230, 373], 'Lance', { sc: 'black_tower_10', th: 'flame', cc: '#ff7a2a', fx: [3, [445, 334, 612, 330]] }],
    ['Zinnia', 'zinnia', 'Lorekeeper', 15, [373, 334, 330, 612, 149, 230], 'Zinnia', { sc: 'kyurem_cave', th: 'meteor', cc: '#a98bff', fx: [2, [621, 445]] }],
    ['Steven', 'steven', 'Champion', 8, [376, 227, 306, 344, 346, 348], 'Steven & Wallace', { sc: 'cave', th: 'shard', cc: '#9fc7d8', fx: [3, [530, 567, 142]] }],
    ['Wallace', 'wallace', 'Champion', 10, [350, 321, 272, 130, 73, 340], 'Steven & Wallace', { sc: 'water', th: 'bubble', cc: '#3fd0c4', fx: [3, [121, 260, 365, 319]] }],
    ['Alder', 'alder', 'Champion', 6, [637, 617, 626, 621, 589, 584], 'Alder', { sc: 'pinwheel_road', th: 'petal', cc: '#ff9a4a', fx: [3, [534, 579, 553, 609, 628]] }]],
  supreme: [['Red', 'red', 'Legend', 9, [6, 25, 3, 9, 143, 131], 'Red & Blue|Champion & Red', { sc: 'snowy_tall_grass', fx: [5, [196, 68, 59]] }],
    /* ur1 (Jazz 9.12): Blue og Steven er vanlige mestere (champ), ikke lenger «ultra rare». Oppføringene står her med off: 1, så lagringer som peker på
       dem med nummer, virker; de trekkes aldri og vises ikke (poolLive). */
    ['Blue', 'blue', 'Legend', 9, [18, 65, 59, 130, 103, 464], 'Red & Blue', { sc: 'pwt', off: 1, fx: [2, [68, 142, 248, 214]] }],
    ['Cynthia', 'cynthia', 'Sinnoh Champion', 15, [445, 442, 448, 350, 407, 468], 'Cynthia', { sc: 'black_tower_10', sp: 1, film: 'b:cynthia', cc: '#e9d28a', fx: [4, [423, 471, 604, 628]], st: { rel: 0.06, ev: 1.4 } }],
    ['Iris', 'iris', 'Unova Champion', 15, [612, 635, 621, 567, 306, 131], 'Iris', { sc: 'black_tower_3_5', fx: [2, [373]], st: { rel: -0.01 } }],
    ['Steven', 'steven', 'Hoenn Champion', 8, [376, 227, 306, 142, 344, 346], 'Champion Steven', { sc: 'cave', off: 1, fx: [3, [348, 530, 567]] }],
    ['Colress', 'colress', 'Team Plasma', 8, [601, 462, 606, 376, 479, 474], 'Colress', { sc: 'black_tower_1_2', fx: [3, [466, 604]] }],
    /* Cynthia står over klassen sin (st), så hun er omtrent like vanskelig som Ghetsis (målt med sim/boss.js), og Iris litt under.
       Ghetsis, Champions Edition: den andre av de to helt spesielle (ved siden av Cynthia), og den sterkeste motstanderen i spillet. Laget er det han
       ville hatt om han fikk det som han ville: Hydreigon som ess, Kyurem (dragen han tvang til å lyde, sendes ut nest sist: late), og rundt dem de
       sterkeste han kunne tatt fra hvilken som helst region – Tyranitar, Gengar, Chandelure, Genesect (Team Plasmas eget våpen), Darkrai – og et par av
       hans egne (Cofagrigus, Eelektross, Drapion, Bisharp). Høyst én legendarisk til kommer inn. Laget er sterkere enn noe annet i spillet, så han har
       ikke noe tillegg i nivå eller trening utover klassen (målt: boten slår ham sjeldnere enn noen annen). Egen film (bossf.js) på Black/White-låta,
       og sitt eget sted (bossf.js, 's:Ghetsis'). */
    ['Ghetsis', 'ghetsis', 'Tyrant', 16, [635, 646, 248, 94, 609, 649], 'Black & White - Ghetsis>>Ghetsis', { sc: 'kyurem_cave', th: 'evil', sp: 1, film: 'b:ghetsis', cc: '#c8102e', cn: 'Champions Edition', fx: [2, [491, 625, 604, 461, 553, 563, 452], 1], late: 1 }]]
};
/* ur1: numrene på trenerne i en klasse som kan trekkes (de med off: 1 står bare for gamle lagringer). */
const poolLive = k => POOL[k].map((_, i) => i).filter(i => !(POOL[k][i][6] || {}).off);
/* Hvor mange på laget som deler den verste svakheten (typene alene, uten evner). */
const weakN = ids => { let w = 0; for (let t = 0; t < 18; t++) { let n = 0; for (const id of ids) { const d = D(id); if (CH[t][d[1]] * (d[2] >= 0 && d[2] !== d[1] ? CH[t][d[2]] : 1) > 1) n++; } if (n > w) w = n; } return w; };
/* Laget en Champion eller Supreme Boss stiller med denne gangen: esset først, så resten i den rekkefølgen de står i d[4]. De faste (fx[0]) er alltid med;
   resten trekkes blant de øvrige i standardlaget og de som kan komme inn (fx[1]). Laget skal ikke bli skjevere enn standardlaget: ikke flere med samme
   svakhet (tre tillates alltid), høyst to nye med samme hovedtype (treneren egen type er unntatt), og høyst fx[2] legendariske blant de nye. */
/* lag1e (koordinatoren 9.12: utvalgene gjelder bare ligaen): lg = ligaen, som trekker med kjernen og utvalget fra lag1 (fx.lfx, drawLg). Uten lg
   (Frontier, cupen, ukemodusen, laben, og den som kaller drawTeam(d)) trekkes det som før lag1. */
function drawTeam(d, lg) {
  const o = d[6] || {}, fx = o.fx; if (!fx) return d[4];
  if (lg && o.lfx) return drawLg(d, o.lfx);
  const core = d[4].slice(0, fx[0]), pool = d[4].slice(fx[0]).concat(fx[1]).filter((id, i, a) => a.indexOf(id) === i && !core.includes(id)), need = d[4].length - core.length, lim = Math.max(3, weakN(d[4])), legs = fx[2] == null ? 9 : fx[2];
  let best = null, bw = 99;
  for (let k = 0; k < 60; k++) {
    const p = pool.slice(), pick = [], ty = {}; let lg = 0;
    for (let i = p.length - 1; i > 0; i--) { const j = rnd(i + 1), x = p[i]; p[i] = p[j]; p[j] = x; }
    for (const id of p) { if (pick.length >= need) break; const t1 = D(id)[1], L = isLeg(id) ? 1 : 0; if (lg + L > legs || (t1 !== d[3] && (ty[t1] || 0) >= 2)) continue; ty[t1] = (ty[t1] || 0) + 1; lg += L; pick.push(id); }
    if (pick.length < need) continue;
    /* De nye står i samme rekkefølge som i lista over de som kan velges, så et lag ser likt ut uansett hvilken rekkefølge de ble trukket i. */
    pick.sort((a, b) => pool.indexOf(a) - pool.indexOf(b));
    const team = core.concat(pick), w = weakN(team);
    if (w <= lim) return team;
    if (w < bw) { bw = w; best = team; }
  }
  return best || d[4];
}
/* Ligaen (lag1–lag1d): kjernen (esset og signaturen) står fast, resten trekkes fra laget og utvalget, aldri to fra samme utviklingsrekke (lag1b), 200
   forsøk (lag1c), og de to i Champions Edition (sp) helst med en art med Mega-form (lag1d). lf = [kjernen, utvalget, høyst så mange legendariske]. */
function drawLg(d, lf) {
  const F = divFull, core = lf[0], rest = d[4].filter(id => !core.includes(id)), pool = rest.concat(lf[1]).filter((id, i, a) => a.findIndex(x => F(x) === F(id)) === i && !core.some(x => F(x) === F(id))), need = d[4].length - core.length, lim = Math.max(3, weakN(d[4])), legs = lf[2] == null ? 9 : lf[2];
  const mg = id => megaOpts(id).length > 0, wantM = !!(d[6] || {}).sp && !core.some(mg) && pool.some(mg);
  let best = null, bw = 99;
  for (let k = 0; k < 200; k++) {
    const p = pool.slice(), pick = [], ty = {}; let lg = 0;
    for (let i = p.length - 1; i > 0; i--) { const j = rnd(i + 1), x = p[i]; p[i] = p[j]; p[j] = x; }
    for (const id of p) { if (pick.length >= need) break; const t1 = D(id)[1], L = isLeg(id) ? 1 : 0; if (lg + L > legs || (t1 !== d[3] && (ty[t1] || 0) >= 2)) continue; ty[t1] = (ty[t1] || 0) + 1; lg += L; pick.push(id); }
    if (pick.length < need) continue;
    pick.sort((a, b) => pool.indexOf(a) - pool.indexOf(b));
    const team = core.concat(pick), w = weakN(team), okM = !wantM || pick.some(mg), sc = w + (okM ? 0 : 0.5);
    if (w <= lim && okM) return team;
    if (sc < bw) { bw = sc; best = team; }
  }
  return best || core.concat(rest);
}
/* ---------- Bossene i divisjonene (steg 7, F3; Jazz: «ikke samme som i main games … de kan modifiseres og bli bedre, men at det passer de») ----------
   DVPL = poolen til hver av de 31 bossene i Elite Four, rivalene og lederne (navnet er nøkkelen): arter fra alle regioner, ferdig utviklet, i typen og stilen deres.
   Esset og 1–2 signaturer (DVCORE, lag1) er alltid med; resten trekkes blant de andre i laget og poolen (divTeam), i åtte faste varianter per divisjon,
   så samme boss i samme divisjon stiller ett av åtte lag. Champion og Supreme Boss trekker fra fx som før. DVLG = den legendariske som passer, i Legend. */
const DVPL = {
  Lorelei: [365, 461, 478, 471, 460, 614, 615, 362, 584], Bruno: [208, 534, 297, 475, 286, 620, 539, 538, 214], Agatha: [477, 609, 354, 426, 563, 442, 89, 110, 302],
  Will: [65, 576, 579, 518, 475, 199, 337, 344, 121], Karen: [248, 635, 359, 553, 625, 560, 452, 510, 571], Sidney: [248, 461, 430, 553, 625, 635, 560, 197, 229],
  Phoebe: [609, 426, 478, 563, 593, 623], Glacia: [461, 471, 460, 614, 615, 584, 87, 124], Drake: [445, 635, 621, 6, 142, 130],
  Aaron: [637, 617, 589, 545, 127, 291, 596, 632], Bertha: [445, 530, 553, 473, 389, 260, 330, 623, 31], Flint: [6, 257, 609, 637, 500, 555, 324, 157],
  Lucian: [475, 282, 576, 579, 376, 97, 178, 518, 561], Shauntal: [477, 94, 429, 442, 478, 302], Grimsley: [635, 571, 248, 359, 229, 197, 452, 319, 342],
  Caitlin: [65, 282, 196, 437, 121, 80, 199, 344], Marshal: [237, 297, 475, 286, 560, 214, 107, 106, 62],
  Blue: [6, 9, 3, 128, 214, 248, 135, 464], Silver: [461, 462, 149, 157, 154, 248, 229, 430], Barry: [392, 389, 445, 448, 467, 466, 473, 260],
  Wally: [407, 462, 373, 376, 257, 254, 260, 350], Hugh: [503, 497, 514, 516, 553, 635, 612, 637], Cheren: [503, 497, 500, 626, 587, 534, 241],
  Bianca: [503, 497, 579, 576, 531, 542, 545, 584], N: [589, 598, 621, 637, 612, 604, 635, 553],
  Giovanni: [530, 553, 445, 450, 472, 76, 389], Cyrus: [248, 635, 437, 474, 452, 454, 473, 445], Archie: [130, 260, 230, 73, 365, 350, 593, 279],
  Maxie: [6, 257, 330, 464, 450, 59, 248], Ghetsis: [452, 571, 248, 553, 609, 591, 589] };
const DVLG = { Lorelei: 144, Bruno: 639, Agatha: 487, Will: 380, Karen: 491, Sidney: 382, Phoebe: 487, Glacia: 378, Drake: 384, Aaron: 649, Bertha: 383, Flint: 244,
  Lucian: 482, Shauntal: 487, Grimsley: 491, Caitlin: 488, Marshal: 638, Blue: 151, Silver: 250, Barry: 485, Wally: 381, Hugh: 641, Cheren: 638, Bianca: 640, N: 643,
  Giovanni: 150, Cyrus: 484, Archie: 382, Maxie: 383, Ghetsis: 646, Lance: 384, Zinnia: 384, Steven: 486, Wallace: 245, Alder: 639, Red: 150, Cynthia: 487, Iris: 646, Colress: 649 };
/* Den ferdig utviklede formen (første gren, uten tilfeldige tall). */
const divFull = id => { for (let g = 0, nx = EVO[id]; nx && nx.length && g < 3; nx = EVO[id], g++) id = nx[0]; return id; };
function divTeam(d, dv) {
  const pl = DVPL[d[0]]; if (!pl) return d[4];
  const F = divFull, core = DVCORE.get(d) || d[4].slice(0, 3), cand = d[4].filter(id => !core.includes(id)).concat(pl).filter((id, i, a) => a.findIndex(x => F(x) === F(id)) === i && !core.some(x => F(x) === F(id))), v = rnd(8);   /* lag1: kjernen 1–2, og åtte varianter per divisjon (før tre); lag1b: aldri to fra samme utviklingsrekke */
  let s = 7; for (const ch of d[0] + '|' + dv + '|' + v) s = (Math.imul(s, 31) + ch.charCodeAt(0)) >>> 0;
  const r = () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), 1 | t); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  /* lag1: vektet stokking (nøkkel r^(1/w)): artene av egen type som er lagt til (LAGW), kommer halvparten så ofte som de med kilde. */
  { const key = new Map(cand.map(id => [id, Math.pow(r(), 1 / (LAGW[d[0] + ':' + id] || 1))])); cand.sort((a, b) => key.get(b) - key.get(a)); }
  const lim = Math.max(3, weakN(d[4])), team = core.slice();
  for (const id of cand) { if (team.length >= d[4].length) break; if (weakN(team.concat(id)) <= lim) team.push(id); }
  for (const id of cand) { if (team.length >= d[4].length) break; if (!team.includes(id)) team.push(id); }
  return team;
}
/* Laget i divisjonen: alle ferdig utviklet, og i Legend den legendariske som passer i stedet for den sist trukne (aldri esset eller signaturene). */
const DVLX = [384, 487, 483, 484, 643, 644, 646, 249, 250, 382, 383, 150, 485, 486, 491, 638, 639, 640];
/* LAGENE (lag1; Jazz 8.12): hver figur trekker laget fra mange arter som er logiske for den (researchen i dev/steg7/liga/lag/, med kilder). LAGP[navn] =
   [kjernen (1–2 signaturarter, esset først), utvalget med kilde, de legendariske fra Masters]. Inn i DVPL (divTeam) og fx[1] (drawTeam), DVLG som liste
   (divSrc), og typespesialister under LAGMIN arter får arter av egen type med vekt ½ (LAGW). DVCORE = kjernen i divTeam (1–2). */
const LAGP = {
  "Brock": [[95], [95, 76, 141, 139, 112, 142, 74, 75, 111, 409, 369, 248], []],
  "Misty": [[121], [121, 55, 119, 134, 131, 130, 120, 54, 80, 9, 195, 171, 419, 350], []],
  "Lt. Surge": [[26], [26, 101, 82, 125, 135, 181, 100, 25, 462, 466, 310, 417], []],
  "Erika": [[45], [45, 114, 71, 182, 103, 189, 465, 275, 407, 3, 44, 70], []],
  "Koga": [[110], [110, 89, 49, 168, 73, 169, 109, 205, 435, 454, 317, 42, 48], []],
  "Sabrina": [[65], [65, 122, 97, 124, 80, 196, 64, 63, 49, 199, 202, 475, 93], []],
  "Blaine": [[59], [59, 78, 126, 38, 219, 136, 58, 77, 467, 324, 323, 229, 6], []],
  "Falkner": [[18], [18, 164, 22, 85, 227, 169, 16, 17, 430, 178, 277, 398, 279], []],
  "Bugsy": [[212], [212, 214, 127, 469, 168, 205, 11, 14, 123, 292, 416, 213, 15, 402], []],
  "Whitney": [[241], [241, 36, 40, 162, 203, 115, 35, 400, 463, 301, 128, 424, 217, 586], []],
  "Morty": [[94], [94, 429, 426, 354, 477, 200, 93, 92, 302, 478], [250]],
  "Chuck": [[62], [62, 57, 107, 68, 308, 286, 106, 237], []],
  "Jasmine": [[208], [208, 82, 227, 437, 306, 462, 81, 395, 376, 303, 205, 181], []],
  "Pryce": [[473], [473, 87, 221, 131, 362, 91, 86, 460, 478, 365, 124, 461], []],
  "Clair": [[230], [230, 148, 334, 130, 142, 149, 147, 6, 373, 621, 445], []],
  "Roxanne": [[476], [476, 76, 142, 139, 141, 208, 299, 74, 75, 348, 346, 306, 369], []],
  "Brawly": [[297], [297, 68, 308, 286, 237, 448, 296, 66, 307, 214], []],
  "Wattson": [[310], [310, 82, 101, 181, 135, 466, 309, 100, 81, 311, 312, 26, 462], []],
  "Flannery": [[324], [324, 323, 219, 78, 38, 229, 322, 218, 257, 467, 77, 58, 59, 228], []],
  "Norman": [[289], [289, 335, 264, 327, 128, 115, 288, 352, 351, 294, 113, 242], []],
  "Winona": [[334], [334, 227, 279, 277, 357, 169, 333, 430], []],
  "Tate & Liza": [[338, 337], [338, 337, 344, 178, 282, 376, 358, 326, 475], [385]],
  "Juan": [[230], [230, 370, 340, 365, 342, 350, 364, 367, 368], []],
  "Roark": [[409], [409, 95, 76, 185, 142, 348, 74, 476, 369, 248, 408], []],
  "Gardenia": [[407], [407, 421, 389, 465, 357, 189, 182, 387, 455, 470], []],
  "Maylene": [[448], [448, 308, 68, 107, 106, 214, 237, 286, 307, 67, 392, 454, 475], []],
  "Crasher Wake": [[419], [419, 130, 195, 272, 319, 367, 395, 457, 423], []],
  "Fantina": [[429], [429, 426, 94, 354, 442, 477, 355, 93, 479], []],
  "Byron": [[411], [411, 208, 437, 462, 227, 306, 82, 205], []],
  "Candice": [[478], [478, 460, 461, 473, 124, 362, 215, 221, 471], []],
  "Volkner": [[405], [405, 466, 26, 135, 181, 462, 101, 171, 479], []],
  "Cilan": [[512], [512, 591, 549, 556, 598, 465, 189, 547], []],
  "Chili": [[514], [514, 555, 609, 631, 59, 467, 323], []],
  "Cress": [[516], [516, 537, 565, 594, 581, 593, 55, 419, 184, 199, 550], []],
  "Lenora": [[505], [505, 508, 531, 573, 626, 115, 36, 586, 206], []],
  "Burgh": [[542], [542, 545, 558, 589, 617, 212, 416, 632], []],
  "Elesa": [[523], [523, 587, 596, 604, 181, 310, 618], []],
  "Clay": [[530], [530, 553, 537, 623, 450, 232, 344, 473, 28], []],
  "Skyla": [[581], [581, 521, 528, 561, 567, 630, 628, 227], []],
  "Brycen": [[614], [614, 615, 584, 461, 473, 362, 87, 365], []],
  "Drayden": [[612], [612, 621, 611, 334, 373, 149, 635, 330], []],
  "Roxie": [[545], [545, 569, 110, 169, 452, 544, 336, 591, 109], []],
  "Marlon": [[593], [593, 565, 594, 537, 130, 73, 121, 226, 321], []],
  "Lorelei": [[131, 87], [131, 87, 91, 124, 80, 473, 221], []],
  "Bruno": [[68, 106], [68, 106, 107, 95, 237, 448, 208, 297, 62], []],
  "Agatha": [[94], [94, 93, 169, 24, 429, 42, 200], []],
  "Will": [[178], [178, 103, 124, 80, 196, 282, 437, 326], []],
  "Karen": [[197, 229], [197, 229, 94, 45, 461, 430, 198, 442, 359], []],
  "Sidney": [[359], [359, 262, 275, 332, 342, 319], []],
  "Phoebe": [[477], [477, 354, 302, 429, 94, 442, 356], []],
  "Glacia": [[365], [365, 362, 478, 91, 131, 473, 364], []],
  "Drake": [[373], [373, 334, 330, 230, 149, 612, 372], []],
  "Aaron": [[452], [452, 469, 416, 214, 212, 402, 269, 267], []],
  "Bertha": [[450], [450, 340, 76, 472, 464, 195, 185], []],
  "Flint": [[392], [392, 467, 78, 229, 136, 59, 208, 426, 428], []],
  "Lucian": [[437], [437, 65, 122, 196, 203, 308, 475], []],
  "Shauntal": [[609], [609, 623, 563, 593, 426, 354, 429, 478], []],
  "Grimsley": [[625], [625, 560, 510, 553, 461, 430, 229], []],
  "Caitlin": [[576], [576, 579, 518, 561, 475, 376], []],
  "Marshal": [[534], [534, 620, 538, 539, 448, 68, 308], []],
  "Blue": [[65, 18], [65, 18, 112, 130, 59, 103, 464, 68, 142, 214, 248, 9, 3, 6, 76, 123, 82, 28, 38, 91, 134, 135, 136], [145]],
  "Lance": [[149, 130], [149, 130, 6, 142, 230, 373, 445, 334, 612, 330, 148, 147], []],
  "Zinnia": [[373, 334], [373, 334, 330, 612, 149, 230, 621, 445, 337], [384]],
  "Steven": [[376, 227], [376, 227, 306, 344, 346, 348, 530, 567, 142, 28, 508], [386, 384]],
  "Wallace": [[350, 321], [350, 321, 272, 130, 73, 340, 121, 260, 365, 319, 370, 119, 364], []],
  "Alder": [[637, 617], [637, 617, 626, 621, 589, 584, 534, 579, 553, 609, 628, 636], []],
  "Red": [[6, 25], [6, 25, 3, 9, 143, 131, 196, 68, 59, 62, 142, 130, 133, 18], [144]],
  "Cynthia": [[445, 442], [445, 442, 448, 350, 407, 468, 423, 471, 604, 628, 444], [487]],
  "Iris": [[612, 635], [612, 635, 621, 567, 306, 131, 373, 587, 149, 530, 443, 611], []],
  "Colress": [[601, 462], [601, 462, 606, 376, 479, 474, 466, 604, 82, 375], []],
  "Ghetsis": [[635], [635, 248, 94, 609, 625, 604, 461, 553, 563, 452, 454, 537, 626], [646, 649, 491]],
  "Silver": [[160, 215], [160, 215, 169, 82, 94, 65, 154, 157, 64, 93, 42, 81, 248], [250]],
  "Barry": [[395, 398], [395, 398, 214, 78, 407, 143, 389, 392, 419], []],
  "Wally": [[282, 334], [282, 334, 301, 315, 82, 475, 184, 280, 281, 407, 462, 445], []],
  "Hugh": [[500, 521], [500, 521, 512, 626, 330, 604, 497, 503, 514, 516, 499], []],
  "Cheren": [[508, 521], [508, 521, 510, 512, 573, 628, 497, 500, 503, 514, 516, 526, 612], [641]],
  "Bianca": [[518, 508], [518, 508, 516, 609, 591, 500, 497, 503, 521, 620, 514, 512], [640]],
  "N": [[571, 565], [571, 565, 567, 584, 601, 530, 561], [643, 644, 646, 645]],
  "Giovanni": [[34, 31], [34, 31, 464, 53, 115, 51, 112, 111, 33], [150]],
  "Cyrus": [[461], [461, 430, 169, 130, 229, 462], [484, 491]],
  "Archie": [[319, 262], [319, 262, 169, 89, 342, 321, 42], [382]],
  "Maxie": [[323, 262], [323, 262, 169, 110, 324, 229, 42], [383]],
  "Archer": [[229], [229, 110, 169, 24, 20, 215], []],
  "Ariana": [[24], [24, 45, 430, 110, 73, 169, 44], []],
  "Petrel": [[110], [110, 20, 169, 89, 101, 49], []],
  "Proton": [[169], [169, 110, 20, 24, 89, 229, 42], []],
  "Mars": [[432], [432, 437, 169, 430, 229, 461, 42, 436], []],
  "Jupiter": [[435], [435, 437, 169, 452, 407, 430, 42, 436], []],
  "Saturn": [[454], [454, 437, 169, 65, 472, 474, 64, 436], []],
  "Shelly": [[319], [319, 262, 73, 342, 130, 272], []],
  "Matt": [[319], [319, 89, 169, 262, 342, 68], []],
  "Tabitha": [[323], [323, 262, 110, 169, 219, 229], []],
  "Courtney": [[323], [323, 262, 38, 169, 324, 229], []],
  "Zinzolin": [[615], [615, 461, 584, 614, 478, 473, 215], []],
  "Shadow Triad": [[625], [625, 359, 354, 617, 461, 430, 624], []]
};
const LAGMIN = 12, LAGMAX = 14, LAGW = {}, DVCORE = new Map();   /* DVCORE: oppføringen i POOL → kjernen i ligaen (en liste med 1–2 arter; lag1e) */
(function () {
  const uniq = a => a.filter((x, i) => x && a.indexOf(x) === i);
  for (const k of Object.keys(POOL)) for (const d of POOL[k]) {
    const g = LAGP[d[0]]; if (!g) continue;
    /* lag1b: kjernen er esset og den første andre signaturarten som er i laget (aldri esset to ganger). lag1e: laget (d[4]) står som før, så det som
       ikke er ligaen, er urørt; kjernen står i DVCORE. */
    const c = g[0].filter(id => d[4].includes(id)), ace = d[4][0], c2 = c.find(id => id !== ace), core = c2 != null ? [ace, c2] : [ace];
    DVCORE.set(d, core);
    const own = uniq(g[1].filter(id => !isLeg(id)).map(divFull)).filter(id => !c.map(divFull).includes(id));   /* ferdig utviklet, og ingen andre utgave av kjernen */
    const cf = core.map(divFull);
    DVPL[d[0]] = uniq((DVPL[d[0]] || []).concat(own)).filter(id => !cf.includes(divFull(id)));
    /* lag1b: mesterne med fx har i ligaen høyst to faste (esset og signaturen), og resten trekkes fra utvalget. lag1e: det står i fx.lfx, og fx står
       som før for resten av spillet. */
    const o = d[6] || {}; if (o.fx) { const n = Math.min(o.fx[0], 2); o.lfx = [c2 != null ? core.slice(0, n) : d[4].slice(0, n), uniq(o.fx[1].concat(own.filter(id => !d[4].includes(id)))), o.fx[2]]; }
    if (g[2].length) DVLG[d[0]] = uniq([].concat(DVLG[d[0]] || [], g[2]));
    /* Typespesialistene: arter av egen type, fullt utviklet, ikke legendariske, med BST i spennet til laget (±40), nærmest snittet først. */
    if ((k === 'gym' || k === 'e4') && d[3] != null) {
      const have = uniq(d[4].concat(DVPL[d[0]])); if (have.length >= LAGMIN) continue;
      const bs = d[4].map(bstSum), lo = Math.min(...bs) - 40, hi = Math.max(...bs) + 40, av = bs.reduce((a, b) => a + b, 0) / bs.length;
      const add = [];
      for (let id = 1; id <= 649; id++) { const t = D(id); if (!t || (t[1] !== d[3] && t[2] !== d[3]) || isLeg(id) || divFull(id) !== id || have.includes(id)) continue; const b = bstSum(id); if (b >= lo && b <= hi) add.push([Math.abs(b - av), id]); }
      add.sort((a, b) => a[0] - b[0]);
      for (const [, id] of add.slice(0, LAGMAX - have.length)) { DVPL[d[0]].push(id); LAGW[d[0] + ':' + id] = 0.5; }
    }
  }
})();
function divSrc(d, st, src) {
  if (!st || !st.dv) return src;
  const t = src.map(divFull), D0 = DIVS[st.dv], o = d[6] || {}, pl = (DVPL[d[0]] || (o.fx ? o.fx[1] : [])).map(divFull);
  if (st.bst) for (let k = 3; k < t.length; k++) if (bstSum(t[k]) < st.bst) { const r = pl.filter(id => !t.includes(id) && bstSum(id) >= st.bst && !isLeg(id)).sort((a, b) => bstSum(b) - bstSum(a))[0]; if (r) t[k] = r; }
  const own = [].concat(DVLG[d[0]] || []); for (let i = own.length - 1; i > 0; i--) { const j = rnd(i + 1), x = own[i]; own[i] = own[j]; own[j] = x; }   /* lag1: DVLG kan være en liste */
  const legs = own.concat(DVLX).filter((id, i, a) => id && a.indexOf(id) === i && !t.includes(id));
  for (let n = Math.min(D0.leg | 0, Math.max(0, t.length - 3)), k = t.length - 1; n > 0 && legs.length; n--, k--) if (!isLeg(t[k])) t[k] = legs.shift();
  return t;
}
/* Frontier Brains: de vanlige bossene i Battle Frontier. [navn, bilde, tittel, type, lag med esset først, låt]. */
const BRAIN = [['Noland', 'noland-gen3|noland', 'Factory Head', 8, [376, 130, 94, 248], 'Sapphire - Frontier'], ['Greta', 'greta-gen3|greta', 'Arena Tycoon', 1, [197, 214, 94, 286], 'Sapphire - Frontier'], ['Tucker', 'tucker-gen3|tucker', 'Dome Ace', 15, [373, 260, 6, 376], 'Sapphire - Frontier'],
  ['Lucy', 'lucy-gen3|lucy', 'Pike Queen', 3, [350, 336, 208, 130], 'Sapphire - Frontier'], ['Spenser', 'spenser-gen3|spenser', 'Palace Maven', 0, [289, 59, 131, 169], 'Sapphire - Frontier'], ['Brandon', 'brandon-gen3|brandon', 'Pyramid King', 5, [379, 377, 378, 142], 'Sapphire - Frontier'],
  ['Anabel', 'anabel-gen3|anabel', 'Salon Maiden', 13, [243, 65, 143, 196], 'Sapphire - Frontier'], ['Palmer', 'palmer', 'Tower Tycoon', 15, [149, 464, 350, 59], 'Platinum - Frontier|SoulSilver - Frontier'], ['Thorton', 'thorton', 'Factory Head', 8, [462, 437, 474, 448], 'Platinum - Frontier|SoulSilver - Frontier'],
  ['Dahlia', 'dahlia', 'Arcade Star', 9, [468, 477, 272, 257], 'Platinum - Frontier|SoulSilver - Frontier'], ['Darach', 'darach', 'Castle Valet', 1, [475, 395, 398, 229], 'Platinum - Frontier|SoulSilver - Frontier'], ['Argenta', 'argenta', 'Hall Matron', 0, [143, 248, 94, 130], 'Platinum - Frontier|SoulSilver - Frontier']];
POOL.brain = BRAIN;
TCL.brain = { i: 5, n: 'Frontier Brain', mons: 4, rel: 1, sk: 1, iv: 22, ev: 24, q: 2, coin: 0, xp: 0, slack: 99 };
/* NIGHTFALL (nf1, 11.12): VOKTERNE AV NATTA, bossene i Nightfall. De er Jazz sine egne figurer og tegnes i kode (bildet 'nf:<nr>': nfWarden i bui.js).
   [navn, bilde, tittel (tom: navnet står alene), type, artene, låt (ingen), { cn: klassen, cc: fargen, ep: tilnavnet, ace: så mange av de første som kan være esset }].
   Laget trekkes for hver kamp (facWardenTeam): ett av essene og resten blant de andre, så vokteren er den samme, men laget skifter.
   Navnene er fra norrøn natt, fritt tolket: Skoll jager sola ned, Mani bærer månen, mara rir den som sover, og Dag kommer med lyset.
   Ikke i Object.keys(POOL): vokterne skal ikke kunne velges som profilbilde (avOthers i ui.js). BRAIN over brukes bare av ekspedisjonen. */
const WARDEN = [
  ['Skoll', 'nf:0', '', 16, [59, 405, 508, 229, 448, 359, 571, 310, 461, 262, 38], '', { cn: 'Warden of Dusk', cc: '#ff8a4c', ep: 'Sun-Chaser', ace: 3 }],
  ['Mani', 'nf:1', '', 13, [230, 350, 121, 282, 65, 36, 197, 131, 518, 337, 80, 579, 478, 134], '', { cn: 'Warden of Midnight', cc: '#a9c8ff', ep: 'the Moon-Keeper', ace: 3 }],
  ['Mara', 'nf:2', '', 7, [94, 635, 609, 429, 248, 553, 452, 407, 426, 593, 169, 563, 477, 430], '', { cn: 'Warden of the Small Hours', cc: '#b28cff', ep: 'the Sleepless', ace: 3 }],
  ['Dag', 'nf:3', '', 9, [6, 3, 181, 149, 637, 468, 628, 196, 330, 555, 212, 392, 257, 612, 59, 103], '', { cn: 'Warden of Daybreak', cc: '#ffd45e', ep: 'First Light', ace: 3, mg: 1 }]];
Object.defineProperty(POOL, 'warden', { value: WARDEN, enumerable: false });
/* NIGHTFALL V2, DEL 1 (nf12, 15.12; Jazz 14.12: «Importere flere enemies til nightfall (bosser) mer variasjon i fights» og «Kom med flere»).
   Alt nytt står bak NØKKELEN NF2: av som standard, så Nightfall er som før til Jazz har sett det. På: localStorage 'fokusdex.nf2' = '1' på enheten,
   eller nf2Set(1) (simene, sandkassa). Med nøkkelen:
   - TRE VOKTERE PER AKT (NFWD): hver natt trekker én av tre per akt, aldri den samme som sist i akten (S.fac.wl = den sist møtte per akt). Løpet blir
     ikke lengre, og alle tre i en akt gir aktens segl (FACBOSS[akt].sym) og har aktens styrke (FACBOSS), med vwk = flere eller færre IV-poeng.
     De åtte nye er fra den samme norrøne natta som de fire Jazz godkjente: Hati (ulven som jager månen) og Huginn (tankens ravn) i Dusk,
     Nótt (natta selv) og Hrímfaxi (nattens hest, rim fra manen) i Midnight, Draug (den rastløse døde) og Muninn (minnets ravn) i The Small Hours,
     og Sól (han som kjører sola; figuren er Orion) og Skinfaxi (dagens hest, manen lyser) på Daybreak. De to siste bærer en Mega-stein, som Dag.
     Lagene er satt etter vurderingen (facPow) til den de står ved siden av: snittet av essene og av resten er det samme (nf12, BALANSE_V2.md).
   - NATTRENERNE (NFTR, nfTrPick): en del av de vanlige kampene (NFTRP) er en nattrener med fast kjerne: to av de fire trekkes fra kjernen
     (nfCoreMon, innenfor styrken treneren ellers ville hatt), og de to andre er leie-Pokémon som før. Hver har aktene sine, og samme trener
     kommer ikke to ganger på rad i et løp (R.nts). De gamle klassene står i blandingen, så en natt har både nye og kjente fjes.
   Tallene: dev/steg7/v2/NIGHTFALL_V2.md og BALANSE_V2.md i det private repoet. */
/* «Demo v2» (huben 15.12, Jazz: «alt»): Nightfall v2 er på som standard; localStorage 'fokusdex.nf2' = '0' gir Nightfall som før (nf2Set(0, true)). */
let NF2 = 0; try { NF2 = typeof localStorage !== 'undefined' && localStorage.getItem('fokusdex.nf2') !== '0' ? 1 : 0; } catch (_) {}
const nf2 = () => NF2;
function nf2Set(v, keep) { NF2 = v ? 1 : 0; if (keep) { try { localStorage.setItem('fokusdex.nf2', NF2 ? '1' : '0'); } catch (_) {} } return NF2; }
/* NFO (v2-nfo, 15.12): motstanderlagene i Nightfall på nytt (nfoFoe og resten står ved facMon). PÅ som standard fra nfo10 (Jazz 15.12 18.30: «Ja de nye
   nightfall-motsatnderne skal slås på.»); det gamle: localStorage 'fokusdex.nfo' = '0' på enheten, eller nfoSet(0). Virker både med og uten NF2. */
let NFO = 1; try { NFO = typeof localStorage !== 'undefined' && localStorage.getItem('fokusdex.nfo') === '0' ? 0 : 1; } catch (_) {}
const nfo = () => NFO;
function nfoSet(v, keep) { NFO = v ? 1 : 0; if (keep) { try { if (NFO) localStorage.removeItem('fokusdex.nfo'); else localStorage.setItem('fokusdex.nfo', '0'); } catch (_) {} } return NFO; }
/* [navn, bilde, tittel, type, artene (de tre første kan være esset), låt, { cn, cc, ep, ace, mg, vwk }]. Plassen i WARDEN (4–11) er bildet 'nf:<plass>'. */
WARDEN.push(
  ['Hati', 'nf:4', '', 16, [473, 131, 452, 461, 471, 478, 615, 614, 584, 124, 359, 262, 319, 365], '', { cn: 'Warden of Dusk', cc: '#8fe3ff', ep: 'the Moon-Hunter', ace: 3 }],
  ['Huginn', 'nf:5', '', 2, [430, 630, 628, 178, 528, 164, 169, 561, 18, 22, 277, 97, 203], '', { cn: 'Warden of Dusk', cc: '#ff7f8e', ep: 'the Thought-Raven', ace: 3, slack: 99 }],   /* nfo0: slack, så Mandibuzz og Braviary ikke blir Vullaby og Rufflet */
  ['Nótt', 'nf:6', '', 16, [197, 468, 479, 210, 184, 430, 452, 435, 609, 122, 593, 426, 282, 36, 429], '', { cn: 'Warden of Midnight', cc: '#9b8cff', ep: 'Night Herself', ace: 3 }],
  ['Hrímfaxi', 'nf:7', '', 14, [130, 376, 260, 131, 365, 473, 395, 530, 212, 227, 437, 471, 503, 589, 615], '', { cn: 'Warden of Midnight', cc: '#cdeeff', ep: 'the Frost-Mane', ace: 3 }],
  ['Draug', 'nf:8', '', 4, [567, 142, 330, 623, 450, 526, 141, 464, 530, 472, 344, 473, 479, 348, 537], '', { cn: 'Warden of the Small Hours', cc: '#97e3a4', ep: 'the Restless', ace: 3 }],
  ['Muninn', 'nf:9', '', 13, [398, 196, 65, 178, 561, 579, 576, 475, 437, 628, 630, 169, 429, 518, 199], '', { cn: 'Warden of the Small Hours', cc: '#68d8c8', ep: 'the Memory-Raven', ace: 3 }],
  ['Sól', 'nf:10', '', 9, [6, 257, 254, 637, 555, 59, 392, 196, 398, 38, 157, 407, 78, 3], '', { cn: 'Warden of Daybreak', cc: '#ffb34d', ep: "the Sun's Driver", ace: 3, mg: 1 }],
  ['Skinfaxi', 'nf:11', '', 12, [523, 604, 310, 135, 405, 466, 596, 26, 171, 282, 184, 36, 181, 334], '', { cn: 'Warden of Daybreak', cc: '#fff0a0', ep: 'the Shining-Mane', ace: 3, mg: 1 }]);
/* NFWD = vokterne per akt (plassen i WARDEN), den første er den Jazz godkjente 11.12. nfWdAct(i) = akten (0–3) vokter i hører til.
   NFFORCE = { <akt 1–4>: <vokter> } tvinger en vokter (bare simene og sandkassa). */
const NFWD = [[0, 4, 5], [1, 6, 7], [2, 8, 9], [3, 10, 11]];
let NFFORCE = null;
const nfWdAct = i => Math.max(0, NFWD.findIndex(l => l.includes(i)));
function nfWdPick(a) {
  const l = NFWD[a - 1] || NFWD[0], f = NFFORCE && NFFORCE[a], last = S.fac && S.fac.wl ? S.fac.wl[a - 1] : -1;
  if (f != null && l.includes(+f)) return +f;
  const ok = l.filter(i => i !== last); return ok[rnd(ok.length)];
}
/* Vokteren i akt r i løpet R. Med nøkkelen: den natta trakk (R.wd, trekkes første gang den trengs), ellers aktens faste (FACBOSS[akt].wd). */
function nfWdAt(R, r) {
  const a = Math.max(1, Math.min(FACEND, r | 0)), d = facBossOf(a).wd; if (!nf2() || !R) return d;
  if (!Array.isArray(R.wd) || R.wd.length < FACEND) { const o = Array.isArray(R.wd) ? R.wd : []; R.wd = Array.from({ length: FACEND }, (_, k) => o[k] != null && POOL.warden[o[k]] ? o[k] : nfWdPick(k + 1)); }
  const f = NFFORCE && NFFORCE[a]; if (f != null && NFWD[a - 1].includes(+f)) R.wd[a - 1] = +f;
  return POOL.warden[R.wd[a - 1]] ? R.wd[a - 1] : d;
}
/* NATTRENERNE: [navn, bilde, typen de helst bruker, arena (som TCLASS), { ep: tilnavnet, a: aktene, core: kjernen }].
   Bildene: birdkeeper, rocketgrunt, plasmagrunt, galacticgrunt, fisherman, psychic og blackbelt ligger i pakken; policeman, skier, lady, hexmaniac-gen6,
   medium og gentleman hentes som de andre trenerbildene når pakken ikke har dem (tsprite). Kjernene er satt innenfor styrken til trenerne i akten. */
const NFTR = [
  ['Bird Keeper', 'birdkeeper', 2, 'night', { ep: 'Night Owl', a: [1, 2], core: [164, 441, 528, 414, 83, 277, 22] }],
  ['Policeman', 'policeman', 16, 'night', { ep: 'Night Patrol', a: [1], core: [262, 510, 432, 53, 505, 20, 162] }],
  ['Rocket Grunt', 'rocketgrunt', 3, 'night', { ep: 'Night Shift', a: [1], core: [20, 24, 89, 110, 53, 336, 169] }],
  ['Plasma Grunt', 'plasmagrunt-gen5bw2|plasmagrunt', 16, 'night', { ep: 'Shadow Agent', a: [1, 2], core: [510, 505, 569, 560, 336, 302] }],
  ['Galactic Grunt', 'galacticgrunt', 16, 'night', { ep: 'Moon Watch', a: [2], core: [432, 435, 454, 476, 437, 169] }],
  ['Fisherman', 'fisherman', 10, 'night', { ep: 'Night Fishing', a: [2], core: [171, 457, 224, 211, 119, 367, 226] }],
  ['Skier', 'skier', 14, 'night', { ep: 'Moonlit Slope', a: [2], core: [362, 87, 460, 91, 124, 614, 478] }],
  ['Lady', 'lady', 17, 'night', { ep: 'Moonlight Ball', a: [2, 3], core: [40, 301, 337, 182, 303, 358, 36] }],
  ['Psychic', 'psychic', 13, 'night', { ep: 'Sleepwalker', a: [3], core: [97, 518, 326, 203, 606, 576, 143] }],
  ['Hex Maniac', 'hexmaniac-gen6', 7, 'night', { ep: 'Witching Hour', a: [3], core: [354, 426, 593, 478, 429, 442] }],
  ['Medium', 'medium', 7, 'night', { ep: 'Séance', a: [3], core: [623, 344, 563, 477, 302, 442] }],
  ['Black Belt', 'blackbelt', 1, 'night', { ep: 'Dawn Drill', a: [4], core: [106, 107, 237, 538, 539, 62, 297, 534] }],
  ['Gentleman', 'gentleman', 9, 'night', { ep: 'Sunrise', a: [4], core: [38, 338, 334, 78, 182, 470, 136] }]];
/* nfo3: fire nattrenere til, bare med NFO (nfo: 1, nfTrPick hopper over dem), så hver akt har minst fire. Listene deres står i NFONT (ved nfoFoe). */
NFTR.push(['Jogger', 'jogger', 12, 'night', { ep: 'Morning Run', a: [4], core: [], nfo: 1 }], ['Sailor', 'sailor', 10, 'night', { ep: 'Morning Tide', a: [4], core: [], nfo: 1 }],
  ['Worker', 'worker', 8, 'night', { ep: 'Early Shift', a: [4], core: [], nfo: 1 }], ['Pokémon Breeder', 'pokemonbreeder', 17, 'night', { ep: 'Sunrise Nursery', a: [3, 4], core: [], nfo: 1 }]);
/* NFTRP = sjansen for at en vanlig kamp er en nattrener · NFTRW = hvor mye bredere vinduet rundt styrken er for kjernen enn for en trukket art (FACPH) ·
   NFTRIV = høyst så mange IV-poeng opp eller ned, så arten fra kjernen havner på styrken treneren ellers ville hatt. */
const NFTRP = 0.5, NFTRW = 6, NFTRIV = 8;
function nfTrPick(a, R) {
  if (Math.random() >= NFTRP) return -1;
  const last = R && R.nts ? R.nts[R.nts.length - 1] : -1, l = NFTR.map((_, k) => k).filter(k => NFTR[k][4].a.includes(a) && k !== last && !NFTR[k][4].nfo); if (!l.length) return -1;
  const k = l[rnd(l.length)]; if (R) R.nts = (R.nts || []).concat(k).slice(-6); return k;
}
/* Én fra kjernen til en trener (w = hvilken trener i akten, dp = som i facMon): innenfor vinduet rundt styrken en trukket art ville hatt, og med
   IV-ene flyttet mot den. null når ingen i kjernen passer (da står den trukne). */
function nfCoreMon(r, used, w, core, dp) {
  const ri = Math.max(0, Math.min(FACEND, r) - 1), wi = Math.max(0, Math.min(3, w | 0)), ivb = FACIVF[ri][wi];
  const c = FACPF[ri][wi] - (dp || 0) - FACIVP * (Math.max(0, Math.min(31, ivb + 12.5)) - 15), h = FACPH[1] + NFTRW;
  const l = core.filter(id => D(id) && !used.has(id) && Math.abs(facPow(id) - c) <= h); if (!l.length) return null;
  const wt = l.map(id => 0.5 + 0.5 * (1 - Math.abs(facPow(id) - c) / h)); let x = Math.random() * wt.reduce((s, v) => s + v, 0), id = l[l.length - 1];
  for (let k = 0; k < l.length; k++) { x -= wt[k]; if (x <= 0) { id = l[k]; break; } }
  used.add(id); if (S.fac) S.fac.fsn = (S.fac.fsn || []).concat(id).slice(-FACFSNN);
  const sh = Math.max(-NFTRIV, Math.min(NFTRIV, Math.round((c - facPow(id)) / FACIVP)));
  return facSet({ id, lv: FACLV, sh: 0, iv: facIvs(ivb + sh), ev: [0, 0, 0, 0, 0, 0], nat: rnd(25) }, 0);
}
TCL.warden = { i: 5, n: 'Warden', mons: 4, rel: 1, sk: 1, iv: 22, ev: 24, q: 2, coin: 0, xp: 0, slack: 99 };

/* Ligaen: uendelig, i runder på LAPN kamper. Kamp 1 er alltid en vanlig trener. Derfra stiger klassen for hver kamp, som oftest ett trinn (CLIMBUP),
   en sjelden gang to (CLIMBJUMP), og noen ganger blir den stående – så samme runde kan bli lettere eller tyngre enn forrige. Før finalen går det
   ikke høyere enn klasse CLIMBTOP (Evil Leader). Kamp LAPN er alltid en Champion, med en liten sjanse (SUPP) for en av de aller største i stedet:
   oftest Cynthia eller Ghetsis i Champions Edition (SPW), som har egen film, eget lag og ekstra belønning. Hvem som venter, vises ikke før introen.
   S.lad.c = klassen til den du sist slo i runden (0 ved rundestart). Så starter en ny runde med høyere nivå, større lag og bedre belønninger. */
/* De to spesielle (sp: Cynthia og Ghetsis i Champions Edition) gir i tillegg til klassens belønning: dobbelt så mange mynter, SPCANDY Rare Candy
   (rett i veska, ikke skåret ned som ligaens ellers), en Mega Stone, en shiny av sin egen signatur-Pokémon (SPSIG, i første form), en legendarisk
   til, og første gang hver av dem er slått, en Master Ball. res.sp beskriver det for resultatskjermen. Fra cg1 (Jazz 25.11) er det legendariske de gir,
   både klassens egen (rareLoot 9) og den ekstra, et raid med ett forsøk (legPrize), ikke et møte i gresset: res.sp.lr = hvor mange raid seieren ga. */
const SPSIG = { Cynthia: 443, Ghetsis: 633 }, SPCANDY = 6;
const LAPN = 8, CLIMBUP = 0.7, CLIMBJUMP = 0.12, CLIMBTOP = 7, SPW = 3;
/* Mynter og Rare Candy i ligaen målt mot klassetabellen (stilt inn sammen med Battle Frontier og cupen, så en dag i hver modus er omtrent like mye verdt
   og dagens bonus avgjør valget). */
const LGCOIN = 0.6, LGCANDY = 0.25, LGXP = 0.8;
/* Rundebonusen på mynter: litt mer for hver runde du har vunnet (før +20 % per runde opp til det dobbelte, som lot ligaen løpe fra de andre modusene). */
const lapCoin = lap => 1 + Math.min(0.5, 0.1 * (lap || 0));
const SUPP = lap => Math.min(0.25, 0.1 + 0.03 * (lap || 0));
/* Klassen (1–7) i kamp n (0-basert) når forrige kamp var klasse c0. Aldri høyere enn kampnummeret, og aldri lavere enn halve veien. */
/* Det heldige ligaforsøket (lg1, Jazz 4.12, bare eieren): S.lad.gx = { d } gitt i lagringen. Den kampdagen betaler ligaen som med dagsmålet LGXCAP,
   runden klatrer med LGXUP/LGXJUMP i stedet for CLIMBUP/CLIMBJUMP, og finalen er en Supreme Boss med sjansen LGXSUP. */
const LGXCAP = 480, LGXUP = 0.6, LGXJUMP = 0.35, LGXSUP = 0.6;
const ladGx = () => { const x = S.lad && S.lad.gx; return !!x && x.d === (S.lad.day || dayKey()); };
function climb(n, c0) {
  if (n <= 0) return 1;
  const gx = ladGx(), J = gx ? LGXJUMP : CLIMBJUMP, U = gx ? LGXUP : CLIMBUP;
  const r = Math.random(), c = (c0 || 1) + (r < J ? 2 : r < J + U ? 1 : 0);
  return Math.max(1, Math.floor((n + 1) / 2), Math.min(CLIMBTOP, n + 1, c));
}
/* Hvilken toppboss som dukker opp i Battle Frontier: oftest en leder (klasse 7), sjeldnere en mester (8), og sjeldnest de aller største (9). */
const pickUltra = lap => { const r = Math.random(), s = Math.min(0.25, 0.1 + 0.03 * (lap || 0)), c = Math.min(0.35, 0.3 + 0.01 * (lap || 0)); return r < s ? 'supreme' : r < s + c ? 'champ' : 'evilboss'; };
/* Hvor i runden kamp nummer n (0-basert) ligger: hvor langt (rd, for de vanlige trenerne og musikken), om det er finalen, og laveste nivå uansett lag. */
function rungInfo(n, lap) {
  return { n, rd: Math.min(4, Math.floor(n / 2)), boss: n > 0, final: n >= LAPN - 1, k: n <= 0 ? 'trainer' : n >= LAPN - 1 ? 'final' : 'climb', floor: Math.round(5 + n * 2.2 + 6 * (lap || 0)) };
}
/* Vanlige trenere blir bedre utover i runden: flere Pokémon, smartere spill og bedre lag. */
const trainerCls = rd => Object.assign({}, TCL.trainer, { mons: rd >= 2 ? 4 : 3, rel: 0.93 + 0.008 * rd, sk: 0.5 + 0.05 * rd, iv: 6 + 2 * rd, q: rd >= 1 ? 1 : 0, coin: 60 + 12 * rd, xp: 1 + 0.04 * rd });
/* Lagene vokser med rundene (høyst seks). */
const teamSize = (st, lap) => Math.min(6, st.mons + (lap >= 3 ? 2 : lap >= 1 ? 1 : 0));

/* Belønninger følger fokustiden den dagen kampene ble åpnet, målt mot dagsmålet ditt (S.cap, det samme som taket før laget blir slitent):
   ×0,5 uten studering og full uttelling når målet er nådd. Et høyere mål gir en høyere topp (4 t: ×2,0 · 6 t: ×2,5 · 8 t: ×3,0), så det lønner seg
   å sette målet der du faktisk vil ligge – men bare hvis du når det. XP svinger mindre. Kampene er hovedkilden til mynter, så dette er
   den viktigste premien for å studere: samme seier betaler fem ganger så mye på en dag der målet er nådd som på en dag uten studering. */
/* Med arbeidsdager kommer kreditten for arbeid og studier etter jobb i tillegg (day.b). */
const ladMin = () => { const d = S.log[S.lad.day || dayKey()] || {}; return (d.m || 0) + (d.b || 0); };
const goalMin = () => Math.max(60, S.cap || 360);
const topFor = c => Math.round((1 + Math.max(60, c) / 240) * exf() * 10) / 10;
const goalTop = () => topFor(goalMin());
const goalPart = () => Math.min(1, ladMin() / goalMin());
const studyMult = () => Math.round((0.5 + goalPart() * (goalTop() - 0.5)) * 10) / 10;
/* XP og Rare Candy fra kampene følger også fokustiden, fra ×0,7 uten studering til ×1,3 når dagsmålet er nådd (før 0,8–1,2 for XP, og ikke i det
   hele tatt for Rare Candy): da skiller studietiden mer på hvor fort laget vokser. candyRoll(x) = antall Rare Candy når satsen er x. */
const xpMult = () => (0.7 + goalPart() * 0.6) * exf() * ngMult();   /* uka2: semesterstjernene */
const candyRoll = x => { const y = x * xpMult() * (diff().candy || 1); return Math.floor(y) + (Math.random() < y - Math.floor(y) ? 1 : 0); };
/* Dagens første seier gir doble mynter (S.lad.fw = dagen den er brukt). */
const firstWin = () => S.lad.fw !== (S.lad.day || dayKey());
const ladLost = () => !!S.lad.lost && S.lad.lost === (S.lad.day || dayKey());
/* Én runde per ligadag: er runden vunnet i dag, er ligaen ferdig til neste ligadag. */
const ladDone = () => !!S.lad.lapd && S.lad.lapd === (S.lad.day || dayKey());
/* Kampene åpnes først når dagen har OPENMIN minutter fokus (før holdt det å starte og stoppe en økt). openNeed = minutter som mangler. */
const openNeed = () => dayKey() === FRI.d ? 0 : Math.max(0, OPENMIN - todayMin());   /* fredagen 11.12: kampene (ekspedisjonen) åpnes uten studiekravet */
/* Forsøk per dag: i ligaen avslutter et tap hele runden (LIVES; Easy tåler ett tap), Frontier tåler to løp (FACLIVES; tre fra 16.11 til steg 1b.6, mens den var for tung tidlig), turneringen er én cup og
   raidet ett forsøk. Taper du i ligaen, starter du på kamp 1 neste ligadag: det er ingen omkamp mot den som slo deg. */
/* Veska: så mange gjenstander kan brukes per kamp. Ellers kunne nok Revive vinne enhver kamp. */
const BAGN = 3, bagN = () => diff().bag;
const LIVES = 1, ladFails = () => { const t = S.lad.tries, d = S.lad.day || dayKey(); return t && t.d === d ? t.n : 0; };
const FACLIVES = 2, facFails = () => { const t = S.fac.tries, d = S.lad.day || dayKey(); return t && t.d === d ? t.n : 0; };
/* Kampdagen kan også stenges uten kamper: «Not today» (S.lad.skip) eller en godtatt simulering (S.lad.simd). Mens en simulering venter på svar
   (simPending), står kampene stille. dayDone = alt som kan spilles denne kampdagen, er spilt, simulert eller hoppet over. */
const dayShut = () => !!S.lad.day && (S.lad.skip === S.lad.day || S.lad.simd === S.lad.day);
const simPending = () => S.sim && S.lad.day && S.sim.day === S.lad.day ? S.sim : null;
const dayStop = () => dayShut() || !!simPending();
const ladderOpen = () => !!S.lad.day && !dayStop() && !ladLost() && !ladDone() && modeOn('league');
/* Stengt når dagens tap har nådd taket. Tapene telles på nytt, så et høyere tak gir et nytt forsøk samme dag. */
const facLost = () => !!S.fac.lost && S.fac.lost === (S.lad.day || dayKey()) && facFails() >= facLives();
const facOpen = () => !!S.lad.day && !dayStop() && !facLost() && modeOn('factory');
/* Dagens bonus: datoen avgjør hvilken av de tre modusene som gir ekstra, likt for alle som spiller. Bonusen er DAYCOIN ganger mynter
   (i tillegg litt mer XP i ligaen og litt mer flaks i Frontier, som før). */
/* pw1 (Jazz 9.12: «kun frontier og liga foreløpig»): World Tournament er av for spillerne (PWTOFF); eieren har den i Sandbox (show.js). PWTOFF = 0 slår den på. */
const PWTOFF = 1;
const MODES = PWTOFF ? ['league', 'factory'] : ['league', 'factory', 'pwt'], MODEN = { league: 'Trainer League', factory: 'Nightfall', pwt: 'World Tournament', week: 'Expedition' }, DAYCOIN = 1.5;
function dayBoost() {
  if (ukaOn()) return ukaBoost();   /* uka1: bonusen er regnet inn i dagens modus */
  /* Dagene går i bolker på tre, og i hver bolk har hver modus bonusen én gang, i en rekkefølge som skifter fra bolk til bolk.
     (Før fulgte den en enkel sum av datoen, og da ble bonusen stående på samme modus i opptil åtte dager.) */
  const d = S.lad.day || dayKey(), q = d.split('-').map(Number); let n = Math.round(Date.UTC(q[0], q[1] - 1, q[2]) / 864e5);
  /* S.dbx = { d: kampdagen, k: modus }: bonusen er byttet for den ene dagen i denne lagringen (gis for hånd, som fac.xb). */
  if (S.dbx && S.dbx.d === d && MODES.includes(S.dbx.k)) return { mode: S.dbx.k, m: 1.5, xp: 1.3, c: DAYCOIN };
  if (d === LGDAY) return { mode: 'league', m: 1.5, xp: 1.3, c: DAYCOIN };   /* lg9: ligadagen */
  if (!isFinite(n)) { n = 7; for (let i = 0; i < d.length; i++) n = (n * 31 + d.charCodeAt(i)) >>> 0; }
  if (MODES.length < 3) return { mode: MODES[((n % 2) + 2) % 2], m: 1.5, xp: 1.3, c: DAYCOIN };   /* pw1: to moduser, annenhver dag */
  let h = Math.imul(Math.floor(n / 3) + 0x9e3779b9, 0x85ebca6b) >>> 0; h = (h ^ (h >>> 15)) >>> 0; h = Math.imul(h, 0xc2b2ae35) >>> 0; h = (h ^ (h >>> 13)) >>> 0;
  const perm = [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]][h % 6];
  return { mode: MODES[perm[((n % 3) + 3) % 3]], m: 1.5, xp: 1.3, c: DAYCOIN };
}
/* ---------- Dagens modus ----------
   Når kampene åpnes («Done for today»), velger du MODESN av de tre modusene for den kampdagen. De andre er stengt til neste kampdag.
   S.mode = { day, ks } gjelder kampdagen day. Valget kan ikke gjøres om, heller ikke ved å starte en ny økt og åpne kampene igjen samme dag.
   Dagens special event trekkes i det første modus velges, blant dem som gir noe i den modusen (EVMODE). */
const MODESN = 1;
/* LIGADAGEN (lg9, Jazz 8.12 kl. 23.2x: «Sett sånn at alle får liga på neste dag nå.»): v131 kom først kl. 23.12 den 8.12, da datoen ga ligaen. Kampdagen LGDAY
   gir ligaen som dagens bonus (dayBoost), og ligaen er åpen for alle den dagen i tillegg til modusen de velger (modeOn, som gaven lg2), uten lg1 sine ekstra
   premier. S.dbx går foran. Velgeren og «Today» viser det (lgOpen). */
const LGDAY = '2026-12-09', lgOpen = () => !!S.lad.day && (S.lad.day === LGDAY || friOn());
/* FREDAGSGAVEN 11.12 (Jazz: «må kose seg i dag, det er fredag!!!»): når ekspedisjonen er ferdig i dag, teller dagen som 6 timer studert (med belønningene,
   som en vanlig økt: grant) og ligaen er åpen i kveld i tillegg (lgOpen). Arket om gaven (friSheet i ui.js) kommer når du går ut av ekspedisjonen.
   S.fri = { k, d, n: arket er ikke vist, add, xp, c, e }. JZ: Jazz glemte å logge 1 t 30 min 11.12; gis én gang til eieren (isAdmin). */
const FRI = { k: 'f1211', d: '2026-12-11', min: 360 }, JZ = { k: 'j1211', d: '2026-12-11', min: 90 };
const friOn = () => !!S.fri && S.fri.k === FRI.k && !!S.lad.day && S.fri.d === S.lad.day;
const friBusy = () => !!S.timer || (typeof SBX !== 'undefined' && !!SBX) || (typeof BT !== 'undefined' && !!BT.B);
function friFag() { const fs = Object.keys(S.fag || {}); return (S.last && S.last.fag && (!fs.length || S.fag[S.last.fag]) ? S.last.fag : null) || fs.find(k => isSubj(k)) || fs[0] || null; }
function friGrant(min) {
  const fag = friFag(), k = dayKey();
  if (fag) return grant(fag, min, true, min, { t: Date.now() - min * 60000 });
  const d = S.log[k] || (S.log[k] = { m: 0, s: 0, f: {} }); d.m = (d.m || 0) + min; save(true); return { xp: 0, coins: 0, enc: 0 };
}
function jzCheck() {
  if (!S.started || S.jz === JZ.k || dayKey() !== JZ.d || friBusy() || typeof isAdmin !== 'function' || !isAdmin()) return false;
  S.jz = JZ.k; const R = friGrant(JZ.min); S.jzr = { xp: R.xp, c: R.coins, e: R.enc }; save(true); return true;
}
function friCheck() {
  if (!S.started || !S.party.length || dayKey() !== FRI.d || (S.fri && S.fri.k === FRI.k) || friBusy() || typeof wkSt !== 'function') return false;
  const W = wkSt(); if (!W || W.run || !W.last || W.last.d !== FRI.d) return false;
  const k = dayKey(), add = Math.max(0, FRI.min - ((S.log[k] || {}).m || 0)), R = add > 0 ? friGrant(add) : { xp: 0, coins: 0, enc: 0 };
  /* Jazz 11.12: «liga skal tilbake på null etter expedition»: kvelden i ligaen starter på første kamp, også for den som spilte ligaen før ekspedisjonen i dag. */
  const L = S.lad; if (L) { L.n = 0; L.next = null; delete L.fork; if (L.lost === k) L.lost = ''; if (L.tries && L.tries.d === k) delete L.tries; }
  S.fri = { k: FRI.k, d: k, n: 1, add, xp: R.xp, c: R.coins, e: R.enc }; save(true); return true;
}
/* Fredagen 11.12 (Jazz: «Sikre at alle må ta expedition i dag»): så lenge ekspedisjonen står åpen (wkOffer), er den dagens eneste modus, og et annet valg
   som alt var tatt, byttes ut. Når den er ferdig, åpner fredagsgaven (friCheck) ligaen med 6 timer studert. */
const friLock = () => (S.lad.day === FRI.d || (ukaOn() && !!S.lad.day && ukaK(S.lad.day).lock === 'week')) && typeof wkOffer === 'function' && !!wkOffer();   /* uka1: hver fredag */
const modeSt = () => { const d = S.lad.day; if (d && (!S.mode || S.mode.day !== d)) S.mode = { day: d, ks: [] }; const M = S.mode && S.mode.day === d ? S.mode : { day: d, ks: [] };
  if (M === S.mode && d === FRI.d && (M.ks.length !== 1 || M.ks[0] !== 'week') && friLock()) M.ks = ['week'];
  if (M === S.mode && d && ukaOn()) ukaFix(M);   /* uka1 */
  return M; };
const modeOn = k => !!S.lad.day && (friLock() ? k === 'week' : true) && (MODESN >= MODES.length || modeSt().ks.includes(k) || (k === 'league' && (ladGx() || lgOpen())));   /* lg2: gaven åpner ligaen; lg9: ligadagen */   /* lg2: gaven åpner ligaen */
const modePicks = () => !S.lad.day || MODESN >= MODES.length ? 0 : ukaOn() ? (modeSt(), ukaK().pick ? 1 : 0) : Math.max(0, MODESN - modeSt().ks.length);
function modePick(k) {
  /* Ekspedisjonen (week.js) er et fjerde valg på dager den står åpen. Den har ingen special event: uka er lik for alle. */
  const M = modeSt(), wk = k === 'week' && typeof wkOffer === 'function' && !!wkOffer(), gy = k === 'gym' && typeof gd2 === 'function' && !!gd2(); if (k !== 'week' && friLock()) return false; if (ukaOn()) return !!S.lad.day && ukaPick(M, k); if (!S.lad.day || !(MODES.includes(k) || wk || gy) || M.ks.includes(k) || M.ks.length >= MODESN) return false;   /* gd1: Gym Leader */
  M.ks.push(k); if (!wk && !gy) evRoll(k); stamp(); save(); return true;
}
/* Myntgangeren i en modus akkurat nå: studiebonusen, dagens event og dagens bonusmodus. */
/* Fredagen 11.12 (Jazz): ligaen betaler med dagens bonus (DAYCOIN) for alle utenom eieren og vennen med lagringsrepo på egen konto (de får vanlig). */
const friLg = () => (S.lad.day || dayKey()) === FRI.d && !(typeof isAdmin === 'function' && isAdmin()) && !(GH && GH.ok && !ADMIN.includes(String(GH.repo || '').split('/')[0].trim().toLowerCase()));
const smFor = k => Math.round((k === 'league' && ladGx() ? Math.max(studyMult(), topFor(LGXCAP)) : studyMult()) * evCoin() * (dayBoost().mode === k || (k === 'league' && friLg()) || ukaBo(k) ? DAYCOIN : 1) * ngMult() * pgCm() * 10) / 10;

/* ---------- UKA (v2, uka1; dev/steg7/v2/uka.md): én modus per dag ----------
   Jazz 14.12: «Hver dag må man ta den valgte gamemodusen, ekstra belønning er allerede kalkulert så man blir tvingt til å rotere. Hver fredag etter
   ekspedisjon (kan ikke velge noe annet før denne er spilt på fredag), får man alltid mulighet til å velge selv hvilken som helst game modus man ønsker -
   dette låses opp etter eksepidosjonen, og er ikke synlig før ekspedisjon er fullført.»
   ROTASJONEN (UKAP, søndag = 0): man liga · tir Nightfall · ons Gym Leader · tor liga · fre ekspedisjonen, så fritt valg · lør Nightfall · søn Gym Leader.
   DAGEN er kampdagen (S.lad.day), eller i dag før kampene er åpnet, i lokal tid som dayKey. Ukedagen regnes av datoen alene (ukaDow), så tidssonen og
     sommertida aldri flytter den. Kampene fra i går står åpne til neste økt starter (dayOld), og da gjelder gårsdagens modus også etter midnatt.
   BONUSEN ER REGNET INN (GYM_LEADER.md, «Rotasjonen»): dagens bonus (×DAYCOIN mynter, ×1,3 XP i ligaen, mer flaks i Nightfall) gjelder alltid modusen
     som spilles i dag, også det frie valget (ukaBo, ukaBoost). Den går ikke lenger på omgang (dayBoost).
   FREDAG: ekspedisjonen er det eneste til den er ferdig (friLock). Så kommer det frie valget, som ikke vises før. Er ekspedisjonen ikke låst opp ennå
     (WKDAY studiedager) eller uten billetter, er fredag fritt valg med en gang. LØRDAG: Nightfall. En ekspedisjon som ikke ble tatt fredag, står åpen
     lørdag som før (vinduet er fredag og lørdag), ved siden av dagens modus, så billettene ikke går tapt.
   RESERVEN: Gym Leader finnes ikke ennå. Til den kommer (gymOn() fra v2-plan, med 'gym' i MODES og MODEN), er onsdag og søndag fritt valg, og linja
     sier det («Your pick», og «soon» i uka).
   DEN FØRSTE KAMPDAGEN (reisen, før første kamp, S.jx.b): ligaen med «Start here», som før. Den står hele den dagen (S.mode.f1).
   todayMode(d) gir det skjermen trenger, én kilde for forsiden og kveldsbyen. NØKKELEN ukaOn(): på som standard fra «Demo v2» (huben 15.12); localStorage
   'fokusdex.uka' = '0' (ukaSet(0, 1)) gir dagene som før; ?uka=1 i adressen slår den på uansett. «Start fresh» (NG+) har sin egen nøkkel (ngfOn i uka.js) og står av. */
const UKAV = 0, UKAP = ['gym', 'league', 'factory', 'gym', 'league', 'week', 'factory'];
let UKA = UKAV; try { if (!UKA) UKA = (typeof localStorage !== 'undefined' && localStorage.getItem('fokusdex.uka') !== '0') || (typeof location !== 'undefined' && /[?&]uka=1(&|$)/.test(location.search || '')) ? 1 : 0; } catch (_) {}
const ukaOn = () => !!UKA;
function ukaSet(v, keep) { UKA = v ? 1 : 0; if (keep) try { localStorage.setItem('fokusdex.uka', UKA ? '1' : '0'); } catch (_) {} return UKA; }
/* Ukedagen til datoen d ('2026-12-18'): 0 = søndag … 6 = lørdag, regnet av kalenderen alene (ingen tidssone). */
const ukaDow = d => { const q = String(d || '').split('-').map(Number), t = Date.UTC(q[0], q[1] - 1, q[2]); return isFinite(t) ? new Date(t).getUTCDay() : new Date().getDay(); };
const ukaAdd = (d, n) => { const q = String(d).split('-').map(Number), t = new Date(Date.UTC(q[0], q[1] - 1, q[2] + n)); return `${t.getUTCFullYear()}-${pad2(t.getUTCMonth() + 1)}-${pad2(t.getUTCDate())}`; };
const ukaGym = () => typeof gymOn === 'function' && !!gymOn() && (MODES.includes('gym') || (typeof gd2 === 'function' && !!gd2()));   /* gdwk: Gym Leader (gd2) står ikke i MODES */
/* Fredagens ekspedisjon på kampdagen d: 'open' (kan startes, eller et løp står), 'done' (ukas løp er spilt), '' (ikke låst opp, eller ingen billetter). */
function ukaWk(d) {
  if (typeof wkOn !== 'function' || !d || !wkOn()) return '';
  const r = wkRunWeek(d); if (r == null) return '';
  const W = wkSettle(); if (W.run && W.run.w === r) return 'open'; if (W.w === r) return 'done';
  return wkTix(r) > 0 ? 'open' : '';
}
/* Regelen for dagen d: { d, dow, base: modusen i rotasjonen, k: modusen som spilles ('' til det frie valget er tatt), lock: 'week' når fredagens
   ekspedisjon står først, free: fritt valg, pick: valget venter, soon: 'gym' når reserven gjelder, first: den første kampdagen, wk: ekspedisjonen }. */
function ukaK(d) {
  d = d || (S.lad && S.lad.day) || dayKey();
  const dow = ukaDow(d), base = UKAP[dow], M = S.mode && S.mode.day === d ? S.mode : null, T = { d, dow, base, k: base, lock: '', free: 0, pick: 0, soon: '', first: 0, wk: '' };
  if ((M && M.f1) || (!(M && M.ks.length) && typeof jOn === 'function' && jOn() && !(S.jx || {}).b)) { T.k = 'league'; T.first = 1; return T; }
  if (base === 'gym' && !ukaGym()) { T.k = ''; T.free = 1; T.soon = 'gym'; }
  if (base === 'week') { T.wk = ukaWk(d); if (T.wk === 'open') T.lock = 'week'; else { T.k = ''; T.free = 1; } }
  if (T.free) { const p = M ? M.ks.find(x => x !== 'week' && MODES.includes(x)) : ''; if (p) T.k = p; else T.pick = 1; }
  return T;
}
/* Skriver dagens regel inn i S.mode, som resten av appen leser (modeOn, modePicks, ligaen, Frontier): den tildelte modusen, fredagens ekspedisjon
   alene, og lørdagens ekspedisjon i tillegg når den står åpen. Et fritt valg som er tatt, står. Dagens event trekkes når modusen tildeles (som ved et valg). */
function ukaFix(M) {
  const T = ukaK(M.day);
  if (T.lock === 'week') { if (M.ks.length !== 1 || M.ks[0] !== 'week') M.ks = ['week']; return; }
  if (T.free) return;
  const ks = [T.k]; if (T.dow === 6 && typeof wkOffer === 'function' && wkOffer()) ks.push('week');
  if (M.ks.join() !== ks.join()) M.ks = ks;
  if (T.first) M.f1 = 1;
  if (EVMODE[T.k]) evRoll(T.k);
}
/* Det frie valget (fredag etter ekspedisjonen, og reservedagene): én modus, som så er dagens. */
function ukaPick(M, k) {
  const T = ukaK(M.day);
  if (!T.pick || !MODES.includes(k) || M.ks.includes(k)) return false;
  M.ks.push(k); evRoll(k); stamp(); save(); return true;
}
/* Dagens bonus gjelder modusen som spilles i dag (og alle valgene mens det frie valget venter). */
const ukaBo = k => { if (!ukaOn()) return false; const T = ukaK(); return T.k === k || (!!T.pick && MODES.includes(k)); };
const ukaBoost = () => ({ mode: ukaK().k || '', m: 1.5, xp: 1.3, c: DAYCOIN });
/* Kan modusen k spilles nå (kampdagen er åpen)? */
const ukaPlay = k => k === 'league' ? ladderOpen() : k === 'factory' ? facOpen() : k === 'pwt' ? pwtOpen() : k === 'week' ? !!(typeof wkOffer === 'function' && wkOffer()) : k === 'gym' ? (typeof gymOpen === 'function' ? !!gymOpen() : modeOn('gym')) : false;
/* Myntgangeren for en dag som ikke er åpnet ennå: fokusen den dagen, dagens bonus og stjernene (som smFor når dagen er åpnet). */
const ukaSm = d => { const L = (S.log || {})[d] || {}, part = Math.min(1, ((L.m || 0) + (L.b || 0)) / goalMin()); return Math.round((0.5 + part * (goalTop() - 0.5)) * DAYCOIN * ngMult() * pgCm() * 10) / 10; };
const UKAGO = { league: 'bpre', factory: 'fenter', pwt: 'wenter', week: 'wkisle', gym: 'gymgo' };
/* DAGENS MODUS, én kilde for forsiden og kveldsbyen. d = dagen (standard: kampene som står åpne, ellers i dag). Gir ukaK(d), og i tillegg
   n = navnet («Your pick» mens valget venter), x = myntgangeren linja viser (smFor med dagens bonus og stjernene, eller wkSm for ekspedisjonen),
   open = kampene er åpnet den dagen, shut = dagen er stengt («Not today», en simulering), done = dagens modus er spilt ferdig, go = handlingen bak «Go»
   (data-a: bdone åpner kampene, mopen det frie valget, ellers modusens egen; '' når det ikke er noe å trykke på),
   next = { d, k, n } for i morgen, og week = de sju dagene fra mandag (ukaWeek). */
function todayMode(d) {
  if (!d) d = S.lad && S.lad.day && typeof dayOld === 'function' && dayOld() && !dayDone() ? S.lad.day : dayKey();
  const T = ukaK(d), open = !!S.lad.day && S.lad.day === d;
  T.n = T.k ? MODEN[T.k] || T.k : 'Your pick';
  T.x = T.k === 'week' ? (typeof wkSm === 'function' ? wkSm() : 1) : open ? (T.k ? smFor(T.k) : Math.max(...MODES.map(smFor))) : ukaSm(d);
  T.shut = open && dayStop(); T.open = open && !T.shut;
  T.done = T.open && !!T.k && !T.pick && !ukaPlay(T.k);
  const dn = typeof dayOpenQ === 'function' ? dayOpenQ() : S.dn === dayKey();
  T.go = !open ? (dn && d === dayKey() && S.party.length ? 'bdone' : '') : T.done || T.shut ? '' : T.pick ? 'mopen' : UKAGO[T.k] || '';
  const nd = ukaAdd(d, 1), nk = UKAP[ukaDow(nd)];
  T.next = { d: nd, k: nk, n: nk === 'gym' && !ukaGym() ? 'Your pick' : MODEN[nk] || nk };
  T.week = ukaWeek(d);
  return T;
}
/* Uka rundt dagen d, fra mandag til søndag: { d, dow, k (rotasjonen), n, on (dagen d), soon (reserven), past }. */
function ukaWeek(d) {
  d = d || dayKey(); const mon = ukaAdd(d, -((ukaDow(d) + 6) % 7));
  return Array.from({ length: 7 }, (_, i) => { const x = ukaAdd(mon, i), k = UKAP[ukaDow(x)], soon = k === 'gym' && !ukaGym(); return { d: x, dow: ukaDow(x), k, n: MODEN[k] || k, on: x === d, soon: soon ? 1 : 0, past: x < d ? 1 : 0 }; });
}

/* ---------- Kampen som er i gang ----------
   Når en kamp starter, står den i lagringen (S.live = { m: modus, d: kampdag, dev: enheten, at, u: sjelden boss }), og selve kampen lagres på enheten
   etter hver runde (LIVEK). Lukkes appen, fortsetter kampen der den var neste gang. Finnes ikke kampen på enheten lenger, teller den som tapt
   (liveLoss). En kamp som er i gang på en annen enhet, må gjøres ferdig der eller gis opp her. Demokamper lagres ikke. */
const LIVEK = 'fokusdex.live';
const liveMine = () => !!S.live && S.live.dev === devId();
function liveBegin(B) {
  if (!B || B.mode === 'lab' || SBX) return;
  S.live = { m: B.mode, d: B.mode === 'raid' ? dayKey() : (S.lad.day || dayKey()), dev: devId(), at: Date.now(), u: B.tr && B.tr.ultra ? 1 : 0, n: B.tr ? B.tr.n : '' };
  if (B.pkr) S.live.pkr = B.pkr;   /* et pakke-raid (pa1): forsøket er alt brukt (praidUse), og et tap rører ikke det vanlige raidet */
  lockMark(B.mode);
  stamp(); liveSave(B); save();
}
function liveSave(B) { if (!B || B.mode === 'lab' || SBX || !liveMine()) return; try { localStorage.setItem(LIVEK, JSON.stringify({ v: 1, at: S.live.at, B: battleSnap(B) })); } catch (_) {} }
function liveEnd() { if (SBX) { delete S.live; return; } if (S.live) { delete S.live; stamp(); } try { localStorage.removeItem(LIVEK); } catch (_) {} }
/* LÅSEN UNDER ET LØP (steg 1b.7, Jazz 14.11): «Man skal ikke kunne endre lag eller lvl opp pokemonene underveis etter du har startet en av
   game modusene … fordi da kan man se motstanderens lag og lvl opp, og det er juks.» runLock() gir modusen som låser ('league', 'factory'
   eller 'pwt'), eller '' når alt er åpent. Låsen står fra FØRSTE KAMP i løpet på denne kampdagen til løpet er over:
     ligaen     fra første kamp i dag til runden er tapt eller klar (S.lad.lk = kampdagen)
     Frontier   fra første kamp i dag til løpet er tapt eller vunnet (S.fac.run.lk = kampdagen; et nytt løp er åpent til sin første kamp)
     turneringen fra første runde til du er ute eller har vunnet (S.pwt.run.lk)
   Den slipper også når kampdagen er over: en ny økt (startTimer nuller S.lad.day), «Not today» eller en godtatt simulering. Før første
   kamp og etter løpet er alt åpent, så laget kan stilles etter den første motstanderen, men ikke etter de neste.
   LÅST: hvem som er på laget og hvem som er partner, Rare Candy, trening (EV, Hyper Training), utvikling, det de holder, Mega-steinen,
   formen, angrepene (valget, lærerne og egg-angrepene) og vanskelighetsgraden. game.js spør locked() i hver av dem, og ui.js stopper
   trykket med en forklaring (LOCKA, lockMsg). SOM FØR: hvem som leder i hver kamp, XP-en laget får av kampene (og angrepet et nytt nivå
   tilbyr), byttet en boss tilbyr, og fangst (den nye går i boksen mens laget er låst). Raid låser ikke, og Sandbox er unntatt. */
function lockMark(mode) {
  const d = S.lad.day || dayKey();
  if (mode === 'league') S.lad.lk = d; else if (mode === 'fac' && S.fac.run) S.fac.run.lk = d; else if (mode === 'pwt' && S.pwt && S.pwt.run) S.pwt.run.lk = d; else if (mode === 'wk' && S.wk && S.wk.run) S.wk.run.lk = d;
}
function runLock() {
  if (SBX || SIMRUN) return '';
  const lm = S.live && S.live.m;
  if (lm === 'league' || lm === 'pwt') return lm;
  if (lm === 'fac') return 'factory';
  if (lm === 'wk') return 'week';
  if (lm === 'gd') return 'gym';   /* gd2 */
  const d = S.lad.day; if (!d || dayShut()) return '';
  if (S.lad.lk === d && !ladLost() && !ladDone()) return 'league';
  if (S.fac.run && S.fac.run.lk === d) return 'factory';
  const P = S.pwt && S.pwt.run; if (P && P.lk && P.day === d) return 'pwt';
  if (S.wk && S.wk.run && S.wk.run.lk === d) return 'week';
  if (S.gd && S.gd.run && S.gd.run.lk === d && typeof gd2 === 'function' && gd2()) return 'gym';   /* gd2: Gym Leader, til forsøket er over */
  return '';
}
/* Én linje til spilleren: hva som låser, og når det åpnes igjen. full = 1: også hva som er låst (banneret i Team og under Settings). */
const LOCKTXT = {
  league: ['Locked during your League lap.', 'It opens when the lap is won or lost.'],
  factory: ['Locked during your Nightfall run.', 'It opens when the run is over.'],
  pwt: ['Locked during the cup.', 'It opens when you are out or have won it.'],
  week: ['Locked during your expedition.', 'It opens when the expedition is over.'],
  gym: ['Locked during your Gym defense.', 'It opens when the defense is over.']
};
function lockMsg(full) {
  const k = runLock(); if (!k) return '';
  const t = LOCKTXT[k];
  return tl(t[0]) + ' ' + (full ? tl('Your team, its levels, training, items, moves and the difficulty stay as they were at the first battle.') + ' ' : '') + tl(t[1]);
}
/* Kampen som ble forlatt, hvis den finnes på denne enheten og hører til merket i lagringen. */
function liveLoad() {
  if (!liveMine()) return null;
  try { const o = JSON.parse(localStorage.getItem(LIVEK) || 'null'); if (!o || o.v !== 1 || o.at !== S.live.at || !o.B || !Array.isArray(o.B.me) || !o.B.me.length) return null; return battleRestore(o.B); } catch (_) { return null; }
}
/* Kampen kan ikke gjøres ferdig (den finnes ikke på enheten, eller den gis opp fra en annen enhet): den teller som tapt, uten XP. */
function liveLoss() {
  const L = S.live; if (!L) return '';
  delete S.live; try { localStorage.removeItem(LIVEK); } catch (_) {}
  const d = L.d || S.lad.day || dayKey(), used = t => (t && t.d === d ? t.n : 0) + 1; let what = 'battle';
  if (L.m === 'league') {
    ladLose(d); what = 'League battle';
  } else if (L.m === 'fac') {
    const R = S.fac.run, n = used(S.fac.tries); if (R) S.fac.best = Math.max(S.fac.best || 0, R.streak || 0); S.fac.tries = { d, n }; if (n >= facLives()) S.fac.lost = d; facSecond(d, R ? R.round : 1); S.fac.run = null; what = 'Nightfall run';
  } else if (L.m === 'pwt') { pwt().run = null; what = 'cup';
  } else if (L.m === 'wk') { if (typeof wkEnd === 'function') wkEnd('lost'); what = 'expedition battle';
  } else if (L.m === 'gd') { if (typeof gdLose === 'function') gdLose(d); what = 'Gym defense';   /* gd1 */
  } else if (L.m === 'raid') {
    const R = L.pkr ? null : S.raid; what = 'raid';
    if (R) { R.day = dayKey(); R.tries = (R.tries || 0) + 1; R.told = 1; if (R.tries >= raidTries(R)) raidGone(); }
  }
  stamp(); save();
  return what;
}

/* ---------- Special events ----------
   Noen kampdager er spesielle. Hva som skjer, avgjøres i det kampene åpnes («Done for today») og vises ikke før da. Alt er fordeler: ingen event
   gjør noe vanskeligere, og en dag uten event er en helt vanlig dag. Dagene telles i kampdager, ikke i kalenderdager, så en dag uten studering
   bruker ikke opp noe. S.evt = { day, k, ty, stars } gjelder kampdagen day (k = '' når dagen er vanlig), S.evg = kampdager siden sist.
   surge:  høyst SURGEN av dine som har en Mega-form, starter kampen i den (uten ring og stein). Du velger hvem (S.evt.mg = u-ene deres);
           uten valg er det de første på laget som har en form. Leide Pokémon i Frontier: de SURGEN første på laget.
           Ikke i raid og pakke-raid (S2, 30.11): der starter laget som vanlig (evApply). De andre eventene gjelder i raid som før.
   type:   dagens type får +15 % i alle verdier, og møtene du vinner er oftere av den typen.
   stars:  tre av dine egne som ikke står på laget, står i rampelyset: de kjemper på lagets nivå med +20 % i alle verdier.
   little: de som ennå kan utvikle seg, får +35 % i alle verdier.
   gold:   alle kamper gir 1,5 ganger så mange mynter. wind: ett forsøk til i ligaen og ett løp til i Frontier.
   lucky:  fem ganger så stor sjanse for shiny på alt du vinner eller åpner, og hver boss gir ett møte ekstra. camp: trening koster 40 % mindre. */
const EVENTS = {
  surge: { n: 'Mega Surge', c: '#b9a5e8', c2: '#7fd4f5', ic: 'M', s: 'Three Mega forms for free', d: 'Three of your Pokémon that have a Mega form start each battle Mega Evolved today, and you choose which three. No ring and no stones needed, and your own Mega is still yours to use. Not in raids: there your team starts as usual.' },
  type: { n: 'Festival', c: '#a6c59c', c2: '#e3c577', ic: '✦', s: '+15 % in every stat', d: '' },
  stars: { n: 'Spotlight', c: '#e3c577', c2: '#f1ede6', ic: '★', s: 'Three of yours shine', d: "Three Pokémon from your box are in the spotlight. Put them on the team: they fight at your team's level with +20 % in every stat, and keep the XP they earn." },
  little: { n: 'Little League', c: '#a6c59c', c2: '#7fa8e6', ic: '◔', s: '+35 % for the small ones', d: 'Your Pokémon that can still evolve get +35 % in every stat today.' },
  gold: { n: 'Gold Rush', c: '#e3c577', c2: '#d98f7e', ic: '◎', s: 'Coins ×1.5', d: 'Every battle pays one and a half times the coins today, raids included.' },
  wind: { n: 'Second Wind', c: '#7fa8e6', c2: '#a6c59c', ic: '↻', s: 'One more attempt', d: 'One more attempt in the League and one more run in Nightfall today.' },
  lucky: { n: 'Lucky Day', c: '#e3a8cb', c2: '#e3c577', ic: '✧', s: 'Shiny odds ×5', d: 'Shiny odds are five times as high on every encounter you win or open today, and every boss gives one encounter more.' },
  camp: { n: 'Training Camp', c: '#d98f7e', c2: '#e3c577', ic: '▲', s: 'Training −40 %', d: 'Training points and Hyper Training cost 40 % less today.' }
};
const EVGAP = [0, 0.35, 0.65, 1], EVSTAT = { type: 1.15, stars: 1.2, little: 1.35 }, EVCOIN = 1.5, EVSHINY = 5, EVCAMP = 0.6, SURGEN = 3;
const evNow = () => { const e = S.evt; return e && e.k && EVENTS[e.k] && !!S.lad.day && e.day === S.lad.day ? e : null; };
const evIs = k => { const e = evNow(); return !!e && e.k === k; };
const evCoin = () => evIs('gold') ? EVCOIN : 1, evShiny = () => evIs('lucky') ? EVSHINY : 1, evPrice = () => evIs('camp') ? EVCAMP : 1;
const evSm = () => Math.round(studyMult() * evCoin() * ngMult() * pgCm() * 10) / 10;
/* Ekstra forsøk i Frontier i dag, gitt i lagringen (S.fac.xb = { d, n }; Jazz 16.11). carry rører det ikke, så det overlever en ny lagring. */
/* Ekstra forsøk i Frontier til alle en bestemt kampdag (Jazz 16.11: «Ett forsøk til hos begge»). Går ut av seg selv dagen etter. */
const FACGIFT = { '2026-11-16': 1 }, facGift = () => FACGIFT[S.lad.day || dayKey()] || 0;
/* gv1 (Jazz 9.12): på FACSEALDAY får alle én Fortune Seal når det første løpet er over (tap eller ryddet), én gang (S.fac.sg = dagen). */
const FACSEALDAY = '2026-12-10';
function facSealGift(res) { const d = S.lad.day || dayKey(); if (d !== FACSEALDAY || S.fac.sg === d) return; S.fac.sg = d; S.items.fseal = (S.items.fseal || 0) + 1;
  res.items.push('1 × Fortune Seal'); res.perks.push('A gift for today: a Fortune Seal. Break it before the first ball of your next run, and every ball in that run holds a better Pokémon.'); res.seal = 1; }
const facXb = () => { const x = S.fac && S.fac.xb, d = S.lad.day || dayKey(); return x && x.d === d ? Math.max(0, x.n | 0) : 0; };
/* Et heldig løp i Frontier, gitt i lagringen (S.fac.gx = { d, n }; Jazz 1.12, bare eieren; ikke S.gx, som er Electivire-gaven). Neste løp som startes den
   kampdagen, er heldig (facStart: R.gx = 1, og gaven brukes opp), og det er heldig til det er slutt, også over midnatt. Hva det gir, står ved de
   sjeldne ballene (FACGXR og FACGXM ved FACRARE). carry rører det ikke, som fac.xb. */
const facGx = () => { const x = S.fac && S.fac.gx, d = S.lad.day || dayKey(); return x && x.d === d ? Math.max(0, x.n | 0) : 0; };
/* Ekstra sjanse (Jazz 26.11, fra 27.11): har alle dagens løp endt i runde 1, gis ett løp til, én gang per dag. S.fac.far = { d, r } er dagens lengste runde, S.fac.sc = dagen sjansen ble gitt. */
const FACSC0 = '2026-11-27', facSc = () => { const d = S.lad.day || dayKey(); return S.fac && S.fac.sc === d ? 1 : 0; };
function facSecond(d, r) {
  const f = S.fac.far, far = Math.max(f && f.d === d ? f.r | 0 : 0, r | 0); S.fac.far = { d, r: far };
  if (d < FACSC0 || S.fac.sc === d || far > 1 || facFails() < facLives()) return false;
  S.fac.sc = d; if (S.fac.lost === d) S.fac.lost = ''; return true;
}
const ladLives = () => (diff().lives || LIVES) + (evIs('wind') ? 1 : 0), facLives = () => FACLIVES + (evIs('wind') ? 1 : 0) + facXb() + facGift() + facSc();
/* Et tap i ligaen på kampdagen d. Er forsøkene brukt opp, er runden over: ligaen stenger for dagen, og neste ligadag starter du på kamp 1 igjen
   (S.lad.fell = hvor langt du kom). Har du et forsøk igjen (Easy, eller Second Wind), står den samme treneren der til omkamp. Gir forsøk igjen i dag. */
function ladLose(d, res) {
  const L = S.lad, n = (L.tries && L.tries.d === d ? L.tries.n : 0) + 1, left = Math.max(0, ladLives() - n);
  L.tries = { d, n };
  if (!left) { L.lost = d; L.fell = L.n; L.n = 0; L.c = 0; L.seen = []; L.next = null; L.fork = null; divRound(false, res); }
  else if (L.next) L.next.fail = d;
  return left;
}
const canEvolve = id => !!(EVO[id] || []).length;
/* Navn, farger og tekst for dagens event (typefestivalen tar farge og navn fra typen). */
function evInfo(e) {
  const E = EVENTS[e.k];
  if (e.k === 'type') return Object.assign({}, E, { n: `${TYN[e.ty]} Festival`, c: `var(--t${e.ty})`, d: `Your ${TYN[e.ty]}-type Pokémon get +15 % in every stat today, and the encounters you win are more often ${TYN[e.ty]} types.` });
  if (e.k === 'wind' && MODESN < MODES.length) { const ks = modeSt().ks; if (ks.length === 1 && ks[0] === 'league') return Object.assign({}, E, { s: 'One more attempt', d: 'You can lose once in the League today and still go on.' }); if (ks.length === 1 && ks[0] === 'factory') return Object.assign({}, E, { s: 'One more run', d: 'One more run in Nightfall today.' }); }
  return E;
}
/* Mega Surge: hvem av dine som starter i Mega-formen i dag (u-ene, høyst SURGEN). Valget ligger i e.mg; før noe er valgt, er det de første på laget
   som har en form. surgeCan = alle du eier som kan velges. surgeToggle legger til eller tar bort én (false når det allerede står SURGEN der). */
const surgeOk = u => { const m = monBy(u); return !!m && megaOpts(m.id).length > 0; };
function surgeList(e) {
  e = e || evNow(); if (!e || e.k !== 'surge') return [];
  return (Array.isArray(e.mg) ? e.mg : S.party).filter(surgeOk).slice(0, SURGEN);
}
const surgeCan = () => S.mons.filter(m => megaOpts(m.id).length > 0).sort((a, b) => (S.party.includes(b.u) - S.party.includes(a.u)) || b.lv - a.lv);
function surgeToggle(u) {
  const e = evNow(); if (!e || e.k !== 'surge' || !surgeOk(u) || runLock()) return false;
  const l = surgeList(e), i = l.indexOf(u);
  if (i >= 0) l.splice(i, 1); else { if (l.length >= SURGEN) return false; l.push(u); }
  e.mg = l; return true;
}
/* Er dette en av dine egne (og ikke en leid i Frontier eller en kopi uten plass i boksen)? */
const evOwn = src => src.u != null && !!monBy(src.u) && monBy(src.u).id === src.id;
/* Fordelen en av dine får i dag: m = ganger i alle verdier (1 = ingen), mega = formen den starter i, lv = nivået den kjemper på. */
function evBoost(src, e) {
  e = e || evNow(); const o = { m: 1, mega: 0, lv: 0 }; if (!e || !src) return o;
  const ty = mTypes(src);
  if (e.k === 'type' && ty.includes(e.ty)) o.m = EVSTAT.type;
  else if (e.k === 'stars' && src.u && (e.stars || []).includes(src.u)) { o.m = EVSTAT.stars; const L = Math.round(leagueLv()); if (src.lv < L) o.lv = L; }
  else if (e.k === 'little' && canEvolve(src.id)) o.m = EVSTAT.little;
  else if (e.k === 'surge' && !src.mega && (!evOwn(src) || surgeList(e).includes(src.u))) { const k = megaOpts(src.id); if (k.length) o.mega = k.includes(src.ms) ? src.ms : k[0]; }
  return o;
}
/* De som står i rampelyset kjemper på lagets nivå: kampen får en kopi med det nivået. XP-en går likevel til den ekte (grantXp slår opp på u). */
const evSrc = m => { const b = evBoost(m); return b.lv ? Object.assign({}, m, { lv: b.lv, mv: m.mv }) : m; };
/* Legger dagens fordeler på laget ditt i en kamp som nettopp er laget. Motstanderne røres aldri. evb = merket på kampskjermen.
   Mega Surge gjelder ikke i raid og pakke-raid (B.raid, S2): da gjør eventet ingenting i kampen, og merket øverst (B.ev) vises ikke.
   De andre eventene gjelder i raid som før, så gangeren (b.evm) og evStats/evKeep regner likt. */
function evApply(B) {
  const e = evNow(); if (!e || !B || B.mode === 'lab' || (B.raid && e.k === 'surge')) return B;
  B.ev = e.k;
  let mg = 0;
  for (const b of B.me) {
    const o = evBoost(b.src, e);
    /* Høyst SURGEN starter som Mega: dine egne er valgt på forhånd (surgeList), leide telles i rekkefølgen de står. */
    if (o.mega && !b.mega && mg >= SURGEN) o.mega = 0;
    if (o.mega && !b.mega) { mg++; const st = statsOf(Object.assign({}, b.src, { mega: o.mega })), g = MEGA[o.mega - 1]; b.st = [b.st[0]].concat(st.slice(1)); b.ty = [g[2], g[3]]; b.mega = o.mega; b.mg = 0; b.name = b.src.nn || megaName(o.mega); b.evb = 'surge'; }
    if (o.m > 1) { b.st = b.st.map(v => Math.max(1, Math.round(v * o.m))); b.max = b.hp = b.st[0]; b.evb = e.k; b.evm = o.m; }
  }
  return B;
}
/* Verdiene slik de blir i kamp i dag: dagens event (nivået i rampelyset og ganger i alle verdier) lagt på, med samme regning som evSrc og evApply.
   { st, base, m, lv }: st = i kamp, base = uten eventet, m = gangeren (1 = ingen), lv = nivået i rampelyset (0 = som før). Mega Surge endrer formen, ikke tallene her. */
function evStats(m, e) {
  const b = evBoost(m, e), base = statsOf(m), st = b.lv ? statsOf(Object.assign({}, m, { lv: b.lv })) : base;
  return { st: b.m > 1 ? st.map(v => Math.max(1, Math.round(v * b.m))) : st, base, m: b.m, lv: b.lv };
}
/* En linje i oppsummeringen når dagens event ga noe ekstra i denne kampen. */
const evPerk = res => { if (evIs('gold') && res.coins > 0) res.perks.push('Gold Rush: one and a half times the coins.'); };
const pickW = W => { const ks = Object.keys(W).filter(k => W[k] > 0); let x = Math.random() * ks.reduce((s, k) => s + W[k], 0); for (const k of ks) { x -= W[k]; if (x <= 0) return k; } return ks[ks.length - 1]; };
/* Tre fra boksen til rampelyset: helst slike som kan brukes (ferdig utviklet eller sterke nok), og aldri to av samme art. */
function pickStars() {
  /* spot1 (v137, Jazz 9.12): de sterkeste utenfor laget (basisverdiene; de ikke-legendariske først når det finnes tre), én per art, tre tilfeldige blant de åtte beste. */
  const out = S.mons.filter(m => !S.party.includes(m.u)), nl = out.filter(m => !isLeg(m.id)), base = nl.length >= 3 ? nl : out.length >= 3 ? out : S.mons, seen = new Set(), top = [];
  for (const m of base.slice().sort((a, b) => bstSum(b.id) - bstSum(a.id) || b.lv - a.lv)) { if (seen.has(m.id)) continue; seen.add(m.id); top.push(m.u); if (top.length === 8) break; }
  return top.sort(() => Math.random() - 0.5).slice(0, 3);
}
/* Trekker dagens event første gang kampene åpnes den dagen. Den aller første gangen er det alltid et event; siden blir sjansen større for hver
   vanlig kampdag (EVGAP), og aldri to dager på rad. Bare eventer som gir deg noe, er med i trekningen. */
const EVMODE = { league: ['surge', 'type', 'stars', 'little', 'gold', 'wind', 'lucky', 'camp'], factory: ['surge', 'type', 'gold', 'wind', 'lucky', 'camp'], pwt: ['surge', 'type', 'stars', 'little', 'gold', 'lucky', 'camp'] };
function evRoll(mode) {
  const day = S.lad.day; if (!day) return null;
  if (jOn() && (S.jd || 0) < JOURNEY.find(f => f[0] === 'held')[1]) { S.evt = { day, k: '' }; return null; }
  if (S.evt && S.evt.day === day) return evNow();
  const first = !S.evt, gap = S.evg || 0;
  if (!first && !(Math.random() < EVGAP[Math.min(3, gap)])) { S.evt = { day, k: '' }; S.evg = gap + 1; return null; }
  const megaN = S.mons.filter(m => !m.mega && megaOpts(m.id).length).length, lit = S.mons.filter(m => canEvolve(m.id)).length, tyc = {};
  S.mons.forEach(m => mTypes(m).forEach(t => { if (t >= 0) tyc[t] = (tyc[t] || 0) + 1; }));
  const tys = Object.keys(tyc).map(Number).filter(t => tyc[t] >= 2 && t !== S.evlt);
  const W = { surge: megaN ? 1.3 : 0, type: tys.length ? 1.6 : 0, stars: S.mons.length >= 8 ? 1.2 : 0, little: lit >= 2 ? 1 : 0, gold: 1.2, wind: 1, lucky: 1, camp: 0.8 };
  if (S.evl) W[S.evl] = 0;
  if (mode && EVMODE[mode]) for (const x in W) if (!EVMODE[mode].includes(x)) W[x] = 0;
  const k = first && megaN ? 'surge' : pickW(W), e = { day, k };
  if (k === 'type') { e.ty = tys[rnd(tys.length)]; S.evlt = e.ty; }
  if (k === 'stars') e.stars = pickStars();
  S.evt = e; S.evl = k; S.evg = 0; S.evn = (S.evn || 0) + 1;
  return e;
}

/* ---------- Lagbygging ---------- */
/* Går ned til en tidligere form hvis nivået er for lavt for arten (slack = hvor mye for tidlig bosser får utvikle). */
function fitForm(id, lv, slack) { while (stageOf(id) > 0 && lv < reqLv(id) - slack && !(D(D(id)[4])[6] & 4)) id = D(id)[4]; return id; }
/* Angrepene til en motstander. q = 0: de fire nyeste. q = 1: beste angrep per type pluss ett nyttig statusangrep. q = 2: som 1, og kan angrep fra litt høyere nivå. */
function foeMoves(id, lv, q) {
  let all = movesAt(id, lv + (q >= 2 ? 8 : 0));
  /* q = 3 (toppene i ligaen og turneringen, steg 1b.8): også det formene før lærte, og det lærerne kan lære arten. */
  if (q >= 3) all = all.concat(preMoves(id, lv), tutFoe(id, lv)).filter((x, i, a) => a.indexOf(x) === i);
  all = all.filter(x => !DEADMV.has(x));
  if (!q || all.length <= 4) return defaultMoves(id, lv);
  const d = D(id), st = BST[id - 1], phys = st[1] >= st[3];
  const val = x => {
    const m = MOVES[x]; let p = (m[2] || (m[0] === 'Return' && q >= 3 ? 100 : FIXED[m[0]] ? 45 : 60)) * (m[3] ? m[3] / 100 : 1) * (m[13] ? (m[13] + m[14]) / 2 : 1);
    if (CHARGE[m[0]] || RECHARGE.has(m[0])) p *= 0.55;
    if (BOOM.has(m[0]) || ['Dream Eater', 'Focus Punch', 'Last Resort', 'Fake Out', 'Snore', 'Synchronoise', 'Final Gambit', 'Counter', 'Mirror Coat', 'Metal Burst', 'Endeavor'].includes(m[0])) p *= 0.3;
    /* Toppene: angrep som koster en runde eller slagkraften teller mindre, og Normal dekker ingenting for den som ikke er Normal selv. */
    if (q >= 3 && (m[0] === 'Sky Attack' || m[0] === 'Overheat' || m[0] === 'Future Sight' || m[0] === 'Doom Desire' || (m[1] === 0 && d[1] !== 0 && d[2] !== 0))) p *= 0.6;
    if (m[9] < 0) p *= 0.9; if (m[6] === 9) p = 30;
    return p * (((m[4] === 1) === phys) ? 1 : 0.7) * (m[1] === d[1] || m[1] === d[2] ? 1.5 : 1);
  };
  const sval = x => {
    const m = MOVES[x], n = m[0];
    if (m[6] === 1) return m[7] === 2 ? 9 : m[7] === 1 || m[7] === 4 || n === 'Toxic' || m[7] === 18 ? 7 : m[7] === 5 || m[7] === 6 || m[7] === 14 ? 5 : 2;
    if (m[6] === 3 || n === 'Rest') return 6;
    if (m[12].length && m[17] === 1) {
      /* Toppene bygger ikke opp den slagkraften de ikke bruker (Swords Dance på en som slår spesielt). */
      if (q >= 3) { const up = i => m[12].some(s => s[0] === i && s[1] > 0); if ((up(2) && !up(4) && !up(6) && !phys) || (up(4) && !up(2) && !up(6) && phys)) return 1; }
      return m[12].reduce((a, s) => a + Math.max(0, s[1]), 0) >= 2 ? 7 : 4;
    }
    if (['Reflect', 'Light Screen', 'Stealth Rock', 'Substitute', 'Protect', 'Rain Dance', 'Sunny Day', 'Sandstorm', 'Hail', 'Taunt', 'Roar', 'Whirlwind'].includes(n)) return 5;
    return m[12].length ? 2 : UM[n] ? 2 : 0;
  };
  const dmg = all.filter(x => MOVES[x][4] > 0).sort((a, b) => val(b) - val(a)), stat = all.filter(x => MOVES[x][4] === 0).sort((a, b) => sval(b) - sval(a)), pick = [], tys = new Set();
  for (const x of dmg) { if (pick.length >= 3) break; if (tys.has(MOVES[x][1])) continue; pick.push(x); tys.add(MOVES[x][1]); }
  if (stat.length && sval(stat[0]) >= 4) pick.push(stat[0]);
  for (const x of dmg) { if (pick.length >= 4) break; if (!pick.includes(x)) pick.push(x); }
  for (const x of stat) { if (pick.length >= 4) break; if (!pick.includes(x)) pick.push(x); }
  return boostFix(pick.slice(0, 4), dmg, stat, sval);
}
/* ET BOOST SKAL PASSE TIL ANGREPENE I SETTET (steg 1c.2, Jazz 17.11: «har flere ganger fått et angrep som booster Sp. Atk på en Pokémon med bare
   fysiske angrep»). boostFits: et statusangrep som bare hever Attack (Swords Dance, Bulk Up, Dragon Dance), krever at settet har fysiske angrep og
   minst like mange som spesielle; ett som bare hever Sp. Atk (Nasty Plot, Calm Mind), krever spesielle på samme måte. Angrep med fast skade og
   Foul Play teller ikke, for de bruker ikke brukerens slagkraft. Boost som hever begge, eller ingen av dem (Agility, Amnesia), passer alltid.
   boostFix bytter ut det som ikke passer: helst et annet nyttig statusangrep som passer, så det sterkeste skadeangrepet som er igjen, og ellers
   går plassen ut. Settet er ellers urørt, så motstanderne i ligaen har de samme angrepene som før der ingenting var galt. */
function boostFits(x, set) {
  const m = MOVES[x]; if (m[4] !== 0 || !m[12].length || m[17] !== 1) return true;
  const up = i => m[12].some(s => s[0] === i && s[1] > 0), a = up(2), s = up(4); if (a === s) return true;
  let ph = 0, sp = 0; for (const y of set) { const d = MOVES[y]; if (!(d[4] > 0) || FIXED[d[0]] || d[6] === 9 || d[0] === 'Foul Play') continue; if (d[4] === 1) ph++; else sp++; }
  return a ? ph > 0 && ph >= sp : sp > 0 && sp >= ph;
}
function boostFix(pick, dmg, stat, sval) {
  for (let i = 0; i < pick.length; i++) {
    if (boostFits(pick[i], pick)) continue;
    const rest = pick.filter((x, k) => k !== i), ok = x => !pick.includes(x) && boostFits(x, rest);
    const alt = [stat.find(x => ok(x) && sval(x) >= 4), dmg.find(x => !pick.includes(x)), stat.find(x => ok(x) && sval(x) > 0)].find(x => x != null);
    if (alt != null) pick[i] = alt; else pick.splice(i--, 1);
  }
  return pick;
}
/* «SUGGEST FOUR» i angrepsvalget (ønske 22): det sterkeste angrepet i hver av dens egne typer, ett som dekker det de ikke biter på, og ett taktisk.
   Regnes på det den faktisk er (verdiene nå, formen), blant angrepene den kan velge (pool, ellers alt den har lært). Angrep uten virkning er aldri med. */
function suggestMoves(m, pool) {
  const all = (pool || movesAt(m.id, m.lv).concat(m.mv, extraMoves(m))).filter((x, i, a) => a.indexOf(x) === i && !DEADMV.has(x));
  if (all.length <= 4) return all.slice();
  const st = statsOf(m), own = mTypes(m).filter(t => t >= 0), top = Math.max(st[1], st[3], 1), mvOf = x => MOVES[x][0] === 'Hidden Power' ? mvEff(null, { src: m }, MOVES[x]) : MOVES[x];
  const val = x => {
    const mv = mvOf(x), n = mv[0]; let p = (mv[2] || (FIXED[n] ? 45 : 60)) * (mv[3] ? mv[3] / 100 : 1) * (mv[13] ? (mv[13] + mv[14]) / 2 : 1);
    if (CHARGE[n] || RECHARGE.has(n)) p *= 0.55;
    if (BOOM.has(n) || ['Dream Eater', 'Focus Punch', 'Last Resort', 'Fake Out', 'Snore', 'Synchronoise', 'Final Gambit', 'Counter', 'Mirror Coat', 'Metal Burst', 'Endeavor', 'Bide', 'Spit Up', 'Natural Gift', 'Fling'].includes(n)) p *= 0.3;
    if (mv[9] < 0) p *= 0.9; if (mv[6] === 9) p = 30; if (n === 'Future Sight' || n === 'Doom Desire') p *= 0.6;
    return p * Math.max(0.45, st[mv[4] === 1 ? 1 : 3] / top) * (own.includes(mv[1]) ? 1.5 : 1);
  };
  const tact = x => {
    const mv = MOVES[x], n = mv[0];
    if (mv[6] === 1) return mv[7] === 2 ? 9 : mv[7] === 1 || mv[7] === 4 || n === 'Toxic' || mv[7] === 18 ? 7 : mv[7] === 5 || mv[7] === 6 || mv[7] === 14 ? 5 : 2;
    if (mv[6] === 3 || n === 'Rest') return 6;
    if (mv[12].length && mv[17] === 1) {
      const up = i => mv[12].some(s => s[0] === i && s[1] > 0), phys = st[1] >= st[3];
      if ((up(2) && !up(4) && !up(6) && !phys) || (up(4) && !up(2) && !up(6) && phys)) return 1;
      return mv[12].reduce((a, s) => a + Math.max(0, s[1]), 0) >= 2 ? 8 : 4;
    }
    if (['Reflect', 'Light Screen', 'Stealth Rock', 'Substitute', 'Protect', 'Rain Dance', 'Sunny Day', 'Sandstorm', 'Hail', 'Taunt', 'Roar', 'Whirlwind', 'Spikes', 'Toxic Spikes', 'Wish', 'Belly Drum'].includes(n)) return 5;
    return mv[12].length ? 2 : UM[n] ? 2 : 0;
  };
  const dmg = all.filter(x => MOVES[x][4] > 0).sort((a, b) => val(b) - val(a)), stat = all.filter(x => MOVES[x][4] === 0).sort((a, b) => tact(b) - tact(a)), pick = [], tys = new Set();
  const add = x => { if (x != null && !pick.includes(x) && pick.length < 4) { pick.push(x); if (MOVES[x][4] > 0) tys.add(mvOf(x)[1]); } };
  /* 1. egne typer */
  for (const t of own) add(dmg.find(x => mvOf(x)[1] === t && val(x) >= 45));
  /* 2. dekning: en annen type, helst en som er supereffektiv der de egne ikke er det */
  const cover = x => { const t = mvOf(x)[1]; let n = 0; for (let d = 0; d < TYN.length; d++) { const best = Math.max(0, ...[...tys].map(a => CH[a][d])); if (CH[t][d] > 1 && best <= 1) n += 1; else if (CH[t][d] >= 1 && best < 1) n += 0.5; } return n; };
  const cov = dmg.filter(x => !tys.has(mvOf(x)[1]) && !pick.includes(x)).sort((a, b) => val(b) * (1 + 0.12 * cover(b)) - val(a) * (1 + 0.12 * cover(a)));
  add(cov[0]);
  /* 3. ett taktisk */
  if (stat.length && tact(stat[0]) >= 4) add(stat[0]);
  /* 4. fyll opp: nye typer først, så et taktisk til hvis det er godt, så det sterkeste som er igjen, så statusangrep */
  for (const x of dmg) { if (pick.length >= 4) break; if (!tys.has(mvOf(x)[1]) && val(x) >= 40) add(x); }
  for (const x of stat) { if (pick.length >= 4) break; if (tact(x) >= 6) add(x); }
  for (const x of dmg) add(x);
  for (const x of stat) add(x);
  return pick;
}
function foeMon(id, lv, st) {
  const m = { id, lv, sh: 0, g: rollG(id), iv: Array.from({ length: 6 }, () => Math.min(31, st.iv + rnd(32 - st.iv))), ev: st.evf ? divEv(id) : Array.from({ length: 6 }, () => Math.min(85, st.ev)), nat: st.nat ? divNat(id) : rnd(25), mv: foeMoves(id, lv, st.q) };
  if (st.xl) m.xl = st.xl;
  return m;
}
/* Nivået ligaen måler seg mot: snittet av de tre sterkeste på laget ditt. */
function leagueLv() { const p = S.party.map(monBy).filter(Boolean).map(m => m.lv).sort((a, b) => b - a).slice(0, 3); return p.length ? p.reduce((a, b) => a + b, 0) / p.length : 5; }
/* Nivået til treneren som venter: lagets nivå ganger klassens forhold, litt høyere for hver runde du har klart, og aldri under stigens laveste nivå. */
function rungLv(ri, lap, st) { return Math.min(100, Math.max(ri.floor, Math.round(leagueLv() * (st.rel + Math.min(0.09, 0.015 * lap))))); }
/* Lag satt sammen på måfå: n forskjellige arter (til og med generasjon 5) med ulike hovedtyper der det går, utviklet så langt nivået tillater. theme = typene treneren helst bruker, flat = alle på samme nivå. */
function regTeam(theme, n, base, st, flat) {
  const out = [], used = new Set(), tys = new Set();
  for (let k = 0; k < n; k++) {
    const any = !theme.length || (k > 0 && Math.random() < 0.45);
    let p = [];
    for (let id = 1; id <= 649; id++) { const d = D(id); if (isLeg(id) || stageOf(id) || (d[6] & 4) || used.has(id)) continue; if (!any && !theme.includes(d[1]) && !theme.includes(d[2])) continue; p.push(id); }
    const fresh = p.filter(id => !tys.has(D(id)[1])); if (fresh.length) p = fresh;
    let id = p[rnd(p.length)]; used.add(id);
    const lv = flat ? base : Math.max(2, base - (k < n - 1 ? 1 + rnd(2) : 0));
    for (let nx = EVO[id]; nx && nx.length; nx = EVO[id]) { const to = nx[rnd(nx.length)]; if (!st.f2 && lv < reqLv(to) + (st.q ? 0 : 2)) break; id = to; }
    tys.add(D(id)[1]);
    out.push(foeMon(id, lv, st));
  }
  return out;
}
/* Boss: de n − 1 første fra laget, og esset til slutt på høyeste nivå. flat = alle på samme nivå (Battle Frontier). pre = laget som alt er trukket
   (ligaen lagrer det sammen med treneren som venter); ellers trekkes det nå. late = så mange av de faste som sendes ut rett før esset. */
/* lag1e: utvalgene gjelder bare ligaen: divisjonene (st.dv) og Rookie (st.lg fra leaguePlan). */
const lgSt = st => !!(st && (st.dv || st.lg));
function bossTeam(d, n, base, st, flat, pre) {
  const src = divSrc(d, st, pre && pre.length ? pre : !(d[6] || {}).fx ? (lgSt(st) ? divTeam(d, st.dv || 1) : d[4]) : drawTeam(d, lgSt(st))).slice(0, Math.max(2, n)), lt = Math.min((d[6] || {}).late || 0, src.length - 2), ids = src.slice(1 + lt).concat(src.slice(1, 1 + lt), src[0]);
  /* st.tut (steg 1b.8) = så mange som har vært hos lærerne: esset, og så de som sendes ut rett før det. De får q = 3 i foeMoves.
     Bare når du selv har lærerne (tutOn): en ny spiller møter dem ikke før studiedag 9 på reisen. */
  const tn = tutOn() ? st.tut || 0 : 0, tq = tn ? Object.assign({}, st, { q: 3 }) : st;
  const team = ids.map((id, k) => { const ace = k === ids.length - 1, lv = flat ? base : Math.max(3, Math.min(100, base + (ace ? 1 : -1 - rnd(2)))); return foeMon(st.f2 ? id : fitForm(id, lv, st.slack || 0), lv, k >= ids.length - tn ? tq : st); });
  /* Mega: Champion og Supreme Boss (klasse 8 og 9) bærer Mega Ring på Normal og Hard. Esset får steinen hvis arten har en Mega-form, ellers den
     sterkeste av de andre som har det. Den mega-utvikler seg første gang den angriper. */
  if (megaCls(st)) {
    const c = team.map((m, k) => k).filter(k => megaOpts(team[k].id).length);
    if (c.length) { const k = c.includes(team.length - 1) ? team.length - 1 : c.sort((a, b) => bstSum(team[b].id) - bstSum(team[a].id))[0], o = megaOpts(team[k].id); team[k].ms = o[rnd(o.length)]; if (st.shm) team[k].sh = 1;
      /* Steg 7 (div9a): to Mega per lag fra Titan, og shiny Mega fra Mythic. */
      if ((st.mg | 0) >= 2) { const k2 = c.filter(x => x !== k).sort((a, b) => bstSum(team[b].id) - bstSum(team[a].id))[0]; if (k2 != null) { const o2 = megaOpts(team[k2].id); team[k2].ms = o2[rnd(o2.length)]; if (st.shm) team[k2].sh = 1; } } }
  }
  return team;
}
const megaCls = st => !!st && (st.i >= 8 || !!st.mg) && (S.diff == null ? 2 : S.diff) >= 1;
/* Mega Ring: den første Champion (eller Supreme Boss) du slår, i ligaen, Frontier eller turneringen. Den første steinen følger med. */
const MSTONE = [0.25, 0.6, 1];
function ringAward(ci, res) {
  if (ci < 8 || S.ring) return;
  S.ring = 1; S.items.mstone = (S.items.mstone || 0) + 1; res.ring = 1;
  res.perks.push('You earned the Mega Ring, and a Mega Stone to go with it.');
}
/* SJELDNE PREMIER fra de to vanskeligste, Champion og Supreme Boss (ligaen, Battle Frontier og turneringen). Hver seier gir én trekning, i tillegg til
   alt klassen ellers gir. RAREP = sjansen for at det blir noe (Champion, Supreme Boss). Hva det blir, trekkes etter vektene i RAREW:
     purse  pengepungen: kampene NESTE kampdag betaler PURSEM ganger så mange mynter (S.purse; purseOpen slår den på når den dagen åpnes)
     gold   en pose mynter: RAREGOLD ganger det kampen betalte
     gear   en varig gjenstand å holde som du ikke eier fra før (de dyreste først), ellers en plate
     lure   en Prism Lure: neste raid er shiny 1 av 5
     master en Master Ball
     shiny  en shiny Pokémon venter i gresset
   Passer ikke premien (du har alt en Master Ball, en Prism Lure er alt i bruk, eller en pung venter alt), blir det en pose mynter. */
const RAREP = [0.25, 0.6], RAREW = [['purse', 28], ['gold', 26], ['gear', 24], ['lure', 8], ['shiny', 7]], PURSEM = 1.5, RAREGOLD = 2;
const purseM = () => (S.purse && S.purse.day && S.purse.day === S.lad.day ? S.purse.m : 1);
/* En kampdag åpnes: en pung som venter (vunnet en tidligere dag), gjelder i dag. En som alt er brukt en annen dag, er tom. */
function purseOpen() { const p = S.purse, d = S.lad.day; if (!p || !d) return; if (!p.day) { if (p.from !== d) p.day = d; } else if (p.day !== d) S.purse = null; }
function rarePrize(ci, res) {
  if (ci < 8 || Math.random() >= RAREP[ci - 8]) return '';
  let x = Math.random() * RAREW.reduce((a, w) => a + w[1], 0), k = 'gold'; for (const w of RAREW) { x -= w[1]; if (x <= 0) { k = w[0]; break; } }
  if ((k === 'master' && S.items.master >= 1) || (k === 'lure' && S.prism) || (k === 'purse' && S.purse && !S.purse.day)) k = 'gold';
  const who = ci === 9 ? 'Supreme Boss' : 'Champion';
  if (k === 'purse') { S.purse = { m: PURSEM, day: '', from: S.lad.day || dayKey() }; res.perks.push(`A rare prize: the ${who}'s purse. Your next battle day pays ${Math.round((PURSEM - 1) * 100)} % more coins.`); }
  else if (k === 'gold') { const c = Math.round((res.coins || 0) * RAREGOLD); S.coins += c; res.coins = (res.coins || 0) + c; res.perks.push(`A rare prize: a bag of ${c.toLocaleString('en-US')} coins.`); }
  else if (k === 'gear') {
    const free = g => Object.keys(HELD).filter(x => HELD[x].g === g && !heldTotal(x)), gear = free('gear').sort((a, b) => HELD[b].p - HELD[a].p), pl = free('plate');
    const it = gear.length ? gear[rnd(Math.min(3, gear.length))] : pl.length ? pl[rnd(pl.length)] : 'p' + (1 + rnd(17));
    S.items[it] = (S.items[it] || 0) + 1; res.items.push(HELD[it].n); res.perks.push(`A rare prize: ${/^[AEIOU]/.test(HELD[it].n) ? 'an' : 'a'} ${HELD[it].n} for a Pokémon to hold.`);
  }
  else if (k === 'lure') { S.prism = 1; res.perks.push('A rare prize: a Prism Lure. Your next legendary raid has a 1 in 5 chance of being shiny.'); }
  else if (k === 'master') { S.items.master = 1; res.items.push('1 × Master Ball'); res.perks.push('A rare prize: a Master Ball.'); }
  else { const e = genEnc({ luck: 2, min: 2 }); e.sh = 1; pushEnc(res, e); res.perks.push('A rare prize: a shiny Pokémon is waiting in the grass.'); }
  res.rare = k; return k;
}
/* Det en kamp trenger å vite om treneren. k = klassen, i = hvem i klassen. int = hvor mye show kampen får (0 til 8, følger klassen).
   ultra = de sjeldne (klasse 7 til 9), gold = bare klasse 9. sc/th/cc = egen bane, eget tema og egen farge (mesterne har hver sin). */
function trainerOf(k, i, x) {
  const d = POOL[k][i], c = TCL[k], boss = k !== 'trainer';
  const e = (boss && d[6]) || {};
  return Object.assign({ n: d[0], img: d[1], title: boss ? d[2] : '', ty: boss ? d[3] : (d[2][0] == null ? 0 : d[2][0]), kind: k, ci: c.i, cn: e.cn || c.n, skill: c.sk, boss, ultra: ULTRA.has(k), gold: k === 'supreme', int: c.i - 1,
    sc: e.sc || '', th: k === 'evilboss' ? 'evil' : e.th || '', cc: e.cc || '', sp: e.sp || 0, film: e.film || '',
    arena: boss ? 'hall' : d[3], v: i % 3, mre: boss ? d[5] || '' : '' }, x || {});
}
const foeTeam = (k, d, n, base, st, flat, pre) => divHeld(k === 'trainer' ? regTeam(d[2], n, base, st) : k === 'evilteam' ? regTeam(d[4], n, base, st) : bossTeam(d, n, base, st, flat, pre), st);

/* ---------- Ligaen: utfordreren og veiskillet (steg 1c.5, Jazz valgte blant L1–L4 og W1–W4) ----------
   UTFORDREREN (L1): en sjelden gang står en omreisende utfordrer i stedet for en av kampene midt i runden (kamp 3–7), med et lag bygget
   rundt en shiny. Den tar plassen til kampen, så runden blir ikke lengre. Vinner du: CHLCOIN ganger myntene, og arten (første form) venter
   som shiny i gresset. Taper du: runden går videre til neste kamp, og ingen forsøk er brukt. Den kommer høyst én gang per runde, tidligst
   når du har vunnet CHLMIN ligakamper, og senest etter CHLDRY kamper uten (S.lad.chn teller dem). Styrken er som Elite Four (CHLST).
   CHLP 0,026 per kamp gir en utfordrer i rundt hver åttende runde (målt 1c.7: med 0,05 ga ligaen 0,32 shiny-møter per kampdag mot 0,04–0,06
   i de to andre modusene; nå rundt 0,2, der lagets egne bonuser står for det meste).
   t.ch = { a: essets art, nm: navnet } på treneren som venter; B.ch i kampen. */
const CHLP = 0.026, CHLDRY = 60, CHLMIN = 6, CHLCOIN = 2;
const CHLACE = [350, 130, 59, 448, 282, 330, 468, 637, 612, 609, 212, 181, 359, 571, 405, 334, 38, 229, 466, 121, 208, 461, 6, 9, 3, 254, 257, 260, 392, 395];
const CHLNAME = ['Lyra', 'Soren', 'Mika', 'Ilva', 'Tarek', 'Noor', 'Eskil', 'Runa', 'Odin', 'Saga'];
const CHLST = Object.assign({}, TCL.e4, { n: 'Challenger', mons: 5 });
const lineBase = id => { let b = id, g = 0; while (stageOf(b) && D(b)[4] && g++ < 4) b = D(b)[4]; return b; };
const chlForce = () => typeof SBX !== 'undefined' && SBX && SBX.chl ? 1 : 0;
function chlRoll() {
  const L = S.lad; if (chlForce()) return L.n < LAPN - 1;
  if (lgdAt(L.n)) return false;   /* lgd1: en dobbel står; utfordreren venter til en vanlig kamp (den tvungne i sandkassa kommer likevel) */
  if (L.n < 2 || L.n > LAPN - 2 || L.chl === L.lap + 1 || (L.won || 0) < CHLMIN) return false;
  L.chn = (L.chn || 0) + 1;
  return L.chn >= CHLDRY || Math.random() < CHLP;
}
function chlMake() {
  const L = S.lad, own = CHLACE.filter(id => S.regions.includes(regOf(lineBase(id)))), l = own.length >= 4 ? own : CHLACE, i0 = TCLASS.length;
  L.chl = L.lap + 1; L.chn = 0; if (typeof SBX !== 'undefined' && SBX) SBX.chl = 0;
  return { n: L.n, lap: L.lap, k: 'trainer', i: i0 + rnd(4), sup: 0, ch: { a: l[rnd(l.length)], nm: CHLNAME[rnd(CHLNAME.length)] } };
}
/* Laget: fire–fem på måfå, og esset sist: shiny, med full IV som alle shiny, i den formen nivået tillater. */
function chlTeam(t, p) {
  const ace = foeMon(fitForm(t.ch.a, p.lv + 1, p.st.slack || 0), Math.min(100, p.lv + 1), Object.assign({}, p.st, { q: tutOn() ? 3 : p.st.q }));
  ace.sh = 1; ace.iv = [31, 31, 31, 31, 31, 31];
  return regTeam([], Math.max(2, p.n - 1), p.lv, p.st).filter(m => lineBase(m.id) !== lineBase(ace.id)).concat([ace]);
}
function chlLoot(B, res, give) {
  const b = lineBase(B.ch.a), e = genEnc({ ids: [b] }); e.sh = 1; pushEnc(res, e); give('ultra', 2); give('candy', 1);
  res.chl = { id: b, nm: B.ch.nm, win: 1 }; res.perks.push(`You beat the challenger: a shiny ${D(b)[0]} is waiting in the grass.`);
}
/* VEISKILLET (L2): før kamp 3, 5 og 7 (FORKN, 0-basert) står to trenere og venter, og du velger hvem du møter. Den ene er den runden ville gitt
   deg (som før), den andre en eller to klasser over (eller under, når runden alt er høyt oppe). Du ser klassen, typen og hva klassen gir;
   hvem det er, kommer fram i introen som ellers. Valget kan gjøres om til kampen starter. Velger du ikke (simuleringen), blir det den
   runden ville gitt. S.lad.fork = { n, lap, o: [lav, høy], d: plassen til den vanlige, s: valgt plass eller -1 }; S.lad.next er alltid den valgte. */
const FORKN = [2, 4, 6], FORKMIN = 6;
const mkNext = (k, i) => { const L = S.lad, t = { n: L.n, lap: L.lap, k, i, sup: 0 }; if ((POOL[k][i][6] || {}).fx) t.v = drawTeam(POOL[k][i], true); return t; };
function forkNow() {
  const L = S.lad; if (!FORKN.includes(L.n) || (L.won || 0) < FORKMIN) return null;
  const t = nextTrainer(); if (t.ch || t.fail) return null;
  let F = L.fork;
  if (F && F.n === L.n && F.lap === L.lap && F.o && F.o.length === 2 && F.o.some(x => x.k === t.k && x.i === t.i)) return F;
  const c1 = clsI(t.k); let c2 = c1 >= 6 ? c1 - 1 - rnd(2) : c1 + 1 + (Math.random() < 0.35 ? 1 : 0); c2 = Math.max(2, Math.min(7, c2)); if (c2 === c1) c2 = c1 > 2 ? c1 - 1 : c1 + 1;
  const k = ORDER[c2 - 1], pool = POOL[k]; let c = pool.map((_, i) => i).filter(i => !(L.seen || []).includes(k + i) && pool[i][0] !== POOL[t.k][t.i][0]); if (!c.length) c = pool.map((_, i) => i);
  const alt = mkNext(k, c[rnd(c.length)]), lo = c2 < c1;
  F = L.fork = { n: L.n, lap: L.lap, o: lo ? [alt, t] : [t, alt], d: lo ? 1 : 0, s: -1 }; save();
  return F;
}
function forkPick(i) { const F = forkNow(); if (!F || !F.o[i]) return false; F.s = i; S.lad.next = F.o[i]; save(); return true; }
/* Det klassen gir, i få ord (det samme som classLoot deler ut). */
const FORKLOOT = { gym: ['Rare Candy', '1 encounter'], evilteam: ['Stolen coins', '1 encounter'], eviladmin: ['Ultra Balls', '2 encounters'], e4: ['Rare Candy', '2 encounters'], rival: ['An Egg', '2 encounters'], evilboss: ['Rare encounters', 'Coin boost'] };
function forkInfo(t) { const p = leaguePlan(t), d = POOL[t.k][t.i]; return { k: t.k, cn: TCL[t.k].n, ci: clsI(t.k), ty: d[3], n: p.n, coins: leagueCoins(p.st, t.lap), loot: FORKLOOT[t.k] || [] }; }

/* ---------- DOBLE I LIGAEN (v2-kamp, lgd1; Jazz 15.12: «double batte kan egentlig komme litt vilkåerlig (man må få info tydelig)») ----------
   Tilfeldige doble i ligarundene: LGDK[x] = sjansen for x doble i en runde (0, 1 eller 2; i snitt 1,05), på kamp 1–7 (n = 0–6). Aldri finalen (n = LAPN − 1),
   aldri i De fire (L.g4) og aldri mot utfordreren (chlRoll venter til en vanlig kamp). Trekningen har et fast frø per dag og runde (lgdLap), så den står fast
   hele dagen og kan ikke tas om. Rundeoversikten og oppstillingen sier hvilke som er doble (lapPips, preBattle i bui.js), og kampen spilles i dblui.js (dblRun).
   Med færre enn to på laget blir det én mot én. LGDLV: nivåtillegget for motstanderen i en dobbel, og LGDSK: andelen av gapet opp til ferdighet 1 som tettes
   der nivået alt er 100 (målt med sim/lgd_bal.js: med to inne vinner den med flest Pokémon mer, så uten tillegget var en dobbel lettere enn kampen den
   erstatter der laget må kjempe).
   NØKKELEN: på som standard fra 15.12 (lgd1c, Jazz: «Doble kamper er godkjent»). localStorage 'fokusdex.lgd' = '0' slår dem av; lgdSet(v, true) lagrer valget
   ('1' eller '0'), lgdSet(v) i simene og sandkassa. LGDFORCE = [n, …] tvinger plassene (testene og opptakene). */
let LGD = 1; try { LGD = typeof localStorage !== 'undefined' && localStorage.getItem('fokusdex.lgd') === '0' ? 0 : 1; } catch (_) {}
const lgd = () => LGD;
function lgdSet(v, keep) { LGD = v ? 1 : 0; if (keep) { try { localStorage.setItem('fokusdex.lgd', LGD ? '1' : '0'); } catch (_) {} } return LGD; }
const LGDK = [0.2, 0.55, 0.25];
let LGDFORCE = null, LGDLV = 2, LGDSK = 1;
/* Et fast tall fra teksten (FNV-1a) og en liten generator (mulberry32) som ikke rører Math.random. */
const lgdHash = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };
function lgdRng(seed) { let a = seed >>> 0; return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
/* Plassene (0-basert) som er doble i runde lap på dagen day. */
function lgdLap(day, lap) {
  if (LGDFORCE) return LGDFORCE.filter(n => n >= 0 && n < LAPN - 1);
  const r = lgdRng(lgdHash('lgd|' + day + '|' + (lap | 0))), x = r(), k = x < LGDK[0] ? 0 : x < LGDK[0] + LGDK[1] ? 1 : 2, c = Array.from({ length: LAPN - 1 }, (_, i) => i);
  for (let i = c.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)), t = c[i]; c[i] = c[j]; c[j] = t; }
  return c.slice(0, k).sort((a, b) => a - b);
}
/* Dagens doble i runden som går (tom uten nøkkelen, i De fire, under reisen for nye spillere og med færre enn to på laget). */
const lgdList = () => { const L = S.lad; return lgd() && L && !L.g4 && !(typeof jOn === 'function' && jOn()) && S.party.map(monBy).filter(Boolean).length >= 2 ? lgdLap(L.day || dayKey(), L.lap) : []; };
/* Er kamp n i runden en dobbel? Utfordreren står alltid én mot én (t.ch). */
const lgdAt = (n, t) => !(t && t.ch) && lgdList().includes(n);
/* Den som venter nå (uten å trekke): en dobbel? */
const lgdNext = () => { const L = S.lad, t = L.next && L.next.n === L.n && L.next.lap === L.lap ? L.next : null; return lgdAt(L.n, t); };

/* ---------- Ligaen ---------- */
/* Hvem som venter. Lagres, så den samme treneren står der når du kommer tilbake (toppbossene drar videre hvis du taper).
   Ingen møtes to ganger i samme runde. En sjelden gang står en toppboss der en vanlig boss skulle stått. */
function nextTrainer() {
  const L = S.lad, old = L.next && L.next.n === L.n && L.next.lap === L.lap && POOL[L.next.k] && POOL[L.next.k][L.next.i] ? L.next : null;
  /* Den som venter, blir stående til du har møtt den – også til omkampen når du har et forsøk igjen (Easy eller Second Wind). Taper du uten
     forsøk igjen, er runden over, og L.next er nullet (ladLose). v = laget en Champion eller Supreme Boss stiller med denne gangen. */
  if (old) { if (!old.v && (POOL[old.k][old.i][6] || {}).fx) old.v = drawTeam(POOL[old.k][old.i], true); return old; }
  if (chlRoll()) { L.next = chlMake(); return L.next; }
  /* Steg 7: runden som kan gi den tredje stjernen, har divisjonens mester i finalen (i Legend: tittelforsvaret). */
  /* ur1: navnet blant de som er igjen i supreme, ellers blant mesterne (Blue); kampene betaler som supreme som før (lk). */
  if (L.g4 && L.n < DVG4.length) { const nm = DVG4[L.n], si = POOL.supreme.findIndex(x => x[0] === nm && !(x[6] || {}).off), k = si >= 0 ? 'supreme' : 'champ', i = si >= 0 ? si : POOL.champ.findIndex(x => x[0] === nm);
    if (i >= 0) { const t = { n: L.n, lap: L.lap, k, i, sup: 0, g4: L.n + 1, lk: 'supreme' }; if ((POOL[k][i][6] || {}).fx) t.v = drawTeam(POOL[k][i], true); L.next = t; return t; } }
  if (L.n >= LAPN - 1 && divPromo()) { const c = divChamp(); if (c) { const t = { n: L.n, lap: L.lap, k: c.k, i: c.i, sup: 0, dch: 1 }; if (c.lk) t.lk = c.lk; if ((POOL[c.k][c.i][6] || {}).fx) t.v = drawTeam(POOL[c.k][c.i], true); L.next = t; return t; } }
  const k = L.n >= LAPN - 1 ? (Math.random() < (ladGx() ? Math.max(LGXSUP, SUPP(L.lap)) : SUPP(L.lap)) ? 'supreme' : 'champ') : ORDER[climb(L.n, L.c || 0) - 1];
  const pool = POOL[k], all = poolLive(k), mk = i => { const t = { n: L.n, lap: L.lap, k, i, sup: 0 }; if ((pool[i][6] || {}).fx) t.v = drawTeam(pool[i], true); return t; };
  let c = all.filter(i => !(L.seen || []).includes(k + i));
  if (!c.length) c = all;
  /* Blant de aller største kommer de to spesielle oftest (SPW ganger så ofte som de andre), og ikke den samme to ganger på rad. */
  if (k === 'supreme') { const c2 = c.filter(i => !(L.lsp === pool[i][0] && c.length > 1)), w = c2.map(i => (pool[i][6] || {}).sp ? SPW : 1); let x = Math.random() * w.reduce((a, b) => a + b, 0), pick = c2[c2.length - 1]; for (let j = 0; j < c2.length; j++) { x -= w[j]; if (x <= 0) { pick = c2[j]; break; } } L.lsp = pool[pick][0]; L.next = mk(pick); return L.next; }
  L.next = mk(c[rnd(c.length)]);
  return L.next;
}
const trainerInfo = t => t.g4 ? trainerOf(t.k, t.i, { cn: `The Final Four · ${t.g4}/${DVG4.length}`, g4: t.g4 }) : trainerOf(t.k, t.i, t.ch ? { n: t.ch.nm, title: 'Wanderer', cn: 'Challenger', ty: D(t.ch.a)[1], int: 4, cc: '#b99cff', chl: 1 } : t.dch ? { dch: divN(), cn: divN() >= DIVN ? 'Title defense' : divOf().n + ' Champion' } : null);
/* Klassen, nivået og antallet for treneren som venter (brukes også på oppstillingen før kampen). */
function leaguePlan(t) {
  const ri = rungInfo(t.n, t.lap), x = ((POOL[t.k] || [])[t.i] || [])[6] || {}, D0 = divOf(), rook = D0.i <= 1 && !t.dch;
  let st = (rook ? diffSt : divSt)(t.ch ? CHLST : t.k === 'trainer' ? trainerCls(ri.rd) : (t.dch || t.g4) ? Object.assign({}, TCL.supreme, { i: TCL[t.k].i }) : TCL[t.k]);
  /* De spesielle kan stå litt over klassen sin (st: rel = tillegg i nivå, ev = ganger i trening). */
  st = Object.assign({}, st, { lg: 1 });   /* lag1e: ligaen (bossTeam trekker fra utvalgene bare her) */
  if (x.st) st = Object.assign({}, st, { rel: st.rel + (x.st.rel || 0), ev: Math.round(st.ev * (x.st.ev || 1)) });
  /* Rookie (steg 7): ligaen slik en ny spiller hadde den, uten tillegget for rundene, og aldri over toppen av divisjonen. */
  if (rook) { const r0 = rungInfo(t.n, 0); return { ri, st, lv: Math.min(D0.hi, rungLv(r0, 0, st)), n: teamSize(st, 0) }; }
  /* Fra Bronze: nivået fra divisjonen (stiger gjennom runden), treningen fra divisjonen, og ett eller to flere på laget enn klassen.
     Opprykksfinalen (t.dch): divisjonens mester på toppnivået og med treningen i divisjonen over, så bare et lag som kan vinne der, rykker opp (div4b). */
  const Dg = t.dch && D0.i < DIVN ? divOf(D0.i + 1) : D0;
  st = divTrain(st, Dg, t.n); if (t.g4) st = Object.assign({}, st, { xl: 15 + t.g4 });
  return { ri, st, lv: t.dch ? Dg.hi : divLv(t.n), n: Math.min(6, st.mons + (Dg.i >= 4 ? 2 : 1)) };
}
/* Myntene en seier gir akkurat nå: klassens sats × vanskelighetsgrad × studiebonus × runde, og dobbelt for dagens første seier. */
function leagueCoins(st, lap) {
  return Math.round(LGCOIN * st.coin * dvCoin() * lgDc() * DVW * smFor('league'));
}
/* lead = den som skal gå ut først (velges på oppstillingen før kampen). Resten følger rekkefølgen på laget.
   lgd1: er kampen en dobbel (lgdAt), går lead og lead2 ut sammen, og kampen bygges med dblNew (dbl.js, hentet før kampen starter: lgdStart i bui.js). */
function newBattle(lead, lead2) {
  const t = nextTrainer(), p = leaguePlan(t), d = POOL[t.k][t.i], tr = trainerInfo(t), dbl = lgdAt(t.n, t) && typeof dblNew === 'function';
  tr.skill = p.st.sk;
  const party = S.party.map(monBy).filter(Boolean); party.sort((a, b) => (b.u === lead) - (a.u === lead) || (dbl ? (b.u === lead2) - (a.u === lead2) : 0));
  const x = { mode: 'league', st: p.st, ch: t.ch || null, k: t.k, lk: t.lk, rd: p.ri.rd, n: t.n, lap: t.lap, dv: divN(), megaN: (p.st.mg | 0) >= 2 ? 2 : 1, ti: t.i, bag: bagN(), xm: xpMult() * diff().xp, sm: smFor('league'), dc: diff().coin, boost: dayBoost() };
  if (dbl) Object.assign(x, { dblv: 'c5', cam: 1, lgd: 1 });
  const lv = dbl ? Math.min(100, p.lv + LGDLV) : p.lv; if (dbl && p.lv + LGDLV > 100) tr.skill += (1 - tr.skill) * LGDSK;
  return evApply((dbl ? dblNew : mkBattle)(party.map(evSrc), t.ch ? chlTeam(t, p) : foeTeam(t.k, d, p.n, lv, p.st, false, t.v), tr, x));
}
/* XP til hele laget etter kampen. Alle får like mye, uansett hvem som kjempet. Sterkere motstandere og høyere klasse gir mer, og de som ligger
   under motstanderens nivå får mer enn de som ligger over (som i Black og White). Ligaen tar aldri slutt, så andelen er satt slik at en bossseier
   gir godt over et halvt nivå og en vanlig trener rundt en femdel: en kveld med kamper gir laget noen nivåer, ikke ti. */
function battleXp(B) {
  const bm = B.boost.mode === 'league' ? B.boost.xp : 1;
  return B.me.map(b => {
    let x = 0;
    for (const k of B.kos) x += bstSum(k.id) / 8 * k.lv / 7 * Math.max(0.35, Math.min(2.2, Math.pow((2 * k.lv + 10) / (k.lv + b.lv + 10), 2.5)));
    return Math.round(x * 0.18 * B.st.xp * B.xm * bm * (B.mode === 'league' ? LGXP : 1));
  });
}
function grantXp(B, res) {
  const xs = battleXp(B);
  B.me.forEach((b, i) => {
    const m = b.src.u ? monBy(b.src.u) || b.src : b.src, x = xs[i]; if (!x || !m.u) return;
    const l0 = m.lv, x0 = m.xp; xpAdd(m, x);
    res.ups.push(Object.assign({ u: m.u, xp: x, l0, l1: m.lv, x0 }, m.lv > l0 ? learnUp(m, l0) : {}));
  });
}
const pushEnc = (res, e) => { S.pend.push(e); res.encs.push(e); };
/* PERSONLIGE REKORDER (bel6): purse = den største kveldspremien, fac = den lengste rekka i Frontier (S.fac.best), raid:<id> = det raskeste raidet per art
   (færrest runder; <id>d for Shadow Mewtwo), combo = den beste komboen i gresset (kalles fra gresset). S.rec = { nøkkel: verdi }. Den første verdien settes
   stille; en ny rekord gir RECP Rare Candy og en linje i res.rec { k, n, v, old, c, id } til resultatskjermen («NEW RECORD»). low = lavere er bedre. */
const RECP = { purse: 2, fac: 2, raid: 1, combo: 1 }, RECN = { purse: 'Biggest evening prize', fac: 'Longest Nightfall streak', raid: 'Fastest raid', combo: 'Best combo' };
function recNew(k, v, old, res, id) {
  const c = RECP[k] || 1; S.items.candy = (S.items.candy || 0) + c;
  if (res) { (res.rec = res.rec || []).push({ k, n: RECN[k] || k, v, old, c, id: id || 0 }); if (Array.isArray(res.items)) res.items.push(`${c} × Rare Candy`); }
  return true;
}
function recCheck(k, v, res, low) {
  if (!(v > 0)) return false; const R = S.rec || (S.rec = {}), old = R[k];
  if (old == null) { R[k] = v; return false; }
  if (low ? v >= old : v <= old) return false;
  R[k] = v; return recNew(k.split(':')[0], v, old, res, parseInt(k.split(':')[1], 10) || 0);
}
mergeReg(o => { const a = o && o.rec; if (!a || typeof a !== 'object') return false; const R = S.rec || (S.rec = {}); let ch = false;
  for (const k of Object.keys(a)) { const lo = k.startsWith('raid:'); if (a[k] > 0 && (R[k] == null || (lo ? a[k] < R[k] : a[k] > R[k]))) { R[k] = a[k]; ch = true; } } return ch; });
/* MESTERENS ESS (bel2): første seier over divisjonsmesteren (B.tr.dch = divisjonen) gir esset hans, slik det sto i kampen, fullt trent og på taket ditt.
   S.lad.ace = divisjonene der esset er gitt, S.lad.acs = artene hver mester har gitt (navn → id-er), så en mester i flere divisjoner gir en ny. res.ace til
   resultatskjermen: { id, sh, lv, item, by, u } (u = Pokémonen), eller raid: 1 når den legendariske venter som raid. */
function divAce(B, res) {
  const L = S.lad, d = B.tr.dch | 0, who = B.tr.n; if (!d || !who) return null;
  const got = L.ace || (L.ace = []); if (got.includes(d)) return null;
  const acs = L.acs || (L.acs = {}), used = acs[who] || [], f = B.foe.slice().reverse().find(x => x.src && !used.includes(x.id)) || B.foe[B.foe.length - 1];
  if (!f || !f.src) return null;
  got.push(d); acs[who] = used.concat(f.id);
  const src = f.src, sh = src.sh === 1 ? 1 : 0, lv = Math.max(1, Math.min(lvCap(), f.lv || src.lv || 50));
  if (isLeg(f.id) && praidAdd({ id: f.id, sh }, '', who)) return (res.ace = { id: f.id, sh, by: who, raid: 1 });
  const m = addMon(f.id, lv, sh, 0, src.g);
  m.iv = [31, 31, 31, 31, 31, 31]; if (src.nat != null) m.nat = src.nat; m.ev = divEv(f.id);
  if (Array.isArray(src.mv) && src.mv.length) { const own = movesAt(f.id, lv); m.mv = src.mv.slice(0, 4); const tm = m.mv.filter(x => !own.includes(x)); if (tm.length) m.tm = (m.tm || []).concat(tm.filter(x => !(m.tm || []).includes(x))); }
  if (src.item && HELD[src.item]) m.item = src.item;
  m.from = who;
  return (res.ace = { id: f.id, sh, lv, item: m.item || '', by: who, u: m.u });
}
/* De pseudo-legendariske (første form): Dratini, Larvitar, Bagon, Beldum, Gible og Deino. */
const PSEUDO = [147, 246, 371, 374, 443, 633];
const giveCharm = res => { S.charm = (S.charm || 0) + CHARM.n; res.perks.push(`Shiny Charm: ${CHARM.m}× shiny odds in your next ${S.charm} focus sessions.`); };
/* CYNTHIA OG GHETSIS (cg1, Jazz 25.11: «det å slå cynthia eller Ghetsis skal gi vanlig raid (1 forsøk) ikke gress»): en legendarisk fra dem (tr.sp, i
   ligaen og som toppboss i Battle Frontier) venter som et raid med ETT forsøk, ikke i gresset. Det er pakke-raidet (praidAdd, S.praid) med navnet på
   bossen (by): intro, arena og nivå som et raid (nivået settes etter laget nå), og det vanlige raidet (S.raid) røres ikke. Står det alt et pakke-raid
   eller et slikt raid og venter, kommer det nye i tillegg: hvert har sitt eget kort og sitt ene forsøk. Hvem det er, trekkes med legEnc, samme lodd som
   møtet i gresset ga (faste odds blant de legendariske i områdene dine, også en du har), så bare formen er ny. res.lr = nøklene til raidene. Har arten
   ikke noe raid, venter den i gresset som før. Alle andre gir møtet i gresset (pushEnc). */
function legPrize(res, tr) {
  const e = legEnc();
  if (tr && tr.sp && praidAdd(e, '', tr.n)) { (res.lr = res.lr || []).push(e.pr); return; }
  pushEnc(res, e);
}
/* Det de sjeldne bossene gir i tillegg, likt i ligaen og i Battle Frontier. Belønningen følger sjeldenheten:
   klasse 7 gir sjeldne møter og av og til et pseudo-legendarisk, klasse 8 alltid et pseudo-legendarisk, klasse 9 et legendarisk, et pseudo-legendarisk og en Shiny Charm.
   De gir også det som trengs for å fange de aller sjeldneste: Dusk Balls, og fra klasse 8 av og til en Golden Razz Berry. De aller største kan gi Sacred Ash
   (aldri flere enn du kan bære). På Easy er det legendariske møtet fra klasse 9 en sjanse (diff().lg), ikke en selvfølge.
   tr = treneren (B.tr): fra Cynthia og Ghetsis er den legendariske et raid (legPrize), fra de andre et møte i gresset som før. */
function rareLoot(ci, res, give, ty, tr) {
  const hit = p => Math.random() < p, enc = o => pushEnc(res, genEnc(o));
  if (hit(MSTONE[ci - 7] || 0)) give('mstone', 1);
  if (ci === 7) { if (hit(0.3)) give('dusk', 2); give('candy', 3); give('ultra', 2); give('stone', 1); give('maxp', 1); give('revive', 1); enc({ ty, min: 3, luck: 2 }); enc({ min: 3, luck: 2 }); enc({ min: 2, luck: 1.5 }); if (hit(0.35)) enc({ ids: PSEUDO }); }
  if (ci === 8) { give('dusk', 2); if (hit(0.35)) give('gberry', 1); give('candy', 4); give('ultra', 3); give('stone', 1); give('maxrev', 1); enc({ ty, min: 3, luck: 2 }); enc({ min: 3, luck: 2 }); enc({ min: 2, luck: 1.5 }); enc({ ids: PSEUDO }); if (hit(0.25)) giveCharm(res); }
  if (ci === 9) { give('dusk', 3); give('gberry', 1); if (hit(0.5) && (S.items.ash || 0) < SHOP.ash.max) give('ash', 1); give('candy', 6); give('ultra', 5); give('stone', 2); give('maxrev', 2); if (hit(diff().lg == null ? 1 : diff().lg)) legPrize(res, tr); else enc({ ids: PSEUDO }); enc({ ids: PSEUDO }); enc({ ty, min: 3, luck: 2 }); enc({ min: 3, luck: 2 }); giveCharm(res); }
}
/* Hva hver klasse gir ved seier (i tillegg til mynter og XP). Hver klasse har sin egen type belønning, alle bossene gir møter, og jo sjeldnere bossen er, jo mer. */
function classLoot(B, res, give) {
  const sm = B.sm, ty = [B.tr.ty], hit = p => Math.random() < p, enc = o => pushEnc(res, genEnc(o)), boost = (n, m) => { S.boost = { n, m }; res.perks.push(`Your next ${n} focus sessions give ${m}× coins.`); };
  ({
    trainer: () => { give(B.rd >= 3 ? 'great' : 'poke', 1 + (sm >= 1.5 ? 1 : 0)); if (hit(0.35)) give(B.rd >= 3 ? 'super' : 'potion', 1); if (hit(0.3)) enc({ luck: 1 }); if (hit((B.rd >= 2 ? 0.14 : 0.07) * sm)) give('candy', 1); },
    gym: () => { give('candy', 1 + (hit(0.3 * sm) ? 1 : 0)); give('super', 1); give('great', 2); enc({ ty, min: 2, luck: 1.5 }); },
    evilteam: () => { give('great', 2); if (hit(0.5)) give('ultra', 1); const loot = Math.round(200 * sm * dvCoin() * lgDc() * DVW); res.coins += loot; S.coins += loot; res.note = 'Recovered stolen coins.'; enc({ ty, min: 1, luck: 1.2 }); },
    eviladmin: () => { give('ultra', 2); if (hit(0.45)) give('stone', 1); enc({ ty, min: 2, luck: 1.5 }); enc({ min: 1, luck: 1.2 }); },
    e4: () => { give('candy', 1 + (hit(0.5) ? 1 : 0)); give('ultra', 1); give('hyper', 1); enc({ ty, min: 3, luck: 1.5 }); enc({ min: 2, luck: 1.5 }); },
    rival: () => { give('candy', 2); give('revive', 1); if (S.eggs.length < 3) { S.eggs.push({ need: 120, got: 0 }); res.items.push('1 × Egg'); } else enc({ min: 3, luck: 1.5 }); enc({ min: 2, luck: 1.5 }); enc({ min: 2, luck: 1.5 }); },
    evilboss: () => { rareLoot(7, res, give, ty); boost(2, 1.5); },
    champ: () => { rareLoot(8, res, give, ty); boost(3, 1.5); },
    supreme: () => { rareLoot(9, res, give, ty, B.tr); boost(5, 2); }
  })[B.lk || B.k]();   /* ur1: lk = klassen kampen betaler som (Steven og Blue som divisjonsmestere og i de fire) */
}
/* Ligakampen er over: XP til laget (også ved tap), og ved seier mynter, klassens belønning og noen ganger et byttetilbud. */
/* SATS PÅ DEG SELV (bel4): S.bet = { k (dagen, runden og laget), s (innsatsen), m (oddsen), p, pt (laget) }, S.betq = { k, w, n, p } (sjansen, regnet én gang
   per finale og lag), S.lad.fin = [vunnet, spilt] i finalene (minst fem før de teller). betSim spiller n kamper til BETN er nådd. */
const BETN = 160, BETEDGE = 0.9, BETMAX = 0.85, BETMIN = 0.18, BETLOW = 0.08;
const betSig = () => S.party.map(u => { const m = monBy(u); return m ? m.u + '.' + m.lv : '-'; }).join(',');
const betKey = () => (S.lad.day || '') + ':' + (S.lad.lap | 0) + ':' + betSig();
const betFinal = () => (S.lad.n | 0) === (S.lad.g4 ? DVG4.length : LAPN) - 1;
const betCap = () => Math.round(DVPURSE * divRef());
const betCan = () => !jOn() && !!S.lad.day && betFinal() && !ladDone() && !ladLost() && !dayShut() && S.party.length > 0;
const betOwn = () => { const f = S.lad.fin || [0, 0]; return f[1] >= 5 ? (f[0] + 1) / (f[1] + 2) : 0; };
const betOdds = p => p > BETMAX || p < BETLOW ? 0 : Math.min(5, Math.floor(BETEDGE / Math.max(BETMIN, p) * 20) / 20);   /* ingen odds når det er for sikkert eller for langt unna */
function betSim(n) {
  const k = betKey(), q = S.betq && S.betq.k === k ? S.betq : (S.betq = { k, w: 0, n: 0 });
  if (q.p != null) return q;
  const real = S, sr = typeof SIMRUN !== 'undefined' ? SIMRUN : 0; let w = 0, i = 0; SIMRUN = 1;
  try { for (; i < n && q.n + i < BETN; i++) { S = JSON.parse(JSON.stringify(real)); delete S.betq; delete S.bet; const B = newBattle(S.party[0]); if (autoBattle(B)) w++; } }
  finally { S = real; SIMRUN = sr; }
  q.w += w; q.n += i; if (q.n >= BETN) q.p = +Math.max(q.w / q.n, betOwn()).toFixed(3);
  return q;
}
function betPlace(s) {
  if (!betCan() || (S.bet && S.bet.k === betKey())) return null; const q = S.betq;
  if (!q || q.k !== betKey() || q.p == null) return null;
  const m = betOdds(q.p); s = Math.floor(s); if (!m || !(s > 0) || s > betCap() || s > S.coins) return null;
  S.coins -= s; S.bet = { k: betKey(), s, m, p: q.p, pt: betSig() }; save(); return S.bet;
}
/* Oppgjøret ved det første utfallet mot finalen. Et annet lag enn da du satset: innsatsen tilbake. En sats fra en annen dag eller runde: tapt. */
function betSettle(fin, win, res) {
  const T = S.bet; if (!T) return;
  const day = (S.lad.day || '') + ':' + (S.lad.lap | 0) + ':';
  if (!T.k.startsWith(day)) { S.bet = null; if (res) res.bet = { s: T.s, m: T.m, w: 0, lost: 1 }; return; }
  if (!fin) return;
  S.bet = null;
  if (T.pt !== betSig()) { S.coins += T.s; if (res) res.bet = { s: T.s, m: T.m, w: T.s, back: 1 }; return; }
  const w = win ? Math.round(T.s * T.m) : 0; S.coins += w; if (res) res.bet = { s: T.s, m: T.m, w };
}
/* VEDDEMÅL I FINALENE (bet1; dev/steg7/v2/bet_finaler.md): «Bet on yourself» i finalen i Nightfall (natt 16), Gym Leader (kamp 6) og turneringen. Samme regler som
   i ligaen: oddsen betOdds (0,9 / sjansen, høyst ×5, ingen under 8 % eller over 85 %), sjansen fra BETN simulerte finaler med laget, én sats per finale satt før
   kampen; nytt lag etter satsen gir innsatsen tilbake, og en sats fra en annen dag er tapt. Bare mynter står på spill.
   NØKKELEN: på som standard (Jazz 15.12 via huben: valg 1); localStorage 'fokusdex.betf' = '0' gir finalene uten veddemål. Taket er valg 1: finalens egen myntpremie (cap).
   S.betf = { md (modusen), k (finalen og laget), s (innsatsen), x (oddsen), p }, S.betfq = { k, w, n, p }. us = lagets u-er i turneringen (du velger dem i oppstillingen). */
let BETF = 0; try { BETF = typeof localStorage !== 'undefined' && localStorage.getItem('fokusdex.betf') !== '0' ? 1 : 0; } catch (_) {}
const BETFM = {
  fac: { fin: () => { const R = S.fac && S.fac.run; return !!R && !!R.team && R.round === FACEND && R.w === FACN - 1; }, sig: () => S.fac.run.team.map(m => m.id + '.' + m.lv).join(','),
    cap: () => { const sm = smFor('factory'), dc = diff().coin; return Math.round(FACCOIN * (30 + 12 * FACN + 15 * Math.min(3, FACEND - 1)) * sm * dc * purseM() * facDv()) + Math.round(FACROUND(FACEND) * sm * dc * facDv()); },
    battle: () => facBattle() },
  gd: { fin: () => { const R = S.gd && gdSt().run; return !!R && !!R.team && R.k === GDN; }, sig: () => gdSt().run.team.map(m => (m.u || m.id) + '.' + m.lv).join(','), cap: () => gdCoins(GDN, false), battle: () => gdBattle() },
  pwt: { fin: () => { const R = pwtRun(); return !!R && R.r === PWTN - 1; }, sig: us => (us || []).join(','), cap: () => { const R = pwtRun(), f = pwtFoe(); return Math.round(pwtCoins(f.c, R.r) * (f.mys ? DARKF : 1)); },
    battle: us => pwtBattle(us) },
};
const betfKey = (m, us) => (S.lad.day || dayKey()) + ':' + m + ':' + BETFM[m].sig(us);
const betfCan = (m, us) => !!BETF && !!BETFM[m] && !jOn() && BETFM[m].fin() && !(S.betf && S.betf.k === betfKey(m, us));
function betfSim(m, n, us) {
  const C = BETFM[m], k = betfKey(m, us), q = S.betfq && S.betfq.k === k ? S.betfq : (S.betfq = { k, w: 0, n: 0 });
  if (q.p != null) return q;
  const real = S, sr = typeof SIMRUN !== 'undefined' ? SIMRUN : 0; let w = 0, i = 0; SIMRUN = 1;
  try { for (; i < n && q.n + i < BETN; i++) { S = JSON.parse(JSON.stringify(real)); delete S.betfq; delete S.betf; if (autoBattle(C.battle(us))) w++; } }
  finally { S = real; SIMRUN = sr; }
  q.w += w; q.n += i; if (q.n >= BETN) q.p = +(q.w / q.n).toFixed(3);
  return q;
}
function betfPlace(m, s, us) {
  if (!betfCan(m, us)) return null; const q = S.betfq, k = betfKey(m, us);
  if (!q || q.k !== k || q.p == null) return null;
  const x = betOdds(q.p); s = Math.floor(s); if (!x || !(s > 0) || s > BETFM[m].cap() || s > S.coins) return null;
  S.coins -= s; S.betf = { md: m, k, s, x, p: q.p }; save(); return S.betf;
}
/* Oppgjøret i finish-funksjonen til modusen (før noe annet endres): fin = kampen var finalen, us = lagets u-er (turneringen). */
function betfSettle(m, fin, win, res, us) {
  const T = S.betf; if (!T || T.md !== m) return;
  if (!T.k.startsWith((S.lad.day || dayKey()) + ':' + m + ':')) { S.betf = null; if (res) res.bet = { s: T.s, m: T.x, w: 0, lost: 1 }; return; }
  if (!fin) return;
  S.betf = null;
  if (T.k !== betfKey(m, us)) { S.coins += T.s; if (res) res.bet = { s: T.s, m: T.x, w: T.s, back: 1 }; return; }
  const w = win ? Math.round(T.s * T.x) : 0; S.coins += w; if (res) res.bet = { s: T.s, m: T.x, w };
}
function finishLeague(B) {
  const win = B.over === 'win', L = S.lad, st = B.st, k = B.k, res = { mode: 'league', win, ups: [], items: [], encs: [], coins: 0, trade: null, perks: [], note: '', kind: k, lapDone: false };
  grantXp(B, res);
  { const fin = betFinal() && !B.ch; if (fin) { const f = L.fin || (L.fin = [0, 0]); f[1]++; if (win) f[0]++; } betSettle(fin, win, res); }   /* bel4 */
  if (win) {
    /* Rare Candy fra ligaen er skåret ned (LGCANDY) og følger fokustiden og vanskelighetsgraden (candyRoll): brøkdelen som blir igjen, er sjansen for én til. */
    const bm = B.boost.mode === 'league', give = (it, n) => { if (it === 'candy') n = candyRoll(n * LGCANDY); if (n > 0) { S.items[it] = (S.items[it] || 0) + n; res.items.push(`${n} × ${SHOP[it].n}`); } };
    const fw = firstWin(); res.coins = Math.round(LGCOIN * st.coin * dvCoin() * lgDc() * DVW * B.sm * (B.ch ? CHLCOIN : 1) * purseM()) + B.pay; S.coins += res.coins;
    if (fw) { L.fw = L.day || dayKey(); if (DVPURSE) res.perks.push(`First win tonight: the ${divOf().n} prize is paid when your round ends.`); }
    if (B.ch) chlLoot(B, res, give); else classLoot(B, res, give);
    ringAward(clsI(B.lk || k), res); rarePrize(clsI(B.lk || k), res); evPerk(res);
    if (evIs('lucky') && B.tr.boss) { pushEnc(res, genEnc({ ty: [B.tr.ty], min: 2, luck: 1.5 })); res.perks.push('Lucky Day: one more encounter.'); }
    if (bm && B.tr.boss && Math.random() < 0.5) give('candy', 1);
    /* Byttetilbud: tilfeldig, ikke hver gang (rivaler tilbyr oftest). Den du får, er på ditt nivå og i den formen nivået tillater. */
    if (B.tr.boss && k !== 'evilteam' && Math.random() < (k === 'rival' ? 0.6 : 0.3)) {
      const cap = refLv();
      res.trade = B.foe.filter(f => !isLeg(f.id)).map(f => { const lv = Math.min(f.lv, cap); return { id: fitForm(f.id, lv, 0), lv, iv: f.src.iv.slice(), nat: f.src.nat, g: f.src.g }; });
      if (!res.trade.length) res.trade = null;
    }
    /* De to spesielle gir mer av alt, og seieren huskes (S.spw). */
    if (B.tr.sp) {
      const spw = S.spw || (S.spw = {}), first = !spw[B.tr.n], extra = res.coins, sig = SPSIG[B.tr.n];
      res.coins += extra; S.coins += extra; S.items.candy = (S.items.candy || 0) + SPCANDY; S.items.mstone = (S.items.mstone || 0) + 1;
      let se = null; if (sig) { se = genEnc({ ids: [sig] }); se.sh = 1; pushEnc(res, se); }
      legPrize(res, B.tr);
      if (first) S.items.master = (S.items.master || 0) + 1;
      spw[B.tr.n] = (spw[B.tr.n] || 0) + 1;
      res.sp = { n: B.tr.n, cn: (POOL[k][B.ti][6] || {}).cn || POOL[k][B.ti][2] || '', cc: B.tr.cc || '', extra, candy: SPCANDY, sig: se ? se.id : 0, first, lr: (res.lr || []).length };
    }
    if (B.tr.dch) divAce(B, res);   /* bel2: mesterens ess, før runden avsluttes (taket er divisjonens) */
    L.best = (L.best || 0) + 1; (L.seen = L.seen || []).push(k + B.ti); L.next = null; L.fork = null; if (!B.ch) L.c = Math.min(CLIMBTOP, clsI(k)); L.won = (L.won || 0) + 1;
    if (clsI(k) >= 8) achInit().ch++;
    /* Runden er vunnet: ligaen er ferdig for i dag (én runde per ligadag), og en legendarisk kan vise seg (RAIDWIN). */
    if (++L.n >= (L.g4 ? DVG4.length : LAPN)) { L.lap++; L.n = 0; L.seen = []; L.c = 0; L.lapd = L.day || dayKey(); res.lapDone = true; divRound(true, res); raidRoll(RAIDWIN); raidUnhide(); }
  } else {
    /* Et tap avslutter runden, uansett hvem det var mot (ladLose). res.at = kampen du røk ut i (0-basert), res.left = forsøk igjen i dag. */
    /* Utfordreren koster ingenting: runden går videre til neste kamp, og ingen forsøk er brukt. */
    if (B.ch) { (L.seen = L.seen || []).push(k + B.ti); L.next = null; L.fork = null; L.n++; res.chl = { nm: B.ch.nm, win: 0 }; res.left = ladLives() - ladFails(); res.at = L.n; }
    else { res.at = L.n; res.left = ladLose(L.day || dayKey(), res); res.out = !res.left; if (res.out) raidUnhide(); }
  }
  save();
  return res;
}
/* Bytte etter en boss: du gir fra deg en fra laget og får en av deres. Sier du nei, får du et møte i stedet. */
function doTrade(x, mine) {
  const i = S.party.indexOf(mine.u); unbond(mine); dropHeld(mine); if (typeof gstNote === 'function') gstNote(mine);   /* st2: Dex husker den */
  S.mons = S.mons.filter(m => m !== mine); S.party = S.party.filter(u => u !== mine.u);
  const m = addMon(x.id, x.lv, 0, 0, x.g); m.iv = x.iv; m.nat = x.nat;
  S.party = S.party.filter(u => u !== m.u); S.party.splice(i < 0 ? S.party.length : i, 0, m.u);
  save();
  return m;
}

/* ---------- Battle Frontier ---------- */
/* Alt i Battle Frontier er på nivå 50, så alle stiller likt. En runde er FACN kamper: fire vanlige trenere og en boss. Internt heter modusen «fac».
   ET LØP (steg 1b.6, Jazz 17.11) er høyst FACEND runder (30 kamper) og slutter når runde 6 er klar: «Frontier conquered». Et tap avslutter det før.
   STYRKEN STIGER GJENNOM HELE LØPET og går aldri ned: hver vanlige trener er sterkere enn den forrige, også over rundegrensene (FACPF = midten av
   vurderingen laget deres trekkes rundt, for hver av de fire i hver runde). Runde 1 og 2 er lettere enn før og de senere tyngre: et godt lag skal klare de
   to første, og så blir det hardt. Trenerne velger også bedre for hver kamp (facSk), og fra runde 3 får de taktikk (facIq, aiIq i battle.js).
   LEIEPOOLEN blir bedre for hver runde, også i runde 5 og 6, og trekkes etter vurderingen (se «LEIEPOOLEN» under). En sjelden gang ligger
   det en sjelden ball blant de sju (shiny, ace eller en legendarisk til låns), og flaksmåleren sørger for at det aldri går for lenge mellom.
   BOSSENE (FACBOSS), en for hver runde: en leder, admin eller rival med tre Pokémon i runde 1 · runde 2 gir BRONSE · i runde 3 møter du løpets Frontier Brain
   (R.brain) og vinner SØLV · i runde 4 den samme, sterkere, for GULL · runde 5 er en av de fire store eller en rival på sitt beste · og i
   runde 6 står Brain der for tredje gang, med alt, for DIAMANT. En sjelden toppboss (klasse 7–9, bedre belønning) kan ta plassen i runde 2 og 5
   (FACTOP). Symbolene (S.fac.sym: 0–4, det høyeste du har vunnet) er medaljer under Profile, med premie første gang (ACH «fsym» i game.js).
   MYNTENE flater ut etter runde 4 (seieren og rundepremien), så et langt løp ikke gir urimelig mye. */
const FACLV = 50, FACN = 4, FACEND = 4, FACROUND = r => 200 + 100 * Math.min(3, r - 1);
/* NIGHTFALL (nf1): hver akt har sin vokter (wd = plassen i WARDEN) og sitt segl (sym 1–4, S.fac.sym er uendret). Tallene er de bossene hadde før. */
const FACBOSS = [
  { wd: 0, mons: 3, iv: 8, ev: 0, q: 1, slack: 0, sk: 0.74, iq: 0, sym: 1 },
  { wd: 1, iv: 13, ev: 8, q: 2, slack: 14, sk: 0.82, iq: 0.3, sym: 2 },
  { wd: 2, iv: 21, ev: 16, q: 2, slack: 99, sk: 0.9, iq: 0.6, sym: 3 },
  { wd: 3, iv: 24, ev: 16, q: 2, slack: 99, sk: 0.96, iq: 0.8, sym: 4 }
];
const FACDRAFT = [1, 3];
/* Navnet på modusen står her og bare her (skjermene leser FACNAME). FACACT = aktene, FACSYM = seglene vokterne gir (Wolf Sigil …). */
const FACNAME = 'Nightfall', FACACT = ['', 'Dusk', 'Midnight', 'The Small Hours', 'Daybreak'];
const FACSYM = ['', 'Wolf', 'Moon', 'Dream', 'Sun'], FACTOP = [0, 0, 0, 0];
const facBossOf = r => FACBOSS[Math.max(0, Math.min(FACEND, r) - 1)];
/* Sjansen for at bossen i runde r er en toppboss (klasse 7–9; up = 1.5 på Frontier-bonusdagen), og hvor ofte en vanlig trener velger det beste
   angrepet (w = 0–3: hvilken trener i runden). Egne navn fordi sandkassa viser dem (sbxFacPeek i show.js). */
const facTopP = (r, up = 1) => Math.min(0.6, (FACTOP[Math.max(0, Math.min(FACEND, r) - 1)] || 0) * up), facSk = (r, w) => Math.min(0.95, 0.3 + 0.1 * r + 0.08 * w);
/* Taktikken i Frontier: ingen i runde 1 og 2, så litt mer for hver runde og kamp. Vanskelighetsgraden teller som ellers (Easy ingen, Normal halvparten). */
const facIq = (r, w) => r < 3 ? 0 : Math.min(0.5, 0.15 * (r - 2) + 0.03 * w), facIqD = () => Math.max(0, Math.min(1, (diff().sk - 0.7) / 0.3));
/* Hvor god en leie-Pokémon er, i merker (1–5, se facRate lenger ned), og ballen den ligger i før den åpnes. */
const facStars = m => facRate(m).n;
const facBall = m => { const n = facStars(m); return n >= 4 ? 'ultra' : n === 3 ? 'great' : 'poke'; };
/* Rollen på kortet (gx2, v112): rollen settet har, lest av angrepene (roleOfSet, navnet fra ROLEN: Attacker, Sweeper, Wall, Disruptor, Support,
   Trick Room eller Weather). Før var den lest av verdiene («Heavy hitter», «Speedster»); det verdiene sier, står i linja under («Fast», «Bulky»). */
const facRole = m => ROLEN[roleOfSet(m.mv || [])];
/* LEIEPOOLEN (steg 1c.2). Før ble artene trukket etter samlet basisverdi (FACBST), og i de høye rundene gikk de samme igjen: 400 tilbud ga
   90 arter i runde 4, 37 i runde 5 og 17 i runde 6, der Metagross, Tyranitar og Archeops var med i over halvparten. Nå trekkes de etter
   vurderingen (facRate), så en art med lavere verdier, men gode angrep eller en sterk evne, er med der den hører hjemme (Gengar, Starmie,
   Darmanitan i de høye rundene): 195, 152 og 102 arter i runde 4, 5 og 6, og ingen er med i mer enn hvert tiende tilbud (sim/facvar2.js).
     FACPB[runde]          midten leie-Pokémonene trekkes rundt, i vurderingen de får med rundens IV-er
     FACPF[runde][trener]  midten for lagene til de fire vanlige trenerne (stiger hele veien, aldri ned)
     FACPH                 halve bredden på vinduet (leie, trenere): artene nær midten trekkes oftest
     FACIVF[runde][trener] IV-grunnlaget til trenerne (som før 1c: −11 → 7 til runde 3, så 8, 9 og 10); leie-Pokémon får 4 per runde
     FACNATP[runde]        hvor ofte en leie-Pokémon har naturen som passer den (facNat) i stedet for en tilfeldig: aldri i runde 1 og 2,
                           alltid i runde 6. Slik blir de beste rundene bedre uten at utvalget av arter må snevres inn til de aller sterkeste.
   Tallene er satt så snittet er det samme som før 1c, målt med de nye settene (sim/facband.js). facPow(art) = artens vurdering med IV 15
   (tabellen FACPW i data2.js, laget av work/tools/facpow.js), og FACIVP = hvor mye ett IV-poeng flytter vurderingen.
   VARIASJONEN: de siste FACSEENN artene du har fått tilbud om (S.fac.seen), trekkes sjeldnere (FACSEENW), blant de sju er det aldri mer enn to
   med samme hovedtype, og den andre av en type trekkes sjeldnere enn den første. */
const FACPB = [67, 72, 77, 81, 85, 88], FACPF = [[14, 18, 22, 26], [36, 39, 42, 45], [53, 53, 55, 56], [60, 61, 61, 61], [63, 63, 63, 64], [64, 64, 64, 64]], FACPH = [30, 18], FACPUP = 1.8;
const FACIVF = [[-11, -9, -6, -4], [-3, -1, 1, 3], [4, 5, 6, 7], [8, 8, 8, 8], [9, 9, 9, 9], [10, 10, 10, 10]], FACIVP = 0.6, FACSEENN = 50, FACSEENW = 0.1, FACNATP = [0.5, 0.6, 0.7, 0.8, 0.9, 1];
const facPow = id => +FACPW.substr((id - 1) * 2, 2) || 0;
/* Slaking (289) er ute til Truant virker i kampmotoren (fa4, 9.12): uten ulempen er den sterkere enn den skal være. */
const facFit = id => id !== 289 && !isLeg(id) && !(D(id)[6] & 4) && !(EVO[id] && EVO[id].length) && reqLv(id) <= FACLV + 12;
const facIvs = b => Array.from({ length: 6 }, () => Math.max(0, Math.min(31, b + 6 + rnd(14))));
/* w = hvilken trener i runden (0–3) laget er til; uten w er det en leie-Pokémon. tys = hovedtypene som alt er trukket (bare for de sju).
   ro = runden rollen til en leie-Pokémon trekkes for (trappa, ROLER1), når den er en annen enn r: et heldig løp trekker arten, IV-ene og naturen for
   runden + FACGXR, men rollen for den virkelige runden (gx7). Uten ro er det r. */
/* a2: dp = hvor mye lettere en trener trekkes (FACFAD for de tre ved siden av esset). */
const FACFSNN = 40, FACFSNW = 0.12;
const FACFAR = 1, FACFAD = 8, FACFA = 1, FACFADD = [8, 3, 0], FACEZ2 = { iv: 0.5, sk: 0.75, mons: 3 };
function facMon(r, used, w, tys, wide, ro, dp) {
  const ri = Math.max(0, Math.min(FACEND, r) - 1), foe = w != null, wi = Math.max(0, Math.min(3, w | 0)), ivb = foe ? FACIVF[ri][wi] : 8 + 3 * r;
  const c = (foe ? FACPF[ri][wi] - (dp || 0) : FACPB[ri]) - FACIVP * (Math.max(0, Math.min(31, ivb + 12.5)) - 15), h = FACPH[foe ? 1 : 0] + (wide || 0);
  /* v149: motstanderne husker artene de alt har sendt i løpet (S.fac.fsn), så samme art ikke går igjen kamp etter kamp. */
  const seen = !foe && S.fac && S.fac.seen ? S.fac.seen : [], fsn = foe && S.fac && S.fac.fsn ? S.fac.fsn : [], pool = []; let tot = 0;
  for (let id = 1; id <= 649; id++) {
    if (!facFit(id) || used.has(id) || (tys && (tys[D(id)[1]] || 0) >= 2)) continue;
    const dist = Math.abs(facPow(id) - c); if (dist > h) continue;
    const wg = (0.5 + 0.5 * (1 - dist / h)) * (seen.includes(id) ? FACSEENW : 1) * (fsn.includes(id) ? FACFSNW : 1) * (tys && tys[D(id)[1]] ? 0.6 : 1) * (!foe ? Math.pow(FACPUP, (facPow(id) - c) / 10) : 1); pool.push([id, wg]); tot += wg;
  }
  if (pool.length < 6) return wide > 40 ? facMon(r, used, w, null, wide, ro, dp) : facMon(r, used, w, tys, (wide || 0) + 8, ro, dp);
  let x = Math.random() * tot, id = pool[pool.length - 1][0]; for (const [i, wg] of pool) { x -= wg; if (x <= 0) { id = i; break; } }
  used.add(id); if (foe && S.fac) { S.fac.fsn = (S.fac.fsn || []).concat(id).slice(-FACFSNN); } if (tys) tys[D(id)[1]] = (tys[D(id)[1]] || 0) + 1;
  return facSet({ id, lv: FACLV, sh: 0, iv: facIvs(ivb), ev: [0, 0, 0, 0, 0, 0], nat: !foe && Math.random() < FACNATP[ri] ? facNat(id) : rnd(25) }, foe || ro === 0 ? 0 : ro || ri + 1);
}
/* ---------- NFO (v2-nfo, 15.12): MOTSTANDERLAGENE I NIGHTFALL ----------
   Jazz 15.12: «En ting som også må sjekkes i nightfall er motstandernes lag. De er ofte veldig enkle og veldig mye av de samme pokemons hele tiden,
   er nesten ikke forskjell på lagene.» Gjennomgangen og briefen: NIGHTFALL_MOTSTANDERE.md i det private repoet; tallene står i nfo.md der.
   Alt her står bak NØKKELEN NFO (ved NF2 over): uten den er lagene og settene de samme som før. Koden nås bare fra Nightfalls motstandersti (facFoe og
   facStart), aldri fra Gym Leader (gdMon/gdFoe), ligaen eller leie-Pokémonene dine.
   P1 UTVALGET. De tre ved siden av esset trekkes fra egne vinduer: NFOPF = midten i facPow per akt og trener (Easy og Normal trekker FACFADD fra, som før),
     NFOPH = halve bredden. Dusk hadde 55 arter (mest Normal og Bug, med Spinda, Smeargle og Ditto), nå rundt 170. Styrken holdes nede med IV-ene (NFOIVF)
     og ikke med svake arter, som Battle Factory i Emerald. NFOBAN (Ditto, Smeargle, Wobbuffet og Unown) brukes aldri av motstanderne: de kan for lite.
     Esset trekkes fortsatt som en leie-Pokémon (det er den du kan bytte til deg), men med motstandernes minne i stedet for tilbudene dine (S.fac.seen).
     REKKEFØLGEN: planen først (hazard, vær eller Trick Room), esset sist bare av og til (NFOLAST), ellers tilfeldig. Før sto den sterkeste sist i 93 %.
     Kolonne 4 i NFOPF og NFOIVF er Hunter-noden (ett steg senere; den finnes bare med FACFORK).
   P2 MINNET. Alt motstanderne stiller i et løp (de tre, esset, kjernene og vokterlaget) står i S.fac.fsn og trekkes sjeldnere (FACFSNW), og ingen art står i
     to kamper på rad (R.nfl = artene i forrige kamp). S.fac.fsx = artene fra de NFOFSXN siste løpene (nyeste først) med vektene NFOFSXW, så runde 2 samme
     dag og neste kveld ikke møter de samme igjen. facStart legger løpet som var inn i S.fac.fsx før S.fac.fsn tømmes. */
const NFOBAN = new Set([132, 235, 202, 201]);
const NFOPF = [[35, 35, 35, 37], [41, 42, 42, 44], [44, 45, 46, 48], [49, 50, 50, 51]], NFOPH = 24, NFOIVF = [[-9, -9, -9, -7], [-8, -8, -8, -6], [-6, -5, -4, -2], [-4, -4, -4, -3]], NFOAIV = [-2, -2, 0, 0], NFOAC = [0, 0, 0, 0], NFOFREE = [8, 8, 0, 0];
const NFOFSNN = 70, NFOFSNW = 0.04, NFOFSXN = 6, NFOFSXW = [0.2, 0.2, 0.5, 0.5, 0.5, 0.5], NFOLAST = 0.35;
/* Minnet som vekter (1 = ikke møtt): S.fac.fsn (dette løpet, NFOFSNW) og S.fac.fsx (de siste løpene, ganget sammen). */
function nfoMem() {
  const F = S.fac || {}, M = new Map();
  for (const id of F.fsn || []) M.set(id, NFOFSNW);
  (Array.isArray(F.fsx) ? F.fsx : []).forEach((l, k) => { for (const id of new Set(Array.isArray(l) ? l : [])) M.set(id, (M.get(id) || 1) * (NFOFSXW[k] == null ? 1 : NFOFSXW[k])); });
  return M;
}
/* Et lag er stilt: inn i minnet for løpet, og husket som forrige kamp. */
function nfoSeen(R, ids) { if (!S.fac) return; S.fac.fsn = (S.fac.fsn || []).concat(ids).slice(-NFOFSNN); if (R) R.nfl = ids.slice(); }
/* facStart: løpet som var, inn i S.fac.fsx (nyeste først), før S.fac.fsn tømmes. */
function nfoRunEnd() { const F = S.fac, l = (F.fsn || []).filter((x, i, a) => a.indexOf(x) === i); if (l.length) F.fsx = [l].concat(Array.isArray(F.fsx) ? F.fsx : []).slice(0, NFOFSXN); }
/* Én art fra vinduet (midten c, halve bredden h): nær midten trekkes oftest, og minnet (M) trekker ned. ok(id) snevrer inn (en kjerne eller en liste):
   da holder én kandidat, og vinduet utvides bare én gang. up = leie-vekten (FACPUP) som for esset, xw(id) = en vekt til (esset: trenerens typer). 0 = ingen. */
function nfoPick(c, h, used, M, ok, up, xw) {
  for (let g = 0, G = ok ? 2 : 4; g < G; g++, h += 8) {
    const pool = []; let tot = 0;
    for (let id = 1; id <= 649; id++) {
      if (used.has(id) || NFOBAN.has(id) || !facFit(id) || (ok && !ok(id))) continue;
      const p = facPow(id), dist = Math.abs(p - c); if (dist > h) continue;
      const wg = (0.5 + 0.5 * (1 - dist / h)) * (M.get(id) || 1) * (up ? Math.pow(FACPUP, (p - c) / 10) : 1) * (xw ? xw(id) : 1); pool.push([id, wg]); tot += wg;
    }
    if (pool.length >= (ok ? 1 : 6) || (g === G - 1 && pool.length)) { let x = Math.random() * tot, id = pool[pool.length - 1][0]; for (const [i, wg] of pool) { x -= wg; if (x <= 0) { id = i; break; } } return id; }
  }
  return 0;
}
/* IV-ene flyttes mot styrken treneren ellers ville hatt, for en art fra en liste langt fra midten (som nfCoreMon). */
const nfoShift = (c, id) => Math.max(-NFTRIV, Math.min(NFTRIV, Math.round((c - facPow(id)) / FACIVP)));
/* En Pokémon uten sett: arten, IV-ene og naturen (nfoBase), rollen med trenerens stil (nfoRole, som facSetW) og settet først når laget står (nfoBuild). */
const nfoBase = (id, ivb, ri) => ({ m: { id, lv: FACLV, sh: 0, iv: facIvs(ivb), ev: [0, 0, 0, 0, 0, 0], nat: Math.random() < FACNATP[ri] ? facNat(id) : rnd(25) } });   /* nfo4: naturen */
function nfoRole(p, st) {
  p.K = LEGSET[p.m.id] ? null : rentKit(p.m); if (!p.K) return (p.r = null);
  const W0 = rentRoleFit(p.m).W, W = {}; for (const k in W0) W[k] = W0[k] * (st && st[k] != null ? st[k] : 1);
  return (p.r = Object.keys(W).length ? pickW(W) : null);
}
function nfoBuild(p) { let mv = null; R_VARY = 1; try { mv = p.r && p.K ? roleBuild(p.K, p.r) : null; } finally { R_VARY = 0; }   /* nfo7: lagregelen som i utkastene */
  p.m.mv = mv && mv.length === 4 ? mv : rentMoves(p.m); rHistAdd(p.m.mv); return p.m; }
/* Esset: trukket som en leie-Pokémon fra akten r (FACPB, IV 8 + 3r, naturen som passer med FACNATP), men med motstandernes minne, og helst blant
   trenerens typer (tys, NFOACEW). nfo6: ba = akten kampen står i; NFOAC[ba] trekker midten ned og NFOAIV[ba] IV-ene (uten å flytte midten), så gapet
   til de tre holder seg innen 30. */
function nfoAce(r, used, M, tys, ba) {
  const ri = Math.max(0, Math.min(FACEND, r) - 1), bi = Math.max(0, Math.min(FACEND, ba || r) - 1), ivb = 8 + 3 * r + (NFOAIV[bi] || 0), c = FACPB[ri] - (NFOAC[bi] || 0) - FACIVP * (Math.max(0, Math.min(31, 8 + 3 * r + 12.5)) - 15);
  const xw = tys && tys.length ? id => (tys.includes(D(id)[1]) || tys.includes(D(id)[2]) ? NFOACEW : 1) : null;
  const id = nfoPick(c, FACPH[0], used, M, null, 1, xw) || nfoPick(c, 999, used, M); used.add(id);
  const p = { m: { id, lv: FACLV, sh: 0, iv: facIvs(ivb), ev: [0, 0, 0, 0, 0, 0], nat: Math.random() < FACNATP[ri] ? facNat(id) : rnd(25) } }; p.m.fa = 1; return p;
}
/* Rekkefølgen: planen først (hazard, vær eller Trick Room), esset sist med sjansen NFOLAST, resten tilfeldig. */
const nfoPlan = m => { const r = roleOfSet(m.mv || []); return r === 'tr' || r === 'wx' || (r === 'support' && (m.mv || []).some(x => R_HAZ.has(MOVES[x][0]))); };
function nfoOrder(t) {
  const lead = t.find(nfoPlan) || null, ace = t.find(m => m.fa) || null, last = !!ace && ace !== lead && Math.random() < NFOLAST, rest = t.filter(m => m !== lead && !(last && m === ace));
  for (let j = rest.length - 1; j > 0; j--) { const q = rnd(j + 1), x = rest[j]; rest[j] = rest[q]; rest[q] = x; }
  return (lead ? [lead] : []).concat(rest, last ? [ace] : []);
}
/* P3 TEMA OG ROLLER. Treneren trekkes før laget: rollelista for natta (R.nfc, nfoCast) gir hver av de tolv vanlige kampene sin trener, uten noe navn to
     ganger og med hver nattrener høyst én gang (med NF2 er hver kamp en nattrener med sjansen NFTRP). Hver trener har sine akter og sin liste per akt
     (NFOCLS for klassene i POOL.trainer, NFONT for nattrenerne i NFTR; laget av work/tools/nfocls.js, og ingen art står hos to trenere i samme akt).
     Laget er NFOTH fra lista (vanlig, uvanlig eller sjelden: NFOTIER), én fri fra vinduet og esset, som trekkes helst blant trenerens typer (NFOACEW).
     Da hinter klassen om laget uten å røpe det: kortet før kampen har ingen typetekst (Jazz 8.12: «Det skal ikke røpes før kampen»).
     STILEN (rollevekter, som vokterne i NFSTYLE) legges på rollen hver av de fire får.
     LAGSJEKKEN: høyst 2 med samme hovedtype (3 hos en trener med typer), høyst 2 som bygger seg opp, og fra Midnight minst én som gjør noe annet enn å
     angripe. Består ikke laget, trekkes det på nytt (høyst NFOTRY ganger, og det med færrest brudd beholdes). Settene bygges først når laget står, så
     ingenting ubrukt havner i historikken (S.fac.rh).
     De nye nattrenerne (Jogger, Sailor, Worker og Pokémon Breeder: nfo: 1 i NFTR) finnes bare med NFO, så hver akt har minst fire. */
/* NFOCLS[ci] (POOL.trainer) og NFONT[nt] (NFTR): aktene, typene (esset trekkes helst blant dem), stilen (rollevekter, som NFSTYLE) og listene per akt [vanlige, uvanlige, sjeldne]. Laget av work/tools/nfocls.js. */
const NFOCLS = [
  { a: [1, 2], t: [0, 2, 6], st: { atk: 1.5, setup: 1.2, wall: 0.7 }, l: { 1: [[20, 28, 162, 166, 203, 206, 234, 242, 264, 267, 295, 402], [], [31, 57]], 2: [[20, 24, 28, 31, 162, 166, 203, 206, 234, 242, 267, 402], [], [34, 217]] } },
  { a: [1, 2], t: [11, 17, 0], st: { status: 1.4, support: 1.3, atk: 0.9 }, l: { 1: [[40, 71, 154, 182, 189, 192, 275, 301, 332, 547, 549, 573], [], [286, 254]], 2: [[40, 71, 154, 182, 189, 192, 275, 332, 497, 547, 549], [413], [45, 103]] } },
  { a: [1, 2], t: [6, 11, 3], st: { status: 1.3, setup: 1.2, atk: 1 }, l: { 1: [[12, 15, 47, 49, 168, 213, 269, 291, 313, 314, 416, 542], [], [205, 284]], 2: [[12, 15, 47, 49, 168, 213, 269, 291, 313, 314, 416, 542], [], [205, 284]] } },
  { a: [1, 2], t: [5, 4, 1], st: { wall: 1.3, support: 1.5, atk: 1 }, l: { 1: [[51, 76, 105, 139, 185, 232, 346, 409, 411, 476], [107, 237], [141, 338]], 2: [[51, 76, 105, 139, 141, 185, 232, 337, 338, 346, 409], [565], [526, 558]] } },
  { a: [1, 2], t: [10, 14], st: { atk: 1.3, wx: 1.4, support: 0.9 }, l: { 1: [[87, 91, 222, 272, 319, 321, 368, 457, 594], [124, 362, 471], [62, 171]], 2: [[55, 87, 91, 171, 195, 199, 222, 279, 321, 395, 419, 457], [], [73, 516]] } },
  { a: [1, 2], t: [2, 0], st: { atk: 1.4, support: 1.2, setup: 1 }, l: { 1: [[83, 164, 178, 277, 414, 441, 528], [357, 469, 587], [334, 22]], 2: [[22, 83, 164, 277, 334, 414, 441, 528], [424, 463, 469, 626], [581, 521]] } },
  { a: [2, 3], t: [1, 5], st: { atk: 1.6, setup: 1.3, status: 0.6 }, l: { 2: [[57, 62, 68, 106, 107, 237, 448, 538], [257, 500], [297, 620]], 3: [[57, 62, 106, 107, 297, 538], [139, 185, 337, 338, 411, 526], [348, 534]] } },
  { a: [2, 3], t: [13, 7], st: { status: 1.4, tr: 1.6, support: 1.2 }, l: { 2: [[97, 122, 178, 326, 561, 576, 606], [], [475, 80]], 3: [[80, 97, 122, 178, 199, 326, 437, 475, 528, 561, 576, 606], [], [518, 579]] } },
  { a: [1, 2], t: [10, 4], st: { wall: 1.4, status: 1.1, atk: 1 }, l: { 1: [[119, 211, 224, 279, 342, 367, 369, 550, 565, 618], [623], [344, 464]], 2: [[119, 211, 224, 319, 340, 342, 367, 368, 369, 423, 550, 618], [], [99, 226]] } },
  { a: [2, 3], t: [12, 8, 3], st: { status: 1.5, support: 1.3, atk: 0.9 }, l: { 2: [[26, 89, 110, 462, 569, 587, 601], [208, 303], [181, 101]], 3: [[26, 89, 101, 110, 310, 462, 569, 587, 601], [24, 171, 317], [466, 523]] } },
  { a: [3, 4], t: [], st: { atk: 1.2, setup: 1.3, support: 1.1 }, l: { 3: [[38, 392, 395, 407, 428, 461, 471, 497, 545, 549, 571], [596], [212, 508]], 4: [[134, 212, 214, 282, 392, 395, 407, 461, 471, 497, 545, 571], [], [65, 169]] } },
  { a: [3, 4], t: [], st: { atk: 1.1, support: 1.3, setup: 1.1 }, l: { 3: [[38, 392, 395, 407, 428, 461, 471, 497, 545, 549, 571], [596], [212, 508]], 4: [[134, 212, 214, 282, 392, 395, 407, 461, 471, 497, 545, 571], [], [65, 169]] } },
  { a: [3, 4], t: [], st: { wall: 1.3, status: 1.2, support: 1.2 }, l: { 3: [[31, 34, 45, 71, 76, 87, 91, 103, 124, 154, 157, 186], [], [160, 131]], 4: [[31, 34, 40, 45, 87, 91, 103, 124, 154, 186, 197, 199], [], [9, 131]] } },
  { a: [3, 4], t: [], st: { wall: 1.4, support: 1.2, status: 1.1 }, l: { 3: [[31, 34, 45, 71, 76, 87, 91, 103, 124, 154, 157, 186], [], [160, 131]], 4: [[31, 34, 40, 45, 87, 91, 103, 124, 154, 186, 197, 199], [], [9, 131]] } },
  { a: [2, 3], t: [11, 10, 2], st: { support: 1.3, wall: 1.2, atk: 1 }, l: { 2: [[254, 272, 357, 389, 421, 455, 460, 465, 470, 512, 556, 586], [], [407, 286]], 3: [[189, 192, 254, 272, 275, 357, 389, 455, 460, 465, 512, 586], [], [423, 286]] } },
  { a: [3, 4], t: [15, 9], st: { setup: 1.5, atk: 1.4, wx: 1.2 }, l: { 3: [[181, 219, 229, 323, 324, 334, 467, 500, 514, 631], [78, 257], [6, 621]], 4: [[219, 229, 323, 324, 334, 500, 514, 621, 631], [], [59, 555]] } },
  { a: [3, 4], t: [1, 5, 8], st: { setup: 1.6, atk: 1.3, status: 0.7 }, l: { 3: [[68, 237, 454], [141, 208, 227, 303, 306, 346, 409, 476, 560], [620, 448]], 4: [[68, 237, 286, 448, 454, 475, 620], [139, 141, 185, 337, 346], [308, 437]] } }];
const NFONT = [
  { a: [1, 2], t: [2], st: { status: 1.3, atk: 1.2 }, l: { 1: [[83, 164, 178, 277, 414, 441, 528], [357, 469, 587], [334, 22]], 2: [[22, 83, 164, 277, 334, 414, 441, 528], [424, 463, 469, 626], [581, 521]] } },
  { a: [1], t: [16, 0], st: { atk: 1.4, support: 1.2 }, l: { 1: [[53, 229, 262, 359, 432, 505], [352, 586], [461, 626]] } },
  { a: [1], t: [3, 0, 16], st: { status: 1.6, atk: 1 }, l: { 1: [[24, 89, 317], [335, 351, 400, 531], [591, 454]] } },
  { a: [1, 2], t: [16, 3], st: { status: 1.4, setup: 1.1 }, l: { 1: [[302, 336, 510, 569, 625], [442], [560, 571]], 2: [[302, 336, 359, 505, 510, 571, 625], [317], [545, 560]] } },
  { a: [2], t: [16, 3, 8], st: { support: 1.3, status: 1.3 }, l: { 2: [[229, 262, 411, 430, 432, 454, 461, 476], [306], [435, 227]] } },
  { a: [2], t: [10], st: { wall: 1.3, atk: 1.1 }, l: { 2: [[119, 211, 224, 319, 340, 342, 367, 368, 369, 423, 550, 618], [], [99, 226]] } },
  { a: [2], t: [14], st: { wx: 1.8, atk: 1.1 }, l: { 2: [[124, 362, 471, 584, 614, 615], [], [365, 478]] } },
  { a: [2, 3], t: [17, 0, 13], st: { support: 1.3, wall: 1.2 }, l: { 2: [[53, 301, 573], [264, 295, 335, 351, 352, 400, 428, 531], [474, 210]], 3: [[36, 40, 53, 182, 210, 301, 573], [20, 22, 83, 162, 217], [85, 18]] } },
  { a: [3], t: [13], st: { tr: 1.6, status: 1.2 }, l: { 3: [[80, 97, 122, 178, 199, 326, 437, 475, 528, 561, 576, 606], [], [518, 579]] } },
  { a: [3, 4], t: [7], st: { status: 1.6, atk: 1 }, l: { 3: [[302, 354, 442, 478, 563], [], []], 4: [[302, 354, 442, 477, 478, 563, 593], [623], [609, 426]] } },
  { a: [2, 3], t: [7, 13], st: { status: 1.3, wall: 1.3 }, l: { 2: [[344, 354, 442, 477, 563, 623], [], []], 3: [[344, 426, 477, 593, 623], [203], []] } },
  { a: [3, 4], t: [1], st: { atk: 1.5, setup: 1.3 }, l: { 3: [[57, 62, 106, 107, 297, 538], [139, 185, 337, 338, 411, 526], [348, 534]], 4: [[57, 106, 107, 297, 538], [560], [539, 534]] } },
  { a: [4], t: [9, 11], st: { wx: 1.5, atk: 1.2 }, l: { 4: [[38, 53, 71, 136, 182, 338, 357, 549], [189, 275, 455, 465], [257, 78]] } },
  { a: [4], t: [12], st: { atk: 1.5, support: 1.1 }, l: { 4: [[26, 101, 291, 424, 428, 466, 587], [596, 618], [135, 405]] } },
  { a: [4], t: [10, 1], st: { atk: 1.3, setup: 1.2 }, l: { 4: [[55, 62, 73, 80, 99, 119, 171, 184, 319, 321, 423, 503], [], [121, 160]] } },
  { a: [4], t: [8, 5, 4], st: { wall: 1.3, support: 1.4 }, l: { 4: [[76, 208, 227, 303, 306, 411, 462, 464, 476, 598, 601], [232], [530, 632]] } },
  { a: [3, 4], t: [17, 11], st: { wall: 1.4, support: 1.3 }, l: { 3: [[242, 463, 470, 531], [332, 421, 547, 556, 591, 598], [184, 241]], 4: [[36, 210, 241, 242, 272, 463, 470, 531], [389, 421, 460, 512], [115, 143]] } }];
const NFOTH = 2, NFOTIER = [0.7, 0.25, 0.05], NFOACEW = 2.5, NFOTRY = 8;
/* Rollelista: [akt][kamp] = [k, i], k = 'c' (POOL.trainer[i]) eller 'n' (NFTR[i]). Akt 4 trekkes først (der er det færrest), og en trener som også kan
   stå i akten før, trekkes halvparten så ofte (den trengs der). Finnes ingen igjen i akten: en annen klasse som ikke er brukt. */
function nfoCast(R) {
  if (Array.isArray(R.nfc) && R.nfc.length === FACEND) return R.nfc;
  const used = new Set(), cast = [], nm = x => x[0] === 'n' ? NFTR[x[1]][0] : POOL.trainer[x[1]][0];
  const elig = (k, a) => (k === 'n' ? NFONT : NFOCLS).map((T, i) => [k, i, T]).filter(x => x[2] && x[2].a.includes(a) && (k === 'n' ? NFTR[x[1]] : POOL.trainer[x[1]]));
  for (let a = FACEND; a >= 1; a--) {
    const row = [];
    for (let w = 0; w < FACN - 1; w++) {
      const want = nf2() && Math.random() < NFTRP ? 'n' : 'c';
      let l = elig(want, a).filter(x => !used.has(nm(x)));
      if (!l.length && (want === 'n' || nf2())) l = elig(want === 'n' ? 'c' : 'n', a).filter(x => !used.has(nm(x)));
      if (!l.length) l = POOL.trainer.map((_, i) => ['c', i, NFOCLS[i]]).filter(x => x[2] && !used.has(nm(x)));
      const wt = l.map(x => x[2].a.includes(a - 1) ? 0.5 : 1); let r = Math.random() * wt.reduce((s, v) => s + v, 0), pick = l[l.length - 1];
      for (let j = 0; j < l.length; j++) { r -= wt[j]; if (r <= 0) { pick = l[j]; break; } }
      row.push([pick[0], pick[1]]); used.add(nm(pick));
    }
    cast[a - 1] = row;
  }
  return (R.nfc = cast);
}
/* Lista til treneren i akten (eller den nærmeste akten treneren har): [vanlige, uvanlige, sjeldne]. */
const nfoList = (T, a) => T.l[a] || T.l[T.a.reduce((b, x) => Math.abs(x - a) < Math.abs(b - a) ? x : b, T.a[0])] || [[], [], []];
/* Én fra lista: nivået først (NFOTIER, ganget med snittet av minnet i nivået, så et nivå der alle er møtt, sjelden trekkes; et nivå uten noen i vinduet
   faller bort), så arten i nivået. 0 = ingen i vinduet. */
function nfoPickL(L, c, used, M) {
  const W = {}; NFOTIER.forEach((p, t) => { const l = (L[t] || []).filter(id => !used.has(id) && !NFOBAN.has(id) && facFit(id) && Math.abs(facPow(id) - c) <= NFOPH + 8); if (l.length) W[t] = p * l.reduce((s, id) => s + (M.get(id) || 1), 0) / l.length; });
  if (!Object.keys(W).length) return 0; const l = L[+pickW(W)];
  return nfoPick(c, NFOPH, used, M, id => l.includes(id));
}
/* Lagsjekken: antall brudd (0 = laget består). th = treneren har typer (da 3 av samme hovedtype). */
function nfoCheck(plan, th, a) {
  let v = 0; const ty = {}; for (const p of plan) { const t = D(p.m.id)[1]; ty[t] = (ty[t] || 0) + 1; }
  if (Math.max(...Object.values(ty)) > (th ? 3 : 2)) v++;
  if (plan.filter(p => p.r === 'setup').length > 2) v++;
  if (a >= 2 && plan.every(p => !p.r || p.r === 'atk')) v++;
  return v;
}
/* P4 GJENSTANDER, NATUR OG TAKTIKK. Fra Midnight holder trenerne gjenstander (NFOHN per akt: 1, 2 og 3, ingen like) fra en Nightfall-kopi av ligaens liste
     (NFOHELD; divHeld brukes ikke): de tre ved siden av esset først (tilfeldig rekkefølge, esset sist, så gapet krymper), og hver får den første i
     rollens rekkefølge (NFOHR) som ikke er tatt. Naturen passer (facNat)
     med sjansen FACNATP for akten, som for leie-Pokémonene (før rnd(25)). Den tredje treneren i akten spiller minst NFOSK3, så den kan bytte (battle.js
     bytter fra 0,6), og fra Midnight bruker den taktikk (NFOIQ). Bare verdiene Nightfall sender inn er endret (nfoSk og nfoIq i facInfo).
     EV gis ikke: det ville gjort natta tyngre enn grunnlinjen tåler (se nfo.md). */
const NFOHELD = ['sitrus', 'lifeorb', 'leftovers', 'sash', 'expertbelt', 'lum'], NFOHN = [0, 1, 2, 3], NFOSK3 = 0.62, NFOIQ = 0.15, NFOSKM = [0.4, 0.75, 1, 1], NFOWSK = [0.55, 0.9, 1, 1];
const NFOHR = { atk: ['lifeorb', 'expertbelt', 'sash', 'sitrus'], setup: ['lum', 'lifeorb', 'sitrus', 'sash'], wall: ['leftovers', 'sitrus', 'lum'], status: ['leftovers', 'sitrus', 'lum', 'sash'],
  support: ['sash', 'leftovers', 'sitrus'], tr: ['sitrus', 'leftovers', 'lum'], wx: ['sitrus', 'sash', 'leftovers'] };
function nfoHeld(team, a) {
  const n = NFOHN[Math.max(0, Math.min(FACEND, a) - 1)] || 0; if (!n) return team;
  const ace = team.find(m => m.fa), rest = team.filter(m => m !== ace); for (let j = rest.length - 1; j > 0; j--) { const q = rnd(j + 1), x = rest[j]; rest[j] = rest[q]; rest[q] = x; }
  const got = new Set();
  for (const m of rest.concat(ace ? [ace] : []).slice(0, n)) { const it = (NFOHR[roleOfSet(m.mv || [])] || []).concat(NFOHELD).find(x => !got.has(x) && HELD[x]); if (it) { m.item = it; got.add(it); } }
  return team;
}
const nfoSk = (r, w) => w >= FACN - 2 ? Math.max(facSk(r, w), NFOSK3) : facSk(r, w) * (NFOSKM[Math.max(0, Math.min(FACEND, r) - 1)] || 1),   /* nfo9: trener 1 og 2 ganget med NFOSKM */
  nfoIq = (r, w) => Math.max(facIq(r, w), r >= 2 && w >= FACN - 2 ? NFOIQ : 0);   /* nfo8: taktikken bare for trener 3 */
/* Det vanlige laget med nøkkelen: treneren fra rollelista, NFOTH fra lista, én fri fra vinduet og esset, lagsjekken, settene, rekkefølgen og minnet. */
function nfoFoe(R, used0, hunt) {
  const rr = Math.max(1, Math.min(FACEND, R.round)), ri = rr - 1, dd = FACFADD[S.diff == null ? 2 : S.diff] || 0, hw = hunt ? Math.min(FACN - 1, R.w + 1) : R.w, wi = Math.max(0, Math.min(3, hw));
  const M = nfoMem(), used = new Set(used0); for (const id of R.nfl || []) used.add(id);
  const c = NFOPF[ri][wi] - (hunt ? 0 : dd), ivb = NFOIVF[ri][wi], [k, i] = nfoCast(R)[ri][Math.max(0, Math.min(FACN - 2, R.w))], T = (k === 'n' ? NFONT : NFOCLS)[i], L = nfoList(T, rr);
  const ar = Math.min(FACEND, rr + (hunt || (rr > 1 && S.diff !== 0) ? FACFAR : 0));
  let best = null;
  for (let g = 0; g < NFOTRY; g++) {
    const u = new Set(used), plan = [];
    for (let j = 0; j < NFOTH; j++) { const id = nfoPickL(L, c, u, M); if (!id) break; u.add(id); plan.push(nfoBase(id, ivb + nfoShift(c, id), ri)); }
    while (plan.length < 3) { const cc = c + (plan.length === 2 ? NFOFREE[ri] || 0 : 0), id = nfoPick(cc, NFOPH, u, M) || nfoPick(cc, 999, u, M); u.add(id); plan.push(nfoBase(id, ivb, ri)); }   /* nfo9: den frie som nestkommanderende (NFOFREE) */
    plan.push(nfoAce(ar, u, M, T.t, rr));
    for (const p of plan) nfoRole(p, T.st);
    const v = nfoCheck(plan, T.t.length > 0, rr);
    if (!best || v < best.v) best = { plan, v };
    if (!v) break;
  }
  const t = nfoOrder(nfoHeld(best.plan.map(nfoBuild), rr)), cnt = {}; t.forEach(m => { const y = D(m.id)[1]; cnt[y] = (cnt[y] || 0) + 1; });
  const own = new Set(Object.values(T.l).flat(2)); nfoSeen(R, t.map(m => m.id));
  const f = { ci: k === 'c' ? i : rnd(POOL.trainer.length), team: t, hint: +Object.keys(cnt).sort((a, b) => cnt[b] - cnt[a])[0], nfo: 1, th: t.filter(m => own.has(m.id)).length };
  if (hunt) f.hunt = 1;
  if (k === 'n') f.nt = i;
  return f;
}
/* P5 VOKTERNE. Med nøkkelen har de åtte nye egne lister (NFOWD i stedet for WARDEN[i][4]; Skoll, Mani, Mara og Dag er som før): ingen art er mulig ess hos to
     voktere (Sól hadde Charizard som Dag), vokterne i samme akt deler høyst én art (Dag og Sól delte åtte, Mani og Nótt tre, Skoll og Hati tre), og Draug har
     Cofagrigus, så Trick Room-stilen hans kan slå til (ingen av artene hans kunne ta rollen). Trenerne i en akt bruker ikke vokternes arter i akten (listene
     fra work/tools/nfocls.js). NFOWIV = IV-poeng til vokteren (plassen i WARDEN): Dusk-vokterne var svakere enn et vanlig ess (57 mot 64 i kortverdi), og
     Sól mistet de sterkeste ildartene til Dag. Lagt på der vwk legges på (facFoe). */
const NFOWD = { 4: [473, 131, 452, 461, 471, 478, 615, 614, 584, 124, 460, 362, 319, 365], 6: [197, 468, 479, 210, 184, 430, 452, 435, 609, 122, 429, 630, 461, 547, 623],
  7: [130, 376, 260, 131, 365, 473, 395, 530, 212, 227, 437, 87, 503, 589, 91], 8: [567, 142, 330, 623, 450, 526, 141, 464, 530, 472, 344, 473, 563, 348, 537],
  9: [398, 196, 65, 178, 561, 579, 576, 475, 437, 628, 282, 308, 606, 518, 199], 10: [157, 467, 254, 398, 553, 3, 609, 407, 45, 38, 78, 500, 229] };
const NFOWIV = { 0: 18, 4: 18, 5: 18, 1: -3, 6: -3, 7: -3, 2: -2, 8: -2, 9: -2, 3: -2, 10: 4, 11: -2 };
const nfoWdList = i => (nfo() && NFOWD[i]) || POOL.warden[i][4];
/* Vokterens lag med nøkkelen: som facWardenTeam (ett av essene først, resten blant de andre, uten artene dine), men minnet trekker ned det du har møtt,
   og ingen art fra forrige kamp. */
function nfoWardenTeam(i, n, used) {
  const d = POOL.warden[i], L = nfoWdList(i), na = (d[6] || {}).ace || 1, R = S.fac && S.fac.run, M = nfoMem(), ex = new Set(used); for (const id of (R && R.nfl) || []) ex.add(id);
  let l = L.filter(id => !ex.has(id)); if (l.length < n) l = L.filter(id => !used.has(id)); if (l.length < n) l = L.slice();
  const wpick = c => { let x = Math.random() * c.reduce((s, id) => s + (M.get(id) || 1), 0); for (const id of c) { x -= M.get(id) || 1; if (x <= 0) return id; } return c[c.length - 1]; };
  const aces = l.filter(id => L.indexOf(id) < na), ace = aces.length ? wpick(aces) : l[0], out = [ace]; let rest = l.filter(id => id !== ace);
  while (out.length < Math.max(2, n) && rest.length) { const id = wpick(rest); out.push(id); rest = rest.filter(x => x !== id); }
  return out;
}
/* SETTENE I BATTLE FRONTIER (steg 1c.2). Leie-Pokémon, trenerne og bossene i Frontier kan det formene før lærte og det de tre vanlige lærerne
   lærer bort (som toppene i ligaen), og settet bygges slik «Suggest four» gjør: det beste angrepet i hver av dens egne typer, ett som dekker det
   de ikke biter på, og ett taktisk som passer til resten (boostFits). Det regnes på det den faktisk er: verdiene med natur og IV, Mega-formen, og
   evnene som endrer slagkraften (Huge Power, Technician, Skill Link, Adaptability, Aerilate og de andre som bytter type). Før kom settet fra
   nivålista alene (foeMoves med q = 1): Starmie hadde Water Gun og Swift, Salamence ingen Dragon-angrep, og Weavile Nasty Plot.
   RENTV: mellom valg som er nesten like gode, trekkes det, og noen ganger går det taktiske ut for et fjerde angrep (RENTALL), så samme art ikke
   alltid kommer med de samme fire. fix = uten trekning (det beste hver gang): brukes når en art skal vurderes for seg (facPow).
   De legendariske har settet sitt fra LEGSET. */
const RENTV = 0.12, RENTALL = 0.25;
const RENTBAD = new Set(['Dream Eater', 'Focus Punch', 'Last Resort', 'Fake Out', 'Snore', 'Synchronoise', 'Final Gambit', 'Counter', 'Mirror Coat', 'Metal Burst', 'Endeavor', 'Bide', 'Spit Up', 'Natural Gift', 'Fling', 'Sucker Punch', 'Belch', 'Beat Up']);   /* mv2b: Beat Up (styrken regnes av laget, val ga 360) */
const RENTUTIL = { 'Reflect': 4, 'Light Screen': 4, 'Substitute': 4, 'Taunt': 4, 'Stealth Rock': 4, 'Spikes': 4, 'Toxic Spikes': 4, 'Wish': 4, 'Belly Drum': 4, 'Rain Dance': 3, 'Sunny Day': 3, 'Sandstorm': 3, 'Hail': 3, 'Roar': 3, 'Whirlwind': 3, 'Protect': 3, 'Detect': 3 };
/* mv2 (v2-movesets, 15.12): poolen i Nightfall har også egg-angrepene til linja (EGGMV) og de viktigste angrepene fra senere generasjoner for de rundt
   40 artene som kommer oftest (MVX i data2.js, laget av work/tools/latermv.js). Før var den bare generasjon 5 uten egg: Salamence og Tyranitar fikk
   aldri Dragon Dance, og Dragonite aldri Extreme Speed. nx = 1: bare generasjon 5, som før (ekspedisjonen, og panelene vurderingen måles mot). */
const rentXtra = id => { const no = (window.MVXN && MVXN[id]) || []; return eggPool(id).concat((window.MVX && MVX[id]) || []).filter(x => !no.includes(x)); };   /* mv2b: MVXN = det som gjør settet til arten svakere */
function rentPool(id, lv, nx) { return movesAt(id, lv).concat(preMoves(id, lv), tutFoe(id, lv), nx ? [] : rentXtra(id)).filter((x, i, a) => a.indexOf(x) === i && !DEADMV.has(x)); }
function rentMoves(m, fix, nx) {
  if (LEGSET[m.id]) return legSet(m.id);
  const all = rentPool(m.id, m.lv, nx); if (all.length <= 4) return all.length ? all : defaultMoves(m.id, m.lv);
  const st = statsOf(m), ab = abilityOf(m.id, m.mega), own = mTypes(m).filter(t => t >= 0), atk = st[1] * (ab === 'hugepower' || ab === 'purepower' ? 2 : 1), top = Math.max(atk, st[3], 1);
  const mvOf = x => MOVES[x][0] === 'Hidden Power' ? mvEff(null, { src: m }, MOVES[x]) : MOVES[x], tyOf = x => { const mv = mvOf(x); return ATE[ab] != null && mv[1] === 0 ? ATE[ab] : mv[1]; };
  const val = x => {
    const mv = mvOf(x), n = mv[0]; let pw = mv[2] || (n === 'Return' ? 100 : FIXED[n] ? 45 : 60); if (ab === 'technician' && pw <= 60) pw *= 1.5;
    let p = pw * (ab === 'noguard' || !mv[3] ? 1 : mv[3] / 100) * (mv[13] ? (ab === 'skilllink' ? mv[14] : (mv[13] + mv[14]) / 2) : 1);
    if (CHARGE[n] || RECHARGE.has(n)) p *= 0.55;
    if (BOOM.has(n) || RENTBAD.has(n)) p *= 0.3;
    if (mv[9] < 0) p *= 0.9; if (mv[6] === 9) p = 30; if (n === 'Future Sight' || n === 'Doom Desire') p *= 0.6;
    if (RAGE.has(n)) p *= 0.75; else if (mv[6] === 7 && mv[12].some(s => s[1] < 0)) p *= 0.85;
    if (ATE[ab] != null && mv[1] === 0) p *= 1.2;
    return p * (n === 'Foul Play' ? 0.8 : Math.max(0.45, (mv[4] === 1 ? atk : st[3]) / top)) * (own.includes(tyOf(x)) ? (ab === 'adaptability' ? 2 : 1.5) : 1);
  };
  /* Det taktiske: søvn først, så oppbygging som passer (mest for den som hever slagkraften to trinn), lammelse og brannskade, helbredelse, og
     gift og skjermer. Treffsikkerheten teller. Rene forsvarsboost og unnvikelse er sjelden verdt en plass. */
  const tact = x => {
    const mv = MOVES[x], n = mv[0], acc = mv[3] ? mv[3] / 100 : 1;
    if (n === 'Swallow' || n === 'Spit Up') return 0;
    if (mv[6] === 1) return (mv[7] === 2 ? 9 : mv[7] === 1 || mv[7] === 4 || mv[7] === 18 ? 7 : n === 'Toxic' ? 5.5 : mv[7] === 5 || mv[7] === 6 || mv[7] === 14 ? 4.5 : 2) * acc;
    if (n === 'Rest') return 4; if (mv[6] === 3) return 6;
    if (mv[12].length && mv[17] === 1) {
      const d = i => Math.max(0, ...mv[12].filter(s => s[0] === i).map(s => s[1])), off = Math.min(2, Math.max(d(2), d(4))), spe = Math.min(2, d(6));
      return off || spe ? 5.5 + 1.25 * off + 0.5 * spe + (d(3) || d(5) ? 0.5 : 0) : d(8) ? 2 : 3;
    }
    return RENTUTIL[n] || (mv[12].length || UM[n] ? 2 : 0);
  };
  const dmg = all.filter(x => MOVES[x][4] > 0).sort((a, b) => val(b) - val(a)), stat = all.filter(x => MOVES[x][4] === 0).sort((a, b) => tact(b) - tact(a)), pick = [], tys = new Set();
  /* Blant dem som er nesten like gode som den beste (f = hvor nær), trekkes det. */
  const near = (l, sc, f) => { if (!l.length) return null; if (fix) return l[0]; const b = sc(l[0]), c = l.filter(x => sc(x) >= b * f); return c[rnd(c.length)]; };
  const add = x => { if (x != null && !pick.includes(x) && pick.length < 4) { pick.push(x); if (MOVES[x][4] > 0) tys.add(tyOf(x)); } };
  for (const t of own) add(near(dmg.filter(x => tyOf(x) === t && val(x) >= 45), val, 1 - RENTV));
  const cover = x => { const t = tyOf(x); let n = 0; for (let d = 0; d < TYN.length; d++) { const best = Math.max(0, ...[...tys].map(a => CH[a][d])); if (CH[t][d] > 1 && best <= 1) n += 1; else if (CH[t][d] >= 1 && best < 1) n += 0.5; } return n; };
  const cv = x => val(x) * (1 + 0.12 * cover(x)), covs = () => dmg.filter(x => !tys.has(tyOf(x)) && !pick.includes(x)).sort((a, b) => cv(b) - cv(a));
  add(near(covs(), cv, 1 - RENTV));
  { const c2 = covs(), fits = stat.filter(x => tact(x) >= 4 && boostFits(x, pick));
    if (fits.length && !(!fix && c2.length && val(c2[0]) >= 60 && Math.random() < RENTALL)) add(near(fits, tact, 0.78)); }
  for (const x of covs()) { if (pick.length >= 4) break; if (!tys.has(tyOf(x)) && val(x) >= 40) add(x); }
  for (const x of stat) { if (pick.length >= 4) break; if (tact(x) >= 6 && boostFits(x, pick)) add(x); }
  for (const x of dmg) add(x);
  for (const x of stat) if (boostFits(x, pick)) add(x);
  return boostFix(pick, dmg, stat, tact);
}
const rentSet = m => { m.mv = rentMoves(m, 0, 1); return m; };   /* mv2: ekspedisjonen har poolen fra før (nx) */
/* ROLLENE I BATTLE FRONTIER (gx2, v112; Jazz 1.12 kl. 17.1x: «De er alt for like alle sammen … Ikke så mange forskjellige strategier heller»).
   Før hadde tre av fire sett tre skadeangrep og ett taktisk, oftest et boost, og Protect, Trick Room, vær og pigger kom aldri med (et boost slo dem
   alltid i den ene taktiske plassen). Nå får hver leie-Pokémon, trener og boss i Frontier én av sju roller når den trekkes (facSet), og settet bygges
   av rollen. ROLEK = nøklene, ROLEN = navnet i appen:
     atk      Attacker    fire skadeangrep; prioritet i egen type (eller Extreme Speed, Technician) eller U-turn/Volt Switch når poolen har det
     setup    Sweeper     et boost som passer + tre skadeangrep
     wall     Wall        helbredelse + en tilstand + Protect, Roar/Whirlwind eller et angrep til + det beste angrepet i egen type
     status   Disruptor   en tilstand (søvn, lammelse, brann, gift, Leech Seed) + Protect, Substitute, Taunt eller Encore + to skadeangrep
     support  Support     pigger, skjermer eller Tailwind (ett eller to) + Taunt, Roar, Rapid Spin eller U-turn + skadeangrep
     tr       Trick Room  Trick Room + tre skadeangrep (bare de trege: base Speed høyst 60)
     wx       Weather     vær som passer typen (regn: Water, sol: Fire, sand: Rock, hagl: Ice med Blizzard) + tre skadeangrep, helst de været styrker
   Vektene (rentRoles) leser artens base stats og poolen: en rask og sterk art får oftere Attacker og Sweeper, en tung og treg Wall og Trick Room.
   En rolle som er mer enn R_GAP under artens beste i vurderingen, faller bort (rentRoleFit), så en Volcarona aldri blir en Wall med to ruter, og
   lagregelen (R_LAST) sprer dekningen. Tallene er fra prototypen i forslaget (work/frontier/roller_kode.js; målt i work/forslag_frontier.md og
   work/frontier_v112.md): samme regning og samme trekk.
   BARE FRONTIER: ekspedisjonen (week.js) bruker fortsatt rentSet, og det faste settet (rentMoves(m, 1): FACPW, panelet i facRate og facNat) er som
   før, så tabellen FACPW gjelder. De legendariske har settet sitt fra LEGSET. Rollen på kortet leses av settet (roleOfSet: facRole), så den stemmer
   også for et byttet sett. rentKit regner som rentMoves (val og tact er de samme): endres den ene, må den andre følge med (7.0: slå dem sammen). */
const ROLEK = ['atk', 'setup', 'wall', 'status', 'support', 'tr', 'wx'];
const ROLEN = { atk: 'Attacker', setup: 'Sweeper', wall: 'Wall', status: 'Disruptor', support: 'Support', tr: 'Trick Room', wx: 'Weather' };
const RNS = s => new Set(s.split('|'));
const R_HEAL = RNS('Recover|Roost|Soft-Boiled|Slack Off|Milk Drink|Moonlight|Synthesis|Morning Sun|Heal Order|Wish');
const R_PROT = RNS('Protect|Detect'), R_HAZ = RNS('Stealth Rock|Spikes|Toxic Spikes'), R_SCR = RNS('Reflect|Light Screen');
const R_UTIL = RNS('Taunt|Roar|Whirlwind|Rapid Spin|Defog|Encore'), R_PIV = RNS('U-turn|Volt Switch'), R_PHZ = RNS('Roar|Whirlwind|Dragon Tail|Circle Throw');
const R_WX = { 'Rain Dance': 'rain', 'Sunny Day': 'sun', 'Sandstorm': 'sand', 'Hail': 'hail' };
/* Tilstandene en Wall eller Disruptor kan bruke: lammelse 1, søvn 2, brann 4, gift 5, Yawn 14, Leech Seed 18 (MOVES[x][7]). */
const R_AIL = [1, 2, 4, 5, 14, 18];
/* LAGREGELEN (som Showdown: «høyst én Stealth Rock»): et skadeangrep som alt står i to av de seks siste settene som ble bygget, teller 25 % mindre
   i dekningen. De seks siste er nesten det samme som de sju i et tilbud og de fire på et lag. */
const R_LAST = [], R_SEENW = 0.75;
const rSeen = x => { let n = 0; for (const l of R_LAST) if (l.includes(x)) n++; return n; };
/* a1 (9.12): andelen av de siste R_HN settene et angrep står i. Over R_CAP teller det (R_CAP / andelen)^R_POW så mye i trekningen.
   mv1 (v2-movesets, 15.12): historikken ligger i lagringen (S.fac.rh, de siste R_HN settene som er bygget i Nightfall: leie, trenere og voktere), så
   den følger med når appen åpnes igjen. Før lå den bare i minnet og var tom ved oppstart, og vekten virket først etter 20 sett: i det første utkastet
   etter oppstart sto Earthquake på to av sju i fire av fem. Nå teller R_PRI sett «på taket» (R_CAP) med i andelen, (c + R_PRI · R_CAP) / (n + R_PRI),
   så vekten virker fra første sett også for en ny spiller: står et angrep alt i et sett i utkastet, trekkes det sjeldnere i resten. Med full
   historikk er det nesten som før. */
const R_HN = 80, R_CAP = 0.07, R_POW = 2,   /* v149: 0.1 og 1.6 før (Jazz 9.12: mer variasjon i angrepene) */
  R_RET = 0.8, R_PRI = 12, R_LN = 8;
const rHist = () => { const F = S && S.fac; if (!F) return []; if (!Array.isArray(F.rh)) F.rh = []; return F.rh; };
/* Et nytt sett er bygget: inn i historikken (lagres med spillet) og i lagregelen (minnet). */
function rHistAdd(mv) { const h = rHist(); h.push(mv.slice()); while (h.length > R_HN) h.shift(); h._v = (h._v | 0) + 1; R_LAST.push(mv.slice()); if (R_LAST.length > R_LN) R_LAST.shift(); }
/* Hvor mange av settene i historikken hvert angrep står i, regnet én gang per nytt sett (feltene _c og _v på lista kommer ikke med i lagringen). */
const rCnt = () => { const h = rHist(); if (h._c && h._cv === (h._v | 0)) return h._c; const c = {}; for (const s of h) for (const x of s) c[x] = (c[x] || 0) + 1; h._c = c; h._cv = h._v | 0; return c; };
const rFreqW = x => { const f = ((rCnt()[x] || 0) + R_PRI * R_CAP) / (rHist().length + R_PRI); return f > R_CAP ? Math.pow(R_CAP / f, R_POW) : 1; };
/* mv3 (v2-movesets, 15.12): et angrep som er brukt mye, byttes bare med et som er nesten like sterkt (pickQ i roleBuild). R_QP = hvor mye nærmere det
   beste et angrep må være for å trekkes like ofte; R_QBS, R_QBC og R_QBF = hvor sterke kandidatene må være mot det beste i egen type, i dekningen og i
   fyllet (val: styrken slik den treffer).
   Lagregelen er sterkere: et angrep som står i et av de seks siste settene (R_LAST: i praksis utkastet som bygges nå), teller R_SEEN1 for hvert av dem i
   trekningen (før 0,75 i dekningen, og først når det sto i to), så det samme angrepet sjelden står to ganger i ett utkast når et nesten like sterkt finnes.
   Står det beste alt i utkastet (lagregelen), eller er det svært mye brukt (rFreqW under R_QWB), er kandidatene de som er minst R_QBD så sterke. */
const R_QP = 4, R_QBS = 0.78, R_QBC = 0.8, R_QBF = 0.8, R_SEEN0 = 0.6, R_SEEN1 = 0.1, R_QBD = 0.7, R_QWB = 0.4;
const rFresh = x => rFreqW(x) * Math.pow(R_VARY ? R_SEEN1 : R_SEEN0, rSeen(x));   /* mv4: den sterke lagregelen bare når utkastet rettes (facVary) */
const R_NOSW = new Set(['Dual Chop', 'Double Hit', 'Double Kick']);
/* Verktøyene fra rentMoves (samme regning: val = styrken slik den treffer, tact = poengene for det taktiske), for én Pokémon. null = poolen har
   fire eller færre angrep (da gjelder rentMoves). */
function rentKit(m) {
  const all = rentPool(m.id, m.lv); if (all.length <= 4) return null;
  const st = statsOf(m), ab = abilityOf(m.id, m.mega), own = mTypes(m).filter(t => t >= 0), atk = st[1] * (ab === 'hugepower' || ab === 'purepower' ? 2 : 1), top = Math.max(atk, st[3], 1);
  const mvOf = x => MOVES[x][0] === 'Hidden Power' ? mvEff(null, { src: m }, MOVES[x]) : MOVES[x], tyOf = x => { const mv = mvOf(x); return ATE[ab] != null && mv[1] === 0 ? ATE[ab] : mv[1]; };
  const val = x => {
    const mv = mvOf(x), n = mv[0]; let pw = mv[2] || (n === 'Return' ? 100 : FIXED[n] ? 45 : 60); if (ab === 'technician' && pw <= 60) pw *= 1.5;
    let p = pw * (ab === 'noguard' || !mv[3] ? 1 : mv[3] / 100) * (mv[13] ? (ab === 'skilllink' ? mv[14] : (mv[13] + mv[14]) / 2) : 1);
    if (CHARGE[n] || RECHARGE.has(n)) p *= 0.55;
    if (BOOM.has(n) || RENTBAD.has(n)) p *= 0.3;
    if (mv[9] < 0) p *= 0.9; if (mv[6] === 9) p = 30; if (n === 'Future Sight' || n === 'Doom Desire') p *= 0.6;
    if (RAGE.has(n)) p *= 0.75; else if (mv[6] === 7 && mv[12].some(s => s[1] < 0)) p *= 0.85;
    if (ATE[ab] != null && mv[1] === 0) p *= 1.2;
    return p * (n === 'Foul Play' ? 0.8 : Math.max(0.45, (mv[4] === 1 ? atk : st[3]) / top)) * (own.includes(tyOf(x)) ? (ab === 'adaptability' ? 2 : 1.5) : 1);
  };
  const tact = x => {
    const mv = MOVES[x], n = mv[0], acc = mv[3] ? mv[3] / 100 : 1;
    if (n === 'Swallow' || n === 'Spit Up') return 0;
    if (mv[6] === 1) return (mv[7] === 2 ? 9 : mv[7] === 1 || mv[7] === 4 || mv[7] === 18 ? 7 : n === 'Toxic' ? 5.5 : mv[7] === 5 || mv[7] === 6 || mv[7] === 14 ? 4.5 : 2) * acc;
    if (n === 'Rest') return 4; if (mv[6] === 3) return 6;
    if (mv[12].length && mv[17] === 1) {
      const d = i => Math.max(0, ...mv[12].filter(s => s[0] === i).map(s => s[1])), off = Math.min(2, Math.max(d(2), d(4))), spe = Math.min(2, d(6));
      return off || spe ? 5.5 + 1.25 * off + 0.5 * spe + (d(3) || d(5) ? 0.5 : 0) : d(8) ? 2 : 3;
    }
    return RENTUTIL[n] || (mv[12].length || UM[n] ? 2 : 0);
  };
  const dmg = all.filter(x => MOVES[x][4] > 0 && val(x) > 0).sort((a, b) => val(b) - val(a)), stat = all.filter(x => MOVES[x][4] === 0).sort((a, b) => tact(b) - tact(a));
  const nm = x => MOVES[x][0], has = S => all.filter(x => S.has(nm(x)));
  const K = { m, all, st, ab, own, atk, top, val, tact, tyOf, dmg, stat };
  K.boost = stat.filter(x => { const mv = MOVES[x]; return mv[12].length && mv[17] === 1 && tact(x) >= 5.5; });
  K.heal = has(R_HEAL); K.rest = all.filter(x => nm(x) === 'Rest'); K.talk = all.filter(x => nm(x) === 'Sleep Talk');
  K.ail = stat.filter(x => MOVES[x][6] === 1 && R_AIL.includes(MOVES[x][7]) && tact(x) >= 3);
  K.prot = has(R_PROT); K.sub = all.filter(x => nm(x) === 'Substitute'); K.taunt = all.filter(x => nm(x) === 'Taunt'); K.encore = all.filter(x => nm(x) === 'Encore');
  K.haz = has(R_HAZ); K.scr = has(R_SCR); K.tail = all.filter(x => nm(x) === 'Tailwind'); K.util = has(R_UTIL); K.phz = stat.filter(x => R_PHZ.has(nm(x)));
  K.piv = dmg.filter(x => R_PIV.has(nm(x))); K.tr = all.filter(x => nm(x) === 'Trick Room');
  K.prio = dmg.filter(x => MOVES[x][5] > 0 && !RENTBAD.has(nm(x)) && val(x) >= 55);
  /* Vær som passer: regn for Water, sol for Fire, sand for Rock, hagl for Ice med Blizzard (ikke for dem som har en værevne). */
  const hasM = n => all.some(x => nm(x) === n);
  K.wx = all.filter(x => { const w = R_WX[nm(x)]; if (!w) return false;
    return w === 'rain' ? own.includes(10) : w === 'sun' ? own.includes(9) : w === 'sand' ? own.includes(5) : own.includes(14) && hasM('Blizzard'); });
  return K;
}
/* Vektene for rollene til arten (0 = kan ikke). b = base stats, Mega-formens når den er Mega. */
function rentRoles(m, K) {
  const g = megaOf(m), b = g ? g[4] : BST[m.id - 1], off = Math.max(b[1] * (K.ab === 'hugepower' || K.ab === 'purepower' ? 2 : 1), b[3]), bulk = (b[0] + b[2] + b[4]) / 3, spe = b[5], W = {};
  const n40 = K.dmg.filter(x => K.val(x) >= 40).length;
  if (n40 >= 4) W.atk = 0.9 + (off >= 100 ? 0.3 : 0) + (spe >= 90 ? 0.3 : 0) + (K.prio.length || K.piv.length ? 0.4 : 0);
  if (K.boost.length) W.setup = 1.6 + (K.boost.some(x => K.tact(x) >= 7) ? 0.3 : 0);
  { const w = K.heal.length ? (bulk >= 95 ? 1.8 : bulk >= 85 ? 1.2 : bulk >= 76 ? 0.6 : 0) : bulk >= 90 ? 0.4 : 0; if (w) W.wall = w * (off >= 110 ? 0.6 : 1); }
  if (K.ail.length && (K.prot.length || K.sub.length || K.taunt.length || K.encore.length)) W.status = 0.6 + (bulk >= 80 ? 0.3 : 0) + (K.ail.some(x => MOVES[x][7] === 2) ? 0.3 : 0);
  if (K.haz.length || K.scr.length || K.tail.length) W.support = 0.5 + (bulk >= 80 ? 0.3 : 0) + 0.2 * Math.min(2, K.haz.length + K.scr.length + K.tail.length - 1);
  if (K.tr.length && spe <= 60 && n40 >= 3) W.tr = spe <= 45 ? 1.3 : 0.8;
  if (K.wx.length && n40 >= 3 && !['drizzle', 'drought', 'sandstream', 'snowwarning'].includes(K.ab)) W.wx = 0.5;
  return W;
}
/* Settet for én rolle (fx = uten trekning, til vurderingen i rentRoleFit). Gir null når rollen ikke lar seg bygge (da brukes rentMoves). */
function roleBuild(K, role, fx) {
  const { dmg, val, tact, tyOf, own } = K, pick = [], tys = new Set(), rr = n => fx ? 0 : rnd(n);
  const near = (l, sc, f) => { l = l.filter(x => !pick.includes(x)); if (!l.length) return null; const b = sc(l[0]), c = l.filter(x => sc(x) >= b * f); return c[rr(c.length)]; };
  const any = l => { l = l.filter(x => !pick.includes(x)); return l.length ? l[rr(l.length)] : null; };
  const add = x => { if (x != null && !pick.includes(x) && pick.length < 4) { pick.push(x); if (MOVES[x][4] > 0) tys.add(tyOf(x)); return true; } return false; };
  /* mv3: «det beste» er det q (uten historikken) ville valgt. Kandidatene er de som er minst f så sterke som det etter qb (styrken: val; uten qb er det q
     selv), og blant dem trekkes det med vekten (q / beste)^R_QP · w (friskheten: rFreqW når w mangler). Før gikk rFreqW inn i selve styrken, så et svakt
     angrep som sjelden er brukt (Giga Impact, Dual Chop) kunne vinne over et godt som var brukt mye. fx = uten trekning: det beste etter q, som før.
     Friskheten (rFresh): rFreqW og lagregelen; i egen type står Return litt sjeldnere (R_RET, fa4b). Et angrep som bruker to runder (oppladning eller
     hvile etterpå: Hyper Beam, Giga Impact, Solar Beam …) tas bare når det er det beste, aldri i stedet for et annet; det samme gjelder de svake
     doble slagene i R_NOSW (Dual Chop, Double Hit, Double Kick: huben 15.12, «ikke med Giga Impact eller Dual Chop»). */
  const pickQ = (l, q, f, w, qb) => {
    l = l.filter(x => !pick.includes(x)); if (!l.length) return null;
    let b = -Infinity, bx = l[0]; for (const x of l) { const v = q(x); if (v > b) { b = v; bx = x; } }
    if (fx) return bx; if (!(b > 0)) return l[rnd(l.length)];
    if ((R_VARY && rSeen(bx)) || rFreqW(bx) < R_QWB) f = Math.min(f, R_QBD);
    qb = qb || q; const bb = qb(bx), c = l.filter(x => x === bx || (qb(x) >= bb * f && !RECHARGE.has(MOVES[x][0]) && !CHARGE[MOVES[x][0]] && !R_NOSW.has(MOVES[x][0]))), wt = c.map(x => Math.pow(Math.max(0, q(x)) / b, R_QP) * (w ? w(x) : rFresh(x)));
    let r = Math.random() * wt.reduce((a, v) => a + v, 0); for (let i = 0; i < c.length; i++) { r -= wt[i]; if (r <= 0) return c[i]; } return c[c.length - 1];
  };
  const fw = x => rFresh(x) * (MOVES[x][0] === 'Return' ? R_RET : 1), fwc = rFresh;
  const stab = (n = 2) => { let k = 0; for (const t of own) { if (k >= n) break; if (add(pickQ(dmg.filter(x => tyOf(x) === t && val(x) >= 45), val, R_QBS, fw))) k++; } };
  const cover = x => { const t = tyOf(x); let n = 0; for (let d = 0; d < TYN.length; d++) { const best = Math.max(0, ...[...tys].map(a => CH[a][d])); if (CH[t][d] > 1 && best <= 1) n += 1; else if (CH[t][d] >= 1 && best < 1) n += 0.5; } return n; };
  /* Dekningen: som i rentMoves, men Normal-angrep uten STAB (Return, Double-Edge) treffer aldri supereffektivt og teller litt mindre. Lagregelen (R_SEENW)
     teller bare i trekningen: med fx (rentRoleFit, huskes for hele økta) ville rollene en art kan få, ellers avhenge av hva som ble bygget før (gx7). */
  /* mv3: cv er dekningen alene (hva den treffer og hvor hardt); lagregelen og rFreqW er friskheten (fwc) i trekningen, og kandidatene må være minst R_QBC
     så sterke (val) som det dekningen ville valgt. Fyllet trekker på samme måte (R_QBF), ett angrep om gangen med dekningen regnet på nytt; før tok det det
     øverste etter den vektede styrken, uten nedre grense. */
  const cv = x => val(x) * (1 + 0.12 * cover(x)) * (tyOf(x) === 0 && !own.includes(0) ? 0.85 : 1);
  const covs = () => dmg.filter(x => !tys.has(tyOf(x)) && !pick.includes(x)).sort((a, b) => cv(b) - cv(a));
  const fill = () => { if (fx) { for (const x of covs()) { if (pick.length >= 4) break; if (val(x) >= 40) add(x); } }
    else while (pick.length < 4 && add(pickQ(covs().filter(x => val(x) >= 40), cv, R_QBF, fwc, val)));
    for (const x of dmg) add(x); };
  const ailBest = () => pickQ(K.ail, tact, 0.8);
  switch (role) {
    case 'atk': stab(); add(pickQ(covs(), cv, R_QBC, fwc, val)); add(K.prio.length ? pickQ(K.prio, val, 0.8) : K.piv.length ? any(K.piv) : null); fill(); break;
    case 'setup': if (!K.boost.length) return null; stab(); add(pickQ(covs(), cv, R_QBC, fwc, val));
      { const fits = K.boost.filter(x => boostFits(x, pick)); if (!add(pickQ(fits.length ? fits : K.boost, tact, 0.78))) return null; } fill(); break;
    case 'wall': {
      if (!K.heal.length && !K.rest.length) return null;
      stab(1); add(K.heal.length ? near(K.heal, tact, 0.9) : K.rest[0]); if (!K.heal.length && K.talk.length) add(K.talk[0]);
      const a = ailBest(); add(a);
      const opt = []; if (K.prot.length && a != null && [4, 5, 18].includes(MOVES[a][7])) opt.push(K.prot[0]); if (K.phz.length) opt.push(any(K.phz)); opt.push(null);
      add(opt[rr(opt.length)]); fill(); break; }
    case 'status': {
      if (!K.ail.length) return null; stab(); add(ailBest());
      const u = [].concat(K.prot, K.sub, K.taunt, K.encore); add(any(u)); fill(); break; }
    case 'support': {
      const sup = [].concat(K.haz, K.scr, K.tail); if (!sup.length) return null;
      stab(1); const w = sup.map(x => MOVES[x][0] === 'Stealth Rock' ? 2 : 1); let r = fx ? 0 : Math.random() * w.reduce((a, c) => a + c, 0), s1 = sup[0]; for (let i = 0; i < sup.length; i++) { r -= w[i]; if (r <= 0) { s1 = sup[i]; break; } }
      add(s1); if (!fx && Math.random() < 0.5) add(any(sup)); else add(any([].concat(K.util, K.piv)));
      add(pickQ(covs(), cv, R_QBC, fwc, val)); fill(); break; }
    case 'tr': if (!K.tr.length) return null; add(K.tr[0]); stab(); add(pickQ(covs(), cv, R_QBC, fwc, val)); fill(); break;
    case 'wx': {
      if (!K.wx.length) return null; const w = any(K.wx), k = R_WX[MOVES[w][0]]; add(w);
      const fav = { rain: ['Thunder', 'Hurricane'], sun: ['Solar Beam'], hail: ['Blizzard'], sand: [] }[k], wty = { rain: 10, sun: 9, hail: 14, sand: 5 }[k];
      for (const x of dmg) if (fav.includes(MOVES[x][0]) && val(x) >= 60 && pick.length < 3) add(x);
      add(pickQ(dmg.filter(x => tyOf(x) === wty && val(x) >= 45), val, 0.88)); stab(); add(pickQ(covs(), cv, R_QBC, fwc, val)); fill(); break; }
    default: return null;
  }
  if (pick.length < 4) for (const x of K.stat) { if (pick.length >= 4) break; if (tact(x) >= 4 && boostFits(x, pick)) add(x); }
  if (!pick.some(x => MOVES[x][4] > 0)) return null;
  return boostFix(pick, dmg, K.stat, tact);
}
/* Rollen et sett faktisk har, lest av angrepene (kortet, «Compare all» og stilen før kampen: også motstanderens lag, et byttet sett og LEGSET). */
function roleOfSet(mv) {
  const n = x => MOVES[x][0], st = mv.filter(x => MOVES[x][4] === 0), s = new Set(st.map(n));
  if (s.has('Trick Room')) return 'tr';
  if (st.some(x => R_WX[n(x)])) return 'wx';
  if (st.some(x => R_HEAL.has(n(x)) || n(x) === 'Rest')) return 'wall';
  if (st.some(x => R_HAZ.has(n(x)) || R_SCR.has(n(x)) || n(x) === 'Tailwind')) return 'support';
  if (st.some(x => MOVES[x][12].length && MOVES[x][17] === 1 && MOVES[x][12].some(q => q[1] > 0 && (q[0] === 2 || q[0] === 4 || q[0] === 6)))) return 'setup';
  if (st.some(x => MOVES[x][6] === 1 && R_AIL.includes(MOVES[x][7]))) return 'status';
  return st.length ? 'status' : 'atk';
}
/* ROLLENE SOM PASSER ARTEN: hver rolle bygges én gang uten trekning (IV 15, nøytral natur) og vurderes (facRate). En rolle som er mer enn R_GAP under
   artens beste, faller bort. Regnes første gang arten trekkes (rundt 2–3 ms i node) og huskes per art og Mega-form (_rfit, nøkkelen «id:mega»; før
   id * 64 + mega, som kolliderte fra Mega nr. 64: MEGA har 85 former, gx7). */
const R_GAP = 12, _rfit = {};
function rentRoleFit(m) {
  const k = m.id + ':' + (m.mega || 0); if (_rfit[k]) return _rfit[k];
  const b = { id: m.id, mega: m.mega || 0, lv: FACLV, sh: 0, iv: [15, 15, 15, 15, 15, 15], ev: [0, 0, 0, 0, 0, 0], nat: 0 }, K = rentKit(b), out = { W: {}, p: {} };
  if (K) { const W = rentRoles(b, K); for (const r in W) { const mv = roleBuild(K, r, 1); if (!mv || mv.length < 4) continue; const t = Object.assign({}, b, { mv }); out.p[r] = facRate(t).p; }
    const best = Math.max(0, ...Object.values(out.p)); for (const r in out.p) if (out.p[r] >= best - R_GAP) out.W[r] = W[r]; }
  return (_rfit[k] = out);
}
/* TRAPPA (gx3, kontrollen av forslaget, funn 1): den som bare angriper, ryker litt oftere i runde 1 med rollene, fordi egne leie-Pokémon med to
   statusangrep (Wall, Disruptor, Support) har to angrep igjen. I runde 1–2 kommer de tre derfor halvparten så ofte blant leie-Pokémonene (ROLER1,
   r = runden den trekkes for: i et heldig løp den virkelige runden, selv om arten trekkes fra runde 3, gx7). Trenerne og bossene har alle rollene fra
   start (r = 0): de gjorde ingen forskjell.
   Målt i work/frontier_v112.md (frontier/v112_kamp.js). */
const ROLER1 = { wall: 0.5, status: 0.5, support: 0.5 };
/* Settet med en rolle: rollen trekkes blant dem som passer arten (vektene), og settet bygges. Går det ikke, er det settet fra rentMoves. */
function rentMovesRole(m, r) {
  if (LEGSET[m.id]) return rentMoves(m);
  const K = rentKit(m); if (!K) return rentMoves(m);
  const W = Object.assign({}, rentRoleFit(m).W); if (r && r <= 2) for (const k in ROLER1) if (W[k]) W[k] *= ROLER1[k];
  const role = Object.keys(W).length ? pickW(W) : null;
  const mv = role ? roleBuild(K, role) : null, out = mv && mv.length === 4 ? mv : rentMoves(m);
  rHistAdd(out);
  return out;
}
/* r = runden en leie-Pokémon trekkes for (trappa i runde 1–2); trenerne og bossene sender ingen (0). */
const facSet = (m, r) => { m.mv = rentMovesRole(m, r); return m; };
/* VURDERINGEN AV EN LEIE-POKÉMON (steg 1c.4, Jazz 14.11: «Stjerner må være basert på stats og moves og hvor god denne faktisk er»).
   Før var stjernene samlet basisverdi alene. Nå spiller den i tankene én mot én mot et fast panel av dem man møter i Frontier (FACREF: hver
   sjuende av de ferdig utviklede, nivå 50, med settet de ville hatt), med spillets egen skaderegning (bestDmg): verdiene med natur og IV,
   angrepene, typene begge veier og evnene som teller i regnestykket er da med av seg selv. facDuel gir for hver motstander hvem som vinner
   og hvor mye HP som er igjen; snittet er grunnlaget. Oppå kommer det regnestykket ikke ser: søvn, lammelse og brannskade, oppbygging som
   passer, helbredelse, og evner som virker når den kommer inn (FACABB). Vektene (FACW) er stilt inn mot fasiten fra botene (sim/stars_elo.js:
   hver art én mot én mot feltet med den vanlige og den flinke boten), og lag med høyere vurdering vinner oftere (sim/stars_team.js).
   facRate(m) = { p: 0–100 (omtrent hvor mange av hundre dueller mot feltet den vinner), n: 1–5 merker (FACCUT), why: [[tekst, 1 | -1], …],
   role, d (duellene), f (tilleggene), ab }. Merkene vises som RUTER, ikke stjerner: stjernene på kortet er IV-ene (spørsmål 7 i gjennomgangen).
   Målt 17.11 (387 arter og Mega-former): rangkorrelasjonen med fasiten er 0,89–0,91 (samlet basisverdi: 0,77), og seier per merke er
   29, 44, 55, 64 og 79 % for den vanlige boten og 31, 47, 58, 67 og 82 % for den flinke. */
const FACW = { k: 0.024, v: 0.694, wins: 0.321, slp: 0.13, bo: 0.055, heal: 0.036 };
/* v149: Sand Stream (Tyranitar, Hippowdon): sanden tærer på motstanderne hver runde, og Rock-typer får Sp. Def ×1,5. Duellen regner ikke med været. */
const FACABB = { sandstream: 0.12, intimidate: 0.07, levitate: 0.035, speedboost: 0.04, slowstart: -0.2 };
const FACCUT = [40, 51, 62, 70];
let _facRef = null, _facElite = null;
/* fx2: elitepanelet (FACELN beste vanlige etter FACPW, som ess) og tersklene for «100+n». */
const FACELN = 35, FACX = { raw: 95, el: 85 };
function facElite() {
  if (_facElite) return _facElite; const l = []; for (let id = 1; id <= 649; id++) if (facFit(id)) l.push([facPow(id), id]); l.sort((a, b) => b[0] - a[0]);
  return (_facElite = l.slice(0, FACELN).map(([, id]) => { const m = { id, lv: FACLV, sh: 0, iv: [31, 31, 31, 31, 31, 31], ev: [0, 0, 0, 0, 0, 0], nat: facNat(id, 0, rentMoves({ id, mega: 0, lv: FACLV, sh: 0, iv: [15, 15, 15, 15, 15, 15], ev: [0, 0, 0, 0, 0, 0], nat: 0 }, 1, 1)) }; m.mv = rentMoves(m, 1, 1); return m; }));   /* mv2: panelet som før */
}
function facRefs() {
  if (_facRef) return _facRef;
  const l = []; for (let id = 1; id <= 649; id++) { if (isLeg(id) || (D(id)[6] & 4) || (EVO[id] && EVO[id].length) || reqLv(id) > FACLV + 12) continue; const s = bstSum(id); if (s >= 440 && s <= 600) l.push(id); }
  return (_facRef = l.filter((_, i) => i % 3 === 1).map(id => { const m = { id, lv: FACLV, sh: 0, iv: [15, 15, 15, 15, 15, 15], ev: [0, 0, 0, 0, 0, 0], nat: 0 }; m.mv = rentMoves(m, 1, 1); return m; }));   /* mv2: panelet som før */
}
/* Én mot én mot hver i panelet. out = andelen av motstanderens HP den tar per runde (i snitt, treffsikkerheten medregnet), inc = det den selv mister. */
/* fr1: det beste angrepet slik duellen ser det. d = skaden per runde (FACDROP og FACHPW: snittet over duellen), rc = rekylen (andelen av skaden). */
const FACDROP = { 'Overheat': 0.75, 'Leaf Storm': 0.75, 'Draco Meteor': 0.75, 'Psycho Boost': 0.75, 'Superpower': 0.83 }, FACHPW = { 'Water Spout': 0.75, 'Eruption': 0.75 };
function facHit(B, u, t) { let d = 0, rc = 0; for (const x of u.mv) { if (!(x.pp > 0)) continue; const mv = MOVES[x.i], e = estDmg(B, u, t, mv) * (FACDROP[mv[0]] || FACHPW[mv[0]] || 1); if (e > d) { d = e; rc = mv[9] < 0 ? -mv[9] / 100 : 0; } } return { d, rc }; }
function facDuel(m, refs) {
  const B = mkBattle([m], refs || facRefs(), { skill: 1 }, {}), me = B.me[0]; let v = 0, out = 0, inc = 0, fast = 0, wins = 0, walled = 0;
  const one = (o, i, f) => { const to = o > 0.02 ? Math.ceil(1 / o - 1e-9) : 50, ti = i > 0.02 ? Math.ceil(1 / i - 1e-9) : 50, win = f ? to <= ti : to < ti; return win ? [1, 0.5 + 0.5 * Math.max(0, 1 - (f ? to - 1 : to) * i)] : [0, 0.5 * Math.min(1, (f ? ti : ti - 1) * o)]; };
  for (const c of B.foe) {
    const ha = facHit(B, me, c), hb = facHit(B, c, me), o = Math.min(1, (ha.d + Math.min(hb.d, me.max) * hb.rc) / c.max), i = Math.min(1, (hb.d + Math.min(ha.d, c.max) * ha.rc) / me.max), sa = spdB(B, me), sc = spdB(B, c), a = one(o, i, true), b = one(o, i, false), w = sa > sc ? 1 : sa < sc ? 0 : 0.5;
    v += w * a[1] + (1 - w) * b[1]; wins += w * a[0] + (1 - w) * b[0]; out += o; inc += i; fast += w; if (o < 0.2) walled++;
  }
  const n = B.foe.length; return { v: v / n, out: out / n, inc: inc / n, fast: fast / n, wins: wins / n, walled: walled / n, st: me.st, max: me.max };
}
/* fr3: hva en oppbygging gir, i trinn (taket er 2). Statkodene i MOVES[x][12]: 2 Attack, 3 Defense, 4 Sp. Atk, 5 Sp. Def, 6 Speed, 7 treffsikkerhet. */
function facBoV(mv, mvs) {
  const g = i => mv[12].filter(s => s[0] === i).reduce((a, s) => a + s[1], 0), ph = mvs.some(x => x[4] === 1 && (x[2] || 0) > 0), sp = mvs.some(x => x[4] === 2 && (x[2] || 0) > 0);
  const off = Math.max(0, ph ? g(2) : 0, sp ? g(4) : 0), df = g(3) + g(5);
  return Math.max(0, Math.min(2, off + (off > 0 ? 0.5 * Math.max(0, g(6)) : 0) + 0.25 * Math.max(0, df) + 0.25 * Math.max(0, g(7)) + 0.25 * Math.min(0, df)));
}
function facRate(m) {
  if (m._fr && m._fr.k === m.mv.join()) return m._fr.r;
  const d = facDuel(m), ab = abilityOf(m.id, m.mega), mvs = m.mv.map(x => MOVES[x]), f = { wins: d.wins, slp: 0, bo: 0, heal: 0 };
  /* Oppbygging og helbredelse hjelper den som tåler å stå en runde (safe). Lammelse, gift og fart alene ga ikke flere seire i målingen. */
  const safe = Math.max(0, 1 - d.inc * 2);
  mvs.forEach((mv, k) => {
    if (mv[4] !== 0) return; const up = i => Math.max(0, ...mv[12].filter(s => s[0] === i).map(s => s[1]));
    if (mv[6] === 1 && mv[7] === 2) f.slp = Math.max(f.slp, mv[3] ? mv[3] / 100 : 1);
    if (mv[12].length && mv[17] === 1 && boostFits(m.mv[k], m.mv)) f.bo = Math.max(f.bo, facBoV(mv, mvs) / 2 * safe);
    if (mv[6] === 3 && mv[0] !== 'Swallow') f.heal = safe;
  });
  if (mvs.filter(x => x[4] > 0 && (x[2] || 0) > 0).length < 2) f.slp = 0;   /* fr2: søvn teller bare med minst to skadeangrep */
  let x = FACW.k + FACW.v * d.v + (FACABB[ab] || 0); for (const k in f) x += FACW[k] * f[k];
  /* fx2: «100+n» mot elitepanelet for de aller beste. */
  const raw = 100 * x; let p = Math.max(0, Math.min(100, Math.round(raw))), xn = 0;
  if (raw >= FACX.raw) { const de = facDuel(m, facElite()), fe = Object.assign({}, f, { wins: de.wins }); let xe = FACW.k + FACW.v * de.v + (FACABB[ab] || 0); for (const k in fe) xe += FACW[k] * fe[k];
    if (100 * xe >= FACX.el) { p = 100; xn = Math.round(100 * xe - FACX.el); } else p = Math.min(99, p); }
  const n = 1 + FACCUT.filter(c => p >= c).length;
  const r = { p, x: xn, n, why: [], d, f, role: facRole(m), ab };
  facWhy(m, r);
  Object.defineProperty(m, '_fr', { value: { k: m.mv.join(), r }, enumerable: false, configurable: true, writable: true });
  return r;
}
/* NOEN FÅ ORD OM HVORFOR (FACWHY = tersklene, satt etter spredningen blant leie-Pokémonene: de beste og svakeste 20 %). Høyst tre: det beste
   først, og én svakhet; en svak får én styrke og to svakheter. Evnen nevnes når den teller i regnestykket. */
const FACWHY = { fast: 0.74, slow: 0.17, hard: 0.72, soft: 0.5, bulky: 0.5, frail: 0.74, walled: 0.09, stab: 85, cover: 9 }, FACWHY2 = { fast: 0.57, slow: 0.29, hard: 0.67, soft: 0.57, bulky: 0.57, frail: 0.68 };
const FACABW = { hugepower: 'Huge Power: Attack ×2', purepower: 'Pure Power: Attack ×2', intimidate: 'Intimidate', levitate: 'Levitate', speedboost: 'Speed Boost', adaptability: 'Adaptability', technician: 'Technician', skilllink: 'Skill Link', multiscale: 'Multiscale', regenerator: 'Regenerator', sheerforce: 'Sheer Force', toughclaws: 'Tough Claws', parentalbond: 'Parental Bond', drizzle: 'Brings rain', drought: 'Brings sun', sandstream: 'Brings a sandstorm', wonderguard: 'Wonder Guard', magicbounce: 'Magic Bounce', prankster: 'Prankster' };
const FACIMM = { levitate: 4, voltabsorb: 12, lightningrod: 12, motordrive: 12, waterabsorb: 10, dryskin: 10, stormdrain: 10, flashfire: 9, sapsipper: 11 };
function facWhy(m, r) {
  const d = r.d, ab = r.ab, ty = mTypes(m).filter(t => t >= 0), st = statsOf(m), atk = st[1] * (ab === 'hugepower' || ab === 'purepower' ? 2 : 1), top = Math.max(atk, st[3], 1);
  const dm = m.mv.map(x => MOVES[x][0] === 'Hidden Power' ? mvEff(null, { src: m }, MOVES[x]) : MOVES[x]).filter(mv => mv[4] > 0), tyOf = mv => ATE[ab] != null && mv[1] === 0 ? ATE[ab] : mv[1];
  const pw = mv => (mv[2] || 0) * (mv[3] ? mv[3] / 100 : 1) * (mv[13] ? (mv[13] + mv[14]) / 2 : 1), stab = dm.filter(mv => ty.includes(tyOf(mv)));
  const strong = stab.some(mv => pw(mv) >= FACWHY.stab && (mv[4] === 1 ? atk : st[3]) >= 0.85 * top);
  let cov = 0; for (let t = 0; t < TYN.length; t++) if (dm.some(mv => (mv[2] || 0) >= 60 && CH[tyOf(mv)][t] > 1)) cov++;
  /* q = 0: de strenge tersklene. q = 1: de løsere (FACWHY2), når en god ikke har fått noen styrke eller en svak ingen svakhet. */
  const W = [FACWHY, FACWHY2], soft = q => d.out <= W[q].soft;
  const P = q => { const o = []; if (FACABW[ab]) o.push(FACABW[ab]); if (r.f.slp >= 0.6) o.push('Sleep move'); if (d.out >= W[q].hard) o.push('Hits hard'); else if (strong && !soft(0)) o.push('Strong STAB');
    if (d.fast >= W[q].fast) o.push('Fast'); if (d.inc <= W[q].bulky) o.push('Bulky'); if (r.f.bo > 0.25) o.push('Sets up'); if (r.f.heal > 0.25) o.push('Heals itself'); if (cov >= FACWHY.cover) o.push('Wide coverage'); return o; };
  const w4 = []; for (let t = 0; t < TYN.length; t++) { if (FACIMM[ab] === t) continue; let e = 1; for (const y of ty) e *= CH[t][y]; if (ab === 'thickfat' && (t === 9 || t === 14)) e /= 2; if (e >= 4) w4.push(TYN[t]); }
  const N = q => { const o = []; if (w4.length) o.push('4× weak to ' + w4.slice(0, 2).join(' and ')); if (!stab.length && dm.length) o.push('No STAB'); else if (soft(q)) o.push(dm.some(mv => pw(mv) >= 70) ? 'Hits softly' : 'Weak moves');
    if (d.inc >= W[q].frail) o.push('Frail'); if (d.fast <= W[q].slow) o.push('Slow'); if (d.walled >= FACWHY.walled) o.push('Easily walled'); return o; };
  let pos = P(0), neg = N(0); if (r.n >= 4 && pos.length < 2) pos = P(1); if (r.n <= 2 && neg.length < 2) neg = N(1);
  const np = r.n >= 3 ? 2 : 1, nn = r.n >= 3 ? 1 : 2;
  r.why = pos.slice(0, np + (neg.length ? 0 : 1)).map(t => [t, 1]).concat(neg.slice(0, nn + (pos.length >= np ? 0 : 1)).map(t => [t, -1])).slice(0, 3);
}
/* En sjelden gang (MEGAP for runden; i runde 6 alltid) er én av de sju en Mega. Den trekkes blant alle Mega-former som ikke er legendariske, og de
   svakeste kommer klart oftest: Mawile og Beedrill mange ganger så ofte som Garchomp og Salamence. */
const MEGAP = [0.09, 0.09, 0.12, 0.35, 0.7, 1], facMegaP = r => MEGAP[Math.max(0, Math.min(MEGAP.length, r) - 1)];
function megaPick(used) {
  const c = MEGA.map((g, k) => k).filter(k => !isLeg(MEGA[k][0]) && MEGA[k][1] !== 'Primal' && !used.has(MEGA[k][0])), w = c.map(k => Math.pow(Math.max(40, 760 - megaBst(k)), 2.2));
  let r = Math.random() * w.reduce((a, b) => a + b, 0);
  for (let i = 0; i < c.length; i++) { r -= w[i]; if (r <= 0) return c[i]; }
  return c[0];
}
/* DE SJELDNE BALLENE (steg 1c.2, Jazz valgte F1 og F5 17.11: «Frontier er vanskelig, så man må kunne håpe på noe veldig bra»). Høyst én i hvert
   tilbud, og den ligger alltid sist, så den åpnes til slutt. m.rr sier hva den er (en shiny har sh = 1):
     'sh'   SHINY: en av rundens leie-Pokémon som shiny (full IV og 5 % høyere verdier, som alle shiny). Beholdes den etter en klar runde, er den din som shiny.
     'ace'  ACE: en av de aller beste artene (FACACEP i vurderingen, eller en pseudo-legendarisk), også i runde 1, med naturen som passer den
            (facNat) og litt høyere IV-er enn runden gir (FACACEIV). Avløser trekkplasteret fra v79 (FACSTAR).
     'leg'  LEGEND ON LOAN: en legendarisk av de vanlige (klasse 1, samlet basisverdi høyst 600: fuglene, hundene, Latios, Heatran …), med settet
            sitt, full IV og naturen som passer. Den er til låns og kan ikke beholdes.
   FACRARE = sjansen per tilbud for hver (legendarisk først, så shiny, så ace).
   FLAKSMÅLEREN (S.fac.luck): hver ball i et tilbud uten en sjelden ball teller, på tvers av løp og dager. Når den er full (FACLUCKN baller,
   altså fem tilbud på rad uten), har neste tilbud garantert en sjelden ball (FACLUCKW = hvilken). Et tap er aldri bortkastet: måleren står til
   neste løp. Med måleren medregnet har rundt hvert fjerde tilbud en sjelden ball: en shiny i 1 av 20, en ace i 1 av 5 og en legendarisk i 1 av 35. o = { mg: 1 } en Mega blant de sju, { rare: 'sh' | 'ace' | 'leg' | '' } bestemmer den sjeldne
   ballen (begge bare fra sandkassa; da røres ikke måleren). { gx: 1 } = et heldig løp (se under).
   DET HELDIGE LØPET (R.gx, gitt i lagringen: facGx): leie-Pokémonene trekkes som om løpet var FACGXR runder lenger kommet (facMon, facAce og sjansen for en
   Mega; aldri over runde FACEND), så artene er sterkere, IV-ene høyere og naturen oftere den som passer, og de sjeldne ballene kommer FACGXM ganger så
   ofte (FACRAREGX: rundt halvparten av tilbudene i stedet for ett av fem, med måleren tom). Rollene trekkes for den virkelige runden, så trappa i runde
   1–2 (ROLER1) gjelder også i et heldig løp (gx7). Flaksmåleren virker som før. */
const FACRARE = { leg: 0.06, sh: 0.05, ace: 0.22 }, FACLUCKN = 35, FACLUCKW = { sh: 0.2, leg: 0.1, ace: 0.7 }, FACACEP = 68, FACACEIV = 8;
const FACGXR = 2, FACGXM = 2.5, FACRAREGX = { leg: FACRARE.leg * FACGXM, sh: FACRARE.sh * FACGXM, ace: FACRARE.ace * FACGXM };
/* Nivå 2 (gx9, 3.12, bare eieren: S.fac.gx.k = 2): FACGX2R runder fram uten tak, og de sjeldne ballene facGxM ganger så ofte, stigende hver runde. */
const FACGX2R = 3, facGxM = (k, r) => k >= 2 ? Math.min(5, 3 + 0.4 * (r - 1)) : FACGXM;
const FACRN = { sh: 'Shiny', ace: 'Ace', leg: 'Legend on loan', jp: 'Jackpot' };
/* a4: jackpot-leien. FACJPP = sjansen per tilbud, FACJPL = når flaksmåleren er full (da i stedet for den vanlige sjeldne ballen). */
const FACJPP = 0.01, FACJPL = 0.06;
const facRare = m => m ? m.rr || (m.sh ? 'sh' : '') : '';
/* Naturen som passer: hever den sterkeste av Attack og Sp. Atk (farten for den som er rask og jevn) og senker den slagkraften den ikke bruker.
   Er de to nesten like, avgjør angrepene (mv = settet den får med nøytral natur, eller settet til en legendarisk). */
function facNat(id, mega, mv) {
  const b = mega ? MEGA[mega - 1][4] : BST[id - 1], ab = abilityOf(id, mega), atk = b[1] * (ab === 'hugepower' || ab === 'purepower' ? 2 : 1);
  mv = mv || (LEGSET[id] ? legSet(id) : rentMoves({ id, mega: mega || 0, lv: FACLV, sh: 0, iv: [15, 15, 15, 15, 15, 15], ev: [0, 0, 0, 0, 0, 0], nat: 0 }, 1));
  const cls = c => mv.filter(x => MOVES[x][4] === c && !FIXED[MOVES[x][0]] && MOVES[x][0] !== 'Foul Play').length, phys = Math.abs(atk - b[3]) < 15 && cls(1) !== cls(2) ? cls(1) > cls(2) : atk >= b[3];
  const up = b[5] >= 100 && Math.abs(atk - b[3]) < 25 ? 5 : phys ? 1 : 3, dn = phys ? 3 : 1;
  const n = NAT.findIndex((_, k) => natUp(k) === up && natDn(k) === dn); return n < 0 ? 0 : n;
}
/* fa5: toppesset (se patchen fa5.py). FACTOPL = [art, Mega-form ('' eller 'X', 'Y', 'Z'; null = uten Mega), vekt]. */
const FACEXA = 0.006, FACEXS = 0.03, FACEXL = [445, 373, 376, 149], FACLEGB = 0.05, FACLEGSH = 0.02, FACLEGMR = 0.1;
const FACJP12 = [[373, ''], [149, ''], [6, 'X'], [445, ''], [121, ''], [115, ''], [376, ''], [310, ''], [398, ''], [282, ''], [160, ''], [308, '']];
const FACTOPA = 0.3, FACTOPS = 0.7, FACEARLY = 0.4, FACEARLYS = 0.6;
const FACTOPL = [[149, null, 2], [373, null, 2], [445, null, 2], [149, '', 2], [373, '', 2], [376, '', 2], [445, '', 2], [6, 'X', 1], [26, 'Y', 1], [65, '', 1], [94, '', 1], [115, '', 1],
  [121, '', 1], [127, '', 1], [142, '', 1], [160, '', 1], [257, '', 1], [260, '', 1], [282, '', 1], [308, '', 1], [310, '', 1], [334, '', 1], [359, 'Z', 1], [398, '', 1], [500, '', 1], [530, '', 1], [609, '', 1]];
const facMegaK = (id, f) => f == null ? 0 : MEGA.findIndex(g => g[0] === id && g[1] === f) + 1;
/* Det beste settet: hver rolle bygges fast (roleBuild med fx), og en av dem som får høyest vurdering (høyst 2 under den beste) velges. */
function facBestSet(m) {
  const K = rentKit(m), W = K ? rentRoleFit(m).W : {}, l = [];
  for (const ro of Object.keys(W)) { const mv = roleBuild(K, ro, 1); if (mv && mv.length === 4) l.push([facRate(Object.assign({}, m, { mv })).p, mv]); }
  if (!l.length) return rentMoves(m);
  const top = Math.max(...l.map(x => x[0])), c = l.filter(x => x[0] >= top - 2); return c[rnd(c.length)][1];
}
function facTopMon(id, mega, sh, rr) {
  const m = { id, mega: mega || 0, lv: FACLV, sh: sh || 0, iv: [31, 31, 31, 31, 31, 31], ev: [0, 0, 0, 0, 0, 0], nat: facNat(id, mega || 0), rr: rr || 'ace', top: 1 };
  m.mv = facBestSet(m); return m;
}
function facTop(used, megaOnly) {
  const c = (megaOnly ? FACJP12.map(([id, f]) => [id, f, 1]) : FACTOPL).filter(([id, f]) => !used.has(id) && (f == null || facMegaK(id, f) > 0)); if (!c.length) return null;
  let x = Math.random() * c.reduce((a, e) => a + e[2], 0), e = c[c.length - 1]; for (const y of c) { x -= y[2]; if (x <= 0) { e = y; break; } }
  used.add(e[0]); return facTopMon(e[0], facMegaK(e[0], e[1]), megaOnly ? 1 : 0, megaOnly ? 'jp' : 'ace');
}
function facAce(r, used, tys, ro, seal) {
  if (Math.random() < (seal ? FACEXS : FACEXA)) { const c = FACEXL.filter(id => !used.has(id) && facMegaK(id, '') > 0); if (c.length) { const id = c[rnd(c.length)]; used.add(id); const t = facTopMon(id, facMegaK(id, ''), 1, 'ace'); t.ex = 1; return t; } }
  if (Math.random() < (seal ? FACTOPS : FACTOPA)) { const t = facTop(used); if (t) return t; }
  const l = []; for (let id = 1; id <= 649; id++) if (facFit(id) && !used.has(id) && (facPow(id) >= FACACEP || bstSum(id) >= 590) && bstSum(id) <= 600 && !(tys && (tys[D(id)[1]] || 0) >= 2)) l.push(id);
  if (!l.length) return null;
  const id = l[rnd(l.length)]; used.add(id); if (tys) tys[D(id)[1]] = (tys[D(id)[1]] || 0) + 1;
  return facSet({ id, lv: FACLV, sh: 0, iv: facIvs(Math.min(25, 4 * r + FACACEIV)), ev: [0, 0, 0, 0, 0, 0], nat: facNat(id), rr: 'ace' }, ro || r);
}
/* a4: shiny, Mega og ess i ett: en Mega-form (megaPick), fulle IV-er og naturen som passer. */
function facJackpot(used, r) {
  { const t = facTop(used, 1); if (t) return t; }
  const c = MEGA.map((g, k) => k).filter(k => !isLeg(MEGA[k][0]) && MEGA[k][1] !== 'Primal' && !FORMS.has(MEGA[k][1]) && !used.has(MEGA[k][0])), k = c.length ? c[rnd(c.length)] : -1, g = MEGA[k]; if (!g) return null; used.add(g[0]);
  return facSet({ id: g[0], mega: k + 1, lv: FACLV, sh: 1, iv: [31, 31, 31, 31, 31, 31], ev: [0, 0, 0, 0, 0, 0], nat: facNat(g[0], k + 1), rr: 'jp' }, r);
}
/* fbn2: shiny Mega Rayquaza, den aller sjeldneste superstjernen. */
function facRayquaza() { const k = MEGA.findIndex(g => g[0] === 384 && g[1] === ''); if (k < 0) return null; const m = { id: 384, mega: k + 1, lv: FACLV, sh: 1, iv: [31, 31, 31, 31, 31, 31], ev: [0, 0, 0, 0, 0, 0], nat: facNat(384, k + 1), rr: 'leg', ex: 1 }; return facSet(m); }
function facLegend(used) {
  if (!used.has(384) && Math.random() < FACLEGSH * FACLEGMR) { const m = facRayquaza(); if (m) { used.add(384); return m; } }
  const big = Math.random() < FACLEGB, l = Object.keys(LEG).map(Number).filter(id => id <= 649 && !used.has(id) && (big ? LEG[id].t > 1 || bstSum(id) > 600 : LEG[id].t === 1 && bstSum(id) <= 600)); if (!l.length) return null;
  const id = l[rnd(l.length)]; used.add(id);
  const m = facSet({ id, lv: FACLV, sh: 0, iv: [31, 31, 31, 31, 31, 31], ev: [0, 0, 0, 0, 0, 0], nat: facNat(id), rr: 'leg' }); if (big) m.ex = 1; if (Math.random() < FACLEGSH) { m.sh = 1; m.ex = 1; } return m;
}
const facLuck = () => Math.max(0, Math.min(FACLUCKN, (S.fac && S.fac.luck) || 0));
function facOffer(r, o) {
  o = o === true ? { mg: 1 } : o || {};
  /* rg = runden leie-Pokémonene trekkes for, rp = sjansene for de sjeldne ballene: begge som før, utenom i et heldig løp (o.gx). Rollene (trappa) trekkes
     alltid for den virkelige runden r (gx7). */
  /* segl1: o.used = arter som ikke skal trekkes (dine fire i det andre utkastet, facOffer2). */
  const F = S.fac, used = new Set(o.used || []), tys = {}, free = o.rare == null, rg = o.gx >= 2 ? r + FACGX2R : o.gx ? Math.min(FACEND, r + FACGXR) : r,
    rp = o.gx >= 3 ? { leg: 0.2 + 0.05 * (r - 1), sh: 0.25, ace: 1 } : o.gx >= 2 ? { leg: FACRARE.leg * facGxM(o.gx, r), sh: FACRARE.sh * facGxM(o.gx, r), ace: FACRARE.ace * facGxM(o.gx, r) } : o.gx ? FACRAREGX : FACRARE;
  let kind = o.rare || '';
  if (free) { const x = Math.random(); kind = facLuck() >= FACLUCKN ? pickW(FACLUCKW) : x < rp.leg ? 'leg' : x < rp.leg + rp.sh ? 'sh' : x < rp.leg + rp.sh + rp.ace ? 'ace' : '';
    if (FACJPP > 0 && Math.random() < (facLuck() >= FACLUCKN ? FACJPL : FACJPP)) kind = 'jp'; }
  const rare = kind === 'leg' ? facLegend(used) : kind === 'ace' ? facAce(rg, used, tys, r, o.seal) : kind === 'jp' ? facJackpot(used, r) : null, l = Array.from({ length: rare ? 6 : 7 }, () => facMon(rg, used, null, tys, 0, r));
  if (kind === 'sh') { const m = l.splice(rnd(l.length), 1)[0]; m.sh = 1; m.rr = 'sh'; m.iv = [31, 31, 31, 31, 31, 31]; facSet(m, r); l.push(m); } else if (rare) l.push(rare); else kind = '';   /* full IV som alle shiny (ff3) */
  if (o.mg || Math.random() < facMegaP(rg)) { const k = megaPick(used), g = MEGA[k], n = kind ? 6 : 7, i = rnd(n), old = l.splice(i, 1)[0]; l.splice(n - 1, 0, facSet({ id: g[0], mega: k + 1, lv: FACLV, sh: 0, iv: old.iv, ev: [0, 0, 0, 0, 0, 0], nat: rnd(25) }, r)); }
  /* fa6: det tidlige esset (se patchen fa6.py), blant de seks første og aldri Megaen eller den sjeldne ballen. */
  if (free && Math.random() < (o.seal ? FACEARLYS : FACEARLY)) { const sw = l.map((m, i) => i).filter(i => i < 6 && !l[i].mega && !facRare(l[i])); if (sw.length) { l.forEach(m => used.add(m.id)); const a = facAce(rg, used, tys, r, o.seal); if (a) { a.early = 1; l[sw[rnd(sw.length)]] = a; } } }
  /* Nivå 3 (gx10, bare eieren): 1 + r av de vanlige byttes med en ace, høyst 5. */
  if (o.gx >= 3) { const sw = l.map((m, i) => i).filter(i => !l[i].mega && !facRare(l[i])); for (let j = 0, n = Math.min(sw.length, 5, 1 + r); j < n; j++) { const a = facAce(rg, used, tys, r); if (a) l[sw[j]] = a; } }
  facVary(l, r);   /* mv4 */
  /* lk0 = det måleren sto på før dette tilbudet: skjermen fyller den ball for ball (facLuckShow i bui.js). */
  if (F) F.lk0 = facLuck();
  if (free && F) { F.lk0 = facLuck(); F.luck = kind ? 0 : Math.min(FACLUCKN, facLuck() + 7);   /* lk1 */ F.seen = (F.seen || []).concat(l.map(m => m.id)).slice(-FACSEENN); }
  return l;
}
/* mv4 (v2-movesets, 15.12): utkastet som helhet. Står samme skadeangrep i to av settene, bygges ett av dem på nytt (helst der angrepet er dekning, ikke
   egen type) med de andre i lagregelen (R_LAST), høyst R_VARN ganger. Det nye settet trekkes som ellers (pickQ), så et svakere angrep kommer bare inn
   hvis det er nesten like sterkt. Settet som byttes, går ut av historikken (S.fac.rh). r = runden rollene trekkes for (som i facMon). */
const R_VARN = 3; let R_VARY = 0;
function facVary(l, r) {
  const tried = new Set();
  for (let k = 0; k < R_VARN; k++) {
    const c = {}; l.forEach((m, i) => { for (const x of m.mv) if (MOVES[x][4] > 0) (c[x] = c[x] || []).push(i); });
    let j = -1, jx = -1;
    for (const pass of [0, 1]) { for (const x in c) { if (c[x].length < 2) continue; for (const i of c[x]) { const m = l[i]; if (LEGSET[m.id] || tried.has(i)) continue;
      if (pass || !mTypes(m).includes(MOVES[x][1])) { j = i; jx = +x; break; } } if (j >= 0) break; } if (j >= 0) break; }
    if (j < 0) return l;
    tried.add(j); const m = l[j], old = m.mv.slice(), h = rHist(), key = old.join();
    for (let i = h.length - 1; i >= 0; i--) if (h[i].join() === key) { h.splice(i, 1); h._v = (h._v | 0) + 1; break; }
    R_LAST.length = 0; l.forEach((o, i) => { if (i !== j) R_LAST.push(o.mv.slice()); });
    R_VARY = 1; try { facSet(m, r); } finally { R_VARY = 0; }
    /* Står angrepet der fortsatt (ingen nesten like sterk erstatning), beholdes det gamle settet, også i historikken. */
    if (m.mv.includes(jx)) { const nk = m.mv.join(); for (let i = h.length - 1; i >= 0; i--) if (h[i].join() === nk) { h.splice(i, 1); break; } h.push(old.slice()); while (h.length > R_HN) h.shift(); h._v = (h._v | 0) + 1; m.mv = old; }
  }
  return l;
}
/* KARTET (nf1). Natta er FACEND akter à FACN − 1 steg og en vokter. På hvert steg tilbys to eller tre noder, og du velger én:
     'b' Battle   en trener, som før: pakker etter premiestigen, og du kan ta én av deres etterpå
     'h' Hunter   ett steg tyngre lag og esset fra akten etter: betaler ett trinn bedre (stigen til Sigil Pack og FACHUNTV ganger verdien)
     's' Scout    ingen kamp: FACSCN nye leie-Pokémon, ta én inn for en av dine eller la dem ligge. Ingen pakker, og rekka står.
   'b' er alltid med, så den rette veien er løpet slik det var før kartet, med samme balanse. De andre er bytter mellom risiko, premie og lag.
   R.map[akt − 1][steg] = nodene som tilbys ('bh', 'bs', 'bhs'), trukket når løpet starter, så hele natta ligger åpen fra første steg.
   R.path[akt − 1] = nodene du tok ('w' = vokteren), R.node = noden du står i ({ k }, og offer for Scout). Uten valg (simene) er noden 'b'.
   Scout tilbys aldri rett etter et utkast og høyst én gang per akt. Hunter kommer oftere sent i akten og sent i natta. */
/* FACFORK (nf1b): 0 = ingen valg, hvert steg er en vanlig kamp og løpet er 4 × 4 som før (Jazz 11.12: oppbygningen skal ikke avvike). 1 = nodevalgene over. */
const FACFORK = 0, FACHUNTV = 1.4, FACSCN = 3, FACSCACE = 0.15, FACSCACES = 0.4;
function facMapGen() {
  const map = [];
  if (!FACFORK) return Array.from({ length: FACEND }, () => Array.from({ length: FACN - 1 }, () => 'b'));
  for (let a = 1; a <= FACEND; a++) { const row = []; let sc = 0;
    for (let s = 0; s < FACN - 1; s++) {
      const canS = !sc && !(s === 0 && FACDRAFT.includes(a)), h = Math.random() < 0.35 + 0.12 * s + 0.05 * (a - 1), sct = canS && Math.random() < (s === FACN - 2 ? 0.55 : 0.4);
      let o = 'b'; if (h) o += 'h'; if (sct) o += 's';
      if (o === 'b') o += canS && Math.random() < 0.5 ? 's' : 'h';
      if (o.includes('s')) sc = 1;
      row.push(o);
    }
    map.push(row);
  }
  return map;
}
/* Et løp fra før kartet (eller et som mangler felt) får kartet nå, og stegene som alt er gått, står som vanlige kamper. */
function facMapEnsure(R) {
  if (!R) return R;
  if (!R.map || R.map.length < FACEND) R.map = facMapGen();
  if (!R.path) R.path = [];
  const r = Math.max(1, Math.min(FACEND, R.round | 0));
  for (let a = 0; a < r - 1; a++) { const p = R.path[a] = R.path[a] || []; while (p.length < FACN - 1) p.push('b'); if (p.length < FACN) p.push('w'); }
  const cur = R.path[r - 1] = R.path[r - 1] || []; while (cur.length < Math.min(R.w | 0, FACN - 1)) cur.push('b');
  return R;
}
const facOpts = R => (R.w | 0) >= FACN - 1 ? ['w'] : ((facMapEnsure(R).map[Math.max(1, Math.min(FACEND, R.round)) - 1] || [])[R.w | 0] || 'b').split('');
/* Velg noden for steget du står på. Valget er bindende: motstanderen trekkes først når noden er tatt (facFoe). */
function facNode(k) {
  const R = S.fac.run; if (!R || !R.team || R.offer || R.node || !facOpts(R).includes(k)) return false;
  R.node = { k }; R.foe = null;
  if (k === 's') {
    const used = new Set(R.team.map(m => m.id)), tys = {}, r = Math.max(1, Math.min(FACEND, R.round)), rg = R.gx >= 2 ? r + FACGX2R : R.gx ? Math.min(FACEND, r + FACGXR) : r;
    const l = Array.from({ length: FACSCN }, () => facMon(rg, used, null, tys, 0, r));
    if (Math.random() < (R.seal ? FACSCACES : FACSCACE)) { const a = facAce(rg, used, tys, r, R.seal); if (a) l[rnd(l.length)] = a; }
    R.node.offer = l;
  }
  save(); return true;
}
/* Scout: ta nummer j av de tre inn for din nummer mine (j < 0: la dem ligge). Steget er gått uten kamp. */
function facScout(mine, j) {
  const R = S.fac.run; if (!R || !R.node || R.node.k !== 's') return false;
  const x = j >= 0 ? (R.node.offer || [])[j] : null; if (x && R.team[mine]) R.team[mine] = x;
  facMapEnsure(R); R.path[R.round - 1].push('s'); R.w++; R.node = null; R.foe = null; save(); return true;
}
/* VOKTERNES SPILLESTIL (nf8). Rollen til hver på laget (Attacker, Sweeper, Wall, Disruptor, Support, Trick Room, Weather) trekkes blant dem arten kan ha,
   med vokterens egne vekter ganget inn: Skoll angriper raskt, Mani styrer kampen, Mara forstyrrer, og Dag bygger seg opp og feier. Samme sett som ellers (roleBuild). */
const NFSTYLE = [{ atk: 2.2, setup: 1.2, status: 0.5, wall: 0.3, support: 0.5 }, { support: 2, tr: 2, wall: 1.5, status: 1.2, atk: 0.8 }, { status: 1.7, wall: 1.1, tr: 1.2 }, { setup: 2.5, atk: 1.4, wx: 2, wall: 0.3, status: 0.4, support: 0.5 }];
/* nf12: de åtte nye (plass 4–11). Hati jager som en ulv, Huginn forstyrrer, Nótt styrer kampen, Hrímfaxi står i haglet, Draug snur farten (Trick Room),
   Muninn hjelper og forstyrrer, Sól spiller i sola, og Skinfaxi bygger seg opp og feier. */
NFSTYLE.push({ atk: 2, setup: 1.4, status: 0.5, wall: 0.4, support: 0.4 }, { status: 1.5, support: 1.3, atk: 1.2, wall: 0.6, setup: 0.8 }, { status: 1.6, wall: 1.3, support: 1.2, tr: 1.3, atk: 0.8 },
  { wall: 1.7, wx: 2, atk: 1.1, support: 1, setup: 0.8 }, { tr: 2.2, wall: 1.4, setup: 1.2, status: 1, atk: 1 }, { support: 1.6, status: 1.4, tr: 1.3, atk: 0.9 },
  { wx: 2.5, atk: 1.6, setup: 1.5, wall: 0.3, status: 0.4 }, { atk: 1.8, setup: 1.2, support: 0.8, wall: 0.5, status: 0.6 });
function facSetW(m, wd) {
  const S0 = NFSTYLE[wd], K = S0 && !LEGSET[m.id] ? rentKit(m) : null; if (!K) return facSet(m);
  const W0 = rentRoleFit(m).W, W = {}; for (const k in W0) W[k] = W0[k] * (S0[k] == null ? 1 : S0[k]);
  const role = Object.keys(W).length ? pickW(W) : null, mv = role ? roleBuild(K, role) : null;
  m.mv = mv && mv.length === 4 ? mv : rentMoves(m);
  rHistAdd(m.mv);
  return m;
}
/* Vokterens lag: ett av essene (de første i lista) og resten trukket blant de andre, uten artene du selv har. Esset står først (bossTeam sender det sist). */
function facWardenTeam(i, n, used) {
  const d = POOL.warden[i], na = (d[6] || {}).ace || 1, ok = d[4].filter(id => !(used && used.has(id))), l = ok.length >= n ? ok : d[4].slice();
  const aces = l.filter(id => d[4].indexOf(id) < na), ace = aces.length ? aces[rnd(aces.length)] : l[0], rest = l.filter(id => id !== ace);
  for (let j = rest.length - 1; j > 0; j--) { const q = rnd(j + 1), x = rest[j]; rest[j] = rest[q]; rest[q] = x; }
  return [ace].concat(rest).slice(0, Math.max(2, n));
}
/* Er et heldig løp gitt for kampdagen (facGx), brukes én gave, og løpet får R.gx = 1. Uten gaven er løpet som før (og uten feltet gx). */
function facStart() {
  const gx = facGx() > 0 ? Math.max(1, S.fac.gx.k | 0) : 0; if (gx) S.fac.gx.n = facGx() - 1;   /* k = nivået (gx9) */
  S.fac.pkn = 0; S.fac.pkk = {}; if (nfo()) nfoRunEnd(); S.fac.fsn = [];
  /* seal1: det første løpet etter sealReset (game.js) bryter seglet av seg selv (Jazz: «første med seal og andre uten»). */
  const fs1 = !!S.fac.fs1 && (S.items.fseal | 0) > 0; if (S.fac.fs1) S.fac.fs1 = 0; if (fs1) S.items.fseal--;
  S.fac.run = { round: 1, w: 0, streak: 0, offer: fs1 ? facOffer(1, { gx: Math.max(FACSEALGX, gx), seal: 1, mg: 1 }) : facOffer(1, { gx }), open: 0, team: null, foe: null, map: facMapGen(), path: [], node: null }; if (gx) S.fac.run.gx = gx; if (fs1) S.fac.run.seal = 1; if (nf2()) nfWdAt(S.fac.run, 1); save();
}
/* fd5: det andre utkastet. Sju nye der minst én er et ess, og så dine fire (old) bak dem. segl1: dine fire står i used før trekningen, så ingen av
   de sju nye er samme art som en av dem (før kunne Dragonite stå både blant de nye og i laget). */
function facOffer2(r, o, old) {
  const l = facOffer(r, Object.assign({}, o, { used: (old || []).map(m => m.id) }));
  if (!l.some(m => m.rr === 'ace')) { const i = l.findIndex(m => !m.mega && !facRare(m)), used = new Set(l.map(m => m.id).concat((old || []).map(m => m.id))), a = i >= 0 ? facAce(r, used, null, r, o && o.seal) : null; if (a) { a.early = 1; l[i] = a; facVary(l, r); } }   /* mv4: esset også */
  return l.concat(old || []);
}
function facPick(idx) { const R = S.fac.run; R.team = idx.map(i => R.offer[i]); R.offer = null; R.foe = null; save(); }
/* Neste motstander. Den femte i hver runde er bossen (FACBOSS). */
function facFoe() {
  const R = S.fac.run;
  /* Et løp fra før runden ble kortere: står du lenger enn den nye runden rekker, er det bossen som venter. */
  if (R.w > FACN - 1) { R.w = FACN - 1; R.foe = null; }
  if (R.foe && (R.foe.boss ? POOL[R.foe.k] && POOL[R.foe.k][R.foe.i] : R.foe.ci != null)) return R.foe;
  /* nf1: uten valgt node er steget en vanlig kamp (den rette veien, og simene). */
  facMapEnsure(R); if (R.w < FACN - 1 && !R.node) R.node = { k: 'b' };
  const boss = R.w === FACN - 1, used = new Set(R.team.map(m => m.id)), cnt = {}, hunt = !boss && !!R.node && R.node.k === 'h';
  let f;
  if (boss) {
    /* R.top: toppboss hver gang (bare fra sandkassa). Et løp fra før steg 1b.6 har ingen Brain ennå: den trekkes her. */
    /* nf1: aktens vokter. R.top (bare fra sandkassa) gir en toppboss fra ligaen i stedet. */
    const r = Math.max(1, Math.min(FACEND, R.round)), T = facBossOf(r), ultra = !!R.top;
    const k = ultra ? pickUltra(r - 1) : 'warden', live = ultra && typeof poolLive === 'function' ? poolLive(k) : null, i = !ultra ? nfWdAt(R, r) : live && live.length ? live[rnd(live.length)] : rnd(POOL[k].length), u = ultra ? TCL[k].i - 6 : 0;
    /* De sjeldne (u = 1 til 3 for klasse 7 til 9) ligger alltid et hakk eller mer over rundens boss, så de sjeldneste er vanskeligst også her. */
    const st = { iv: Math.min(31, T.iv + (u ? 4 + 4 * u : 0)), ev: T.ev + 8 * u, q: u ? 2 : T.q, slack: u >= 3 ? 99 : Math.max(T.slack, u ? [6, 14, 99][u - 1] : 0, ultra ? 0 : (POOL.warden[i][6] || {}).slack | 0),   /* nfo0: vokterens eget slack (Huginn) */ mg: TCL[k].i >= 8 || (!ultra && !!(POOL.warden[i][6] || {}).mg) };   /* nf8: Dag bærer en Mega-stein */
    if (!ultra && nf2()) { S.fac.wl = (Array.isArray(S.fac.wl) ? S.fac.wl : [-1, -1, -1, -1]).slice(0, FACEND); S.fac.wl[r - 1] = i; st.iv = Math.max(0, Math.min(31, st.iv + ((POOL.warden[i][6] || {}).vwk | 0))); }   /* nf12 */
    if (!ultra && nfo()) st.iv = Math.max(0, Math.min(31, st.iv + (NFOWIV[i] | 0)));   /* nfo5: vokterens IV med NFO */
    const dd = diff(), ez = S.diff === 0 && r === 2; st.iv = Math.round(st.iv * dd.iv * (ez ? FACEZ2.iv : 1)); st.ev = Math.round(st.ev * dd.ev);
    f = { boss: 1, k, i, sk: Math.min(1, T.sk + 0.06 * u) * (ez ? FACEZ2.sk : 1) * (!ultra && nfo() ? NFOWSK[r - 1] || 1 : 1),   /* nfo9: NFOWSK */ iq: Math.min(1, T.iq + 0.15 * u), sym: T.sym || 0, team: bossTeam(POOL[k][i], u ? 4 : ez ? FACEZ2.mons : T.mons || 4, FACLV, st, true, ultra ? null : (nfo() ? nfoWardenTeam : facWardenTeam)(i, ez ? FACEZ2.mons : T.mons || 4, used)).map(m => ultra ? facSet(m) : facSetW(m, i)), hint: POOL[k][i][3] };
    if (nfo() && !ultra) nfoSeen(R, f.team.map(m => m.id));   /* NFO: vokterlaget i minnet */
  } else if (nfo()) f = nfoFoe(R, used, hunt);   /* NFO: utvalget, esset, rekkefølgen og minnet (nfoFoe) */
  else {
    /* a2 (9.12): tre som før (FACFAD lettere) og esset sist, trukket som en leie-Pokémon fra FACFAR runder fram. */
    /* nf1, Hunter: de tre trekkes som for treneren ett steg senere og uten lettelsen (FACFAD), og esset er alltid fra akten etter. */
    const rr = Math.max(1, Math.min(FACEND, R.round)), dd = FACFADD[S.diff == null ? 2 : S.diff] || 0, hw = hunt ? Math.min(FACN - 1, R.w + 1) : R.w, team = [];
    /* nfo0: nattreneren trekkes først (nf12), så kjernen, og facMon bare på plassene som står ledige (før ble tre trukket og to overskrevet). */
    const nt = nf2() && !hunt ? nfTrPick(rr, R) : -1;
    if (nt >= 0) for (let k = 0; k < 2; k++) { const m = nfCoreMon(rr, used, hw, NFTR[nt][4].core, (FACFA ? FACFAD : 0) + dd); if (m) team[k] = m; }
    for (let k = 0; k < (FACFA ? 3 : 4); k++) if (!team[k]) team[k] = facMon(rr, used, hw, null, 0, 0, (FACFA && !hunt ? FACFAD : 0) + dd);
    if (FACFA) { const a = facMon(Math.min(FACEND, rr + (hunt || (rr > 1 && S.diff !== 0) ? FACFAR : 0)), used, null, null, 0, 0, dd); a.fa = 1; team.push(a); }
    team.forEach(m => { const t = D(m.id)[1]; cnt[t] = (cnt[t] || 0) + 1; });
    f = { ci: rnd(POOL.trainer.length), team, hint: +Object.keys(cnt).sort((a, b) => cnt[b] - cnt[a])[0] };
    if (hunt) f.hunt = 1;
    if (nt >= 0) f.nt = nt;
  }
  R.foe = f; save();
  return f;
}
function facInfo(f) {
  const R = S.fac.run;
  /* Taktikken stiger gjennom løpet (facIq for trenerne, FACBOSS for bossene) og følger vanskelighetsgraden (facIqD). */
  /* nf1: arenaen følger akten (a-nf1 … a-nf4 i style.css). En Hunter spiller som treneren ett steg senere. */
  const act = Math.max(1, Math.min(FACEND, R.round)), hw = R.w + (f.hunt ? 1 : 0);
  if (f.boss) return trainerOf(f.k, f.i, { skill: (f.sk || 1) * diff().sk, iq: (f.iq || 0) * facIqD(), fr: 1, arena: 'nf' + act, v: 0, nf: act, int: f.k === 'warden' ? 3 : TCL[f.k].i - 1 });
  if (f.nt != null && NFTR[f.nt]) { const t = NFTR[f.nt]; return trainerOf('trainer', f.ci, { n: t[0], img: t[1], ep: t[4].ep, ntr: 1, ty: f.hint, skill: (f.nfo ? nfoSk : facSk)(R.round, hw) * diff().sk, iq: (f.nfo ? nfoIq : facIq)(R.round, hw) * facIqD(), fr: 1, arena: 'nf' + act, v: 0, nf: act, int: hw >= 2 ? 1 : 0 }); }   /* nf12 */
  return trainerOf('trainer', f.ci, Object.assign({ ty: f.hint, skill: (f.nfo ? nfoSk : facSk)(R.round, hw) * diff().sk, iq: (f.nfo ? nfoIq : facIq)(R.round, hw) * facIqD(), fr: 1, arena: 'nf' + act, v: 0, nf: act, int: hw >= 2 ? 1 : 0 }, f.hunt ? { cn: 'Hunter', hunt: 1 } : {}));
}
function facBattle() {
  const R = S.fac.run, f = facFoe();
  return evApply(mkBattle(R.team, f.team, facInfo(f), { mode: 'fac', round: R.round, w: R.w, k: f.boss ? f.k : 'trainer', sm: smFor('factory'), dc: diff().coin, boost: dayBoost() }));
}
/* Frontier gir gjenstander, møter, mynter og XP til ditt eget lag (det ser på og lærer, se modeXp). Et tap avslutter løpet; etter FACLIVES tap er
   Frontier stengt for dagen. En ferdig runde (FACN seire) gir en egen myntpremie, og symbolet til bossen (res.sym: første gang du vinner det).
   Er runde FACEND klar, er løpet vunnet (res.done) og Frontier ferdig for dagen. */
function finishFactory(B) {
  const R = S.fac.run, win = B.over === 'win', res = { mode: 'fac', win, ups: [], items: [], encs: [], coins: 0, round: R.round, w: R.w, swap: null, roundDone: false, streak: R.streak, perks: [], note: '' };
  if (BETF) betfSettle('fac', R.round === FACEND && R.w === FACN - 1, win, res);   /* bet1 */
  if (R.foe && R.foe.boss && R.foe.k === 'warden') res.wd = R.foe.i; if (nf2() && Array.isArray(R.wd)) res.wds = R.wd.slice();   /* nf12 */
  if (!win) { const d = S.lad.day || dayKey(), n = facFails() + 1; S.fac.best = Math.max(S.fac.best || 0, R.streak); S.fac.tries = { d, n }; if (n >= facLives()) S.fac.lost = d; res.sc = facSecond(d, R.round); res.left = Math.max(0, facLives() - n); if (R.streak >= FACPKT) fbPacks(res, 'fr', 0, 0, 1); facSealGift(res); facPkEnd(res); S.fac.run = null; raidUnhide(); save(); return res; }
  const sm = B.sm, bm = B.boost.mode === 'factory' ? B.boost.m : 1, r = R.round, roll = p => Math.random() < p * bm;
  const give = (it, n) => { if (it === 'candy') n = candyRoll(n); if (n > 0) { S.items[it] = (S.items[it] || 0) + n; res.items.push(`${n} × ${SHOP[it].n}`); } };
  R.w++; R.streak++; res.w = R.w; res.streak = R.streak;
  /* bel6: rekorden mot det beste før løpet (S.fac.rb, husket ved den første seieren), én gang per løp (S.fac.rd). */
  if (R.streak === 1) { S.fac.rb = S.fac.best || 0; S.fac.rd = 0; }
  if (!S.fac.rd && (S.fac.rb | 0) > 0 && R.streak > S.fac.rb) { S.fac.rd = 1; recNew('fac', R.streak, S.fac.rb, res); }
  S.fac.best = Math.max(S.fac.best || 0, R.streak);
  /* fbp1: verdien av seieren (den gamle mynten), med rundebonusen for bossen. Det meste blir pakker (fbPacks), FACPKC blir mynter. */
  const cv = Math.round(FACCOIN * (30 + 12 * R.w + 15 * Math.min(3, r - 1)) * sm * (B.dc || 1) * purseM() * facDv()) + (R.w >= FACN ? Math.round(FACROUND(r) * sm * (B.dc || 1) * facDv()) : 0);
  /* nf1: vokteren i akt 1 gir Sigil Pack og de tre andre Warden Pack, som bossene før. En Hunter betaler etter stigen til Sigil Pack, med FACHUNTV ganger verdien. */
  const hunt = !!(R.foe && R.foe.hunt); if (hunt) res.hunt = 1;
  fbPacks(res, R.w >= FACN ? (r >= 2 ? 'fbr' : 'fsym') : hunt ? 'fsym' : 'fr', hunt ? cv * FACHUNTV : cv, R.streak, 0, hunt);
  { const P = R.path || (R.path = []), p = P[r - 1] || (P[r - 1] = []); while (p.length < R.w - 1) p.push('b'); p[R.w - 1] = R.w >= FACN ? 'w' : hunt ? 'h' : 'b'; } R.node = null;
  res.coins = Math.max(FACPKM, Math.round(cv * FACPKC)) + B.pay; S.coins += res.coins; evPerk(res);
  modeXp(res, 4, FACXP * (R.w >= FACN ? 1.5 : 1) * (1 + 0.08 * Math.min(4, r - 1)), xpMult() * diff().xp * (B.boost.mode === 'factory' ? B.boost.xp : 1));
  if (roll(0.4)) give(r >= 3 ? 'ultra' : r >= 2 ? 'great' : 'poke', r >= 2 ? 1 : 2);
  if (R.w === 2) pushEnc(res, genEnc({ min: 1, luck: 1 }));
  if (R.w === 3) give('candy', 1);
  if (R.w === 4) { give('great', 2); if (!S.incOn) { S.incOn = 1; res.items.push('Incense for your next session'); } if (roll(0.5)) pushEnc(res, genEnc({ min: 2, luck: 1.2 })); }
  if (R.w >= FACN) {
    /* Steg 1.7: epic er nå de aller sjeldneste linjene, så premien for en klar runde er en rare med mer flaks fra runde 2 (samme verdi som før). */
    pushEnc(res, genEnc({ ty: [B.tr.ty], min: 2, luck: r >= 2 ? 2 : 1.5 })); pushEnc(res, genEnc({ min: 2, luck: 1.5 }));
    give('ultra', r >= 2 ? 2 : 1); give('candy', 1); if (Math.random() < 0.5) give('stone', 1);
    if (r >= 2 && S.eggs.length < 3 && roll(0.5)) { S.eggs.push({ need: 120, got: 0 }); res.items.push('1 × Egg'); }
    if (r >= 3 && roll(0.12)) pushEnc(res, legEnc());
    /* Sjelden boss: klassens egen belønning på toppen, som i ligaen. */
    res.perks.push(`${FACACT[r]} cleared.`); res.act = r;
    if (B.tr.ultra) { const c = B.tr.ci, extra = Math.round([600, 1000, 2000][c - 7] * sm * (B.dc || 1) * facDv()); res.coins += extra; S.coins += extra; rareLoot(c, res, give, [B.tr.ty], B.tr); if (res.lr) res.perks.push('A legendary raid waits for you: one attempt.'); ringAward(c, res); rarePrize(c, res); res.note = `${B.tr.cn}: extra rewards.`; }
    { const sp = FACSEALP[r - 1] || 0; if (Math.random() < sp) {   /* seal1: trekker alltid, som før (sjansen 0 i Dusk) */ S.items.fseal = (S.items.fseal || 0) + 1; res.items.push('1 × Fortune Seal'); res.perks.push('A Fortune Seal: break it before a draft, and every ball for the rest of the run holds a better Pokémon.'); res.seal = 1; } }
    { const sy = facBossOf(r).sym || 0; if (sy > (S.fac.sym || 0)) { S.fac.sym = sy; res.sym = sy; res.perks.push(`You earned the ${FACSYM[sy]} Sigil. Its prize waits under Profile, Achievements.`); } }
    res.roundDone = true; if (!(typeof pgOn === 'function' && pgOn())) raidRoll(RAIDWIN);   /* pg8: erstattet av raidet etter en hel natt */ raidUnhide(); S.fac.keep = R.team.filter(x => x.rr !== 'leg').map(x => ({ id: x.id, sh: x.sh || 0, iv: (x.iv || []).slice(), nat: x.nat || 0 })); res.keep = S.fac.keep.length ? 1 : 0; if (!res.keep) S.fac.keep = null;
    if (r >= FACEND) { const d = S.lad.day || dayKey(); res.done = 1; if (typeof pgOn === 'function' && pgOn()) { S.pgrn = dayKey(); res.perks.push('A legendary is coming: a raid on your next study day.'); }   /* pg8 (10b) */ res.note = 'First light. The night is yours.'; facSealGift(res); facPkEnd(res); S.fac.tries = { d, n: Math.max(facFails(), facLives()) }; S.fac.lost = d; S.fac.run = null; save(); return res; }
    R.round++; R.w = 0; if (FACDRAFT.includes(R.round)) { const old = R.round > 1 ? R.team.map(x => Object.assign({}, x)) : []; R.team = null; R.offer = facOffer2(R.round, R.seal ? { gx: Math.max(FACSEALGX, R.gx | 0), seal: 1, mg: 1 } : { gx: R.gx }, old); R.old = old; R.open = 0; }   /* fd4: utkast i runde 1 og 3; segl1: seglet (R.seal) gjelder resten av løpet */
  } else res.swap = B.foe.map(f => f.src);
  R.foe = null;
  save();
  return res;
}
/* En klar runde i Battle Frontier lar deg beholde én av dem du leide (S.fac.keep venter til du har valgt, eller sagt nei). Den kommer på nivået
   laget ditt tåler og i den formen nivået tillater, slik et bytte i ligaen gjør, med de samme IV-ene og naturen den hadde. Den selges som en fra en pakke. */
function facKeepList() { const cap = Math.max(5, Math.min(FACLV, refLv())), all = S.fac.keep || [], op = typeof pgdx === 'function' && pgdx(1) ? all.filter(x => S.regions.includes(regOf(x.id))) : all; return (op.length ? op : all).map(x => ({ id: fitForm(x.id, cap, 0), lv: cap, sh: x.sh, iv: x.iv, nat: x.nat, from: x.id })); }
function facKeep(i) {
  const l = facKeepList(), x = l[i]; S.fac.keep = null;
  if (!x) { save(); return null; }
  const isNew = !S.caught[x.id], m = addMon(x.id, x.lv, x.sh, 0); if (!x.sh && x.iv && x.iv.length === 6) m.iv = x.iv.slice(); m.nat = x.nat; m.pk = 1;
  save(); return { m, isNew };
}
/* Bytt en av dine leide mot en fra laget du nettopp slo. */
function facSwap(mine, theirs) { const R = S.fac.run; if (R && R.team && R.team[mine] && theirs) { R.team[mine] = theirs; save(); } }

/* ---------- World Tournament ----------
   En daglig cup med utslagsrunder: kvartfinale, semifinale og finale på rad. Tre mot tre, og alle dine spiller på samme nivå (lagets nivå da cupen startet).
   Motstanderne står på det samme nivået på Hard, og litt under på Normal og Easy (som i ligaen), så det er valget av de tre og spillet som avgjør, ikke hvem som har trent mest.
   VALGET I BLINDE (steg 1b.3): begge ser hele laget til den andre (motstanderen stiller med seks), og begge velger tre uten å se den andres valg,
   som i de ekte verdensmesterskapene. Motstanderen velger ut fra hele laget ditt, med sin egen logikk (pwtPick). Ingen veske og ingen XP,
   og laget er friskt til hver runde. Ett tap, og du er ute til neste dag med kamper. Cupen skifter med ukedagen (CUPS, søndag først): lederne fra hver region,
   Elite Four-cupen med en mester i finalen, og mesternes cup med en av de aller største i finalen.
   PREMIER: mynter for hver runde (PWTCOIN × cupens faktor × vanskelighetsgrad × studiebonus). Vinneren får et trofé, PWTCANDY Rare Candy og en pakke encounters
   (samme trekning som pakken i butikken, uten de legendariske). */
const PWTN = 3, PWTCOIN = [360, 720, 1440], PWTCANDY = 2, ROUNDN = ['Quarter-final', 'Semi-final', 'Final'];
/* Stilt inn mot ligaen (se LGCOIN): mynter i Frontier (FACCOIN) og XP til eget lag per seier i Frontier (FACXP) og i cupen (PWTXP).
   Steg 1c.7 (17.11): målt som hele kampdager med begge botene på eierens lag (Hard, 270 min fokus, uten dagens bonus) ga ligaen rundt 13 000
   mynter, Frontier 17 000–21 000 (to løp, og flere seire etter at vurderingen kom) og cupen 9 000–10 000. FACCOIN 3,9 → 2,7 og PWTCOIN
   260/520/1040 → 360/720/1440 legger dem på linje med ligaen, og PWTXP 3,2 → 3,8 fordi cupen er den korteste og ga minst XP. */
const FACCOIN = 2.7, FACXP = 1.25, PWTXP = 3.8;
/* Flaksgjenstanden (fseal1): sjansen for en Fortune Seal når bossen i runde 1–6 er slått. */
/* seal1 (Jazz 15.12: «mye mer sjeldent, og mye bedre»): før [0.02, 0.06, 0.15, 0.5]. FACSEALGX = hvor heldig et beseglet utkast er (facOffer o.gx: 3 = legendarisk
   20 % og mer, shiny 25 %, alltid et ess og flere til), og et beseglet utkast har alltid en Mega (o.mg). */
const FACSEALP = [0, 0.005, 0.015, 0.05], FACSEALGX = 3;
/* fbp1: FACPKK = hvor mye verdien er verdt i pakker (stilt mot ligaen med sim/m1b.js suite=day), FACPKC = hvor mye som blir mynter, FACPKT = seirene et løp
   må ha for trøstepakken. fbPacks legger pakkene i S.fpk og i res (items, perks og res.pk = [[nøkkel, antall]] til resultatkortet). */
const FACPKM = 25, FACPKK = 0.6, FACPKTY = 6, FACPKC = 0.12, FACPKT = 2, FACPKS = 0.05, FACPKB = 0.1, FACPKJ = 0.025, FACPKUP = { fr: 'fsym', fsym: 'fbr', fbr: 'fbr' };
const FACPKL = { fr: ['poke', 'great', 'ultra', 'fr'], fsym: ['great', 'ultra', 'master', 'fsym'], fbr: ['ultra', 'master', 'fsym', 'fbr'] };
function fbPacks(res, k, v, streak, comfort, hunt) {
  const boss = k !== 'fr' && !hunt, lift = !comfort && !boss && streak && !(streak % 3) ? 1 : 0; if (lift) res.perks.push(`${streak} wins in a row: one more pack.`);
  /* Stigen: den dyreste pakken verdien rekker (ellers den billigste i stigen), og 1–4 av den. Trøsten er alltid én Frontier Pack. */
  let mul = 1;
  if (!comfort) { v *= 1 + FACPKS * Math.min(20, streak || 0); const x = FACPKB > 0 ? Math.random() : 1; if (x < FACPKJ) { mul = 3; k = FACPKUP[k]; res.perks.push('Jackpot drop: three times the packs, one step better.'); res.pkx = 2; } else if (x < FACPKJ + FACPKB) { mul = 2; res.perks.push('Lucky drop: twice the packs.'); res.pkx = 1; }
    const w = v * FACPKTY, l = FACPKL[k].filter(q => PACKS[q]); k = l.filter(q => PACKS[q].p <= w).pop() || l[0]; }
  const x = comfort ? 1 : v * FACPKK / PACKS[k].p, n0 = comfort ? 1 : Math.max(1, Math.round(x)); let n = Math.min(4, n0) * mul + lift;
  if (!comfort && typeof pgOn === 'function' && pgOn()) { const y = n * (typeof PGNPX !== 'undefined' ? PGNPX : PGNP) * studyMult(); n = Math.floor(y) + (Math.random() < y - Math.floor(y) ? 1 : 0); }   /* pg1: følger studietiden */
  if (n <= 0) return;
  S.fpk = S.fpk || {}; S.fpk[k] = (S.fpk[k] || 0) + n; S.fac.pkn = (S.fac.pkn || 0) + n; res.pkn = S.fac.pkn; S.fac.pkk = S.fac.pkk || {}; S.fac.pkk[k] = (S.fac.pkk[k] || 0) + n; res.pkk = Object.assign({}, S.fac.pkk); res.perks = res.perks.filter(p => !/^Packs this run/.test(p)); res.perks.push(`Packs this run: ${S.fac.pkn}`); (res.pk = res.pk || []).push([k, n]); res.items.push(`${n} × ${PACKS[k].n}`);
  if (comfort) res.perks.push('A Night Pack for the run.');
}
/* v146: løpet er over: resultatkortet viser alle pakkene fra løpet per sort (res.pkk), også når siste kamp ikke ga noen. res.pke = løpet er slutt. */
function facPkEnd(res) { if (!S.fac.pkn) return; res.pkn = S.fac.pkn; res.pkk = Object.assign({}, S.fac.pkk || {}); res.pke = 1; }
/* FRONTIER BETALER ETTER DIVISJONEN (bel5): myntene følger divisjonen i ligaen (dvCoin) fra FACDV0 (Platinum) og opp; under den er de som før. */
const FACDV0 = 5, facDv = () => Math.max(1, dvCoin() / dvCoin(FACDV0));
/* XP til ditt eget lag fra Battle Frontier og cupen, der det ikke kjemper selv (leielag) eller står på lånt nivå: hver seier gir hele laget like mye
   som en ligaseier mot n Pokémon på lagets eget nivå, ganger cx (modusens sats) og xm (studiebonus, vanskelighetsgrad og dagens bonus).
   Før var ligaen den eneste modusen som løftet laget, og da kunne ikke dagens bonus styre valget. */
function modeXp(res, n, cx, xm) {
  S.party.map(monBy).filter(Boolean).forEach(m => {
    const x = Math.round(n * 60 * m.lv / 7 * 0.18 * cx * xm); if (!(x > 0)) return;
    const l0 = m.lv, x0 = m.xp; xpAdd(m, x);
    res.ups.push(Object.assign({ u: m.u, xp: x, l0, l1: m.lv, x0 }, m.lv > l0 ? learnUp(m, l0) : {}));
  });
}
const aN = s => (/^[AEIOU]/i.test(s) ? 'an ' : 'a ') + s;
const gymCup = (n, re) => ({ n, f: 1, pk: 'great', rounds: [['gym', re], ['gym', re], ['gym', re]] });
const CUPS = [
  { n: 'Champions Cup', f: 2.2, pk: 'ultra', ms: 1, rounds: [['champ'], ['champ'], ['supreme']] },
  gymCup('Kanto Leaders Cup', /^Kanto/), gymCup('Johto Leaders Cup', /^Johto/), gymCup('Hoenn Leaders Cup', /^Hoenn/), gymCup('Sinnoh Leaders Cup', /^Sinnoh/), gymCup('Unova Leaders Cup', /^B2 W2/),
  { n: 'Elite Four Cup', f: 1.5, pk: 'ultra', rounds: [['e4'], ['e4'], ['champ']] }
];
/* ---------- World Tournament: den ukjente og premieballene (steg 1c.5, W1 og W4) ----------
   DEN UKJENTE (W1): noen kampdager står en maskert deltaker i cupen. Datoen avgjør det (pwtDark, som dagens bonus: likt for alle), så det
   synes før dagens modus velges. Når du til finalen, faller masken: en mester der du ventet en leder (i Elite Four Cup en av de aller
   største). Seier gir DARKF ganger myntene i finalen, en gullpokal (S.pwt.gold) og premiepakken ett trinn opp (PKUP). Champions Cup har
   ingen ukjent: der er finalen alt den største. R.dk = klassen den ukjente stiller i ('champ' eller 'supreme'). */
const DARKP = 0.2, DARKF = 1.5, PKUP = { poke: 'great', great: 'ultra', ultra: 'master', master: 'master' };
const DARKWHO = { 'Kanto Leaders Cup': [['champ', 'Blue']], 'Johto Leaders Cup': [['champ', 'Lance']], 'Hoenn Leaders Cup': [['champ', 'Steven'], ['champ', 'Wallace']], 'Sinnoh Leaders Cup': [['supreme', 'Cynthia']],
  'Unova Leaders Cup': [['champ', 'Alder'], ['supreme', 'Iris']], 'Elite Four Cup': [['supreme', 'Red'], ['supreme', 'Cynthia'], ['supreme', 'Iris']] };   /* ur1: Steven er ikke lenger supreme (den ukjente i Hoenn Leaders Cup som mester) */
function pwtDark(c) {
  c = c || cupNow(); if (!DARKWHO[c.n]) return false;
  if (typeof SBX !== 'undefined' && SBX && SBX.dark != null) return !!SBX.dark;
  const d = S.lad.day || dayKey(); let h = 0x2f6b; for (let i = 0; i < d.length; i++) h = (Math.imul(h, 31) + d.charCodeAt(i)) >>> 0; h = Math.imul(h ^ (h >>> 15), 0x85ebca6b) >>> 0; h = (h ^ (h >>> 13)) >>> 0;
  return (h % 1000) / 1000 < DARKP;
}
function pwtDarkOpp(c) { const l = DARKWHO[c.n].map(([k, n]) => [k, POOL[k].findIndex(d => d[0] === n)]).filter(x => x[1] >= 0); return l.length ? l[rnd(l.length)] : null; }
/* PREMIEBALLENE (W4): cuppremien er tre møter som før, men de åpnes som ballene i Frontier, og en sjelden ball kan ligge sist: en shiny
   (PZSH av de sjeldne) eller en født med høyt potensial (fire eller fem stjerner). PZRARE = sjansen etter premiepakken. */
const PZRARE = { great: 0.1, ultra: 1 / 6, master: 0.25 }, PZSH = 0.4;
function pwtPrize(c, pk) {
  const PK = PACKS[pk], l = PK.slots.map(sl => genEnc({ min: sl.min || 0, luck: sl.luck || 0, shm: PK.shm, evo: PK.evo || 0 }));
  const want = typeof SBX !== 'undefined' && SBX && SBX.pz ? SBX.pz : '', e = l[l.length - 1];
  if (want) e.sh = 0;
  if (want !== 'none' && !e.sh && (want || Math.random() < (PZRARE[c.ms ? 'master' : pk] || 0.1))) {
    if (want === 'sh' || (!want && Math.random() < PZSH)) e.sh = 1;
    else { e.iv = starterIv().map(v => Math.min(31, v + 2)); e.nat = rnd(25); e.rr = 'star'; }
  }
  l.forEach(x => { if (x.sh) x.rr = 'sh'; });
  return l;
}

const pwt = () => S.pwt || (S.pwt = { day: '', run: null, won: 0, cups: {} });
const cupNow = () => (SBX && SBX.cup != null && CUPS[SBX.cup]) || CUPS[new Date((S.lad.day || dayKey()) + 'T12:00:00').getDay()] || CUPS[1];
/* Cupen som er i gang. Den gjelder bare dagen den ble startet. */
const pwtRun = () => { const P = pwt(); if (P.run && P.run.day !== S.lad.day) { P.run = null; } return P.run; };
/* Ekstra forsøk i cupen i dag, gitt i lagringen (S.pwt.xb = { d, n }; Jazz 17.11, bare eieren). carry rører det ikke. */
const pwtXb = () => { const x = S.pwt && S.pwt.xb, d = S.lad.day || dayKey(); return x && x.d === d ? Math.max(0, x.n | 0) : 0; };
const pwtOpen = () => !!S.lad.day && !dayStop() && modeOn('pwt') && (!!pwtRun() || pwt().day !== S.lad.day || pwtXb() > 0);
/* ---------- Kampdagen er ferdig ----------
   modeDone(k) = modusen har ikke mer å gi denne kampdagen. Når dagen er ferdig (dayDone), viser raidet seg hvis et venter (raidUnhide).
   En kampdag fra i går kan spilles helt til en ny økt starter. Er den ferdig, går forsiden tilbake til vanlig (se ladderCard). */
const modeDone = k => k === 'pwt' && !MODES.includes('pwt') ? true : k === 'week' ? wkDone() : k === 'league' ? ladLost() || ladDone() : k === 'factory' ? facLost() : pwt().day === S.lad.day && !pwtRun() && !pwtXb();
const dayDone = () => !!S.lad.day && (dayShut() || (MODESN < MODES.length ? modeSt().ks.length >= MODESN && modeSt().ks.every(modeDone) && !(ukaOn() && ukaK().pick) : MODES.every(modeDone)));   /* uka1b: valget som venter */
const dayOld = () => !!S.lad.day && S.lad.day !== dayKey();
/* «Not today»: ingen kamper denne kampdagen. Kan ikke gjøres om. */
function daySkip() { if (!S.lad.day || dayDone() || simPending() || S.live) return false; S.lad.skip = S.lad.day; raidUnhide(); stamp(); save(); return true; }
const pwtLv = () => Math.max(10, Math.min(100, Math.round(leagueLv())));
const pwtSize = () => Math.max(1, Math.min(PWTN, S.party.map(monBy).filter(Boolean).length));
const pwtCoins = (c, r) => Math.round(PWTCOIN[r] * c.f * smFor('pwt') * diff().coin);
function pwtStart() {
  const P = pwt(), c = cupNow(), opp = [];
  c.rounds.forEach(([k, re]) => { let l = poolLive(k).filter(i => (!re || re.test(POOL[k][i][5] || '')) && !opp.some(o => o[0] === k && o[1] === i)); if (!l.length) l = poolLive(k); opp.push([k, l[rnd(l.length)]]); });
  const lv = pwtLv(), dk = pwtDark(c) ? pwtDarkOpp(c) : null;
  if (dk) opp[opp.length - 1] = dk;
  /* Motstanderne følger vanskelighetsgraden slik som i ligaen: litt lavere nivå på Easy og Normal, likt på Hard. */
  if (P.day === S.lad.day && pwtXb() > 0) P.xb.n--;
  P.day = S.lad.day; P.run = { day: S.lad.day, wd: CUPS.indexOf(c), lv, flv: Math.max(5, Math.round(lv * (1 + diff().rel))), n: pwtSize(), opp, r: 0, foe: null }; if (dk) P.run.dk = c.rounds[c.rounds.length - 1][0] === 'champ' || c.n === 'Elite Four Cup' ? 'supreme' : 'champ'; save();
}
/* Motstanderen i runden som venter: hele laget (esset sist), trukket én gang, så det du ser på forhånd, er det de velger blant.
   Bare esset har vært hos lærerne her (steg 1b.8): de stiller med tre, og esset er alltid med, så lærerangrepene veier tyngre enn i ligaen.
   (Et lag på tre fra en cup som var i gang før steg 1b.3, trekkes på nytt.) */
function pwtFoe() {
  const R = pwtRun(), c = CUPS[R.wd], [k, i] = R.opp[R.r], d = POOL[k][i], mys = !!R.dk && R.r === PWTN - 1, st = diffSt(TCL[mys ? R.dk : k]);
  if (!R.foe || R.foe.length < Math.min(6, d[4].length)) { R.foe = bossTeam(d, 6, R.flv || R.lv, Object.assign({}, st, { tut: Math.min(1, st.tut || 0) }), true); save(); }
  return { c, k, st, mys, team: R.foe, tr: trainerOf(k, i, Object.assign({ skill: st.sk, sc: 'pwt' }, mys ? { mys: 1, ci: TCL[R.dk].i, sp: 0, film: '' } : null)) };
}
/* MOTSTANDERENS VALG I BLINDE: hvilke n av laget som stiller (plasser i team, i den rekkefølgen de sendes ut: lederen først, esset sist).
   Esset er alltid med (det er det du kjenner treneren på, og det du kan legge planen din etter) og aldri først. De andre velges ut fra HELE
   laget ditt (party), for motstanderen vet ikke hvem du stiller med. For hver av dine regnes hvor godt hver av deres står mot den: skaden den
   gir mot skaden den tar, og hvem som slår først (den som bærer Mega-steinen, regnes i formen sin). Laget som har det beste svaret på flest
   av dine, og ellers står best samlet, vinner (PWTAVG = hvor mye det samlede teller). Litt tilfeldighet (PWTNOISE) gjør at jevne lag veksler.
   Hvor nøye de velger, følger taktikken (aiIq) i annen: uten taktikk (Easy, og lederne og Elite Four på Normal) er det oftest to tilfeldige
   ved siden av esset, en mester på Normal velger det beste laget i hver tredje kamp, en leder på Hard også, og en mester på Hard nesten
   alltid (PWTBEST = sjansen uten taktikk og tillegget med full taktikk). */
const PWTAVG = 0.3, PWTNOISE = 0.4, PWTBEST = [0.15, 0.8];
function pwtPick(team, party, lv, n, tr) {
  const ace = team.length - 1, rest = team.map((m, i) => i).filter(i => i !== ace);
  n = Math.max(1, Math.min(n, team.length));
  if (n === 1 || !rest.length) return [ace];
  const iq = aiIq({ tr }), B1 = mkBattle(party.map(m => Object.assign({}, m, { lv })), team.map(m => megaOpts(m.id).includes(m.ms) ? Object.assign({}, m, { mega: m.ms }) : m), tr, {});
  const adv = B1.foe.map(c => B1.me.map(p => { const fast = spdB(B1, c) > spdB(B1, p); return Math.min(1, bestDmg(B1, c, p) / p.max) * (fast ? 1.15 : 1) - Math.min(1, bestDmg(B1, p, c) / c.max) * (fast ? 1 : 1.15); }));
  const val = T => { let s = 0; for (let p = 0; p < B1.me.length; p++) { let b = -9, sum = 0; for (const c of T) { if (adv[c][p] > b) b = adv[c][p]; sum += adv[c][p]; } s += b + PWTAVG * sum / T.length; } return s; };
  const sets = []; (function rec(st, from) { if (st.length === n - 1) { sets.push(st.slice()); return; } for (let j = from; j < rest.length; j++) { st.push(rest[j]); rec(st, j + 1); st.pop(); } })([], 0);
  let pick = sets[rnd(sets.length)];
  if (Math.random() < PWTBEST[0] + PWTBEST[1] * iq * iq) { let bs = -1e9; for (const st of sets) { const sc = val(st.concat(ace)) + Math.random() * PWTNOISE; if (sc > bs) { bs = sc; pick = st; } } }
  /* Lederen: med taktikk den av de valgte som står best mot laget ditt samlet, ellers den som står først. */
  const avg = c => adv[c].reduce((a, x) => a + x, 0), lead = iq > 0 ? pick.slice().sort((a, b) => avg(b) - avg(a))[0] : pick[0];
  return [lead].concat(pick.filter(i => i !== lead), ace);
}
/* us = de du har valgt (u), den første går ut først. Dine spiller på cupens nivå i denne kampen, uten at de egentlige nivåene røres.
   Motstanderen velger uten å se dine: pwtPick får hele laget ditt, ikke us. (Som før stiller de med minst to.) */
function pwtBattle(us) {
  const R = pwtRun(), f = pwtFoe(), party = S.party.map(monBy).filter(Boolean), mine = us.map(monBy).filter(Boolean).slice(0, R.n).map(m => Object.assign({}, m, { lv: R.lv }));
  const foes = pwtPick(f.team, party, R.lv, Math.max(2, R.n), f.tr).map(i => f.team[i]);
  return evApply(mkBattle(mine, foes, f.tr, { mode: 'pwt', st: f.st, mys: f.mys ? 1 : 0, k: f.mys ? R.dk : f.k, r: R.r, cup: f.c.n, bag: 0, xm: 0, sm: smFor('pwt'), dc: diff().coin, boost: { mode: '', m: 1, xp: 1 } }));
}
function finishPwt(B) {
  const P = pwt(), R = pwtRun(), win = B.over === 'win', res = { mode: 'pwt', win, ups: [], items: [], encs: [], coins: 0, trade: null, perks: [], note: '', r: B.r, cup: B.cup, done: false };
  if (!R) return res;
  const c = CUPS[R.wd];
  if (BETF) betfSettle('pwt', R.r === PWTN - 1, win, res, B.me.map(b => b.src && b.src.u));   /* bet1 */
  if (!win) {
    P.run = null;
    res.note = pwtXb() > 0 ? `You are out of the ${c.n}, but you have one more try today: enter the cup again.`
      : `You are out of the ${c.n}. A new cup opens after your next day of focus.`;
    raidUnhide(); save(); return res;
  }
  res.coins = Math.round(PWTCOIN[R.r] * c.f * (B.mys ? DARKF : 1) * B.sm * (B.dc || 1) * purseM()); S.coins += res.coins; ringAward(clsI(B.k), res); rarePrize(clsI(B.k), res); evPerk(res);
  modeXp(res, R.n, PWTXP * [1, 1.3, 1.7][Math.min(2, R.r)] * Math.sqrt(c.f), xpMult() * diff().xp * (dayBoost().mode === 'pwt' ? dayBoost().xp : 1));
  R.r++; R.foe = null;
  /* Finaleplassen gir en Rare Candy, og vinneren PWTCANDY til. */
  if (R.r === PWTN - 1) { const n = candyRoll(1); if (n) { S.items.candy = (S.items.candy || 0) + n; res.items.push(`${n} × Rare Candy`); } }
  if (R.r >= PWTN) {
    res.done = true; raidUnhide(); P.won = (P.won || 0) + 1; P.cups[c.n] = (P.cups[c.n] || 0) + 1; P.run = null;
    { const n = Math.max(1, candyRoll(PWTCANDY)); S.items.candy = (S.items.candy || 0) + n; res.items.push(`${n} × Rare Candy`); }
    if (c.ms) { S.items.mstone = (S.items.mstone || 0) + c.ms; res.items.push(`${c.ms} × Mega Stone`); }
    /* Premien er tre møter trukket som plassene i pakken (uten den lille sjansen for epic og legendarisk i den siste plassen, som før). */
    const pk = B.mys ? PKUP[c.pk] : c.pk, PK = PACKS[pk]; res.pz = pwtPrize(c, pk); res.pz.forEach(e => pushEnc(res, e));
    if (B.mys) { P.gold = (P.gold || 0) + 1; res.mys = 1; res.perks.push(`You unmasked ${B.tr.n} and won: a gold trophy, and the prize is one step up.`); }
    res.perks.push(`Champion of the ${c.n}! That is trophy number ${P.won}.`); res.note = `The prize is ${aN(PK.n)}: three encounters are waiting in the grass.`;
  }
  save(); return res;
}

/* ---------- Simulering av kampdagen ----------
   Har du ikke tid til å slåss, kan spillet spille dagens kamper for deg: laget ditt mot dem som venter, med enkle valg (det angrepet som gjør mest
   skade, bytte når den som står inne er sjanseløs, Mega når det går, ingen veske). Det gir SIMPAY av myntene og XP-en kampene ville gitt, og
   ingenting annet: ikke Rare Candy, gjenstander, møter, bytter, medaljer, rundeseier eller raidtrekning. Det skal aldri lønne seg å la være å slåss.
   SLIK: simDay() spiller kampene på en KOPI av lagringen (S byttes ut mens det pågår, og lagres aldri: SIMRUN) og legger resultatet i S.sim.
   Der venter det til du godtar det (simAccept: myntene og XP-en kommer, og kampdagen er over) eller angrer (simUndo: ingenting skjer, men du kan
   ikke simulere igjen den kampdagen, S.lad.simno: da må du slåss selv eller la være). Hvem du møtte, sies ikke: det ville røpet dem. */
const SIMPAY = 0.4, SIMCAP = { league: 12, factory: 10, pwt: 3 };
let SIMRUN = 0;
const simMode = () => { const ks = modeSt().ks.filter(k => !modeDone(k)); return ks.length === 1 && ks[0] !== 'week' ? ks[0] : ''; };
const simCan = () => !!S.lad.day && !S.live && !dayStop() && S.lad.simno !== S.lad.day && !!simMode() && S.party.map(monBy).filter(Boolean).length > 0;
/* Valget til den som spiller for deg. */
function autoMove(B) {
  const u = B.me[B.a], t = B.foe[B.b];
  if (canSwitch(B) && B.turn - (B.asw || -9) > 2 && B.me.some((x, j) => j !== B.a && x.hp > 0 && !x.gone)) {   /* stor13: x.gone = hos Manaphy */
    const threat = bestDmg(B, t, u) / Math.max(1, u.hp), mine = bestDmg(B, u, t) / Math.max(1, t.hp);
    if (threat >= 0.6 && mine < 0.45) {
      let best = -1, bs = 0;
      B.me.forEach((c, i) => { if (i === B.a || c.hp <= 0 || c.gone) return; const inc = bestDmg(B, t, c) / Math.max(1, c.hp), out = bestDmg(B, c, t) / Math.max(1, t.hp), sc = out - inc * 1.2; if (inc < 0.34 && (out > mine + 0.15 || inc < threat * 0.4) && (best < 0 || sc > bs)) { best = i; bs = sc; } });
      if (best >= 0) { B.asw = B.turn; return { t: 'switch', i: best }; }
    }
  }
  let k = -1, bv = -1;
  u.mv.forEach((x, i) => { if (!moveOk(B, i)) return; const m = MOVES[x.i], d = m[4] > 0 ? estDmg(B, u, t, m) : 0, v = (Math.min(100, d / Math.max(1, t.hp) * 100) + (d >= t.hp ? 30 : 0) + 1) * (0.85 + Math.random() * 0.3); if (v > bv) { bv = v; k = i; } });
  return canMega(B, 'me') ? { t: 'move', k, mega: 1 } : { t: 'move', k };
}
function autoBench(B) {
  const t = B.foe[B.b]; let bi = -1, bs = -1e9;
  B.me.forEach((u, j) => { if (u.hp <= 0 || u.gone || j === B.a) return; const out = bestDmg(B, u, t) / Math.max(1, t.hp), inc = bestDmg(B, t, u) / Math.max(1, u.hp), sc = out - inc * 0.8 + u.hp / u.max * 0.1; if (sc > bs) { bs = sc; bi = j; } });
  return bi;
}
function autoBattle(B) {
  let g = 0;
  while (!B.over && g++ < 600) { if (B.need) { const j = autoBench(B); sendIn(B, j < 0 ? B.a : j); } else runTurn(B, autoAct(B) || autoMove(B)); }
  if (!B.over) B.over = 'loss';
  return B.over === 'win';
}
function simDay() {
  if (!simCan()) return null;
  const k = simMode(), real = S, day = S.lad.day, lgd0 = LGD; let out = null;
  S = JSON.parse(JSON.stringify(real)); SIMRUN = 1; LGD = 0;   /* lgd1b: simuleringen tar dobbelkampene som én mot én */
  try {
    const c0 = S.coins, x0 = {}; S.mons.forEach(m => { x0[m.u] = m.xp; });
    let played = 0, won = 0;
    const one = (B, fin) => { autoBattle(B); const r = fin(B); played++; if (r.win) won++; };
    if (k === 'league') while (ladderOpen() && played < SIMCAP.league) one(newBattle(S.party[0]), finishLeague);
    else if (k === 'factory') while (facOpen() && played < SIMCAP.factory) {
      if (!S.fac.run) facStart();
      const R = S.fac.run; S.fac.keep = null;
      if (!R.team) facPick(R.offer.map((m, i) => [i, (m.mega ? 900 : 0) + bstSum(m.id)]).sort((a, b) => b[1] - a[1]).slice(0, 4).map(x => x[0]));
      one(facBattle(), finishFactory);
    }
    else while (pwtOpen() && played < SIMCAP.pwt) { if (!pwtRun()) pwtStart(); one(pwtBattle(S.party.map(monBy).filter(Boolean).sort((a, b) => b.lv - a.lv).slice(0, pwtSize()).map(m => m.u)), finishPwt); }
    const xp = S.mons.filter(m => x0[m.u] != null && m.xp > x0[m.u]).map(m => [m.u, Math.round((m.xp - x0[m.u]) * SIMPAY)]).filter(x => x[1] > 0);
    out = { day, k, played, won, coins: Math.max(0, Math.round((S.coins - c0) * SIMPAY)), xp };
    /* Steg 7: stjernene slik simuleringen endte (kontroll.md: en simulert ligadag gir det stjerneutfallet simuleringen fikk). */
    if (k === 'league') { const L = S.lad; out.div = {}; for (const q of DIVK) if (L[q] !== undefined) out.div[q] = L[q] && typeof L[q] === 'object' ? JSON.parse(JSON.stringify(L[q])) : L[q]; out.dn = L.n; }
  } catch (_) { out = null; } finally { S = real; SIMRUN = 0; LGD = lgd0; }
  if (out) { S.sim = out; stamp(); save(); }
  return out;
}
function simAccept() {
  const R = simPending(); if (!R) { S.sim = null; return null; }
  const ups = [];
  S.coins += R.coins;
  for (const [u, x] of R.xp) { const m = monBy(u); if (!m) continue; const l0 = m.lv, x0 = m.xp; xpAdd(m, x); ups.push(Object.assign({ u, xp: x, l0, l1: m.lv, x0 }, m.lv > l0 ? learnUp(m, l0) : {})); }
  S.lad.simd = R.day; S.sim = null;
  /* Det som sto åpent i modusen, er brukt: runden i ligaen starter på nytt neste gang, løpet i Frontier er over, og cupen er spilt. */
  if (R.k === 'league') { const L0 = S.lad; if (R.div) Object.assign(L0, R.div); L0.n = 0; L0.c = 0; L0.seen = []; L0.next = null; }
  else if (R.k === 'factory') S.fac.run = null;
  else { const P = pwt(); P.run = null; P.day = R.day; }
  raidUnhide(); stamp(); save();
  return { R, ups };
}
function simUndo() { const R = S.sim; if (!R) return false; S.sim = null; S.lad.simno = R.day; stamp(); save(); return true; }

/* ---------- Demo ---------- */
/* Prøvekamp mot en valgfri klasse. Gir ingenting og rører verken ligaen eller Frontier. rent = leide Pokémon på nivå 50 i stedet for ditt eget lag.
   team = et ferdig leielag (oppvisningskampen i omvisningen har sitt eget, sterkere). */
function labBattle(k, rent, pi, team) {
  const i = pi == null ? (l => l[rnd(l.length)])(poolLive(k)) : pi, d = POOL[k][i], c = TCL[k], rd = 2;
  let me, foes, tr;
  if (rent) {
    const used = new Set(team ? team.map(m => m.id) : []); me = team || Array.from({ length: 4 }, () => facMon(2, used));
    const st = { iv: ULTRA.has(k) ? 31 : 22, ev: ULTRA.has(k) ? 60 : 24, q: 2, slack: 99, mg: c.i >= 8 };
    foes = k === 'trainer' ? Array.from({ length: 4 }, () => facMon(2, used, 2)) : k === 'evilteam' ? regTeam(d[4], 4, FACLV, Object.assign({}, c, st), true) : bossTeam(d, 4, FACLV, st, true);
    tr = trainerOf(k, i, { fr: 1, arena: k === 'trainer' ? 'factory' : 'hall' });
  } else {
    const st = k === 'trainer' ? trainerCls(rd) : c, base = Math.min(100, Math.max(5, Math.round(leagueLv() * st.rel)));
    me = S.party.map(monBy).filter(Boolean); foes = foeTeam(k, d, st.mons, base, st); tr = trainerOf(k, i);
    if (k === 'trainer') tr.skill = st.sk;
  }
  const B = mkBattle(me, foes, tr, { mode: 'lab', st: c, k, rd, n: 0, lap: 0, ti: i, rent: rent ? 1 : 0, bag: rent ? 0 : BAGN, xm: 1, sm: 1, boost: { mode: '', m: 1, xp: 1 } });
  labMega(B);
  return B;
}
/* I demoen kan alle dine som har en Mega-form, prøve den, også uten Mega Ring og stein. */
function labMega(B) { B.me.forEach(b => { if (!b.mg && !b.mega) { const o = megaOpts(b.id); if (o.length) b.mg = o.includes(b.src.ms) ? b.src.ms : o[0]; } }); }
/* ---------- Legendariske kamper ----------
   Når en runde i ligaen eller i Battle Frontier er fullført, viser en legendarisk Pokémon seg. Den er på et høyt nivå og har flere ganger så mye HP
   som vanlig, så den er umulig i starten. Slår du den, venter den i gresset, og da kan du prøve å fange den.
   LEGD: art, trinn (1 legendarisk, 2 de største, 3 mytisk, 4 Mewtwo og Arceus: de to vanskeligste), søk etter låta i pakken, bane, tema på banen, farge, scenen i filmsnutten og kjennetegnet der. */
const LEGD = '144,1,Legendary Birds>>Ho-oh,snowy_tall_grass,snow,#bfe6ff,ice,|145,1,Legendary Birds>>Ho-oh,mountain,spark,#ffe14a,bolt,|146,1,Legendary Birds>>Ho-oh,mountain,flame,#ff9a3a,magma,|150,2,Origins>>Mewtwo,cave,shard,#c79bff,void,rings|151,3,Mew Battle>>Origins,tall_grass,petal,#ffb3d9,forest,|243,1,Raikou>>Entei,mountain,spark,#ffe14a,bolt,|244,1,Entei>>Raikou,cave,flame,#ff7a2a,magma,|245,1,Walking Wake>>Entei,shallow_water,bubble,#7ad0ff,sea,|249,2,Lugia,water,bubble,#cfe6ff,sea,whirl|250,2,Ho-Oh>>Ho-oh,mountain,flame,#ffb23a,sky,rainbow|251,3,Royal Unova>>Ho-oh,pinwheel_road,petal,#9be07a,forest,|377,1,Regirock>>Heatran,cave,shard,#c9a45c,stone,|378,1,Regirock>>Heatran,kyurem_cave,snow,#bfe6ff,ice,|379,1,Regirock>>Heatran,cave,shard,#b4c0d2,stone,|380,1,Latias>>Rayquaza,mountain,spark,#ff7a8a,sky,|381,1,Latias>>Rayquaza,mountain,spark,#6aa8ff,sky,|382,2,Narwhal>>Kyogre,water,bubble,#3f8cff,sea,glyph|383,2,War Lord>>Kyogre,cave,flame,#ff5a2a,magma,glyph|384,2,Rayquaza,mountain,spark,#3fe08a,sky,streak|385,3,Jirachi>>Deoxys,mountain,spark,#ffe680,space,|386,2,Deoxys,black_tower_10,shard,#ff7a4a,space,rings|480,1,Uxie,shallow_water,bubble,#ffe680,sea,|481,1,Uxie,shallow_water,bubble,#ff8ab0,sea,|482,1,Uxie,shallow_water,bubble,#6aa8ff,sea,|483,2,Palkia,black_tower_10,shard,#6aa8ff,time,rings|484,2,Palkia,black_tower_10,shard,#ff8ad0,space,rift|485,1,Heatran,cave,flame,#ff7a2a,magma,|486,1,Regigigas>>Heatran,cave,shard,#e8e0c0,stone,|487,2,Giratina,kyurem_cave,evil,#e0b030,void,stripes|488,1,Crescent>>Uxie,mountain,shard,#ffb3ea,space,|490,3,Manaphy>>Uxie,water,bubble,#5ad0ff,sea,|491,3,Darkrai>>Giratina,kyurem_cave,evil,#b03060,night,|492,3,Shaymin>>Uxie,tall_grass,petal,#8be07a,forest,|493,4,Arceus,black_tower_10,,#ffe9a8,origin,wheel|494,3,Victini>>Reshiram,pwt,flame,#ff9a3a,magma,|638,1,Swords of Justice>>Cobalion,mountain,shard,#6ac0e8,stone,|639,1,Swords of Justice>>Cobalion,cave,shard,#c9a45c,stone,|640,1,Swords of Justice>>Cobalion,pinwheel_road,petal,#8be07a,forest,|641,1,Galarian Zapdos>>Reshiram,mountain,spark,#8be0a0,sky,|642,1,Galarian Zapdos>>Reshiram,mountain,spark,#6aa8ff,bolt,|643,2,Reshiram,black_tower_10,flame,#fff2e0,flame,pillar|644,2,Reshiram,black_tower_10,spark,#4ad0ff,bolt,pillar|645,1,Galarian Zapdos>>Reshiram,cave,shard,#e0903a,stone,|646,2,Kyurem>>Reshiram,kyurem_cave,snow,#bfe6ff,ice,pillar|647,3,Swords of Justice>>Cobalion,shallow_water,bubble,#6ac0ff,sea,|648,3,Frenzied Flame>>Reshiram,pwt,petal,#9be07a,forest,|649,3,Genesect>>Reshiram,black_tower_3_5,shard,#c79bff,space,';
const LEG = {}; LEGD.split('|').forEach(r => { const q = r.split(','); LEG[+q[0]] = { t: +q[1], mre: q[2], sc: q[3], th: q[4], cc: q[5], bg: q[6], sig: q[7] }; });
/* ---------- Raid-reglene ----------
   NÅR en legendarisk viser seg: sjelden, og aldri til fast tid (raidRoll). Hver studiedag (dagens første OPENMIN minutter) trekkes det én gang:
   RAIDP0, pluss RAIDPITY for hver studiedag som er gått siden RAIDCOOL dager etter forrige raid – så jo lenger det er siden sist, jo likere blir det,
   og ingen venter evig. Når du dagsmålet, trekkes det én gang til den dagen, og en vunnet runde i ligaen eller i Battle Frontier gir en ekstra
   trekning (RAIDWIN). Med studier hver dag blir det om lag ett raid i uka. Bare én venter om gangen. (Før: hver vunnet ligarunde, hver sjuende dag
   på rad og 30 % på dagsmålet, som ga et raid annenhver til hver tredje dag.)
   HVOR LENGE: du har RAIDTRIES forsøk, ett om dagen. Første gang vet du ikke hvem det er; taper du, får du ett forsøk til, og da vet du det.
   Så drar den videre, så du aldri blir stående fast mot en du ikke klarer.
   NIVÅ: settes i det den viser seg, etter laget ditt (snittet av de tre sterkeste + RAIDOFF for sjeldenheten), og aldri over artens toppnivå (RAIDLV).
        Den står godt over laget ditt (RAIDOFF ble løftet da raid ble sjeldnere): et raid skal være vanskelig. Vanskelighetsgraden senker nivå og HP litt på Easy og Normal.
        I kampen står den aldri under laget ditt (gulvet, raidFoeLv, v90).
        Det som gjør et raid tungt, er ikke nivået, men at den legendariske har flere ganger så mye HP (RAIDHP) og de sterkeste artene i spillet.
        Stilt inn med simulerte kamper (med stedets hendelser og raseriet): et jevnt lag uten veske slår de vanlige omtrent annenhver gang på Hard, de største bare av og til.
   STEDET: hver legendarisk har et domene som kjemper med (se DOM lenger ned): en liten hendelse hver tredje runde, og raseri under halv HP.
   HVEM: oftest en vanlig legendarisk (1), så de mytiske (3) og de største (2). De aller sjeldneste (4: Mewtwo og Arceus, de to vanskeligste) starter på 3 %,
        og sjansen vokser litt for hvert raid uten en av dem (S.rpity), så de kommer før eller siden. Mewtwo har egen trekning (MEWP) til du har den mørke,
        og hver gang du slår Mewtwo, reiser skyggen seg: runde to, mot Dark Mewtwo.
   BELØNNING: mynter (RAIDCOIN × vanskelighetsgrad), Rare Candy (RAIDCANDY), mye XP til hele laget, og den legendariske selv: seieren er fangsten
   (raidCatch). Før måtte den fanges med kast etterpå, og da slapp fire av ti unna etter et vunnet raid. */
const RAIDLV = [75, 88, 82, 96, 100], RAIDHP = [2.0, 3.2, 1.8, 3.4, 3.6], RAIDCOIN = [1800, 3800, 2700, 7500, 12000], RAIDCANDY = [3, 5, 4, 8, 10], RAIDOFF = [6, 12, 5, 13, 16], RAIDREL = [0.16, 0.32, 0.13, 0.36, 0.45], RAIDCAPHP = 0.025;
const RAIDTRIES = 2, RAIDP0 = 0.08, RAIDPITY = 0.035, RAIDWIN = 0.25, RAIDCOOL = 3, MEWP = 0.08, MEWP1 = 0.16;
/* Egen HP-faktor for enkelte arter, oppå klassens (RAIDHP). Innen «de største» var spredningen for stor: Dialga, Palkia, Zekrom og Reshiram var nesten
   uslåelige for alle lag uten legendariske, og hardere enn Mewtwo og Arceus, som skal være de to vanskeligste. Stilt inn med sim/perleg.js.
   Rayquaza 0,9 → 1,2 (v90, Jazz 24.11: et lag på nivå 60 holdt på å slå den på Normal). Med Mega under 70 % (RAGEAT), perleg Normal med Sacred Ash, lag på
   60/70: T2 12/17 % → 2/4 %, T3 32/40 % → 12/12 % (uten Sacred Ash 0–4 %); Hard: laget til Jazz på 97 95 % → rundt 50 %, T3@100 74 → 22 %, fortsatt lettere enn Arceus. */
/* STEG 7.0 (8.12): HP-faktorene stilt på nytt etter de seks angrepene, hjernen, varselet og to handlinger i raseriet, med dev/steg7/boss/tune.js mot et panel
   (laget til Jazz, T3@100, T4@100 og T6@100, den vanlige boten, Hard): Rayquaza, Giratina og Mewtwo 30 % i snitt (de vanskeligste av de største), de andre største
   50 %, Mew 45 % og de andre mytiske 70 %. Groudon og Kyogre 0,95 og 0,7 → 0,40 og 0,41: Primal, helingen og to handlinger gjorde dem nesten uslåelige for alle
   lag (0–17 %). Giratina 0,65 → 1,35 og Deoxys 1,4 → 2,38: de var 90–100 %. Victini når ikke 70 % (2,5). Arceus 0,65 (Jazz flink 32–37 %). */
const RAIDX = { 144: [1.15, 1.04], 145: [1.07, 1], 146: [1.2, 1.05], 150: [0.48, 0.9], 151: [1.41, 1.06], 243: [0.87, 1], 244: [1.17, 1.02], 245: [0.91, 1], 249: [0.79, 0.98], 250: [1.35, 1], 251: [1.18, 1.1], 377: [1.16, 1.02], 378: [1.2, 1.05], 379: [1.2, 1.05], 380: [0.89, 1], 381: [0.66, 1], 382: [0.41, 0.88], 383: [0.4, 1], 384: [1.16, 1], 385: [1.52, 1.04], 386: [2.38, 1], 480: [1.2, 1.02], 481: [0.85, 1], 482: [1.2, 1.05], 483: [0.59, 0.86], 484: [0.61, 0.86], 485: [1.2, 1.05], 486: [1.07, 1.02], 487: [1.35, 0.96], 488: [1.05, 1.04], 490: [1.18, 1], 491: [1.25, 1], 492: [1.03, 1], 493: [0.65, 1], 494: [2.5, 1.1], 638: [0.92, 1], 639: [0.69, 1], 640: [1.07, 1], 641: [1.2, 1.05], 642: [1.2, 1.05], 643: [0.77, 0.94], 644: [0.54, 0.97], 645: [1.2, 1.05], 646: [0.69, 0.98], 647: [1.49, 0.88], 648: [1.52, 1.1], 649: [0.99, 1] };
const raidX = id => RAIDX[id] || [1, 1];
/* Ingen legendarisk går tom for PP i et raid (steg 1b.4, useMove i battle.js). Før gjaldt det bare Mewtwo, Arceus, Deoxys og den mørke, og de andre
   mistet de sterkeste angrepene sine i en lang kamp. */
/* De sterkeste viser seg bare for lag som kan gi dem kamp: de mytiske fra lagnivå 25, de største fra 35, og Mewtwo og Arceus fra 45. (Dark Mewtwo kommer bare ut av en slått Mewtwo.) */
const RAIDGATE = [0, 35, 25, 45, 45];
/* Steg 7 (F5): raidklassene åpnes etter den høyeste divisjonen du har nådd (DIVS[i].raid), ikke etter lagnivået (RAIDGATE står for de gamle tallene i regelkortet).
   RAIDDV[t] = divisjonen klasse t åpnes i: 1 de vanlige, 2 de største, 3 de mytiske, 4 Mewtwo og Arceus, 5 Shadow Mewtwo. */
const RAIDDV = [0, 1, 0, 0, 0, 0]; DIVS.forEach((d, i) => { if (d && d.raid) RAIDDV[d.raid] = i; });
const ARCDV = DIVS.findIndex(d => d && d.arc), arcOk = () => divBest() >= ARCDV;
/* Shadow Mewtwo (div9a, Jazz 8.12: «Spillerne vet vell ikke når ham åpnes»): når Mewtwo er slått, reiser skyggen seg med sjansen DIVS[den høyeste].sh. */
const divShadow = () => divOf(divBest()).sh || 0;
const rgOk = t => divBest() >= (RAIDDV[t] || 1);
/* Nivået den ville hatt uten tak: laget ditt + RAIDOFF nivåer, eller + RAIDREL i andel (det som er høyest, så den står like langt over et sterkt lag som
   over et svakt). Taket er artens toppnivå (RAIDLV, tre nivåer høyere for hver runde du har vunnet, høyst 100). Mangler den nivåer på grunn av taket,
   får den RAIDCAPHP mer HP for hvert av dem (raidHx, lagres i S.raid.hx). */
/* LAGET RAIDET MÅLER SEG MOT (rlv1): snittet av de tre sterkeste på laget, men aldri mer enn RLVGAP under den sterkeste. En enslig høy Pokémon kan ikke bære raidet
   alene: den løfter raidet til omtrent sitt eget nivå, så laget må jevnes ut. Et jevnt lag får det samme som før. */
const RLVGAP = 4;
const raidBase = () => { const p = S.party.map(monBy).filter(Boolean).map(m => m.lv).sort((a, b) => b - a); if (!p.length) return 5; const a3 = p.slice(0, 3).reduce((a, b) => a + b, 0) / Math.min(3, p.length); return Math.max(a3, p[0] - RLVGAP); };
const raidWant = t => { const l = raidBase(); return Math.round(Math.max(l + RAIDOFF[t - 1], l * (1 + RAIDREL[t - 1]))); };
const raidCap = t => Math.min(100, RAIDLV[t - 1] + 3 * Math.min(5, S.lad.lap || 0));
const raidLvFor = t => Math.max(15, Math.min(raidCap(t), raidWant(t)));
/* GULVET (v90, Jazz 24.11: «mitt lag er nivå 100, da skal ingen legendaries være mindre enn nivå 100»): i kampen står den legendariske aldri under laget ditt,
   men minst RAIDFLOOR nivåer over det (høyst 100), uansett taket over, vanskelighetsgraden (rlv) og artens nivåfaktor (RAIDX). Før sto de vanlige 4–11 nivåer
   under et lag på 97 (taket), og de største med lav nivåfaktor (Kyogre, Dialga, Palkia, Mewtwo) på 86–90. Gulvet settes etter laget i det den viser seg (S.raid.fl),
   som nivået ellers, så trening før neste forsøk hjelper; et raid fra før v90 får det etter laget slik det er nå. HP-en (raidHx) er som før, så raidene blir
   tøffere for lag på 90–100, og det er meningen (perleg Hard, T3@100: de største 88 → 74 %). Taket selv tas i 7.0 (MONDAY.md, «Nivåtaket»). */
const RAIDFLOOR = 3;
const raidFloor = () => Math.min(100, Math.round(raidBase()) + RAIDFLOOR);
/* Nivået i kampen: raidnivået (R.lv) etter vanskelighetsgraden og arten, aldri under gulvet. Gaven (R.ev) står på 100.
   Dark Mewtwo står DKLV nivåer over det (S2, 30.11; Jazz: den skal være den vanskeligste): Hard 102 → 107, Normal 100 → 105. Raidkortet viser R.lv som før.
   Målt 30.11 på Macen (m1b raid, laget til Jazz, n = 1 000): Hard V 40 → 30 %, F 72 → 62 %; Normal F 97 → 88 %. +8 og +10 ga F 55 og 53 %:
   nivået alene biter lite på det laget (dev/wip/s2_30_11).
   DKLV = 0 fra bossb (1.12, forslag_boss.md §3.5): +5 ble stilt mens lammelsen varte hele kampen. Målt på den ekte koden (boss_strat.js, Hard, frø 21, 100 kamper
   med den flinke boten): laget til Jazz vinner 10 % med RAIDST og +5, 37 % med RAIDST og 0 (raid-par med +5: 12 %; Arceus 91 %), og T5@100 5 og 16 %.
   DKLV = 5 igjen fra v108 (dk5; Jazz 1.12 kl. 08.48: «dark mewtwo, ta den vanskelige versjonen.»): Shadow Mewtwo er den vanskelige, nesten uslåelig med RAIDST
   (laget til Jazz rundt 10 %, T5@100 rundt 5 % i målingen over). Sett 0 for den lettere (37 og 16 %).
   DKLV = 0 fra steg 7.0 (8.12): med de seks angrepene, hjernen og to handlinger i raseriet ga +5 laget til Jazz 0–1 % med den flinke boten. Med 0 er det 7 %
   (m1b raid, Hard, 120 kamper), altså like vanskelig som den vanskelige versjonen Jazz valgte 1.12. Tallet er endret, vanskeligheten er den samme. */
const DKLV = 0;
/* RAIDSTYRKEN FOR STERKE LAG (steg 7, område 2): i de øverste divisjonene får den legendariske ekte styrke over nivået (xl, statsOf og skaden), rxl i DIVS
   ganger RAIDXL for klassen (RAIDXL og rxl stilt 8.12 med dev/steg7/liga/xl.sh: de vanlige og mytiske hele, de største halve, Mewtwo, Arceus og Shadow Mewtwo
   ingen). Nivået følger laget som før (raidFoeLv). Målt (Hard, flink bot, +8): laget til Jazz mot de største 95 → 85 %, T4@100 78 → 22 %, og Arceus 43 → 2 %
   allerede med halv styrke, så ekte styrke biter mest på lagene av legendariske og lite på lag med typefordel mot bossene. Derfor bare litt, og bare i Legend. */
const RAIDXL = [1, 0.5, 1, 0, 0];
const raidXl = R => !R || R.ev || R.dk || !LEG[R.id] ? 0 : Math.round((divOf().rxl || 0) * (RAIDXL[LEG[R.id].t - 1] || 0));
const raidFoeLv = R => R.ev ? 100 : Math.max(R.fl || raidFloor(), Math.max(10, Math.round(R.lv * diff().rlv * (R.dk ? 1 : raidX(R.id)[1])) + (R.dk ? DKLV : 0)));
/* Dark Mewtwo (5) får ikke dette tillegget: den står alltid på toppnivået sitt, og med tillegget hadde den nær ti ganger vanlig HP mot et lag på
   nivå 100. Da var den umulig for alle, uansett lag. Nå er den RAIDHP[4] ganger vanlig HP, og fortsatt den hardeste i spillet. */
const raidHx = t => t === 5 ? 1 : 1 + RAIDCAPHP * Math.max(0, raidWant(t) - Math.max(15, raidCap(t)));
/* Dark Mewtwo (Shadow Mewtwo i Pokkén Tournament, «Dark Mewtwo» på japansk): den sjeldneste og sterkeste av alle. Samme art som Mewtwo, men mørk (sh: 2),
   på et høyere nivå enn Arceus og med mer HP. Den finnes ikke som eget raid: den er RUNDE TO. Slår du Mewtwo i et raid, er Mewtwo din
   med en gang, og skyggen reiser seg ALLTID som Dark Mewtwo (finishRaid), helt til du eier den mørke. Laget ditt er friskt igjen (en ny kamp), og du må slåss
   en gang til, med en gang. Vinner du, tar den mørke plassen til Mewtwoen din (darkTake): du har aldri begge fra samme raid. Taper du, står den igjen som raid
   med RAIDTRIES forsøk, og går også de tapt, slipper skyggen taket. Mewtwo beholder du uansett, og neste gang du slår en Mewtwo, reiser skyggen seg igjen. */
const DARK = { id: 150, t: 5, mre: 'X & Y - Mewtwo>>Mewtwo', sc: 'cave', th: 'evil', cc: '#ff8a2a', bg: 'void', sig: 'rings', n: 'Shadow Mewtwo', title: 'Shadow Pokémon' };
const hasDark = () => S.mons.some(m => m.id === 150 && m.sh === 2);
const raidInfo = R => R && R.dk ? DARK : R ? LEG[R.id] : null;
/* Det raidkortet viser før kampen. */
/* Raidet slik det står mot laget som går inn nå (rlv1): nivå, gulv og HP-tillegg aldri lavere enn da det viste seg, men høyere hvis laget er sterkere eller
   skjevere nå. Gaven (ev) står på 100 som før. */
const raidNow = R => { const t = R && !R.ev ? (raidInfo(R) || {}).t : 0; return !t ? R : Object.assign({}, R, { lv: Math.max(R.lv || 0, raidLvFor(t)), fl: Math.max(R.fl || 0, raidFloor()), hx: R.dk ? R.hx : Math.max(R.hx || 1, +raidHx(t).toFixed(2)) }); };
const raidShow = R => ({ L: raidInfo(R), n: R.dk ? DARK.n : D(R.id)[0], sh: R.dk ? 2 : R.sh ? 1 : 0, lv: raidNow(R).lv });
const raidTitle = (id, dk) => dk ? DARK.title : id === 493 ? 'The Original One' : LEG[id].t === 3 || id === 386 ? 'Mythical Pokémon' : 'Legendary Pokémon';
const legOwn = id => S.mons.some(m => m.id === id) || (S.pend || []).some(e => e.id === id);
/* HVEM SOM KOMMER, følger samlingen din (legN = antall legendariske arter du eier):
   - Klassene veies etter RAIDW0 når du ikke eier noen, og etter RAIDW1 når du eier RAIDFAR arter eller flere, jevnt imellom: de vanlige og de mytiske
     viker for de største og for Mewtwo og Arceus, så du bygger deg gradvis opp mot dem. Klasse 4 har i tillegg sin egen ventetid (S.rpity) som før.
   - Lagnivået må være høyt nok for klassen (RAIDGATE); ellers går vekten til klassen under.
   - Innen klassen: aldri en du har (eller som venter i gresset) så lenge det finnes en ny. En klasse du har ALLE i, gir plassen sin til de klassene der
     du mangler noen, så langt ute er det nesten bare de største igjen. Først når du eier alle, kommer de om igjen (Mewtwo ikke, om du har den mørke).
   - Mewtwo sin egen trekning (til du har den mørke) går fra MEWP til MEWP1 på samme måte.
   - DET FØRSTE RAIDET (S.humb) er Mewtwo eller Arceus, uansett lagnivå, og det kommer tidlig (HUMBDAY studiedager): man skal møte veggen først.
     Etterpå er alt som beskrevet over. Den som alt har vunnet et raid, er forbi dette. */
const RAIDW0 = [0, 57, 18, 22, 3], RAIDW1 = [0, 30, 42, 16, 12], RAIDFAR = 24, HUMBDAY = 3, HUMB = [150, 493];
const legN = () => Object.keys(LEG).filter(id => S.mons.some(m => m.id === +id)).length;
const raidFar = () => Math.min(1, legN() / RAIDFAR);
/* REGI-ENE (stor10, STORE_EGENSKAPER nr. 12): punktskriften er ekte. ty = typen linja peker på, txt = linja (arenaen skriver den). Første skadetreff med typen gir
   dvale i Regi-ens to første handlinger (B.rgi, useMove0 i battle.js). BRL6: punktskriftalfabetet (prikk 1–3 venstre kolonne ovenfra, 4–6 høyre) til nøkkelen i guiden. */
const REGIHINT = { 377: { ty: 10, txt: 'water wears the stone to sleep' }, 378: { ty: 9, txt: 'only fire lulls the cold one' }, 379: { ty: 4, txt: 'the earth holds the iron still' } };
const BRL6 = { a: 1, b: 3, c: 9, d: 25, e: 17, f: 11, g: 27, h: 19, i: 10, j: 26, k: 5, l: 7, m: 13, n: 29, o: 21, p: 15, q: 31, r: 23, s: 14, t: 30, u: 37, v: 39, w: 58, x: 45, y: 61, z: 53 };
const regiOn = B => !!RAIDMK.regi && !!B && !!B.raid && !!B.foe[0] && !!REGIHINT[B.foe[0].id] && !(B.tr && B.tr.dk);
/* SPØRSMÅLET DAGER FØR (stor11, STORE_EGENSKAPER nr. 13): et uskyldig spørsmål på forsiden (Fable) avgjør om Latias (svar 0) eller Latios (1) kommer. S.eonq = { d, a }. */
const eonAsk = () => !!RAIDMK.eonq && !S.eonq && !(legOwn(380) && legOwn(381));
function eonAnswer(a) { if (!eonAsk()) return false; S.eonq = { d: dayKey(), a: a ? 1 : 0 }; save(); return true; }
const eonFor = id => { const q = S.eonq; if (!RAIDMK.eonq || !q || !(id === 380 || id === 381) || q.d >= dayKey()) return id; const w = q.a ? 381 : 380, o = q.a ? 380 : 381; delete S.eonq; return legOwn(w) && !legOwn(o) ? o : w; };
/* BURNED TOWER (stor12, STORE_EGENSKAPER nr. 14): beistene. BEASTS = Raikou, Entei, Suicune. btFor(id): et trukket beist blir et av de to andre du ikke eier ennå
   når du alt har valgt (S.bt.rest); første gang (ingen eid, ikke valgt) venter raidet på valget (S.raid.bt, btPick). Ho-Oh på laget gjør dem roligere (raidStartEv). */
const BEASTS = [243, 244, 245];
const btFor = id => { if (!RAIDMK.bt || !BEASTS.includes(id)) return id; const b = S.bt; if (b && b.rest) { const r = b.rest.filter(x => !legOwn(x)); return r.length ? r[rnd(r.length)] : id; } return id; };
const btFirst = () => !!RAIDMK.bt && !S.bt && !BEASTS.some(legOwn);
function btPick(id) { const R = S.raid; if (!RAIDMK.bt || !R || !R.bt || !BEASTS.includes(id)) return false; R.id = id; delete R.bt; S.bt = { pick: id, rest: BEASTS.filter(x => x !== id) }; save(); return true; }
/* NATURKREFTENE (stor8, STORE_EGENSKAPER nr. 10): været over forsiden mens Tornadus ('wind'), Thundurus ('storm') eller Landorus ('calm') venter i raid, til
   det er slått eller borte (S.raid). Et hint, ikke et navn. Fable tegner det (forsiden leser natWx()). */
const NATWX = { 641: 'wind', 642: 'storm', 645: 'calm' };
const natWx = () => !RAIDMK.nat || !S.raid || S.raid.dk ? '' : NATWX[S.raid.id] || '';
/* SVERDENES PRØVE (stor7, STORE_EGENSKAPER nr. 9): Cobalion, Terrakion og Virizion i fast rekkefølge, og Keldeo når alle tre er dine (RAIDMK.swd). */
const SWORDS = [638, 639, 640], KELDEO = 647;
const swTrial = () => { const i = SWORDS.findIndex(id => !legOwn(id)); return { n: i < 0 ? 4 : i + 1, next: i < 0 ? 0 : SWORDS[i] }; };
const swOk = id => { if (!RAIDMK.swd) return true; const T = swTrial(); if (SWORDS.includes(id)) return T.n > 3 || id === T.next; return id !== KELDEO || T.n > 3; };
function raidPick() {
  const p = Math.max(raidFar(), (divBest() - 1) / (DIVN - 1)), lv = leagueLv(), all = Object.keys(LEG).map(Number), w = [0, 1, 2, 3, 4].map(t => RAIDW0[t] + (RAIDW1[t] - RAIDW0[t]) * p);
  w[4] = Math.min(25, w[4] + 0.6 * (S.rpity || 0));
  if (!rgOk(4)) { w[2] += w[4]; w[4] = 0; } if (!rgOk(2)) { w[3] += w[2]; w[2] = 0; } if (!rgOk(3)) { w[1] += w[3]; w[3] = 0; }
  const inT = t => all.filter(id => LEG[id].t === t && !(id === 150 && !rgOk(4)) && !(id === 493 && !arcOk()) && swOk(id)),   /* stor7 */ fresh = t => inT(t).filter(id => !legOwn(id) && !(S.rnot || []).includes(id));
  const open = [1, 2, 3, 4].filter(t => w[t] > 0 && inT(t).length), use = open.length ? open : [1, 2, 3, 4].filter(t => w[t] > 0);
  let x = Math.random() * use.reduce((a, t) => a + w[t], 0), t = use[use.length - 1];
  for (const k of use) { x -= w[k]; if (x <= 0) { t = k; break; } }
  /* Har du den mørke, er historien om Mewtwo ferdig: den kommer ikke igjen, heller ikke når alt er samlet. */
  /* div9b: en du alt har (eller som venter), teller med halv vekt i stedet for å presses mot null. */
  const all2 = inT(t).filter(id => !(id === 150 && hasDark()) && !(S.rnot || []).includes(id)), pool = all2.length ? all2 : inT(t), wt = id => legOwn(id) ? 0.5 : 1;
  let y = Math.random() * pool.reduce((a, id) => a + wt(id), 0); for (const id of pool) { y -= wt(id); if (y <= 0) return btFor(eonFor(id)); }   /* stor11, stor12 */
  return btFor(eonFor(pool[pool.length - 1]));
}
/* En trekning om en legendarisk viser seg. Uten p: dagens trekning (RAIDP0 + RAIDPITY for hver studiedag utover RAIDCOOL siden forrige raid; S.rwait
   teller studiedagene og økes i grant). Med p: en ekstra trekning med den sjansen (en vunnet runde), men heller ikke den før RAIDCOOL dager er gått. */
/* HVOR OFTE (div9b): sjansen og ventetiden følger den høyeste divisjonen du har nådd (Rookie 5,6 % og 4 dager, Zenith 22 % og 1 dag), i stedet for faste RAIDP0 og RAIDCOOL.
   div9f: aldri to samme studiedag (S.rwait ≥ 1), heller ikke på Hard, der ventetiden ellers blir 0 fra Champion og opp. */
const divP0 = () => RAIDP0 * (0.7 + 0.15 * (divBest() - 1)), divCool = () => Math.max(1, 4 - Math.floor((divBest() - 1) / 3));
/* pg8 (forslag 10c): fra Master eller PGLR legendariske gjelder Hard sine raidtall (rf og rc) på alle vanskelighetsgradene. */
const PGDVR = 7, PGLR = 20, pgLate = () => typeof pgOn === 'function' && pgOn() && (divBest() >= PGDVR || Object.keys(S.caught || {}).filter(id => isLeg(+id)).length >= PGLR);
const pgRc = () => pgLate() ? Math.min(diff().rc || 0, DIFF[2].rc || 0) : diff().rc || 0, pgRf = () => pgLate() ? Math.max(diff().rf || 1, DIFF[2].rf || 1) : diff().rf || 1;
function raidRoll(p) {
  if (S.raid || !S.party.length || (jOn() && !S.humb)) return false;
  /* Et bestilt raid (S.rforce = 'ÅÅÅÅ-MM-DD', settes bare for hånd i én lagring etter protokollen): ingen trekning før den dagen, og den første
     trekningen fra og med den dagen gir et raid. Det er en vanlig trekning (S.humb = 1: ikke det første møtet med Mewtwo eller Arceus), og
     artene i S.rnot er utelatt (raidPick). */
  if (S.rforce) { if (dayKey() < S.rforce) return false; delete S.rforce; S.humb = 1; return raidSpawn(); }
  if (typeof pgOn === 'function' && pgOn() && S.pgrn && S.pgrn < dayKey()) { delete S.pgrn; S.humb = 1; const ok = raidSpawn(); if (ok && S.raid) S.raid.nr = 1; return ok; }   /* pg8 (10b): raidet etter en hel natt; pg11: nr = det kan bli en rematch */
  /* Det første raidet kommer tidlig, uten trekning. */
  if (!S.humb && (S.rwait || 0) >= HUMBDAY) return raidSpawn();
  const w = (S.rwait || 0) - divCool() - pgRc(); if (w < 0 || (S.rwait || 0) < 1) return false;   /* pg8 (10c) */
  return Math.random() < (p != null ? p : divP0() + RAIDPITY * w) * pgRf() ? raidSpawn() : false;
}
/* Seieren er fangsten: den legendariske blir med deg i det raidet er vunnet, uten kast. Nivået er som for et møte i gresset (etter laget ditt),
   ikke raidnivået. res.cau = { u, isNew } til oppsummeringen. */
function raidCatch(id, dk, res, sh) {
  const e = genEnc({ ids: [id] }), isNew = !S.caught[id], m = addMon(id, e.lv, dk ? 2 : sh ? 1 : 0, 0, e.g);
  /* div9b: en duplikat er ikke bortkastet: den får 31 i sine tre beste verdier. */
  if (typeof pgOn === 'function' && pgOn()) { if (!dk && !sh && Array.isArray(m.iv)) m.iv = m.iv.map(v => v >= 31 ? 31 : 5 + rnd(27)); }   /* pg9: fra 5 i raid, og ingen duplikatregel */
  else if (!isNew && !dk && Array.isArray(m.iv)) { BST[id - 1].map((b, i) => [b, i]).sort((a, b) => b[0] - a[0]).slice(0, 3).forEach(([, i]) => { m.iv[i] = 31; }); if (res) res.dup = 1; }
  if (res) { res.cau = { u: m.u, isNew }; if (isNew) { res.cau.c = NEWCOIN[tierOf(id)] || 0; S.coins += res.cau.c; } }
  return m;
}
/* KYOGRE, GROUDON ELLER ARTICUNO SOM ET AV DE NESTE RAIDENE (v98, Jazz 26.11: «Kan ta at en av de neste raidene til spillerne er enten Kyogre, Groudon eller
   Articuno (tilfeldig), så de får sett det … Husk at det skal være vanskelig på disse også»): de tre med nye introer i 3D. Første gang appen lastes etter v98
   (migrate19 i game.js) velges én for hver spiller (r3dPick) og lagres i S.r3d. raidSpawn bruker den én gang (r3dTake): det neste raidet som viser seg, er den
   arten, og S.r3d blir −arten (brukt; carry holder det slik når en annen enhets lagring tas inn). Det er et vanlig raid: samme nivå, gulv, HP, shiny-sjanse og
   forsøk som ellers, og vanlig fart (rf1). Det første møtet med Mewtwo eller Arceus (S.humb) kommer fortsatt først. Kyogre og Groudon er i klasse 2 og viser seg
   som ellers bare for lag fra RAIDGATE[1]: er laget lavere når raidet viser seg, venter valget til et senere raid. Eieren (isAdmin) får det ikke: raidene hans
   trekkes som før. Valget er tilfeldig per spiller, men det samme ved hver lasting og på hver enhet (som størrelsene i migrate17): et fast tall fra den første
   Pokémonen og den første dagen i loggen. Rekkefølgen: en spilleren aldri har fanget (og ikke har i gresset) og laget kan møte nå, så en av de tre laget kan
   møte nå, så en spilleren ikke har fanget (den venter på laget). */
const R3D = [382, 383, 144];
const r3dOk = (id, lv) => !!LEG[id] && !(LEG[id].t === 2 && lv < RAIDGATE[1]);   /* lagnivået som før (div6c): løftet fra v98 gjelder uansett divisjon */
function r3dPick() {
  if (typeof LEG === 'undefined' || !S.started || !(S.mons || []).length) return 0;
  const m0 = S.mons.reduce((a, m) => (m.u < a.u ? m : a)), seed = `${m0.id}|${m0.at || 0}|${Object.keys(S.log || {}).sort()[0] || ''}`;
  let h = 2166136261; for (let i = 0; i < seed.length; i++) h = Math.imul(h ^ seed.charCodeAt(i), 16777619) >>> 0;
  const lv = leagueLv(), nw = R3D.filter(id => LEG[id] && !legOwn(id) && !(S.caught || {})[id]), l = [nw.filter(id => r3dOk(id, lv)), R3D.filter(id => r3dOk(id, lv)), nw].find(x => x.length) || [];
  return l.length ? l[h % l.length] : 0;
}
function r3dTake(lv) {
  const id = S.r3d;
  if (!(id > 0) || !r3dOk(id, lv) || (typeof isAdmin === 'function' && isAdmin())) return 0;
  S.r3d = -id; return id;
}
function raidSpawn(res) {
  if (S.raid) return false;
  const lv = leagueLv();
  /* Mewtwo har sin egen trekning (MEWP) helt til du eier Dark Mewtwo, også om du alt har den vanlige: det er bare gjennom den du kan møte den mørke. */
  let first = 0;
  if (!S.humb) { S.humb = 1; const two = HUMB.filter(x => !legOwn(x)); if (!(S.st && S.st.rw > 0) && two.length) first = two[rnd(two.length)]; }
  /* v98: Kyogre, Groudon eller Articuno (S.r3d), én gang, i det første raidet etter det første møtet (r3dTake). */
  const r3 = first ? 0 : r3dTake(lv);
  const mew = !first && !r3 && !hasDark() && rgOk(4) && Math.random() < MEWP + (MEWP1 - MEWP) * raidFar(), id = first || r3 || (mew ? 150 : raidPick()), t = LEG[id].t;
  /* Ventetiden for klasse 4 nullstilles når klassen selv blir trukket (og ved det første møtet), ikke av Mewtwo sin egen trekning: ellers ville
     hver Mewtwo holdt Arceus borte. */
  S.rpity = t >= 4 && !mew ? 0 : (S.rpity || 0) + 1;
  /* hid = ikke vist ennå: den viser seg først når dagens kamper er spilt, simulert eller hoppet over (raidUnhide), som en overraskelse.
     sh = shiny: 1 av SHINYN, eller PRISMP når en Prism Lure er kjøpt (den brukes opp her). */
  const pz = S.prism ? 1 : 0, sh = Math.random() < (S.prism ? prismP() : (legOwn(id) ? 3 : 1) / SHINYN) ? 1 : 0; S.prism = 0;   /* pg12: pz = lokket ble brukt her */   /* sh2: Prism Lure 1 av 20 (prismP) */   /* div9b: tre ganger sjansen når du alt har arten */
  S.raid = { id, lv: raidLvFor(t), fl: raidFloor(), hx: +raidHx(t).toFixed(2), day: '', tries: 0, at: dayKey(), nw: 0, hid: 1, sh }; if (pz) S.raid.pz = 1; S.rwait = 0; delete S.rnot;
  if (BEASTS.includes(id) && btFirst()) S.raid.bt = 1;   /* stor12: alle tre våkner, raidet venter på valget (btPick) */
  if (res) res.raid = id;
  return true;
}
/* pg11 (forslag 10d): REMATCH. rmList() = de legendariske du har (én per art), rmChance(id) = shiny-sjansen for neste rematch mot arten, rmGo(id) bytter raidet. */
const PGRM = 0.02, PGRMX = 0.1;
const rmCan = () => { const R = S.raid; return !!(typeof pgOn === 'function' && pgOn() && R && R.nr && !R.rm && !(R.tries > 0) && !R.ev); };
const rmList = () => [...new Set(S.mons.filter(m => isLeg(m.id) && LEG[m.id]).map(m => m.id))].sort((a, b) => a - b);
const rmChance = id => Math.min(PGRMX, PGRM * (((S.rmc || {})[id] || 0) + 1));
function rmGo(id) {
  if (!rmCan() || !LEG[id] || !rmList().includes(id)) return false;
  const R = S.raid, t = LEG[id].t, p = Math.max(rmChance(id), R.pz ? prismP() : 0); S.rmc = S.rmc || {}; S.rmc[id] = (S.rmc[id] || 0) + 1;   /* pg12: et kjøpt Prism Lure gjelder også rematchen */
  S.raid = { id, lv: raidLvFor(t), fl: raidFloor(), hx: +raidHx(t).toFixed(2), day: R.day || '', tries: 0, at: R.at || dayKey(), nw: 1, hid: 0, sh: Math.random() < p ? 1 : 0, nr: 1, rm: 1, seen: 1, rmp: p }; if (R.pz) S.raid.pz = 1;
  save(true); return true;
}
function raidUnhide() { const R = S.raid; if (!R || !R.hid) return false; R.hid = 0; R.nw = 1; return true; }
/* GAVE 13. NOV 2026 (bestilt av Jazz): alle utenom eieren får Deoxys som raid denne ene dagen, med ETT forsøk og så mye HP at den ikke kan slås
   (ev = 1), og en gratis Poké, Great og Ultra Pack (S.fpk: gratispakker, brukes i openPack). Et raid som alt ventet, legges til side (S.rst) og
   kommer tilbake når Deoxys er borte (raidGone). S.gift = merket for at gaven er gitt, S.gnote = arket om gaven er ikke vist ennå. */
const GIFT = { k: 'g1113', d: '2026-11-13', id: 386, pk: ['poke', 'great', 'ultra'], hx: 30 };
function giftCheck() {
  if (!S.started || S.gift === GIFT.k || dayKey() !== GIFT.d || !S.party.length || !LEG[GIFT.id] || (typeof isAdmin === 'function' && isAdmin())) return false;
  S.gift = GIFT.k;
  if (S.raid && !S.raid.ev) S.rst = S.raid;
  S.raid = { id: GIFT.id, lv: 100, hx: GIFT.hx, day: '', tries: 0, at: dayKey(), nw: 1, hid: 0, sh: 0, ev: 1 };
  S.fpk = S.fpk || {}; GIFT.pk.forEach(k => { S.fpk[k] = (S.fpk[k] || 0) + 1; });
  S.gnote = 1; save(true); return true;
}
/* GAVE 18. NOV 2026 (bestilt av Jazz): kompisen byttet bort sin shiny Electivire på nivå 54 ved et uhell i et byttetilbud i ligaen (ett trykk på
   laget tok byttet; v86 har bekreftelsen, se tradeCard i bui.js). Den gis tilbake til alle utenom eieren (Jazz: «Han er eneste som spiller utenom
   meg») som har hatt en Electivire, ikke har en shiny Electivire nå, og startet før utgivelsen (første dag i loggen før GIFTE.by). Nye spillere og
   den som aldri hadde en, får den altså ikke. Natur, trening og angrep den hadde, vet ikke appen: den kommer på nivå 54 med full IV (som alle shiny),
   angrepene den kan på nivået, Naughty (+Attack, −Sp. Def: rører ikke spesialangrepene den har) og vanlig størrelse.
   Én gang per lagring (S.gx = merket). Arket om den (backSheet i ui.js) vises én gang (S.gxn = Pokémonen). Aldri for eieren (isAdmin), i sandkassa,
   eller før synken har valgt hvilken lagring som gjelder (GH uten ok, som i jFriend). */
const GIFTE = { k: 'e1118', id: 466, lv: 54, nat: 4, by: '2026-11-19' };
function giftBack() {
  if (!S.started || S.gx === GIFTE.k || (typeof SBX !== 'undefined' && SBX) || typeof isAdmin !== 'function' || isAdmin() || (GH && !GH.ok)) return false;
  const first = Object.keys(S.log || {}).sort()[0] || '';
  if (!(S.caught || {})[GIFTE.id] || !first || first >= GIFTE.by || S.mons.some(m => m.id === GIFTE.id && m.sh)) return false;
  const m = addMon(GIFTE.id, GIFTE.lv, 1, 0); m.nat = GIFTE.nat; delete m.sz;
  S.gx = GIFTE.k; S.gxn = m.u; save(true); return true;
}
const raidTries = R => R && R.ev ? 1 : RAIDTRIES;
/* RAIDINTROEN (reisen): etter den første kampen viser Deoxys seg. Den kan ikke slås, og det er meningen: den viser hva som finnes der ute.
   ev = 2, ett forsøk, nivå 100. S.humb = 1, så det vanlige første raidet (HUMB) ikke kommer i tillegg, og S.rwait = 0, så neste raid tar noen dager. */
function jRaid() {
  if (!jOn() || S.raid || S.humb || !S.party.length || !LEG[386]) return false;
  S.humb = 1; S.rwait = 0; S.raid = { id: 386, lv: 100, hx: 30, day: '', tries: 0, at: dayKey(), nw: 1, hid: 0, sh: 0, ev: 2 }; save(true); return true;
}
function raidGone() { S.raid = S.rst || null; delete S.rst; }
const raidOpen = () => !!S.raid && !S.raid.hid && !!LEG[S.raid.id] && S.raid.day !== dayKey();
/* ---------- Stedet kjemper med ----------
   Hver legendarisk har et «domene» etter stedet sitt (LEG.bg). Hver RAIDEV-te runde skjer det noe der: din Pokémon mister litt HP (1/RAIDCHIP, og typer som tåler
   stedet slipper), får senket en verdi ett trinn, eller den legendariske henter seg litt inn. Første gang den legendariske er nede i halv HP, blir den rasende:
   verdiene i «up» går opp ett trinn, og hendelsene kommer hver RAIDEV2-te runde resten av kampen. Hendelsene vises av kampskjermen (hendelsestypen «env», raidx.js). */
const RAIDEV = 3, RAIDEV2 = 2, RAIDCHIP = 16, RAIDHEAL = 20;
const DOM = {
  ice: { n: 'Blizzard', k: 'chip', imm: [14], s: 'The blizzard bites into {N}!', d: 'the blizzard hurts your Pokémon a little (Ice types are safe)', up: [[5, 1]] },
  bolt: { n: 'Thunderstorm', k: 'chip', imm: [4, 12], s: 'Lightning crashes down on {N}!', d: 'lightning hurts your Pokémon a little (Ground and Electric types are safe)', up: [[6, 1]] },
  magma: { n: 'Scorched Earth', k: 'chip', imm: [9], s: 'The ground erupts under {N}!', d: 'eruptions hurt your Pokémon a little (Fire types are safe)', up: [[2, 1]] },
  stone: { n: 'Ancient Chamber', k: 'chip', imm: [4, 5, 8], s: 'Rocks rain down on {N}!', d: 'falling rocks hurt your Pokémon a little (Rock, Ground and Steel types are safe)', up: [[3, 1]] },
  sea: { n: 'Raging Tide', k: 'chip', imm: [10], s: 'A great wave crashes over {N}!', d: 'waves hurt your Pokémon a little (Water types are safe)', up: [[4, 1]] },
  sky: { n: 'Jet Stream', k: 'drop', st: 6, s: 'The gale forces {N} back!', d: "the gale lowers your Pokémon's Speed", up: [[6, 1]] },
  void: { n: 'Distortion', k: 'drop', st: 5, s: 'The air warps around {N}!', d: "the distortion lowers your Pokémon's Sp. Def", up: [[4, 1]] },
  space: { n: 'Spatial Rift', k: 'drop', st: 3, s: 'Space bends around {N}!', d: "the rift lowers your Pokémon's Defense", up: [[4, 1]] },
  time: { n: 'Time Warp', k: 'drop', st: 6, s: 'Time slows around {N}!', d: "the warp lowers your Pokémon's Speed", up: [[3, 1]] },
  forest: { n: 'Life Spring', k: 'heal', s: '{F} draws strength from the land!', d: 'the land restores a little of its HP', up: [[5, 1]] },
  origin: { n: 'Judgment', k: 'chip', imm: [], s: 'Pillars of light fall on {N}!', d: 'pillars of light hurt your Pokémon a little', up: [[2, 1], [4, 1]] },
  night: { n: 'Nightmare', k: 'chip', imm: [], s: 'A nightmare closes around {N}!', d: 'a nightmare hurts your Pokémon a little (nothing is safe from it)', up: [[4, 1]] },
  dark: { n: 'Shadow Field', k: 'both', st: 5, imm: [], s: 'Shadows tear at {N}!', d: "the shadows hurt your Pokémon a little and lower its Sp. Def", up: [[2, 1], [4, 1]] }
};
const domKey = tr => tr.dk ? 'dark' : tr.lbg === 'flame' ? 'magma' : tr.lbg, raidDom = tr => DOM[domKey(tr)] || null;
/* Raseriet kommer under halv HP, men noen arter blir rasende tidligere (RAGEAT: andel av HP-en). Rayquaza (v90, Jazz 24.11: «Mega rayquaza bør og se litt før»):
   Mega Rayquaza under 70 %, så Delta Stream tar firedobbel is-svakhet fra den tidligere. rageTxt er det raidkortet sier. */
const RAGEAT = { 384: 0.7 }, rageAt = id => RAGEAT[id] || 0.5, rageTxt = id => rageAt(id) === 0.5 ? 'half HP' : Math.round(rageAt(id) * 100) + ' % of its HP';
/* RASERIET RISTER AV OG NULLER (steg 7.0; avgjort 18.11, dev/forslag_boss.md §5.2; Jazz 30.11: «paralyze, Spamme sword dance eller dragon dance og så heale»).
   Når raidbossen blir rasende, rister den av seg alt som ligger på den, og din Pokémon mister økningene sine. Senkede verdier står, også bossens (Intimidate
   virker fortsatt, Jazz 18.11). På Hard handler den to ganger hver runde fra da av (B.rage2, bigAgain i battle.js), og det sier den. */
function rageClear(B, ev) {
  const f = B.foe[B.b], b = B.me[B.a], V = f.v, F = f.name;
  if (f.status || V.conf || V.seed || V.curse || V.love) { f.status = ''; f.tox = 0; f.slp = 0; f.stN = 0; V.conf = 0; V.seed = 0; V.curse = 0; V.love = 0; V.night = 0; ev.push({ t: 'status', side: 'foe', st: '', off: 1 }, { t: 'msg', s: `${F} shook off everything that held it back!` }); }
  if (b && b.hp > 0 && b.sg.some(x => x > 0)) { b.sg = b.sg.map(x => Math.min(0, x)); ev.push({ t: 'stat', side: 'me', up: false }, { t: 'msg', s: `${F}'s fury wiped out ${b.name}'s stat boosts!` }); }
  if (B.rage2) ev.push({ t: 'msg', s: `${F} will move twice every turn now!` });
}
/* RAIDMEKANIKKENE I v2 (v2-kamp, dev/steg7/kamp/mekanikk_plan.md): felles regler for de nye mekanikkene per art. RAIDM[art] har krokene
   (runde = slutten av hver runde; start, raseri og ko kommer med artene). Det som skal skje, vises som en nedtelling i bildet (hendelsen 'chip': et merke
   over bossen) og varsles med en kort linje runden før (BIGMSG i bui.js gir linja lesetid). Ikke den mørke (Dark/Shadow Mewtwo har sine egne faser). */
/* NØKKELEN TIL RAIDMEKANIKKENE (v2-kamp, kamp6): 1 = artens mekanikk, 0 = som før. localStorage 'fokusdex.raidm' = '250=0,483=0' (eller 'alle=0'). */
const RAIDMK = (() => { const o = { 151: 1, 250: 1, 382: 1, 383: 1, 483: 1, 484: 1, 486: 1, 487: 1, 641: 1, 642: 1, 645: 1, 386: 1, 493: 1, 648: 1, 249: 0, 646: 0, 380: 0, 381: 0, 494: 0, 649: 0, 480: 0, 485: 0, swd: 0, nat: 0, 482: 0, regi: 0, eonq: 0, bt: 0, 490: 0, judg: 0, boost: 1 };   /* stor13: 490 Manaphys hjertebytte */   /* stor12: bt Burned Tower */   /* stor11: eonq spørsmålet om Latias og Latios */   /* stor10: regi punktskriften */   /* stor9: 482 Azelfs vilje */   /* stor8: nat været over forsiden */   /* stor6: 485 Heatrans varme; stor7: swd sverdenes prøve */   /* stor5: 480 Uxies minne */   /* stor3: 494 Victory Star; stor4: 649 skuffbyttet */   /* stor1: 646 Kyurem i form etter laget ditt; stor2: 380 og 381 partneren beskytter (av til Jazz har sagt ja) */   /* sak2: 386, 493 og 648 er varslene, 249 Lugias virvel (av til Jazz har sett den), boost at bossen aldri øker egne verdier */
  try { const q = typeof localStorage !== 'undefined' ? localStorage.getItem('fokusdex.raidm') : ''; if (q) q.split(',').forEach(p => { const [a, b] = p.split('='); if (a === 'alle') Object.keys(o).forEach(k => { o[k] = +b; }); else if (a in o) o[a] = +b; }); } catch (_) {}
  return o; })();
/* HP-en når mekanikken endrer hvor mye bossen tåler eller gjør: ganget så seierssjansen blir omtrent som før (målt med sim/perleg.js, 600 kamper per art og lag:
   Ho-Oh reiser seg med 35 %, Dialga handler oftere, Palkia og Giratina hjelper laget litt, Thundurus slår hardere i Therian-form). */
const RAIDMHP = { 494: 1.08, 380: 0.92, 381: 0.97, 250: 0.62, 483: 0.74, 484: 1.08, 487: 1.2, 642: 0.93, 490: 0.95 };   /* stor13d: 490 med hjertebyttet */   /* 483: 0.74 (mek1c): hun hviler aldri, og Roar of Time er et vanlig angrep; T3@100 står der det sto */
const mkChip = (ev, s, k) => ev.push({ t: 'chip', side: 'foe', k: k || 'eff', s });
const mkBan = (ev, n) => ev.push({ t: 'mek', side: 'foe', n });
const THER = id => MEGA.findIndex(m => m[0] === id && m[1] === 'Therian') + 1;
/* Mew: den sterkeste på laget ditt som står (summen av grunnverdiene). */
const mkStrong = B => B.me.filter(b => b.hp > 0).sort((a, b) => BST[b.id - 1].reduce((x, y) => x + y, 0) - BST[a.id - 1].reduce((x, y) => x + y, 0))[0];
function mkTransform(B, f, ev) {
  const t = mkStrong(B); if (!t) return;
  /* En kopi som er verdig Mew: angrepene til den sterkeste og den høyeste av hver verdi, men Mew beholder typen sin og sine tre første angrep
     (med typen til kopien ble Mew mye lettere: laget har svar på sin egen sterkeste, målt med sim/perleg.js). */
  keep(f); const src2 = Object.assign({}, f.src || f, { id: t.id, mega: t.mega || 0 }), st = evKeep(f, statsOf(src2).slice(1)), own = f.mv.slice(0, 3);
  f.st = [f.st[0]].concat(st.map((v, i) => Math.max(v, f.st[i + 1])));
  f.mv = t.mv.map(x => ({ i: x.i, pp: x.max || 10, max: x.max || 10 })).filter(x => !own.some(o => o.i === x.i)).slice(0, 3).concat(own);
  f.tf = 1; f.v.sigq = null; f.v.lock = null;
  mkBan(ev, 'Transform'); ev.push({ t: 'form', side: 'foe', id: t.id, sh: f.sh, mega: t.mega || 0 }); mkChip(ev, `→ ${t.name}`, 'eff');
}
/* Palkia: din Pokémon byttes med en tilfeldig som står på benken (som Roar, men uten at noe angrep brukes). */
function mkSwap(B, f, ev) {
  const cur = B.a, b = B.me[cur], c = B.me.map((x, i) => i).filter(i => i !== cur && B.me[i].hp > 0);
  if (!c.length || !b || b.hp <= 0 || b.v.ingrain) return;
  const i = c[rnd(c.length)];
  mkBan(ev, 'Space Twist'); ev.push({ t: 'recall', side: 'me', txt: '' }); leave(B, b); sendOut(B, 'me', i, ev, `Space twisted! ${B.me[i].name} was pulled in!`);
}
const TH = { varsel: f => `${f.name}'s true form is stirring…`, chip: 'Therian at ½ HP', raseri: (B, f, ev) => formTo(B, 'foe', f, THER(f.id), ev) };
/* RAIDM[art]: runde = slutten av hver runde, varsel/chip = linja og merket når HP-en er 20 poeng over raseriet, raseri = i raseriet (true: erstatter +1 i
   verdiene), ekstra = en ekstra handling denne runden (raidMekX), og Ho-Oh sin oppstandelse i raidKo. */
/* LATIAS OG LATIOS (stor2, STORE_EGENSKAPER nr. 6; MONDAY §3, plan 7.5): den andre beskytter. Varsel ved 70 %, og i raseriet flyr partneren inn og legger Reflect
   eller Light Screen over bossen i fem runder: den som stopper mest av laget ditt (det beste angrepet til hver som står, fysisk mot spesielt). Gir false, så
   megaen i raseriet kommer som før (rageMega). */
function eonGuard(B, f, ev) {
  const pa = f.id === 380 ? 'Latios' : 'Latias', sd = B.sd.foe; let ph = 0, sp = 0;
  for (const b of B.me) { if (b.hp <= 0) continue; let bd = 0, bm = null; for (const x of b.mv) { if (x.pp <= 0) continue; const m = MOVES[x.i], d = m[4] > 0 ? estDmg(B, b, f, m) : 0; if (d > bd) { bd = d; bm = m; } } if (bm) { if (bm[4] === 1) ph += bd; else sp += bd; } }
  const ref = ph >= sp, nm = ref ? 'Reflect' : 'Light Screen'; if (ref) sd.ref = 5; else sd.ls = 5;
  mkBan(ev, nm); ev.push({ t: 'msg', s: `${pa} flew in to protect ${f.name}! ${nm} shields it for five turns.` }); mkChip(ev, `${nm} 5`, 'prot');
  return false;
}
const EON = { varsel: f => `${f.id === 380 ? 'Latios' : 'Latias'} is circling high above…`, chip: 'Its partner guards at ½ HP', raseri: eonGuard };
/* MANAPHYS HJERTEBYTTE (stor13, STORE_EGENSKAPER nr. 15; Jazz: «prøv det»): din Pokémon går over til Manaphys side i to runder. Varselet på slutten av runde 2
   (den første runden fra 2 der din står inne), byttet runden etter: den som står inne hos deg går over (B.hsw = { i, n }, b.gone), og du sender inn en annen
   (B.need, afterTurn i battle.js). På slutten av hver av de to neste rundene angriper den lånte den som står inne hos deg med sitt beste angrep (styrken HSWX), som Future Sight:
   skaden regnes fra den, uten bivirkninger på den; lade- og hvileangrep, faste skader og OHKO velges ikke. Så kommer den tilbake til benken. Byttet skjer bare
   når du har en annen som står; besvimer alle de andre, kommer den tilbake med en gang. Mens den er borte, kan den ikke velges, få gjenstander eller dras inn
   (bui.js, sendIn, itemOk, forceOut, autoAct, autoBench). RAIDMK[490] (av). */
const HSWX = 1;   /* stor13d: styrken til den lånte; halv og full styrke målte likt (sim/agent2.js rettet), så den slår som seg selv */
const hswOthers = (B, i) => B.me.some((x, j) => j !== i && x.hp > 0 && !x.gone);
function hswHit(B, f, ev) {
  const u = B.me[B.hsw.i], t = B.me[B.a]; if (!u || u.hp <= 0 || !t || t.hp <= 0 || t.gone) return;
  let x = null, bd = 0;
  for (const y of u.mv) { const m = MOVES[y.i]; if (!(m[4] > 0) || FIXED[m[0]] || m[6] === 9 || CHARGE[m[0]] || RECHARGE.has(m[0])) continue; const d = estDmg(B, u, t, m); if (d > bd) { bd = d; x = y; } }
  const N = u.name, T = t.name;
  if (!x) { ev.push({ t: 'msg', s: `${N} won't attack ${T}.` }); return; }
  const m = MOVES[x.i]; ev.push({ t: 'msg', s: `${N} attacks for ${f.name}! ${N} used ${m[0]}!` });
  if (t.v.away && !reaches(m, t)) { ev.push({ t: 'msg', s: `${T} avoided the attack!` }); return; }
  if (Math.random() >= accOf(B, m, u, t)) { ev.push({ t: 'msg', s: `${N}'s attack missed!` }); return; }
  const e = effX(B, u, t, m[1]), d = Math.max(1, Math.round(dmgOf(B, u, t, m, powOf(B, u, t, m, 0), false, true) * hitsFor(B, u, m, true) * HSWX));
  ev.push({ t: 'anim', side: 'foe', mi: x.i, self: 0, ty: m[1] });
  if (t.v.sub) { t.v.sub -= d; ev.push({ t: 'hit', side: 'me', hp: t.hp, e, sub: 1 }); if (t.v.sub <= 0) { t.v.sub = 0; ev.push({ t: 'sub', side: 'me', on: 0 }, { t: 'msg', s: `${T}'s substitute faded!` }); } return; }
  t.hp = Math.max(0, t.hp - d); ev.push({ t: 'hit', side: 'me', hp: t.hp, e });
  if (e > 1) ev.push({ t: 'msg', s: "It's super effective!" }); else if (e < 1) ev.push({ t: 'msg', s: "It's not very effective…" });
  settle(B, ev);
}
function hswBack(B, ev) { const b = B.me[B.hsw.i]; B.hsw.n = 0; if (!b) return; b.gone = 0; ev.push({ t: 'msg', s: `${b.name} came back to you!` }); }
const RAIDM = {
  380: EON, 381: EON,   /* stor2 */
  /* stor4 (STORE_EGENSKAPER nr. 4): Genesect skifter skuff. Hver fjerde runde (3, 7 …) varsler den skuffen som treffer den som står inne hos deg hardest, og
     bytter runden etter (4, 8 …), så Techno Blast får typen. Laget teller med (den som står inne dobbelt, høyst 2× hver), ellers ble raidet lettere for de sterke
     lagene (målt: T3@100 Hard 61 → 77 %). Samme skuff som før: ingenting. B.gnx = skuffen som kommer. */
  649: { runde: (B, f, ev) => {
    const src = f.src, DN = { 9: 'Burn Drive', 14: 'Chill Drive', 10: 'Douse Drive', 12: 'Shock Drive' }; if (!src || src.drive == null) return;
    if (B.turn % 4 === 3) { const b = B.me[B.a]; if (!b || b.hp <= 0) return; const val = ty => B.me.reduce((a, x) => a + (x.hp > 0 ? Math.min(2, typeEff(ty, x)) * (x === b ? 2 : 1) : 0), 0);
      let best = src.drive, bv = val(src.drive); for (const ty of DRIVES) { const v = val(ty); if (v > bv) { bv = v; best = ty; } }
      if (best === src.drive) return; B.gnx = best; ev.push({ t: 'msg', s: `${f.name} is loading the ${DN[best]}…` }); mkChip(ev, `${DN[best]} next turn`, 'eff'); }
    else if (B.turn % 4 === 0 && B.gnx != null) { src.drive = B.gnx; B.gnx = null; f.drv = 0; mkBan(ev, DN[src.drive]); ev.push({ t: 'msg', s: `${f.name} switched to the ${DN[src.drive]}! Techno Blast is now ${TYN[src.drive]} type.` }); } } },
  /* stor5 (STORE_EGENSKAPER nr. 7): Uxies minne. Angrepene dine heter «???» til de er brukt (B.uxs, bui.js), og på forsøket etter et tap står Uxie med +1 mot det du
     slo mest med (S.raid.uxm: 'p' fysisk, 's' spesielt; B.uxc teller i useMove0). */
  480: { start: (B, f, ev) => { B.uxs = {}; B.uxc = { p: 0, s: 0 }; const R = S.raid, k = R && R.id === 480 ? R.uxm : '';
    if (k) { ev.push({ t: 'msg', s: `${f.name} remembers you! It braces for your ${k === 'p' ? 'physical' : 'special'} attacks.` }); changeStats(B, 'foe', [[k === 'p' ? 3 : 5, 1]], ev); } } },
  /* stor6 (STORE_EGENSKAPER nr. 8): Heatrans varme. B.heat stiger én per runde, et Water-treff kjøler to (B.cool, useMove0); full måler (5) varsler Magma Storm,
     som kommer runden etter som den varslede signaturen. B.heatOn slår av den vanlige tellingen (sigCheck i battle.js). */
  485: { start: (B, f, ev) => { B.heatOn = 1; B.heat = 0; mkChip(ev, 'Heat 0/5', 'eff'); },
    runde: (B, f, ev) => { if (f.v.sigq != null) return; B.heat = Math.max(0, Math.min(5, (B.heat || 0) + 1 - (B.cool ? 2 : 0))); if (B.cool) ev.push({ t: 'msg', s: `The water cooled ${f.name} down!` }); B.cool = 0;
      const k = f.mv.findIndex(x => MOVES[x.i][0] === 'Magma Storm');
      if (B.heat >= 5 && k >= 0) { B.heat = 0; f.v.sigq = k; ev.push({ t: 'anim', side: 'foe', mi: f.mv[k].i, self: 1, charge: 1 }, { t: 'msg', s: 'The heat is about to erupt! Magma Storm comes next turn.', sigq: 1 }); mkChip(ev, 'Magma Storm next turn', 'eff'); }
      else mkChip(ev, `Heat ${B.heat}/5`, 'eff'); } },
  /* stor3 (STORE_EGENSKAPER nr. 5): Victory Star. Laget ditt treffer ×1,1 lettere i raidet mot Victini (B.vstar, treffsjansen i useMove0). */
  494: { start: (B, f, ev) => { B.vstar = 1; ev.push({ t: 'msg', s: `${f.name}'s Victory Star shines on your team: your moves land more easily!` }, { t: 'chip', side: 'me', k: 'eff', s: 'Victory Star' }); } },
  /* stor13: Manaphys hjertebytte (over RAIDM). B.hswq = runden varselet kom. */
  490: { runde: (B, f, ev) => {
    const H = B.hsw;
    if (H) { if (H.n <= 0) return; hswHit(B, f, ev); if (B.over) return; if (--H.n <= 0 || !hswOthers(B, H.i)) hswBack(B, ev); else mkChip(ev, `${B.me[H.i].name} on ${f.name}'s side · ${H.n}`, 'eff'); return; }
    const b = B.me[B.a]; if (!b || b.hp <= 0 || b.gone || B.turn < 2) return;
    if (!B.hswq) { B.hswq = B.turn; ev.push({ t: 'msg', s: `${f.name}'s heart is reaching out to ${b.name}…` }); mkChip(ev, 'Heart Swap next turn', 'eff'); return; }
    if (B.turn <= B.hswq || !hswOthers(B, B.a)) return;
    leave(B, b); b.gone = 1; B.hsw = { i: B.a, n: 2 };
    ev.push({ t: 'recall', side: 'me', txt: '' }); mkBan(ev, 'Heart Swap'); ev.push({ t: 'msg', s: `${f.name} swapped hearts with ${b.name}! ${b.name} went over to ${f.name}'s side!` });
    mkChip(ev, `${b.name} on ${f.name}'s side · 2`, 'eff'); } },
  /* Regigigas: Slow Start (b.v.slow, battle.js) fantes, men nedtellingen synes nå. v.slow er rundene som er igjen etter denne. */
  486: { runde: (B, f, ev) => { const n = f.v.slow || 0; if (n > 1) mkChip(ev, `Slow Start ${n}`, 'slp'); else if (n === 1) ev.push({ t: 'msg', s: `${f.name} is starting to stir…` }); } },
  /* Dialga: tiden stopper hver tredje runde (3, 6, 9 …), og Dialga handler to ganger. */
  483: { runde: (B, f, ev) => { if (B.turn % 3 === 2) { ev.push({ t: 'msg', s: 'Time is about to stop…' }); mkChip(ev, 'Time stops next turn', 'prot'); } }, ekstra: B => B.turn % 3 === 0 },
  /* Palkia: rommet vris hver fjerde runde (4, 8 …). */
  484: { runde: (B, f, ev) => { if (B.turn % 4 === 3) { ev.push({ t: 'msg', s: 'Space is starting to twist…' }); mkChip(ev, 'Space twists next turn', 'conf'); } else if (B.turn % 4 === 0) mkSwap(B, f, ev); } },
  /* Giratina: Forvrengningsverdenen hver femte runde (5, 10 …) i tre runder. */
  487: { runde: (B, f, ev) => {
    if (B.dw && B.troom > 0) mkChip(ev, `Distortion ${B.troom}`, 'conf'); if (!B.troom) B.dw = 0;
    if (B.troom) return;
    if (B.turn % 5 === 4) { ev.push({ t: 'msg', s: 'The world is starting to distort…' }); mkChip(ev, 'Distortion next turn', 'conf'); }
    else if (B.turn % 5 === 0) { B.troom = 3; B.dw = 1; mkBan(ev, 'Distortion World'); mkChip(ev, 'Slowest moves first', 'conf'); } } },
  /* Mew: Transform i runde 3, varslet i runde 2. */
  151: { runde: (B, f, ev) => { if (f.tf) return; if (B.turn === 2) { ev.push({ t: 'msg', s: `${f.name} is studying your team…` }); mkChip(ev, 'Transform next turn', 'eff'); } else if (B.turn >= 3) mkTransform(B, f, ev); } },
  /* Ho-Oh: reiser seg én gang fra asken (raidKo). Varslet ved 70 % (ikke først i raseriet: ett stort treff kunne ellers felle den før varselet). */
  250: { varsel: f => `${f.name}'s sacred flames are still burning…`, chip: 'Rises once' },
  641: TH, 642: TH, 645: TH,
  /* sak2: Deoxys varsler runden før formbyttet (Defense Forme etter DEOXT runder), og Meloetta før Pirouette i raseriet. */
  386: { runde: (B, f, ev) => { if (f.mega === DEOXA && !B.rage && B.turn === DEOXT - 1 && f.hp > f.max / 2) { ev.push({ t: 'msg', s: `${f.name} is shifting its shape…` }); mkChip(ev, 'Defense Forme next turn', 'eff'); } } },
  648: { varsel: f => `${f.name}'s song is changing…`, chip: 'Pirouette at ½ HP' },
  /* sak2: Lugias virvel holder deg fast (MONDAY §3, «virvelen holder deg fast»): varsel runden før, så tre runder uten bytte (B.hold, canSwitch i battle.js), med
     banner og nedtelling; Lugia bruker ikke Whirlwind eller Roar mens du holdes (aiStatus og aiBig). Hver sjette runde: varsel i 2, 8 …, virvelen i 3, 9 …, fri i 7, 13 … */
  249: { runde: (B, f, ev) => {
    if (B.hold > 0) { B.hold--; if (B.hold > 0) mkChip(ev, `Whirlpool ${B.hold}`, 'conf'); else ev.push({ t: 'msg', s: 'The whirlpool let go!' }); return; }
    if (B.turn % 6 === 2) { ev.push({ t: 'msg', s: 'The sea is starting to swirl…' }); mkChip(ev, 'Whirlpool next turn', 'conf'); }
    else if (B.turn % 6 === 3) { B.hold = 3; mkBan(ev, 'Whirlpool'); ev.push({ t: 'msg', s: 'The whirlpool holds your team in place!' }); mkChip(ev, `Whirlpool ${B.hold}`, 'conf'); } } },
  382: { varsel: () => 'The sea is starting to rise…', chip: 'Primal at ½ HP' },
  383: { varsel: () => 'The ground is starting to burn…', chip: 'Primal at ½ HP' },
};
const mkOf = (B, f) => !!f && !!f.big && !!B.raid && !(B.tr && B.tr.dk) && !!RAIDMK[f.id] && RAIDM[f.id];
/* sak2: varselet ved 70 % for seg, så raidField kan gi det før raseriet: ett slag fra over 70 % til under halv HP fikk før raseriet uten varsel. */
function raidMekWarn(B, f, ev) {
  const M = mkOf(B, f); if (!M || f.hp <= 0 || B.over) return;
  if (M.varsel && !B.rage && !B.mw && f.hp <= f.max * Math.min(0.85, rageAt(f.id) + 0.2)) { B.mw = 1; ev.push({ t: 'msg', s: M.varsel(f) }); if (M.chip) mkChip(ev, M.chip, 'eff'); }
}
function raidMek(B, f, ev) {
  const M = mkOf(B, f); if (!M || f.hp <= 0 || B.over) return;
  raidMekWarn(B, f, ev);
  if (M.runde) M.runde(B, f, ev);
}
/* I raseriet: true hvis mekanikken tar plassen til +1 i verdiene (Therian). */
function raidMekRage(B, f, ev) { const M = mkOf(B, f); return !!(M && M.raseri && M.raseri(B, f, ev)); }
/* Etter rundens handlinger (runTurn og sendIn i battle.js, før raseriets andre handling): Dialga handler en gang til når tiden stopper. */
function raidMekX(B, ev) {
  const f = B.foe[B.b], b = B.me[B.a], M = mkOf(B, f);
  if (!M || !M.ekstra || B.over || f.hp <= 0 || !b || b.hp <= 0 || f.v.rech || f.v.away || (f.v.lock && f.v.lock.kind === 'charge') || !M.ekstra(B, f, ev)) return;
  B.nosig = 1; const a = aiAct(B); B.nosig = 0; if (a.t !== 'move') return;
  B.xtra = B.turn; mkBan(ev, 'Time Stop'); useMove(B, 'foe', a.k, ev, 1); settle(B, ev);
}
/* Ho-Oh reiser seg én gang fra asken: i stedet for å besvime står den opp med 35 % HP, uten status (settle i battle.js). */
function raidKo(B, b, ev) {
  if (b.id !== 250 || B.hoR || !mkOf(B, b)) return false;
  B.hoR = 1; b.hp = Math.max(1, Math.round(b.max * 0.35)); b.status = ''; b.tox = 0; b.slp = 0; b.stN = 0; const V = b.v; V.conf = 0; V.seed = 0; V.curse = 0; V.love = 0;
  mkBan(ev, 'Rebirth'); ev.push({ t: 'status', side: 'foe', st: '' }, { t: 'heal', side: 'foe', hp: b.hp }, { t: 'msg', s: `${b.name} rose from its ashes!` });
  return true;
}
/* KYUREM I FORM (stor1, STORE_EGENSKAPER nr. 1; Jazz 1.12, kyurem/ideer.md): Black eller White Kyurem, den som treffer laget ditt hardest. For hver form: snittet over
   laget av det beste angrepet mot hver (bestDmg, i andel av HP, høyst 1). Gir plassen i MEGA + 1, eller 0. */
function kyuPick(foe, party) {
  let best = 0, bv = -1;
  for (const n of ['Black', 'White']) {
    const k = MEGA.findIndex(g => g[0] === 646 && g[1] === n) + 1; if (!k) continue;
    const f = Object.assign({}, foe, { mega: k, mv: foe.mv.slice() }); kyuForm(f, n === 'Black');
    const B = mkBattle(party, [f], { n: '', kind: 'legend', skill: 1 }, {}), u = B.foe[0];
    const v = B.me.reduce((a, t) => a + Math.min(1, bestDmg(B, u, t) / Math.max(1, t.max)), 0) / Math.max(1, B.me.length);
    if (v > bv) { bv = v; best = k; }
  }
  return best;
}
/* Angrepene i formen: Fusion-angrepet følger formen (Black: Fusion Bolt, White: Fusion Flare; raidet velger ellers ett av dem mot laget ditt). Signaturen Blizzard
   står: Freeze Shock og Ice Burn er to-runders angrep, og med dem ladet Kyurem og ga laget gratis runder (målt: T2@100 på Normal 9 → 100 %). Glaciate (ikke i
   raidet) blir Freeze Shock eller Ice Burn, som når du bytter form selv. */
const KYUSIG = ['Glaciate'];
function kyuForm(m, bl) {
  const ix = n => MOVES.findIndex(x => x[0] === n), swap = (a, b) => { const p = m.mv.indexOf(ix(a)), q = ix(b); if (p >= 0 && q >= 0) { if (m.mv.includes(q)) m.mv.splice(p, 1); else m.mv[p] = q; } };
  for (const n of KYUSIG) swap(n, bl ? 'Freeze Shock' : 'Ice Burn');
  swap(bl ? 'Fusion Flare' : 'Fusion Bolt', bl ? 'Fusion Bolt' : 'Fusion Flare');
}
/* Linja i starten av raidet (startAbil i battle.js): hvilken form Kyurem tok, og hvorfor. */
function raidStartEv(B, ev) {
  const f = B.foe[0]; if (!B.raid || !f) return;
  /* stor3: den felles startkroken (RAIDM[art].start), én gang per kamp. */
  { const M = mkOf(B, f); if (M && M.start && !B.mkSt) { B.mkSt = 1; M.start(B, f, ev); } }
  /* stor12: Ho-Oh på laget gjør beistene roligere. */
  if (RAIDMK.bt && BEASTS.includes(f.id) && !B.btSaid && B.me.some(b => b.id === 250)) { B.btSaid = 1; B.tr.skill = (B.tr.skill || 1) * 0.75; ev.push({ t: 'msg', s: `Ho-Oh's presence calms ${f.name}.` }); }
  if (!f.src || !f.src.kyu || B.kyuSaid) return; B.kyuSaid = 1;
  const bl = MEGA[f.src.kyu - 1][1] === 'Black';
  ev.push({ t: 'msg', s: `Kyurem drew in the power of ${bl ? 'Zekrom' : 'Reshiram'} to face your team: it is ${bl ? 'Black' : 'White'} Kyurem!` });
  mkChip(ev, bl ? 'Black Kyurem' : 'White Kyurem', 'eff');
}
/* Hjelpen for raid (help.js): én setning når nøkkelen er på; navnet først når du har møtt den. */
const kyuTxt = () => !RAIDMK[646] ? '' : S.seen && S.seen[646] ? ' <b>Kyurem</b> takes the form that hits your team hardest: Black Kyurem with the power of Zekrom, or White Kyurem with the power of Reshiram.' : ' One of them takes the form that hits your team hardest.';
/* Kalles på slutten av hver runde i en raid (fra endTurn i battle.js). */
function raidField(B, ev) {
  const D0 = raidDom(B.tr), f = B.foe[B.b], b = B.me[B.a]; if (!D0 || B.over || f.hp <= 0) return;
  const N = nmOf('me', b), F = f.name;
  /* Deoxys åpner i Attack Forme, går i Defense Forme når to runder er gått, og tilbake i Attack Forme når den blir rasende. */
  if (f.id === DEOXYS && f.mega === DEOXA && !B.rage && B.turn >= DEOXT && f.hp > f.max / 2) raidForm(B, ev, DEOXD);
  raidMekWarn(B, f, ev);   /* sak2: varselet før raseriet, også når ett slag tar bossen under halv HP */
  if (!B.rage && f.hp <= f.max * rageAt(B.tr.dk ? 0 : f.id)) { B.rage = 1; ev.push({ t: 'env', k: 'rage', s: `${F} is enraged!` }); if (!raidMekRage(B, f, ev) && !(f.id === DEOXYS && raidForm(B, ev, DEOXA)) && !(f.id === 648 && formTo(B, 'foe', f, PIROU, ev)) && !rageMega(B, ev)) changeStats(B, 'foe', D0.up, ev); arcFirst(B, ev); rageClear(B, ev); }
  raidMek(B, f, ev);   /* v2-kamp: mekanikkene per art (RAIDM) */
  if (b.hp <= 0 || b.v.away || b.gone) return;   /* stor13: feltet treffer ikke den som nettopp gikk over til Manaphy */
  /* Arceus bytter plate i fase 2 (3.1, låst av Jazz 21.11: byttene starter på løftet i låta): den første idet han blir rasende (arcFirst), så hver ARCEV2-te runde. */
  if (f.id === ARCEUS && !B.tr.dk && B.rage) { B.arc = (B.arc || 0) + 1; if (B.arc > ARCEV2) { B.arc = 1; arcPlate(B, ev); } else if (B.arc === ARCEV2 && RAIDMK[493]) mkChip(ev, 'Plate change next turn', 'eff'); }   /* sak2: merket runden før platebyttet */
  B.fld = (B.fld || 0) + 1;
  if (B.fld < (B.rage ? RAIDEV2 : RAIDEV)) return;
  B.fld = 0;
  const s = D0.s.replace('{N}', N).replace('{F}', F);
  if (D0.k === 'heal') { if (f.hp < f.max) { f.hp = Math.min(f.max, f.hp + Math.max(1, Math.floor(f.max / RAIDHEAL))); ev.push({ t: 'env', k: domKey(B.tr), s }, { t: 'heal', side: 'foe', hp: f.hp }); } return; }
  ev.push({ t: 'env', k: domKey(B.tr), s });
  if (D0.k !== 'drop') {
    if (D0.imm.some(t => b.ty.includes(t))) ev.push({ t: 'msg', s: `${N} shrugs it off!` });
    else { b.hp = Math.max(0, b.hp - Math.max(1, Math.floor(b.max / RAIDCHIP))); ev.push({ t: 'hit', side: 'me', hp: b.hp, e: 1, quiet: 1 }); settle(B, ev); }
  }
  if (D0.k !== 'chip' && b.hp > 0 && !B.over) changeStats(B, 'me', [[D0.st, -1]], ev, true);
}
/* DEOXYS I RAID skifter form: Attack Forme i åpningen (DEOXT runder) og i raseriet, Defense Forme imellom. Verdiene følger formen (HP er lik i alle). */
const DEOXT = 2;
function raidForm(B, ev, to) {
  const f = B.foe[B.b]; if (f.id !== DEOXYS || f.mega === to || f.hp <= 0) return false;
  const g = MEGA[to - 1], st = statsOf(Object.assign({}, f.src, { mega: to }));
  f.st = [f.st[0]].concat(st.slice(1)); f.ty = [g[2], g[3]]; f.mega = to;
  ev.push({ t: 'mega', side: 'foe', id: f.id, mega: to, sh: f.sh, forme: 1, txt: `${f.name} is changing its shape!` }, { t: 'msg', s: `${f.name} changed to its ${g[1]} Forme!` });
  return true;
}
/* ARCEUS I RAID bytter plate (Multitype): den tar en type som tåler angrepet den sist ble truffet av, og blant dem helst en som treffer Pokémonen din
   hardt og tåler typene dens (litt tilfeldig, så det ikke alltid blir den samme). Judgment, fargen og typen følger plata, og plata gir angrep av typen PLATEX som ellers. Ingen immunitet varer:
   en Ghost-type er trygg for Normal bare til første bytte.
   ARCW = vektene i valget: [tåle angrepet den sist ble truffet av, treffe Pokémonen din hardt, tåle typene dens, tilfeldighet]. Forsvar veier tyngst:
   den tilpasser seg det du kaster mot den, så samme angrep virker dårligere og dårligere, og du må veksle. */
const ARCW = [10, 3, 2, 2];
const ARCEV = 3, ARCEV2 = 2;
/* Den første platen, idet fase 2 starter (løftet): velges alltid, også når din Pokémon nettopp besvimte (da mot den neste som står). */
/* JUDGMENT MED PLATEN (judg1, STORE_EGENSKAPER nr. 2, forslag_balanse.md F7; Jazz 1.12): i Arceus-raidet er Judgment alltid supereffektiv (×2, uansett type,
   også mot den som ellers tåler den), unntatt mot den som bærer Legend Plate (HELD.lplate): mot den er Judgment et vanlig angrep etter typene. Arceus bruker
   Judgment bare som den varslede signaturen (aiAct), og varselet kommer også mot den som tåler den (sigCheck), så du kan bytte inn bæreren. Platen skal bli
   premien fra Ghetsis Prime og Cynthia Prime; til de finnes, gis den i Sandbox. effM i battle.js spør judgX. RAIDMK.judg (av). */
const judgOn = (B, u) => !!RAIDMK.judg && !!B && !!B.raid && !!u && !!u.big && u.id === ARCEUS && !(B.tr && B.tr.dk);
const judgX = (B, u, t, m) => !!m && m[0] === 'Judgment' && !!t && judgOn(B, u) && !(hi(B, t) || {}).lplate ? 2 : 0;
const judgTxt = () => !RAIDMK.judg ? '' : ' <b>Arceus</b> warns before Judgment, and Judgment is always super effective, except against a Pokémon that holds the Legend Plate.';
function arcFirst(B, ev) { const f = B.foe[B.b]; if (!f || f.id !== ARCEUS || B.tr.dk) return false; B.arc = 0; return arcPlate(B, ev, 1); }
function arcPlate(B, ev, force) {
  const f = B.foe[B.b], b0 = B.me[B.a], b = b0 && b0.hp > 0 ? b0 : force ? B.me.find(x => x && x.hp > 0) : null; if (f.id !== ARCEUS || f.hp <= 0 || !b) return false;
  const li = B.lastM.me, lm = li != null && li >= 0 && MOVES[li][4] > 0 ? mvEff(B, b, MOVES[li]) : null, lt = lm ? lm[1] : -1;
  let best = -1, bs = -1e9;
  for (let t = 1; t <= 17; t++) {
    if (!HELD['p' + t]) continue;
    const as = { ty: [t, -1], v: {} }, last = lt >= 0 ? typeEff(lt, as) : 1, off = typeEff(t, b), hurt = Math.max(...b.ty.filter(x => x >= 0).map(x => typeEff(x, as)));
    const sc = -last * ARCW[0] + Math.min(2, off) * ARCW[1] - Math.min(2, hurt) * ARCW[2] + Math.random() * ARCW[3];
    if (sc > bs) { bs = sc; best = t; }
  }
  /* Står den alt med den beste plata, beholder den den. */
  if (best < 0 || best === f.ty[0]) return false;
  const k = 'p' + best; f.item = k; f.src.item = k; f.ty = [best, -1]; if (f.orig) f.orig.ty = [best, -1];
  ev.push({ t: 'plate', side: 'foe', ty: best, s: `${f.name} draws on the ${HELD[k].n}!` }, { t: 'msg', s: `It became the ${TYN[best]} type!` });
  return true;
}
/* Dark Mewtwo forvandles midt i kampen. Kampskjermen bestemmer når (dkShift i bui.js: når den første låta er slutt), reglene står her: helsa løftes til DKHP
   av full hvis den er lavere, og verdiene i DKUP går opp ett trinn. Skjer høyst én gang i en kamp (B.sin). */
/* ARCEUS: står Arceus på laget ditt og er på beina når den blir «provoked», holder lyset mørket tilbake, og den får IKKE kreftene igjen (B.god;
   Sp. Atk og Speed stiger som ellers). Det er helbredelsen som gjør forvandlingen så tung, så dette er en stor fordel. Låta som tar over, heter
   «Where Is Your God Now»: er Arceus slått ut før det skjer, er det ingen som svarer. */
const DKHP = 0.75, DKUP = [[4, 1], [6, 1]], DKGOD = 493;
function darkShift(B, ev) {
  const f = B.foe[B.b]; if (!B.tr || !B.tr.dk || B.sin || B.over || !f || f.hp <= 0) return false;
  B.sin = 1; const to = Math.ceil(f.max * DKHP), god = B.me.find(b => b.id === DKGOD && b.hp > 0);
  if (god) { B.god = 1; ev.push({ t: 'god' }, { t: 'msg', s: `${god.name} answers!` }, { t: 'msg', s: 'Its light holds the darkness back.' }, { t: 'msg', s: `${f.name} could not restore its strength!` }); }
  else if (f.hp < to) { f.hp = to; ev.push({ t: 'heal', side: 'foe', hp: f.hp }, { t: 'msg', s: `${f.name} restored its strength!` }); }
  changeStats(B, 'foe', DKUP, ev); return true;
}
/* PRIMAL-HELINGEN (1.12; Jazz: «Groudon er for lett i primal»): når raidbossen går Primal i raseriet (Groudon og Kyogre: Primal Reversion, ved halv HP i
   raidField eller fra stormen i stormRage), løftes helsa til primHp av full hvis den er lavere, med en linje i kampen og samme hendelse som hos Shadow
   Mewtwo (DKHP). Verdiene endres ikke: de er alt Primal-formens (megaEvolve). rageMega er den eneste veien til en forvandling i raseri, så din egen Primal,
   en treners, ligaen og Battle Frontier går aldri hit; pakke-raidet og Sandbox er raid som ellers. Høyst én gang i en kamp (B.prh; den og megaUsed lagres
   med kampen, så en kamp som gjenopptas, heles ikke på nytt). primTxt er linja i hjelpen og på regelkortet, for graden du spiller.
   PRIMHP = hvor langt helsa løftes, per art og grad [Easy, Normal, Hard]; 0 = ingen heling. Etter kontrollen 1.12 (prim2) bare Hard, der Jazz spiller:
   på Easy rammet helingen bare de svake lagene, og på Normal gjorde den Groudon og Kyogre mye mer enn «litt» vanskeligere, også med 0,6, så Normal får bare
   HP-en (rhp). Kyogre 0,6: med 0,75 ble den tyngre enn Arceus for laget til Jazz. Målingen: dev/wip/prim_1_12/README.md. */
const PRIMHP = { 383: [0, 0, 0.75], 382: [0, 0, 0.6] }, primHp = id => (PRIMHP[id] || [])[DIFF.indexOf(diff())] || 0;
function rageMega(B, ev) {
  if (!megaEvolve(B, 'foe', ev, 'rage')) return false;
  const f = B.foe[B.b], g = f && f.mega ? MEGA[f.mega - 1] : null, p = f ? primHp(f.id) : 0;
  if (p > 0 && g && g[1] === 'Primal' && B.tr && B.tr.leg && !B.tr.dk && !B.prh && f.hp > 0) {
    B.prh = 1; const to = Math.ceil(f.max * p);
    if (f.hp < to) { f.hp = to; ev.push({ t: 'heal', side: 'foe', hp: f.hp }, { t: 'msg', s: `${D(f.id)[0]}'s primal power restored its strength!` }); }
  }
  return true;
}
/* Linja i hjelpen (named = 0) og på regelkortet (named = 1), for graden du spiller; tom på en grad uten heling. Er tallene ulike, står de per art. */
const primTxt = named => {
  const L = Object.keys(PRIMHP).map(Number).filter(id => primHp(id) > 0).map(id => [D(id)[0], Math.round(primHp(id) * 100)]).sort((a, b) => b[1] - a[1]), dn = diff().n;
  if (!L.length) return '';
  if (!named) return `Some revert to their primal form then, and on ${dn} they get back their strength, up to ${L[0][1]} % of their HP.`;
  return `<b>Groudon</b> and <b>Kyogre</b> revert to their primal forms when they are enraged, and on ${dn} their primal power brings ` + (L.length > 1 && L.every(x => x[1] === L[0][1])
    ? `them back up to ${L[0][1]} % of their HP.` : L.map((x, i) => i ? `${x[0]} to ${x[1]} %` : `${x[0]} back up to ${x[1]} % of its HP`).join(' and ') + '.');
};
/* KYOGRE I RAID (Jazz 19.11): kamplåta («All-Devouring Narwhal») bygger seg opp mot phase 2 ved 3:43. Har ikke halv HP gjort Kyogre rasende innen da, gjør stormen
   det: raseriet kommer som ellers (verdiene, hendelsene hver RAIDEV2-te runde) med Primal Reversion. Kampskjermen bestemmer når (kyShift i bui.js: når låta når
   cutscenens start), reglene står her. Skjer bare med låta (uten den: halv HP som før), og høyst én gang. */
/* GENERELT FRA 2b.2: gjelder arten kampskjermen ber om (den som har et kart over låta: kyTl i bui.js). Groudon: låta («War Lord») når bruddet for andre gang. */
const KYOGRE = 382, PEAK = { 382: 'The storm reaches its peak!', 383: 'The heat reaches its peak!', 493: 'The hall answers its maker!' };
function stormRage(B, ev) {
  const f = B.foe[B.b], D0 = raidDom(B.tr); if (!B.tr || B.tr.dk || !B.tr.leg || B.rage || B.over || !f || f.hp <= 0 || !D0) return false;
  B.rage = 1; ev.push({ t: 'env', k: 'rage', s: `${PEAK[B.tr.leg] ? PEAK[B.tr.leg] + ' ' : ''}${f.name} is enraged!` });
  if (!rageMega(B, ev)) changeStats(B, 'foe', D0.up, ev);
  arcFirst(B, ev); rageClear(B, ev);
  return true;
}
/* Formen en legendarisk forvandles til når den blir rasende i et raid (0 = ingen). Mewtwo har Dark Mewtwo som sin andre form og forvandles ikke. */
const raidMega = R => R.dk || R.id === 150 ? 0 : megaOpts(R.id)[0] || 0;
/* Steinen til en legendarisk (Blue Orb, Red Orb, eller Mega-steinen dens). */
const legStone = id => id === 382 ? 'the Blue Orb' : id === 383 ? 'the Red Orb' : `${D(id)[0]}'s Mega Stone`;
function legTr(id, dk) {
  const L = dk ? DARK : LEG[id], d = D(id);
  /* Taktikken (aiIq i battle.js) følger vanskelighetsgraden som hos trenerne: raidBattle setter skill, så Easy har ingen, Normal halvparten og Hard alt. */
  return { n: dk ? L.n : d[0], img: '', title: raidTitle(id, dk), ty: d[1], kind: 'legend', ci: 10, cn: 'Legendary raid', skill: 1, boss: true, ultra: true, gold: L.t === 4, int: 8,
    sc: L.sc, th: L.th, cc: L.cc, arena: 'hall', v: 0, mre: L.mre, wild: 1, leg: id, dk: dk ? 1 : 0, lt: L.t, lbg: L.bg, sig: L.sig };
}
/* En legendarisk i raid slår aldri ut seg selv: Explosion, Final Gambit, Memento og lignende byttes ut med det beste den ellers kan. */
/* Den helbreder seg heller ikke: med flere ganger så mye HP som en vanlig Pokémon ville Rest eller Recover gjort kampen håpløs. */
const SELFKO = new Set(['Explosion', 'Self-Destruct', 'Final Gambit', 'Memento', 'Healing Wish', 'Lunar Dance', 'Destiny Bond', 'Perish Song',
  'Rest', 'Recover', 'Roost', 'Soft-Boiled', 'Synthesis', 'Moonlight', 'Morning Sun', 'Milk Drink', 'Slack Off', 'Heal Order', 'Wish', 'Swallow', 'Pain Split', 'Leech Seed', 'Ingrain', 'Aqua Ring']);
/* ---------- Settene til de legendariske (steg 1b.4) ----------
   Hver av de 47 (og Dark Mewtwo) har et håndplukket sett: signaturangrepet eller det arten er kjent for, et angrep av egen type, dekning og ett
   taktisk. Bare angrep arten kan lære i spillene (sjekket mot PokeAPI med work/sim/t_b9.js, i en hvilken som helst form og et hvilket som
   helst spill), og ingen som slår den ut selv, helbreder den eller bygger opp verdiene dens (SELFKO): med flere ganger så mye HP ville
   det gjort kampen håpløs. Settet er det samme på alle nivåer, og i et raid går den aldri tom for PP (useMove i battle.js: den som har b.big).
   Den som fanges, får settet som utgangspunkt (addMon), og angrepene kan byttes som ellers; de fire står alltid i angrepsvalget (extraMoves).
   Før steg 1b.4 ble settet trukket fra nivålista (legLevelMoves), og da fikk Uxie Flail og Mewtwo Swift. */
const LEGSET = {
  144: 'Blizzard|Hurricane|Ancient Power|Hail', 145: 'Thunder|Drill Peck|Heat Wave|Rain Dance', 146: 'Fire Blast|Air Slash|Solar Beam|Sunny Day',
  150: 'Psystrike|Aura Sphere|Ice Beam|Psych Up', 151: 'Psychic|Aura Sphere|Flamethrower|Thunder Wave',
  243: 'Thunderbolt|Extrasensory|Shadow Ball|Reflect', 244: 'Sacred Fire|Eruption|Stone Edge|Roar', 245: 'Hydro Pump|Scald|Ice Beam|Tailwind',
  249: 'Aeroblast|Psychic|Hydro Pump|Whirlwind', 250: 'Sacred Fire|Brave Bird|Earthquake|Sunny Day', 251: 'Future Sight|Psychic|Energy Ball|Earth Power',
  377: 'Hammer Arm|Stone Edge|Earthquake|Stealth Rock', 378: 'Ice Beam|Thunderbolt|Flash Cannon|Thunder Wave', 379: 'Iron Head|Hammer Arm|Earthquake|Toxic',
  380: 'Mist Ball|Dragon Pulse|Thunderbolt|Reflect', 381: 'Luster Purge|Dragon Pulse|Aura Sphere|Light Screen',
  382: 'Water Spout|Hydro Pump|Ice Beam|Thunder', 383: 'Eruption|Earthquake|Solar Beam|Stealth Rock', 384: 'Outrage|Air Slash|Earthquake|Extreme Speed',
  385: 'Doom Desire|Iron Head|Psychic|Thunder Wave', 386: 'Psycho Boost|Psychic|Brick Break|Extreme Speed',
  480: 'Psychic|Foul Play|Thunderbolt|Yawn', 481: 'Psychic|Ice Beam|Thunderbolt|Charm', 482: 'Psychic|Flamethrower|Shadow Ball|Taunt',
  483: 'Roar of Time|Flash Cannon|Earth Power|Thunder Wave', 484: 'Spacial Rend|Hydro Pump|Earth Power|Gravity', 485: 'Magma Storm|Flash Cannon|Earth Power|Will-O-Wisp',
  486: 'Crush Grip|Earthquake|Hammer Arm|Confuse Ray', 487: 'Shadow Force|Dragon Claw|Aura Sphere|Will-O-Wisp', 488: 'Psychic|Ice Beam|Shadow Ball|Psycho Shift',
  490: 'Scald|Ice Beam|Energy Ball|Heart Swap', 491: 'Dark Void|Dark Pulse|Ice Beam|Nightmare', 492: 'Seed Flare|Energy Ball|Earth Power|Sweet Kiss',
  493: 'Judgment|Earth Power|Extreme Speed|Hyper Voice', 494: 'V-create|Psychic|Thunderbolt|Will-O-Wisp',
  638: 'Sacred Sword|Iron Head|Stone Edge|Thunder Wave', 639: 'Sacred Sword|Stone Edge|Earthquake|Taunt', 640: 'Sacred Sword|Leaf Blade|Stone Edge|Reflect',
  641: 'Hurricane|Dark Pulse|Hammer Arm|Tailwind', 642: 'Thunderbolt|Dark Pulse|Hammer Arm|Thunder Wave', 645: 'Earthquake|Stone Edge|Hammer Arm|Sandstorm',
  643: 'Blue Flare|Dragon Pulse|Earth Power|Sunny Day', 644: 'Bolt Strike|Dragon Claw|Stone Edge|Light Screen', 646: 'Glaciate|Ice Beam|Dragon Pulse|Earth Power',
  647: 'Secret Sword|Hydro Pump|Ice Beam|Aqua Jet', 648: 'Relic Song|Psychic|Close Combat|Teeter Dance', 649: 'Techno Blast|Bug Buzz|Flash Cannon|Metal Sound'
};
/* Dark Mewtwo: Psystrike, Shadow Ball, Aura Sphere og Dark Pulse treffer alle typer med minst ett angrep. */
const DKSET = 'Psystrike|Shadow Ball|Aura Sphere|Dark Pulse';
/* ---------- SEKS ANGREP I RAID (steg 7.0, 8.12; Jazz 8.12: «legendaries har alt for dårlig moves og blir lette å ta fordi groudon (eksempelvis) kjører kun
   eruption selv mot pokemons som ikke har effekt mot»; dev/steg7/design.md, område 1) ----------
   Målt 8.12 (dev/steg7/maal/boss): bossen valgte det beste av det den hadde, men den hadde for lite. Med tre skadeangrep sto Groudon uten svar på Dragon/Flying
   (Earthquake 0×, Solar Beam 0,25×, Eruption 0,5× mot Salamence), Intimidate tok Earthquake, og 102 arter og former tok høyst 0,5× av alt Shaymin hadde.
   I raid har hver legendarisk nå seks angrep ('fast/utvalg/nytte'):
     fast    tre den alltid har: signaturen først (den den samler kraft til og varsler, sigCheck i battle.js), egen type og dekning
     utvalg  to av fire, valgt mot laget ditt i det kampen starter (raidPicks): de som slår hardest mot flest av dine. Fire ulike typer, helst to fysiske og
             to spesielle, så Intimidate og en brannskade aldri stenger den
     nytte   ett som straffer bytting og oppbygging (Roar, Whirlwind, Dragon Tail, Taunt, Encore, Yawn, Heart Swap, Stealth Rock) eller er arten (Dark Void)
   Ingen ferdig utviklet art eller form tar høyst 0,5× av alt bossen kan ha (dev/steg7/boss/velg.js: 0 vegger for alle 48; før 0–102). Bare angrep arten kan lære
   i spillene (sim/t_b9.js), ingen som slår den ut, helbreder eller bygger den opp, og ingen drenering. Mew har bare Psychic fast og velger fire av mange (og
   Will-O-Wisp eller Thunder Wave etter laget, som før). Den som fanges, får de fire fra LEGSET som før. */
const RAIDSET = {
  144: 'Blizzard|Ice Beam|Hurricane/Headbutt|Bubble Beam|U-turn|Ominous Wind/Whirlwind', 145: 'Thunder|Thunderbolt|Drill Peck/Headbutt|Steel Wing|Heat Wave|Signal Beam/Whirlwind',
  146: 'Fire Blast|Flamethrower|Hurricane/Steel Wing|Ancient Power|Extrasensory|U-turn/Whirlwind', 243: 'Thunder|Thunderbolt|Shadow Ball/Headbutt|Aura Sphere|Iron Head|Scald/Roar',
  244: 'Sacred Fire|Fire Blast|Stone Edge/Crunch|Shadow Ball|Extrasensory|Iron Head/Roar', 245: 'Hydro Pump|Scald|Ice Beam/Crunch|Signal Beam|Extrasensory|Iron Head/Roar',
  377: 'Stone Edge|Earthquake|Power Gem/Ice Punch|Thunderbolt|Brick Break|Flash Cannon/Stealth Rock', 378: 'Blizzard|Ice Beam|Thunderbolt/Mega Punch|Earthquake|Ancient Power|Focus Blast/Thunder Wave',
  379: 'Iron Head|Flash Cannon|Earthquake/Ice Punch|Thunderbolt|Rock Slide|Focus Blast/Stealth Rock', 380: 'Mist Ball|Dragon Pulse|Dragon Claw/Ice Beam|Earthquake|Energy Ball|Shadow Claw/Roar',
  381: 'Luster Purge|Dragon Pulse|Dragon Claw/Ice Beam|Earthquake|Energy Ball|Shadow Claw/Roar', 480: 'Psychic|Foul Play|Thunderbolt/Fire Punch|Ice Punch|Energy Ball|Dazzling Gleam/Yawn',
  481: 'Psychic|Zen Headbutt|Ice Beam/Fire Punch|Shadow Ball|Energy Ball|Play Rough/Encore', 482: 'Psychic|Zen Headbutt|Flamethrower/Ice Punch|Shadow Ball|Energy Ball|Play Rough/Taunt',
  485: 'Magma Storm|Earth Power|Flash Cannon/Headbutt|Crunch|Dragon Pulse|Power Gem/Roar', 486: 'Crush Grip|Earthquake|Stone Edge/Fire Punch|Ice Punch|Thunderbolt|Focus Blast/Thunder Wave',
  488: 'Psychic|Moonblast|Ice Beam/Body Slam|Shadow Ball|Power Gem|Energy Ball/Thunder Wave', 638: 'Sacred Sword|Iron Head|Aura Sphere/Megahorn|Air Slash|Stone Edge|Volt Switch/Roar',
  639: 'Sacred Sword|Stone Edge|Earthquake/Megahorn|Poison Jab|Air Slash|Zen Headbutt/Roar', 640: 'Sacred Sword|Leaf Blade|Leaf Storm/Megahorn|Air Slash|Zen Headbutt|Stone Edge/Roar',
  641: 'Hurricane|Dark Pulse|Superpower/Iron Tail|Heat Wave|U-turn|Sludge Wave/Taunt', 642: 'Thunder|Thunderbolt|Dark Pulse/U-turn|Zen Headbutt|Sludge Wave|Focus Blast/Thunder Wave',
  645: 'Earthquake|Earth Power|Stone Edge/Psychic|Crunch|U-turn|Sludge Wave/Stealth Rock', 150: 'Psystrike|Aura Sphere|Ice Beam/Fire Blast|Energy Ball|Stone Edge|Foul Play/Taunt',
  249: 'Aeroblast|Psychic|Earthquake/Ice Beam|Thunderbolt|Aqua Tail|Iron Head/Whirlwind', 250: 'Sacred Fire|Brave Bird|Earthquake/Body Slam|Thunderbolt|Ancient Power|Iron Head/Whirlwind',
  382: 'Water Spout|Ice Beam|Thunder/Headbutt|Earthquake|Ancient Power|Signal Beam/Roar', 383: 'Eruption|Earthquake|Stone Edge/Thunder Punch|Crunch|Dragon Pulse|Focus Blast/Roar',
  384: 'Outrage|Air Slash|Extreme Speed/Earthquake|Fire Blast|Energy Ball|Stone Edge/Dragon Tail', 386: 'Psycho Boost|Superpower|Extreme Speed/Fire Punch|Ice Beam|Rock Slide|Energy Ball/Taunt',
  483: 'Roar of Time|Flash Cannon|Earth Power/Ice Beam|Fire Blast|Brick Break|Stone Edge/Dragon Tail', 484: 'Spacial Rend|Hydro Pump|Earth Power/Thunderbolt|Fire Blast|Brick Break|Stone Edge/Dragon Tail',
  487: 'Shadow Force|Dragon Claw|Aura Sphere/Thunderbolt|Earthquake|Energy Ball|Stone Edge/Dragon Tail', 643: 'Blue Flare|Dragon Pulse|Earth Power/Psychic|Steel Wing|Stone Edge|Focus Blast/Roar',
  644: 'Bolt Strike|Dragon Claw|Thunderbolt/Brick Break|Signal Beam|Earth Power|Zen Headbutt/Roar', 646: 'Blizzard|Ice Beam|Dragon Pulse/Earth Power|Stone Edge|Fusion Flare|Fusion Bolt/Dragon Tail',
  151: 'Psychic/Aura Sphere|Flamethrower|Ice Beam|Thunderbolt|Energy Ball|Earth Power|Shadow Ball|Dark Pulse|Sludge Bomb|Bug Buzz|Flash Cannon|Dragon Pulse|Earthquake|Stone Edge|Play Rough|Zen Headbutt/',
  251: 'Leaf Storm|Psychic|Earth Power/Ancient Power|Aerial Ace|U-turn|Dazzling Gleam/Thunder Wave', 385: 'Doom Desire|Iron Head|Psychic/Fire Punch|Ice Punch|Thunderbolt|Energy Ball/Thunder Wave',
  490: 'Hydro Pump|Ice Beam|Energy Ball/Shadow Ball|U-turn|Zen Headbutt|Moonblast/Heart Swap', 491: 'Dark Pulse|Ice Beam|Thunderbolt/Psychic|Poison Jab|X-Scissor|Focus Blast/Dark Void',
  492: 'Seed Flare|Earth Power|Air Slash/Headbutt|Psychic|Ominous Wind|Play Rough/Sleep Powder', 494: 'V-create|Psychic|Thunderbolt/Mega Punch|Brick Break|Energy Ball|Dazzling Gleam/Taunt',
  647: 'Secret Sword|Hydro Pump|Ice Beam/Megahorn|Air Slash|Earth Power|Stone Edge/Roar', 648: 'Relic Song|Psychic|Close Combat/Fire Punch|Ice Punch|Power Gem|Energy Ball/Thunder Wave',
  649: 'Techno Blast|Flash Cannon|U-turn/Flamethrower|Energy Ball|Shadow Claw|Zen Headbutt/Thunder Wave', 493: 'Judgment|Extreme Speed|Earth Power/Ice Beam|Fire Blast|Stone Edge|Foul Play/Roar'
};
const DKRAID = 'Psystrike|Shadow Ball|Aura Sphere/Ice Beam|Earthquake|Fire Blast|Stone Edge/Taunt';
/* To handlinger i raseriet på Hard (bigAgain i battle.js): 0 slår det av. */
const RAGE2 = 1;
/* MEW kan lære alt. I et raid velger den dekningen etter laget ditt: de to angrepene fra MEWCOV som til sammen treffer flest av dine hardt (sammen
   med Psychic), og Will-O-Wisp hvis de fleste av dine slår fysisk, ellers Thunder Wave. En Mew du eier, kan velge blant alle disse. */
const MEWCOV = ['Aura Sphere', 'Flamethrower', 'Ice Beam', 'Thunderbolt', 'Energy Ball', 'Earth Power', 'Shadow Ball', 'Dark Pulse', 'Sludge Bomb', 'Bug Buzz', 'Flash Cannon', 'Dragon Pulse'], MEWTAC = ['Will-O-Wisp', 'Thunder Wave'];
/* GENESECT i raid bærer en Drive: Techno Blast får den typen (ild, is, vann eller elektrisk) som treffer laget ditt hardest (src.drive, mvEff i battle.js). */
const DRIVES = [9, 14, 10, 12];
const mvIx = n => MOVES.findIndex(m => m[0] === n);
const _ls = {};
function legSet(id, dk) {
  const k = dk ? 'dk' : id;
  if (_ls[k] === undefined) { const s = dk ? DKSET : LEGSET[id], l = s ? s.split('|').map(mvIx) : null; _ls[k] = l && l.length === 4 && l.every(i => i >= 0) ? l : null; }
  return _ls[k] ? _ls[k].slice() : null;
}
/* Hvor hardt typen ty treffer en av dine (til valgene Mew og Genesect gjør før kampen). */
const legEff = (ty, m) => typeEff(ty, { ty: mTypes(m), v: {} });
function mewSet(party) {
  const cov = MEWCOV.map(mvIx).filter(i => i >= 0), psy = mvIx('Psychic'); if (psy < 0 || cov.length < 2 || !party.length) return legSet(151);
  const sc = (a, b) => party.reduce((s, m) => s + Math.min(2, Math.max(legEff(13, m), legEff(MOVES[a][1], m), legEff(MOVES[b][1], m))), 0) + Math.random() * 0.3;
  let best = null, bs = -1;
  for (let i = 0; i < cov.length; i++) for (let j = i + 1; j < cov.length; j++) { const v = sc(cov[i], cov[j]); if (v > bs) { bs = v; best = [cov[i], cov[j]]; } }
  const phys = party.filter(m => { const st = statsOf(m); return st[1] > st[3]; }).length, tac = mvIx(MEWTAC[phys * 2 > party.length ? 0 : 1]);
  return tac >= 0 ? [psy, best[0], best[1], tac] : legSet(151);
}
const driveFor = party => { let best = DRIVES[0], bs = -1; for (const ty of DRIVES) { const v = party.reduce((s, m) => s + Math.min(2, legEff(ty, m)), 0) + Math.random() * 0.3; if (v > bs) { bs = v; best = ty; } } return best; };
/* Angrep en art kan velge i tillegg til nivålista: settet til en legendarisk (og hele utvalget til Mew). Lærerne og egg-angrepene (steg 1b.8) kommer hit. */
function extraMoves(m) {
  if (!m) return [];
  let l = !LEGSET[m.id] ? [] : (legSet(m.id, m.sh === 2) || []).concat(m.id === 151 ? MEWCOV.concat(MEWTAC).map(mvIx).filter(i => i >= 0) : [], m.id === 646 && KYU[formName(m)] ? KYU[formName(m)].map(mvIx).filter(i => i >= 0) : []);
  l = l.concat(preMoves(m.id, m.lv), m.tm || [], m.em || []);
  return l.filter((x, i) => l.indexOf(x) === i);
}
/* ---------- ANGREPENE UTOVER NIVÅLISTA (steg 1b.8, Jazz 16.11) ----------
   Før lærte en Pokémon bare angrep ved å gå opp i nivå. Målt på de 346 sisteformene på nivå 100 manglet 30 et skadeangrep i egen type, og 86
   hadde bare svake. Tre kilder til, alle samlet i extraMoves(m), som angrepsvalget (movePick) og «Suggest four» leser:
   1. TIDLIGERE FORMER (preMoves): en utviklet Pokémon kan velge blant det formene før den lærte opp til nivået sitt. Gratis, og det redder
      dem som utvikler seg med stein (Starmie, Ninetales, Vileplume).
   2. LÆRERNE (m.tm = angrepene denne ene har lært av en lærer). Ikke TM-er: fire faste lærere med hver sin personlighet og sitt tema, som i
      Black 2 og White 2. Hvem som kan lære hva, følger TM- og lærerlistene i generasjon 5 (TUTMV i data2.js, laget av tools/tutors.js).
        Sten   kraft: fysiske angrep            Ilse   elementene: spesialangrep
        Mirin  taktikk: statusangrep            Asta   mesteren: de sjeldne, som åpnes av symbolene i Battle Frontier (TUTNEED)
      De vanlige koster mynter (tutBase: 300, 800 eller 1 500 etter styrke, statusangrep 400), og én av de tre første har tilbud hver uke
      (tutWeek, TUTOFF). De sjeldne er premier: Pledge-angrepene og Volt Tackle med bronsesymbolet, startertrioenes ultimate-angrep med sølv,
      Draco Meteor med gull, og med diamant lærer Asta bort alt gratis. S.tut.r[angrep] = 1 åpner ett sjeldent angrep uten symbolet
      (tutUnlock: til ukemodusen i steg 1d). Ingen ny valuta.
   3. EGG-ANGREP (m.em): den som klekkes av et egg, kan ett egg-angrep fra spillene (EGGMV per utviklingslinje, eggMove). Selges den, går
      angrepet i arv til en annen i samme linje (eggPass, som i Nursery i Sword og Shield), så duplikatene er verdt noe.
   Fanen «Tutors» i Shop åpnes på studiedag 9 på reisen (tutOn). Alt er låst under et løp (tutTeach spør locked()). */
function preMoves(id, lv) { let l = []; for (let p = D(id)[4]; p; p = D(p)[4]) l = l.concat(movesAt(p, lv)); return l; }
const TUTORS = [
  { k: 'power', n: 'Sten', t: 'The Quarryman', ic: 'gym', c: '#c9a26b', q: 'No tricks. Hit it until it stops moving.', d: 'Physical moves that hit hard, and the punches, fangs and tails that cover what a Pokémon\'s own type cannot.' },
  { k: 'elem', n: 'Ilse', t: 'The Element Scholar', ic: 'flame', c: '#7fa8e6', q: 'Every type is a language. Let me teach yours a new one.', d: 'Special moves in every element: the big one a Pokémon should have in its own type, and cover for the rest.' },
  { k: 'tact', n: 'Mirin', t: 'The Strategist', ic: 'shield', c: '#a6c59c', q: 'The best move is the one they did not plan for.', d: 'Moves that do no damage and win battles anyway: build up, slow them down, change the weather.' },
  { k: 'master', n: 'Asta', t: 'The Night Master', ic: 'tower', c: '#b295e6', q: 'A Sigil first. Then we talk.', d: 'The rarest moves there are. Each one opens with a Sigil from Nightfall.' }
];
const TUTL = {
  power: 'Earthquake|Stone Edge|Rock Slide|Superpower|Brick Break|Drain Punch|Low Kick|Iron Head|Iron Tail|X-Scissor|Bug Bite|U-turn|Poison Jab|Gunk Shot|Shadow Claw|Waterfall|Aqua Tail|Seed Bomb|Wild Charge|Thunder Punch|Fire Punch|Ice Punch|Zen Headbutt|Dragon Claw|Outrage|Dual Chop|Drill Run|Dig|Bulldoze|Aerial Ace|Acrobatics|Bounce|Fly|Sky Attack|Knock Off|Foul Play|Payback|Play Rough|Return|Strength|Facade|Giga Impact',
  elem: 'Flamethrower|Fire Blast|Heat Wave|Overheat|Surf|Scald|Thunderbolt|Thunder|Volt Switch|Charge Beam|Ice Beam|Blizzard|Icy Wind|Frost Breath|Energy Ball|Giga Drain|Grass Knot|Solar Beam|Psychic|Psyshock|Shadow Ball|Sludge Bomb|Sludge Wave|Dark Pulse|Snarl|Dragon Pulse|Flash Cannon|Earth Power|Signal Beam|Moonblast|Dazzling Gleam|Focus Blast|Hyper Voice|Hyper Beam',
  tact: 'Swords Dance|Calm Mind|Bulk Up|Work Up|Hone Claws|Rock Polish|Iron Defense|Thunder Wave|Toxic|Will-O-Wisp|Reflect|Light Screen|Safeguard|Stealth Rock|Taunt|Torment|Substitute|Protect|Roost|Synthesis|Rest|Heal Bell|Pain Split|Rain Dance|Sunny Day|Sandstorm|Hail|Roar|Tailwind|Trick Room|Gravity|Magic Coat',
  master: 'Fire Pledge|Water Pledge|Grass Pledge|Volt Tackle|Blast Burn|Hydro Cannon|Frenzy Plant|Draco Meteor'
};
/* De sjeldne: symbolet som åpner dem (1 bronse … 4 diamant, FACSYM), og prisen når de er åpne. */
const TUTNEED = { 'Fire Pledge': 1, 'Water Pledge': 1, 'Grass Pledge': 1, 'Volt Tackle': 1, 'Blast Burn': 2, 'Hydro Cannon': 2, 'Frenzy Plant': 2, 'Draco Meteor': 3 };
const TUTP = { 'Fire Pledge': 1500, 'Water Pledge': 1500, 'Grass Pledge': 1500, 'Volt Tackle': 2500, 'Blast Burn': 3000, 'Hydro Cannon': 3000, 'Frenzy Plant': 3000, 'Draco Meteor': 4000 };
const TUTOFF = 0.7, TUTFREE = 4, TUTLV = [30, 50];
let _tut = null;
function tutData() {
  if (_tut) return _tut;
  const by = {}, of = {};
  for (const T of TUTORS) { by[T.k] = TUTL[T.k].split('|').map(mvIx).filter(x => x >= 0 && !DEADMV.has(x) && !!(window.TUTMV && TUTMV[x])); by[T.k].forEach(x => { of[x] = T.k; }); }
  return (_tut = { by, of, foe: {} });
}
const tutOn = () => !jOn() || has('tutor');
const tutList = k => tutData().by[k] || [], tutOf = x => tutData().of[x] || '', tutBy = k => TUTORS.find(T => T.k === k);
/* Kan arten lære angrepet av en lærer? TUTMV[angrep] = én bit per art (1–649), seks biter per tegn. */
const TUTB64 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
function tutCan(id, x) { const s = window.TUTMV && TUTMV[x]; if (!s || !tutOf(x)) return false; const i = id - 1, c = TUTB64.indexOf(s[Math.floor(i / 6)]); return c >= 0 && !!(c >> (i % 6) & 1); }
const tutNeed = x => TUTNEED[MOVES[x][0]] || 0;
const tutOpen = x => !tutNeed(x) || (S.fac.sym || 0) >= tutNeed(x) || !!(S.tut && S.tut.r && S.tut.r[x]);
function tutUnlock(x) { if (!tutNeed(x)) return false; S.tut = S.tut || {}; (S.tut.r = S.tut.r || {})[x] = 1; return true; }
/* Ukens tilbud: én av de tre vanlige lærerne tar TUTOFF av prisen. Uka skifter mandag, likt for alle. */
const tutWeekN = () => Math.floor((Date.parse((S.lad.day || dayKey()) + 'T12:00:00Z') / 864e5 + 3) / 7);
const tutWeek = () => ['power', 'elem', 'tact'][tutWeekN() % 3];
function tutBase(x) { const m = MOVES[x], n = m[0]; if (TUTP[n]) return TUTP[n]; if (!m[4]) return 400; const p = m[2] || (n === 'Return' ? 100 : 80); return p > 100 ? 1500 : p >= 85 ? 800 : 300; }
function tutPrice(x) { const k = tutOf(x); if (k === 'master') return (S.fac.sym || 0) >= TUTFREE ? 0 : tutBase(x); return Math.round(tutBase(x) * (k === tutWeek() ? TUTOFF : 1) / 10) * 10; }
/* Har den angrepet alt (kan velge det i angrepsvalget)? */
const tutHas = (m, x) => m.mv.includes(x) || movesAt(m.id, m.lv).includes(x) || extraMoves(m).includes(x);
/* Det lærerne kan lære akkurat denne, som den ikke har: [angrep …] i lærernes rekkefølge. */
const tutFor = m => TUTORS.reduce((a, T) => a.concat(tutList(T.k).filter(x => tutCan(m.id, x) && !tutHas(m, x))), []);
/* Hvem av dine som kan lære angrepet og ikke har det: laget først, så boksen (sterkest først). */
function tutWho(x) { const p = S.party.map(monBy).filter(Boolean), ok = m => tutCan(m.id, x) && !tutHas(m, x); return { team: p.filter(ok), box: S.mons.filter(m => !S.party.includes(m.u) && ok(m)).sort((a, b) => b.lv - a.lv || a.u - b.u) }; }
/* Hvorfor en lærer ikke kan lære bort x til m akkurat nå ('' = det går). */
function tutWhy(m, x) {
  if (!m || !tutOn() || !tutCan(m.id, x)) return 'cannot';
  if (tutHas(m, x)) return 'has';
  if (!tutOpen(x)) return 'symbol';
  if (locked()) return 'locked';
  if (S.coins < tutPrice(x)) return 'coins';
  return '';
}
function tutTeach(m, x) {
  if (tutWhy(m, x)) return false;
  S.coins -= tutPrice(x); (m.tm = m.tm || []).push(x); if (m.mv.length < 4) m.mv.push(x);
  dupUnmark(m); save(); return true;
}
/* Det en topptrener kan ha lært artene sine (foeMoves med q = 3): alt de tre vanlige lærerne kan lære arten. */
function tutFoe(id, lv) {
  const T = tutData(), l = T.foe[id] || (T.foe[id] = tutList('power').concat(tutList('elem'), tutList('tact')).filter(x => tutCan(id, x)));
  /* En motstander på lavt nivå har ikke de største angrepene ennå: de dyreste (1 500) fra nivå TUTLV[1], de midterste (800) fra TUTLV[0]. */
  return lv == null || lv >= TUTLV[1] ? l : l.filter(x => tutBase(x) <= (lv >= TUTLV[0] ? 800 : 400));
}
/* EGG-ANGREP. lineRoot (game.js) = første form i utviklingslinja. eggMove trekker ett for den som klekkes (−1 = linja har ingen). */
const eggPool = id => (window.EGGMV && EGGMV[lineRoot(id)]) || [];
function eggMove(id) { const l = eggPool(id); return l.length ? l[rnd(l.length)] : -1; }
function eggGive(m) { const x = eggMove(m.id); if (x < 0) return -1; m.em = [x]; if (!m.mv.includes(x)) { if (m.mv.length < 4) m.mv.push(x); else m.mv[0] = x; } return x; }
/* Arvingen når m forlater deg: en annen i samme linje som mangler angrepet. Helst en på laget, så den med høyest nivå. */
function eggHeir(m) {
  if (!m || !(m.em || []).length) return null;
  const r = lineRoot(m.id), l = S.mons.filter(o => o !== m && lineRoot(o.id) === r && m.em.some(x => !(o.em || []).includes(x)));
  return l.sort((a, b) => (S.party.includes(b.u) - S.party.includes(a.u)) || b.lv - a.lv || a.u - b.u)[0] || null;
}
function eggPass(m) { const h = eggHeir(m); if (!h) return null; const mv = m.em.filter(x => !(h.em || []).includes(x)); h.em = (h.em || []).concat(mv); return { to: h, mv }; }
const dkMoves = () => legSet(150, 1);
/* Den mørke tar plassen til en Mewtwo du eier: det er den samme Pokémonen (nivå, XP, kallenavn og det den holder står), men mørk, og alltid med de
   beste verdiene: IV 31 i alt, naturen Timid (DKNAT) og EV fullt ut i Sp. Atk og Speed (DKEV). Angrepene blir de fire den mørke bruker. */
const DKNAT = 10, DKEV = [6, 0, 0, 252, 0, 252];
/* Mewtwoen den mørke tar plassen til: den vanlige på høyest nivå. En shiny Mewtwo røres aldri (da kommer den mørke som egen Pokémon). */
const dkTarget = () => S.mons.filter(m => m.id === 150 && !m.sh).sort((a, b) => b.lv - a.lv)[0] || null;
function darkTake(m) {
  m.sh = 2; m.iv = [31, 31, 31, 31, 31, 31]; m.nat = DKNAT; m.ev = DKEV.slice(); delete m.ht;
  const mv = dkMoves(); if (mv) m.mv = mv.slice();
  return m;
}
/* Settet fra nivålista, slik alle raid var før steg 1b.4. Nå bare for Mewtwo i demoen (der den har vanlig HP, så en kommer fram til forvandlingen),
   og som reserve hvis et sett skulle mangle. */
function legLevelMoves(id, lv) {
  /* Og den bygger seg ikke opp med Cosmic Power, Calm Mind og lignende: den angriper. */
  const ok = x => { const m = MOVES[x]; return !SELFKO.has(m[0]) && !(m[4] === 0 && m[17] === 1 && m[12].length); }, mv = foeMoves(id, lv, 2).filter(ok);
  for (const x of movesAt(id, lv + 8).filter(x => ok(x) && !DEADMV.has(x) && MOVES[x][4] > 0).sort((a, b) => (MOVES[b][2] || 0) - (MOVES[a][2] || 0))) { if (mv.length >= 4) break; if (!mv.includes(x)) mv.push(x); }
  return mv.length ? mv : defaultMoves(id, lv);
}
/* Settet i raid som angrepsnumre: { fx: de faste (signaturen først), pool: utvalget, u: nytteangrepet (−1 = Mew: etter laget), n: hvor mange som velges }. */
const _rs = {};
function raidSetOf(id, dk) {
  const k = dk ? 'dk' : id; if (_rs[k] !== undefined) return _rs[k];
  const s = dk ? DKRAID : RAIDSET[id]; if (!s) return (_rs[k] = null);
  const [a, b, c] = s.split('/'), l = x => x ? x.split('|').map(mvIx) : [], fx = l(a), pool = l(b), u = c ? mvIx(c) : -1;
  return (_rs[k] = fx.length && fx.concat(pool).every(i => i >= 0) && !(c && u < 0) ? { fx, pool, u, n: Math.max(0, 5 - fx.length) } : null);
}
/* VALGET MOT LAGET (steg 7.0): de n i utvalget som, sammen med de faste, slår hardest mot flest av dine: for hver av dine det hardeste slaget bossen kan gi,
   i andel av HP-en (høyst ett helt slag), lagt sammen. En som har Mega-stein og kan bruke den, teller halvt i hver form. Har du Intimidate på laget, teller
   fysiske angrep 0,8. boss = malen raidBattle bygger (nivå, form, IV og EV). Likt lag gir likt valg, så det kan leses. */
function raidPicks(boss, fx, pool, n, party) {
  if (!n) return [];
  if (!party || !party.length || pool.length <= n) return pool.slice(0, n);
  const forms = [];
  for (const m of party) { const mg = m.ms && megaOpts(m.id).includes(m.ms) && (S.ring || isLeg(m.id)) ? m.ms : 0; forms.push([m, mg ? 0.5 : 1]); if (mg) forms.push([Object.assign({}, m, { mega: mg }), 0.5]); }
  const B1 = mkBattle(forms.map(x => x[0]), [Object.assign({}, boss, { mv: fx.concat(pool) })], { n: '', wild: 1, skill: 1 }, {}), u = B1.foe[0];
  const im = B1.me.some(t => ab(t) === 'intimidate') ? 0.8 : 1, H = {};
  for (const i of fx.concat(pool)) { const m = MOVES[i]; if (m[4] > 0) H[i] = B1.me.map(t => Math.min(1, estDmg(B1, u, t, m) * (m[4] === 1 ? im : 1) / Math.max(1, t.max))); }
  const base = B1.me.map((t, j) => fx.reduce((x, i) => H[i] && H[i][j] > x ? H[i][j] : x, 0));
  let best = -1, pick = pool.slice(0, n);
  (function rec(st, from) {
    if (st.length === n) { let s = 0; forms.forEach((f, j) => { let x = base[j]; for (const i of st) if (H[i] && H[i][j] > x) x = H[i][j]; s += f[1] * x; }); if (s > best + 1e-9) { best = s; pick = st.slice(); } return; }
    for (let q = from; q < pool.length; q++) { st.push(pool[q]); rec(st, q + 1); st.pop(); }
  })([], 0);
  return pick;
}
/* Angrepene i et raid: de seks (RAIDSET, valgt mot laget ditt), ellers settet til arten (LEGSET). boss = malen raidBattle bygger (til valget). */
function raidMoves(id, lv, dk, party, boss) {
  const R = raidSetOf(id, dk);
  if (R) {
    const b = boss || { id, lv, iv: [31, 31, 31, 31, 31, 31], ev: [0, 0, 0, 0, 0, 0], nat: 0, mega: dk ? 0 : defForm(id), sh: dk ? 2 : 0, mv: [] }, p = party || [];
    const u = R.u >= 0 ? R.u : mvIx(MEWTAC[p.filter(m => { const st = statsOf(m); return st[1] > st[3]; }).length * 2 > p.length ? 0 : 1]);
    return R.fx.concat(raidPicks(b, R.fx, R.pool, R.n, party), u >= 0 ? [u] : []);
  }
  return (id === 151 && !dk && party && party.length ? mewSet(party) : null) || legSet(id, dk) || legLevelMoves(id, lv);
}
/* Det raidkortet sier om angrepene (andre forsøk, når den er kjent). */
const ORDW = ['', 'first', 'second', 'third', 'fourth', 'fifth', 'sixth'];
function raidSetTxt(id, dk) {
  const R = raidSetOf(id, dk); if (!R) return '';
  const nm = i => MOVES[i][0], list = a => a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1], sig = nm(R.fx[0]);
  return `<b>Six moves.</b> ${list(R.fx.map(nm))}, ${NUMW[R.n] || R.n} of ${list(R.pool.map(nm))} (it picks them against your team), and ${R.u >= 0 ? nm(R.u) : 'Will-O-Wisp or Thunder Wave'}. After every ${ORDW[SIGEV] || SIGEV + 'th'} turn it gathers power for <b>${sig}</b> and says so: the next turn ${sig} hits half again as hard and cannot miss.`;
}
/* demo = arten som skal prøves i demoen (gir ingenting), eller 'dk' for Dark Mewtwo. Ellers den som har vist seg. R0 = et pakke-raid (pa1, S.praid):
   kampen er den samme som i et raid, men B.pkr sier hvilket, og finishPraid gjør den ferdig. B.pkb = bossen raidet kom fra (cg1: Cynthia eller Ghetsis). */
function raidBattle(lead, demo, R0) {
  const R = R0 ? R0 : demo === 'dk' ? { id: 150, dk: 1, lv: raidLvFor(5), hx: raidHx(5) } : demo ? { id: demo, lv: raidLvFor(LEG[demo].t), hx: raidHx(LEG[demo].t) } : S.raid, L = raidInfo(R), party = S.party.map(monBy).filter(Boolean);
  party.sort((a, b) => (b.u === lead) - (a.u === lead));
  /* Hvem som venter, er hemmelig til filmen har gått: fra første forsøk er den kjent (R.seen), og kortet viser den. */
  if (!demo && !R0 && S.raid && !S.raid.seen) { S.raid.seen = 1; save(); }
  /* Vanskelighetsgraden senker nivået og HP-en til den legendariske (Hard = som før), men nivået står aldri under laget (raidFoeLv, gulvet fra v90). */
  const RN = demo ? R : raidNow(R), dd = diff(), lv = raidFoeLv(RN), e = Math.round((R.dk ? 85 : 60) * dd.ev), foe = { id: R.id, lv, sh: R.dk ? 2 : R.sh ? 1 : 0, g: rollG(R.id), mega: R.id === DEOXYS ? DEOXA : defForm(R.id), ms: raidMega(R), iv: [31, 31, 31, 31, 31, 31].map(v => Math.round(v * (0.5 + dd.iv / 2))), ev: [e, e, e, e, e, e], nat: 0, mv: null, drive: R.id === 649 ? driveFor(party) : null };
  if (!demo) foe.xl = raidXl(R) + (R.ev || typeof goldRaidXl !== 'function' ? 0 : goldRaidXl(party, lv));   /* st2b: ekstranivåer etter gullkraften */
  foe.mv = demo === 150 ? legLevelMoves(150, lv) : raidMoves(R.id, lv, R.dk, party, foe);
  if (R.id === 646 && !R.dk && demo !== 150 && RAIDMK[646]) { const k = kyuPick(foe, party); if (k) { foe.mega = k; kyuForm(foe, MEGA[k - 1][1] === 'Black'); foe.kyu = k; } }   /* stor1 */
  const B = mkBattle(demo ? party : party.map(evSrc), [foe], legTr(R.id, R.dk), { mode: demo ? 'lab' : 'raid', raid: 1, st: TCL.supreme, k: 'legend', rd: 0, n: 0, lap: 0, ti: 0, bag: bagN(), xm: 3 * dd.xp * ngMult(), sm: 1, dc: dd.coin, boost: { mode: '', m: 1, xp: 1 } });
  B.tr.skill = dd.sk; if (demo) labMega(B); else evApply(B);
  /* Steg 7.0: signaturen den varsler (sigCheck i battle.js), og to handlinger i raseriet på Hard (bigAgain). */
  { const rs = demo === 150 ? null : raidSetOf(R.id, R.dk); if (rs) B.tr.sigm = rs.fx[0]; B.rage2 = RAGE2 && (S.diff == null ? 2 : S.diff) === 2 ? 1 : 0; }
  /* stor1: Kyurem i form: en signatur som var Glaciate, er blitt Freeze Shock eller Ice Burn (raidet har Blizzard, som står). */
  if (foe.kyu && B.tr.sigm != null && MOVES[B.tr.sigm] && KYUSIG.includes(MOVES[B.tr.sigm][0])) { const n = MEGA[foe.kyu - 1][1] === 'Black' ? 'Freeze Shock' : 'Ice Burn'; B.tr.sigm = MOVES.findIndex(m => m[0] === n); }
  if (R0) { B.pkr = R0.k; if (R0.by) B.pkb = R0.by; }
  /* I demoen har Mewtwo vanlig HP (ikke raid-HP), så en kommer fram til forvandlingen: det er den demoen er til for. */
  const f = B.foe[0], big = demo === 150 ? 1 : RAIDHP[L.t - 1] * (R.ev ? 1 : R.dk ? dd.rdk : dd.rhp) * (R.dk ? 1 : (RN.hx || 1) * raidX(R.id)[0] * (RAIDMK[R.id] && RAIDMHP[R.id] || 1)) * (demo || R.ev || typeof goldRaidM !== 'function' ? 1 : goldRaidM(party, R.id)); f.max = f.hp = Math.round(f.max * big);   /* st2b: Arceus får mer HP */ f.big = big; if (R.dk) f.short = 'S.Mewtwo';   /* sm24: Shadow Mewtwo i HP-boksen (åtte tegn som før) */
  return B;
}
/* RAIDKARAKTER OG KISTER (bel3): raidGrade gir karakteren (g 0–3 = C, B, A, S) og kriteriene, raidChests de ni kistene (stokket), S.rch = { g, n (valg),
   c (kistene), o (åpnet), id, at, cr (kriteriene), tn (rundene), md (medianen) }. rchPick åpner en kiste og gir innholdet. */
const RAIDMED = [10, 12, 11, 16, 12], RCHL = ['C', 'B', 'A', 'S'];
function raidGrade(B) {
  const t = B.tr.dk ? 5 : Math.max(1, Math.min(5, (B.tr.lt | 0) || 1)), med = RAIDMED[t - 1], nf = B.me.every(x => x.hp > 0), nb = (B.bag | 0) >= bagN(), fast = (B.turn | 0) < med;
  return { g: !nf ? 0 : !nb ? 1 : !fast ? 2 : 3, t, nf, nb, fast, tn: B.turn | 0, med };
}
function raidChests(F, t) {
  const big = t === 2 || t >= 4, c = [['coins', 0.6 * F], ['coins', 0.8 * F], ['coins', F], ['coins', 1.6 * F], ['candy', 2 + t], ['mint', 1], ['gcap', 1], ['pack', 1], big ? ['master', 1] : ['coins', 1.2 * F]].map(([k, n]) => ({ k, n: Math.max(1, Math.round(n)) }));
  for (let i = c.length - 1; i > 0; i--) { const j = rnd(i + 1), x = c[i]; c[i] = c[j]; c[j] = x; }
  return c;
}
const rchLeft = () => { const C = S.rch; return C && Array.isArray(C.c) ? Math.max(0, (C.n | 0) - (C.o || []).length) : 0; };
function rchGive(x) { if (!x) return; if (x.k === 'coins') S.coins += x.n; else if (x.k === 'pack') { S.fpk = S.fpk || {}; S.fpk.div = (S.fpk.div || 0) + x.n; } else S.items[x.k] = (S.items[x.k] || 0) + x.n; }
function rchPick(i) { const C = S.rch; if (!C || !rchLeft() || !(i >= 0 && i < C.c.length) || C.o.includes(i)) return null; C.o.push(i); rchGive(C.c[i]); save(); return C.c[i]; }
/* Valg som står igjen fra raidet før, åpnes av seg selv (tilfeldige kister) når et nytt er vunnet, så ingenting går tapt. */
function rchFlush() { const C = S.rch; if (!C || !Array.isArray(C.c)) { S.rch = null; return; } C.o = C.o || []; while (rchLeft()) { const free = C.c.map((_, i) => i).filter(i => !C.o.includes(i)); if (!free.length) break; const i = free[rnd(free.length)]; C.o.push(i); rchGive(C.c[i]); } S.rch = null; }
function finishRaid(B) {
  if (B.uxc && S.raid && S.raid.id === 480 && B.over !== 'win') S.raid.uxm = B.uxc.p >= B.uxc.s ? 'p' : 's';   /* stor5: Uxie husker det du slo mest med */
  const win = B.over === 'win', id = B.tr.leg, R = S.raid, nm = B.tr.n, t = B.tr.lt, res = { mode: 'raid', win, ups: [], items: [], encs: [], coins: 0, trade: null, perks: [], note: '', kind: 'legend', leg: id };
  if (win) {
    grantXp(B, res); achInit().rw++; recCheck('raid:' + id + (B.tr.dk ? 'd' : ''), B.turn, res, 1);
    const full = Math.round(RAIDCOIN[t - 1] * (B.dc || 1) * evCoin() * ngMult() * pgCm()), chs = !!(R && !R.ev);   /* bel3: halvparten nå, resten i kistene */
    res.coins = chs ? Math.round(full / 2) : full; S.coins += res.coins; evPerk(res);
    if (chs) { rchFlush(); const G = raidGrade(B); S.rch = { g: G.g, n: G.g + 1, c: raidChests(full, G.t), o: [], id: B.tr.dk ? 150 : id, at: dayKey(), cr: [G.nf ? 1 : 0, G.nb ? 1 : 0, G.fast ? 1 : 0], tn: G.tn, md: G.med }; res.rch = G.g + 1; }
    const c = ngCandy(RAIDCANDY[t - 1]); S.items.candy = (S.items.candy || 0) + c; res.items.push(`${c} × Rare Candy`);
    if (t >= 2) { const n = t >= 4 ? 3 : 1; S.items.ultra = (S.items.ultra || 0) + n + 1; res.items.push(`${n + 1} × Ultra Ball`); }
    if (t >= 4) giveCharm(res);
    /* Mega: en vanlig stein fra de store (noen ganger fra de vanlige legendariske), og den legendariskes egen stein første gang den slås. */
    if (t >= 2 || Math.random() < 0.25) { S.items.mstone = (S.items.mstone || 0) + 1; res.items.push('1 × Mega Stone'); }
    /* Plata til typen den legendariske har (den mørke: Dread Plate; de av Normal-type, som Arceus: en tilfeldig). */
    { const ty = B.tr.dk ? 16 : D(id)[1], pk = 'p' + (ty > 0 ? ty : 1 + rnd(17)); S.items[pk] = (S.items[pk] || 0) + 1; res.items.push(HELD[pk].n); }
    if (megaOpts(id).length && !hasStone(id)) { (S.lst || (S.lst = {}))[id] = 1; res.items.push(legStone(id).replace(/^the /, '')); res.perks.push(`You found ${legStone(id)}. Every ${D(id)[0]} you own can now ${id === 382 || id === 383 ? 'revert to its primal form' : 'Mega Evolve'} in battle${S.ring ? '' : ', once you have the Mega Ring'}.`); }
    if (id === 150 && !B.tr.dk && R && !hasDark() && Math.random() < divShadow()) {
      /* Mewtwo er din med en gang, og skyggen reiser seg ALLTID: runde to, mot Dark Mewtwo, med nye forsøk. Har du en Mewtwo fra før, får du ikke en
         til – unntatt når den du slo er shiny og du ikke har en shiny: den får du. mu = Mewtwoen den mørke tar plassen til hvis du vinner (dkTarget:
         aldri en shiny). r1 husker belønningen til oppsummeringen etter runde to. res.mew = 1 når du fikk Mewtwo nå. */
      const regs = S.mons.filter(m => m.id === 150 && m.sh !== 2), give = !regs.length || (!!R.sh && !regs.some(m => m.sh === 1));
      if (give) raidCatch(150, 0, res, R.sh);
      const tg = dkTarget(), nc = res.cau && res.cau.c ? `, ${res.cau.c} coins for a new species` : '';
      S.raid = { id: 150, dk: 1, seen: 1, lv: raidLvFor(5), fl: raidFloor(), hx: +raidHx(5).toFixed(2), day: '', tries: 0, mu: tg ? tg.u : null, r1: `${res.coins.toLocaleString('en-US')} coins, ${res.items.join(', ')}${nc}` };
      res.dark = 1; res.mew = give ? 1 : 0; res.note = give ? 'Mewtwo is yours, but its shadow is not finished.' : 'Mewtwo is beaten, but its shadow is not.';
    } else if (B.tr.dk) {
      /* Den mørke tar plassen til Mewtwoen din (darkTake). Har du ingen lenger (eller bare en shiny, som aldri overskrives), kommer den som ny. */
      const mu = R && R.mu != null ? monBy(R.mu) : null, m0 = mu && mu.id === 150 && !mu.sh ? mu : dkTarget();
      if (m0) { darkTake(m0); res.cau = { u: m0.u, isNew: false, took: 1 }; res.note = 'Shadow Mewtwo has taken the place of your Mewtwo. It is yours.'; }
      else { darkTake(raidCatch(150, 1, res)); res.note = 'Shadow Mewtwo is yours.'; }
      S.raid = null;
      if (R && R.r1) res.perks.push(`Mewtwo gave its rewards before it changed: ${R.r1}.`);
    } else {
      raidCatch(id, 0, res, R && R.sh); raidGone(); res.note = `${nm} is yours.`;
    }
  } else if (R) {
    R.day = dayKey(); R.tries = (R.tries || 0) + 1;
    const pre = R.r1 && !R.told ? `Mewtwo's rewards are yours: ${R.r1}. ` : ''; R.told = 1;
    if (R.tries >= raidTries(R)) {
      raidGone();
      if (R.ev === 2) { S.items.candy = (S.items.candy || 0) + 2; res.items.push('2 × Rare Candy'); S.seen[386] = 1; (S.jx = S.jx || {}).r = 1; res.note = tl('That was {name}. You never had a chance, and that was the point: now you know what is out there. Train your team, and the next legendary Pokémon will be a fair fight. It comes in a few days.', { name: nm }); }
      else if (R.ev) res.note = `${nm} was never going to fall today, and that is how it was meant to be. It has moved on. Train your team: legendary Pokémon will show themselves again.`;
      else if (R.dk) res.note = `${pre}The shadow lets go and Shadow Mewtwo is gone. Mewtwo stays with you. Beat a Mewtwo again, and the shadow will rise once more.`;
      else res.note = `${nm} has moved on. Another legendary Pokémon will show itself in time.`;
    } else res.note = `${pre}${nm} stays where it is. You have one more attempt, tomorrow${R.dk ? '' : ', and now you know who is waiting'}.`;
  }
  save(); return res;
}
/* PAKKE-RAIDET (pa1): forsøket brukes i det kampen starter (startBattle kaller dette før liveBegin, etter at klokka og en kamp på en annen enhet er
   sjekket). Raidet tas ut av lista og følger med kampen (B.pkd), så en kamp som fortsetter etter at appen ble lukket, kan gjøres ferdig, og en som
   ikke kan hentes tilbake, teller som tapt uten å røre noe annet (liveLoss). */
function praidUse(B) {
  if (!B || !B.pkr) return;
  const i = (S.praid || []).findIndex(r => r.k === B.pkr); if (i >= 0) B.pkd = S.praid.splice(i, 1)[0];
  save();
}
/* Pakke-raidet er over. Seier: den legendariske er din (raidCatch, med mynter for en ny art som i et raid), og laget får XP. Tap: den er borte (ett
   forsøk). Ingen mynter eller gjenstander som i et vanlig raid, ingen skygge etter Mewtwo, og det vanlige raidet (S.raid) røres ikke.
   Et raid fra Cynthia eller Ghetsis (by, cg1) gjøres ferdig likt: res.pkb = navnet, så skjermene kaller det «Legendary raid». */
function finishPraid(B) {
  const win = B.over === 'win', id = B.tr.leg, P = B.pkd || praidBy(B.pkr) || {}, nm = B.tr.n, by = P.by || B.pkb || '', res = { mode: 'raid', pkr: 1, pkb: by, win, ups: [], items: [], encs: [], coins: 0, trade: null, perks: [], note: '', kind: 'legend', leg: id };
  const i = (S.praid || []).findIndex(r => r.k === B.pkr); if (i >= 0) S.praid.splice(i, 1);
  if (win) { grantXp(B, res); recCheck('raid:' + id, B.turn, res, 1); raidCatch(id, 0, res, P.sh != null ? P.sh : B.foe[0] && B.foe[0].sh === 1 ? 1 : 0); res.note = `${nm} is yours.`; }
  else res.note = by ? `${nm} is gone. A legendary from beating ${by} gives you one chance.` : `${nm} is gone. A legendary from a pack gives you one chance.`;
  save(); return res;
}
/* I demoen er Mewtwo hele historien: slår du den, reiser den seg som Dark Mewtwo (dark), akkurat som i et ekte raid. */
const finishLab = B => ({ mode: 'lab', win: B.over === 'win', ups: [], items: [], encs: [], coins: 0, trade: null, perks: [], note: '', kind: B.k, dark: B.over === 'win' && B.raid && B.tr && B.tr.leg === 150 && !B.tr.dk ? 1 : 0 });
/* ---------- GYM LEADER (v2, gd1, 15.12): DU FORSVARER TITTELEN (dev/steg7/v2/GYM_LEADER.md, Jazz 15.12) ----------
   Bak nøkkelen gd2 (localStorage fokusdex.gd2 = '1'; GD2 = 1 her gjør den til standard): et valg blant dagens moduser ('gym', som ekspedisjonen).
   Du velger en type og 3–6 Pokémon av typen fra boksen (høyst én legendarisk eller mytisk, og høyst én med Mega-stein), og alle står på nivå GDLV.
   Kamp 1–5 er trenere som vil ha merket (lagene på GDSZ), kamp 6 en hovedperson fra spillene (GDPRO). Merket kommer etter kamp 6, og så kan du
   fortsette i det uendelige: hver kamp litt sterkere (GDUP), hver sjette en ny hovedperson, og premiene i en ring på seks som vokser (GDRING).
   STYRKEN følger laget ditt («på ditt nivå»): utfordrernes arter trekkes rundt snittet av lagets vurdering (tp, facPow) + GDK[kamp][0] + GDPADJ[typen],
   med IV-ene regnet inn som i facMon, og GDTADJ[typen] ganger hvor mange av dem som har en type som slår din (motangrep). Tallene er stilt med botene
   (sim/gd.js; utgangspunktet var prototypen, steg7/v2/sim/kalib_ut.json). Ingen veske, friskt lag til hver kamp, og laget er låst i forsøket
   (run.team er kopier på nivå GDLV, tatt da forsøket startet). XP-en går til de ekte Pokémonene (u).
   S.gd = { b: { type: { r: runden, d: dagen, us: laget } }, best: { type: beste kamp vunnet }, run: null | { ty, team, tp, k: neste kamp, sc: hovedpersonene
   i forsøket, foe, d }, tries: { d, n }, lp: { type: forrige hovedperson }, teams: { type: siste lag } }. */
/* «Demo v2» (huben 15.12): Gym Leader er på som standard, med utfordrerne fra gd3; localStorage 'fokusdex.gd2' = '0' tar Gym Leader bort (gd2Set(0, true)). */
let GD2 = 0; try { GD2 = typeof localStorage !== 'undefined' && localStorage.getItem('fokusdex.gd2') !== '0' ? 1 : 0; } catch (_) {}
const gd2 = () => GD2;
function gd2Set(v, keep) { GD2 = v ? 1 : 0; if (keep) { try { localStorage.setItem('fokusdex.gd2', GD2 ? '1' : '0'); } catch (_) {} } return GD2; }
MODEN.gym = 'Gym Leader';
const GDLV = 50, GDN = 6, GDTRY = 2, GDSZ = [3, 4, 4, 5, 5, 6], GDEGG = 120, GDEGGSH = 0.1, GDSHM = 2, GDXP = 1.2, GDC5 = 0.04, GDC6 = 0.5, GDCB = 1, GDCE = 0.1, GDCUP = 1.1, GDLUP = 2;   /* gd2 */
/* Kamp 1–6: [vurdering mot lagets snitt, IV-grunnlag (facIvs), ferdighet, taktikk, motangrep (før GDTADJ), trente verdier (252 i de største)].
   Kamp 6 er hovedpersonen: IV minst GDIVF og én Mega. Videre: GDUP mer per kamp, trenerne GDTR under hovedpersonene. */
const GDK = [[-16, -1, 0.6, 0, 1, 0], [-12, 1, 0.66, 0.1, 1, 0], [-9, 3, 0.72, 0.2, 1, 0], [-6, 5, 0.8, 0.3, 2, 1], [-4, 7, 0.86, 0.4, 2, 1], [0, 8, 0.96, 0.8, 3, 2]];
let GDUP = 1.5, GDTR = 3, GDIVF = 20;
/* Innstillingen per type (prototypen, kalibrert mot den vanlige boten 15.12 natt, og så stilt mot den flinke): motangrepene ganges med GDTADJ, og
   vurderingen flyttes med GDPADJ. Bug, Grass, Fighting og Ice tåler nesten ingen motangrep; Normal, Flying, Ground og Dragon trenger flere. */
const GDTADJ = { bug: 0, grass: 0.16, fighting: 0.06, rock: 0.21, ice: 0.1, fairy: 0.21, ghost: 0.68, steel: 0.9, electric: 0.58, dark: 0.58, psychic: 1.3, water: 1.3, poison: 1.43, fire: 1.13, ground: 2.5, normal: 2.5, flying: 2.5, dragon: 2.5 };
const GDPADJ = { normal: 8, fighting: -7, flying: 9, poison: 2, ground: 9, rock: -6, bug: -8, ghost: 0, steel: 0, fire: 1, water: 2, grass: -6, electric: -2, psychic: 3, ice: -8, dragon: 5, dark: -2, fairy: -5 };
/* Nivået til hovedpersonen per type (GDPL, −2 til +2), stilt med botene: vurderingen alene flytter lite, for det er esset, Megaen, treningen og hjernen
   som avgjør (gd_kalib, 15.12). −2: esset er en starter som ikke slår typen din, ingen Mega, trent i én verdi, IV minst 12 og en enklere hjerne.
   −1: esset slår ikke typen din, IV minst 16 og en enklere hjerne. 0: som beskrevet. +1: IV minst 24 og en motangrep til. +2: i tillegg en legendarisk fra regionen (GDLEGR).
   +3 og +4: i tillegg står hovedpersonen på nivå 53 og 56 (GDLVP per trinn), for mot de sterkeste lagene (legendariske og Mega på 50) rekker ikke artene og treningen alene. */
const GDPL = { normal: 2, fighting: 0, flying: 4, poison: -2, ground: 3, rock: 0, bug: -1, ghost: -1, steel: -1, fire: 2, water: 2, grass: -1, electric: 1, psychic: 3, ice: -2, dragon: 4, dark: 0, fairy: -2 };
/* «På ditt nivå»: GDPL er stilt med laget til Jazz (snittet GDTP per type, 15.12). Et lag som er sterkere eller svakere enn det, flytter nivået ett trinn per
   GDTPS i snittet, så en venn med et svakere Flying-lag ikke møter det Jazz sitt lag med Lugia og Mega Gyarados møter. */
const GDTP = { normal: 76.3, fighting: 67.2, flying: 79, poison: 63.5, ground: 73.5, rock: 68.5, bug: 65.3, ghost: 67.7, steel: 67.2, fire: 69.8, water: 73.8, grass: 60.8, electric: 70.5, psychic: 72.3, ice: 61.8, dragon: 84, dark: 70.8, fairy: 62.7 }, GDTPS = 3;
const gdPl = (ty, tp) => { const n = TYPES[ty]; return Math.max(-2, Math.min(4, (GDPL[n] | 0) + (tp != null && GDTP[n] != null ? Math.round((tp - GDTP[n]) / GDTPS) : 0))); };
const GDLVP = 3, GDLEGR = [null, [144, 145, 146], [243, 244, 245], [377, 378, 379, 380, 381], [480, 481, 482, 485, 486, 488], [638, 639, 640, 641, 642, 645]];
/* Hovedpersonene (kamp 6, 12, 18 …): [navn, bilde i pakken, region (REG), egne arter som alltid er med]. Startene i regionen står i GDSTART:
   den som slår typen din, er esset (ellers den sterkeste). Calem og Serena (generasjon 6) finnes ikke i pakken. */
const GDPRO = [['Red', 'red', 1, [25]], ['Leaf', 'leaf', 1, []], ['Ethan', 'ethan', 2, []], ['Lyra', 'lyra', 2, []], ['Brendan', 'brendan', 3, []], ['May', 'may', 3, []],
  ['Lucas', 'lucas', 4, []], ['Dawn', 'dawn', 4, []], ['Hilbert', 'hilbert', 5, []], ['Hilda', 'hilda', 5, []], ['Nate', 'nate', 5, []], ['Rosa', 'rosa', 5, []]];
const GDSTART = [null, [3, 6, 9], [154, 157, 160], [254, 257, 260], [389, 392, 395], [497, 500, 503]];
/* gd2 (Jazz 15.12): PAKKENE fra kamp 6 (bosskampen) og hver seier etter, bedre for hver: GDPK[kamp − GDN] = [pakken, antall], den siste gjelder videre.
   De ligger i S.fpk som pakkene fra Nightfall. MYNTENE: kamp 1–5 GDC5 av kveldspremien hver, kamp 6 GDC6, og GDCB i tillegg for et nytt merke; videre GDCE,
   som stiger GDCUP per kamp. VANSKELIGHETEN etter merket stiger GDLUP nivåer per kamp (52, 54, 56 …), med IV, trening, taktikk og flere motangrep, så rekka
   tar slutt av seg selv (gdSpec). Ringen av gjenstander fra gd1 (Rare Candy, Mint, Gold Bottle Cap, røkelse, Mega Stone, Master Ball) er tatt ut. */
const GDPK = [['div', 1], ['fbr', 1], ['lux', 1], ['lux', 2], ['crown', 1], ['crown', 1], ['crown', 2]];
const gdSt = () => S.gd || (S.gd = { b: {}, best: {}, run: null, tries: null });
const gdTys = id => [D(id)[1], D(id)[2]].filter(t => t >= 0);
const gdOfTy = (m, ty) => !!m && gdTys(m.id).includes(ty);
const gdPw = id => facPow(id) || Math.round(bstSum(id) / 8);
const gdDay = () => S.lad.day || dayKey();
const gdFails = () => { const t = gdSt().tries; return t && t.d === gdDay() ? t.n : 0; };
const gdLeft = () => Math.max(0, GDTRY - gdFails());
const gdOn = () => !!gd2() && modeOn('gym');
const gdOpen = () => gdOn() && !dayShut() && (!!gdSt().run || gdLeft() > 0);
/* gdwk: krokene uka spør etter (ukaGym, ukaPlay): onsdag og søndag er Gym Leader når modusen finnes. På globalThis, så testene kan bytte dem ut. */
if (typeof globalThis !== 'undefined') { if (typeof globalThis.gymOn !== 'function') globalThis.gymOn = () => !!gd2(); if (typeof globalThis.gymOpen !== 'function') globalThis.gymOpen = () => typeof gd2 === 'function' && gd2() ? gdOpen() : modeOn('gym'); }
const gdBadges = () => Object.keys(gdSt().b).length;
const gdBeats = T => TYPES.map((x, a) => a).filter(a => CH[a][T] === 2);
/* Laget: 3–6 ulike Pokémon av typen, høyst én legendarisk eller mytisk, og høyst én med Mega-stein. '' når laget holder, ellers hvorfor ikke. */
function gdWhy(ty, us) {
  const ms = (us || []).map(monBy);
  if (ms.some(m => !m)) return 'One of them is not in your box any more.';
  if (ms.length < 3) return 'Pick at least 3.';
  if (ms.length > 6) return 'Six at most.';
  if (new Set(us).size !== us.length) return 'Each one only once.';
  if (ms.some(m => !gdOfTy(m, ty))) return `All must be ${TYN[ty]} type.`;
  if (ms.filter(m => isLeg(m.id)).length > 1) return 'One legendary at most.';
  if (ms.filter(m => m.ms).length > 1) return 'One Mega at most.';
  return '';
}
/* Kopien som kjemper: den ekte Pokémonen på nivå GDLV (u står, så XP-en finner veien hjem). */
const gdCopy = m => { const x = JSON.parse(JSON.stringify(m)); x.lv = GDLV; x.xp = xpAt(GDLV); if (!x.mv || !x.mv.length) x.mv = defaultMoves(x.id, GDLV); delete x.mega; return x; };
/* Forslaget (knappen «Suggest» og simene): de sterkeste av typen i boksen etter vurderingen (en Mega teller litt ekstra), innenfor reglene. */
function gdBest(ty, n) {
  const best = new Map();
  for (const m of S.mons) { if (!gdOfTy(m, ty)) continue; const o = best.get(m.id), s = (m.iv || []).reduce((a, b) => a + b, 0) + (m.ms ? 200 : 0); if (!o || s > o.s) best.set(m.id, { m, s }); }
  const c = [...best.values()].map(x => x.m).sort((a, b) => (gdPw(b.id) + (b.ms ? 6 : 0)) - (gdPw(a.id) + (a.ms ? 6 : 0)));
  const out = []; let leg = 0, mg = 0;
  for (const m of c) { if (out.length >= (n || 6)) break; if (isLeg(m.id)) { if (leg) continue; leg++; } if (m.ms) { if (mg) continue; mg++; } out.push(m.u); }
  return out;
}
/* Et nytt forsøk i typen ty med laget us (u-ene). */
function gdStart(ty, us) {
  const G = gdSt(); if (gdWhy(ty, us) || G.run) return false;
  const team = us.map(monBy).map(gdCopy), tp = team.reduce((a, m) => a + gdPw(m.id), 0) / team.length;
  G.run = { ty, team, tp: Math.round(tp * 10) / 10, k: 1, sc: [], foe: null, d: gdDay(), lk: gdDay() };   /* gd2: lk = låsen */
  if (typeof gd3 === 'function' && gd3() && G.cp && G.cp[ty]) { if (G.cp[ty] === gdDay()) { G.run.k = GDN; G.run.cp = 1; } delete G.cp[ty]; }   /* gd3: forsøket samme dag starter ved sjekkpunktet; neste Gym-dag starter fra kamp 1 */
  (G.teams || (G.teams = {}))[ty] = us.slice(); save(); return true;
}
/* Kamp k: { k, pro (hovedperson), n (antall), off, ivb, ivf (IV minst), sk, iq, cn (motangrep før GDTADJ), evn (trente verdier), mg (Mega), lv (nivå) }.
   ty og tp (typen og lagets snitt) gir nivået til hovedpersonen (gdPl). gd2: etter merket står alle GDLUP nivåer høyere per kamp, med mer IV, full trening i to
   verdier, bedre taktikk og flere motangrep, og fra kamp 9 en Mega. Trinnene +3 og +4 (nivået) gjelder også trenerne etter merket. */
function gdSpec(k, ty, tp) {
  const pro = k % GDN === 0, g = Math.max(0, k - GDN), pl = ty != null ? gdPl(ty, tp) : 0;
  let o;
  if (k <= GDN) { const q = GDK[k - 1]; o = { k, pro, n: GDSZ[k - 1], off: q[0], ivb: q[1], ivf: pro ? GDIVF : 0, sk: q[2], iq: q[3], cn: q[4], evn: q[5], mg: pro ? 1 : 0 }; }
  else { const q = GDK[GDN - 1]; o = { k, pro, n: 6, off: q[0] + GDUP * g - (pro ? 0 : GDTR), ivb: q[1], ivf: Math.min(31, GDIVF + 2 * g - (pro ? 0 : 2)), sk: 0.96, iq: Math.min(1, 0.8 + 0.04 * g), cn: q[4] + Math.min(3, g >> 1) - (pro ? 0 : 1), evn: 2, mg: pro || g >= 3 ? 1 : 0, lv: GDLV + GDLUP * g }; }
  if (pro && pl) { o.pl = pl; o.ivf = Math.max(0, Math.min(31, o.ivf + 4 * pl)); o.aceC = pl >= 0 ? 1 : 0; if (pl < 0) { o.sk = Math.min(o.sk, 0.9); o.iq = Math.min(o.iq, 0.6); } if (pl <= -2) { o.mg = 0; o.evn = 1; } if (pl >= 1) o.cn += 1; if (pl >= 2) o.leg = 1; }
  if (pl >= 3 && (pro || g > 0)) o.lv = (o.lv || GDLV) + GDLVP * (pl - 2);
  return o;
}
/* En art til utfordreren: vurderingen nær c (vinduet vider seg ut til minst fire passer), bare typene i bt (motangrep) og regionen reg når de er gitt. */
function gdMon(c, ivb, used, bt, reg) {
  const lo = reg ? REG[reg].a : 1, hi = reg ? REG[reg].b : 649;
  for (let h = FACPH[1]; h <= 60; h += 8) {
    const pool = []; let tot = 0;
    for (let id = lo; id <= hi; id++) { if (!facFit(id) || used.has(id) || (bt && !gdTys(id).some(t => bt.includes(t)))) continue; const d = Math.abs(facPow(id) - c); if (d > h) continue; const w = 0.5 + 0.5 * (1 - d / h); pool.push([id, w]); tot += w; }
    if (pool.length < 4) continue;
    let x = Math.random() * tot, id = pool[pool.length - 1][0]; for (const [i, w] of pool) { x -= w; if (x <= 0) { id = i; break; } }
    used.add(id); return facSet({ id, lv: GDLV, sh: 0, iv: facIvs(ivb), ev: [0, 0, 0, 0, 0, 0], nat: rnd(25) }, 0);
  }
  return reg ? gdMon(c, ivb, used, bt, 0) : bt ? gdMon(c, ivb, used, null, 0) : facMon(4, used, 3);
}
const gdEv = (m, e) => { const o = BST[m.id - 1].map((b, i) => [b, i]).sort((a, b) => b[0] - a[0]); m.ev = [0, 0, 0, 0, 0, 0]; for (let q = 0; q < e; q++) m.ev[o[q][1]] = 252; return m; };
/* Hovedpersonen: ikke den samme som sist i typen, og ikke en som alt er møtt i forsøket. */
function gdProPick(R) {
  const G = gdSt(), last = (G.lp || {})[R.ty], all = GDPRO.map((p, i) => i), l = all.filter(i => !(R.sc || []).includes(i) && i !== last), a = l.length ? l : all.filter(i => i !== last);
  return a[rnd(a.length)];
}
/* gd3 (GYM_UTFORDRERE.md, huben 15.12): utfordrerne i Gym Leader, bak nøkkelen gd3 (virker bare med gd2; localStorage fokusdex.gd3 = '1' eller GD3V = 1).
   Med gd3 av er lagene og settene som i gd2 med samme frø (gdFoe går rett til gd3Foe bare når gd3() er på).
   P1  motangrepene har tak (GD3CAP i kamp 1–6, GD3CAPX etter merket, esset medregnet), og resten trekkes uten typene som slår deg;
       hukommelse: S.gd.fsn[type] = de siste GD3MEM artene du har møtt i typen (på tvers av forsøk og dager) veier GD3MW; ingen art fra de to forrige
       kampene, og ingen art mer enn to ganger i kamp 1–6; egne konstanter (GD3PH, GD3IVP), og et videre vindu i stedet for facMon (Gym skriver aldri S.fac.fsn).
   P2  klassen trekkes først, og minst halve laget har klassens typer (TCLASS/TACE); taket på motangrep går foran. Kamp 1–2 alle klassene, fra kamp 3
       de fra Hiker og opp; samme navn kommer ikke igjen innenfor GD3NAME kamper. Klasser med en type som slår gymtypen kommer oftere.
   P3  settene bygges med Gym sin egen historikk (S.gd.rh byttes inn for S.fac.rh mens settene bygges), og på nytt uten historikk når beste STAB er under
       80 % av artens beste (gd3Stab); naturen følger settet (facNat) og EV-ene går til
       angrepsverdien settet bruker, pluss Speed for de raske eller HP for de trege.
   P4  etter merket: nivå 50 til og med kamp GD3LV9, så høyst +1 per kamp (bare hovedpersonene har trinnene +3/+6); vurderingen stiger GD3UP per kamp,
       og fra kamp 7 har de gjenstander etter rollen (høyst én Focus Sash).
   P5  hovedpersonen: regionen trekkes først, så hovedpersonen; esset er starteren som slår typen din (ellers en tilfeldig starter fra regionen); resten
       fra regionen (vinduet vider seg ut der før noe annet); en Mega fra regionen når den skal ha en; artene minst like sterke som i kamp 5.
   P6  utfordrerne stiller med høyst ett mer enn deg; premien faller aldri fra én kamp til den neste (gd3Prize). */
let GD3 = typeof GD3V !== 'undefined' ? GD3V : 1; try { if (typeof GD3V === 'undefined' && typeof localStorage !== 'undefined' && localStorage.getItem('fokusdex.gd3') === '0') GD3 = 0; } catch (_) {}   /* gd3on (Jazz 15.12 «1. ja»): standard; fokusdex.gd3 = '0' gir utfordrerne fra gd2 */
const gd3 = () => !!GD3 && !!gd2();
function gd3Set(v, keep) { GD3 = v ? 1 : 0; if (keep) { try { if (GD3) localStorage.removeItem('fokusdex.gd3'); else localStorage.setItem('fokusdex.gd3', '0'); } catch (_) {} } return GD3; }
const GD3CAP = [1, 2, 2, 2, 2, 3], GD3CAPX = 3, GD3MEM = 80, GD3MW = 0.03, GD3PH = 18, GD3IVP = 0.6, GD3UP = 4.5, GD3LV9 = 9, GD3NAME = 5, GD3ACE = 3, GD3CMIN = 55, GD3CREL = 8, GD3CMK = 3, GD3K45 = -3, GD3K6 = -3, GD3IVF6 = 6, GD3SK6 = 0.85;
/* GD3CMIN: i kamp 1–GD3CMK trekkes artene aldri under denne vurderingen (og aldri over lagets snitt − GD3CREL); IV-ene senkes i stedet like mye (svakere IV i stedet for svake arter, Emerald Factory). */
const gd3Mem = T => { const G = gdSt(); G.fsn = G.fsn || {}; return G.fsn[T] || (G.fsn[T] = []); };
function gd3Spec(k, ty, tp) {
  const o = gdSpec(k, ty, tp), pl = o.pl || 0;
  if (k > GDN) { const q = GDK[GDN - 1], g = k - GDN; o.off = q[0] + GD3UP * g - (o.pro ? 0 : GDTR); }
  else if (k >= 4 && !o.pro) o.off += GD3K45;   /* naturen og EV-ene følger nå settet: kamp 4–5 litt lettere */
  if (o.pro && k === GDN) { o.off += GD3K6; o.ivf = Math.max(0, o.ivf - GD3IVF6); o.sk = Math.min(o.sk, GD3SK6); }   /* superutfordreren i kamp 6, stilt mot 55–65 % for den flinke boten på Hard */
  o.lv = GDLV + Math.max(0, k - GD3LV9) + (o.pro && pl >= 3 ? GDLVP * (pl - 2) : 0);
  return o;
}
/* En art: vurderingen nær c (vinduet vider seg bare ut nedover: aldri over c + GD3PH, så et svakt lag ikke får arter over sitt nivå), ikke en som er utestengt (ban), bare typene i only og ingen av typene i not når de er gitt, og regionen reg. Vinduet starter på GD3PH
   og vider seg ut til minst fire passer; så slippes temaet, så regionen (logges i R.fb). Artene du har møtt nylig i typen (mem), veier GD3MW. */
function gd3Mon(c, ivb, ban, only, not, reg, mem, R) {
  const lo = reg ? REG[reg].a : 1, hi = reg ? REG[reg].b : 649;
  for (let h = R && R.k <= GD3CMK ? 10 : GD3PH; h <= 90; h += 8) {   /* kamp 1–3: et smalt vindu rundt gulvet */
    const pool = []; let tot = 0, fresh = 0;
    for (let id = lo; id <= hi; id++) {
      if (!facFit(id) || ban(id)) continue; const t = gdTys(id);
      if (only && !t.some(x => only.includes(x))) continue; if (not && t.some(x => not.includes(x))) continue;
      const d = Math.abs(facPow(id) - c); if (d > h || facPow(id) > c + GD3PH) continue; const old = mem && mem.includes(id), w = (0.5 + 0.5 * (1 - d / h)) * (old ? GD3MW : 1); pool.push([id, w]); tot += w; if (!old) fresh++;
    }
    if (pool.length < 4 || (fresh < 4 && h < (R && R.k <= GD3CMK ? 18 : 82))) continue;   /* vinduet vider seg ut til minst fire du ikke har møtt nylig (kamp 1–3: høyst ±18, så gulvet står) */
    let x = Math.random() * tot, id = pool[pool.length - 1][0]; for (const [i, w] of pool) { x -= w; if (x <= 0) { id = i; break; } }
    return gd3Stab(facSet({ id, lv: GDLV, sh: 0, iv: facIvs(ivb), ev: [0, 0, 0, 0, 0, 0], nat: rnd(25) }, 0));
  }
  if (R) R.fb = (R.fb || 0) + 1;
  if (only) return gd3Mon(c, ivb, ban, null, not, reg, mem, R);
  if (reg) return gd3Mon(c, ivb, ban, null, not, 0, mem, R);
  if (not) return gd3Mon(c, ivb, ban, null, null, 0, mem, R);
  return gd3Mon(c, ivb, id => R && R.team.some(m => m.id === id), null, null, 0, null, null);
}
/* P3: vakta for STAB. Er det beste STAB-angrepet i settet under 80 % av det beste arten kan ha (rentKit), bygges settet på nytt uten historikk. */
function gd3Stab(m) {
  const K = rentKit(m); if (!K) return m;
  const own = K.own, best = Math.max(0, ...K.dmg.filter(x => own.includes(K.tyOf(x))).map(K.val)); if (!best) return m;
  const got = Math.max(0, ...m.mv.filter(x => MOVES[x][4] > 0 && own.includes(K.tyOf(x))).map(K.val)); if (got >= 0.8 * best) return m;
  const F = S.fac || (S.fac = {}), h = F.rh, l = R_LAST.splice(0, R_LAST.length); F.rh = [];
  try { facSet(m, 0); } finally { F.rh = h; R_LAST.splice(0, R_LAST.length); for (const x of l) R_LAST.push(x); }
  return m;
}
/* Klassen (P2): kamp 1–2 alle, fra kamp 3 de fra Hiker og opp; ikke et navn fra de siste GD3NAME kampene; en klasse med en type som slår gymtypen veier 2,
   en klasse der gymtypen slår alle typene veier 0,5. */
function gd3Class(R) {
  const T = R.ty, bt = gdBeats(T), hk = POOL.trainer.findIndex(t => t[0] === 'Hiker'), recent = (R.cn || []).slice(-GD3NAME);
  let l = POOL.trainer.map((t, i) => i).filter(i => (R.k <= 2 || i >= hk) && !recent.includes(POOL.trainer[i][0]));
  if (!l.length) l = POOL.trainer.map((t, i) => i).filter(i => i >= hk);
  const w = l.map(i => { const ty = POOL.trainer[i][2]; return !ty.length ? 1 : ty.some(x => bt.includes(x)) ? 2 : ty.every(x => CH[T][x] === 2) ? 0.5 : 1; }), tot = w.reduce((a, b) => a + b, 0);
  let x = Math.random() * tot; for (let j = 0; j < l.length; j++) { x -= w[j]; if (x <= 0) return l[j]; } return l[l.length - 1];
}
/* P3: naturen etter settet, og EV-ene etter angrepene settet bruker (evn = hvor mange verdier som får 252). */
function gd3Ev(m, evn) {
  const mv = m.mv || [], cls = c => mv.filter(x => MOVES[x] && MOVES[x][4] === c).length, b = m.ms ? MEGA[m.ms - 1][4] : BST[m.id - 1];
  const phys = cls(1) !== cls(2) ? cls(1) > cls(2) : b[1] >= b[3], e = [0, 0, 0, 0, 0, 0];
  if (evn >= 1) e[phys ? 1 : 3] = 252; if (evn >= 2) { if (b[5] >= 80) e[5] = 252; else e[0] = 252; }
  m.ev = e; return m;
}
/* P4: gjenstanden etter rollen fra kamp 7 (høyst én Focus Sash; ikke på den som har Megaen). */
function gd3Items(team, k) {
  if (k <= GDN) return; let sash = 0;
  for (const m of team) {
    if (m.ms) continue; const b = BST[m.id - 1], mv = m.mv || [], phys = mv.filter(x => MOVES[x] && MOVES[x][4] === 1).length >= mv.filter(x => MOVES[x] && MOVES[x][4] === 2).length;
    const fast = b[5] >= 90, bulky = b[0] + b[2] + b[4] >= 270;
    if (fast && !bulky && !sash) { m.item = 'sash'; sash = 1; }
    else if (bulky && !fast) m.item = k >= GDN + 3 ? 'leftovers' : 'sitrus';
    else m.item = k >= GDN + 3 ? 'lifeorb' : phys ? 'muscleband' : 'wiseglasses';
  }
}
/* Settene med Gym sin egen historikk (S.gd.rh), så Nightfall sin (S.fac.rh, R_LAST) står urørt. */
function gd3Hist(fn) {
  const F = S.fac || (S.fac = {}), G = gdSt(), h0 = F.rh, l0 = R_LAST.splice(0, R_LAST.length);
  F.rh = Array.isArray(G.rh) ? G.rh : []; try { return fn(); } finally { G.rh = F.rh; if (G.rh.length > 80) G.rh.splice(0, G.rh.length - 80); if (h0 === undefined) delete F.rh; else F.rh = h0; R_LAST.splice(0, R_LAST.length); for (const x of l0) R_LAST.push(x); }
}
function gd3Foe() {
  const G = gdSt(), R = G.run; if (R.foe) return R.foe;
  return gd3Hist(() => {
    const T = R.ty, Q = gd3Spec(R.k, T, R.tp), tn = TYPES[T], bt = gdBeats(T), mem = gd3Mem(T);
    const mine = new Set(R.team.map(m => m.id)), prev = new Set([].concat(...(R.hh || []).slice(-2))), cnt = R.hc || {};
    const used = new Set(), ban = id => mine.has(id) || used.has(id) || prev.has(id) || (R.k <= GDN && (cnt[id] || 0) >= 2);
    const n = R.k <= GDN ? Math.min(Q.n, R.team.length + 1) : Math.min(6, R.team.length + 1);   /* P6: høyst ett mer enn deg */
    const cap = R.k <= GDN ? GD3CAP[R.k - 1] : GD3CAPX, cn = Math.max(0, Math.min(cap, n, Math.round(Q.cn * (GDTADJ[tn] != null ? GDTADJ[tn] : 1))));
    const c5 = R.tp + GDK[4][0] + (GDPADJ[tn] || 0) - GD3IVP * (Math.max(0, Math.min(31, GDK[4][1] + 12.5)) - 15);
    let c = R.tp + Q.off + (GDPADJ[tn] || 0) - GD3IVP * (Math.max(0, Math.min(31, Q.ivb + 12.5)) - 15); if (Q.pro) c = Math.max(c, c5);   /* P5: gulvet */
    const cmin = Math.min(GD3CMIN, R.tp - GD3CREL); if (R.k <= GD3CMK && c < cmin) { Q.ivb -= Math.round((cmin - c) / GD3IVP); c = cmin; }   /* svake typer: bedre arter med svakere IV; gulvet følger laget (et svakt lag møter ikke arter over sitt nivå) */
    const isC = m => gdTys(m.id).some(t => bt.includes(t)), take = m => { used.add(m.id); return m; };
    const mk = id => take(gd3Stab(facSet({ id, lv: GDLV, sh: 0, iv: facIvs(Q.ivb), ev: [0, 0, 0, 0, 0, 0], nat: rnd(25) }, 0)));
    let team = [], f, nc = 0;
    if (Q.pro) {
      /* P5: regionen først, så hovedpersonen (ikke den samme som sist i typen, ikke en som alt er møtt i forsøket). */
      const last = (G.lp || {})[T], regs = [1, 2, 3, 4, 5].filter(r => GDPRO.some((p, i) => p[2] === r && i !== last && !(R.sc || []).includes(i))), reg = regs.length ? regs[rnd(regs.length)] : 1 + rnd(5);
      const pis = GDPRO.map((p, i) => i).filter(i => GDPRO[i][2] === reg && i !== last && !(R.sc || []).includes(i)), pi = pis.length ? pis[rnd(pis.length)] : gdProPick(R), P = GDPRO[pi], rg = P[2];
      const st = GDSTART[rg].filter(id => !ban(id)), sb = st.filter(id => gdTys(id).some(t => bt.includes(t))), sn = st.filter(id => !sb.includes(id));
      const pool = Q.aceC === 0 ? (sn.length ? sn : st) : (sb.length ? sb : st), sid = pool.length ? pool[rnd(pool.length)] : 0;
      const own = P[3].filter(id => !ban(id)).map(mk), ace = sid ? mk(sid) : null; nc = (ace && isC(ace) ? 1 : 0) + own.filter(isC).length;
      const capP = Math.min(GD3ACE, cn + (ace && isC(ace) ? 1 : 0)), rest = [];
      while (rest.length + own.length + (ace ? 1 : 0) < Math.max(n, 3)) { const want = nc < capP, m = gd3Mon(c, Q.ivb, ban, want ? bt : null, want ? null : bt, rg, mem, R); take(m); if (isC(m)) nc++; rest.push(m); }
      for (let i = rest.length - 1; i > 0; i--) { const j = rnd(i + 1), x = rest[i]; rest[i] = rest[j]; rest[j] = x; }
      if (Q.leg) { const l = GDLEGR[rg].filter(id => !ban(id)), lc = l.filter(id => gdTys(id).some(t => bt.includes(t))), la = (nc < GD3ACE && lc.length) ? lc : l.filter(id => !lc.includes(id)).length ? l.filter(id => !lc.includes(id)) : l; if (la.length && rest.length) rest[rnd(rest.length)] = mk(la[rnd(la.length)]); }
      /* Megaen: sier spec at det skal være en, og ingen i laget kan, kommer en Mega-art fra regionen inn. */
      if (Q.mg && !rest.concat(own, ace ? [ace] : []).some(m => !isLeg(m.id) && megaOpts(m.id).length)) {
        const okC = id => nc < GD3ACE || !gdTys(id).some(t => bt.includes(t)), ml = []; for (let id = REG[rg].a; id <= REG[rg].b; id++) if (!isLeg(id) && megaOpts(id).length && !ban(id) && facFit(id) && okC(id)) ml.push(id);
        if (!ml.length) for (let id = 1; id <= 649; id++) if (!isLeg(id) && megaOpts(id).length && !ban(id) && facFit(id) && !gdTys(id).some(t => bt.includes(t))) ml.push(id);   /* regionen har ingen (Unova): fra en annen, uten motangrep */
        if (ml.length && rest.length) { const id = ml.sort((a, b) => Math.abs(facPow(a) - c) - Math.abs(facPow(b) - c))[0], out = rest[rest.length - 1]; if (isC(out)) nc--; rest[rest.length - 1] = mk(id); if (isC(rest[rest.length - 1])) nc++; }
      }
      team = own.concat(rest); if (ace) team.push(ace);
      f = { pro: 1, pi, team }; R.sc = (R.sc || []).concat([pi]); (G.lp || (G.lp = {}))[T] = pi;
    } else {
      /* P2: klassen først, så laget: motangrepene (høyst taket), så klassens typer til minst halve laget, så partnere uten motangrep. */
      const ci = gd3Class(R), th = POOL.trainer[ci][2], half = Math.ceil(n / 2); let nth = 0;
      while (team.length < n) {
        let m;
        if (nc < cn) m = gd3Mon(c, Q.ivb, ban, th.length && th.some(x => bt.includes(x)) && nth < half ? th.filter(x => bt.includes(x)) : bt, null, 0, mem, R);
        else if (th.length && nth < half) m = gd3Mon(c, Q.ivb, ban, th, bt, 0, mem, R);
        else m = gd3Mon(c, Q.ivb, ban, null, bt, 0, mem, R);
        take(m); if (isC(m)) nc++; if (th.length && gdTys(m.id).some(x => th.includes(x))) nth++; team.push(m);
      }
      for (let i = team.length - 1; i > 0; i--) { const j = rnd(i + 1), x = team[i]; team[i] = team[j]; team[j] = x; }
      f = { ci, team }; R.cn = (R.cn || []).concat([POOL.trainer[ci][0]]);
    }
    if (Q.mg) { const l = team.map((m, i) => i).filter(i => !isLeg(team[i].id) && megaOpts(team[i].id).length), i = l.includes(team.length - 1) ? team.length - 1 : l.length ? l[rnd(l.length)] : -1; if (i >= 0) team[i].ms = megaOpts(team[i].id)[0]; }
    for (const m of team) { if (Q.ivf) m.iv = m.iv.map(v => Math.max(v, Q.ivf)); m.lv = Q.lv; m.nat = facNat(m.id, m.ms || 0, m.mv); gd3Ev(m, Q.evn); }
    gd3Items(team, R.k);
    /* Hukommelsen: artene i denne kampen (de to forrige kampene, hvor mange ganger i kamp 1–6, og de siste GD3MEM i typen). */
    const ids = team.map(m => m.id); R.hh = (R.hh || []).concat([ids]).slice(-3); if (R.k <= GDN) { R.hc = R.hc || {}; for (const id of ids) R.hc[id] = (R.hc[id] || 0) + 1; }
    for (const id of ids) { const i = mem.indexOf(id); if (i >= 0) mem.splice(i, 1); mem.push(id); } while (mem.length > GD3MEM) mem.shift();
    Object.assign(f, { sk: Q.sk, iq: Q.iq, k: R.k, g3: 1 });
    R.foe = f; save(); return f;
  });
}
/* P6: premien faller aldri fra én kamp til den neste (verdien = prisen × antallet, League Pack etter divisjonen). */
const gd3PkV = q => q && q.pk && PACKS[q.pk] ? PACKS[q.pk].p * (q.n || 1) : 0;
function gd3Prize(k) { const q = gdPrize0(k); if (!q || k <= GDN) return q; const p = gd3Prize(k - 1); if (p && gd3PkV(p) > gd3PkV(q)) { const r = { pk: p.pk, n: p.n }; return r; } return q; }
/* Forslag 3 (RAPPORT_10_5.md): (a) premien slutter å vokse etter kamp GD3KMAX, og Gym Leader gir høyst GD3DAY kveldspremier i mynter per dag (S.gd.dc);
   (b) et sjekkpunkt foran kamp 6: taper du for superutfordreren, starter neste forsøk i typen der (S.gd.cp[type]). */
const GD3KMAX = 12, GD3DAY = 3, GD3C5 = 0.06;   /* GD3C5: myntene for kamp 1–5 (gd2: GDC5 = 0.04), så en vanlig spiller ikke får færre mynter per Gym-dag enn i gd2 med sjekkpunktet */
const gd3Left = () => { const G = gdSt(), d = gdDay(); return Math.max(0, Math.round(GD3DAY * gdPurse()) - (G.dc && G.dc.d === d ? G.dc.c : 0)); };
const gd3Coins = (k, nb) => Math.min(k < GDN ? Math.round(gdPurse() * GD3C5) : gdCoins0(Math.min(k, GD3KMAX), nb), gd3Left());
function gd3Paid(c) { const G = gdSt(), d = gdDay(); G.dc = { d, c: (G.dc && G.dc.d === d ? G.dc.c : 0) + Math.max(0, c | 0) }; }
/* Den neste utfordreren (lagres i run.foe til kampen er spilt). */
function gdFoe() {
  const G = gdSt(), R = G.run; if (R.foe) return R.foe;
  if (gd3()) return gd3Foe();   /* gd3 */
  const T = R.ty, Q = gdSpec(R.k, T, R.tp), used = new Set(R.team.map(m => m.id)), bt = gdBeats(T), tn = TYPES[T];
  const cn = Math.max(0, Math.min(Q.n, Math.round(Q.cn * (GDTADJ[tn] != null ? GDTADJ[tn] : 1)))), c = R.tp + Q.off + (GDPADJ[tn] || 0) - FACIVP * (Math.max(0, Math.min(31, Q.ivb + 12.5)) - 15);
  const isC = m => gdTys(m.id).some(t => bt.includes(t)), mk = id => { used.add(id); return facSet({ id, lv: GDLV, sh: 0, iv: facIvs(Q.ivb), ev: [0, 0, 0, 0, 0, 0], nat: rnd(25) }, 0); };
  let team = [], f;
  if (Q.pro) {
    const pi = gdProPick(R), P = GDPRO[pi], reg = P[2], st = GDSTART[reg].filter(id => !used.has(id)), sb = st.filter(id => gdTys(id).some(t => bt.includes(t))), sn = st.filter(id => !sb.includes(id));
    const sid = (Q.aceC === 0 ? (sn.length ? sn : st) : (sb.length ? sb : st)).slice().sort((a, b) => gdPw(b) - gdPw(a))[0], own = P[3].filter(id => !used.has(id)).map(mk);
    const ace = sid ? mk(sid) : null; let nc = (ace && isC(ace) ? 1 : 0) + own.filter(isC).length;
    const rest = []; while (rest.length + own.length + (ace ? 1 : 0) < Q.n) { const want = nc < cn, m = gdMon(c, Q.ivb, used, want ? bt : null, reg); if (isC(m)) nc++; rest.push(m); }
    for (let i = rest.length - 1; i > 0; i--) { const j = rnd(i + 1), x = rest[i]; rest[i] = rest[j]; rest[j] = x; }
    if (Q.leg) { const l = GDLEGR[reg].filter(id => !used.has(id)), lc = l.filter(id => gdTys(id).some(t => bt.includes(t))), la = lc.length ? lc : l; if (la.length && rest.length) rest[rnd(rest.length)] = mk(la[rnd(la.length)]); }
    team = own.concat(rest); if (ace) team.push(ace);   /* esset sist (bossen sender det til slutt) */
    f = { pro: 1, pi, team };
    R.sc = (R.sc || []).concat([pi]); (G.lp || (G.lp = {}))[T] = pi;
  } else {
    let nc = 0; while (team.length < Q.n) { const want = nc < cn, m = gdMon(c, Q.ivb, used, want ? bt : null, 0); if (isC(m)) nc++; team.push(m); }
    for (let i = team.length - 1; i > 0; i--) { const j = rnd(i + 1), x = team[i]; team[i] = team[j]; team[j] = x; }
    const ace0 = POOL.trainer.length - TACE.length, pool = R.k >= 4 ? POOL.trainer.map((t, i) => i).filter(i => i >= ace0) : POOL.trainer.map((t, i) => i);
    f = { ci: pool[rnd(pool.length)], team };
  }
  for (const m of team) { if (Q.evn) gdEv(m, Q.evn); if (Q.ivf) m.iv = m.iv.map(v => Math.max(v, Q.ivf)); if (Q.lv) m.lv = Q.lv; }
  if (Q.mg) { const l = team.map((m, i) => i).filter(i => !isLeg(team[i].id) && megaOpts(team[i].id).length), i = l.includes(team.length - 1) ? team.length - 1 : l.length ? l[rnd(l.length)] : -1; if (i >= 0) team[i].ms = megaOpts(team[i].id)[0]; }
  Object.assign(f, { sk: Q.sk, iq: Q.iq, k: R.k });
  R.foe = f; save(); return f;
}
/* Treneren i kampen. tr.gd = { ty, k } gir gym-hallen til typen (c3/t_gym.js, raid3c.js tFam og tKey); i 2D er det hallen (a-hall) i typens farge. */
function gdInfo(f) {
  const R = gdSt().run, T = R.ty, o = { skill: Math.min(1, f.sk * diff().sk), iq: f.iq * facIqD(), fr: 1, v: 0, ty: T, gd: { ty: T, k: f.k || R.k }, arena: 'hall' };
  if (f.pro) { const P = GDPRO[f.pi]; return trainerOf('trainer', 0, Object.assign(o, { n: P[0], img: P[1], cn: 'Super Challenger', title: 'Super Challenger', boss: true, int: 3 })); }
  return trainerOf('trainer', f.ci, Object.assign(o, { int: (f.k || R.k) >= 4 ? 1 : 0 }));
}
function gdBattle() {
  const R = gdSt().run; R.lk = gdDay(); const f = gdFoe(), cp = m => Object.assign({}, m, { iv: (m.iv || []).slice(), ev: (m.ev || []).slice(), mv: (m.mv || []).slice() });
  return mkBattle(R.team.map(cp), f.team.map(cp), gdInfo(f), { mode: 'gd', k: R.k, ty: R.ty, round: 4, w: 3, sm: smFor('gym'), dc: diff().coin, bag: 0, xm: xpMult() * diff().xp, boost: { mode: '', m: 1, xp: 1 }, megaN: 1, tag: `Gym Leader · ${TYN[R.ty]} · battle ${R.k}${R.k <= GDN ? '/' + GDN : ''}` });
}
/* Kveldspremien i ligaen (divPurse uten å betale den), med kampbonusen for Gym Leader. */
const gdPurse = () => Math.max(1, Math.round(DVPURSE * divRef() * smFor('gym')));
/* Premien for kamp k: merket på kamp 6, og pakkene fra kamp 6 (GDPK). Teksten til den, og myntene (nb = et nytt merke). */
function gdPrize(k) { return typeof gd3 === 'function' && gd3() ? gd3Prize(k) : gdPrize0(k); }   /* gd3: premien faller aldri */
function gdPrize0(k) { if (k < GDN) return null; const p = GDPK[Math.min(GDPK.length - 1, k - GDN)], q = { pk: p[0], n: p[1] }; if (k === GDN) q.k = 'badge'; return q; }
const gdPkTx = q => !q || !q.pk || !PACKS[q.pk] ? '' : `${q.n > 1 ? q.n + ' × ' : ''}${PACKS[q.pk].n}`;
const gdPrizeTx = q => !q ? '' : q.k === 'badge' ? 'the badge + ' + gdPkTx(q) : gdPkTx(q);
const gdCoins = (k, nb) => typeof gd3 === 'function' && gd3() ? gd3Coins(k, nb) : gdCoins0(k, nb);   /* gd3: forslag 3a */
const gdCoins0 = (k, nb) => { const p = gdPurse(); return k < GDN ? Math.round(p * GDC5) : k === GDN ? Math.round(p * (GDC6 + (nb ? GDCB : 0))) : Math.round(p * GDCE * Math.pow(GDCUP, k - GDN - 1)); };
/* XP til de ekte Pokémonene på laget, som modeXp (rundt det Nightfall gir), litt mer for hver kamp. */
function gdXp(R, res) {
  const xm = xpMult() * diff().xp, cx = GDXP * (1 + 0.08 * Math.min(10, R.k - 1));
  for (const c of R.team) { const m = monBy(c.u); if (!m) continue; const x = Math.round(4 * 60 * m.lv / 7 * 0.18 * cx * xm); if (!(x > 0)) continue; const l0 = m.lv, x0 = m.xp; xpAdd(m, x); res.ups.push(Object.assign({ u: m.u, xp: x, l0, l1: m.lv, x0 }, m.lv > l0 ? learnUp(m, l0) : {})); }
}
/* Et tapt forsøk (kampen tapt, forlatt eller gitt opp): rekorden står, og et forsøk er brukt. */
function gdLose(d) { const G = gdSt(), R = G.run; if (R) G.best[R.ty] = Math.max(G.best[R.ty] || 0, R.k - 1); if (R && typeof gd3 === 'function' && gd3() && R.k === GDN) (G.cp || (G.cp = {}))[R.ty] = d || gdDay();   /* gd3: sjekkpunktet (forslag 3b) gjelder resten av dagen */ d = d || gdDay(); G.tries = { d, n: (G.tries && G.tries.d === d ? G.tries.n : 0) + 1 }; G.run = null; }
function finishGd(B) {
  const G = gdSt(), R = G.run; if (!R) return { mode: 'gd', win: false, ups: [], items: [], encs: [], coins: 0, perks: [], note: '', k: B.k || 0, ty: B.ty || 0, best: 0, left: gdLeft() };   /* forsøket er alt over (gitt opp på en annen enhet) */
  const win = B.over === 'win', k = R.k, T = R.ty, f = R.foe || {};
  const res = { mode: 'gd', win, ups: [], items: [], encs: [], coins: 0, perks: [], note: '', k, ty: T, pro: f.pro ? 1 : 0, pi: f.pro ? f.pi : -1 };
  if (BETF) betfSettle('gd', k === GDN, win, res);   /* bet1 */
  if (!win) { gdLose(); if (typeof gd3 === 'function' && gd3() && k === GDN) res.cp = 1; res.best = G.best[T] || 0; res.left = gdLeft(); save(); return res; }   /* gd3: res.cp = sjekkpunktet (gdNextTx sier det) */
  R.foe = null; gdXp(R, res);
  const q = gdPrize(k), nb = k === GDN && !G.b[T];
  res.coins = gdCoins(k, nb);
  if (k === GDN) {
    res.purse = 1;
    if (nb) { G.b[T] = { r: 1, d: gdDay(), us: R.team.map(m => m.u) }; res.badge = 1; res.nbc = Math.round(gdPurse() * GDCB); S.eggs.push({ need: GDEGG, got: 0, ty: T }); res.egg = 1; res.items.push(`A ${TYN[T]} Egg`); res.perks.push(`A new badge: ${res.nbc.toLocaleString('en-US')} extra coins.`); res.perks.push(`${TYN[T]} shinies are twice as likely while you hold the badge.`); }
    else res.perks.push(`You defended the ${TYN[T]} badge again.`);
  }
  if (q && q.pk && PACKS[q.pk]) { S.fpk = S.fpk || {}; S.fpk[q.pk] = (S.fpk[q.pk] || 0) + q.n; res.pkw = [[q.pk, q.n]]; res.items.push(`${q.n} × ${PACKS[q.pk].n}`); }
  S.coins += res.coins; if (typeof gd3 === 'function' && gd3()) gd3Paid(res.coins); G.best[T] = Math.max(G.best[T] || 0, k); res.best = G.best[T];
  R.k = k + 1; res.next = { k: R.k, pro: R.k % GDN === 0, prize: gdPrize(R.k) };
  save(); return res;
}
/* Typens shiny-sjarm: ×GDSHM for arter av en type du har merket til (gd2). */
const gdShm = id => { if (!gd2() || !S.gd || !S.gd.b) return 1; const t = gdTys(id); return t.some(x => S.gd.b[x]) ? GDSHM : 1; };
