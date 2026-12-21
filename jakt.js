'use strict';
/* Fokusdex – NATT · jakt (21.12.2026): Hunt, eide legendariske som smelter inn, packs og duplikater. Bare regler, ingen DOM; skjermene leser funksjonene nederst
   i hver del. Alt står bak nxOn('jakt'): med delen av er appen som v177. Målingene: work/sim/m_jakt.js. Testen: work/sim/t_n_jakt.js.

   JAKTEN (c2, c4). Du velger én (huntSett), og en ring fylles til den er full. Full ring er en sikker shiny. En vanlig art fylles av studieminutter og fangster,
   en legendarisk av raidseire og kopier som smelter inn. Det den aktive jakten ikke kan bruke, går til den forrige av det andre slaget (studieminutter kan
   aldri fylle en legendarisk, og en raidseier aldri en vanlig), så ingen trenger å bytte fram og tilbake. Ringene er per linje (vanlige) eller art (legendariske);
   bytter du, hviler ringen og står der når du kommer tilbake. Ringen går aldri bakover.
   SYNKEN: poengene er en teller per enhet som bare vokser (S.jk.p[ring][enhet]) og flettes med det største tallet per enhet, så to enheter verken mister eller
   dobler dem. Merket i journalen (S.jr[].j) sier hvilke økter som er talt. Det som er tatt ut (S.jk.c), følger lagringen som vinner, sammen med Pokémonen det ga: taper lagringen med den nye shinyen, står ringen full igjen.
   Hvem du jakter på, er det siste valget (tidsstemplet). */

/* ---------- Tallene (stilt med work/sim/m_jakt.js) ---------- */
/* Poengene i en vanlig ring etter klassen (common, uncommon, rare, epic), og gangeren etter karakteren til den beste formen (A og under, S, SS, SS+; JKGC i facPow). */
const JKR = [1250, 1400, 1800, 2100], JKG = [1, 1.2, 1.4, 1.6], JKGC = [78, 85, 92];
/* Poengene: ett per studieminutt (halvt etter dagstaket), any for en fangst, hit + ch per ledd i kjeden (til chm ledd) for en av linja du jakter på.
   JKH = poeng per studietime i vanlig spill (målt), bare til «omtrent så mange timer igjen». */
const JKP = { any: 2, hit: 8, ch: 0.5, chm: 20 }, JKH = [95, 88, 82, 69];
/* Hvor ofte et vanlig møte blir den du jakter på, etter klassen. Det tar bare plassen til et møte i samme klasse (common og uncommon regnes som én), så jakten gir
   verken flere eller sjeldnere møter enn før, og myntene står. JKSP = ringen går forbi en fjerdedel: da er ett av møtene den, uansett klasse. */
const JKQ = [0.45, 0.45, 0.6, 1], JKSP = 4;
/* Kjeden: et bom koster JKTAP[0] ledd, og stikker den av eller slippes, JKTAP[1] (før: hele kjeden). JKKC = taket for shiny-sjansen i kjeden mens du jakter. */
const JKTAP = [3, 6], JKKC = 1 / 200;
/* De legendariske: n trinn i ringen (ganget med JKG). win = seier over den du jakter på, oth = over en annen, prv = et forsøk som ikke holdt (så et svakt lag også
   kommer fram), mlt = en kopi som smelter inn (Jazz: «shiny-jakten ett trinn»; ett til når alle hjørnene alt er gull), pz = tillegget for et Prism Lure, tap = delen av ringen en tapt shiny gir. JKRS = shiny-sjansen i et raid: med Prism Lure, og i et raid du har valgt selv. */
const JKL = { n: 20, win: 4, oth: 2, prv: 1, mlt: 1, pz: 2, tap: 0.5 }, JKRS = [1 / 25, 1 / 100];
/* Trinnene følger stjernene du valgte i raidet (B.rn.st i raidn.js; uten dem er alle raid tre stjerner): ellers ville én stjerne alltid vært det beste for jakten. */
const JKST = [0, -1, 0, 0, 1, 2], jkVinn = (mine, st, pz) => Math.max(1, (mine ? JKL.win : JKL.oth) + (JKST[st == null ? 3 : st] || 0)) + (pz ? JKL.pz : 0), jkStj = B => B && B.rn && B.rn.st >= 1 && B.rn.st <= 5 ? B.rn.st | 0 : 3;
/* Gullhjørnet (m.bd, en bit per verdi): JKB mer i verdien, for godt. Seks hjørner er fullt. */
const JKB = 0.02;
/* First Light: kronet én av JKKR. En tapt kamp: skaden (JKSL av den) sitter i til neste kveld, og minst JKSMI av full HP, til høyst JKSLM. Da vinner ethvert lag til slutt:
   målt med ekte kamper (m_jakt.js lys) sto et svakt lag fast for alltid med halve skaden og et tak på 60 %. */
const JKKR = 8, JKSL = 1, JKSMI = 0.15, JKSLM = 0.98;
let JKTEST = 0;   /* testene: feil kastes i stedet for å svelges */
const jkTry = f => { try { return f(); } catch (e) { if (JKTEST) throw e; return null; } };

/* ---------- Tilstanden: S.jk ---------- */
/* v versjonen · t0 da jakten ble slått på · t { g: vanlig, l: legendarisk, s: den aktive } med { id, at, a: valgt av appen } · p poengene per ring og enhet ·
   c tatt ut · z størrelsen (låst når ringen får sitt første poeng) · k kjedene som hviler · e First Light per art · g valgene fra pakkene · n antall fullført ·
   lg de siste · sp ringer som skylder deg et møte · f formen du valgte per ring · pb en shiny i en kamp som er i gang · td dagen et tap sist ga et trinn. */
const jkNy = () => ({ v: 1, t0: 0, t: { g: null, l: null, s: null }, p: {}, c: {}, z: {}, k: {}, e: {}, g: [], n: { g: 0, l: 0, m: 0 }, lg: [], sp: {}, f: {}, pb: null, td: '' });
let _jkOk = null;
function jkS() {
  let J = S.jk; if (J && J === _jkOk) return J;
  const N = jkNy(); if (!J || typeof J !== 'object' || Array.isArray(J)) J = {};
  for (const k in N) { const v = J[k], n = N[k]; if (v == null || typeof v !== typeof n && n !== null || Array.isArray(v) !== Array.isArray(n) && n !== null) J[k] = n; }
  for (const k in N.t) if (!J.t[k] || typeof J.t[k] !== 'object') J.t[k] = null;
  for (const k in N.n) J.n[k] = +J.n[k] || 0;
  if (!J.t0 && nxOn('jakt')) J.t0 = Date.now();
  S.jk = J; return (_jkOk = J);
}
const jkKey = id => isLeg(id) ? id : lineRoot(id);
/* Karakteren: 0 = A eller lavere, 1 = S, 2 = SS, 3 = SS+. rate.js kan ta over med nxHook('jkGrad', 'rate', …). */
const jkGrad0 = id => { const p = typeof facPow === 'function' ? facPow(id) || 0 : 0; return JKGC.filter(c => p >= c).length; };
const jkGrad = id => nx('jkGrad', jkGrad0, id);
function jkLinje(r) { const out = [r]; for (let i = 0; i < out.length; i++) for (const x of EVO[out[i]] || []) if (!isLeg(x) && !out.includes(x)) out.push(x); return out; }
const jkTopp = k => isLeg(k) ? jkGrad(k) : Math.max(...jkLinje(+k).map(jkGrad));
const jkStr0 = k => Math.round((isLeg(k) ? JKL.n : JKR[tierOf(k)] || JKR[0]) * JKG[jkTopp(k)]);
const jkStr = k => jkS().z[k] || jkStr0(+k);
const jkSum = k => { const o = jkS().p[k]; let s = 0; if (o) for (const d in o) s += +o[d] || 0; return s; };
const jkHar = k => Math.max(0, jkSum(k) - (jkS().c[k] || 0));
const jkFull = k => jkHar(k) >= jkStr(k);
function jkAdd(k, n, dev) { n = Math.round(n * 10) / 10; if (!(n > 0)) return; const J = jkS(), o = J.p[k] || (J.p[k] = {}), d = dev || devId(); if (!J.z[k]) J.z[k] = jkStr0(+k); o[d] = Math.round(((+o[d] || 0) + n) * 10) / 10; }
/* Tar ut en full ring. Er det mer i den enn størrelsen, står resten. */
function jkUt(k) { const J = jkS(); J.c[k] = Math.round(Math.min(jkSum(k), (J.c[k] || 0) + jkStr(k)) * 10) / 10; delete J.z[k]; }

