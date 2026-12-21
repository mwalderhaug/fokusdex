'use strict';
/* Fokusdex – NATT · gjen: items: hele laget med ett trykk, tilbake etter kampen, ingen to like, Workshop (bare regler).
   Bak nxOn(). Kommentarene er norske, appens tekst engelsk (norsk i LNO). Hvem som eier fila, står i work/steg7/natt/NATT.md. */
/* ---------- TILBAKE ETTER KAMPEN, OG INGEN TO LIKE (b7, 21.12) ----------
   1. Det en Pokémon holder, er dens. Focus Sash og bær virker én gang per kamp og er tilbake når kampen er over, i alle moduser, og også når den gis opp,
      appen lukkes eller fristen går ut. Det tas aldri fra den ekte Pokémonen (kroken i heldUse, battle.js), så det finnes ingenting å gi tilbake eller miste.
   2. To på samme lag kan ikke bruke den samme tingen. Holder to den samme, beholder den som har mest nytte av den, og de andre LÅNER den nest beste for seg:
      fra sekken, fra en i Box som ikke er med, eller fra huset (GJHUSP: så ingen står tomhendt, og ingen har det verre enn før regelen).
      Lånet finnes bare i kampen (b.item): lagringen røres aldri, ingen i Box mister noe, og Arceus beholder typen sin. Kampen sier det (startAbil), og
      skjermene leser det samme svaret fra gjLag().
   3. Motstanderne følger samme regel (divHeld og gd3Items under; Nightfall gjorde det fra før).
   Testen: work/sim/t_n_gjen.js. Målingen: work/sim/n_gjen.js. Regnestykker (mkBattle uten modus) er urørt.

   FOR SKJERMENE (ingen DOM, ingenting lagres, unntatt gjGi). us = u-er eller Pokémon, laget når den mangler. mo = 'liga' (som før), 'raid' eller 'lik' (Gym,
   Nightfall, cup og ekspedisjonen: like nivåer). Prosenten p er hvor mye mer den rekker før den besvimer.
     gjInfo(k)            { k, n, d, g: 'once' | 'plate' | 'gear', img, ty, ikon, tall, naar, en, pris, nv, ned }: tingen som ikon og tall
     gjPasser(k, us, mo)  [{ u, p, o }]: hvem den passer best til, den beste først (o = 0–1, søylen mot den beste). Rundt 1 ms per ny Pokémon: et lag, ikke hele Box
     gjFor(m, mo, us)     [{ k, p, o, fra: 'her' | 'sekk' | 'lag' | 'box' | 'butikk' | 'laast', hos }]: alt for én, det beste først
     gjLedig(k, us)       { sekk, lag: [u], box: [u], alle, pris, nv, kan }: hvor den er (lag = på laget, box = hos andre)
     gjLag(us, mo)        [{ u, k, b, fra, hos }]: det hver holder (k) og det den bruker i kampen (b); fra 'egen', eller lånt fra 'sekk', 'box' eller 'hus'. Send mo: lånet
                          kan være et annet i raid enn i ligaen
     gjTekst(r)           én linje om et lån · gjBeste(us, mo) [k]: den beste fordelingen av det du eier, uten to like (grunnlaget for Equip team)
     gjGi(m, k)           gir k til m uten at laget får to like: holder en på laget den, bytter de to. Antallet av hver ting er det samme før og etter. */
const gjOn = () => nxOn('gjen');

/* ---------- Tingen som ikon og tall ---------- */
/* ikon = det den gjør: hit (mer skade), crit, heal, hold (overlever), shield (tåler mer), thorn (den som slår, tar skade), up (en verdi stiger), cure.
   naar = når: all, type, super, phys, spec, turn, dealt, half, quarter, full, contact, evolve, status, once (= ett treff av typen). ned = det den koster. */
