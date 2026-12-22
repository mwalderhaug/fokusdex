'use strict';
/* Fokusdex – NATT · gjen: items: hele laget med ett trykk, tilbake etter kampen, ingen to like, Workshop (bare regler).
   Bak nxOn(). Kommentarene er norske, appens tekst engelsk (norsk i LNO). Hvem som eier fila, står i work/steg7/natt/NATT.md. */
/* ---------- TILBAKE ETTER KAMPEN, OG INGEN TO LIKE (b7, 21.12, skrevet om 22.12) ----------
   1. Det en Pokémon holder, er dens. Focus Sash og bær virker én gang per kamp og er tilbake når kampen er over, i alle moduser, og også når den gis opp,
      appen lukkes eller fristen går ut. Det tas aldri fra den ekte Pokémonen (kroken i heldUse, battle.js), så det finnes ingenting å gi tilbake eller miste.
   2. To på samme lag kan ikke bruke den samme tingen. Holder to den samme, beholder den som taper mest på å miste den, og de andre LÅNER noe annet i kampen: det beste ledige av ditt
      (sekken, så en i Box som ikke er med) når det veier opp for tapet, ellers et vanlig bær av huset (NATT.md §13, gjDel). Lånet finnes bare i kampen (b.item): lagringen røres aldri,
      ingen i Box mister noe, og Arceus beholder typen sin. Kampen sier hvem som bruker hva (startAbil), og skjermene leser det samme svaret fra gjKampLag().
      Ingen skjerm kan lage to like lenger: giveHeld bytter de to. Lånet gjelder altså gamle lag, og når en fra Box som holder det samme, blir med på laget.
   3. Motstanderne følger samme regel (divHeld og gd3Items under; Nightfall gjorde det fra før).
   Testen: work/sim/t_n_gjen.js. Regnestykker (mkBattle uten modus) er urørt, og ingenting her trekker av spillets tilfeldige tall.

   HVA TALLENE ER, OG HVOR SIKRE DE ER. p er poeng: hvor mye sjansen for å vinne en hard kamp stiger med tingen (3,2 = fra f.eks. 50 til 53,2 %). Den kommer fra
   tankekampen under: laget spiller 512 kjappe kamper mot 128 finaler i divisjonen (eller alle raidbossene, eller jevne lag) i den rekkefølgen det stiller.
   Kontrollert 22.12 mot ekte kamper med boten agent2 (0,9), Hard, parvis på de samme frøene. ± er 95 %. Ikke prøvd med mennesker.
   - gjPasser SIER BARE DET DEN VET (NATT.md §13). Poeng = seier og margen vektet sammen (n_gjplass.js). Den peker på noen i 225 av 382 svar i ligaen (25 lagrekkefølger), og de får +2,1 ±0,3
     poeng mer av tingen enn de andre på laget. I fire av dem var en annen over 3 poeng bedre. I raid (9 lag) peker den i 15 av 108 (+1,1 ±0,6), i jevne kamper (8 lag) i 28 av 96 (+1,9 ±0,5),
     og ingen av dem var så feil. Eierens lag i ligaen: Focus Sash til Zekrom, Salac til Dialga. Med hans eget utstyr ellers gir Sash på Zekrom 21,4 → 36,6 % seire (±2,5, 1200 finaler).
   - gjFor: den første på lista ga +4,6 poeng i ligaen (en vanlig ting +1,1) og +1,9 i raid (+0,7). En annen var over 3 poeng bedre i 4 % og 2 %.
   - gjBeste (n_gjtrykk.js): et lag som alt har seks tilfeldige ting, og trykker Equip, får +8,6 ±0,8 % seire i ligaen (8 lag, 640 starter × 40 kamper), +3,1 ±0,3 i raid (11 lag, 1100 starter)
     og +3,2 ±0,5 i jevne kamper (8 lag, 400), også når starten alt er god (den beste fjerdedelen: +6,4, +2,7 og +2,2). Eierens eget utstyr i ligaen: 21,4 → 27,4 % (±2,9, 1200 finaler), og med
     en Sash i sekken 43,2. I raid beholder han sitt.
   - To like (n_gjpar.js), med tom sekk, så bare huset låner. MOT REGELEN SLIK DEN VAR (bær og Sash ble brukt opp: tre finaler på rad. Resten varte): 141 oppsett, +0,8 % seire i snitt, 32 klart
     bedre og 12 KLART VERRE: to Rocky Helmet på Blastoise og Snorlax (middels lag, −6,3 ±2,5), to Life Orb på det samme laget i raid (−3,8 ±1,9), to Sash på Heracross og Espeon (−3,3 ±2,0).
     Mot at begge var fylt på før HVER kamp: 270 oppsett, +0,3, 49 klart bedre og 31 klart verre, og da er to Sash på to som begge trenger den verst (eierens Zekrom og Mewtwo −6,3 ±1,7).
     Et vanlig bær veier ikke opp for en sterk ting. Det kan bare noe av ditt eget, eller å få verdien tilbake for den andre (b8).
   FOR SKJERMENE (ingen DOM, ingenting lagres, unntatt gjGi). us = u-er eller Pokémon i den rekkefølgen de stiller: DEN SOM GÅR UT FØRST, STÅR FØRST, og bare de som er med
   (laget når den mangler). Rekkefølgen og hvem som er med, endrer svaret. mo = 'liga' (som før), 'raid' eller 'lik' (Gym, Nightfall, cup og ekspedisjonen).
     gjInfo(k, mo)        { k, n, d, g: 'once' | 'plate' | 'gear', img, ty, st, ikon, tall, naar, en, pris, nv, ned, raid, sikker }: tingen som ikon og tall. raid 'team': én gang for laget.
                          sikker = 0: gjPasser sier aldri noe om den i denne modusen
     gjPasser(k, us, mo)  [{ u, p, o, topp }]: hvem den passer best til, den beste først. topp = 1: pek på den (alle innen ett poeng av den beste). o = 0–1, søylen mot den beste.
                          HAR INGEN topp, vet den det ikke: o er 0 for alle, laget står i sin egen rekkefølge, og skjermen skal ikke si noe. p er tankekampens tall, og kan være under null
     gjFor(m, mo, us)     [{ k, p, o, topp, fra: 'her' | 'sekk' | 'lag' | 'box' | 'butikk' | 'laast', hos }]: alt for én, det beste først. Er m ikke i us, står den sist
     gjLedig(k, us)       { sekk, lag: [u], box: [u], alle, pris, nv, kan }: hvor den er (lag = på laget, box = hos andre)
     gjKampLag(lead, mo, us, lead2)  [{ u, k, b, fra, hos }] i kampens rekkefølge: det hver holder (k) og det den bruker i kampen (b); fra 'egen', eller lånt fra 'sekk', 'box'
                          eller 'hus'. lead = den som går ut først (lead2: den andre i en dobbeltkamp). gjLag(us, mo) er det samme når us alt står i rekkefølge, gjLaan bare lånene
     gjTekst(r)           én linje om et lån
     gjBeste(us, mo)      [k]: den beste fordelingen av det du eier, uten to like, i samme rekkefølge som us (Equip team)
     gjGi(m, k)           gir k til m uten at laget får to like: holder en på laget den, bytter de to. { u, k, fra: 'sekk' | 'box' | 'lag', hos }, eller { nei: 'laast' | 'har' |
                          'eier' }. Antallet av hver ting er det samme før og etter. gjHos(m, k) sier hvem den i så fall tas fra (vis det før det skjer)
   TIDEN (ledig Mac): gjPasser og gjFor 20–120 ms første gang for et lag og en modus, så under 1. gjBeste 35–170. gjLag 0,1, men første gang når to er like 20–70, og 200 på det verste (seks Sash og
   full sekk). Regn med det firedobbelte på telefon: tegn skjermen først, og spør etterpå. */