/* ---------- Hvem du jakter på ---------- */
const jkEier = id => S.mons.some(m => m.id === id);
const jkKan = id => id >= 1 && id <= DEX.length && (isLeg(id) ? !!LEG[id] && jkEier(id) : !!S.caught[id]);
/* Målet av et slag ('g' = vanlig, 'l' = legendarisk), eller null når det ikke er valgt eller ikke kan jaktes på lenger (ringen hviler). */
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
/* Velg den du jakter på: arten (formen du vil ha), vanlig eller legendarisk. Vanlige må være fanget, legendariske må du ha. */
function huntSett(id) {
  id = +id; if (!nxOn('jakt')) return { ok: 0, why: 'off' }; if (!jkKan(id)) return { ok: 0, why: 'own' };
  const J = jkS(), kd = isLeg(id) ? 'l' : 'g'; J.t[kd] = { id, at: jkNaa(kd) }; J.t.s = { k: kd, at: Math.max(Date.now(), J.t.s && J.t.s.at ? J.t.s.at + 1 : 0) };
  jkFix(); save(); return Object.assign({ ok: 1 }, huntNaa(kd));
}
/* Slutt å jakte (slag: 'gress' eller 'leg'; standard: den aktive). Ringen står. */
function huntSlipp(slag) { const kd = slag ? (slag === 'leg' || slag === 'l' ? 'l' : 'g') : jkAktiv(); if (!nxOn('jakt') || !kd) return false; jkS().t[kd] = { id: 0, at: jkNaa(kd) }; save(); return true; }

/* ---------- Ringen, slik skjermene tegner den ---------- */
function jkRing(k, id) {
  const J = jkS(), z = jkStr(k), h = jkHar(k), leg = isLeg(k), rest = Math.max(0, z - h), T = J.t[leg ? 'l' : 'g'] || {}, ny = isLeg(id) ? id : jkForm(id);
  return { key: +k, id, form: ny, navn: D(id)[0], leg: leg ? 1 : 0, t: tierOf(id), grad: jkTopp(k), f: Math.min(1, h / z), har: Math.min(h, z), str: z, over: Math.max(0, h - z), full: h >= z ? 1 : 0,
    timer: leg ? 0 : Math.max(rest > 0 ? 0.5 : 0, Math.round(rest / JKH[tierOf(k)] * 2) / 2), seire: leg ? Math.ceil(rest / JKL.win) : 0,
    shiny: jkHarShiny(k) ? 1 : 0, auto: T.id === id && T.a ? 1 : 0, aktiv: T.id === id && jkAktiv() === (leg ? 'l' : 'g') ? 1 : 0, kjede: !leg && S.chain && S.chain.id === +k ? S.chain.n : 0 };
}
/* Jakten nå. slag: 'gress' (den vanlige), 'leg' (den legendariske), ellers den aktive. null = ingen. */
function huntNaa(slag) {
  if (!nxOn('jakt')) return null; const kd = slag === 'gress' || slag === 'g' ? 'g' : slag === 'leg' || slag === 'l' ? 'l' : jkAktiv(), T = kd && jkMaal(kd);
  return T ? jkRing(jkKey(T.id), T.id) : null;
}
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
/* Trygg å kalle når som helst (lett = uten journalen, midt i en fletting): økter som ikke er talt (gjort i en eldre app), kjeden, den sikre shinyen i gresset, møter ringen skylder deg, og First Light i raidlista. */
function jkFix(lett) {
  if (!nxOn('jakt') || !S.mons.length) return; const J = jkS();
  if (!lett) jkJour();
  for (const kd of ['g', 'l']) if (!J.t[kd]) { const id = jkForslag(kd); if (id) J.t[kd] = { id, at: 1, a: 1 }; }   /* ingen valgt ennå: appen foreslår (a = 1), så ingen minutter går tapt */
  const T = jkMaal('g'); if (T) { const k = lineRoot(T.id); J.f[k] = T.id; jkKjede(k); }
  for (const k in J.p) { if (!jkFull(k)) continue; if (isLeg(k)) jkLys(+k); else jkSikker(+k); }
  /* En shiny i et pakke-raid som ble borte da appen ble lukket midt i kampen: ringen til arten får det et tap gir. */
  if (J.pb && !(S.live && S.live.m === 'raid')) { const b = J.pb; J.pb = null; if (typeof BT === 'undefined' || !BT.B) jkTapt(b.id); }
  for (const R of S.praid || []) if (!R.iv && !R.jk) R.iv = jkIv();
}
/* Den sikre shinyen: står i gresset til den er fanget. Slippes den eller stikker den av, legges den tilbake. */
function jkSikker(k) {
  if (S.pend.some(e => e && e.jk === k)) return; const J = jkS(), T = J.t.g, id = T && T.id && lineRoot(T.id) === k ? T.id : J.f[k] || k, e = genEnc({ ids: [jkForm(id)] });
  e.sh = 1; e.sure = 1; e.jk = k; S.pend.unshift(e);
}
/* Økter i journalen som ingen ring har fått: gjort i en eldre app, med delen av, eller før du hadde noen å jakte på. Merket i journalen (x.j): 1 = talt på en enhet,
   2 = talt her, på øktas egen plass ('@' + starten), så to enheter som begge finner den, ikke teller den to ganger. */
function jkJour() {
  const J = jkS(), T = jkMaal('g'); if (!T || !Array.isArray(S.jr)) return; const k = lineRoot(T.id);
  for (const x of S.jr) if (x && !x.j && x.t >= J.t0) { x.j = 2; const o = J.p[k] || (J.p[k] = {}); if (!J.z[k]) J.z[k] = jkStr0(k); o['@' + x.t] = Math.max(1, Math.min(720, x.r | 0)); }
}
{ const f0 = adopt; adopt = function (o) { const r = f0(o); if (nxOn('jakt')) jkTry(() => jkFix(1)); return r; }; }
/* Flettingen (syncMerge): poengene med det største tallet per enhet, valget med det siste tidspunktet. Det som er tatt ut, følger lagringen som vant. */
function jkFlett(o) {
  const a = o && o.jk; if (!a || typeof a !== 'object') return false; const J = jkS(), jr = new Map((Array.isArray(S.jr) ? S.jr : []).filter(Boolean).map(x => [x.t, x])); let ch = false;
  /* Merkene i journalen først: er økta talt på en enhet i en av lagringene, gjelder det, og den egne plassen dens går ut. */
  for (const y of Array.isArray(o.jr) ? o.jr : []) { const x = y && y.j && jr.get(y.t); if (x && x.j !== 1 && x.j !== y.j) { if (y.j === 1) for (const k in J.p) delete J.p[k]['@' + y.t]; x.j = y.j; ch = true; } }
  for (const k in a.p || {}) { const q = a.p[k], m = J.p[k] || (J.p[k] = {}); for (const d in q) { const v = +q[d] || 0; if (d[0] === '@' && (jr.get(+d.slice(1)) || {}).j === 1) continue; if (v > (+m[d] || 0)) { m[d] = v; ch = true; } } }
  for (const k in a.z || {}) if (+a.z[k] > 0 && J.p[k] && !(J.z[k] <= a.z[k])) { J.z[k] = +a.z[k]; }
  for (const kd of ['g', 'l', 's']) { const x = a.t && a.t[kd], y = J.t[kd]; if (x && +x.at > (y ? +y.at || 0 : 0)) { J.t[kd] = Object.assign({}, x); ch = true; } }
  if (ch && nxOn('jakt')) jkTry(() => jkFix(1));
  return ch;
}
mergeReg(jkFlett);
/* En økt som hentes fra den andre lagringen (grant med again), er alt i poengene når den andre appen telte den (x.j). */
let JKJP = null;
{ const f0 = jrMerge; jrMerge = function (p) { JKJP = p; try { return f0(p); } finally { JKJP = null; if (nxOn('jakt')) jkTry(jkFix); } }; }