function gjInfo(k) {
  const h = HELD[k]; if (!h) return null;
  const pc = x => `+${Math.round(x * 100)} %`, [ikon, tall, naar, ned] = h.lo ? ['hit', pc(0.3), 'all', '−10 % HP'] : h.ty != null ? ['hit', pc(PLATEX - 1), 'type'] : h.belt ? ['hit', pc(0.2), 'super'] : h.band ? ['hit', pc(0.1), 'phys'] : h.glass ? ['hit', pc(0.1), 'spec']
    : h.scope ? ['crit', '×3', 'all'] : h.left ? ['heal', '1/16', 'turn'] : h.bell ? ['heal', '1/8', 'dealt'] : h.heal ? ['heal', `${Math.round(h.heal * 100)} %`, 'half'] : h.hp ? ['heal', `${h.hp} HP`, 'half'] : h.cure ? ['cure', '1', 'status']
    : h.sash ? ['hold', '1 HP', 'full'] : h.pinch ? ['up', '+1', 'quarter'] : h.res != null ? ['shield', '½', 'once'] : h.helm ? ['thorn', '1/6', 'contact'] : h.evio ? ['shield', '×1.5', 'evolve'] : ['hit', '', 'all'];
  return { k, n: h.n, d: h.d, g: h.g, img: h.img, ty: h.ty != null ? h.ty : h.res != null ? h.res : -1, st: h.pinch || 0, ikon, tall, naar, en: h.g === 'once' ? 1 : 0, pris: h.p, nv: h.lv, ned: ned || '' };
}

/* ---------- Hva en ting er verdt hos én ----------
   Den spiller i tankene mot et panel (gjPanel: de 35 beste vanlige på divisjonens nivå, eller annenhver raidboss på nivået ditt), med spillets egen skaderegning
   (estDmg), til den besvimer. Tallet er hvor mange HP-streker den tar først (gjUt), og verdien er hvor mange flere det blir med tingen.
   GJMO: g = hvor hardt motstanderen slår mot panelet, o = hvor hardt du slår, n = handlingene bossen får per runde. GJW: vekten per virkning.
   Stilt mot over 250 000 simulerte kamper med tre lag i ligafinaler og raid. Hvilken ting som er best for laget, treffer den godt (r 0,88–0,97). Hvem av de seks som
   bør holde den, er mer usikkert (r rundt 0,5): bruk det til å foreslå, ikke som en fasit. Den som går ut først, står lengst inne (GJFORST). */