const gjOn = () => nxOn('gjen');

/* ---------- Tingen som ikon og tall ---------- */
/* ikon = det den gjør: hit (mer skade), crit, heal, hold (overlever), shield (tåler mer), thorn (den som slår, tar skade), up (en verdi stiger), cure.
   naar = når: all, type, super, phys, spec, turn, dealt, half, quarter, full, contact, evolve, status, once (= ett treff av typen). ned = det den koster.
   raid = 'team': i raid virker den én gang for hele laget (Focus Sash, og den deler den ene gangen med evnen Sturdy).
   sikker = 0: gjPasser treffer for dårlig til å si noe om den i denne modusen (gjSikker). */
function gjInfo(k, mo) {
  const h = HELD[k]; if (!h) return null;
  const pc = x => `+${Math.round(x * 100)} %`, [ikon, tall, naar, ned] = h.lo ? ['hit', pc(0.3), 'all', '−10 % HP'] : h.ty != null ? ['hit', pc(PLATEX - 1), 'type'] : h.belt ? ['hit', pc(0.2), 'super'] : h.band ? ['hit', pc(0.1), 'phys'] : h.glass ? ['hit', pc(0.1), 'spec']
    : h.scope ? ['crit', '×3', 'all'] : h.left ? ['heal', '1/16', 'turn'] : h.bell ? ['heal', '1/8', 'dealt'] : h.heal ? ['heal', `${Math.round(h.heal * 100)} %`, 'half'] : h.hp ? ['heal', `${h.hp} HP`, 'half'] : h.cure ? ['cure', '1', 'status']
    : h.sash ? ['hold', '1 HP', 'full'] : h.pinch ? ['up', '+1', 'quarter'] : h.res != null ? ['shield', '½', 'once'] : h.helm ? ['thorn', '1/6', 'contact'] : h.evio ? ['shield', '×1.5', 'evolve'] : ['hit', '', 'all'];
  return { k, n: h.n, d: h.d, g: h.g, img: h.img, ty: h.ty != null ? h.ty : h.res != null ? h.res : -1, st: h.pinch || 0, ikon, tall, naar, en: h.g === 'once' ? 1 : 0, pris: h.p, nv: h.lv, ned: ned || '', raid: h.sash && typeof RAIDSASH !== 'undefined' && RAIDSASH === 1 ? 'team' : '', sikker: gjSikker(k, gjM(mo)) };
}

