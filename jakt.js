'use strict';
/* Fokusdex – NATT · jakt (21.12.2026, andre runde 22.12): Hunt, eide legendariske som smelter inn, packs og duplikater. Bare regler, ingen DOM; skjermene leser funksjonene
   nederst i hver del. Alt står bak nxOn('jakt'): med delen av er appen som v177. Målingene: work/sim/m_jakt.js. Testen: work/sim/t_n_jakt.js. Krokene: work/steg7/natt/KROKER.md.

   JAKTEN (c2, c4, c5). To ringer: én i gresset og én legendarisk. Du velger hvem (huntSett), og ringen fylles til den er full. Full ring er en sikker shiny. Den i gresset
   fylles av studieminutter og fangster. Den legendariske fylles av raidseire og kopier som smelter inn, og litt av studietida (JKL.tim timer per trinn). Ringene er per
   linje (gresset) eller art (legendariske); bytter du, hviler ringen og står der når du kommer tilbake. Ringen går aldri bakover. Er ringen full, og den sikre shinyen ikke tatt ennå,
   går det du samler, videre til den neste, men da teller den du jaktet på som alle andre: en lett jakt kan aldri spares opp til en tung (målt: ellers en firedel kortere vei).
   SYNKEN: det som står i en ring, er ett tall som følger lagringen som vinner, akkurat som myntene, XP-en og Pokémonene. Da kan det samme raidet, den samme kopien, den samme
   fangsten eller det samme pakkevalget aldri telle to ganger, uansett hvilken enhet det ble gjort på. Bare øktene hentes fra lagringen som taper (journalen, jrMerge), og de gir
   minuttene på nytt i ringen de gikk til (merkene jg, jl og jp i S.jr). Skaden mot First Light og kvelden som er brukt (S.jk.e), flettes med det største tallet, og hvem du
   jakter på, er det siste valget (tidsstemplet). */

/* ---------- Tallene (stilt med work/sim/m_jakt.js) ---------- */
/* Poengene i en ring i gresset etter klassen (common, uncommon, rare, epic), og gangeren etter karakteren til den beste formen (A og under, S, SS, SS+; JKGC i facPow). */
const JKR = [1000, 1200, 1800, 2100], JKG = [1, 1.2, 1.4, 1.6], JKGC = [78, 85, 92];
/* Poengene: ett per studieminutt (halvt etter dagstaket), any for en fangst, hit + ch per ledd i kjeden (til chm ledd) for en av linja du jakter på.
   JKH = poeng per studietime i vanlig spill (målt), bare til «omtrent så mange timer igjen». */
const JKP = { any: 2, hit: 8, ch: 0.5, chm: 20 }, JKH = [80, 75, 78, 68];
/* Hvor ofte et vanlig møte blir den du jakter på, etter klassen. Det tar bare plassen til et møte i samme klasse (common og uncommon regnes som én), så jakten gir
   verken flere eller sjeldnere møter enn før, og myntene står. JKSP = ringen går forbi en fjerdedel: da er ett av møtene den, uansett klasse. */
const JKQ = [0.45, 0.45, 0.6, 1], JKSP = 4;
/* Kjeden: et bom koster JKTAP[0] ledd, og stikker den av eller slippes, JKTAP[1] (før: hele kjeden). JKKC = taket for shiny-sjansen i kjeden mens du jakter, men det er alltid minst JKKG
   ganger sjansen i gresset akkurat nå (Shiny Charm, røkelse, Lucky Day), og aldri over taket fra før (SH2G.kcap, 1 av 50). Så kjeden er aldri dårligere enn gresset rundt den. */
const JKTAP = [3, 6], JKKC = 1 / 200, JKKG = 2;
/* DE LEGENDARISKE: n trinn i ringen (ganget med JKGL etter karakteren). tim = studietimer per trinn (samme vekt etter dagstaket som i gresset). win = seier over den du jakter på, oth = over en annen,
   mlt = en kopi som smelter inn (Jazz: «shiny-jakten ett trinn»; ett til når alle hjørnene alt er gull), pz = tillegget for et Prism Lure, tap = delen av ringen en tapt shiny gir.
   win er på tre stjerner; se JKST.
   prv = et raid du prøvde og tapte: én gang per raid, og seieren trekker det fra (R.jt), så et tap aldri gir like mye som en seier, og to tap aldri mer enn ett trinn.
   JKRS = shiny-sjansen i et raid: med Prism Lure, og i et raid du har valgt selv. */
const JKL = { n: 16, tim: 20, win: 4, oth: 2, prv: 1, mlt: 1, pz: 2, tap: 0.5 }, JKGL = [1, 1.15, 1.25, 1.35], JKRS = [1 / 25, 1 / 100];
/* Trinnene følger stjernene du vant på (B.rn.st i raidn.js; uten dem er alle raid tre stjerner): 2, 3, 4, 5 og 6 mot den du jakter på. Så lønner det seg å gå så høyt laget tåler, også for
   jakten (ekte kamper med lagringen til Jazz: 1 500 uker hver, 0,82 skinnende legendariske i uka på den anbefalte mot 0,75 på alltid én stjerne, og like mange mynter; med 4, 4, 4, 5 og 6 var det 0,85 mot 0,98 på 600 uker).
   Over en annen gir en seier alltid JKL.oth. Et tap gir alltid mindre enn en seier. */
const JKST = [0, -2, -1, 0, 1, 2], jkVinn = (mine, st, pz) => (mine ? JKL.win + (JKST[st == null ? 3 : st] || 0) : JKL.oth) + (pz ? JKL.pz : 0), jkStj = B => B && B.rn && B.rn.st >= 1 && B.rn.st <= 5 ? B.rn.st | 0 : 3;
/* Gullhjørnet (m.bd, en bit per verdi): JKB mer i verdien, for godt. Seks hjørner er fullt. */
const JKB = 0.02;
/* First Light: kronet én av JKKR. En tapt kamp: skaden sitter i til neste kveld, minst JKSMI av full HP og til sammen høyst JKSLM. Etter JKVIL tapte kvelder kommer den med deg uten kamp:
   slitasjen alene er ikke et løfte (målt: et lag på ett medlem trenger den femte kvelden i 17 % av jaktene, og uten den sto noen av dem fast for alltid). */
const JKKR = 8, JKSMI = 0.15, JKSLM = 0.98, JKVIL = 4;
let JKTEST = 0;   /* testene: feil kastes i stedet for å svelges */
const jkTry = f => { try { return f(); } catch (e) { if (JKTEST) throw e; return null; } };
/* Tallene til skjermene og hjelpen, så ingen tekst skriver dem på nytt. */
const huntTall = () => ({ gress: { minutt: 1, fangst: JKP.any, mine: JKP.hit }, leg: { mine: JKL.win, stj: [1, 2, 3, 4, 5].map(st => jkVinn(1, st, 0)), andre: JKL.oth, tap: JKL.prv, kopi: JKL.mlt, lokk: JKL.pz, timer: JKL.tim }, kjede: { bom: JKTAP[0], slipp: JKTAP[1], tak: JKKC, gress: JKKG }, pakke: { min: JKPT[0], evne: JKPT[1], mote: JKPM }, sjanse: { lokk: JKRS[0], valgt: JKRS[1] }, hjorne: JKB, kronet: JKKR, kvelder: JKVIL + 1 });

/* ---------- Tilstanden: S.jk ---------- */
/* v versjonen · t0 da jakten ble slått på · t { g: gresset, l: legendarisk, s: den aktive } med { id, at, a: valgt av appen } · p det som står i hver ring · c rundene ringen er brukt ·
   z størrelsen (låst når ringen får sitt første poeng) · q S.uid sist den sikre shinyen sto ute (jkAlt) · k kjedene som hviler · e First Light per art · g valgene fra pakkene
   [pakke, minutter, poeng, nummer] · gn det siste nummeret · n antall fullført · lg de siste · sp møter ringen skylder deg · f formen du valgte per ring · a det som er arvet fra en jakt født på en annen enhet (jkArv) · pb en shiny i en kamp som er i
   gang. PÅ RAIDET (S.raid og S.praid): jt = trinnene et tap alt ga, sp = shiny-sjansen det ble trukket med. I JOURNALEN (S.jr): jg og jl = ringene som fikk minuttene, jp = poengene. */
const jkNy = () => ({ v: 2, t0: 0, t: { g: null, l: null, s: null }, p: {}, c: {}, z: {}, q: {}, k: {}, e: {}, g: [], gn: 0, n: { g: 0, l: 0, m: 0 }, lg: [], sp: {}, f: {}, a: {}, pb: null });
let _jkOk = null;
function jkS() {
  let J = S.jk; if (J && J === _jkOk) return J;
  const N = jkNy(); if (!J || typeof J !== 'object' || J.v !== N.v) J = {};
  for (const k in N) { const v = J[k], n = N[k]; if (v == null || typeof v !== typeof n && n !== null || Array.isArray(v) !== Array.isArray(n) && n !== null) J[k] = n; }
  for (const k in N.t) if (!J.t[k] || typeof J.t[k] !== 'object') J.t[k] = null;
  for (const k in N.n) J.n[k] = +J.n[k] || 0;
  J.g = J.g.filter(g => Array.isArray(g) && g.length > 3);
  if (!J.t0 && nxOn('jakt')) J.t0 = Date.now();
  S.jk = J; return (_jkOk = J);
}
const jkKey = id => isLeg(id) ? id : lineRoot(id);
/* Karakteren: 0 = A eller lavere, 1 = S, 2 = SS, 3 = SS+. rate.js kan ta over med nxHook('jkGrad', 'rate', …). */
const jkGrad0 = id => { const p = typeof facPow === 'function' ? facPow(id) || 0 : 0; return JKGC.filter(c => p >= c).length; };
const jkGrad = id => nx('jkGrad', jkGrad0, id);
function jkLinje(r) { const out = [r]; for (let i = 0; i < out.length; i++) for (const x of EVO[out[i]] || []) if (!isLeg(x) && !out.includes(x)) out.push(x); return out; }
const jkTopp = k => isLeg(k) ? jkGrad(k) : Math.max(...jkLinje(+k).map(jkGrad));
const jkStr0 = k => Math.round(isLeg(k) ? JKL.n * JKGL[jkTopp(k)] : (JKR[tierOf(k)] || JKR[0]) * JKG[jkTopp(k)]);
const jkStr = k => jkS().z[k] || jkStr0(+k);
const jkHar = k => Math.max(0, +jkS().p[k] || 0);
const jkFull = k => jkHar(k) >= jkStr(k) - 1e-6;
const jkRund = n => Math.round(n * 1e5) / 1e5;
function jkAdd(k, n) { if (!(n > 0)) return; const J = jkS(); if (!J.z[k]) J.z[k] = jkStr0(+k); J.p[k] = jkRund(jkHar(k) + n); }
/* Tar ut en full ring. Svaret er det som var til overs. */
function jkUt(k) { const J = jkS(), r = Math.max(0, jkRund(jkHar(k) - jkStr(k))); J.c[k] = (J.c[k] | 0) + 1; for (const o of [J.p, J.z, J.q, J.sp]) delete o[k]; return r; }

/* ---------- Hvem du jakter på ---------- */
const jkEier = id => S.mons.some(m => m.id === id);
const jkKan = id => id >= 1 && id <= DEX.length && (isLeg(id) ? !!LEG[id] && jkEier(id) : !!S.caught[id]);
/* Målet av et slag ('g' = gresset, 'l' = legendarisk), eller null når det ikke er valgt eller ikke kan jaktes på lenger (ringen hviler). */
function jkMaal(kd) { const T = jkS().t[kd]; return T && T.id && jkKan(T.id) ? T : null; }
function jkAktiv() { const s = jkS().t.s, a = s && s.k; return a && jkMaal(a) ? a : jkMaal('g') ? 'g' : jkMaal('l') ? 'l' : ''; }
const jkNaa = kd => { const T = jkS().t[kd]; return Math.max(Date.now(), T && T.at ? T.at + 1 : 0); };
const jkHarShiny = k => { const l = isLeg(k) ? [+k] : jkLinje(+k), o = S.pgsd || {}; return l.some(id => o[id]) || S.mons.some(m => m.sh === 1 && l.includes(m.id)); };
/* Kjeden følger jakten: den gamle hviler (S.jk.k) og den nye tar over der den slapp. Møter fra den gamle kjeden blir vanlige, og de av den nye linja som venter, blir med. */
function jkKjede(r) {
  const J = jkS(), C = S.chain; if (C && C.id === r) return;
  if (C && C.n > 1) { J.k[C.id] = C.n; const l = Object.keys(J.k); if (l.length > 24) delete J.k[l.sort((a, b) => J.k[a] - J.k[b])[0]]; }
  S.chain = { id: r, n: Math.max(1, J.k[r] | 0), sg: rnd(3) }; delete J.k[r];
  for (const e of S.pend) if (e && e.ch != null && lineRoot(e.id) !== r) delete e.ch;
  for (const e of S.pend) if (e && lineRoot(e.id) === r && plainEnc(e)) e.ch = S.chain.n;
}
/* Forslaget når ingen er valgt: laget og favorittene først, så de sterkeste; en linje du alt har som shiny, kommer sist. */
function jkForslag(kd) {
  const P = new Set(S.party), best = {};
  for (const m of S.mons) { if ((kd === 'l') !== isLeg(m.id) || m.sh === 2 || (kd === 'l' && !LEG[m.id])) continue; const k = jkKey(m.id), v = (P.has(m.u) ? 4000 : 0) + (m.fav ? 2000 : 0) + (typeof facPow === 'function' ? facPow(m.id) || 0 : 0); if (!(best[k] && best[k][0] >= v)) best[k] = [v, m.id]; }
  let x = null; for (const k in best) { const v = best[k][0] - (jkHarShiny(+k) ? 1e5 : 0); if (!x || v > x[0]) x = [v, best[k][1]]; }
  return x ? x[1] : 0;
}
/* Velg den du jakter på: arten (formen du vil ha), i gresset eller legendarisk. En vanlig må være fanget, en legendarisk må du ha. Nei: 'off', 'own' (du har den ikke ennå) eller 'noraid'
   (Phione: den kommer aldri i et raid, så ingen seier kan fylle ringen). */