const GJMO = { liga: { g: 1.3, o: 0.55, n: 1 }, lik: { g: 1.1, o: 0.6, n: 1 }, raid: { g: 1, o: 1, n: 1.8 } };
const GJWL = { sash: 1.2, heal: 0.7, left: 1.3, lo: 0.3, belt: 0.7, helm: 0.8, fart: 0.7 }, GJW = { liga: GJWL, lik: GJWL, raid: { sash: 0.8, heal: 0.65, left: 0.9, lo: 1.2, helm: 1.3, bell: 0.5, fart: 0.2 } };
const GJFORST = 1.5, gjFw = (i, mo) => i === 0 && mo !== 'raid' ? GJFORST : 1;
const GJLUM = 0.3;   /* Lum Berry mot Sitrus hos den samme (målt: 0,2–0,5) */
const GJCR = [1 / 24, 1 / 8, 1 / 2, 1], _gjp = {}, _gjg = new Map();
const gjVekt = (h, mo) => { const W = GJW[mo]; for (const f in W) if (f === 'fart' ? h.pinch === 6 : h[f]) return W[f]; return 1; };
const gjMo = B => B.raid || B.mode === 'raid' ? 'raid' : B.mode === 'league' ? 'liga' : 'lik';
/* Nivået panelet står på, som nøkkel: divisjonen, raidnivået eller nivået til den selv. */
const gjNv = (m, mo) => mo === 'raid' ? `r${raidFloor()}.${divN()}.${S.diff == null ? 2 : S.diff}` : mo === 'liga' ? 'd' + divN() : 'l' + m.lv;
function gjPanel(m, mo) {
  const key = gjNv(m, mo), iv = [31, 31, 31, 31, 31, 31]; if (_gjp[key]) return _gjp[key];
  if (mo === 'raid') {
    const e = Math.round(60 * diff().ev), ids = Object.keys(LEG).map(Number).filter((_, i) => i % 2 === 0);
    return (_gjp[key] = ids.map(id => { const R = { id, lv: raidLvFor(LEG[id].t) }, lv = raidFoeLv(R); return { id, lv, xl: raidXl(R), iv, ev: [e, e, e, e, e, e], nat: 0, mv: raidMoves(id, lv), mega: defForm(id) }; }));
  }
  const d = divOf(), L = mo === 'liga', lv = L ? d.hi : m.lv, xl = L && d.xl ? Math.round((d.xl[0] + d.xl[1]) / 2) : 0, flat = [d.ev | 0, d.ev | 0, d.ev | 0, d.ev | 0, d.ev | 0, d.ev | 0];
  return (_gjp[key] = facElite().map(x => ({ id: x.id, lv, xl, iv, ev: !L || d.evf ? divEv(x.id) : flat, nat: divNat(x.id), mv: x.mv })));
}
/* De to angrepene som trekker skaden sin, regnes med middelverdien, så svaret er det samme hver gang (skjermen og kampen må være enige). */
const gjFast = v => v[0] === 'Psywave' ? ['Night Shade'].concat(v.slice(1)) : v[0] === 'Magnitude' ? ['Magnitude 7', v[1], 71].concat(v.slice(3)) : v;
/* Slagene begge veier uten ting: [andel av HP, type, klasse, effekt, kontakt, kritisk trinn]. Med Mega-stein regnes den som Mega. */
function gjGrunn(m, mo) {
  const mm = m.ms && !m.mega && megaOpts(m.id).includes(m.ms) ? Object.assign({}, m, { mega: m.ms }) : m, key = [mo, gjNv(m, mo), mm.id, mm.mega || 0, plateTy(mm), statsOf(mm).join(), (mm.mv || []).join()].join('|');
  let G = _gjg.get(key); if (G) return G;
  const B = mkBattle([mm], gjPanel(m, mo), { skill: 1 }, {}), u = B.me[0]; u.item = '';
  const hits = (a, b) => { const L = []; for (const x of a.mv) { const v = gjFast(MOVES[x.i]), d = estDmg(B, a, b, v) * (FACDROP[v[0]] || 1); if (d > 0) { const e = mvEff(B, a, v); L.push([d / b.max, e[1], e[4], effX(B, a, b, e[1]), contact(v) ? 1 : 0, Math.min(3, v[16] || 0)]); } } return L; };
  G = { hp: u.max, evo: (EVO[m.id] || []).length ? 1 : 0, v: {}, f: B.foe.map(f => { const a = spdB(B, u), b = spdB(B, f); return { a: hits(u, f), d: hits(f, u), s: a > b ? 1 : a < b ? 0 : 0.5, r: f.max / u.max }; }) };
  if (_gjg.size > 500) _gjg.clear(); _gjg.set(key, G); return G;
}
const gjGange = (h, a) => (h.lo ? 1.3 : 1) * (h.ty === a[1] ? PLATEX : 1) * (h.belt && a[3] > 1 ? 1.2 : 1) * (h.band && a[2] === 1 ? 1.1 : 1) * (h.glass && a[2] === 2 ? 1.1 : 1) * (h.scope ? (1 + 0.5 * GJCR[Math.min(3, a[5] + 1)]) / (1 + 0.5 * GJCR[a[5]]) : 1);
/* HP-strekene den tar før den besvimer. I raid er bossen én lang strek; ellers kommer den neste når den forrige er ute (høyst seks). */
function gjUt(G, k, mo) {
  const h = k ? HELD[k] : {}, M = GJMO[mo], raid = mo === 'raid', N = G.f.length, opp1 = h.pinch === 2 ? 1 : h.pinch === 4 ? 2 : 0; let sum = 0;
  const P = G.f.map(f => {
    let o = 0, oc = 0, i = 0, ic = 0, w = 0, cs = 0, rs = 0; for (const a of f.a) { const x = a[0] * gjGange(h, a); if (x > o) { o = x; oc = a[2]; } }
    for (const d of f.d) if (d[0] > i) { i = d[0]; ic = d[2]; }
    for (const d of f.d) { const q = Math.pow(d[0] / (i || 1), 3); w += q; if (d[4]) cs += q; if (h.res === d[1] && (d[3] > 1 || h.res === 0)) rs += q; }   /* den velger oftest det beste angrepet, men ikke alltid */
    return { o: o * M.o, oc, i: i * M.g * (h.evio && G.evo ? 2 / 3 : 1), ic, cs: cs / (w || 1), rs: rs / (w || 1), s: f.s, r: f.r };
  });
  for (let j = 0; j < N; j++) for (const q of [0.92, 1.06]) {
    let me = 1, br = !k, up = 1, fast = 0, out = 0, rd = 0, ac = q < 1 ? 0.3 : 0; const dn = [1, 1, 1];
    for (let z = 0; z < (raid ? 1 : 6) && me > 0 && rd < 14; z++) {
      const f = P[(j + z * 7) % N]; let th = raid ? 1e9 : 1;
      const jeg = () => { const x = Math.min(th, f.o * (up > 1 && f.oc === opp1 ? up : 1)); th -= x; out += x; if (h.lo && x > 0) me -= 0.1; if (h.bell) me = Math.min(1, me + x * f.r / 8); };
      const den = () => {
        let x = f.i * q * dn[f.ic]; if (!br && h.res != null && f.rs > 0) { x *= 1 - 0.5 * f.rs; br = true; }
        if (!br && h.sash && me >= 1 && x >= me) { x = me - 0.004; br = true; }
        me -= x; if (h.helm && f.cs > 0) { const y = Math.min(th, f.cs / 6); th -= y; out += y; }
        if (me <= 0 || br) return;
        if ((h.heal || h.hp) && me <= 0.5) { me = Math.min(1, me + (h.heal || h.hp / G.hp)); br = true; }
        else if (h.pinch && me <= 0.25) { br = true; if (opp1) up = 1.5; else if (h.pinch === 6) fast = 1; else dn[h.pinch === 3 ? 1 : 2] = 1 / 1.5; }
      };
      while (me > 0 && th > 0 && rd < 14) {
        rd++; ac += M.n; let n = Math.floor(ac + 1e-9); ac -= n;
        if (fast || f.s === 1 || (f.s === 0.5 && q < 1)) jeg(); else { if (n > 0) { den(); n--; } if (me > 0) jeg(); }
        while (n-- > 0 && me > 0 && th > 0) den();
        if (h.left && me > 0) me = Math.min(1, me + 1 / 16);
        if (!f.o && !h.helm) break;
      }
    }
    sum += out;
  }
  return sum / (2 * N);
}
/* Verdien av k hos m, i HP-streker (0 når den ikke gir noe). gjPst = det samme i prosent av det den rekker uten. */
function gjVerdi(m, k, mo) {
  const h = HELD[k]; mo = GJMO[mo] ? mo : 'liga'; if (!h || !m || !(m.mv || []).length) return 0;
  if (h.cure) return GJLUM * gjVerdi(m, 'sitrus', mo);
  if (h.evio && !(EVO[m.id] || []).length) return 0;
  const bar = m.id === ARCEUS ? Object.assign({}, m, { item: '' }) : m, G = gjGrunn(bar, mo), key = k; if (G.v[key] != null) return G.v[key];
  const u0 = G.v[''] != null ? G.v[''] : (G.v[''] = gjUt(G, '', mo)), G1 = m.id === ARCEUS && h.ty != null ? gjGrunn(Object.assign({}, m, { item: k }), mo) : G;   /* Arceus blir plata sin type */
  return (G.v[key] = Math.max(0, (gjUt(G1, k, mo) - u0) * gjVekt(h, mo)));
}
function gjPst(m, k, mo) { mo = GJMO[mo] ? mo : 'liga'; const v = gjVerdi(m, k, mo), G = gjGrunn(m.id === ARCEUS ? Object.assign({}, m, { item: '' }) : m, mo), u0 = G.v[''] != null ? G.v[''] : gjUt(G, '', mo); return u0 > 0.02 ? Math.round(v / u0 * 100) : v > 0 ? 100 : 0; }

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
function gjPasser(k, us, mo) {
  const L = gjMons(us).map((m, i) => ({ u: m.u, v: gjVerdi(m, k, mo) * gjFw(i, mo), p: gjPst(m, k, mo) })).sort((a, b) => b.v - a.v), t = L.length ? L[0].v : 0;
  return L.map(x => ({ u: x.u, p: x.p, o: t > 0 ? Math.round(x.v / t * 100) / 100 : 0 }));
}
function gjFor(m, mo, us) {
  const ms = gjMons(us), E = gjEid(ms, 0), L = [], her = gjEn(m), nv = tlv();
  for (const k in HELD) {
    const v = gjVerdi(m, k, mo), lag = ms.find(x => x !== m && x.u !== m.u && gjEn(x) === k), e = E.get(k); if (!(v > 0) && k !== her && !e && !lag) continue;
    L.push({ k, v, p: gjPst(m, k, mo), fra: k === her ? 'her' : e && e.fra === 'sekk' ? 'sekk' : lag ? 'lag' : e ? 'box' : nv >= HELD[k].lv ? 'butikk' : 'laast', hos: k === her ? m.u : e && e.fra === 'sekk' ? 0 : lag ? lag.u : e ? e.hos : 0 });
  }
  L.sort((a, b) => b.v - a.v); const t = L.length ? L[0].v : 0; return L.map(x => ({ k: x.k, p: x.p, o: t > 0 ? Math.round(x.v / t * 100) / 100 : 0, fra: x.fra, hos: x.hos }));
}