/* ---------- TANKEKAMPEN: hva en ting er verdt for laget ---------- */
const GJT = 128, GJN = 512, GJRA = 1.8, GJTR = [0.87, 0.93], GJST = 0.5, GJLUM = 0.3, GJCR = [1 / 24, 1 / 8, 1 / 2, 1], _gjm = {}, _gjg = new Map(), _gjs = new Map();
const gjTern = a => () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const gjMed = (a, f) => { const r = Math.random; Math.random = gjTern(a); try { return f(); } finally { Math.random = r; } };
let _gjr = null; const gjTall = () => _gjr || (_gjr = Float32Array.from({ length: (1 << 17) + 16 }, gjTern(99)));
const gjMo = B => B.raid || B.mode === 'raid' ? 'raid' : B.mode === 'league' ? 'liga' : 'lik';
/* Lagene den møter: 128 finaler i divisjonen, alle raidbossene, eller 128 jevne lag. Bygges én gang per divisjon, grad og runde. */
function gjMot(mo) {
  const lad = S.lad, key = [mo, S.diff, mo === 'liga' ? [divN(), lad.lap, divPromo() ? 1 : 0] : mo === 'raid' ? [raidFloor(), divN()] : ''].join(); if (_gjm[mo] && _gjm[mo].key === key) return _gjm[mo];
  const alle = [], T = [], U = new Map(), six = v => [v, v, v, v, v, v];
  gjMed(4711, () => {
    if (mo === 'raid') Object.keys(LEG).map(Number).forEach(id => { const d = diff(), t = LEG[id].t, R = { id, lv: raidLvFor(t), hx: raidHx(t) }, lv = raidFoeLv(R); T.push({ f: [alle.length], big: RAIDHP[t - 1] * d.rhp * R.hx * raidX(id)[0] }); alle.push({ id, lv, xl: raidXl(R), iv: six(Math.round(31 * (0.5 + d.iv / 2))), ev: six(Math.round(60 * d.ev)), nat: 0, mv: raidMoves(id, lv), mega: defForm(id) }); });
    else if (mo === 'lik') { facElite().forEach(x => alle.push({ id: x.id, lv: 100, iv: six(21), ev: six(0), nat: divNat(x.id), mv: x.mv })); while (T.length < GJT) { const f = []; while (f.length < 6) { const x = rnd(alle.length); if (!f.includes(x)) f.push(x); } T.push({ f }); } }
    else while (T.length < GJT) {
      const c = divPromo() ? divChamp() : null, k = c ? c.k : Math.random() < SUPP(lad.lap) ? 'supreme' : 'champ', all = poolLive(k), i = c ? c.i : all[rnd(all.length)], t = Object.assign({ n: LAPN - 1, lap: lad.lap, k, i, sup: 0 }, c ? { dch: 1 } : {}, c && c.lk ? { lk: c.lk } : {});
      if ((POOL[k][i][6] || {}).fx) t.v = drawTeam(POOL[k][i], true);
      const p = leaguePlan(t), f = foeTeam(k, POOL[k][i], p.n, p.lv, p.st, false, t.v);
      T.push({ f: f.map(x => { const q = [x.id, x.ms || 0, x.item || '', x.mv].join('|'); if (!U.has(q)) { U.set(q, alle.length); alle.push(x.ms ? Object.assign({}, x, { mega: x.ms }) : x); } return U.get(q); }) });   /* samme art med samme angrep og ting regnes én gang */
    }
  });
  const B = mkBattle([alle[0]], alle, { skill: 1 }, {}); for (const t of T) if (t.big) { const f = B.foe[t.f[0]]; f.max = f.hp = Math.round(f.max * t.big); f.big = t.big; }
  return (_gjm[mo] = { key, mo, T, F: B.foe, fart: B.foe.map(f => spdB(B, f)), H: B.foe.map(f => { const h = HELD[f.item] || {}; return { max: f.max, sash: h.sash ? 1 : 0, heal: h.heal || 0, left: h.left ? 1 : 0, lo: h.lo ? 1 : 0 }; }) });
}
/* Skaden begge veier mellom én av dine (x) og alle i M: d = andel av HP når det treffer, c = treffsikkerhet, k = klasse, e = effekt, ct = kontakt, p = prioritet, r = det den får igjen. */
function gjTabell(x, M) {
  const key = [M.key, x.id, x.mega || 0, plateTy(x), statsOf(x).join(), (x.mv || []).join()].join('|'); let R = _gjg.get(key); if (R) return R;
  const B = mkBattle([x], [x], { skill: 1 }, {}), u = B.me[0]; B.foe = M.F; u.item = '';
  const slag = (a, b) => a.mv.map((y, n) => { const v = MOVES[y.i], c = Math.min(1, accOf(B, v, a, b) || 1), d = BOOM.has(v[0]) || v[0] === 'Final Gambit' ? 0 : estDmg(B, a, b, v) * (FACDROP[v[0]] || 1); if (!(d > 0)) return null; const e = mvEff(B, a, v); return { n, d: d / b.max / c, c, ty: e[1], k: e[4], e: effX(B, a, b, e[1]), ct: contact(v) ? 1 : 0, p: v[5], s: Math.min(3, v[16] || 0), r: v[9] / 100, m: v[13] ? 1 : 0 }; });
  R = gjMed(7, () => ({ key, v: {}, max: u.max, fart: spdB(B, u), evo: (EVO[x.id] || []).length, ut: M.F.map(f => slag(u, f).filter(Boolean)), alle: M.F.map(f => slag(f, u)) }));
  R.inn = R.alle.map(l => l.reduce((a, o) => o && !(a && a.d * a.c >= o.d * o.c) ? o : a, null)); R.tar = Float32Array.from(R.inn, o => o ? o.d * o.c : 0); R.slag = R.ut.reduce((a, l) => a + Math.min(1, l.reduce((x, o) => Math.max(x, o.d * o.c), 0)), 0) / R.ut.length;   /* det ett slag gir, i snitt */
  if (_gjg.size > 60) _gjg.clear(); _gjg.set(key, R); return R;
}
/* Laget mot M, i den rekkefølgen det stiller. Den første med Mega-stein bruker den. Jevne kamper regnes på nivå 100. */
function gjGrunn(ms, mo) {
  const M = gjMot(mo); let mega = 0; const L = ms.map(m => { const x = Object.assign({}, typeof evSrc === 'function' && mo !== 'lik' ? evSrc(m) : m); delete x.item; if (mo === 'lik') { x.lv = 100; delete x.xl; } if (x.ms && !x.mega && !mega && megaOpts(x.id).includes(x.ms)) x.mega = mega = x.ms; return x; }), R = L.map(x => gjTabell(x, M));
  return { M, L, R, key: R.map(r => r.key).join('/') };
}
/* Tingen k hos nummer i: det beste angrepet mot hver, og hva tingen gjør. */
function gjVar(G, i, k) {
  const h = HELD[k] || {}, x = G.L[i], R = x.id === ARCEUS && h.ty != null ? gjTabell(Object.assign({}, x, { item: k }), G.M) : G.R[i]; if (R.v[k]) return R.v[k];
  const gang = o => (h.lo ? 1.3 : 1) * (h.ty === o.ty ? PLATEX : 1) * (h.belt && o.e > 1 ? 1.2 : 1) * (h.band && o.k === 1 ? 1.1 : 1) * (h.glass && o.k === 2 ? 1.1 : 1);
  const ut = R.ut.map(l => { let b = null, y = 0; for (const o of l) { const g = o.d * gang(o); if (g * o.c > y) { y = g * o.c; b = { d: g, c: o.c, k: o.k, p: o.p, r: o.r, cr: GJCR[Math.min(3, o.s + (h.scope ? 1 : 0))] }; } } return b; }), t = h.evio && R.evo ? 2 / 3 : 1;
  return (R.v[k] = { h, ut, gir: Float32Array.from(ut, o => o ? o.d * o.c : 0), inn: R.inn, alle: R.alle, tar: t < 1 ? R.tar.map(y => y * t) : R.tar, t, max: R.max, fart: R.fart, heal: h.heal || (h.hp ? h.hp / R.max : 0), pi: h.pinch || 0, res: h.res == null ? -1 : h.res,
    m: h.sash ? 2 : h.heal || h.hp ? 4 : h.pinch ? 8 : h.res != null ? 256 << h.res : h.left || h.bell || h.helm ? 1 : 0 });   /* 0 = tingen kan endre hvem som velges, så alle kampene spilles */
}
/* N kamper med tingene it. Gir s = sjansen for å vinne (myk: også hvor knapt det ble) og u = margen i hver kamp. m = hva som skjedde med hver av dine i kampen: 1 kom inn, 2 fikk et
   slag som tok alt fra full HP, 4 var under halv, 8 under en fjerdedel, 256 << type = ble truffet av typen. Er ref den samme uten tingen til nummer i0, spilles bare kampene der den
   virker. */