function huntSett(id) {
  id = +id; if (!nxOn('jakt')) return { ok: 0, why: 'off' }; if (!jkKan(id)) return { ok: 0, why: id >= 1 && id <= DEX.length && isLeg(id) && !LEG[id] ? 'noraid' : 'own' };
  const J = jkS(), kd = isLeg(id) ? 'l' : 'g'; J.t[kd] = { id, at: jkNaa(kd) }; J.t.s = { k: kd, at: Math.max(Date.now(), J.t.s && J.t.s.at ? J.t.s.at + 1 : 0) };
  jkFix(); save(); return Object.assign({ ok: 1 }, huntNaa(kd));
}
/* Slutt å jakte (slag: 'gress' eller 'leg'; standard: den aktive). Ringen står, og øktene i mellomtiden telles når du velger en igjen (de siste tolv, jkJour). */
function huntSlipp(slag) { const kd = slag ? (slag === 'leg' || slag === 'l' ? 'l' : 'g') : jkAktiv(); if (!nxOn('jakt') || !kd) return false; jkS().t[kd] = { id: 0, at: jkNaa(kd) }; save(); return true; }

/* ---------- Ringen, slik skjermene tegner den ---------- */
/* f = hvor full (0–1) · har og str = poengene (gresset) eller trinnene (legendarisk) · timer = studietimer igjen i gresset · seire = seire igjen for en legendarisk (4 trinn hver) ·
   over = det som går videre til neste ring · aktiv = den du valgte sist · auto = foreslått av appen. */
function jkRing(k, id) {
  const J = jkS(), z = jkStr(k), h = jkHar(k), leg = isLeg(k), rest = jkFull(k) ? 0 : Math.max(0, z - h), T = J.t[leg ? 'l' : 'g'] || {}, ny = isLeg(id) ? id : jkForm(id), en = n => Math.round(n * 10) / 10;
  return { key: +k, id, form: ny, navn: D(id)[0], leg: leg ? 1 : 0, t: tierOf(id), grad: jkTopp(k), f: rest ? Math.min(1, h / z) : 1, har: en(Math.min(h, z)), str: z, over: en(Math.max(0, h - z)), full: rest ? 0 : 1,
    timer: leg ? 0 : Math.max(rest > 0 ? 0.5 : 0, Math.round(rest / JKH[tierOf(k)] * 2) / 2), seire: leg ? Math.ceil(rest / JKL.win) : 0,
    shiny: jkHarShiny(k) ? 1 : 0, auto: T.id === id && T.a ? 1 : 0, aktiv: T.id === id && jkAktiv() === (leg ? 'l' : 'g') ? 1 : 0, kjede: !leg && S.chain && S.chain.id === +k ? S.chain.n : 0 };
}
/* Jakten nå. slag: 'gress', 'leg', ellers den aktive. null = ingen. */
function huntNaa(slag) {
  if (!nxOn('jakt')) return null; const kd = slag === 'gress' || slag === 'g' ? 'g' : slag === 'leg' || slag === 'l' ? 'l' : jkAktiv(), T = kd && jkMaal(kd);
  return T ? jkRing(jkKey(T.id), T.id) : null;
}
/* Er møtet e (fra S.pend) den du jakter på? 0 = nei, 1 = ja, 2 = den sikre shinyen ringen ga. Til tua, prikken og scenen. */
function jaktMote(e) { if (!nxOn('jakt') || !e) return 0; if (e.jk != null) return 2; const T = jkMaal(isLeg(e.id) ? 'l' : 'g'); return T && jkKey(T.id) === jkKey(e.id) ? 1 : 0; }
/* De du kan velge. slag som over (standard: alle), sok = tekst i navnet. Én rad per linje eller legendarisk art: ringen, hvor lang den er
   (lang: studietimer, eller seire), hvor sterk den beste formen du har er (kraft 0–100, grad 0–3 = A, S, SS, SS+), og om du har den som shiny. */
function huntListe(slag, sok) {
  if (!nxOn('jakt')) return []; const q = String(sok || '').trim().toLowerCase(), out = [], P = new Set(S.party.map(u => { const m = monBy(u); return m ? jkKey(m.id) : 0; })), sett = {};
  const T = { g: jkMaal('g'), l: jkMaal('l') };
  for (const x in S.caught) {
    const id = +x; if (!S.caught[x] || !jkKan(id)) continue; const leg = isLeg(id), k = jkKey(id);
    if (slag && (slag === 'leg' || slag === 'l') !== leg) continue;
    (sett[k] = sett[k] || { k, leg, l: [] }).l.push(id);
  }
  for (const k in sett) {
    const G = sett[k], t = T[G.leg ? 'l' : 'g'], best = t && jkKey(t.id) === G.k ? t.id : G.l.slice().sort((a, b) => stageOf(b) - stageOf(a) || (typeof facPow === 'function' ? (facPow(b) || 0) - (facPow(a) || 0) : 0) || a - b)[0];
    if (q && !G.l.some(id => D(id)[0].toLowerCase().includes(q))) continue;
    const r = jkRing(G.k, best); r.former = G.l.sort((a, b) => a - b); r.lag = P.has(G.k) ? 1 : 0; r.kraft = Math.max(...G.l.map(id => typeof facPow === 'function' ? facPow(id) || 0 : 0)); r.lang = G.leg ? Math.ceil(r.str / JKL.win) : Math.round(r.str / JKH[tierOf(G.k)]); out.push(r);
  }
  return out.sort((a, b) => b.aktiv - a.aktiv || (b.f > 0) - (a.f > 0) || a.shiny - b.shiny || b.lag - a.lag || b.grad - a.grad || b.t - a.t || a.key - b.key);
}
/* Formen den sikre shinyen kommer i: den du valgte, når laget har nivået for det; ellers den lengst utviklede på veien dit. */
function jkForm(id) { const P = refLv(); let x = id; while (reqLv(x) > P && D(x)[4]) x = D(x)[4]; return x; }

/* ---------- Vedlikeholdet: det som skal finnes, finnes ---------- */
/* Trygg å kalle når som helst (lett = uten journalen, midt i en fletting): forslaget når du ikke har valgt, økter som ikke er talt (gjort i en eldre app), kjeden, den sikre shinyen
   i gresset, First Light i raidlista, og en shiny som ble borte da appen ble lukket. */
function jkFix(lett) {
  if (!nxOn('jakt') || !S.mons.length) return; const J = jkS(); if (!Array.isArray(S.pend) || S.pend.some(e => !e)) S.pend = (Array.isArray(S.pend) ? S.pend : []).filter(Boolean);   /* tomme plasser stopper gresset */
  /* Ingen valgt ennå, eller en foreslått som du ikke har lenger: appen foreslår (a = 1), så ingen minutter går tapt. Et valg du har gjort selv, står. */
  for (const kd of ['g', 'l']) { const t = J.t[kd]; if (t && !(t.a && !jkKan(t.id))) continue; const id = jkForslag(kd); J.t[kd] = id ? { id, at: t && t.at || 1, a: 1 } : null; }
  if (!lett) jkJour();
  const T = jkMaal('g'); if (T) { const k = lineRoot(T.id); J.f[k] = T.id; jkKjede(k); }
  /* Det som er til overs i en ring som brukes her, kan fylle den neste med en gang: derfor en runde til. */
  for (let i = 0, n = -1; i < 9 && n !== J.n.g + J.n.l; i++) { n = J.n.g + J.n.l; for (const k of Object.keys(J.p)) if (jkFull(k)) { if (isLeg(k)) jkLys(+k); else jkSikker(+k); } }
  if ((S.praid || []).some(R => R && R.jk && !jkFull(R.id))) S.praid = S.praid.filter(R => !(R && R.jk && !jkFull(R.id)));   /* en angret kopi: ringen er ikke full lenger */
  /* En shiny i et pakke-raid som ble borte da appen ble lukket midt i kampen: ringen til arten får det et tap gir. */
  if (J.pb && !(S.live && S.live.m === 'raid')) { const b = J.pb; J.pb = null; if (typeof BT === 'undefined' || !BT.B) jkTapt(b.id); }
  for (const R of S.praid || []) if (!R.iv && !R.jk) R.iv = jkIv();
}
/* Skjermene som leser raidene som venter (enkRaids i enk.js, byen og kortet på Home), rydder først: skifter dagen mens appen står åpen, er First Light tilbake i det første spørsmålet. */
nxHook('praids', 'jakt', old => { jkTry(jkFix); return old(); });
/* RINGEN ER BRUKT: den sikre shinyen (mon) er din. Er det den du jaktet på, foreslår appen den neste (aldri en du alt har som shiny), og det som var til overs, følger med til den du
   jakter på nå. Den samme slutten for gresset, First Light og en som ble fanget i en eldre app. */
function jkFerdig(k, mon, x) {
  const J = jkS(), kd = isLeg(k) ? 'l' : 'g', T = jkMaal(kd), rest = jkUt(k); mon.hu = dayKey(); J.n[kd]++; J.lg.push(Object.assign({ id: mon.id, d: dayKey(), u: mon.u }, x)); if (J.lg.length > 12) J.lg.shift();
  if (T && jkKey(T.id) === +k) { const n = jkForslag(kd); if (n && jkKey(n) !== +k && !jkHarShiny(jkKey(n))) J.t[kd] = { id: n, at: jkNaa(kd), a: 1 }; }
  const N = jkMaal(kd); if (rest > 0) jkAdd(N ? jkKey(N.id) : +k, rest); return N ? N.id : 0;
}
/* Den sikre shinyen som ring k skylder deg, er alt din: fanget i en eldre app, eller med natta av, der ringen ikke ble brukt. S.jk.q = S.uid sist den sto ute; en ny Pokémon får alltid et
   høyere nummer. En annen shiny av linja flytter grensen (addMon under), så bare en fanget utenfor denne appen treffer her. */
function jkAlt(k) { const q = jkS().q[k]; if (!(q > 0)) return null; const l = isLeg(k) ? [+k] : jkLinje(+k); return S.mons.find(m => m.sh === 1 && m.u >= q && l.includes(m.id)) || null; }
{ const f0 = addMon; addMon = function (...a) { const m = f0(...a); if (m && m.sh === 1 && S.jk && nxOn('jakt')) { const J = jkS(), k = jkKey(m.id); if (J.q[k]) J.q[k] = S.uid; } return m; }; }
/* Den sikre shinyen: står i gresset til den er fanget. Slippes den eller stikker den av, legges den tilbake. */
function jkSikker(k) {
  const J = jkS(); if (S.pend.some(e => e && e.jk === k)) { J.q[k] = S.uid; return; } const m = jkAlt(k); if (m) { jkFerdig(k, m); return; }
  const T = J.t.g, id = T && T.id && lineRoot(T.id) === k ? T.id : J.f[k] || k, e = genEnc({ ids: [jkForm(id)] }); e.sh = 1; e.sure = 1; e.jk = k; S.pend.unshift(e); J.q[k] = S.uid;
}
/* Minuttene som teller i ringene, ett sted for alle: alle innenfor dagsmålet, halvparten av resten. m0 = dagens minutter før økta. Andre ting enn fag teller halvt mot dagsmålet (rateOf). */
const jkVekt = (fag, real) => { const w = rateOf(fag); return w === 1 ? real : Math.round(real * w); };
function jkMin(fag, real, m0) { const w = rateOf(fag), ok = Math.max(0, Math.min(jkVekt(fag, real), S.cap - m0)), okr = w === 1 ? ok : Math.min(real, Math.round(ok / w)); return okr + (real - okr) * 0.5; }
/* Økter i journalen som ringen ikke har fått: gjort i en eldre app, med delen av, eller før du hadde noen å jakte på. De teller det samme som de ville gjort da (m0 = dagen uten øktene fra
   og med den), og merket i journalen gjør at de teller én gang. */
function jkJour() {
  const J = jkS(), G = jkMaal('g'), L = jkMaal('l'), dag = {}; if (!Array.isArray(S.jr) || !(G || L)) return;
  for (const x of S.jr.slice().reverse()) {
    if (!x || !x.d) continue; const r = Math.max(0, Math.min(720, x.r | 0)), s = dag[x.d] = (dag[x.d] || 0) + jkVekt(x.f, r); if (!(x.t >= J.t0) || !r) continue;
    const a = G && !x.jg, b = L && !x.jl; if (!a && !b) continue; const n = jkMin(x.f, r, Math.max(0, ((S.log[x.d] || {}).m || 0) - s));
    x.jp = n; if (a) jkAdd(x.jg = lineRoot(G.id), n); if (b) jkAdd(x.jl = L.id, n / 60 / JKL.tim);
  }
}
{ const f0 = adopt; adopt = function (o) { const r = f0(o); if (nxOn('jakt')) jkTry(() => jkFix(1)); return r; }; }
/* FLETTINGEN. First Light: er ringen i den samme runden på begge, gjelder den største skaden, de fleste kveldene og den siste brukte kvelden, så et brukt forsøk aldri kommer tilbake og
   skaden aldri blir borte. Er rundene ulike, er den ene alt vunnet: da beholder lagringen som vant, sin egen (er ringen dens full, er det den som gjelder, med skaden du gjorde der). */
function jkFlettE(a) {
  if (!a || a.v !== 2 || !a.e || typeof a.e !== 'object') return false; const J = jkS(); let ch = false;
  for (const id in a.e) {
    const x = a.e[id], y = J.e[id]; if (!x || typeof x !== 'object' || !LEG[id] || ((a.c || {})[id] | 0) !== (J.c[id] | 0)) continue;
    if (!y) { J.e[id] = Object.assign({}, x, { k: 0 }); ch = true; continue; }
    const st = (p, q) => (p || '') > (q || '') ? p : q, n = { w: Math.max(+x.w || 0, +y.w || 0), n: Math.max(x.n | 0, y.n | 0), d: st(x.d, y.d) || '', nd: st(x.nd, y.nd) || '', at: x.at && x.at < y.at ? x.at : y.at, nat: y.nat != null ? y.nat : x.nat != null ? x.nat : null, st: Math.min(x.st || 9, y.st || 9) }; if (n.st > 5) delete n.st;
    for (const q in n) if (y[q] !== n[q]) { y[q] = n[q]; ch = true; }
  }
  return ch;
}
function jkFlett(o) {
  const a = o && o.jk; if (!nxOn('jakt') || !a || typeof a !== 'object' || a.v !== 2) return false; if (S.mons.length && jkFremmed(a)) { jkArv(o); jkTry(() => jkFix(1)); return true; } const J = jkS(); let ch = jkFlettE(a);
  for (const kd of ['g', 'l', 's']) { const x = a.t && a.t[kd], y = J.t[kd]; if (x && +x.at > (y ? +y.at || 0 : 0)) { J.t[kd] = Object.assign({}, x); ch = true; } }
  if (ch) jkTry(() => jkFix(1)); return ch;
}
/* TO JAKTER SOM ER FØDT HVER FOR SEG. Lagringen som gjelder, har aldri møtt jakten til den andre: den kommer fra en app uten feltet, eller feltet ble laget på nytt her før de to møttes (t0 er
   ulik). Da gjelder den eldste jakten, og det denne har samlet selv, legges til. Øktene kjennes igjen i journalen: de bare den andre har, hentes av jrMerge rett etterpå (minuttene trekkes fra
   her), de begge har, får merkene fra den som talte dem, og de bare denne har, teller jkJour. Pakkevalgene er lagringens egne (myntene følger den). En shiny jakten ga den andre, og som ikke
   finnes her, gir ringen full igjen. */