/* ---------- Økta: minuttene, og den du jakter på dukker opp ---------- */
{ const f0 = grant; grant = function (fag, real, full, plan, re) {
    if (!nxOn('jakt')) return f0(fag, real, full, plan, re);
    const k = re && re.again && re.d ? re.d : dayKey(), m0 = (S.log[k] && S.log[k].m) || 0, w = rateOf(fag), min = w === 1 ? real : Math.round(real * w), okm = Math.max(0, Math.min(min, S.cap - m0)), okr = w === 1 ? okm : Math.min(real, Math.round(okm / w));
    jkTry(jkFix); const R = f0(fag, real, full, plan, re); jkTry(() => jkOkt(R, okr + (real - okr) * 0.5, re)); return R; }; }
function jkOkt(R, pts, re) {
  const J = jkS(), T = jkMaal('g'), jr = Array.isArray(S.jr) ? S.jr : [], x = jr.find(y => y && !y.j && y.t === (re && re.t ? re.t : S.lastEnd - R.min * 60000)) || null;
  if (re && re.again) { const y = JKJP && Array.isArray(JKJP.jr) ? JKJP.jr.find(z => z && z.t === re.t) : null; if (x && y && y.j) x.j = y.j; pts = 0; }   /* ikke talt der: jkJour tar den */
  else if (x && T) x.j = 1;
  if (T) {
    const key = lineRoot(T.id), f0 = jkRing(key, T.id); if (pts) jkAdd(key, pts);
    const f1 = jkRing(key, T.id); if (pts && f1.f < 1 && Math.floor(f0.f * JKSP) < Math.floor(f1.f * JKSP)) J.sp[key] = 1;
    const n = jkPlass(R.enc | 0, T); R.jk = { id: T.id, key, p: pts, f0: f0.f, f1: f1.f, full: f1.full && !f0.full ? 1 : 0, sett: n };
  }
  jkFix(); save(true);
}
/* De siste n møtene i gresset er de nye: noen av dem blir den du jakter på (JKQ). En shiny forblir shiny. Skylder ringen deg et møte (JKSP), er ett av dem den. */
function jkPlass(n, T) {
  if (!(n > 0)) return 0; const J = jkS(), r = lineRoot(T.id), t = tierOf(r), L = S.pend.slice(-n); let c = 0;
  const kan = e => e && !e.myst && !e.sure && !e.pk && !e.iv && !e.rr && e.ch == null && e.t < 4 && !isLeg(e.id) && S.caught[e.id];
  const bytt = e => { const x = genEnc({ ids: [jkForm(T.id)] }); x.sh = e.sh; if (S.chain && S.chain.id === r && !x.sh) x.ch = S.chain.n; x.jh = 1; S.pend[S.pend.indexOf(e)] = x; c++; };
  for (const e of L) if (kan(e) && lineRoot(e.id) !== r && (t <= 1 ? e.t <= 1 : e.t === t) && Math.random() < JKQ[t]) bytt(e);
  if (J.sp[r]) { if (!c) { const e = L.filter(e => kan(e) && e.t <= t && !e.sh).sort((a, b) => b.t - a.t)[0]; if (e) bytt(e); } if (c) delete J.sp[r]; }
  return c;
}

/* ---------- Fangsten i gresset ---------- */
/* Poengene for en fangst, og ringen som tas ut når den sikre shinyen er din. JKF = det kastet ga (r.jk på svaret fra engThrow og throwBall). */
let JKF = null;
function jkFangst(e, mon) {
  const J = jkS(), T = jkMaal('g'), b = lineRoot(e.id); let r = null;
  if (e.jk != null) {   /* den sikre: ringen er brukt */
    jkUt(e.jk); mon.hu = dayKey(); J.n.g++; J.lg.push({ id: e.id, d: dayKey(), u: mon.u }); if (J.lg.length > 12) J.lg.shift(); r = { klar: 1, id: e.id, u: mon.u };
    if (T && lineRoot(T.id) === e.jk) { const n = jkForslag('g'); if (n && lineRoot(n) !== e.jk && !jkHarShiny(lineRoot(n))) J.t.g = { id: n, at: jkNaa('g'), a: 1 }; }
  } else if (isLeg(e.id)) r = e.sh ? null : jkSteg(e.id, 'kopi');
  else if (T) {
    const k = lineRoot(T.id), hit = b === k, p = hit ? JKP.hit + JKP.ch * Math.min(JKP.chm, S.chain && S.chain.id === k ? S.chain.n : 0) : JKP.any, a = jkRing(k, T.id); jkAdd(k, p);
    const z = jkRing(k, T.id); r = { id: T.id, key: k, p, hit: hit ? 1 : 0, f0: a.f, f1: z.f, full: z.full && !a.full ? 1 : 0, flaks: hit && mon.sh === 1 ? 1 : 0 };
    if (z.f < 1 && Math.floor(a.f * JKSP) < Math.floor(z.f * JKSP)) J.sp[k] = 1;
  }
  JKF = r; jkFix();
}
{ const f0 = chainCaught; chainCaught = function (e, mon) {
    if (!nxOn('jakt')) return f0(e, mon);
    const C = S.chain, T = jkMaal('g'), mine = T && C && C.id === lineRoot(T.id) && lineRoot(e.id) === C.id && e.jk == null && e.t < 4;
    if (mine && e.ch == null) e.ch = C.n;   /* en av linja teller i kjeden, uansett hvilken tue den sto i */
    const r = f0(e, mon);
    if (!jkS().t.g && !isLeg(e.id) && e.t < 4) jkS().t.g = { id: e.id, at: 1, a: 1 };   /* den første fangsten starter jakten av seg selv */
    jkTry(() => jkFangst(e, mon)); return r; }; }
/* c3: en bom på kjeden koster noen ledd, ikke hele. r.chl = leddene som gikk, r.chn = det som står igjen; r.chb (kjeden brøt) er 0. */
function jkKjedeTap(r, C0, e, tap) { S.chain = Object.assign({}, C0, { n: Math.max(1, C0.n - tap) }); r.chl = C0.n - S.chain.n; r.chn = S.chain.n; r.chb = 0; if (e && S.pend.includes(e)) e.ch = S.chain.n; }
{ const f0 = throwBall; throwBall = function (e, ball, zone) {
    if (!nxOn('jakt')) return f0(e, ball, zone);
    if (e.jk != null) e.tr = Math.max(e.tr | 0, 2);   /* den sikre shinyen stikker aldri av: kast til den sitter */
    const C0 = S.chain ? Object.assign({}, S.chain) : null; JKF = null; const r = f0(e, ball, zone); if (!r) return r;
    if (r.jk == null && JKF) r.jk = JKF;
    if (C0 && !S.chain) { jkKjedeTap(r, C0, null, JKTAP[1]); save(true); } else if (r.ok) save(true);
    return r; }; }
{ const f0 = engThrow; engThrow = function (e, ball, zone, full) {
    if (!nxOn('jakt')) return f0(e, ball, zone, full);
    const C0 = S.chain ? Object.assign({}, S.chain) : null; JKF = null; const r = f0(e, ball, zone, full); if (!r) return r;
    if (r.jk == null && JKF) r.jk = JKF;
    if (C0 && !S.chain) { jkKjedeTap(r, C0, e, JKTAP[0]); save(true); } else if (r.ok) save(true);
    return r; }; }
/* Slippes et møte i kjeden (letGo og radaren i ui.js, kroken chainLos), koster det også bare noen ledd. ask = bare teksten før du slipper. */
{ const f0 = chainLos; chainLos = function (ask) {
    if (!nxOn('jakt') || !S.chain) return f0(ask); const n = S.chain.n, m = Math.max(1, n - JKTAP[1]); if (!ask) S.chain.n = m;
    return n === m ? tl(ask ? 'Your chain stays.' : 'Your chain still stands.') : tl(ask ? 'Your chain drops from {a} to {b}.' : 'Chain {a} → {b}.', { a: n, b: m }); }; }