function gjSpill(G, it, N, ref, i0) {
  N = Math.min(N, 2048); const { M } = G, V = G.L.map((x, i) => gjVar(G, i, it[i] || '')), nm = V.length, raid = M.mo === 'raid', RN = gjTall(), veske = M.mo === 'lik' ? 0 : diff().bag, hp = new Float64Array(6), fh = new Float64Array(6), br = new Uint8Array(6), fb = new Uint8Array(6), u = new Float32Array(N), mk = ref ? null : new Uint32Array(N * 6), bare = ref ? V[i0].m : 0;
  let v, H, T, a, b, z, q, opp, ned, fort, ok, nk, sh, s = 0;
  const ny = () => { opp = ned = fort = 1; ok = nk = 0; };
  const spis = () => {
    const x = hp[a]; if (x <= 0) return; if (mk) { if (x <= 0.5) mk[q + a] |= 4; if (x <= 0.25) mk[q + a] |= 8; } if (br[a]) return;
    if (v.heal && x <= 0.5) { br[a] = 1; hp[a] = Math.min(1, x + v.heal); } else if (v.pi && x <= 0.25) { br[a] = 1; if (v.pi === 2 || v.pi === 4) { opp = 1.5; ok = v.pi / 2; } else if (v.pi === 6) fort = 1.5; else { ned = 1 / 1.5; nk = v.pi === 3 ? 1 : 2; } }
  };
  const jeg = o => {
    if (!o || RN[z] >= o.c * GJTR[0]) return; let d = o.d * (0.919 + 0.162 * RN[z + 1]) * (RN[z + 2] < o.cr ? 1.5 : 1) * (ok === o.k ? opp : 1);
    if (H.sash && !fb[b] && fh[b] >= 1 && d >= 1) { d = 0.996; fb[b] = 1; } if (d > fh[b]) d = fh[b]; fh[b] -= d; const x = d * H.max / v.max;
    if (v.h.bell) hp[a] = Math.min(1, hp[a] + x / 8); if (v.h.lo) hp[a] -= 0.1; if (o.r) hp[a] = Math.min(1, hp[a] + x * o.r);
    if (H.heal && !fb[b] && fh[b] > 0 && fh[b] <= 0.5) { fb[b] = 1; fh[b] += H.heal; } if (fh[b] < 1e-9) fh[b] = 0; if (hp[a] < 1e-9) hp[a] = 0; else spis();
  };
  const den = o => {
    if (!o || RN[z + 3] >= o.c * GJTR[1]) return; let d = o.d * v.t * (0.919 + 0.162 * RN[z + 4]) * (RN[z + 5] < GJCR[o.s] ? 1.5 : 1) * (nk === o.k ? ned : 1); const full = hp[a] >= 1 && d >= 1 && !o.m;
    if (mk) { if (full) mk[q + a] |= 2; if (o.e > 1 || !o.ty) mk[q + a] |= 256 << o.ty; }
    if (!br[a]) { if (v.res === o.ty && (o.e > 1 || !o.ty)) { d /= 2; br[a] = 1; } else if (v.h.sash && full && !sh) { d = 0.996; br[a] = 1; sh = raid; } }
    if (d > hp[a]) d = hp[a]; hp[a] -= d; if (v.h.helm && o.ct) fh[b] -= 1 / 6 / (T.big || 1); if (H.lo) fh[b] -= 0.1; if (o.r) fh[b] = Math.min(1, fh[b] + d * v.max / H.max * o.r); if (fh[b] < 1e-9) fh[b] = 0; if (hp[a] < 1e-9) hp[a] = 0; else spis();
  };
  for (let j = 0; j < N; j++) {
    q = j * 6; if (bare && !(ref.mk[q + i0] & bare)) { s += 1 / (1 + Math.exp(-(u[j] = ref.u[j]))); continue; }
    T = M.T[j % M.T.length]; const n = T.f.length; let am = nm, af = n, sekk = veske, hel = 1, sist = -9; a = b = sh = 0; z = (j * 512 & 131071) + (j >> 8); ny();
    for (let i = 0; i < 6; i++) { hp[i] = i < nm ? 1 : 0; br[i] = it[i] ? 0 : 1; fh[i] = 1; fb[i] = 0; } if (mk) mk[q] = 1;
    for (let t = 1; t < 63 && am && af; t++) {
      z += 8; v = V[a]; let f = T.f[b], slaar = 1; const mot = v.inn[f], tar = v.tar[f] / hp[a], gir = v.gir[f] / fh[b];
      if (sekk && am < 3 && am < nm) { let i1 = -1; for (let i = 0; i < nm; i++) if (hp[i] <= 0 && (i1 < 0 || V[i].max > V[i1].max)) i1 = i; hp[i1] = hel ? 1 : 0.5; hel = 0; am++; sekk--; slaar = 0; }
      else if (sekk && hp[a] < 0.33 && 1 - hp[a] >= v.tar[f] * 1.15) { hp[a] = 1; sekk--; slaar = 0; }
      else if (am > 1 && t - sist > 2 && tar >= 0.6 && gir < 0.45) {
        let i1 = -1, best = 0; for (let i = 0; i < nm; i++) { if (i === a || hp[i] <= 0) continue; const y = V[i].tar[f] / hp[i], x = V[i].gir[f] / fh[b], c = x - y * 1.2; if (y < 0.34 && (x > gir + 0.15 || y < tar * 0.4) && (i1 < 0 || c > best)) { i1 = i; best = c; } }
        if (i1 >= 0) { a = i1; v = V[a]; sist = t; slaar = 0; ny(); if (mk) mk[q + a] |= 1; }
      }
      H = M.H[f]; const o = v.ut[f], e = sist === t && mot ? v.alle[f][mot.n] : v.inn[f], pa = o ? o.p : 0, pb = e ? e.p : 0, x = v.fart * fort, y = M.fart[f];
      if (!slaar) den(e); else if (pa !== pb ? pa > pb : x !== y ? x > y : RN[z + 6] < 0.5) { jeg(o); if (fh[b] > 0 && hp[a] > 0) den(e); } else { den(e); if (hp[a] > 0 && fh[b] > 0) jeg(o); }
      if (raid && hp[a] > 0 && fh[b] > 0 && RN[z + 7] < GJRA - 1) { z ^= 65536; den(v.inn[f]); z ^= 65536; }
      if (v.h.left && hp[a] > 0) hp[a] = Math.min(1, hp[a] + 1 / 16); if (H.left && fh[b] > 0) fh[b] = Math.min(1, fh[b] + 1 / 16);
      if (fh[b] <= 0 && --af) {   /* den neste hos motstanderen: den som står best, esset til slutt */
        let i1 = n - 1, best = -1e9; for (let i = 0; i < n - (af > 1 ? 1 : 0); i++) { if (fh[i] <= 0) continue; const g = T.f[i], x1 = hp[a] > 0 ? v.tar[g] / hp[a] : 0, y1 = v.gir[g] / fh[i], sen = v.fart > M.fart[g], c = x1 - y1 + RN[z + 7] * (i & 1 ? 0.25 : 0.12) + (x1 >= 1 && !sen ? 0.4 : y1 >= 1 && sen ? -0.4 : 0); if (c > best) { best = c; i1 = i; } } b = i1;
      }
      if (hp[a] <= 0 && --am && af) { let i1 = -1, best = -1e9; f = T.f[b]; for (let i = 0; i < nm; i++) { if (hp[i] <= 0) continue; const c = V[i].gir[f] / fh[b] - 0.8 * V[i].tar[f] / hp[i] + hp[i] * 0.1 + RN[(z ^ 65536) + i] * GJST; if (c > best) { best = c; i1 = i; } } a = i1; ny(); if (mk) mk[q + a] |= 1; }
    }
    let m = 0; for (let i = 0; i < nm; i++) m += hp[i] * (raid ? 0.25 : 1); if (raid) m -= 3 * fh[0]; else for (let i = 0; i < n; i++) m -= fh[i]; u[j] = m = am && !af ? Math.max(m, 0.001) : Math.min(m, -0.001); s += 1 / (1 + Math.exp(-m));
  }
  return { s: s / N, u, mk };
}
/* Verdien av hver ting i ks hos nummer i, når de andre holder it (i seg selv regnes tomhendt): hvor mye sjansen for å vinne stiger, 0–1. raa = 1: bare det tanken sier. Lum Berry
   regnes som en del av Sitrus (GJLUM, målt): tilstandene er ikke med. En ting som ikke endrer noe for den, gir 0 uten at noe spilles. */