const jkTomt = J => ['p', 'c', 'e', 'g', 'lg'].every(k => !Object.keys(J[k] || {}).length);
const jkFremmed = a => !S.jk || (S.jk.t0 !== a.t0 && (jkTomt(S.jk) || S.jk.t0 > a.t0));
function jkArv(p) {
  const U = jkS(), l = (Array.isArray(S.jr) ? S.jr : []).filter(Boolean), der = new Map((Array.isArray(p.jr) ? p.jr : []).filter(Boolean).map(x => [x.t, x])), eldst = der.size >= JRN ? Math.min(...der.keys()) : 0, eget = {};
  const okt = (x, f) => { if (x.jp > 0) { if (x.jg) f(x.jg, x.jp); if (x.jl) f(x.jl, x.jp / 60 / JKL.tim); } };
  if (l.length < JRN || l[0].t <= U.t0) { Object.assign(eget, U.p); for (const x of l) okt(x, (k, n) => { if (eget[k]) eget[k] -= n; }); }   /* fangster, raid og kopier; er noen av øktene for gamle for journalen, kan de ikke skilles ut */
  const J = JSON.parse(JSON.stringify(p.jk)), T = J.t || {}; S.jk = J; _jkOk = null; jkS();
  for (const kd in J.t) if (U.t[kd] && +U.t[kd].at > (T[kd] ? +T[kd].at || 0 : 0)) J.t[kd] = U.t[kd];
  for (const x of jrMissing(p, S)) okt(x, (k, n) => { if (J.p[k] > 0) J.p[k] = Math.max(0, jkRund(J.p[k] - n)); });
  /* J.a = det som alt er lagt til fra denne jakten: de to kan møtes flere ganger før den andre enheten har fått svaret. */
  const alt = J.a[U.t0] || {}, mer = q => { const fra = q === 'p' ? eget : U[q]; for (const k in fra) { const n = fra[k] - ((alt[q] || {})[k] || 0); if (n > 1e-4) J[q][k] = jkRund((+J[q][k] || 0) + n); } }; ['p', 'c', 'n'].forEach(mer);
  for (const k in eget) if (J.p[k] > 0 && !J.z[k]) J.z[k] = U.z[k] || jkStr0(+k); J.a = { [U.t0]: { p: eget, c: Object.assign({}, U.c), n: Object.assign({}, U.n) } };
  J.t0 = Math.min(J.t0 || U.t0, U.t0); J.g = U.g; J.gn = Math.max(J.gn, U.gn); J.pb = U.pb; J.q = U.q; for (const k of ['k', 'sp', 'f']) Object.assign(J[k], U[k]); jkFlettE({ v: 2, e: U.e, c: J.c });
  for (const g of J.lg) { const k = g && jkKey(g.id); if (k && !jkFull(k) && (p.mons || []).some(m => m && m.u === g.u && m.sh === 1) && !S.mons.some(m => m.sh === 1 && jkKey(m.id) === k)) { J.z[k] = jkStr0(k); J.p[k] = J.z[k]; } }
  J.lg = J.lg.concat(U.lg.filter(g => g && !J.lg.some(h => h && h.u === g.u && h.id === g.id && h.d === g.d))).slice(-12); const G = jkMaal('g'), L = jkMaal('l');
  for (const x of l) { const y = der.get(x.t); if (!y && x.t < eldst) { if (G && !x.jg) x.jg = lineRoot(G.id); if (L && !x.jl) x.jl = L.id; } else for (const q of ['jg', 'jl', 'jp']) if (y && y[q]) x[q] = y[q]; else delete x[q]; }
}
mergeReg(jkFlett);
/* carry går også når bare lagringen byttes (ghLink), uten flettingen: forsøket og skaden følger med der også. */
carryReg(p => { if (!nxOn('jakt') || !p || !p.jk || p.jk.v !== 2 || !S.mons.length) return; if (jkFremmed(p.jk)) jkArv(p); else if (!jkFlettE(p.jk)) return; jkTry(() => jkFix(1)); });
/* En økt som hentes fra den andre lagringen (grant med again), går i ringen den gikk i der (merkene i journalen dens). */
let JKJP = null;
{ const f0 = jrMerge; jrMerge = function (p) { JKJP = p; try { return f0(p); } finally { JKJP = null; if (nxOn('jakt')) jkTry(jkFix); } }; }

/* ---------- Økta: minuttene, og den du jakter på dukker opp ---------- */
{ const f0 = grant; grant = function (fag, real, full, plan, re) {
    if (!nxOn('jakt')) return f0(fag, real, full, plan, re);
    const d = re && re.again && re.d ? re.d : dayKey(), n = jkMin(fag, real, (S.log[d] && S.log[d].m) || 0); jkTry(jkFix); const R = f0(fag, real, full, plan, re); jkTry(() => jkOkt(R, n, re)); return R; }; }
/* Poengene går i ringen i gresset, og de samme minuttene i den legendariske. R.jk = det økta ga i gresset, R.jkl = i den legendariske (n = trinn, med desimaler). */
function jkOkt(R, pts, re) {
  const J = jkS(), G = jkMaal('g'), L = jkMaal('l'), t = re && re.t ? re.t : S.lastEnd - R.min * 60000, x = (Array.isArray(S.jr) ? S.jr : []).find(y => y && y.t === t && !y.jg && !y.jl) || null;
  /* Hentet fra den andre lagringen: i ringen den gikk i der, så lenge ringen er i den samme runden her (er den brukt i mellomtiden, får den du jakter på nå, dem). */
  const p = re && re.again ? JKJP : null, y = p && Array.isArray(p.jr) ? p.jr.find(z => z && z.t === t) : null, der = k => k && (((p.jk || {}).c || {})[k] | 0) === (J.c[k] | 0) ? k : 0, kg = y && der(y.jg) || (G ? lineRoot(G.id) : 0), kl = y && der(y.jl) || (L ? L.id : 0);
  if (x) { x.jp = pts; if (kg) x.jg = kg; if (kl) x.jl = kl; }
  if (kg) {
    const id = G && lineRoot(G.id) === kg ? G.id : J.f[kg] || kg, a = jkRing(kg, id); jkAdd(kg, pts); const b = jkRing(kg, id); if (b.f < 1 && Math.floor(a.f * JKSP) < Math.floor(b.f * JKSP)) J.sp[kg] = 1;
    R.jk = { id, key: kg, p: pts, f0: a.f, f1: b.f, full: b.full && !a.full ? 1 : 0, sett: G ? jkPlass(R.enc | 0, G) : 0 };
  }
  if (kl) { const n = pts / 60 / JKL.tim, a = jkRing(kl, kl); jkAdd(kl, n); const b = jkRing(kl, kl); R.jkl = { id: kl, key: kl, navn: b.navn, n: jkRund(n), f0: a.f, f1: b.f, full: b.full && !a.full ? 1 : 0 }; }
  jkFix(); save(true);
}
/* De siste n møtene i gresset er de nye: noen av dem blir den du jakter på (JKQ). En shiny forblir shiny. Skylder ringen deg et møte (JKSP), er ett av dem den. */
function jkPlass(n, T) {
  if (!(n > 0)) return 0; const J = jkS(), r = lineRoot(T.id), t = tierOf(r), L = S.pend.slice(-n); let c = 0;
  const kan = e => e && !e.myst && !e.sure && !e.pk && !e.iv && !e.rr && e.ch == null && e.t < 4 && !isLeg(e.id) && S.caught[e.id];
  const bytt = e => { S.pend[S.pend.indexOf(e)] = jkMote(T, e.sh); c++; };
  for (const e of L) if (kan(e) && lineRoot(e.id) !== r && (t <= 1 ? e.t <= 1 : e.t === t) && Math.random() < JKQ[t]) bytt(e);
  if (J.sp[r]) { if (!c) { const e = L.filter(e => kan(e) && e.t <= t && !e.sh).sort((a, b) => b.t - a.t)[0]; if (e) bytt(e); } if (c) delete J.sp[r]; }
  return c;
}
/* Et møte med den du jakter på, i kjeden når den er din. sh0 = trekket fra møtet det tar plassen til. Det er trukket med sjansen i gresset; i kjeden trekkes det som mangler opp til
   sjansen der (chainOdds), så den du jakter på, alltid har nøyaktig den sjansen gressNaa().kjede.sjanse viser (før: gressets, mens skjermen sa kjedens). */
const jkMer = (p, g) => p > g ? Math.random() < (p - g) / (1 - g) : false;
function jkMote(T, sh0) {
  const x = genEnc({ ids: [jkForm(T.id)], gr: 1 }), C = S.chain && S.chain.id === lineRoot(T.id) ? S.chain : null; if (sh0 != null) x.sh = sh0; x.jh = 1;
  if (C && !x.sh && jkMer(chainOdds(C.n, x.id), encShP({ gr: 1 }, x.id))) x.sh = 1; if (C && !x.sh) x.ch = C.n; return x;
}
/* Shiny-trinnet i enga (combo 20) gjelder også den du jakter på: den får den beste av de to sjansene, kjedens og trinnets. */
{ const f0 = engShRoll; engShRoll = function () {
    let n = f0(); if (!nxOn('jakt') || !engDay().sh) return n;
    for (const e of S.pend) if (e && e.jh && e.ch != null && !e.sh && !e.es) { e.es = 1; if (jkMer(Math.min(typeof sh2On === 'function' && sh2On() ? SH2G.cap : SHINYCAP, encShP({ gr: 1 }, e.id) * ENGSH), chainOdds(e.ch, e.id))) { e.sh = 1; delete e.ch; n++; } }
    return n; }; }

/* ---------- Fangsten i gresset ---------- */
/* Poengene for en fangst, og ringen som tas ut når den sikre shinyen er din. JKF = det kastet ga (r.jk på svaret fra engThrow og throwBall). */
let JKF = null;
function jkFangst(e, mon) {
  const J = jkS(), T = jkMaal('g'); let r = null;
  if (e.jk != null) { const neste = jkFerdig(e.jk, mon); r = { klar: 1, id: e.id, u: mon.u, neste }; }   /* den sikre: ringen er brukt */
  else if (isLeg(e.id)) r = jkSteg(e.id, JKL.mlt);
  else if (T) {
    const k = lineRoot(T.id), mine = lineRoot(e.id) === k, hit = mine && !jkFull(k), p = hit ? JKP.hit + JKP.ch * Math.min(JKP.chm, S.chain && S.chain.id === k ? S.chain.n : 0) : JKP.any, a = jkRing(k, T.id); jkAdd(k, p);
    const z = jkRing(k, T.id); r = { id: T.id, key: k, p, hit: hit ? 1 : 0, f0: a.f, f1: z.f, full: z.full && !a.full ? 1 : 0, flaks: mine && mon.sh === 1 ? 1 : 0 };
    if (z.f < 1 && Math.floor(a.f * JKSP) < Math.floor(z.f * JKSP)) J.sp[k] = 1;
  }
  JKF = r; jkFix();
}
{ const f0 = chainCaught; chainCaught = function (e, mon) {
    if (!nxOn('jakt')) return f0(e, mon);
    const C = S.chain, T = jkMaal('g'), mine = T && C && C.id === lineRoot(T.id) && lineRoot(e.id) === C.id && e.jk == null && e.t < 4;
    if (mine && e.ch == null) e.ch = C.n;   /* en av linja teller i kjeden, uansett hvilken tue den sto i */
    const r = f0(e, mon); if (e.jv && mon && !mon.sh) mon.pk = 1;   /* møtet kom fra en pakke: det selges som kortene derfra (PKSELL) */
    if (!jkS().t.g && !isLeg(e.id) && e.t < 4) jkS().t.g = { id: e.id, at: 1, a: 1 };   /* den første fangsten starter jakten av seg selv */
    jkTry(() => jkFangst(e, mon)); return r; }; }
/* Kjedetua bruker opp et møte som venter. Jakter du på arten, er kjeden alltid i gang, så tua ville spist rare og epic for å gi deg en vanlig (målt: 10–14 % færre mynter for et svakt lag).
   Derfor tar den bare av den samme klassen (common og uncommon regnes som én, som i JKQ). Finnes ingen, hviler tua. */
{ const f0 = chainFuel; chainFuel = function () {
    const C = S.chain, T = nxOn('jakt') && C ? jkMaal('g') : null; if (!T || lineRoot(T.id) !== C.id) return f0(); const t = tierOf(C.id); let f = null;
    for (const e of S.pend) if (plainEnc(e) && (t <= 1 ? e.t <= 1 && e.t >= t : e.t === t) && (!f || e.t < f.t)) f = e; return f; }; }
/* c3: en bom på kjeden koster noen ledd, ikke hele. r.chl = leddene som gikk, r.chn = det som står igjen; r.chb (kjeden brøt) er 0. */
function jkKjedeTap(r, C0, e, tap) { S.chain = Object.assign({}, C0, { n: Math.max(1, C0.n - tap) }); r.chl = C0.n - S.chain.n; r.chn = S.chain.n; r.chb = 0; if (e && S.pend.includes(e)) e.ch = S.chain.n; }
/* Et møte som ikke er i gresset lenger (tatt med det forrige kastet, eller på en annen enhet), kan ikke kastes på: før ga et kast til på den sikre shinyen en til. */
{ const f0 = throwBall; throwBall = function (e, ball, zone) {
    if (!nxOn('jakt')) return f0(e, ball, zone); if (!e || !S.pend.includes(e)) return null;
    if (e.jk != null) e.tr = Math.max(e.tr | 0, 2);   /* den sikre shinyen stikker aldri av: kast til den sitter */
    const C0 = S.chain ? Object.assign({}, S.chain) : null; JKF = null; const r = f0(e, ball, zone); if (!r) return r;
    if (r.jk == null && JKF) r.jk = JKF;
    if (C0 && !S.chain) { jkKjedeTap(r, C0, null, JKTAP[1]); save(true); } else if (r.ok) save(true);
    return r; }; }
{ const f0 = engThrow; engThrow = function (e, ball, zone, full) {
    if (!nxOn('jakt')) return f0(e, ball, zone, full); if (!e || !S.pend.includes(e)) return null;
    const C0 = S.chain ? Object.assign({}, S.chain) : null; JKF = null; const r = f0(e, ball, zone, full); if (!r) return r;
    if (r.jk == null && JKF) r.jk = JKF;
    if (C0 && !S.chain) { jkKjedeTap(r, C0, e, JKTAP[0]); save(true); } else if (r.ok) save(true);
    return r; }; }