nxHook('chainOdds', 'jakt', (old, n, id) => { const p = old(n, id); return jkMaal('g') ? Math.min(JKKC, p) : p; });
/* Typejakten for en dag (S.shy) viker for jakten: ett system. */
nxHook('shHunt', 'jakt', old => jkMaal('g') ? -1 : old());
/* Gresset er alltid åpent. tilst: 'sikker' (den sikre shinyen venter), 'moter' (noen venter), 'tomt'. neste = minuttene en økt trenger for ett møte, okt = møter etter lengden. */
function gressNaa() {
  if (!nxOn('jakt')) return null; jkTry(jkFix); const J = jkS(), P = engPeek(), H = huntNaa('gress'), sure = S.pend.filter(e => e.jk != null), mine = H ? S.pend.filter(e => lineRoot(e.id) === H.key).length : 0;
  const tilst = sure.length ? 'sikker' : P.n ? 'moter' : 'tomt', nm = sure.length ? D(sure[0].id)[0] : H ? H.navn : '';
  const txt = tilst === 'sikker' ? tl('A shiny {name} is waiting. It cannot get away.', { name: nm }) : tilst === 'moter' ? (mine ? tl('{name} is here.', { name: nm }) : tl('{n} waiting in the grass.', { n: P.n })) : H ? tl('Quiet now. Study 20 minutes and someone comes, maybe {name}.', { name: nm }) : tl('Quiet now. Pick who to hunt, then study 20 minutes.');
  return { apen: 1, tilst, txt, n: P.n, store: P.hot, nye: P.nw, mine, sikker: sure.map(e => e.id), jakt: H, neste: 20, okt: [[20, 1], [25, 2], [45, 3], [60, 4], [90, 5]], kjede: S.chain ? { id: S.chain.id, n: S.chain.n, bom: JKTAP[0], slipp: JKTAP[1], sjanse: chainOdds(S.chain.n, S.chain.id) } : null, ferdig: J.lg[J.lg.length - 1] || null };
}

/* ---------- De legendariske: trinnene ---------- */
/* Ett trinn, eller flere, i ringen til den du jakter på (slag: 'seier', 'tap' eller 'kopi'). Jakter du ikke på noen, er det den du nettopp møtte som får det, og den blir jakten. */
function jkSteg(id, slag, pz, mer, st) {
  const J = jkS(); let T = jkMaal('l'); if (!T) { if (!LEG[id] || (J.t.l && J.t.l.id === 0)) return null; T = J.t.l = { id, at: 1, a: 1 }; }
  const mine = T.id === id, n = (slag === 'seier' ? jkVinn(mine, st, pz) : slag === 'tap' ? JKL.prv : JKL.mlt) + (mer || 0), a = jkRing(T.id, T.id); jkAdd(T.id, n); const z = jkRing(T.id, T.id);
  return { id: T.id, key: T.id, navn: D(T.id)[0], n, mine: mine ? 1 : 0, f0: a.f, f1: z.f, seire: z.seire, full: z.full && !a.full ? 1 : 0 };
}
/* Et tap gir ett trinn, men bare når du prøvde (tre runder, eller en tidel av HP-en), og høyst én gang om dagen så lenge raidet står der ennå: ellers kunne ringen fylles
   ved å gi opp med en gang, om og om igjen. borte = raidet forsvant med tapet. */
function jkTapSteg(B, id, borte) {
  const J = jkS(), f = B.foe && B.foe[0]; if (!((B.turn | 0) >= 3 || (f && f.max && f.hp <= f.max * 0.9))) return null;
  if (!borte) { if (J.td === dayKey()) return null; J.td = dayKey(); } return jkSteg(id, 'tap');
}
/* En shiny som gikk tapt i en kamp: ringen til arten får en halv ring, så den aldri er borte for godt. */
function jkTapt(id) { if (!LEG[id]) return null; const a = jkRing(id, id); jkAdd(id, jkStr0(id) * JKL.tap); const z = jkRing(id, id); return { id, key: id, navn: D(id)[0], tapt: 1, f0: a.f, f1: z.f, full: z.full && !a.full ? 1 : 0 }; }
{ const f0 = finishRaid; finishRaid = function (B) {
    if (!nxOn('jakt')) return f0(B); const R = S.raid ? Object.assign({}, S.raid) : null, res = f0(B); if (!R || R.ev || (B.tr && B.tr.dk)) return res;
    jkTry(() => { if (res.win) { res.jk = jkSteg(R.id, 'seier', R.pz, 0, jkStj(B)); jkNyKopi(res); } else res.jk = R.sh && (!S.raid || S.raid.id !== R.id) ? jkTapt(R.id) : jkTapSteg(B, R.id, 0); jkFix(); save(true); }); return res; }; }
/* En ny kopi av en du hadde: skjermen kan tilby å smelte den inn med en gang (smelt('b:' + u)). Den gir et gullhjørne, men ikke et trinn til: det kom med seieren. */
function jkNyKopi(res) { const c = res.cau, m = c && !c.isNew && monBy(c.u); if (m && !m.sh && jkMottaker(m.id, m.u)) res.smelt = 'b:' + m.u; }
/* Prism Lure: litt flaks (JKRS[0]) og JKL.pz trinn til når du vinner. Uten lokk er sjansen som før, og i et raid du har valgt selv JKRS[1]. */
nxHook('prismP', 'jakt', () => JKRS[0]);
nxHook('rmChance', 'jakt', () => JKRS[1]);
/* Hvert raid som ikke er prøvd, kan byttes mot en legendarisk du har: det ukjente, eller den du jakter på. Den du velger, blir jakten. Var raidet du byttet bort, shiny,
   er den nye det også (sjansen er trukket én gang, da raidet kom), så et bytte aldri kaster en shiny du ikke visste om. */
nxHook('rmCan', 'jakt', old => { const R = S.raid; return old() || !!(R && !R.hid && !R.rm && !R.ev && !R.dk && !R.bt && !(R.tries > 0) && rmList().length); });
{ const f0 = rmGo; rmGo = function (id) { const on = nxOn('jakt'), R = S.raid, sh = R && R.sh === 1 ? 1 : 0, ok = f0(id); if (ok && on) { const J = jkS(); S.raid.sh = sh; S.raid.rmp = JKRS[S.raid.pz ? 0 : 1]; if (!(J.t.l && J.t.l.id === id)) J.t.l = { id, at: jkNaa('l') }; save(true); } return ok; }; }
/* Det raidkortet trenger: kan du velge selv (kan), er den som venter en du ikke har (ny = 1: da er den verdt å ta selv om du ikke vet hvem), hvem du jakter på, og hva en
   seier gir i trinn (stj = [den du jakter på, en annen] for 1–5 stjerner). */
function raidValg() {
  if (!nxOn('jakt') || !S.raid || S.raid.hid || S.raid.ev) return null; const R = S.raid, H = huntNaa('leg'), pz = R.pz ? 1 : 0;
  return { kan: rmCan() ? 1 : 0, valgt: R.rm ? 1 : 0, id: R.rm || R.seen ? R.id : 0, ny: R.dk || jkEier(R.id) ? 0 : 1, jakt: H, steg: { mine: jkVinn(1, 3, pz), andre: jkVinn(0, 3, pz), tap: JKL.prv, stj: [1, 2, 3, 4, 5].map(s => [jkVinn(1, s, pz), jkVinn(0, s, pz)]) }, lokk: pz, sjanse: R.rm ? R.rmp || JKRS[1] : 0 };
}
/* Trinnene en seier over raidet R (S.raid eller et i S.praid) gir i jakten på st stjerner: til lobbyen. */
function raidSteg(R, st) { if (!nxOn('jakt') || !R || R.jk || R.ev || R.dk) return 0; const T = jkMaal('l'); return jkVinn(T ? T.id === R.id : 1, st, R.pz || (R.k != null && prismHas()) ? 1 : 0); }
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
/* NÅR: fra kvelden ringen er full, og den venter til du er klar. HVA DU VELGER: hva den er født for (naturen: fart, kraft eller seighet). KAMPEN: et raid mot den
   skinnende utgaven, ett forsøk per dag. TAPER du, mister du ingenting: den er der i morgen, og skaden du gjorde, sitter i (minst en sjuendedel hver kveld), så ingen lag står fast. ETT SJELDENT ØYEBLIKK: én av JKKR er
   KRONET (avgjort når ringen blir full, og kan ikke trekkes om): himmelen er gull, og den kommer på lagets nivå, ferdig trent og med tre gullhjørner.
   Raidet ligger i S.praid (jk = 1), så kampen, introen og låsen er de samme som i et pakke-raid. S.jk.e[art] = { at, n forsøk, w slitasje, d siste dag, nat, kr }. */