function gjGir(G, it, i, ks, N, raa) {
  N = N || GJN; const t0 = it.slice(); t0[i] = ''; const rk = [G.key, t0.join(), i, N].join('|'); let R = _gjs.get(rk); if (!R) { if (_gjs.size > 200) _gjs.clear(); R = { r: gjSpill(G, t0, N), v: {} }; _gjs.set(rk, R); }
  const en = k => {
    if (R.v[k] != null) return R.v[k]; const h = HELD[k]; let v = 0; if (!h) return 0;
    if (h.cure) v = GJLUM * en('sitrus');
    else { const a = gjVar(G, i, k), b = gjVar(G, i, ''); if (a.m || h.scope || h.lo || a.inn !== b.inn || a.t !== b.t || a.gir.some((x, q) => x !== b.gir[q])) { t0[i] = k; v = gjSpill(G, t0, N, R.r, i).s - R.r.s; } }
    return (R.v[k] = v);
  };
  return ks.map(k => raa ? en(k) : gjJust(G, R, i, HELD[k], en(k)));
}
/* Rettet til det kampene viste (n_gjplass: 19 lag × 6 plasser × 170–510 kamper per ting, og prøvd på seks nye). Focus Sash er verdt så ofte den redder deg fra et slag som tar alt, ganger det
   et slag til gir. Resten: tanken overdriver litt, og ser ikke alt Rocky Helmet og Life Orb gjør. I raid deler laget én Sash, og der er tallene grovere. */
function gjJust(G, R, i, h, v) {
  if (!h || !v) return 0; const raid = G.M.mo === 'raid', litt = Math.min(1, Math.abs(v) / 0.003);
  if (h.sash && !raid) { const mk = R.r.mk; let n = 0; for (let j = i; j < mk.length; j += 6) if (mk[j] & 2) n++; return 0.8 * v + 0.0045 * litt + 0.06 * n * 6 / mk.length * G.R[i].slag; }
  return v * (h.lo ? 0.5 : 0.85) + (h.sash || h.helm ? 0.009 : h.lo ? raid ? 0.015 : 0.007 : 0.003) * litt;
}
const gjSjanse = (G, it) => gjSpill(G, it, GJN).s;

/* ---------- Hvor tingene er ---------- */
const gjMons = us => (us || S.party).map(x => x && typeof x === 'object' ? x : monBy(x)).filter(Boolean);
const gjEn = m => m && m.item && HELD[m.item] ? m.item : '';
function gjLedig(k, us) {
  const h = HELD[k]; if (!h) return null; const L = new Set(gjMons(us).map(m => m.u)), hos = S.mons.filter(m => m.item === k), sekk = S.items[k] || 0;
  return { sekk, lag: hos.filter(m => L.has(m.u)).map(m => m.u), box: hos.filter(m => !L.has(m.u)).map(m => m.u), alle: sekk + hos.length, pris: h.p, nv: h.lv, kan: tlv() >= h.lv && S.coins >= h.p ? 1 : 0 };
}
/* Alt du eier som laget kan bruke: k → { fra, hos }. egne = 1: også det laget selv holder. */
function gjEid(ms, egne) {
  const M = new Map(), L = new Set(ms.map(m => m.u).filter(u => u != null));
  for (const k in HELD) if (S.items[k] > 0) M.set(k, { fra: 'sekk', hos: 0 });
  if (L.size) for (const m of S.mons) { const k = gjEn(m); if (k && !L.has(m.u) && !M.has(k)) M.set(k, { fra: 'box', hos: m.u }); }
  if (egne) for (const m of ms) { const k = gjEn(m); if (k && !M.has(k)) M.set(k, { fra: 'lag', hos: m.u }); }
  return M;
}

/* ---------- Det skjermene spør om ---------- */
const gjM = mo => mo === 'raid' || mo === 'lik' ? mo : 'liga', gjP = v => Math.round(v * 1000) / 10;
/* Laget slik kampen stiller det: den som går ut først, står først (i dobbeltkamper de to). */
const gjRekke = (lead, us, lead2) => gjMons(us).sort((a, b) => (b.u === lead) - (a.u === lead) || (lead2 ? (b.u === lead2) - (a.u === lead2) : 0));
const gjBar = L => { L.sort((a, b) => b.v - a.v); const t = L.length ? L[0].v : 0; return L.map(({ v, ...x }) => Object.assign(x, { p: gjP(v), o: t > 0 ? Math.max(0, Math.round(v / t * 100) / 100) : 0, topp: gjP(v) > 0 && t - v < 0.01 ? 1 : 0 })); };
/* NÅR DEN SIER NOE: bare når svaret holder mot ekte kamper (n_gjplass, tallene øverst). Innen ett poeng er like god, og er mer enn halve laget like gode, er det ingen å peke på. Life Orb og
   Lum Berry bommet klart på 4 av 25 lag, og i raid er det bare fire ting målingen støtter. Da er topp og o 0 for alle, i lagets rekkefølge, og skjermen sier ingenting. */