/* Slippes et møte i kjeden (letGo og radaren i ui.js, kroken chainLos), koster det også bare noen ledd. ask = bare teksten før du slipper. */
{ const f0 = chainLos; chainLos = function (ask) {
    if (!nxOn('jakt') || !S.chain) return f0(ask); const n = S.chain.n, m = Math.max(1, n - JKTAP[1]); if (!ask) S.chain.n = m;
    return n === m ? tl(ask ? 'Your chain stays.' : 'Your chain still stands.') : tl(ask ? 'Your chain drops from {a} to {b}.' : 'Chain {a} → {b}.', { a: n, b: m }); }; }
nxHook('chainOdds', 'jakt', (old, n, id) => { const p = old(n, id); if (!jkMaal('g')) return p; const g = encShP({ gr: 1 }, id || (S.chain ? S.chain.id : jkMaal('g').id)); return Math.max(g, Math.min(p, Math.max(JKKC, JKKG * g))); });
/* Raden om kjeder i regelarket (kroken kjedeRad i bui.js). Jakter du ikke i gresset, er taket det gamle. */
nxHook('kjedeRad', 'jakt', () => tl(jkMaal('g') ? 'the one you hunt, again and again: shiny up to 1 in {n}. A miss costs {a} links, not the chain' : 'the same Pokémon again and again: shiny up to 1 in {n}. A miss costs {a} links, not the chain', { n: Math.round(1 / chainOdds(40)), a: JKTAP[0] }));
/* Typejakten for en dag (S.shy) er borte: jakten er det ene systemet, og kortet i butikken (shHuntCard i ui.js) viker. */
nxHook('shHunt', 'jakt', () => -1);
/* Møtene en økt på min minutter gir akkurat nå (som i grant): ett per 20 minutter innenfor dagsmålet, ett til for en hel økt på 25 eller mer, og det røkelse og Lure legger til. */
function jkMoter(min) { const ok = Math.max(0, Math.min(min, S.cap - ((S.log[dayKey()] || {}).m || 0))), l = S.lure > 0 && ok > 0 ? 1 : 0; return Math.min(6 + l, Math.floor(ok / 20) + (min >= 25 && ok >= min ? 1 : 0) + (S.incOn && ok > 0 ? 1 : 0) + l); }
/* Gresset er alltid åpent. tilst: 'sikker' (den sikre shinyen venter), 'moter' (noen venter), 'tomt'. okt = møtene en økt gir nå, for hver lengde en skjerm kan vise (også de korte
   den første kvelden), og neste = den korteste økta du kan velge (LENS i ui.js) som gir ett (0 = dagsmålet er nådd, så det kommer ingen flere i dag). */
const JKOKT = [10, 15, 20, 25, 35, 45, 60, 75, 90], jkLengder = () => typeof LENS !== 'undefined' && Array.isArray(LENS) ? LENS : [25, 45, 60, 75, 90];
function gressNaa() {
  if (!nxOn('jakt')) return null; jkTry(jkFix); const J = jkS(), P = engPeek(), H = huntNaa('gress'), sure = S.pend.filter(e => e.jk != null), mine = H ? S.pend.filter(e => lineRoot(e.id) === H.key).length : 0;
  const tilst = sure.length ? 'sikker' : P.n ? 'moter' : 'tomt', nm = sure.length ? D(sure[0].id)[0] : H ? H.navn : '', okt = JKOKT.map(m => [m, jkMoter(m)]), neste = jkLengder().find(m => jkMoter(m) > 0) || 0;
  const txt = tilst === 'sikker' ? tl('A shiny {name} is waiting. It cannot get away.', { name: nm }) : tilst === 'moter' ? (mine ? tl('{name} is here.', { name: nm }) : tl('{n} waiting in the grass.', { n: P.n })) : !neste ? tl('Quiet now. The grass wakes again tomorrow.') : H ? tl('Quiet now. Study {n} minutes and someone comes, maybe {name}.', { n: neste, name: nm }) : tl('Quiet now. Pick who to hunt, then study {n} minutes.', { n: neste });
  return { apen: 1, tilst, txt, n: P.n, store: P.hot, nye: P.nw, mine, sikker: sure.map(e => e.id), jakt: H, neste, okt, kjede: S.chain ? { id: S.chain.id, n: S.chain.n, bom: JKTAP[0], slipp: JKTAP[1], sjanse: chainOdds(S.chain.n, S.chain.id) } : null, ferdig: J.lg[J.lg.length - 1] || null };
}

/* ---------- De legendariske: trinnene ---------- */
/* n trinn i ringen til den du jakter på. Jakter du ikke på noen, er det den du nettopp møtte som får dem, og den blir jakten (har du sluttet å jakte, får ingen dem). Er ringen full (First
   Light venter), teller den du jaktet på som en annen. */
const jkMine = id => { const T = jkMaal('l'); return T ? T.id === id && !jkFull(id) : true; };
function jkSteg(id, n) {
  const J = jkS(); let T = jkMaal('l'); if (!(n > 0)) return null; if (!T) { if (!LEG[id] || (J.t.l && J.t.l.id === 0)) return null; T = J.t.l = { id, at: 1, a: 1 }; }
  const a = jkRing(T.id, T.id); jkAdd(T.id, n); const z = jkRing(T.id, T.id); return { id: T.id, key: T.id, navn: z.navn, n, mine: T.id === id ? 1 : 0, f0: a.f, f1: z.f, seire: z.seire, full: z.full && !a.full ? 1 : 0 };
}
/* En seier over raidet R: det stjernene er verdt, minus det et tap mot det samme raidet alt ga. */
const jkSeier = (R, st, pz) => Math.max(1, jkVinn(jkMine(R.id), st, pz) - (R.jt || 0));
/* Et tap: ett trinn når du prøvde (tre runder, eller en tidel av HP-en), én gang per raid. Merket (jt) står på raidet, så seieren etterpå trekker det fra. */
function jkTapSteg(B, R, id) { const f = B && B.foe && B.foe[0]; if (!R || R.jt || !B || !((B.turn | 0) >= 3 || (f && f.max && f.hp <= f.max * 0.9))) return null; R.jt = JKL.prv; return jkSteg(id, JKL.prv); }
/* En shiny som gikk tapt i en kamp: ringen til arten får en halv ring, så den aldri er borte for godt. */
function jkTapt(id) { if (!LEG[id]) return null; const a = jkRing(id, id); jkAdd(id, jkStr(id) * JKL.tap); const z = jkRing(id, id); return { id, key: id, navn: z.navn, tapt: 1, f0: a.f, f1: z.f, full: z.full && !a.full ? 1 : 0 }; }
const jkBorte = R => !S.raid || S.raid.id !== R.id || S.raid.at !== R.at || !!S.raid.dk !== !!R.dk;
/* flaks = 1: den du jakter på, kom skinnende av ren flaks (ringen står, som i gresset). mine = 1 når det var den du jakter på, også når ringen er full (da er n som for en annen). */
const jkFlaks = res => { const m = res.jk && res.jk.mine && res.cau ? monBy(res.cau.u) : null; if (res.jk) res.jk.flaks = m && m.sh === 1 ? 1 : 0; };
{ const f0 = finishRaid; finishRaid = function (B) {
    if (!nxOn('jakt')) return f0(B); const R0 = S.raid, R = R0 ? Object.assign({}, R0) : null, res = f0(B); if (!R || R.ev || (B.tr && B.tr.dk)) return res;
    jkTry(() => { if (res.win) { res.jk = jkSteg(R.id, jkSeier(R, jkStj(B), R.pz)); jkFlaks(res); jkNyKopi(res); } else res.jk = R.sh && jkBorte(R) ? jkTapt(R.id) : jkTapSteg(B, R0, R.id); jkFix(); save(true); }); return res; }; }
/* En ny kopi av en du hadde: skjermen kan tilby å smelte den inn (smelt('b:' + u)) eller selge den (legSelg) med en gang. Den gir et gullhjørne, men ikke et trinn til: det kom med seieren. */
function jkNyKopi(res) { const c = res.cau, m = c && !c.isNew && monBy(c.u), k = m && !m.sh ? jkKilde('b:' + m.u) : null, til = k && jkMottaker(m.id, m.u); if (til && til.sh !== 2) { res.smelt = 'b:' + m.u; res.selg = jkPris(k); } }
/* Kampen kunne ikke gjøres ferdig (appen ble lukket og kampen er borte, eller den gis opp fra en annen enhet), så den teller som tapt (liveLoss). Jakten får det samme som etter et vanlig tap:
   en shiny gir halve ringen, et raid du prøvde gir trinnet, og First Light beholder skaden (kampen slik den sto, om den finnes på enheten). */
{ const f0 = liveLoss; liveLoss = function () {
    const L = S.live; if (!nxOn('jakt') || !L || L.m !== 'raid') return f0(); const B = jkTry(liveLoad), R0 = L.pkr ? null : S.raid, R = R0 ? Object.assign({}, R0) : null, J = jkS(), id = L.pkr ? Object.keys(J.e).find(i => J.e[i].k === L.pkr) : 0, ut = f0();
    jkTry(() => { if (id) jkLysTap(J.e[id], B); else if (L.pkr) { if (B && !J.pb && B.tr) jkTapSteg(B, B.pkd || {}, B.tr.leg); } else if (R && !R.ev && !R.dk) { if (R.sh && jkBorte(R)) jkTapt(R.id); else jkTapSteg(B, R0, R.id); } jkFix(); save(true); }); return ut; }; }
/* Prism Lure: litt flaks (JKRS[0]) og JKL.pz trinn til når du vinner. Uten lokk er sjansen som før, og i et raid du har valgt selv JKRS[1]. */
nxHook('prismP', 'jakt', () => JKRS[0]);
nxHook('rmChance', 'jakt', () => JKRS[S.raid && S.raid.pz ? 0 : 1]);
/* Hvert raid som ikke er prøvd, kan byttes mot en legendarisk du har: det ukjente, eller den du jakter på. Den du velger, blir jakten. Sjansen raidet ble trukket med, står på det (sp). Er
   den lavere enn JKRS (en art du ikke har: 1 av 300), trekkes det som mangler, så sjansen er nøyaktig den kortet viser, og et bytte aldri kaster en shiny du ikke visste om. */
const jkSjanse = (id, pz) => pz ? JKRS[0] : (legOwn(id) ? 3 : 1) / SHINYN;
{ const f0 = raidSpawn; raidSpawn = function (res) { const on = nxOn('jakt'), pz = on && prismHas(), ok = f0(res); if (ok && on && S.raid) S.raid.sp = jkSjanse(S.raid.id, pz); return ok; }; }
nxHook('rmCan', 'jakt', old => { const R = S.raid; return old() || !!(R && !R.hid && !R.rm && !R.ev && !R.dk && !R.bt && !(R.tries > 0) && rmList().length); });
{ const f0 = rmGo; rmGo = function (id) {
    const R = S.raid; if (!nxOn('jakt') || !R) return f0(id); const p0 = R.sp || jkSjanse(R.id, R.pz), p1 = Math.max(p0, JKRS[R.pz ? 0 : 1]), ok = f0(id); if (!ok) return ok;
    const N = S.raid, J = jkS(); N.sh = R.sh === 1 || Math.random() < (p1 - p0) / (1 - p0) ? 1 : 0; N.rmp = N.sp = p1; if (!(J.t.l && J.t.l.id === id)) J.t.l = { id, at: jkNaa('l') }; save(true); return ok; }; }
/* Det raidkortet trenger: kan du velge selv (kan), er den som venter en du ikke har (ny = 1: da er den verdt å ta selv om du ikke vet hvem), hvem du jakter på, hva en seier gir i trinn
   (stj = [den du jakter på, en annen] for 1–5 stjerner; er ringen dens full, er de like) og shiny-sjansen raidet ble trukket med. */
function raidValg() {
  if (!nxOn('jakt') || !S.raid || S.raid.hid || S.raid.ev) return null; const R = S.raid, H = huntNaa('leg'), pz = R.pz ? 1 : 0, mi = !H || jkMine(H.id), v = (m, s) => Math.max(1, jkVinn(m && mi, s, pz) - (R.jt || 0));
  return { kan: rmCan() ? 1 : 0, valgt: R.rm ? 1 : 0, id: R.rm || R.seen ? R.id : 0, ny: R.dk || jkEier(R.id) ? 0 : 1, jakt: H, steg: { mine: v(1, 3), andre: v(0, 3), tap: R.jt ? 0 : JKL.prv, stj: [1, 2, 3, 4, 5].map(s => [v(1, s), v(0, s)]) }, lokk: pz, sjanse: R.dk ? 0 : R.sp || jkSjanse(R.id, pz) };
}
/* Teksten over byttet i det gamle raidkortet (kroken rmTxt i bui.js): med jakten på kan hvert raid byttes, ikke bare det etter en hel natt. */
nxHook('rmTxt', 'jakt', () => 'Or swap it for one you have, and hunt that one.');
nxHook('rmArk', 'jakt', () => nxOn('raid') && typeof raidStjerner === 'function' ? tl('Swap it for a legendary you have, and hunt that. A win moves the ring {a} to {b} steps, by stars. This raid goes away.', { a: jkVinn(1, 1, 0), b: jkVinn(1, 5, 0) }) : tl('Swap this raid for a legendary you have. It becomes your hunt: a win moves the ring {n} steps. The one waiting is then gone.', { n: JKL.win }));
/* Trinnene en seier over raidet R (S.raid eller et i S.praid) gir i jakten på st stjerner: til lobbyen. */
function raidSteg(R, st) { return nxOn('jakt') && R && !R.jk && !R.ev && !R.dk ? jkSeier(R, st, R.pz || (R.k != null && prismHas()) ? 1 : 0) : 0; }
/* c9: LA RAIDET GÅ. Neste trekning kan komme alt neste studiedag. k = et pakke-raid (tomt: raidet i S.raid). o = { se: 1 } sier bare hva som skjer, { ja: 1 } gjelder
   også en shiny: den sier fra først (why 'skinn'), og lar du den gå likevel, får ringen dens en halv ring. ny = arten er ukjent eller mangler hos deg. */