const jkFro = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619) >>> 0; h ^= h >>> 15; h = Math.imul(h, 2246822507) >>> 0; h ^= h >>> 13; return h >>> 0; };
function jkLys(id) {
  const J = jkS(); if (!LEG[id]) return null; const m0 = S.mons.reduce((a, m) => (!a || m.u < a.u ? m : a), null);
  const E = J.e[id] || (J.e[id] = { at: dayKey(), n: 0, w: 0, d: '', nat: null, kr: jkFro(`${id}|${Math.round(J.c[id] || 0)}|${m0 ? m0.id + ':' + (m0.at || 0) : ''}`) % JKKR === 0 ? 1 : 0 });
  if (!Array.isArray(S.praid)) S.praid = []; const L = S.praid.filter(R => R.jk && R.id === id), open = E.d !== dayKey() || unlOn(), kamp = S.live && S.live.m === 'raid' && S.live.pkr === E.k;
  if (!open || kamp) { if (L.length) S.praid = S.praid.filter(R => !L.includes(R)); return E; }
  if (L.length) { if (L.length > 1) S.praid = S.praid.filter(R => R === L[0] || !L.includes(R)); E.k = L[0].k; L[0].slitt = E.w; return E; }
  const t = LEG[id].t, R = { k: S.uid++, id, sh: 1, lv: raidLvFor(t), fl: raidFloor(), hx: +raidHx(t).toFixed(2), at: dayKey(), pk: '', by: 'your hunt', jk: 1, slitt: E.w }; S.praid.unshift(R); E.k = R.k; return E;
}
const jkNatN = (up, dn) => 5 * NST.indexOf(up) + NST.indexOf(dn);
/* De tre naturene du kan velge, med tallene på nivå 100 (ferdig trent). std = forslaget. */
function jkNaturer(id) {
  const b = BST[id - 1], a = b[1] >= b[3] ? 1 : 3, o = 4 - a, d = b[2] >= b[4] ? 2 : 4, std = b[5] >= 85 ? 0 : 1;
  return [[5, 'Speed'], [a, 'Strength'], [d, 'Toughness']].map(([u, n], i) => { const m = { u: 0, id, lv: 100, sh: 1, iv: [31, 31, 31, 31, 31, 31], ev: [0, 0, 0, 0, 0, 0], nat: jkNatN(u, o) }; if (defForm(id)) m.mega = defForm(id); m.ev = recEv(m); return { i, nat: m.nat, navn: tl(n), natur: NAT[m.nat], opp: SN[u], ned: SN[o], st: statsOf(m), std: i === std ? 1 : 0 }; });
}
/* Hendelsene som er klare: hvem, raidet (k, 0 = i morgen), forsøkene, hvor sliten den er, valgene og om himmelen er gull. */
function lysListe() {
  if (!nxOn('jakt')) return []; jkTry(jkFix); const J = jkS();
  return Object.keys(J.e).map(Number).filter(id => LEG[id] && jkFull(id)).map(id => { const E = J.e[id], R = (S.praid || []).find(r => r.jk && r.id === id);
    return { id, navn: D(id)[0], k: R ? R.k : 0, klar: R ? 1 : 0, siden: E.at, forsok: E.n, slitt: E.w, kronet: E.kr, natur: E.nat, valg: jkNaturer(id), lv: R ? raidNow(R).lv : 0, txt: R ? tl(E.kr ? 'The sky turns gold. Shiny {name} is here, crowned.' : 'First light. Shiny {name} has come to meet you.', { name: D(id)[0] }) : tl('It is still here tomorrow, and it is hurt.') }; });
}
/* Velger naturen (0–2) og gir raidet til raidBattle(leder, undefined, R). null = ikke klar i dag. First Light har ikke stjernevalg: den er alltid tre (R.st), og slites i stedet. */
function lysStart(id, i) { if (!nxOn('jakt')) return null; const E = jkFull(id) ? jkLys(+id) : null, R = E && (S.praid || []).find(r => r.jk && r.id === +id); if (!R) return null; const N = jkNaturer(+id); E.nat = N[i] ? i : E.nat != null ? E.nat : N.findIndex(x => x.std); R.st = 3; save(); return R; }
/* Det den er slitt fra før, er borte fra HP-en dens for godt (f.max), så den kan ikke lege det igjen, og skiftet kommer ved halvparten av det som er igjen. B.slitt = hvor mye
   (0–0,98): skjermen kan vise det som en mørk del av måleren. */
{ const f0 = raidBattle; raidBattle = function (lead, demo, R0) {
    const B = f0(lead, demo, R0); if (R0 && R0.jk && nxOn('jakt')) { const E = jkS().e[R0.id], f = B.foe[0]; if (E && E.w > 0) { B.slitt = Math.min(JKSLM, E.w); f.max = f.hp = Math.max(1, Math.round(f.max * (1 - B.slitt))); } B.lys = R0.id; } return B; }; }
/* Når kampen starter: forsøket i dag er brukt, og et Prism Lure som venter, tas av kampen (det brukes aldri på en kopi som smelter inn). Flaksen trekkes her, før bildene hentes: da kan den
   skinne når den kommer, også om kortet viste en vanlig. */
{ const f0 = praidUse; praidUse = function (B) {
    f0(B); const P = B && B.pkd; if (!P || !nxOn('jakt')) return;
    jkTry(() => { const J = jkS(); if (P.jk) { const E = J.e[P.id]; if (E) E.d = dayKey(); } else { if (!P.pz && !P.sh && prismHas()) { P.pz = 1; prismUse(); if (Math.random() < prismP()) { P.sh = 1; if (B.foe && B.foe[0]) B.foe[0].sh = 1; } } if (P.sh) J.pb = { id: P.id }; } save(true); }); }; }
{ const f0 = finishPraid; finishPraid = function (B) {
    if (!nxOn('jakt')) return f0(B); const P = B.pkd || praidBy(B.pkr) || {}, id = B.tr.leg, E = jkS().e[id], lys = P.jk || B.lys || (E && E.k === B.pkr), res = f0(B); jkS().pb = null;
    jkTry(() => { if (lys) jkLysSlutt(B, id, res); else if (res.win) { res.jk = jkSteg(id, 'seier', P.pz, 0, jkStj(B)); jkNyKopi(res); } else { const borte = !(S.praid || []).some(r => r.k === P.k); res.jk = P.sh && borte ? jkTapt(id) : jkTapSteg(B, id, borte); } jkFix(); save(true); }); return res; }; }
function jkLysSlutt(B, id, res) {
  const J = jkS(), E = J.e[id] || { n: 0, w: 0, nat: null, kr: 0 }, nm = D(id)[0]; S.praid = (S.praid || []).filter(r => !(r.jk && r.id === id)); res.lys = { id, kronet: E.kr, forsok: E.n + 1 };
  if (!res.win) {
    const f = B.foe && B.foe[0], w0 = E.w || 0, skade = f && f.max ? Math.max(0, (1 - w0) * (1 - f.hp / f.max)) : 0; E.n++; E.w = Math.round(Math.min(JKSLM, w0 + Math.max(JKSMI, skade * JKSL)) * 1000) / 1000; E.d = dayKey(); J.e[id] = E; res.lys.slitt = E.w;
    res.note = tl('{name} got away, but it is still here tomorrow. The damage you did stays.', { name: nm }); return;
  }
  const m = monBy(res.cau && res.cau.u); if (!m) return; const N = jkNaturer(id), v = N[E.nat != null ? E.nat : N.findIndex(x => x.std)] || N[0];
  m.nat = v.nat; m.hu = dayKey();
  if (E.kr) { const L = Math.max(m.lv, ...S.party.map(monBy).filter(x => x && x !== m).map(x => x.lv)); m.kr = 1; if (L > m.lv) { m.lv = L; m.xp = Math.max(m.xp, xpAt(L)); } m.ev = recEv(m); for (let i = 0; i < 3; i++) { const h = jkHjorne(m); if (h >= 0) m.bd = (m.bd | 0) | 1 << h; } }
  if (megaOpts(id).length && !hasStone(id)) { (S.lst || (S.lst = {}))[id] = 1; res.perks.push(tl('It carried {stone}.', { stone: legStone(id) })); }
  jkUt(id); delete J.e[id]; J.n.l++; J.lg.push({ id, d: dayKey(), u: m.u, kr: E.kr }); if (J.lg.length > 12) J.lg.shift();
  if (J.t.l && J.t.l.id === id) { const n = jkForslag('l'); if (n && n !== id && !jkHarShiny(n)) J.t.l = { id: n, at: jkNaa('l'), a: 1 }; }
  res.lys.u = m.u; res.lys.natur = v.natur; res.note = tl(E.kr ? 'Shiny {name} is yours, crowned.' : 'Shiny {name} is yours.', { name: nm });
}