const gjSikker = (k, mo) => mo === 'raid' ? +['sash', 'petaya', 'liechi', 'rockyhelmet'].includes(k) : +!(HELD[k].lo || HELD[k].cure);
function gjPasser(k, us, mo) {
  const ms = gjMons(us); if (!HELD[k] || !ms.length) return []; mo = gjM(mo); const G = gjGrunn(ms, mo), it = ms.map(m => gjEn(m) === k ? '' : gjEn(m)), L = ms.map((m, i) => ({ u: m.u, v: gjGir(G, it, i, [k])[0] })), t = Math.max(...L.map(x => x.v));
  return gjSikker(k, mo) && L.filter(x => t - x.v < 0.01).length <= Math.max(1, ms.length / 2) ? gjBar(L) : L.map(x => ({ u: x.u, p: gjP(x.v), o: 0, topp: 0 }));
}
function gjFor(m, mo, us) {
  let ms = gjMons(us), i = ms.findIndex(x => x === m || (m.u != null && x.u === m.u)); if (i < 0) { ms = ms.slice(0, 5).concat(m); i = ms.length - 1; }
  const E = gjEid(ms, 0), her = gjEn(m), nv = tlv(), ks = Object.keys(HELD), it = ms.map(gjEn), G = gjGrunn(ms, gjM(mo)), v = gjGir(G, it, i, ks), L = [];
  ks.forEach((k, q) => {
    const x = ms.find((y, j) => j !== i && it[j] === k), e = E.get(k); if (!(v[q] > 0) && k !== her && !e && !x) return;
    const fra = k === her ? 'her' : e && e.fra === 'sekk' ? 'sekk' : x ? 'lag' : e ? 'box' : nv >= HELD[k].lv ? 'butikk' : 'laast'; L.push({ k, v: v[q], fra, hos: fra === 'her' ? m.u : fra === 'lag' ? x.u : fra === 'box' ? e.hos : 0 });
  });
  return gjBar(L);
}
/* Tingene i ks hos nummer i, den beste først. gjFaa: bare de n beste, silt med få kamper og regnet om med mange. */
const gjTopp = (G, it, i, ks, N) => { const v = gjGir(G, it, i, ks, N); return ks.map((k, q) => ({ k, v: v[q] })).sort((a, b) => b.v - a.v); }, gjFaa = (G, it, i, ks, n) => gjTopp(G, it, i, gjTopp(G, it, i, ks, 256).slice(0, n).map(c => c.k), 1024);
/* Deler ut uten at noe går igjen: det som gir mest først, så to og to byttet når summen blir større. K[i] = [{ k, v }], den beste først. */
function gjTildel(K) {
  const ut = K.map(() => null), T = new Set(), val = c => c ? c.v : 0, har = (i, k) => K[i].find(c => c.k === k);
  for (;;) { let bi = -1, bc = null; K.forEach((L, i) => { const c = ut[i] ? null : L.find(x => !T.has(x.k)); if (c && (!bc || c.v > bc.v)) { bc = c; bi = i; } }); if (bi < 0) break; ut[bi] = bc; T.add(bc.k); }
  for (let r = 0, ny = 1; ny && r < 8; r++) { ny = 0; for (let i = 0; i < ut.length; i++) for (let j = i + 1; j < ut.length; j++) { const a = ut[j] && har(i, ut[j].k), b = ut[i] && har(j, ut[i].k); if ((a || !ut[j]) && (b || !ut[i]) && val(a) + val(b) > val(ut[i]) + val(ut[j]) + 1e-9) { ut[i] = a || null; ut[j] = b || null; ny = 1; } } }
  return ut.map(c => c ? c.k : '');
}
/* Den beste fordelingen av alt du eier (sekken, Box og laget), uten to like: [k eller ''] i samme rekkefølge som laget. Hver ting prøves på hver plass, så prøves hele laget samlet, og
   to og to byttes når laget blir bedre. Er det ikke halvannet poeng å hente, beholder alle sitt, og bare de tomhendte får noe (målingen er ikke finere enn det). */
function gjBeste(us, mo) {
  const ms = gjMons(us), E = [...gjEid(ms, 1).keys()]; if (!E.length || !ms.length) return ms.map(() => ''); const G = gjGrunn(ms, gjM(mo)), tom = ms.map(() => ''), T = new Set();
  const naa = ms.map(m => { const k = gjEn(m); if (!k || T.has(k)) return ''; T.add(k); return k; });
  const K = ms.map((m, i) => { const L = gjFaa(G, tom, i, E, 6); if (naa[i] && !L.some(c => c.k === naa[i])) L.push(...gjTopp(G, tom, i, [naa[i]], 1024)); return L.filter(c => c.v > 0 || c.k === naa[i]).map(c => Object.assign(c, { d: c.v - gjGir(G, tom, i, [c.k], 1024, 1)[0] })); });
  const hele = it => it.reduce((a, k, i) => a + (k ? (K[i].find(c => c.k === k) || { d: 0 }).d : 0), gjSjanse(G, it));   /* laget samlet, med rettingen for hver ting */
  let it = gjTildel(K.map(L => L.filter(c => c.v > 0))), s = hele(it);
  for (let r = 0, ny = 1; ny && r < 3; r++) { ny = 0; for (let i = 0; i < it.length; i++) for (const c of K[i].slice(0, 5)) { if (c.k === it[i]) continue; const x = it.slice(), j = it.indexOf(c.k); x[i] = c.k; if (j >= 0) x[j] = it[i]; const t = hele(x); if (t > s + 0.002) { it = x; s = t; ny = 1; } } }
  if (!T.size) return it; const fylt = gjTildel(K.map((L, i) => L.filter(c => naa[i] ? c.k === naa[i] : c.v > 0 && !T.has(c.k)))); return s - hele(fylt) < 0.015 ? fylt : it;
}