function raidForbi(k, o) {
  if (!nxOn('jakt')) return { ok: 0, why: 'off' }; o = o || {}; const skinn = () => ({ ok: 0, why: 'skinn', txt: tl('Look closer. This one shines. Let it go, and half its ring is yours.') });
  if (k != null) {
    const i = (S.praid || []).findIndex(r => r.k === k), P = i >= 0 ? S.praid[i] : null; if (!P || P.jk) return { ok: 0, why: 'no' }; if (P.sh && !o.ja) return skinn();
    const r = { ok: 1, ny: jkEier(P.id) ? 0 : 1 }; if (!o.se) { S.praid.splice(i, 1); if (P.sh) r.jk = jkTapt(P.id); jkFix(); save(); } return r;
  }
  const R = S.raid; if (!R || R.hid) return { ok: 0, why: 'no' }; if (R.ev) return { ok: 0, why: 'ev' }; if (S.live && S.live.m === 'raid' && !S.live.pkr) return { ok: 0, why: 'live' }; if (R.sh && !R.dk && !o.ja) return skinn();
  const r = { ok: 1, ny: !R.dk && !(R.seen && jkEier(R.id)) ? 1 : 0, dk: R.dk ? 1 : 0, txt: tl('It moves on. The next one can show up on your next study day.') };
  if (!o.se) { raidGone(); S.rwait = Math.max(S.rwait || 0, divCool() + pgRc() - 1); if (R.sh && !R.dk) r.jk = jkTapt(R.id); jkFix(); save(); }
  return r;
}

/* ---------- c5: FIRST LIGHT, den store hendelsen når ringen til en legendarisk er full ---------- */
/* NÅR: fra kvelden ringen er full, og den venter til du er klar. HVA DU VELGER: hva den er født for (naturen: fart, kraft eller seighet). KAMPEN: et raid mot den skinnende utgaven, ett
   forsøk per kveld. TAPER du, mister du ingenting: den er der i morgen, og skaden du gjorde, sitter i (minst en sjuendedel hver kveld). Har du tapt JKVIL kvelder, blir den med deg uten
   kamp (villig: lysTa), også når du prøver en gang til og taper. Så ingen lag står fast, og den kan aldri gå tapt. ETT SJELDENT ØYEBLIKK: én av JKKR er KRONET (avgjort når ringen blir
   full, og kan ikke trekkes om): himmelen er gull, og den kommer på lagets nivå, ferdig trent og med tre gullhjørner.
   Raidet ligger i S.praid (jk = 1), så kampen, introen og låsen er de samme som i et pakke-raid. S.jk.e[art] = { at fra når, n tapte kvelder, nd den siste av dem, w slitasje, d den siste
   kvelden du prøvde (dagen kampen startet, så et tap etter midnatt ikke tar neste kveld også), nat, kr, st stjernene (jkLysStj), k raidet }. */
const jkFro = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619) >>> 0; h ^= h >>> 15; h = Math.imul(h, 2246822507) >>> 0; h ^= h >>> 13; return h >>> 0; };
const jkVillig = E => E.n >= JKVIL;
function jkLys(id) {
  const J = jkS(); if (!LEG[id]) return null; if (!Array.isArray(S.praid)) S.praid = []; const L = S.praid.filter(R => R && R.jk && R.id === id);
  if (L.length) J.q[id] = S.uid; else { const m = jkAlt(id); if (m) { delete J.e[id]; jkFerdig(id, m); return null; } if (!J.q[id]) J.q[id] = S.uid; }
  let E = J.e[id]; if (!E) { const m0 = S.mons.reduce((a, m) => (!a || m.u < a.u ? m : a), null); E = J.e[id] = { at: dayKey(), n: 0, nd: '', w: 0, d: '', nat: null, kr: jkFro(`${id}|${J.c[id] | 0}|${m0 ? m0.id + ':' + (m0.at || 0) : ''}`) % JKKR === 0 ? 1 : 0 }; }
  const open = E.d !== dayKey() || unlOn(), kamp = S.live && S.live.m === 'raid' && S.live.pkr === E.k;
  if (!open || kamp) { if (L.length) S.praid = S.praid.filter(R => !L.includes(R)); return E; }
  if (L.length) { if (L.length > 1) S.praid = S.praid.filter(R => R === L[0] || !L.includes(R)); E.k = L[0].k; L[0].slitt = E.w; return E; }
  const t = LEG[id].t, R = { k: S.uid++, id, sh: 1, lv: raidLvFor(t), fl: raidFloor(), hx: +raidHx(t).toFixed(2), at: dayKey(), pk: '', by: 'your hunt', jk: 1, slitt: E.w }; S.praid.unshift(R); E.k = R.k; J.q[id] = S.uid; return E;
}
const jkNatN = (up, dn) => 5 * NST.indexOf(up) + NST.indexOf(dn);
/* De tre naturene du kan velge, med tallene på nivå 100 (ferdig trent). std = forslaget. */
function jkNaturer(id) {
  const b = BST[id - 1], a = b[1] >= b[3] ? 1 : 3, o = 4 - a, d = b[2] >= b[4] ? 2 : 4, std = b[5] >= 85 ? 0 : 1;
  return [[5, 'Speed'], [a, 'Strength'], [d, 'Toughness']].map(([u, n], i) => { const m = { u: 0, id, lv: 100, sh: 1, iv: [31, 31, 31, 31, 31, 31], ev: [0, 0, 0, 0, 0, 0], nat: jkNatN(u, o) }; if (defForm(id)) m.mega = defForm(id); m.ev = recEv(m); return { i, nat: m.nat, navn: tl(n), natur: NAT[m.nat], opp: SN[u], ned: SN[o], st: statsOf(m), std: i === std ? 1 : 0 }; });
}
/* Hendelsene som er klare: hvem, raidet (k, 0 = i morgen), de tapte kveldene (forsok) og hvor mange det er igjen til den kommer uten kamp (igjen), villig = den gjør det nå (lysTa),
   hvor sliten den er, stjernene (stj), valgene og om himmelen er gull. */
function lysListe() {
  if (!nxOn('jakt')) return []; jkTry(jkFix); const J = jkS();
  return Object.keys(J.e).map(Number).filter(id => LEG[id] && jkFull(id)).map(id => { const E = J.e[id], R = (S.praid || []).find(r => r.jk && r.id === id), v = jkVillig(E) ? 1 : 0, name = D(id)[0];
    return { id, navn: name, k: R ? R.k : 0, klar: R ? 1 : 0, siden: E.at, forsok: E.n, igjen: Math.max(0, JKVIL - E.n), villig: v, slitt: E.w, kronet: E.kr, natur: E.nat, valg: jkNaturer(id), lv: R ? raidNow(R).lv : 0, stj: R ? jkLysStj(E, R) : 0,
      txt: R ? tl(v ? 'Shiny {name} has seen enough. It will come with you, battle or not.' : E.kr ? 'The sky turns gold. Shiny {name} is here, crowned.' : 'First light. Shiny {name} has come to meet you.', { name }) : tl(v ? 'Tomorrow, shiny {name} comes with you.' : 'It is still here tomorrow, and it is hurt.', { name }) }; });
}
/* Stjernene i First Light: dem appen anbefaler for laget (raidn.js), minst tre, og aldri flere enn kvelden før. Så er den en ordentlig kamp for et sterkt lag også (målt: på tre stjerner vant
   et middels lag 97 % den første kvelden, på den anbefalte 82 %, og alle innen tre kvelder). Uten raidreglene er alle raid tre. */
let _jkStj = ['', 3];   /* det siste svaret: utregningen tar noen ms, og skjermene spør ofte. Nøkkelen er laget og raidet slik de er, og prøvekampene i lobbyen når de er spilt (rnPrv i raidn.js) */
function jkLysStj(E, R) {
  if (!nxOn('raid') || typeof anbefaltStjerne !== 'function') return Math.min(E.st || 5, 3); const L = S.party.map(monBy).filter(Boolean), P = typeof rnPrv === 'function' ? jkTry(() => rnPrv(R, L)) : null, k = JSON.stringify([R.id, R.lv, R.fl, R.hx, S.diff, L, P ? [P.fr, P.w, P.n] : 0]);
  if (_jkStj[0] !== k) _jkStj = [k, Math.max(3, Math.min(5, jkTry(() => anbefaltStjerne(R, L)) || 3))]; return Math.min(E.st || 5, _jkStj[1]);
}
/* Velger naturen (0–2) og gir raidet til raidBattle(leder, undefined, R). null = ikke klar i dag. First Light har ikke stjernevalg (R.st står på raidet). */
function lysStart(id, i) {
  id = +id; if (!nxOn('jakt') || !LEG[id]) return null; const E = jkFull(id) ? jkLys(id) : null, R = E && (S.praid || []).find(r => r.jk && r.id === id); if (!R) return null;
  const N = jkNaturer(id); E.nat = N[i] ? +i : E.nat != null ? E.nat : N.findIndex(x => x.std); R.st = E.st = jkLysStj(E, R); save(); return R;
}
/* Når den er villig: den blir med deg uten kamp. Svaret (res) er som det fra finishPraid, så resultatskjermen er den samme. */
function lysTa(id, i) {
  id = +id; const L = lysListe().find(x => x.id === id), E = L && jkS().e[id]; if (!L || !L.klar || !L.villig) return { ok: 0, why: L ? 'wait' : 'no' };
  const res = { mode: 'raid', pkr: 1, pkb: 'your hunt', win: true, ups: [], items: [], encs: [], coins: 0, trade: null, perks: [], note: '', kind: 'legend', leg: id }; if (L.valg[i]) E.nat = +i;
  S.praid = S.praid.filter(r => !(r.jk && r.id === id)); raidCatch(id, 0, res, 1); jkLysVunnet(id, E, res, 1); jkFix(); save(); return { ok: 1, res };
}
/* Det den er slitt fra før, er borte fra HP-en dens for godt (f.max), så den kan ikke lege det igjen, og skiftet kommer ved halvparten av det som er igjen. B.slitt = hvor mye
   (0–0,98): skjermen kan vise det som en mørk del av måleren. */
{ const f0 = raidBattle; raidBattle = function (lead, demo, R0) {
    if (R0 && R0.jk && R0.st == null && nxOn('jakt')) jkTry(() => lysStart(R0.id));   /* startet utenom lysStart (den gamle raidskjermen): naturen og stjernene er de foreslåtte */
    const B = f0(lead, demo, R0); if (R0 && R0.jk && nxOn('jakt')) { const E = jkS().e[R0.id], f = B.foe[0]; if (E && E.w > 0) { B.slitt = Math.min(JKSLM, E.w); f.max = f.hp = Math.max(1, Math.round(f.max * (1 - B.slitt))); } B.lys = R0.id; } return B; }; raidBattle.f0 = f0.f0 || f0; }   /* f0: den opprinnelige, til de gamle testene (som i raidn.js) */
/* Når kampen starter: forsøket i kveld er brukt, og et Prism Lure som venter, tas av kampen (det brukes aldri på en kopi som smelter inn). Flaksen trekkes her, før bildene hentes: da kan
   den skinne når den kommer, også om kortet viste en vanlig. */
{ const f0 = praidUse; praidUse = function (B) {
    f0(B); const P = B && B.pkd; if (!P || !nxOn('jakt')) return;
    jkTry(() => { const J = jkS(); if (P.jk) { const E = J.e[P.id]; if (E) E.d = dayKey(); } else { if (!P.pz && !P.sh && prismHas()) { P.pz = 1; prismUse(); if (Math.random() < prismP()) { P.sh = 1; if (B.foe && B.foe[0]) B.foe[0].sh = 1; } } if (P.sh) J.pb = { id: P.id }; } save(true); }); }; }
{ const f0 = finishPraid; finishPraid = function (B) {
    if (!nxOn('jakt')) return f0(B); const P = B.pkd || praidBy(B.pkr) || {}, id = B.tr.leg, E = jkS().e[id], lys = P.jk || B.lys || (E && E.k === B.pkr), res = f0(B); jkS().pb = null;
    jkTry(() => { if (lys) jkLysSlutt(B, id, res); else if (res.win) { res.jk = jkSteg(id, jkSeier(Object.assign({ id }, P), jkStj(B), P.pz)); jkFlaks(res); jkNyKopi(res); } else res.jk = P.sh && !(S.praid || []).some(r => r.k === P.k) ? jkTapt(id) : jkTapSteg(B, P, id); jkFix(); save(true); }); return res; }; }
/* Et tap: kvelden teller (én gang per kveld, også med ubegrensede forsøk), og skaden sitter i. B = kampen slik den sluttet, eller tom når den er borte (da er det bare det minste). */
function jkLysTap(E, B) {
  const f = B && B.foe && B.foe[0], w0 = E.w || 0, skade = f && f.max ? Math.max(0, (1 - w0) * (1 - f.hp / f.max)) : 0; if (!E.d) E.d = dayKey(); if (E.nd !== E.d) { E.n++; E.nd = E.d; }
  E.w = jkRund(Math.min(JKSLM, w0 + Math.max(JKSMI, skade)));
}
function jkLysSlutt(B, id, res) {
  const J = jkS(), E = J.e[id] || (J.e[id] = { at: dayKey(), n: 0, nd: '', w: 0, d: '', nat: null, kr: 0 }), name = D(id)[0]; S.praid = (S.praid || []).filter(r => !(r.jk && r.id === id)); res.lys = { id, kronet: E.kr, forsok: E.n + 1 };
  if (res.win) return jkLysVunnet(id, E, res, 0);
  const v = jkVillig(E); jkLysTap(E, B); if (v) { res.win = true; raidCatch(id, 0, res, 1); return jkLysVunnet(id, E, res, 1); }   /* den var villig: den blir med deg likevel */
  res.lys.slitt = E.w; res.lys.igjen = Math.max(0, JKVIL - E.n); res.note = tl(jkVillig(E) ? '{name} got away one last time. Tomorrow it comes with you.' : '{name} got away, but it is still here tomorrow. The damage you did stays.', { name });
}
/* Den er din: naturen du valgte, kronen, steinen dens, og ringen er brukt. villig = den kom uten at du vant. */
function jkLysVunnet(id, E, res, villig) {
  const m = monBy(res.cau && res.cau.u), name = D(id)[0], N = jkNaturer(id), v = N[E.nat != null ? E.nat : N.findIndex(x => x.std)] || N[0]; if (!m) return; m.nat = v.nat;
  if (E.kr) { const L = Math.max(m.lv, ...S.party.map(monBy).filter(x => x && x !== m).map(x => x.lv)); m.kr = 1; if (L > m.lv) { m.lv = L; m.xp = Math.max(m.xp, xpAt(L)); } m.ev = recEv(m); for (let i = 0; i < 3; i++) { const h = jkHjorne(m); if (h >= 0) m.bd = (m.bd | 0) | 1 << h; } }
  if (megaOpts(id).length && !hasStone(id)) { (S.lst || (S.lst = {}))[id] = 1; res.perks.push(tl('It carried {stone}.', { stone: legStone(id) })); }
  delete jkS().e[id]; const neste = jkFerdig(id, m, { kr: E.kr }); res.lys = Object.assign(res.lys || { id, kronet: E.kr, forsok: E.n }, { u: m.u, natur: v.natur, villig, neste });
  res.note = tl(villig ? 'Shiny {name} chose you. It is yours.' : E.kr ? 'Shiny {name} is yours, crowned.' : 'Shiny {name} is yours.', { name });
}