/* ---------- c1: EN LEGENDARISK DU HAR, SMELTER INN ---------- */
/* Ingen kamp. Hver kopi gir det samme, og alltid noe som synes: (1) et gullhjørne på statsekskanten, en verdi du velger får JKB mer for godt (seks hjørner er fullt),
   (2) den beste av de to IV-ene i hver verdi, og (3) ett trinn i den legendariske jakten. Er alle hjørnene gull, gir kopien ett trinn til i stedet. En shiny smelter aldri
   inn: den er alltid en egen. Vil du heller kjempe, står raidet der som før, og en seier gir flere trinn (JKL). Kildene: 'r:<k>' et pakke-raid eller en premie (S.praid),
   'g:<nr>' et møte i gresset (Gym, Nightfall, ekspedisjonen, økter), 'b:<u>' en kopi i boksen (den gir hjørnet og IV-ene, men ikke trinn: de kom da du fikk den). */
{ const f0 = statsOf; statsOf = function (m) { const v = f0(m); if (!m.bd || !nxOn('jakt')) return v; for (let i = 0; i < 6; i++) if (m.bd >> i & 1) v[i] = Math.max(v[i] + 1, Math.floor(v[i] * (1 + JKB))); return v; }; }
/* IV-ene til en kopi, som når et raid er vunnet: tre på 31, resten 5–31. */
function jkIv() { const v = Array.from({ length: 6 }, () => 5 + rnd(27)), ix = [0, 1, 2, 3, 4, 5]; for (let i = 5; i > 0; i--) { const j = rnd(i + 1), x = ix[i]; ix[i] = ix[j]; ix[j] = x; } ix.slice(0, 3).forEach(i => { v[i] = 31; }); return v; }
/* Den av dine som får kopien: en på laget, ellers den sterkeste. u = kopien selv når den står i boksen. */
function jkMottaker(id, u) { const P = new Set(S.party), l = S.mons.filter(m => m.id === id && m.u !== u); return l.length ? l.sort((a, b) => P.has(b.u) - P.has(a.u) || (b.sh ? 1 : 0) - (a.sh ? 1 : 0) || pwOf(b) - pwOf(a) || a.u - b.u)[0] : null; }
/* Forslaget til neste hjørne: det arten trenes i (recEv), så HP og resten etter grunnverdien. −1 = alle er gull. */
function jkHjorne(m) { const bd = m.bd | 0, e = recEv(m), b = BST[m.id - 1], l = [0, 1, 2, 3, 4, 5].filter(i => !(bd >> i & 1)); return l.length ? l.sort((x, y) => e[y] - e[x] || (y === 0) - (x === 0) || b[y] - b[x])[0] : -1; }
function jkKilde(x) {
  const [s, n] = String(x).split(':'), v = +n;
  if (s === 'r') { const R = praidBy(v); return R && !R.jk && LEG[R.id] ? { s, id: R.id, sh: R.sh ? 1 : 0, iv: R.iv || (R.iv = jkIv()), fra: R.by || (PACKS[R.pk] ? PACKS[R.pk].n : ''), k: R.k } : null; }
  if (s === 'g') { const e = S.pend.find(e => e.jq === v); return e && isLeg(e.id) ? { s, id: e.id, sh: e.sh ? 1 : 0, iv: e.iv || (e.iv0 = e.iv0 || jkIv()), fra: '', e } : null; }
  if (s === 'b') { const m = monBy(v); return m && isLeg(m.id) && !dupWhy(m) ? { s, id: m.id, sh: m.sh ? 1 : 0, iv: m.iv, fra: '', m, u: m.u } : null; }
  return null;
}
/* De legendariske som venter: smelt = du har den (id og navn er åpne), ny = du har den ikke (hemmelig til kampen), skinn = du har den, men denne smelter ikke inn: den skinner.
   lys = First Light. k = raidet du kan kjempe i (0 = et møte i gresset). */
function legVenter() {
  if (!nxOn('jakt')) return []; jkTry(jkFix); const out = [];
  for (const R of S.praid || []) { if (!LEG[R.id]) continue; const eid = !!jkMottaker(R.id), ny = !eid && !R.jk; out.push({ x: 'r:' + R.k, k: R.k, id: ny ? 0 : R.id, navn: ny ? '' : D(R.id)[0], smelt: eid && !R.sh && !R.jk ? 1 : 0, ny: ny ? 1 : 0, skinn: eid && R.sh && !R.jk ? 1 : 0, lys: R.jk ? 1 : 0, fra: R.jk ? '' : R.by || (PACKS[R.pk] ? PACKS[R.pk].n : ''), at: R.at }); }
  for (const e of S.pend) { if (!e || !isLeg(e.id)) continue; if (e.jq == null) e.jq = S.uid++; const eid = !!jkMottaker(e.id); out.push({ x: 'g:' + e.jq, k: 0, id: eid ? e.id : 0, navn: eid ? D(e.id)[0] : '', smelt: eid && !e.sh ? 1 : 0, ny: eid ? 0 : 1, skinn: eid && e.sh ? 1 : 0, lys: 0, fra: '', at: '' }); }
  return out;
}
/* Kopiene i boksen som kan smelte inn: ikke laget, ikke favoritter, ikke valgt beholdt eller på et lagret lag, ikke shiny. */
function smeltBoks() {
  if (!nxOn('jakt')) return []; const by = {}, out = []; for (const m of S.mons) if (isLeg(m.id) && LEG[m.id]) (by[m.id] = by[m.id] || []).push(m);
  for (const id in by) if (by[id].length > 1) { const b = jkMottaker(+id); for (const m of by[id]) if (m !== b && !m.sh && m.kp !== 1 && !dupWhy(m)) out.push({ x: 'b:' + m.u, u: m.u, id: +id, navn: D(+id)[0], v: sellValue(m) }); }
  return out;
}
/* Det en kopi gir, før du velger: iv = verdiene som løftes, hj = de seks hjørnene (fra og til på nivået den har nå), std = forslaget, steg = trinnene i jakten. */
function smeltSe(x, til) {
  const c = nxOn('jakt') ? jkKilde(x) : null; if (!c || c.sh) return null; const m = til && monBy(til) && monBy(til).id === c.id && til !== c.u ? monBy(til) : jkMottaker(c.id, c.u); if (!m) return null;
  const iv1 = m.iv.map((v, i) => Math.max(v, c.iv[i] | 0)), m1 = Object.assign({}, m, { iv: iv1 }), a = statsOf(m), b = statsOf(m1), bd = m.bd | 0, std = jkHjorne(m), T = jkMaal('l'), mine = T ? T.id === c.id : 1, st = c.s === 'b' ? 0 : JKL.mlt + (std < 0 ? 1 : 0);
  return { x, id: c.id, navn: D(c.id)[0], fra: c.fra, u: m.u, sh: m.sh, lv: m.lv, iv: iv1.map((v, i) => ({ i, navn: SN[i], fra: m.iv[i], til: v })).filter(q => q.til > q.fra), stjerner: [bornStars(m), bornStars(m1)],
    hj: SN.map((n, i) => ({ i, navn: n, gull: bd >> i & 1, fra: a[i], til: bd >> i & 1 ? b[i] : statsOf(Object.assign({}, m1, { bd: bd | 1 << i }))[i] })), std, full: std < 0 ? 1 : 0, kraft: [pwOf(m), pwOf(Object.assign({}, m1, std >= 0 ? { bd: bd | 1 << std } : {}))],
    steg: st, jakt: T ? T.id : c.id, kamp: c.s === 'r' ? { k: c.k, steg: jkVinn(mine, 3, prismHas()) } : null, kast: c.s === 'g' ? 1 : 0 };
}
/* Smelter inn. i = hjørnet du velger (standard: forslaget). */
function smelt(x, i, til) {
  const P = smeltSe(x, til); if (!P) return { ok: 0, why: 'no' }; if (locked()) return { ok: 0, why: 'lock', txt: typeof lockMsg === 'function' ? lockMsg() : '' };
  const c = jkKilde(x), m = monBy(P.u), h = P.full ? -1 : i != null && P.hj[i] && !P.hj[i].gull ? +i : P.std;
  for (const q of P.iv) m.iv[q.i] = q.til; if (h >= 0) m.bd = (m.bd | 0) | 1 << h; gstNote(m); dupUnmark(m);
  if (c.s === 'r') S.praid = S.praid.filter(R => R.k !== c.k); else if (c.s === 'g') dropPend(c.e); else { unbond(c.m); dropHeld(c.m); S.mons = S.mons.filter(q => q !== c.m); }
  const jk = c.s === 'b' ? null : jkSteg(c.id, 'kopi', 0, P.full ? 1 : 0); jkS().n.m++; jkFix(); save();
  return { ok: 1, id: P.id, navn: P.navn, u: m.u, iv: P.iv, stjerner: P.stjerner, hj: h, hjN: h >= 0 ? SN[h] : '', fra: h >= 0 ? P.hj[h].fra : 0, til: h >= 0 ? P.hj[h].til : 0, bd: m.bd | 0, kraft: [P.kraft[0], pwOf(m)], jk };
}
/* Alt som venter på én gang, med forslagene. */
function smeltAlle() { const out = []; for (const w of legVenter()) if (w.smelt) { const r = smelt(w.x); if (r.ok) out.push(r); else if (r.why === 'lock') return { ok: 0, why: 'lock', txt: r.txt, l: out }; } return { ok: 1, n: out.length, l: out, jk: out.length ? out[out.length - 1].jk : null }; }
/* Prism Lure brukes ikke opp av en pakke eller en premie lenger (praidUse tar det når du kjemper), og kopien får IV-ene sine her. */
{ const f0 = praidAdd; praidAdd = function (e, pk, by) {
    if (!nxOn('jakt')) return f0(e, pk, by); const p = S.prism, a = S.prismAll; S.prism = 0; S.prismAll = 0; let r; try { r = f0(e, pk, by); } finally { S.prism = p; if (a === undefined) delete S.prismAll; else S.prismAll = a; }
    if (r) { const R = praidBy(e.pr); if (R) R.iv = e.iv && e.iv.length === 6 ? e.iv.slice() : jkIv(); } return r; }; }