/* ---------- Ingen to like: hvem beholder, og hva de andre låner ---------- */
const gjToLike = ms => { const s = new Set(); for (const m of ms) { const k = gjEn(m); if (!k) continue; if (s.has(k)) return true; s.add(k); } return false; };
const _gjl = new Map(); let gjFeil = null;   /* skulle noe i regnestykket svikte, går kampen likevel (gjNod), og feilen står her. Testen passer på at det ikke skjer */
function gjLag(us, mo) {
  const ms = gjMons(us), L = ms.map(m => { const k = gjEn(m); return { u: m.u, k, b: k, fra: k ? 'egen' : '', hos: 0 }; }); if (!gjToLike(ms)) return L;
  const eid = ms.some(m => m.u != null) ? gjEid(ms, 0) : new Map(); let D;
  try { const G = gjGrunn(ms, gjM(mo)), key = [G.key, L.map(r => r.k).join(), [...eid].map(([k, e]) => k + e.fra + e.hos).join()].join('|'); D = _gjl.get(key); if (!D) { D = gjDel(G, L.map(r => r.k), eid); if (_gjl.size > 60) _gjl.clear(); _gjl.set(key, D); } }
  catch (e) { D = gjNod(L.map(r => r.k), eid); gjFeil = e; }
  D.forEach((c, i) => { if (c) { L[i].b = c.k; L[i].fra = c.fra; L[i].hos = c.hos; } }); return L;
}
/* Uten regnestykket: den første beholder, og de andre tar det første du har ledig, ellers et vanlig bær. */
function gjNod(har, eid) { const tatt = new Set(har.filter(Boolean)), sett = new Set(), alle = [...eid.keys(), 'sitrus', ...Object.keys(HELD).filter(gjVanlig)]; return har.map(k => { if (!k || !sett.has(k)) { sett.add(k); return null; } const x = alle.find(q => !tatt.has(q)), e = eid.get(x); tatt.add(x); return { k: x, fra: e ? e.fra : 'hus', hos: e ? e.hos : 0 }; }); }
/* Svaret for hver: null (som den er), eller lånet { k, fra, hos }. Tingen blir hos den som taper mest på å miste den. De andre får det beste du eier og som er ledig (sekken, så Box) når det
   veier opp for tapet. HUSET trer bare inn når ingenting av ditt gjør det, og låner bare ut VANLIGE BÆR (Oran, Sitrus og de som demper én type; NATT.md §13). Er noe av ditt likevel bedre
   enn det, brukes ditt. Den som har én Oran i sekken, står da ikke dårligere enn den som har tom sekk. Skal huset være stengt så lenge noe av ditt hjelper litt («bare når sekken er tom»),
   byttes vilkåret for egen i laaner ut med egen.v > 0. Målt på par i ligaen med tre tilfeldige ting i sekken: +0,6 i stedet for +1,2 poeng, og over to poeng verre i 9 i stedet for 7 %.
   gjHus: aldri mer enn det som trengs. Det minste bæret som klart veier opp. Er det over to poeng for mye, heller det beste av dem som veier opp uten å gi mer enn det. Ellers det beste. */
const gjVanlig = k => k === 'oran' || k === 'sitrus' || HELD[k].res != null;
const gjHus = (W, tap) => { const c = W.filter(c => c.v >= tap * 1.3 + 0.003).pop(); return c && c.v > tap + 0.02 && W.find(c => c.v >= tap && c.v <= tap + 0.02) || c || W[0]; };
function gjDel(G, har, eid) {
  const it = har.slice(), tatt = new Set(har.filter(Boolean)), ut = har.map(() => null), laan = [], plate = (i, k) => G.L[i].id === ARCEUS && HELD[k].ty != null;   /* Arceus beholder plata si og låner aldri en: typen følger den */
  const laaner = (i, k0) => {   /* v = det k0 er verdt for den, c = det den får i stedet (det beste står først i C) */
    const fri = Object.keys(HELD).filter(k => !tatt.has(k) && !plate(i, k)), B = fri.filter(gjVanlig), E = fri.filter(k => eid.has(k) && !gjVanlig(k));
    const v = gjGir(G, it, i, [k0], 1024)[0], C = gjTopp(G, it, i, B.concat(E.length > 3 ? gjTopp(G, it, i, E, 256).slice(0, 3).map(c => c.k) : E), 1024);
    const tap = Math.max(0, v), hus = gjHus(C.filter(c => gjVanlig(c.k)), tap), egen = C.find(c => eid.has(c.k)); return { v, c: egen && egen.v >= Math.min(tap, hus.v) ? egen : hus };
  };
  for (const k of new Set(tatt)) {
    const I = har.map((x, i) => i).filter(i => har[i] === k); if (I.length < 2) continue; I.forEach(i => { it[i] = ''; });
    const W = I.map(i => { const { v, c } = laaner(i, k); return { i, k, v, tap: plate(i, k) ? 9 : v - Math.max(0, c.v) }; }).sort((a, b) => b.tap - a.tap || a.i - b.i);
    it[W[0].i] = k; laan.push(...W.slice(1));
  }
  for (const { i, k } of laan.sort((a, b) => b.v - a.v || a.i - b.i)) { const { c } = laaner(i, k), e = eid.get(c.k); it[i] = c.k; tatt.add(c.k); ut[i] = { k: c.k, fra: e ? e.fra : 'hus', hos: e ? e.hos : 0 }; }
  return ut;
}
const gjKampLag = (lead, mo, us, lead2) => gjLag(gjRekke(lead, us, lead2), mo);
const gjLaan = (us, mo) => gjLag(us, mo).filter(r => r.b !== r.k);
function gjTekst(r) { const m = r && monBy(r.u); return m && r.b !== r.k && HELD[r.k] ? r.b ? tl('Only one {a} per team: {m} uses the {b}.', { a: HELD[r.k].n, m: mName(m), b: HELD[r.b].n }) : tl('Only one {a} per team.', { a: HELD[r.k].n }) : ''; }
/* Den på laget som alt holder k, når m også er på laget. Da bytter de to, også fra det gamle kortet (heldgive i ui.js), så ingen skjerm kan lage to like. */
const gjHos = (m, k) => gjOn() && m && k && m.item !== k && S.party.includes(m.u) && S.party.map(monBy).find(x => x && x !== m && x.item === k) || null;
if (typeof giveHeld === 'function') { const f = giveHeld; giveHeld = function (m, k) { const h = locked() ? null : gjHos(m, k), k0 = gjEn(m); if (!h) return f(m, k); m.item = k; if (k0) h.item = k0; else delete h.item; dupUnmark(m); dupUnmark(h); save(); return true; }; }
/* Gir k til m ('' tar den av). Svaret sier hvor den kom fra: { u, k, fra: 'sekk' | 'box' | 'lag', hos }, eller hvorfor det ikke gikk: { nei: 'laast' (laget er låst) | 'har'
   (den holder den alt) | 'eier' (du har ingen ledig) }. */
function gjGi(m, k) {
  const nei = x => ({ nei: x }); if (!m || (typeof locked === 'function' && locked())) return nei('laast'); if (gjEn(m) === (k || '')) return nei('har');
  if (!k) return giveHeld(m, '') ? { u: m.u, k: '', fra: '', hos: 0 } : nei('laast'); if (!HELD[k]) return nei('eier');
  const h = gjHos(m, k); if (h) return giveHeld(m, k) ? { u: m.u, k, fra: 'lag', hos: h.u } : nei('laast');
  if (S.items[k] > 0) return giveHeld(m, k) ? { u: m.u, k, fra: 'sekk', hos: 0 } : nei('laast');
  const b = S.mons.find(x => x !== m && x.item === k && !S.party.includes(x.u)); if (!b) return nei('eier');
  delete b.item; S.items[k] = (S.items[k] || 0) + 1; return giveHeld(m, k) ? { u: m.u, k, fra: 'box', hos: b.u } : nei('laast');
}