/* ---------- c1: EN LEGENDARISK DU HAR, SMELTER INN ---------- */
/* Ingen kamp. Hver kopi gir det samme, og alltid noe som synes: (1) et gullhjørne på statsekskanten, en verdi du velger får JKB mer for godt (seks hjørner er fullt),
   (2) den beste av de to IV-ene i hver verdi, og (3) ett trinn i den legendariske jakten. Er alle hjørnene gull, gir kopien ett trinn til i stedet. En shiny smelter aldri
   inn: den er alltid en egen. Vil du heller kjempe, står raidet der som før, og en seier gir flere trinn (JKL). Vil du heller ha myntene, selger legSelg kopien (prisen står på
   raden). Kildene: 'r:<k>' et pakke-raid eller en premie (S.praid), 'g:<nr>' et møte i gresset (Gym, Nightfall, ekspedisjonen, økter), 'b:<u>' en kopi i boksen (den gir hjørnet og
   IV-ene, men ikke trinn: de kom da du fikk den). SHADOW MEWTWO er et eget slag: en vanlig Mewtwo foreslås aldri inn i den, og smeltSe sier skygge = 1 når den er den eneste du har. */
{ const f0 = statsOf; statsOf = function (m) { const v = f0(m); if (!m.bd || !nxOn('jakt')) return v; for (let i = 0; i < 6; i++) if (m.bd >> i & 1) v[i] = Math.max(v[i] + 1, Math.floor(v[i] * (1 + JKB))); return v; }; }
/* PRISEN FØLGER DET DEN ER FØDT MED (Jazz: «salgsprisene skal ikke opp»). En smelting og «bedre evner» løfter IV-ene for godt, og gullstjernene, styrken og Dex følger med, men aldri prisen:
   jkFodt skriver IV-summen den ble født med (m.bs) rett før den første løftingen, og qualM i game.js regner prisen av den. Alt annet som løfter m.iv for godt (vekst.js), gjør det samme. */
function jkFodt(m) { if (m && m.iv && m.bs == null) m.bs = ivSum(m); return m; }
/* IV-ene til en kopi, som når et raid er vunnet: tre på 31, resten 5–31. */
function jkIv() { const v = Array.from({ length: 6 }, () => 5 + rnd(27)), ix = [0, 1, 2, 3, 4, 5]; for (let i = 5; i > 0; i--) { const j = rnd(i + 1), x = ix[i]; ix[i] = ix[j]; ix[j] = x; } ix.slice(0, 3).forEach(i => { v[i] = 31; }); return v; }
/* De av dine som kan få kopien, den beste først: samme slag (vanlig og shiny før Shadow), så en på laget, så en shiny, så den sterkeste. u = kopien selv når den står i boksen. */
function jkMottakere(id, u) { const P = new Set(S.party), w = m => (m.sh === 2 ? 0 : 4) + (P.has(m.u) ? 2 : 0) + (m.sh ? 1 : 0); return S.mons.filter(m => m.id === id && m.u !== u).sort((a, b) => w(b) - w(a) || pwOf(b) - pwOf(a) || a.u - b.u); }
const jkMottaker = (id, u) => S.mons.some(m => m.id === id && m.u !== u) ? jkMottakere(id, u)[0] : null;
/* Forslaget til neste hjørne: det arten trenes i (recEv), så HP og resten etter grunnverdien. −1 = alle er gull. */
function jkHjorne(m) { const bd = m.bd | 0, e = recEv(m), b = BST[m.id - 1], l = [0, 1, 2, 3, 4, 5].filter(i => !(bd >> i & 1)); return l.length ? l.sort((x, y) => e[y] - e[x] || (y === 0) - (x === 0) || b[y] - b[x])[0] : -1; }
function jkKilde(x) {
  const [s, n] = String(x).split(':'), v = +n;
  if (s === 'r') { const R = praidBy(v); return R && !R.jk && LEG[R.id] ? { s, id: R.id, sh: R.sh ? 1 : 0, iv: R.iv || (R.iv = jkIv()), fra: R.by || (PACKS[R.pk] ? PACKS[R.pk].n : ''), k: R.k } : null; }
  if (s === 'g') { const e = S.pend.find(e => e.jq === v); return e && isLeg(e.id) ? { s, id: e.id, sh: e.sh ? 1 : 0, iv: e.iv || (e.iv0 = e.iv0 || jkIv()), fra: '', e } : null; }
  if (s === 'b') { const m = monBy(v); return m && isLeg(m.id) && !dupWhy(m) ? { s, id: m.id, sh: m.sh ? 1 : 0, iv: m.iv, fra: '', m, u: m.u } : null; }
  return null;
}
/* Prisen når du selger i stedet: en i boksen som fra sitt eget kort, en som venter som et kort fra en pakke (PKSELL, halv pris: den er ikke fanget). Prisene er urørt. */
const jkPris = c => c.s === 'b' ? sellValue(c.m) : sellValue({ u: 0, id: c.id, lv: 50, sh: 0, pk: 1, iv: c.iv, ev: [0, 0, 0, 0, 0, 0], nat: 0 });
/* Arbeid du har lagt i en kopi (trening, stein, noe den holder, et klart høyere nivå enn b, den som får den) eller noe den er født med (Giant): den foreslås aldri, men kan velges. */
const jkTrent = (m, b) => evSum(m) > 0 || (m.ht && m.ht.some(Boolean)) ? 'Trained' : m.ms ? 'Mega Stone' : heldOf(m) ? 'Item' : szOf(m) === 3 ? 'Giant' : m.lv > b.lv + 5 ? 'Higher level' : '';
/* De legendariske som venter i RAID: alltid de samme som enkRaids() (enk.js), i samme rekkefølge, så huset i byen og lista har ett tall. smelt = du har den (id og navn er åpne), ny = du har
   den ikke (hemmelig til kampen), skinn = du har den, men denne smelter ikke inn: den skinner. skygge = den eneste du har, er Shadow Mewtwo. v = prisen om du selger den. lys = First Light.
   k = raidet du kan kjempe i. KVELDENS EGET RAID (kveld = 1, k = null som i raidForbi) er med fra det viser seg, aldri før Done. Det er en kamp og smelter ikke inn: bare de fra pakkene gjør
   det (c1), og en seier gir to til seks trinn der en kopi gir ett. Navnet er åpent når du har arten eller har møtt den. alle = 1 tar med dem i gresset (gress = 1, k = 0: de er alt med i
   tallet på GRASS). */
function legVenter(alle) {
  if (!nxOn('jakt')) return []; jkTry(jkFix); const out = [];
  const rad = (x, id, sh, o) => { const m = o.lys ? null : jkMottaker(id), kan = m && !sh ? 1 : 0; return Object.assign({ x, k: 0, id: m || o.lys ? id : 0, navn: m || o.lys ? D(id)[0] : '', smelt: kan, ny: m || o.lys ? 0 : 1, skinn: m && sh ? 1 : 0, skygge: kan && m.sh === 2 ? 1 : 0, v: kan ? jkPris(jkKilde(x)) : 0, lys: 0, kveld: 0, gress: 0, fra: '', at: '' }, o); };
  if (alle || S.party.length) for (const R of S.praid || []) if (LEG[R.id]) out.push(rad('r:' + R.k, R.id, R.sh, { k: R.k, lys: R.jk ? 1 : 0, fra: R.jk ? '' : R.by || (PACKS[R.pk] ? PACKS[R.pk].n : ''), at: R.at }));
  if (raidOpen()) { const R = S.raid, eg = !R.dk && jkEier(R.id), aap = eg || R.seen || R.rm; out.push({ x: 'kveld', k: null, id: aap ? R.id : 0, navn: aap ? R.dk ? DARK.n : D(R.id)[0] : '', smelt: 0, ny: eg ? 0 : 1, skinn: 0, skygge: 0, v: 0, lys: 0, kveld: 1, gress: 0, fra: '', at: R.at || '' }); }
  if (alle) for (const e of S.pend) if (e && isLeg(e.id)) { if (e.jq == null) e.jq = S.uid++; out.push(rad('g:' + e.jq, e.id, e.sh, { gress: 1 })); }
  return out;
}
/* Kopiene i boksen som kan smelte inn i den beste du har av arten (til). Aldri laget, favoritter, lagrede lag, en shiny, en du har valgt å beholde, eller inn i Shadow Mewtwo. En du har
   lagt arbeid i, foreslås ikke; alle = 1 tar den med, med grunnen (hvorfor) og forslag = 0. v = prisen om du selger den i stedet (legSelg). */
function smeltBoks(alle) {
  if (!nxOn('jakt')) return []; const by = {}, out = []; for (const m of S.mons) if (isLeg(m.id) && LEG[m.id]) (by[m.id] = by[m.id] || []).push(m);
  for (const id in by) if (by[id].length > 1) { const b = jkMottaker(+id); for (const m of by[id]) { if (m === b || m.sh || m.kp === 1 || dupWhy(m)) continue; const hv = jkTrent(m, b); if (alle || !hv) out.push({ x: 'b:' + m.u, u: m.u, id: +id, navn: D(+id)[0], lv: m.lv, sh: m.sh, stjerner: bornStars(m), hvorfor: hv, forslag: hv ? 0 : 1, til: b.u, v: sellValue(m) }); } }
  return out;
}
/* Hvem som kan få kopien x: den foreslåtte først. hj = gullhjørnene den har (0–6). */
function smeltTil(x) { const c = nxOn('jakt') ? jkKilde(x) : null; return !c || c.sh ? [] : jkMottakere(c.id, c.u).map((m, i) => ({ u: m.u, navn: mName(m), lv: m.lv, sh: m.sh, stjerner: bornStars(m), hj: [0, 1, 2, 3, 4, 5].filter(i => m.bd >> i & 1).length, lag: S.party.includes(m.u) ? 1 : 0, skygge: m.sh === 2 ? 1 : 0, std: i ? 0 : 1 })); }
/* Det en kopi gir, før du velger: iv = verdiene som løftes, hj = de seks hjørnene (fra og til på nivået den har nå), std = forslaget, steg = trinnene i jakten, v = prisen om du selger den
   i stedet (legSelg), skygge = den går inn i Shadow Mewtwo, hvorfor = arbeid i kopien som blir borte. */
function smeltSe(x, til) {
  const c = nxOn('jakt') ? jkKilde(x) : null; if (!c || c.sh) return null; const m = til && monBy(til) && monBy(til).id === c.id && til !== c.u ? monBy(til) : jkMottaker(c.id, c.u); if (!m) return null;
  const iv1 = m.iv.map((v, i) => Math.max(v, c.iv[i] | 0)), m1 = Object.assign({}, m, { iv: iv1 }), a = statsOf(m), b = statsOf(m1), bd = m.bd | 0, std = jkHjorne(m), T = jkMaal('l');
  return { x, id: c.id, navn: D(c.id)[0], fra: c.fra, u: m.u, sh: m.sh, lv: m.lv, iv: iv1.map((v, i) => ({ i, navn: SN[i], fra: m.iv[i], til: v })).filter(q => q.til > q.fra), stjerner: [bornStars(m), bornStars(m1)],
    hj: SN.map((n, i) => ({ i, navn: n, gull: bd >> i & 1, fra: a[i], til: bd >> i & 1 ? b[i] : statsOf(Object.assign({}, m1, { bd: bd | 1 << i }))[i] })), std, full: std < 0 ? 1 : 0, kraft: [pwOf(m), pwOf(Object.assign({}, m1, std >= 0 ? { bd: bd | 1 << std } : {}))],
    steg: c.s === 'b' ? 0 : JKL.mlt + (std < 0 ? 1 : 0), jakt: T ? T.id : c.id, kamp: c.s === 'r' ? { k: c.k, steg: raidSteg(praidBy(c.k), 3) } : null, kast: c.s === 'g' ? 1 : 0, v: jkPris(c), skygge: m.sh === 2 ? 1 : 0, hvorfor: c.m ? jkTrent(c.m, m) : '' };
}
let JKGN = 0;
const jkBort = c => { if (c.s === 'r') S.praid = S.praid.filter(R => R.k !== c.k); else if (c.s === 'g') dropPend(c.e); else { unbond(c.m); dropHeld(c.m); S.mons = S.mons.filter(q => q !== c.m); } };
/* Smelter inn. i = hjørnet du velger (standard: forslaget), til = hvem som får den (standard: den første i smeltTil). Kan angres (dupAngre). gr = flere som angres samlet (smeltAlle). */
function smelt(x, i, til, gr) {
  const P = smeltSe(x, til); if (!P) return { ok: 0, why: 'no' }; if (locked()) return { ok: 0, why: 'lock', txt: typeof lockMsg === 'function' ? lockMsg() : '' };
  const c = jkKilde(x), m = monBy(P.u), h = P.full ? -1 : i != null && P.hj[i] && !P.hj[i].gull ? +i : P.std, sm = { u: m.u, id: m.id, iv0: m.iv.slice(), bd0: m.bd | 0, bs0: m.bs, kp0: m.kp, gs0: (S.gsv || {})[m.id] };
  jkSalg(() => { if (P.iv.length) jkFodt(m); for (const q of P.iv) m.iv[q.i] = q.til; if (h >= 0) m.bd = (m.bd | 0) | 1 << h; gstNote(m); dupUnmark(m); jkBort(c); sm.iv1 = m.iv.slice(); sm.bd1 = m.bd | 0; sm.gs1 = (S.gsv || {})[m.id]; }, gr, sm);
  const J = jkS(), jk = c.s === 'b' ? null : jkSteg(c.id, P.steg); if (jk) Object.assign(sm, { k: jk.key, n: jk.n, r: J.c[jk.key] | 0 }); J.n.m++; jkFix(); save();
  return { ok: 1, id: P.id, navn: P.navn, u: m.u, iv: P.iv, stjerner: P.stjerner, hj: h, hjN: h >= 0 ? SN[h] : '', fra: h >= 0 ? P.hj[h].fra : 0, til: h >= 0 ? P.hj[h].til : 0, bd: m.bd | 0, kraft: [P.kraft[0], pwOf(m)], jk, angre: dupAngreSe() };
}
/* Alt som venter på én gang, med forslagene (aldri inn i Shadow Mewtwo). Angres samlet. */
function smeltAlle(alle) { const out = [], gr = 'alle' + ++JKGN; for (const w of legVenter(alle)) if (w.smelt && !w.skygge) { const r = smelt(w.x, null, 0, gr); if (r.ok) out.push(r); else if (r.why === 'lock') return { ok: 0, why: 'lock', txt: r.txt, l: out }; } return { ok: 1, n: out.length, l: out, jk: out.length ? out[out.length - 1].jk : null, angre: dupAngreSe() }; }
/* Selger kopien i stedet for å smelte den (prisen: v på raden og i smeltSe). Kan angres. En shiny og en du ikke har, selges ikke herfra. */
function legSelg(x, gr) {
  const c = nxOn('jakt') ? jkKilde(x) : null; if (!c) return { ok: 0, why: 'no' }; if (c.sh) return { ok: 0, why: 'skinn' }; if (!jkMottaker(c.id, c.u)) return { ok: 0, why: 'ny' };
  const p = jkPris(c), v = jkSalg(() => { if (c.s === 'b') return sell(c.m); jkBort(c); S.coins += p; return p; }, gr); if (!v) return { ok: 0, why: 'no' }; jkFix(); save(); return { ok: 1, id: c.id, navn: D(c.id)[0], v, angre: dupAngreSe() };
}
/* Alle kopiene som venter, solgt på én gang: like lett som å smelte dem (smeltAlle). Angres samlet. */
function legSelgAlle(alle) { const gr = 'alle' + ++JKGN; let n = 0, v = 0; for (const w of legVenter(alle)) if (w.smelt && !w.skygge) { const r = legSelg(w.x, gr); if (r.ok) { n++; v += r.v; } } return { ok: n ? 1 : 0, n, v, angre: dupAngreSe() }; }
/* Prism Lure brukes ikke opp av en pakke eller en premie lenger (praidUse tar det når du kjemper), og kopien får IV-ene sine her: minst som når et raid er vunnet, og bedre der kortet var det. */
{ const f0 = praidAdd; praidAdd = function (e, pk, by) {
    if (!nxOn('jakt')) return f0(e, pk, by); const p = S.prism, a = S.prismAll; S.prism = 0; S.prismAll = 0; let r; try { r = f0(e, pk, by); } finally { S.prism = p; if (a === undefined) delete S.prismAll; else S.prismAll = a; }
    if (r) { const R = praidBy(e.pr), v = jkIv(); if (R) { R.iv = e.iv && e.iv.length === 6 ? v.map((x, i) => Math.max(x, e.iv[i] | 0)) : v; } } return r; }; }