/* ---------- c6: PAKKENE FOR DEN SOM HAR ALT ---------- */
/* Plassen «en ny art» (nw i PACKS) er et vanlig kort når du har alle. Da følger det et valg med i tillegg: MER JAKT (minutter i ringen) eller BEDRE EVNER (en du bruker,
   får høyere medfødte verdier: gullstjernene stiger). Kortet, prisen og salgsverdien er som før. Verdien følger prisen per plass. Valgene venter i S.jk.g til du tar dem. */
const jkNw = k => { const P = PACKS[k]; return P ? P.slots.filter(sl => sl.nw).length + (k === 'master' && typeof pgOn === 'function' && pgOn() && Object.keys(S.caught || {}).length >= PGMDX ? 1 : 0) : 0; };
const jkGave = k => { const h = Math.max(6, Math.min(25, Math.round(PACKS[k].p / 2000 / Math.max(1, jkNw(k))))); return [k, h, Math.max(4, Math.min(16, Math.round(h * 0.8)))]; };
{ const f0 = openPacks; openPacks = function (k, n) {
    if (!nxOn('jakt')) return f0(k, n); const nw = jkNw(k), fri = nw ? pkNewIds(0).length : 0, out = f0(k, n);
    if (out && nw) jkTry(() => { const g = Math.max(0, nw * out.length - fri), J = jkS(); for (let i = 0; i < g; i++) J.g.push(jkGave(k)); out.gv = g; if (g) save(true); });
    return out; }; }
/* Det «ny art»-plassen gir i pakken k akkurat nå: 'ny' (det finnes arter du mangler) eller 'valg' (minuttene og poengene). null = pakken har ingen slik plass. */
function pakkePlass(k) { const n = nxOn('jakt') ? jkNw(k) : 0; if (!n) return null; if (pkNewIds(0).length) return { slag: 'ny', n }; const g = jkGave(k); return { slag: 'valg', n, min: g[1], evne: g[2], txt: tl('You have them all, so you choose: hunt time or better potential.') }; }
/* Den som får bedre evner: laget først, så de lagrede lagene, så den sterkeste i boksen som ikke er perfekt. */
function jkEvneTil() { const pf = m => m && m.iv && !m.sh && ivSum(m) < 186, L = S.party.map(monBy).filter(pf); if (L.length) return L.sort((a, b) => ivSum(a) - ivSum(b))[0]; const V = [...jkLagrede()].map(monBy).filter(pf); if (V.length) return V.sort((a, b) => ivSum(a) - ivSum(b))[0]; return S.mons.filter(pf).sort((a, b) => pwOf(b) - pwOf(a))[0] || null; }
/* n poeng inn i de medfødte verdiene: den laveste som ikke er hypertrent først. Gir verdiene etterpå. */
function jkEvne(m, n) { const v = m.iv.slice(), ht = i => m.ht && m.ht[i] ? 1 : 0; while (n > 0) { const i = [0, 1, 2, 3, 4, 5].filter(i => v[i] < 31).sort((a, b) => ht(a) - ht(b) || v[a] - v[b])[0]; if (i == null) break; const d = Math.min(n, 31 - v[i]); v[i] += d; n -= d; } return v; }
/* Valgene som venter. u = hvem som skal få evnene (standard: forslaget). */
function pakkeValg(u) {
  if (!nxOn('jakt')) return null; const J = jkS(), T = huntNaa('gress'), m = u ? monBy(u) : jkEvneTil(), min = J.g.reduce((a, g) => a + g[1], 0), ev = J.g.reduce((a, g) => a + g[2], 0), kort = g => { const v = m ? jkEvne(m, g[2]) : null; return { pk: g[0], navn: PACKS[g[0]] ? PACKS[g[0]].n : '', min: g[1], evne: g[2], jakt: T ? { id: T.id, f0: T.f, f1: Math.min(1, T.f + g[1] / T.str) } : null, til: m ? { u: m.u, navn: mName(m), l: v.map((x, i) => ({ i, navn: SN[i], fra: m.iv[i], til: x })).filter(q => q.til > q.fra), stjerner: [bornStars(m), starsFor(v.reduce((a, b) => a + b, 0))] } : null }; };
  return { n: J.g.length, min, evne: ev, l: J.g.slice(0, 20).map(kort) };
}
/* Tar valget: i = nummeret i lista eller 'alle', hva = 'jakt' eller 'evne', u = hvem. */
function pakkeVelg(i, hva, u) {
  if (!nxOn('jakt')) return { ok: 0, why: 'off' }; const J = jkS(), l = i === 'alle' ? J.g.slice() : J.g[i] ? [J.g[i]] : []; if (!l.length) return { ok: 0, why: 'no' }; let r;
  if (hva === 'jakt') { const T = jkMaal('g'); if (!T) return { ok: 0, why: 'hunt' }; const k = lineRoot(T.id), a = jkRing(k, T.id).f, n = l.reduce((x, g) => x + g[1], 0); jkAdd(k, n); r = { ok: 1, hva, id: T.id, p: n, f0: a, f1: jkRing(k, T.id).f }; }
  else { if (locked()) return { ok: 0, why: 'lock' }; const brukt = []; const ut = []; for (const g of l) { const m = u && monBy(u) && ivSum(monBy(u)) < 186 ? monBy(u) : jkEvneTil(); if (!m) break; const v = jkEvne(m, g[2]); ut.push({ u: m.u, fra: m.iv.slice(), til: v }); m.iv = v; gstNote(m); dupUnmark(m); brukt.push(g); } if (!brukt.length) return { ok: 0, why: 'full' }; l.length = 0; l.push(...brukt); r = { ok: 1, hva: 'evne', l: ut }; }
  J.g = J.g.filter(g => !l.includes(g)); jkFix(); save(); return r;
}

/* ---------- c8: DUPLIKATENE, ETT SYSTEM ---------- */
/* Reglene er de samme som før (dupGroups, dupKeep, dupToggle), med ett tillegg: en som står på et lagret lag, selges aldri herfra. Boksen, lista og pakkene bruker de samme
   funksjonene, og hvert salg kan angres. Prisene er urørt (sellValue). Salget kan gi mynter, eller trening: XP i den felles potten til samme kurs som Rare Candy i butikken. */