/* ---------- Motstanderne ---------- */
/* Den siste på laget (esset) beholder sin; de andre med noe som er tatt, får det neste i lista si. Ingen trekning, så resten av laget er som før. */
function gjUlike(team, liste) {
  const tatt = new Set();
  for (let j = team.length - 1; j >= 0; j--) {
    const m = team[j], k = m.item; if (!k) continue;
    if (tatt.has(k)) { const L = typeof liste === 'function' ? liste(m) : liste, a = L.indexOf(k); let ny = ''; for (let q = 1; q <= L.length && !ny; q++) { const x = L[(a + q) % L.length]; if (HELD[x] && !tatt.has(x)) ny = x; } if (ny) m.item = ny; else if ('src' in m) m.item = ''; else delete m.item; }
    if (m.item) tatt.add(m.item);
  }
  return team;
}
/* Samme slags ting som den mistet: bær for bær, og mer skade av noe annet for den som slår (plata til det sterkeste angrepet av egen type). */
function gjFoeTing(x) {
  const m = x.src || x, h = HELD[x.item] || {}, ty = mTypes(m), mv = (m.mv || []).map(i => MOVES[i]).filter(v => v && v[4] > 0), ph = mv.filter(v => v[4] === 1).length * 2 >= mv.length; let p = 0, pp = 0;
  for (const v of mv) { const w = (v[2] || 0) * (ty.includes(v[1]) ? 1.5 : 1); if (v[1] > 0 && w > pp) { pp = w; p = v[1]; } }
  const baer = ['sitrus', 'lum', ph ? 'liechi' : 'petaya', 'salac', 'oran'], slag = [ph ? 'muscleband' : 'wiseglasses', 'p' + p, 'scopelens', 'expertbelt'];
  return h.g === 'once' ? baer.concat(slag) : h.left ? ['sitrus', 'shellbell', 'lum'].concat(baer, slag) : slag.concat(['shellbell'], baer);
}
if (typeof divHeld === 'function') { const f = divHeld; divHeld = function (team, st) { const t = f(team, st); return gjOn() && t && t.length ? gjUlike(t, ['sitrus', 'sash', 'expertbelt', 'leftovers', 'lum', 'scopelens', 'shellbell', 'lifeorb']) : t; }; }
if (typeof gd3Items === 'function') { const f = gd3Items; gd3Items = function (team, k) { const r = f(team, k); if (gjOn()) gjUlike(team, gjFoeTing); return r; }; }

/* ---------- Kampen ---------- */
/* Lånene settes når kampen lages, så alle moduser, simuleringen av oddsen og en kamp som lagres og hentes, har de samme. B.gjl = [{ i, u, k, b, fra, hos }].
   I ekspedisjonen står de som er slått ut, over: tingen deres er fri, så en som står, får bruke sin egen (HP-en settes først etterpå i wkBattle, derfor wkHp her). */
function gjKamp(B) {
  if (!B.mode) return B;
  if (gjToLike(B.me)) {
    const R = B.mode === 'wk' && typeof wkSt === 'function' ? wkSt().run : null, inn = B.me.map((b, i) => i).filter(i => !R || !(wkHp(R, B.me[i].src.u).h <= 0)), L = gjLag(inn.map(i => B.me[i].src), gjMo(B)), ut = [], tatt = new Set(L.map(r => r.b));
    L.forEach((r, q) => { if (r.b !== r.k) { B.me[inn[q]].item = r.b; ut.push(Object.assign({ i: inn[q] }, r)); } }); if (ut.length) B.gjl = ut;
    B.me.forEach((b, i) => { if (!inn.includes(i) && tatt.has(b.item)) b.item = ''; else if (!inn.includes(i)) tatt.add(b.item); });
  }
  if (gjToLike(B.foe)) gjUlike(B.foe, gjFoeTing);
  return B;
}
{ const f = mkBattle; mkBattle = function (me, foe, tr, x) { const B = f(me, foe, tr, x); return gjOn() ? gjKamp(B) : B; }; }
/* Linjene i kampen, før egenskapene: «Only one Life Orb per team. Dialga takes the Chople Berry!» (borrows når den ikke er fra sekken). Er det tre eller flere, sies regelen
   én gang, og så to og to: «Entei takes the Lum Berry, Zekrom the Life Orb!». Høyst tre linjer, og alle nevnes. */
function gjLinjer(B) {
  const L = (B.gjl || []).filter(r => r.b && B.me[r.i]), tar = r => `${B.me[r.i].short} ${r.fra === 'sekk' ? 'takes' : 'borrows'} the ${HELD[r.b].n}`, msg = s => ({ t: 'msg', s });
  if (L.length < 3) return L.map(r => msg(`Only one ${HELD[r.k].n} per team. ${tar(r)}!`));
  const ut = [msg(`Only one of each item per team. ${tar(L[0])}!`)]; for (let i = 1; i < L.length; i += 2) { const a = L[i], b = L[i + 1]; ut.push(msg(tar(a) + (b ? `, ${(b.fra === 'sekk') === (a.fra === 'sekk') ? `${B.me[b.i].short} the ${HELD[b.b].n}` : tar(b)}` : '') + '!')); } return ut;
}
if (typeof startAbil === 'function') { const f = startAbil; startAbil = function (B) { const L = gjOn() ? gjLinjer(B) : [], ev = f(B); return L.length ? L.concat(ev) : ev; }; }

/* ---------- Prisen og tekstene ---------- */
/* Focus Sash brukes ikke opp lenger, så den koster det samme som Life Orb (NATT.md §13). Nivået er det samme, og de som har kjøpt den, beholder den. */
{ const p = HELD.sash.p; Object.defineProperty(HELD.sash, 'p', { get: () => gjOn() ? HELD.lifeorb.p : p, configurable: true, enumerable: true }); }
Object.defineProperty(HELDG[0], 1, { get: () => gjOn() ? 'Berries · back after the battle' : 'Berries · used up when they work', configurable: true, enumerable: true });
if (typeof LNO !== 'undefined') for (const [k, v] of Object.entries({
  'Only one {a} per team: {m} uses the {b}.': 'Bare én {a} per lag: {m} bruker {b}.', 'Only one {a} per team.': 'Bare én {a} per lag.'
})) if (LNO[k] == null) LNO[k] = v;