/* ---------- Ingen to like: hvem beholder, og hva de andre låner ---------- */
const gjToLike = ms => { const s = new Set(); for (const m of ms) { const k = gjEn(m); if (!k) continue; if (s.has(k)) return true; s.add(k); } return false; };
/* HUSET er til for at regelen ikke skal gjøre det verre for spilleren (oppdraget b7). Det låner ut det som koster like mye eller mindre enn det den holder, og alltid
   bærene (GJHUSP). Er ingenting av det like godt, låner det ut den dyrere tingen som er nærmest over i verdi. Aldri en Focus Sash.
   Målt i finalen (seks like, fylt på før hver kamp i den gamle regelen, tre lag, 2 000 kamper hver): fra −2,1 ±2,4 til +12,1. En strengere utgave, der også bærene bare
   var det nærmeste, tok 3,9 ±1,6 fra det svake laget med seks Sash. Prisen er at to billige like kan gi et litt bedre bær gratis. */
const GJHUSP = 300;
/* Deler ut fra lista kand(m, i) = [{ k, v, fra, hos }] uten at noe i tatt går igjen: det som gir mest først, så to og to byttet når summen blir større. */
function gjTildel(ms, kand, tatt) {
  const K = ms.map((m, i) => kand(m, i).filter(c => c.v > 0 && !tatt.has(c.k)).sort((a, b) => b.v - a.v)), ut = ms.map(() => null), T = new Set(tatt);
  for (;;) { let bi = -1, bc = null; K.forEach((L, i) => { if (ut[i]) return; const c = L.find(x => !T.has(x.k)); if (c && (!bc || c.v > bc.v + 1e-9)) { bc = c; bi = i; } }); if (bi < 0) break; ut[bi] = bc; T.add(bc.k); }
  const has = (i, k) => K[i].find(c => c.k === k), val = c => c ? c.v : 0;
  for (let r = 0, ny = 1; ny && r < 8; r++) { ny = 0;
    for (let i = 0; i < ut.length; i++) for (let j = i + 1; j < ut.length; j++) { const a = ut[j] && has(i, ut[j].k), b = ut[i] && has(j, ut[i].k); if ((a || b) && (a || !ut[j]) && (b || !ut[i]) && val(a) + val(b) > val(ut[i]) + val(ut[j]) + 1e-9) { ut[i] = a || null; ut[j] = b || null; ny = 1; } } }
  return ut;
}
function gjLag(us, mo) {
  const ms = gjMons(us), L = ms.map(m => { const k = gjEn(m); return { u: m.u, k, b: k, fra: k ? 'egen' : '', hos: 0 }; }); if (!gjToLike(ms)) return L;
  const eid = ms.some(m => m.u != null) ? gjEid(ms, 0) : new Map(), tatt = new Set(L.map(r => r.k).filter(Boolean)), laan = [];
  const kand = (m, k0, i) => {
    const C = [], ark = m.id === ARCEUS, mx1 = Math.max(GJHUSP, HELD[k0].p), f = gjFw(i, mo), v0 = gjVerdi(m, k0, mo) * f;   /* Arceus låner aldri en plate: typen følger den den selv holder */
    for (const k in HELD) {
      const h = HELD[k]; if (tatt.has(k) || (ark && h.ty != null)) continue; const e = eid.get(k), v = Math.max(gjVerdi(m, k, mo), 1e-6) * f;
      if (e) C.push({ k, v: v * 1.02, fra: e.fra, hos: e.hos }); else if (!h.sash && (h.p <= mx1 || v >= v0)) C.push({ k, v: h.p <= mx1 ? v : v0 - (v - v0) * 1e-3, fra: 'hus', hos: 0 });   /* dyrere ting bare for å holde den skadesløs: den nærmeste over det den mister */
    }
    return C;
  };
  for (const k of new Set(L.map(r => r.k).filter(Boolean))) {
    const I = L.map((r, i) => i).filter(i => L[i].k === k); if (I.length < 2) continue;
    /* Den som mister mest på å låne, beholder sin (en Arceus med plata si alltid). */
    const tap = i => ms[i].id === ARCEUS && HELD[k].ty != null ? 1e9 : gjVerdi(ms[i], k, mo) * gjFw(i, mo) - Math.max(0, ...kand(ms[i], k, i).map(c => c.v)); let b = I[0], bt = tap(b); for (const i of I.slice(1)) { const t = tap(i); if (t > bt + 1e-9) { b = i; bt = t; } }
    for (const i of I) if (i !== b) laan.push(i);
  }
  laan.sort((a, b) => a - b); const ut = gjTildel(laan.map(i => ms[i]), (m, j) => kand(m, L[laan[j]].k, laan[j]), tatt);
  laan.forEach((i, j) => { const c = ut[j]; L[i].b = c ? c.k : ''; L[i].fra = c ? c.fra : ''; L[i].hos = c ? c.hos : 0; });
  return L;
}
const gjLaan = us => gjLag(us).filter(r => r.b !== r.k);
function gjTekst(r) { const m = r && monBy(r.u); return m && r.b !== r.k && HELD[r.k] ? r.b ? tl('Only one {a} per team: {m} uses the {b}.', { a: HELD[r.k].n, m: mName(m), b: HELD[r.b].n }) : tl('Only one {a} per team.', { a: HELD[r.k].n }) : ''; }
/* Den beste fordelingen av alt du eier (sekken, Box og laget), uten to like: [k eller ''] i samme rekkefølge som laget. */
function gjBeste(us, mo) { const ms = gjMons(us), E = gjEid(ms, 1); return gjTildel(ms, (m, i) => [...E].map(([k, e]) => ({ k, v: gjVerdi(m, k, mo) * gjFw(i, mo), fra: e.fra, hos: e.hos })), new Set()).map(c => c ? c.k : ''); }
/* Gir k til m ('' tar den av). Svaret sier hvor den kom fra: { u, k, fra: 'sekk' | 'box' | 'lag', hos }, null når det ikke går (låst lag, eller du eier den ikke). */
function gjGi(m, k) {
  if (!m || (typeof locked === 'function' && locked()) || gjEn(m) === (k || '')) return null;
  if (!k) return giveHeld(m, '') ? { u: m.u, k: '', fra: '', hos: 0 } : null; if (!HELD[k]) return null;
  const h = S.party.includes(m.u) ? S.party.map(monBy).find(x => x && x !== m && x.item === k) : null;
  if (h) { const k0 = gjEn(m); m.item = k; if (k0) h.item = k0; else delete h.item; dupUnmark(m); dupUnmark(h); save(); return { u: m.u, k, fra: 'lag', hos: h.u }; }
  if (S.items[k] > 0) return giveHeld(m, k) ? { u: m.u, k, fra: 'sekk', hos: 0 } : null;
  const b = S.mons.find(x => x !== m && x.item === k && !S.party.includes(x.u)); if (!b) return null;
  delete b.item; S.items[k] = (S.items[k] || 0) + 1; return giveHeld(m, k) ? { u: m.u, k, fra: 'box', hos: b.u } : null;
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
/* Lånene settes når kampen lages, så alle moduser, simuleringen av oddsen og en kamp som lagres og hentes, har de samme. B.gjl = [{ i, u, k, b, fra, hos }]. */
function gjKamp(B) {
  if (!B.mode) return B;
  if (gjToLike(B.me)) { const L = gjLag(B.me.map(b => b.src), gjMo(B)), ut = []; L.forEach((r, i) => { if (r.b === r.k) return; B.me[i].item = r.b; ut.push(Object.assign({ i }, r)); }); if (ut.length) B.gjl = ut; }
  if (gjToLike(B.foe)) gjUlike(B.foe, gjFoeTing);
  return B;
}
{ const f = mkBattle; mkBattle = function (me, foe, tr, x) { const B = f(me, foe, tr, x); return gjOn() ? gjKamp(B) : B; }; }
/* Linja i kampen, før egenskapene: «Only one Life Orb per team. Dialga takes the Chople Berry!» (borrows når den ikke er fra sekken). Er det tre eller flere, sies det samlet. */
function gjLinjer(B) {
  const L = (B.gjl || []).filter(r => r.b && B.me[r.i]); if (!L.length) return [];
  if (L.length > 2) return [{ t: 'msg', s: `Only one of each item per team. ${NUMW[L.length][0].toUpperCase() + NUMW[L.length].slice(1)} of yours take something else!` }];
  return L.map(r => ({ t: 'msg', s: `Only one ${HELD[r.k].n} per team. ${B.me[r.i].short} ${r.fra === 'sekk' ? 'takes' : 'borrows'} the ${HELD[r.b].n}!` }));
}
if (typeof startAbil === 'function') { const f = startAbil; startAbil = function (B) { const L = gjOn() ? gjLinjer(B) : [], ev = f(B); return L.length ? L.concat(ev) : ev; }; }

/* ---------- Tekstene ---------- */
Object.defineProperty(HELDG[0], 1, { get: () => gjOn() ? 'Berries · back after the battle' : 'Berries · used up when they work', configurable: true, enumerable: true });
if (typeof LNO !== 'undefined') for (const [k, v] of Object.entries({
  'Only one {a} per team: {m} uses the {b}.': 'Bare én {a} per lag: {m} bruker {b}.', 'Only one {a} per team.': 'Bare én {a} per lag.'
})) if (LNO[k] == null) LNO[k] = v;