/* ---------- c6: PAKKENE FOR DEN SOM HAR ALT ---------- */
/* Plassen «en ny art» (nw i PACKS) er et vanlig kort når du har alle. Da følger det et valg med i tillegg: MER JAKT (minutter i ringen i gresset, og fra JKPM minutter kommer den du jakter
   på med en gang) eller BEDRE EVNER (en du bruker, får høyere medfødte verdier: gullstjernene stiger). Kortet, prisen og salgsverdien er som før, og møtet du får med mer jakt,
   selges som et kort fra pakken (e.jv): ingen pakke skal lønne seg å kjøpe for å selge, og bedre evner løfter ikke prisen (jkFodt). JKPT = minuttene og poengene per 1 000 mynter, delt på
   plassene: like mye for myntene i alle pakkene (før ga en Master Pack nesten det dobbelte av en Crown), og møtet følger bare med i de dyre.
   Valgene venter i S.jk.g til du tar dem, og hvert har sitt eget nummer, så et dobbelttrykk aldri bruker to. */
const JKPM = 20, JKPT = [4 / 3, 2 / 3];
const jkNw = k => { const P = PACKS[k]; return P ? P.slots.filter(sl => sl.nw).length + (k === 'master' && typeof pgOn === 'function' && pgOn() && Object.keys(S.caught || {}).length >= PGMDX ? 1 : 0) : 0; };
const jkGave = k => { const v = PACKS[k].p / 1000 / Math.max(1, jkNw(k)); return [k, Math.max(1, Math.round(v * JKPT[0])), Math.max(1, Math.round(v * JKPT[1]))]; };
let JKO = 0;   /* åpningene mens appen har vært åpen: salget fra én åpning angres samlet (releaseEncs under) */
/* BEDRE ENN DIN: det beste kortet av hver art du hadde fra før, når det er født med flere stjerner enn den beste av dine (eller skinner når din ikke gjør det). Rekkefølgen er den samme
   som avgjør hva som blir (dupCmp), så et slikt kort foreslås aldri solgt. Like mange stjerner og noen nivåer mer er ikke bedre: det kan trenes. Det står på kortet, e.br = { u: din egen,
   stj: [din, kortet], iv: [din, kortet] }, så en avbrutt åpning (S.pkv) også vet det, og out.br = de kortene, den sjeldneste og best fødte først. En du har merket for salg, teller ikke. */
function jkBedre(out) {
  const K = out.reduce((a, p) => a.concat(p), []).filter(e => e && e.u), nye = new Set(K.map(e => e.u)), eg = {}, kort = {}, br = [];
  for (const e of K) (kort[e.id] = kort[e.id] || []).push(e); for (const m of S.mons) if (kort[m.id] && !nye.has(m.u) && m.kp !== 2) (eg[m.id] = eg[m.id] || []).push(m);
  for (const id in eg) { const m = eg[id].sort(dupCmp)[0], e = kort[id].slice().sort(dupCmp)[0]; if (e.sh ? !m.sh || starsFor(ivSum(e)) > bornStars(m) : !m.sh && starsFor(ivSum(e)) > bornStars(m)) { e.br = { u: m.u, stj: [bornStars(m), starsFor(ivSum(e))], iv: [ivSum(m), ivSum(e)] }; br.push(e); } }
  out.br = br.sort((a, b) => b.t - a.t || b.br.stj[1] - a.br.stj[1] || b.br.iv[1] - a.br.iv[1]);
}
/* valg = det du valgte FØR pakka ble revet: 'jakt', 'evne' eller { hva, u }. Da tas valgene fra akkurat denne åpningen med en gang, og out.valg er svaret fra pakkeVelg. Går det ikke (ingen å
   jakte på, laget er låst, alt er perfekt), står de og venter som før (out.valg.ok = 0 og why). Uten valg venter de også. out.gv = hvor mange valg åpningen ga. */
{ const f0 = openPacks; openPacks = function (k, n, valg) {
    if (!nxOn('jakt')) return f0(k, n); const nw = jkNw(k), fri = nw ? pkNewIds(0).length : 0, out = f0(k, n); if (!out) return out; JKO++; jkTry(() => jkBedre(out));
    if (nw) jkTry(() => { const g = Math.max(0, nw * out.length - fri), J = jkS(), nr = []; for (let i = 0; i < g; i++) { J.g.push([...jkGave(k), ++J.gn]); nr.push(J.gn); } out.gv = g; if (g) { if (valg) out.valg = pakkeVelg(nr, valg.hva || valg, valg.u); save(true); } });
    return out; }; }
/* Det «ny art»-plassene gir i a pakker av slaget k (standard: én) akkurat nå: 'ny' (n arter du mangler, helt sikkert, og rest = plassene som blir et valg likevel, fordi du mangler færre enn
   det er plasser) eller 'valg' (n plasser). min, evne og mote er det ÉN slik plass gir når du velger. null = pakken har ingen slik plass. Som før kan en legendarisk ta plassen
   til en ny art, og en gullpakke, der alt er episk, finner bare de episke du mangler (3 av 100 åpninger til sammen), men et valg tar de aldri. */
function pakkePlass(k, a) {
  const p = nxOn('jakt') ? jkNw(k) * Math.max(1, a | 0) : 0; if (!p) return null; const g = jkGave(k), v = { min: g[1], evne: g[2], mote: g[1] >= JKPM ? 1 : 0 }, ny = Math.min(p, pkNewIds(0).length);
  return ny ? { slag: 'ny', n: ny, rest: p - ny, ...v } : { slag: 'valg', n: p, ...v, txt: tl('You have them all, so you choose: hunt time or better potential.') };
}
/* Den som får bedre evner: laget først, så de lagrede lagene, så den sterkeste i boksen som ikke er perfekt. */
function jkEvneTil() { const pf = m => m && m.iv && !m.sh && ivSum(m) < 186, L = S.party.map(monBy).filter(pf); if (L.length) return L.sort((a, b) => ivSum(a) - ivSum(b))[0]; const V = [...jkLagrede()].map(monBy).filter(pf); if (V.length) return V.sort((a, b) => ivSum(a) - ivSum(b))[0]; return S.mons.filter(pf).sort((a, b) => pwOf(b) - pwOf(a))[0] || null; }
/* n poeng inn i de medfødte verdiene: den laveste som ikke er hypertrent først. Gir verdiene etterpå. */
function jkEvne(m, n) { const v = m.iv.slice(), ht = i => m.ht && m.ht[i] ? 1 : 0; while (n > 0) { const i = [0, 1, 2, 3, 4, 5].filter(i => v[i] < 31).sort((a, b) => ht(a) - ht(b) || v[a] - v[b])[0]; if (i == null) break; const d = Math.min(n, 31 - v[i]); v[i] += d; n -= d; } return v; }
/* Valgene som venter: n i alt, og tjue av dem fra og med fra (0, 20, 40 …). nr = nummeret til pakkeVelg. u = hvem som skal få evnene (standard: forslaget). txt = det skjermen sier om prisen. */
function pakkeValg(u, fra) {
  if (!nxOn('jakt')) return null; const J = jkS(), T = huntNaa('gress'), m = u ? monBy(u) : jkEvneTil(), min = J.g.reduce((a, g) => a + g[1], 0), ev = J.g.reduce((a, g) => a + g[2], 0), kort = g => { const v = m ? jkEvne(m, g[2]) : null; return { nr: g[3], pk: g[0], navn: PACKS[g[0]] ? PACKS[g[0]].n : '', min: g[1], evne: g[2], jakt: T ? { id: T.id, navn: T.navn, f0: T.f, f1: Math.min(1, T.f + g[1] / T.str), mote: g[1] >= JKPM ? 1 : 0 } : null, til: m ? { u: m.u, navn: mName(m), l: v.map((x, i) => ({ i, navn: SN[i], fra: m.iv[i], til: x })).filter(q => q.til > q.fra), stjerner: [bornStars(m), starsFor(v.reduce((a, b) => a + b, 0))] } : null }; };
  fra = Math.max(0, fra | 0); return { n: J.g.length, min, evne: ev, fra, l: J.g.slice(fra, fra + 20).map(kort), txt: tl('Better potential makes it stronger. What it sells for stays the same.') };
}
/* Tar valget: nr = nummeret fra pakkeValg, en liste av dem eller 'alle', hva = 'jakt' eller 'evne', u = hvem. Et nummer som er brukt, gjør ingenting (ok: 0). rest = de av dem som fortsatt
   venter (evnene tok slutt fordi alle er perfekte). */
function pakkeVelg(nr, hva, u) {
  if (!nxOn('jakt')) return { ok: 0, why: 'off' }; const J = jkS(), l = nr === 'alle' ? J.g.slice() : Array.isArray(nr) ? J.g.filter(g => nr.some(q => +q === g[3])) : J.g.filter(g => g[3] === +nr), n0 = l.length; if (!n0) return { ok: 0, why: 'no' }; let r;
  if (hva !== 'jakt' && hva !== 'evne') return { ok: 0, why: 'hva' };
  if (hva === 'jakt') {
    const T = jkMaal('g'); if (!T) return { ok: 0, why: 'hunt' }; const k = lineRoot(T.id), a = jkRing(k, T.id), n = l.reduce((x, g) => x + g[1], 0), mote = l.filter(g => g[1] >= JKPM).length; jkAdd(k, n); for (let i = 0; i < mote; i++) S.pend.push(Object.assign(jkMote(T), { jv: 1 }));
    const z = jkRing(k, T.id); r = { ok: 1, hva, id: T.id, p: n, f0: a.f, f1: z.f, full: z.full && !a.full ? 1 : 0, mote };
  } else {
    if (locked()) return { ok: 0, why: 'lock' }; const brukt = [], ut = []; for (const g of l) { const m = u && monBy(u) && ivSum(monBy(u)) < 186 ? monBy(u) : jkEvneTil(); if (!m) break; const v = jkEvne(m, g[2]); ut.push({ u: m.u, fra: m.iv.slice(), til: v }); jkFodt(m); m.iv = v; gstNote(m); dupUnmark(m); brukt.push(g); }
    if (!brukt.length) return { ok: 0, why: 'full' }; l.length = 0; l.push(...brukt); r = { ok: 1, hva: 'evne', l: ut };
  }
  r.rest = n0 - l.length; J.g = J.g.filter(g => !l.includes(g)); jkFix(); save(); return r;
}

/* ---------- c8: DUPLIKATENE, ETT SYSTEM ---------- */
/* Reglene er de samme som før (dupGroups, dupKeep, dupToggle), med ett tillegg: en som står på et lagret lag, selges aldri herfra. Boksen, lista og pakkene bruker de samme
   funksjonene, og hvert salg og hver smelting kan angres (dupAngre). Prisene er urørt (sellValue). Salget kan gi mynter, eller trening: XP i den felles potten til samme kurs som Rare
   Candy i butikken. */