const JKLAG = [() => { const t = (S.gd && S.gd.teams) || {}, o = []; for (const k in t) o.push(...(t[k] || [])); return o; }];
/* Den som lager lagrede lag (bygg.js), melder dem inn her: dupVern(() => [u, u, …]). */
const dupVern = f => { JKLAG.push(f); return f; };
let _jkL = null;
function jkLagrede() { const k = S.rev + ':' + S.mons.length; if (_jkL && _jkL.S === S && _jkL.k === k) return _jkL.v; const v = new Set(); for (const f of JKLAG) { const l = jkTry(f); if (l) for (const u of l) v.add(u); } _jkL = { S, k, v }; return v; }
nxHook('dupWhy', 'jakt', (old, m) => old(m) || (jkLagrede().has(m.u) ? 'Saved team' : ''));
const JKXP = CANDYXP / 150;   /* XP per mynt: det samme som Rare Candy (150 for 2 500 XP) */
/* Alt salgsskjermen trenger: n og v = forslaget og summen, xp = det samme som trening, l = artene (de der noe selges, først), smelt = legendariske kopier i boksen. */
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
/* ANGRE: det siste salget (lista, boksen eller pakkene), til neste salg, til en annen lagring tar over, eller til appen lukkes. Pokémonene kommer tilbake som de var, med
   det de holdt, og myntene eller XP-en trekkes fra. JKU = { S, at, pk, l: delene }; en del = { coins, fxp, items, mons: [[plass, m, gjenstand, stein]], em: [[m, før]],
   pend: [[plass, e]] }. Pakkeåpningen selger i to omganger (tellingen og slutten): de er ett salg her. */
let JKU = null;
function jkSalg(f, pk) {
  const s0 = S, c = S.coins, x = S.fxp || 0, it = Object.assign({}, S.items), ms = S.mons.slice(), pd = S.pend.slice(), hold = new Map(ms.map(m => [m, [m.item, m.ms, m.em ? m.em.slice() : null]])), r = f(); if (S !== s0) return r;
  const N = new Set(S.mons), Q = new Set(S.pend), borte = ms.map((m, i) => [i, m]).filter(q => !N.has(q[1])), pb = pd.map((e, i) => [i, e]).filter(q => !Q.has(q[1])); if (!borte.length && !pb.length) return r;
  const items = {}; for (const k in S.items) { const d = (S.items[k] || 0) - (it[k] || 0); if (d) items[k] = d; }
  const del = { coins: S.coins - c, fxp: (S.fxp || 0) - x, items, mons: borte.map(([i, m]) => { const h = hold.get(m); return [i, m, h[0], h[1]]; }), em: ms.filter(m => N.has(m) && String(m.em || '') !== String(hold.get(m)[2] || '')).map(m => [m, hold.get(m)[2]]), pend: pb };
  if (pk && JKU && JKU.pk && JKU.S === S && Date.now() - JKU.at < 120000) { JKU.l.push(del); JKU.at = Date.now(); } else JKU = { S, at: Date.now(), pk: pk ? 1 : 0, l: [del] };
  return r;
}
const jkSumU = k => JKU.l.reduce((a, d) => a + d[k], 0);
/* Det som kan angres nå: n Pokémon, v mynter og xp som går tilbake, kan = du har nok igjen. null = ingenting. */
function dupAngreSe() { const U = JKU; if (!nxOn('jakt') || !U || U.S !== S || U.l.some(d => d.mons.some(q => monBy(q[1].u)))) return null; const v = jkSumU('coins'), xp = jkSumU('fxp'); return { n: U.l.reduce((a, d) => a + d.mons.length + d.pend.length, 0), v, xp, kan: S.coins >= v && (S.fxp || 0) >= xp ? 1 : 0 }; }
function dupAngre() {
  const A = dupAngreSe(), U = JKU; if (!A) return { ok: 0, why: 'no' }; if (!A.kan) return { ok: 0, why: 'spent', v: A.v, xp: A.xp };
  S.coins -= A.v; if (A.xp) S.fxp = Math.max(0, (S.fxp || 0) - A.xp);
  for (const d of U.l.slice().reverse()) {
    for (const [i, m, item, ms] of d.mons) {   /* gjenstanden og steinen kommer fra veska igjen, om de fortsatt er der */
      if (item && heldOf({ item }) && (S.items[item] || 0) > 0) { S.items[item]--; m.item = item; } if (ms && !m.ms) { if (isLeg(m.id)) m.ms = ms; else if (S.items.mstone > 0) { S.items.mstone--; m.ms = ms; } }
      S.mons.splice(Math.min(i, S.mons.length), 0, m); }
    for (const [m, em] of d.em) if (S.mons.includes(m)) { if (em) m.em = em; else delete m.em; }
    for (const [i, e] of d.pend) S.pend.splice(Math.min(i, S.pend.length), 0, e);
  }
  JKU = null; save(); return { ok: 1, n: A.n, v: A.v, xp: A.xp };
}
{ const f0 = sellDupes; sellDupes = function () { return nxOn('jakt') ? jkSalg(f0) : f0(); }; }
{ const f0 = releaseEncs; releaseEncs = function (l) { return nxOn('jakt') ? jkSalg(() => f0(l), 1) : f0(l); }; }

/* ---------- Teksten ---------- */
/* Butikken: det Prism Lure gjør nå. */
if (typeof SHOP !== 'undefined' && SHOP.prism) { const d0 = SHOP.prism.d; Object.defineProperty(SHOP.prism, 'd', { configurable: true, enumerable: true, get: () => nxOn('jakt') ? tl('Win your next legendary raid and your hunt moves {n} steps more. A little shiny luck too · trainer level 20', { n: JKL.pz }) : d0 }); }
if (typeof LNO !== 'undefined') for (const [k, v] of Object.entries({
  'Your chain stays.': 'Kjeden din står.', 'Your chain still stands.': 'Kjeden din står fortsatt.', 'Your chain drops from {a} to {b}.': 'Kjeden din går fra {a} til {b}.', 'Chain {a} → {b}.': 'Kjede {a} → {b}.',
  'A shiny {name} is waiting. It cannot get away.': 'En shiny {name} venter. Den kan ikke stikke av.', '{name} is here.': '{name} er her.', '{n} waiting in the grass.': '{n} venter i gresset.',
  'Quiet now. Study 20 minutes and someone comes, maybe {name}.': 'Stille nå. Studer 20 minutter, så kommer noen, kanskje {name}.', 'Quiet now. Pick who to hunt, then study 20 minutes.': 'Stille nå. Velg hvem du jakter på, og studer 20 minutter.',
  'Look closer. This one shines. Let it go, and half its ring is yours.': 'Se nærmere. Denne skinner. Lar du den gå, får du halve ringen dens.', 'It moves on. The next one can show up on your next study day.': 'Den drar videre. Den neste kan komme neste studiedag.',
  'The sky turns gold. Shiny {name} is here, crowned.': 'Himmelen blir gull. Shiny {name} er her, kronet.', 'First light. Shiny {name} has come to meet you.': 'Første lys. Shiny {name} har kommet for å møte deg.', 'It is still here tomorrow, and it is hurt.': 'Den er her i morgen også, og den er skadet.',
  '{name} got away, but it is still here tomorrow. The damage you did stays.': '{name} slapp unna, men den er her i morgen. Skaden du gjorde, sitter i.', 'It carried {stone}.': 'Den bar på {stone}.',
  'Shiny {name} is yours, crowned.': 'Shiny {name} er din, kronet.', 'Shiny {name} is yours.': 'Shiny {name} er din.', 'Speed': 'Fart', 'Strength': 'Kraft', 'Toughness': 'Seighet', 'Saved team': 'Lagret lag',
  'You have them all, so you choose: hunt time or better potential.': 'Du har alle, så du velger: tid i jakten eller bedre evner.',
  'Win your next legendary raid and your hunt moves {n} steps more. A little shiny luck too · trainer level 20': 'Vinn neste legendariske raid, så går jakten {n} trinn til. Litt shiny-flaks også · trenernivå 20' })) if (LNO[k] == null) LNO[k] = v;