const JKLAG = [() => { const t = (S.gd && S.gd.teams) || {}, o = []; for (const k in t) o.push(...(t[k] || [])); return o; }];
/* Den som lager lagrede lag (bygg.js), melder dem inn her: dupVern(() => [u, u, …]). */
const dupVern = f => { JKLAG.push(f); return f; };
let _jkL = null;
function jkLagrede() { const k = S.rev + ':' + S.mons.length; if (_jkL && _jkL.S === S && _jkL.k === k) return _jkL.v; const v = new Set(); for (const f of JKLAG) { const l = jkTry(f); if (l) for (const u of l) v.add(u); } _jkL = { S, k, v }; return v; }
nxHook('dupWhy', 'jakt', (old, m) => old(m) || (jkLagrede().has(m.u) ? 'Saved team' : ''));
const JKXP = CANDYXP / 150;   /* XP per mynt: det samme som Rare Candy (150 for 2 500 XP) */
/* Alt salgsskjermen trenger: n og v = forslaget og summen, xp = det samme som trening, l = artene (de der noe selges, først), smelt = legendariske kopier i boksen (med prisen). */
function dupSe() {
  const G = dupGroups(), rad = (m, g) => { const w = dupWhy(m), kp = w ? '' : dupKeep(m, g); return { u: m.u, id: m.id, navn: mName(m), lv: m.lv, sh: m.sh, stjerner: bornStars(m), sz: szOf(m), v: sellValue(m), xp: Math.round(sellValue(m) * JKXP), selg: w || kp ? 0 : 1, hvorfor: w || kp, last: w ? 1 : 0, valgt: m.kp === 1 ? 1 : m.kp === 2 ? 2 : 0 }; };
  const l = G.map(g => ({ id: g.id, navn: D(g.id)[0], t: tierOf(g.id), l: g.list.map(m => rad(m, g)) })), s = l.reduce((a, g) => a.concat(g.l.filter(r => r.selg)), []), v = s.reduce((a, r) => a + r.v, 0);
  return { n: s.length, v, xp: Math.round(v * JKXP), beholdt: l.reduce((a, g) => a + g.l.length, 0) - s.length, l: l.filter(g => g.l.some(r => r.selg)).concat(l.filter(g => !g.l.some(r => r.selg))), smelt: smeltBoks(), angre: dupAngreSe() };
}
/* Snur én (behold eller selg). Svaret er lista på nytt; ok = 2 når den siste av arten måtte stå. */
function dupSett(u) { const m = monBy(+u), r = m ? dupToggle(m) : false; return Object.assign({ ok: r === 2 ? 2 : r ? 1 : 0 }, dupSe()); }
/* Selger forslaget. til = 'mynter' (standard) eller 'xp'. */
function dupSelg(til) {
  const r = sellDupes(); if (!r.n) return { ok: 0, n: 0, v: 0, xp: 0 }; let xp = 0;
  if (til === 'xp') { xp = Math.round(r.v * JKXP); S.coins -= r.v; fxpAdd(xp); if (JKU && JKU.S === S) { const d = JKU.l[JKU.l.length - 1]; d.coins -= r.v; d.fxp += xp; } }
  save(); return { ok: 1, n: r.n, v: til === 'xp' ? 0 : r.v, xp, bag: r.bag, ps: r.ps, angre: dupAngreSe() };
}
/* ANGRE: det siste salget eller den siste smeltingen (lista, boksen, pakkene eller en legendarisk som venter), til neste gang, til en annen lagring tar over, eller til appen lukkes.
   Pokémonene kommer tilbake som de var, med det de holdt, og myntene, XP-en og trinnene trekkes fra. JKU = { S, gr, l: delene }; en del = { coins, fxp, items, mons: [[plass, m, gjenstand,
   stein]], em: [[m, før]] (de som fikk et egg-angrep i salget, også en som selv ble solgt rett etterpå), pend og praid: [[plass, e]], sm: mottakeren før og etter, og trinnene }. gr = det som angres samlet: én pakkeåpning (den selger i to omganger), eller alt på én gang. */
let JKU = null;
function jkSalg(f, gr, sm) {
  const s0 = S, c = S.coins, x = S.fxp || 0, it = Object.assign({}, S.items), ms = S.mons.slice(), pd = S.pend.slice(), pr = (S.praid || []).slice(), hold = new Map(ms.map(m => [m, [m.item, m.ms, m.em ? m.em.slice() : null]])), r = f(); if (S !== s0) return r;
  const ut = (a, b) => { const N = new Set(b); return a.map((q, i) => [i, q]).filter(q => !N.has(q[1])); }, borte = ut(ms, S.mons), pend = ut(pd, S.pend), praid = ut(pr, S.praid || []), N = new Set(S.mons); if (!borte.length && !pend.length && !praid.length) return r;
  const items = {}; for (const k in S.items) { const d = (S.items[k] || 0) - (it[k] || 0); if (d) items[k] = d; }
  const del = { coins: S.coins - c, fxp: (S.fxp || 0) - x, items, mons: borte.map(([i, m]) => { const h = hold.get(m); return [i, m, h[0], h[1]]; }), em: ms.filter(m => String(m.em || '') !== String(hold.get(m)[2] || '')).map(m => [m, hold.get(m)[2]]), pend, praid, sm: sm || null };
  if (gr && JKU && JKU.gr === gr && JKU.S === S) JKU.l.push(del); else JKU = { S, gr: gr || '', l: [del] };
  return r;
}
const jkSumU = k => JKU.l.reduce((a, d) => a + d[k], 0);
/* Det som kan angres nå: slag ('salg' eller 'smelt'), n Pokémon, v mynter og xp som går tilbake. kan = 0 med why: 'spent' (myntene er brukt), 'changed' (den som fikk kopien, eller ringen, er
   endret siden) eller 'lock' (laget er låst). null = ingenting å angre. */
function dupAngreSe() {
  const U = JKU; if (!nxOn('jakt') || !U || U.S !== S || U.l.some(d => d.mons.some(q => monBy(q[1].u)))) return null; const v = jkSumU('coins'), xp = jkSumU('fxp'), sm = U.l.map(d => d.sm).filter(Boolean), nu = {}, rg = {}; let why = S.coins >= v && (S.fxp || 0) >= xp ? '' : 'spent';
  for (const q of sm.slice().reverse()) { const m = monBy(q.u), a = nu[q.u] || (m ? [m.iv.join(), m.bd | 0] : []); if (a[0] !== q.iv1.join() || a[1] !== q.bd1 || (q.k && (jkS().c[q.k] | 0) !== q.r)) why = 'changed'; nu[q.u] = [q.iv0.join(), q.bd0]; if (q.k) rg[q.k] = (rg[q.k] || 0) + q.n; }
  for (const k in rg) if (jkHar(k) < rg[k] - 1e-6) why = 'changed'; if (sm.length && locked()) why = 'lock';
  return { slag: sm.length ? 'smelt' : 'salg', n: U.l.reduce((a, d) => a + d.mons.length + d.pend.length + d.praid.length, 0), v, xp, kan: why ? 0 : 1, why };
}
function dupAngre() {
  const A = dupAngreSe(), U = JKU; if (!A) return { ok: 0, why: 'no' }; if (!A.kan) return { ok: 0, why: A.why, v: A.v, xp: A.xp }; const J = jkS();
  S.coins -= A.v; if (A.xp) S.fxp = Math.max(0, (S.fxp || 0) - A.xp);
  for (const d of U.l.slice().reverse()) {
    if (d.sm) { const q = d.sm, m = monBy(q.u); m.iv = q.iv0.slice(); if (q.bs0 == null) delete m.bs; else m.bs = q.bs0; if (q.bd0) m.bd = q.bd0; else delete m.bd; if (q.kp0 != null) m.kp = q.kp0; J.n.m = Math.max(0, J.n.m - 1);
      if (q.gs1 !== q.gs0 && (S.gsv || {})[q.id] === q.gs1) { if (q.gs0 == null) delete S.gsv[q.id]; else S.gsv[q.id] = q.gs0; }   /* det beste du har hatt av arten (Dex) var bare det sammensmeltede */
      if (q.k) { const h = jkRund(jkHar(q.k) - q.n); if (h > 0) J.p[q.k] = h; else { delete J.p[q.k]; delete J.z[q.k]; } } }
    for (const [i, m, item, ms] of d.mons) {   /* gjenstanden og steinen kommer fra veska igjen, om de fortsatt er der */
      if (item && heldOf({ item }) && (S.items[item] || 0) > 0) { S.items[item]--; m.item = item; } if (ms && !m.ms) { if (isLeg(m.id)) m.ms = ms; else if (S.items.mstone > 0) { S.items.mstone--; m.ms = ms; } }
      S.mons.splice(Math.min(i, S.mons.length), 0, m); }
    for (const [m, em] of d.em) if (S.mons.includes(m)) { if (em) m.em = em; else delete m.em; }
    for (const [i, e] of d.pend) S.pend.splice(Math.min(i, S.pend.length), 0, e);
    for (const [i, R] of d.praid) (S.praid = S.praid || []).splice(Math.min(i, S.praid.length), 0, R);
  }
  JKU = null; jkFix(); save(); return { ok: 1, slag: A.slag, n: A.n, v: A.v, xp: A.xp };
}
{ const f0 = sellDupes; sellDupes = function () { return nxOn('jakt') ? jkSalg(f0) : f0(); }; }
{ const f0 = releaseEncs; releaseEncs = function (l) { return nxOn('jakt') ? jkSalg(() => f0(l), 'pakke' + JKO) : f0(l); }; }

/* ---------- First Light i de gamle skjermene ---------- */
/* Til de nye er der: kortet på Home, raidarket og linja i byen (kroken praidTxt i bui.js og town.js). Der sto den som et vanlig raid («Lose: it is gone»). Hvem den er, er kjent. */
nxHook('praidTxt', 'jakt', (old, x, R, hvor) => {
  if (!R || !R.jk) return x; if (hvor === 'by') return tl('First Light · one attempt tonight'); const L = lysListe().find(q => q.id === R.id); if (!L) return x;
  const topp = `<div class="pre-foe"><span class="raid-sp">${spr(R.id, { ani: 1, sh: 1, mega: defForm(R.id) })}</span><div class="sp"><div class="sm">${tl('First Light · your hunt')}</div><b class="bossn">Shiny ${esc(L.navn)}</b></div></div>`, txt = L.villig ? L.txt : tl('One attempt each night. Win, and it is yours. Lose, and it is back tomorrow, still hurt.');
  return hvor === 'ark' ? `<div class="card k-ultra raidc">${topp}<p class="sm" style="margin-top:10px">${txt}</p></div>` : `<div class="card k-ultra raidc prc">${topp}<button type="button" class="btn gold wide" data-a="praid" data-k="${R.k}" style="margin-top:10px">${tl(rw('Fight', 'Face it'))}</button></div>`;
});

/* ---------- Teksten ---------- */
/* Butikken: det Prism Lure gjør nå. */
if (typeof SHOP !== 'undefined' && SHOP.prism) { const d0 = SHOP.prism.d; Object.defineProperty(SHOP.prism, 'd', { configurable: true, enumerable: true, get: () => nxOn('jakt') ? tl('Win your next legendary raid and your hunt moves {n} steps more. A little shiny luck too · trainer level 20', { n: JKL.pz }) : d0 }); }
if (typeof LNO !== 'undefined') for (const [k, v] of Object.entries({
  'Your chain stays.': 'Kjeden din står.', 'Your chain still stands.': 'Kjeden din står fortsatt.', 'Your chain drops from {a} to {b}.': 'Kjeden din går fra {a} til {b}.', 'Chain {a} → {b}.': 'Kjede {a} → {b}.',
  'A shiny {name} is waiting. It cannot get away.': 'En shiny {name} venter. Den kan ikke stikke av.', '{name} is here.': '{name} er her.', '{n} waiting in the grass.': '{n} venter i gresset.',
  'Quiet now. Study {n} minutes and someone comes, maybe {name}.': 'Stille nå. Studer {n} minutter, så kommer noen, kanskje {name}.', 'Quiet now. Pick who to hunt, then study {n} minutes.': 'Stille nå. Velg hvem du jakter på, og studer {n} minutter.', 'Quiet now. The grass wakes again tomorrow.': 'Stille nå. Gresset våkner igjen i morgen.',
  'the one you hunt, again and again: shiny up to 1 in {n}. A miss costs {a} links, not the chain': 'den du jakter på, igjen og igjen: shiny opptil 1 av {n}. Et bom koster {a} ledd, ikke kjeden',
  'the same Pokémon again and again: shiny up to 1 in {n}. A miss costs {a} links, not the chain': 'den samme Pokémonen igjen og igjen: shiny opptil 1 av {n}. Et bom koster {a} ledd, ikke kjeden',
  'First Light · one attempt tonight': 'Første lys · ett forsøk i kveld', 'First Light · your hunt': 'Første lys · jakten din', 'One attempt each night. Win, and it is yours. Lose, and it is back tomorrow, still hurt.': 'Ett forsøk hver kveld. Vinner du, er den din. Taper du, er den tilbake i morgen, fortsatt skadet.',
  'Swap it for a legendary you have, and hunt that. A win moves the ring {a} to {b} steps, by stars. This raid goes away.': 'Bytt det mot en legendarisk du har, og jakt på den. En seier flytter ringen {a} til {b} trinn, etter stjernene. Dette raidet blir borte.',
  'Better potential makes it stronger. What it sells for stays the same.': 'Bedre evner gjør den sterkere. Salgsprisen er den samme.',
  'Or swap it for one you have, and hunt that one.': 'Eller bytt det mot en du har, og jakt på den.', 'Swap this raid for a legendary you have. It becomes your hunt: a win moves the ring {n} steps. The one waiting is then gone.': 'Bytt raidet mot en legendarisk du har. Den blir jakten din: en seier flytter ringen {n} trinn. Den som venter, er da borte.',
  'Look closer. This one shines. Let it go, and half its ring is yours.': 'Se nærmere. Denne skinner. Lar du den gå, får du halve ringen dens.', 'It moves on. The next one can show up on your next study day.': 'Den drar videre. Den neste kan komme neste studiedag.',
  'The sky turns gold. Shiny {name} is here, crowned.': 'Himmelen blir gull. Shiny {name} er her, kronet.', 'First light. Shiny {name} has come to meet you.': 'Første lys. Shiny {name} har kommet for å møte deg.', 'It is still here tomorrow, and it is hurt.': 'Den er her i morgen også, og den er skadet.',
  'Shiny {name} has seen enough. It will come with you, battle or not.': 'Shiny {name} har sett nok. Den blir med deg, med eller uten kamp.', 'Tomorrow, shiny {name} comes with you.': 'I morgen blir shiny {name} med deg.',
  '{name} got away, but it is still here tomorrow. The damage you did stays.': '{name} slapp unna, men den er her i morgen. Skaden du gjorde, sitter i.', '{name} got away one last time. Tomorrow it comes with you.': '{name} slapp unna en siste gang. I morgen blir den med deg.', 'It carried {stone}.': 'Den bar på {stone}.',
  'Shiny {name} is yours, crowned.': 'Shiny {name} er din, kronet.', 'Shiny {name} is yours.': 'Shiny {name} er din.', 'Shiny {name} chose you. It is yours.': 'Shiny {name} valgte deg. Den er din.', 'Speed': 'Fart', 'Strength': 'Kraft', 'Toughness': 'Seighet', 'Saved team': 'Lagret lag', 'Higher level': 'Høyere nivå',
  'You have them all, so you choose: hunt time or better potential.': 'Du har alle, så du velger: tid i jakten eller bedre evner.',
  'Win your next legendary raid and your hunt moves {n} steps more. A little shiny luck too · trainer level 20': 'Vinn neste legendariske raid, så går jakten {n} trinn til. Litt shiny-flaks også · trenernivå 20' })) if (LNO[k] == null) LNO[k] = v;
