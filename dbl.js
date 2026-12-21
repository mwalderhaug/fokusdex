'use strict';
/* ---------- DOBLE KAMPER, LAG 0: PEKERLAGET (steg 7, område 7, økt 1: skjermprøven) ----------
   To inne på hver side. Motoren i battle.js kjenner bare én per side (act(B, s) = B.me[B.a] / B.foe[B.b]), så dette laget peker den på bruker
   og mål før hvert angrep (B.a og B.b) og leser hendelsene som kommer ut. Da regner motoren treff, skade, evner og gjenstander som før, og én
   mot én er urørt: ingenting her kjøres uten B.dbl, og battle.js er ikke endret.
   I LIGAEN (v2-kamp, lgd1): dbl.js og dblui.js hentes når en dobbel står for tur (lgdStart i bui.js; de står i sw.js), og ligaens doble spilles her.
   Sandbox-prøven (dblTest) finnes fortsatt. battle.js kjenner doble bare i skjermfaktoren (B.dbl, mek2 L31) og B.boomHold (mek2 M7).
   Det som ennå ikke er som i spillene (kommer i økt 2, motoren): endTurn går per par (to med to), så Leech Seed og Bad Dreams ser bare motstanderen
   i paret, og Intimidate og de andre evnene ved inngangen treffer bare den ene; «alle ved siden av» (Earthquake, Surf …) treffer ikke partneren;
   ingen angrep kan rettes mot partneren; og Helping Hand, Follow Me, Rage Powder, Wide Guard og Ally Switch finnes ikke ennå.
   Plassene: B.sl = { me: [i, j], foe: [i, j] } (indeksen i laget; den som står der, kan ha besvimt). Hver hendelse får pm og pf: plassene motoren
   pekte på da den ble laget (din side og motstanderens), så skjermen vet hvilken figur og hvilken boks den gjelder. */

/* Hvem et angrep treffer i doble kamper (generasjon 5). 'f2' = begge motstanderne (29), 'a3' = alle ved siden av, også partneren (12; i prøven
   bare motstanderne). Alt annet treffer ett mål, som du velger. Listene er fra kartleggingen (dev/steg7/maal/doble/README.md, 1.12). */
const DBLT = (() => {
  const o = {};
  ['Acid', 'Air Cutter', 'Blizzard', 'Bubble', 'Captivate', 'Cotton Spore', 'Dark Void', 'Dazzling Gleam', 'Electroweb', 'Eruption', 'Glaciate', 'Growl', 'Heal Block', 'Heat Wave', 'Hyper Voice', 'Incinerate', 'Relic Song',
    'Icy Wind', 'Leer', 'Muddy Water', 'Poison Gas', 'Powder Snow', 'Razor Leaf', 'Razor Wind', 'Rock Slide', 'Snarl', 'String Shot', 'Struggle Bug', 'Swift',
    'Sweet Scent', 'Tail Whip', 'Twister', 'Water Spout'].forEach(n => { o[n] = 'f2'; });
  ['Bulldoze', 'Discharge', 'Earthquake', 'Explosion', 'Self-Destruct', 'Lava Plume', 'Magnitude', 'Searing Shot', 'Sludge Wave', 'Surf', 'Synchronoise',
    'Teeter Dance'].forEach(n => { o[n] = 'a3'; });
  return o;
})();
/* Spredning: hvert mål tar ¾ (som i spillene fra generasjon 4). */
const DBLSPR = 0.75;
/* Et angrep som går mot motstanderen (og trenger et mål), regnet som atFoe i useMove0. */
const dblAtFoe = m => !!m && (m[4] > 0 || m[0] === 'Heal Pulse' || (m[17] !== 1 && ![3, 10, 11].includes(m[6]) && (m[6] !== 13 || FOEU.has(m[0])) && !UM_SELF.has(m[0])));
const dblSpread = m => (m && DBLT[m[0]]) || '';

/* MOTORREGLENE (økt 2–3, Jazz 8.12): Follow Me og Rage Powder trekker angrep mot ett mål til brukeren ut runden (B.dfm), Helping Hand gjør partnerens angrep
   ×1,5 denne runden (B.dhh), «alle ved siden av» (Earthquake, Surf …) treffer også partneren (×0,75, ikke den som svever), og Intimidate treffer begge. */
const DBLSUP = new Set(['Follow Me', 'Rage Powder', 'Helping Hand']);
/* Intimidate fra den på side s, plass i, mot den andre motstanderen (abEntry i motoren tok den i paret, plass j). */
function dblIntim(B, s, i, j, ev) {
  const b = dblAt(B, s, i), o = opp(s), k = 1 - j; if (!b || ab(b) !== 'intimidate' || !dblAt(B, o, k) || B.over) return;
  const p = dblPt(B, s, i, k), n0 = ev.length; changeStats(B, o, [[2, -1]], ev, true); dblTag(ev, n0, p);
}
/* En ny dobbeltkamp: som mkBattle, med to inne på hver side. Motstanderen bytter ikke selv (aiSwitch og aiCover handler om én mot én). */
function dblNew(me, foe, tr, x) {
  const B = mkBattle(me, foe, tr, x);
  B.dbl = 1; B.nosw = 1; B.sl = { me: [0, Math.min(1, B.me.length - 1)], foe: [0, Math.min(1, B.foe.length - 1)] };
  if (B.me.length < 2) B.sl.me[1] = -1; if (B.foe.length < 2) B.sl.foe[1] = -1;
  return B;
}
const dblTeam = (B, s) => s === 'me' ? B.me : B.foe;
/* Den som står på plass i og er i live, ellers null. */
const dblAt = (B, s, i) => { const n = B.sl[s][i], b = n >= 0 ? dblTeam(B, s)[n] : null; return b && b.hp > 0 ? b : null; };
const dblSlot = (B, s, b) => B.sl[s].findIndex(n => n >= 0 && dblTeam(B, s)[n] === b);
/* En plass som er tom: peker motoren på en som har besvimt (den hopper over dem), så ingen regnes to ganger. */
function dblIdx(B, s, i) {
  if (dblAt(B, s, i)) return B.sl[s][i];
  const T = dblTeam(B, s), d = T.findIndex(b => b.hp <= 0);
  return d >= 0 ? d : B.sl[s][1 - i] >= 0 ? B.sl[s][1 - i] : 0;
}
/* Peker motoren: s sin plass i er brukeren, og plass j på den andre siden er målet. Gir [din plass, motstanderens plass]. */
function dblPt(B, s, i, j) {
  if (s === 'me') { B.a = dblIdx(B, 'me', i); B.b = dblIdx(B, 'foe', j); return [i, j]; }
  B.b = dblIdx(B, 'foe', i); B.a = dblIdx(B, 'me', j); return [j, i];
}
const dblTag = (ev, n0, p) => { for (let i = n0; i < ev.length; i++) { if (ev[i].pm == null) ev[i].pm = p[0]; if (ev[i].pf == null) ev[i].pf = p[1]; } };   /* mek8: gravDown merker selv */
/* Målet som gjelder: det valgte, eller den andre motstanderen når det valgte er borte. -1 når ingen står. */
const dblAim = (B, s, j) => { const o = opp(s); return dblAt(B, o, j) ? j : dblAt(B, o, 1 - j) ? 1 - j : -1; };

/* HJERNEN I DOBLE (økt 3, Jazz 8.12): motstanderen velger for begge plassene samlet, som en god spiller.
   - Angrep mot ett mål: verdien er andelen av HP-en som er igjen etter det partneren alt har tenkt å gjøre (ikke to på samme mål når ett holder), og
     +35 for et slag som slår ut.
   - Spredning: summen over begge dine (×0,75). Earthquake og de andre som treffer partneren, trekker fra skaden på partneren (ingenting når den svever).
   - Follow Me og Rage Powder: når partneren er truet og brukeren tåler mer. Helping Hand: når partnerens beste angrep blir et slag som slår ut med ×1,5,
     ellers en del av verdien. Protect: når begge dine kan slå den ut, ikke to ganger på rad.
   - Statusangrep: motorens egen vurdering (aiStatus) mot hvert mål.
   - Partneren til en som bruker Helping Hand, regner med ×1,5 når den velger mål.
   - Ferdighet (B.tr.skill): med sannsynlighet skill det beste, ellers et vektet trekk blant de gode, som aiAct.
   Den gamle (aiAct mot hver av dine to) står som dblFoeActs0, til målingen (B.dblai0). */
function dblFoeActs(B) {
  if (B.dblai0) return dblFoeActs0(B);
  const out = [], mine = [0, 1].map(j => dblAt(B, 'me', j)), sk = B.tr.skill == null ? 0.6 : B.tr.skill, iq = aiIq(B), planned = new Map(), helped = new Set();
  const left = t => Math.max(1, t.hp - (planned.get(t) || 0));
  const val = (d, t) => { if (!t || d <= 0) return 0; const l = left(t); return planned.get(t) >= t.hp ? 4 : Math.min(1, d / l) * 100 + (d >= l ? 35 : 0); };
  const ok = (u, x, k) => { const V = u.v, m = MOVES[x.i]; return x.pp > 0 && !(V.dis && V.dis.k === k) && !(V.enc && V.enc.k !== k) && !(V.torm && V.last === k && u.mv.length > 1) && !(V.taunt && m[4] === 0) && !(B.grav && GRAVNO.has(m[0])); };   /* mek8 L5 */
  /* mek8 L6: et angrep som ikke når en som er utenfor rekkevidde, er ingenting verdt mot den. */
  const est = (u, t, m) => t.v.away && !reaches(m, t) ? 0 : estDmg(B, u, t, m);
  /* Hvor hardt dine to kan treffe b (andel av HP, den sterkeste av dine). */
  const threat = b => Math.max(0, ...mine.filter(Boolean).map(t => bestDmg(B, t, b) / Math.max(1, b.hp)));
  /* Den beste verdien et angrep fra u kan få (til Helping Hand): [verdi, skade, mål]. */
  const bestOf = u => { let best = [0, 0, null]; u.mv.forEach((x, k) => { const m = MOVES[x.i]; if (!ok(u, x, k) || m[4] <= 0) return; for (const t of mine) if (t) { const d = est(u, t, m) * (dblSpread(m) ? DBLSPR : 1); if (val(d, t) > best[0]) best = [val(d, t), d, t]; } }); return best; };
  for (let i = 0; i < 2; i++) {
    const u = dblAt(B, 'foe', i); if (!u) continue;
    const pa = dblAt(B, 'foe', 1 - i), V = u.v;
    if (V.rech || V.lock) { out.push({ s: 'foe', i, k: V.lock ? V.lock.k : 0, tg: V.lock && V.lock.kind === 'rage' ? dblRnd(B, 'foe') : u.dtg == null ? 0 : u.dtg, u }); continue; }   /* mek2 M6 */
    const opts = [];
    u.mv.forEach((x, k) => {
      if (!ok(u, x, k)) return;
      const m = MOVES[x.i], sp = dblSpread(m), n = m[0];
      if (n === 'Follow Me' || n === 'Rage Powder') { if (!pa) return; const tp = threat(pa), tu = threat(u); opts.push({ k, tg: 0, sc: tp >= 0.5 && tu < 0.75 ? 45 + 50 * (tp - tu) : 3 }); return; }
      if (n === 'Helping Hand') { if (!pa) return; const [bv, bd, bt] = bestOf(pa); opts.push({ k, tg: 0, sc: bt && bd < left(bt) && bd * 1.5 >= left(bt) ? 70 : bv * 0.4 }); return; }
      if (n === 'Protect' || n === 'Detect') { const tu = threat(u); opts.push({ k, tg: 0, sc: !V.lastProt && tu >= 0.9 ? 50 + 20 * Math.min(1, tu - 0.9) : 2 }); return; }
      if (m[4] > 0) {
        if (sp) {
          let sc = mine.reduce((a, t) => a + (t ? val(est(u, t, m) * DBLSPR, t) : 0), 0);
          if (sp === 'a3' && pa) { const e = effX(B, u, pa, m[1]), air = m[1] === 4 && !grounded(pa); if (e > 0 && !air) sc -= Math.min(1, estDmg(B, u, pa, m) * DBLSPR / Math.max(1, pa.hp)) * 120; }
          opts.push({ k, tg: 0, sc, sp: 1 });
        } else for (let j = 0; j < 2; j++) { const t = mine[j]; if (!t) continue; const d = est(u, t, m) * (helped.has(u) ? 1.5 : 1); opts.push({ k, tg: j, sc: val(d, t) - (rechOf(u, n) ? RECHP : 0), d, t }); }   /* mek1 */
      } else {
        for (let j = 0; j < 2; j++) { const t = mine[j]; if (!t) continue; dblPt(B, 'foe', i, j); opts.push({ k, tg: j, sc: DEADMV.has(x.i) ? 0 : aiStatus(B, u, t, m, iq) }); }
      }
    });
    if (!opts.length) { u.dtg = mine[0] ? 0 : 1; out.push({ s: 'foe', i, k: -1, tg: u.dtg, u }); continue; }
    opts.forEach(o => { o.r = o.sc * (0.92 + Math.random() * 0.16); });
    opts.sort((a, b) => b.r - a.r);
    let pick = opts[0];
    if (Math.random() >= sk && opts.length > 1) { const pool = opts.filter(o => o.sc > 0), tot = pool.reduce((a, o) => a + o.sc * o.sc + 1, 0); let r = Math.random() * tot; for (const o of pool) { r -= o.sc * o.sc + 1; if (r <= 0) { pick = o; break; } } }
    if (pick.t && pick.d) planned.set(pick.t, (planned.get(pick.t) || 0) + pick.d);
    if (pa && pick.k >= 0 && MOVES[u.mv[pick.k].i][0] === 'Helping Hand') helped.add(pa);   /* partneren ser hjelpen når den velger mål */
    u.dtg = pick.tg; out.push({ s: 'foe', i, k: pick.k, tg: pick.tg, u });   /* mek2 M6: andre tur av Fly og de andre går hit */
  }
  return out;
}
/* Den gamle: aiAct mot hver av dine to, og målet der det beste angrepet tar mest av HP-en (til målingen av hjernen). */
function dblFoeActs0(B) {
  const out = [];
  for (let i = 0; i < 2; i++) {
    const u = dblAt(B, 'foe', i); if (!u) continue;
    let best = null;
    for (let j = 0; j < 2; j++) {
      const t = dblAt(B, 'me', j); if (!t) continue;
      dblPt(B, 'foe', i, j);
      const a = aiAct(B), k = a.t === 'move' ? a.k : 0, x = k >= 0 && u.mv[k] ? MOVES[u.mv[k].i] : null;
      const sc = (x && x[4] > 0 ? estDmg(B, u, t, x) / Math.max(1, t.hp) : 0.2) + Math.random() * 0.15;
      if (!best || sc > best.sc) best = { s: 'foe', i, k, tg: j, u, sc };
    }
    if (best) out.push(best);
  }
  return out;
}
/* Rekkefølgen for fire: prioritet (Prankster gir statusangrep +1), så fart (Trick Room snur den), så tilfeldig ved likt. */
function dblOrder(B, q) {
  const pr = x => { if (x.u.v.rech) return 0; const s = x.k >= 0 && x.u.mv[x.k] ? MOVES[x.u.mv[x.k].i] : null; return s ? s[5] + (s[4] === 0 && ab(x.u) === 'prankster' ? 1 : 0) : 0; };
  q.forEach(x => { x.pr = pr(x); x.sp = spdB(B, x.u); x.r = Math.random(); });
  return q.sort((a, b) => b.pr - a.pr || (a.sp !== b.sp ? (B.troom ? a.sp - b.sp : b.sp - a.sp) : a.r - b.r));
}
/* Hva målet har tenkt (Sucker Punch, Me First) og om det har gått (Payback, flinch): useMove0 leser B.intent[o] og B.moved[o] for den ene. */
function dblIntent(B, x, t, q) {
  const o = opp(x.s), y = q.find(z => z.u === t);
  const idx = y && !t.v.rech && y.k >= 0 && t.mv[y.k] ? t.mv[t.v.enc ? t.v.enc.k : y.k].i : -2;   /* mek2 H1b */
  B.intent = { me: -2, foe: -2 }; B.moved = { me: 0, foe: 0 };
  B.intent[o] = y && !y.done ? idx : -2; B.moved[o] = y && y.done ? 1 : 0;
  return y && y.done ? 1 : 0;
}
/* Ett angrep. Mot ett mål: som før. Spredning: angrepet kjøres per mål med ×¾, og PP og «X used Y!» telles bare én gang.
   Hendelsene settes sammen som ett angrep: animasjonen én gang, så treffene på begge, og så tekstene (der «It's super effective!» sier hvem). */
function dblMove(B, x, ev, q) {
  const s = x.s, o = opp(s), u = x.u, slot = x.k >= 0 ? u.mv[x.k] : null, m = slot ? MOVES[u.v.enc ? u.mv[u.v.enc.k].i : slot.i] : null, sp = dblSpread(m);
  const live = [0, 1].filter(j => dblAt(B, o, j));
  if (!live.length) return;
  /* mek1: hvileturen (V.rech) er én handling, uansett hvilket angrep det tvungne valget peker på (k = 0 kan være et spredningsangrep eller Follow Me): motoren sier
     «must recharge!», og ingenting annet skjer. */
  if (u.v.rech) { const j = dblAim(B, s, x.tg == null ? live[0] : x.tg), p = dblPt(B, s, x.i, j >= 0 ? j : live[0]), g = []; useMove(B, s, x.k, g, 0); dblTag(g, 0, p); ev.push(...g); x.done = 1; return; }
  /* Follow Me, Rage Powder og Helping Hand: regnet her (motoren har dem ikke). */
  if (m && DBLSUP.has(m[0])) {
    const p = dblPt(B, s, x.i, live[0]), g = [], N = nmOf(s, u); if (slot) slot.pp = Math.max(0, slot.pp - 1);
    g.push({ t: 'msg', s: `${N} used ${m[0]}!` }, { t: 'anim', side: s, mi: slot.i, self: 1 });
    if (m[0] === 'Helping Hand') { const pa = dblAt(B, s, 1 - x.i), py = pa && q.find(z => z.u === pa); if (pa && !(py && py.done)) { B.dhh.add(pa); g.push({ t: 'msg', s: `${N} is ready to help ${nmOf(s, pa)}!` }); } else g.push({ t: 'msg', s: 'But it failed!' }); }
    else { B.dfm[s] = u; g.push({ t: 'msg', s: `${N} became the center of attention!` }); }
    dblTag(g, 0, p); ev.push(...g); x.done = 1; return;
  }
  /* Follow Me hos motstanderen: et angrep mot ett mål går til den. */
  let tg0 = x.tg == null ? live[0] : x.tg; const fm = B.dfm && B.dfm[o];
  if (!sp && fm && fm.hp > 0 && dblAtFoe(m) && dblSlot(B, o, fm) >= 0) tg0 = dblSlot(B, o, fm);
  const tgs = sp ? live : [dblAim(B, s, tg0)];
  const hh = B.dhh && B.dhh.has(u) && m && m[4] > 0;
  const groups = [];
  /* mek2 M7: Explosion og Self-Destruct holder brukeren til alle er truffet (dblBoomOut etterpå). L30: Razor Wind lader med ett kall i første runde; i andre runde
     ser hvert mål ladingen. */
  const boom = !!m && BOOM.has(m[0]) && tgs.length > 0, chg = !!m && !!CHARGE[m[0]] && tgs.length > 1, chg1 = chg && !(u.v.lock && u.v.lock.kind === 'charge');
  if (boom) { B.boomHold = 1; x.boom = 1; }
  try {
  for (let n = 0; n < tgs.length; n++) {
    const j = tgs[n], t = dblAt(B, o, j); if (!t || u.hp <= 0 || B.over) continue;
    if (chg && !chg1 && n > 0) u.v.lock = { k: x.k, kind: 'charge' };
    const p = dblPt(B, s, x.i, j), ord = dblIntent(B, x, t, q), g = [], pp = slot ? slot.pp : 0, d0 = dmgOf, a0 = B.a, b0 = B.b;
    if (tgs.length > 1 || hh) dmgOf = (...a) => Math.max(1, Math.floor(d0(...a) * (tgs.length > 1 || sp === 'a3' ? DBLSPR : 1) * (hh ? 1.5 : 1)));
    const f0 = forceOut; forceOut = dblForce;
    B.dleft = q.some(z => z !== x && !z.done && z.u.hp > 0 && dblSlot(B, z.s, z.u) === z.i);   /* mek10 L23: handler noen etter (Protect) */
    try { useMove(B, s, x.k, g, ord); } finally { dmgOf = d0; forceOut = f0; }
    if (n > 0 && slot) slot.pp = pp;
    /* Roar, Dragon Tail, U-turn: i prøven dras den nye inn på plassen (B.a/B.b er flyttet), og U-turn bytter ikke (B.pivot glemmes). */
    if (B.a !== a0) B.sl.me[p[0]] = B.a; if (B.b !== b0) B.sl.foe[p[1]] = B.b; B.pivot = null;
    settle(B, g); dblTag(g, 0, p); groups.push({ g, t });
    if (chg1) break;
  }
  } finally { B.boomHold = 0; }
  x.done = 1;
  /* «Alle ved siden av» treffer også partneren (ikke den som svever mot et Ground-angrep, og ikke den som beskytter seg). */
  const pa = sp === 'a3' ? dblAt(B, s, 1 - x.i) : null;
  if (pa && u.hp > 0 && !B.over && groups.length) {
    const p = s === 'me' ? [1 - x.i, groups[0].g.length && groups[0].g[0].pf != null ? groups[0].g[0].pf : 0] : [groups[0].g.length && groups[0].g[0].pm != null ? groups[0].g[0].pm : 0, 1 - x.i], g = [], PN = nmOf(s, pa);
    const e = effX(B, u, pa, m[1]), air = m[1] === 4 && !grounded(pa);
    if (pa.v.prot) g.push({ t: 'msg', s: `${PN} protected itself!` });
    else if (e === 0 || air) g.push({ t: 'msg', s: `It doesn't affect ${lc(PN)}…` });
    else { const d = Math.min(pa.hp, Math.max(1, Math.floor(dmgOf(B, u, pa, m, powOf(B, u, pa, m, 0), false, true) * DBLSPR * (hh ? 1.5 : 1)))); pa.hp -= d; g.push({ t: 'hit', side: s, hp: pa.hp, e }); if (e > 1) g.push({ t: 'msg', s: `It's super effective on ${lc(PN)}!` }); else if (e < 1) g.push({ t: 'msg', s: `It's not very effective on ${lc(PN)}…` }); }
    if (s === 'me') { B.a = B.sl.me[1 - x.i]; } else { B.b = B.sl.foe[1 - x.i]; }
    settle(B, g); dblTag(g, 0, p); groups.push({ g, t: pa, own: 1 });
  }
  if (groups.length < 2) { for (const G of groups) ev.push(...G.g); return; }
  /* Spredningen satt sammen: [«used» + animasjon + treff 1] [treff 2 …] [resten av 1] [resten av 2 …]. */
  const cut = G => { const h = G.g.findIndex(e => e.t === 'hit'); return h < 0 ? [G.g, [], []] : [G.g.slice(0, h), [G.g[h]], G.g.slice(h + 1)]; };
  const parts = groups.map(cut);
  parts.forEach(([pre, hit, post], n) => {
    if (n > 0) for (let i = pre.length - 1; i >= 0; i--) if (pre[i].t === 'anim' || (pre[i].t === 'msg' && / used /.test(pre[i].s))) pre.splice(i, 1);
    const nm = nmOf(groups[n].own ? s : o, groups[n].t);
    post.forEach(e => { if (e.t === 'msg' && /^It's (super|not very) effective/.test(e.s)) e.s = e.s.replace(/[!…]$/, '') + ` on ${lc(nm)}${/super/.test(e.s) ? '!' : '…'}`; });
  });
  parts.forEach(([pre, hit]) => ev.push(...pre, ...hit));
  /* Resten av tekstene, og så de som besvimte, samlet (skjermen lar dem falle samtidig), og til slutt «… fainted!» for hver. */
  const rest = [], fall = [], fmsg = [];
  parts.forEach(([, , post]) => { for (let k = 0; k < post.length; k++) { const e = post[k]; if (e.t !== 'faint') { rest.push(e); continue; } fall.push(e); const nx = post[k + 1]; if (nx && nx.t === 'msg' && / fainted!$/.test(nx.s)) { fmsg.push(nx); k++; } } });
  ev.push(...rest, ...fall, ...fmsg);
}
/* Roar, Whirlwind, Dragon Tail og Circle Throw (forceOut i battle.js) mens doble går: drar inn en fra benken, aldri partneren som står inne. */
function dblForce(B, s, ev, quiet) {
  const arr = dblTeam(B, s), cur = s === 'me' ? B.a : B.b, c = arr.map((x, i) => i).filter(i => i !== cur && arr[i].hp > 0 && !B.sl[s].some((n, k) => n === i && dblAt(B, s, k)));
  if (!c.length || arr[cur].v.ingrain) { if (!quiet) ev.push({ t: 'msg', s: 'But it failed!' }); return; }
  const i = c[rnd(c.length)];
  ev.push({ t: 'recall', side: s, txt: '' }); leave(B, arr[cur]); sendOut(B, s, i, ev, `${nmOf(s, arr[i])} was dragged out!`);
}
/* Slutten av runden, per par: dine og motstanderens plass 0 sammen, så plass 1. Feltet (vær, skjermer, Trick Room …) teller ned i det første paret;
   i det andre står tellerne stille, så ingenting går ut en runde for tidlig. */
function dblEnd(B, ev) {
  const keep = () => ({ wx: Object.assign({}, B.wx), sd: { me: Object.assign({}, B.sd.me), foe: Object.assign({}, B.sd.foe) }, troom: B.troom, terr: B.terr, mud: B.mud, wsp: B.wsp, grav: B.grav, mroom: B.mroom, wroom: B.wroom });
  for (let i = 0; i < 2 && !B.over; i++) {
    if (!dblAt(B, 'me', i) && !dblAt(B, 'foe', i)) continue;
    const p = dblPt(B, 'me', i, i), n0 = ev.length;
    if (i === 0) { endTurn(B, ev); dblTag(ev, n0, p); continue; }
    const K = keep(); if (B.wx.k && !B.wx.pr) B.wx.n += 9;
    for (const s of ['me', 'foe']) for (const k of ['ref', 'ls', 'safe', 'mist', 'tail', 'lucky']) if (B.sd[s][k]) B.sd[s][k] += 9;
    for (const k of ['troom', 'terr', 'grav', 'mroom', 'wroom']) if (B[k]) B[k] += 9;
    try { endTurn(B, ev); } finally {
      if (B.wx.k === K.wx.k) B.wx.n = K.wx.n; for (const s of ['me', 'foe']) for (const k of ['ref', 'ls', 'safe', 'mist', 'tail', 'lucky']) B.sd[s][k] = K.sd[s][k];
      for (const k of ['troom', 'terr', 'mud', 'wsp', 'grav', 'mroom', 'wroom']) B[k] = K[k]; GRAV = B.grav || 0;
    }
    dblTag(ev, n0, p);
  }
}
/* Motstanderen fyller tomme plasser: den på benken som slår hardest mot dine to, og bossens ess sist (som aiNext). */
function dblFoeIn(B, ev) {
  for (let i = 0; i < 2 && !B.over; i++) {
    if (dblAt(B, 'foe', i)) continue;
    const ace = B.tr.boss ? B.foe.length - 1 : -1, c = B.foe.map((b, n) => n).filter(n => B.foe[n].hp > 0 && !B.sl.foe.includes(n));
    if (!c.length) continue;
    const pool = c.length > 1 ? c.filter(n => n !== ace) : c, mine = [0, 1].map(j => dblAt(B, 'me', j)).filter(Boolean);
    const val = n => mine.reduce((a, t) => a + bestDmg(B, B.foe[n], t) / Math.max(1, t.hp), 0) + Math.random() * 0.2;
    const n = pool.reduce((a, b) => val(b) > val(a) ? b : a, pool[0]);
    B.sl.foe[i] = n; const p = dblPt(B, 'foe', i, dblAt(B, 'me', 0) ? 0 : 1), n0 = ev.length;
    sendOut(B, 'foe', n, ev); dblTag(ev, n0, p); dblIntim(B, 'foe', i, p[0], ev);
  }
}
/* Dine tomme plasser som kan fylles (noen på benken lever), og hvem som kan sendes inn. */
const dblBench = B => B.me.map((b, n) => n).filter(n => B.me[n].hp > 0 && !B.sl.me.some((x, i) => x === n && dblAt(B, 'me', i)));
const dblNeed = B => B.over ? [] : [0, 1].filter(i => !dblAt(B, 'me', i)).slice(0, dblBench(B).length);
/* Du sender en ny inn på plass i (etter en besvimelse). */
function dblSend(B, i, n) {
  const ev = []; if (!B.me[n] || B.me[n].hp <= 0) return ev;
  B.sl.me[i] = n; const p = dblPt(B, 'me', i, dblAt(B, 'foe', 0) ? 0 : 1);
  sendOut(B, 'me', n, ev); dblTag(ev, 0, p); dblIntim(B, 'me', i, p[1], ev); return ev;
}
/* Evnene ved inngangen (Intimidate, Drizzle, Pressure …), for alle fire i fartsrekkefølge. I prøven treffer Intimidate bare motstanderen i paret. */
function dblStartAb(B) {
  const ev = nxOn('gjen') && typeof gjLinjer === 'function' ? gjLinjer(B) : []; GRAV = B.grav || 0; WILD = !!B.tr.wild;
  const all = []; for (const s of ['me', 'foe']) for (let i = 0; i < 2; i++) { const b = dblAt(B, s, i); if (b) all.push({ s, i, b }); }
  all.sort((a, b) => spdB(B, b.b) - spdB(B, a.b));
  for (const x of all) { if (B.over) break; const p = dblPt(B, x.s, x.i, dblAt(B, opp(x.s), x.i) ? x.i : 1 - x.i), n0 = ev.length; abEntry(B, x.s, ev); settle(B, ev); dblTag(ev, n0, p); dblIntim(B, x.s, x.i, x.s === 'me' ? p[1] : p[0], ev); }
  return ev;
}
/* Det en av dine må gjøre uten å velge (lading, Outrage, hvile): som autoAct, for plass i. */
function dblForced(B, i) {
  const b = dblAt(B, 'me', i); if (!b) return null;
  const V = b.v; return V.rech || V.lock ? { t: 'move', k: V.lock ? V.lock.k : 0, tg: V.lock && V.lock.kind === 'rage' ? dblRnd(B, 'me') : b.dtg == null ? 0 : b.dtg } : null;
}
/* LIGAEN (lgd1): veska i doble. Plass i bruker turen sin på gjenstanden a.k på lagets nummer a.i (useItem i battle.js). Står den som får den, inne,
   pekes motoren på plassen dens, så HP-en og statusen vises der. En som besvimte og fortsatt står på en tom plass, og får Revive, går til benken: plassen
   tømmes (-1), og du sender den inn etter runden (dblNeed), som i spillene. */
function dblItem(B, i, a, ev) {
  if (B.over || !dblAt(B, 'me', i) || !BAG[a.k] || !(B.bag > 0) || !B.me[a.i]) return;
  const on = B.sl.me.findIndex((n, k) => n === a.i && dblAt(B, 'me', k)), fo = dblAt(B, 'foe', 0) ? 0 : 1;
  const p = dblPt(B, 'me', on >= 0 ? on : i, fo); if (on < 0 && B.a === a.i) B.a = B.sl.me[i];
  if (!itemOk(B, a.k, a.i)) return;
  const n0 = ev.length; useItem(B, a.k, a.i, ev); dblTag(ev, n0, p);
  B.sl.me.forEach((n, k) => { if (n === a.i && on < 0 && B.me[a.i].hp > 0) B.sl.me[k] = -1; });
}
/* LIGAEN (lgd1): Mega Evolution i doble. Din: angrepet har mega: 1 (én per kamp, canMega). Motstanderens: den første som kan, når den angriper
   (som i én mot én, B.megaN). Før rekkefølgen regnes, så farten i runden er den nye. */
function dblMega(B, acts, q, ev) {
  const fo = s => dblAt(B, opp(s), 0) ? 0 : 1;
  acts.forEach((a, i) => { if (!a || a.t !== 'move' || !a.mega || B.over || !dblAt(B, 'me', i)) return; const p = dblPt(B, 'me', i, fo('me')), n0 = ev.length; if (megaEvolve(B, 'me', ev)) dblTag(ev, n0, p); });
  if (B.tr.wild) return;
  for (const x of q) { if (x.s !== 'foe' || B.over || !dblAt(B, 'foe', x.i) || dblAt(B, 'foe', x.i) !== x.u) continue; const p = dblPt(B, 'foe', x.i, fo('foe')), n0 = ev.length; if (megaEvolve(B, 'foe', ev)) dblTag(ev, n0, p); }
}
/* mek2 M6: en tilfeldig motstander som står (Outrage, Thrash og Petal Dance treffer en tilfeldig motstander hver runde). */
const dblRnd = (B, s) => { const l = [0, 1].filter(j => dblAt(B, opp(s), j)); return l.length ? l[rnd(l.length)] : 0; };
/* mek2 M7: Explosion og Self-Destruct: brukeren besvimer når alle er truffet (dblMove holdt den med B.boomHold). */
function dblBoomOut(B, x, ev) {
  const u = x.u; if (u.hp <= 0) return; const fo = dblAt(B, opp(x.s), 0) ? 0 : 1, p = dblPt(B, x.s, x.i, fo), g = [];
  u.hp = 0; g.push({ t: 'hit', side: x.s, hp: 0, e: 1, quiet: 1 }); settle(B, g); dblTag(g, 0, p); ev.push(...g);
}
/* Én runde. acts = valgene for dine to plasser: { t: 'move', k, tg, mega } (tg = motstanderens plass), { t: 'switch', i } (lagets indeks) eller { t: 'item', k, i }. */
function dblTurn(B, acts) {
  const ev = []; B.turn++; GRAV = B.grav || 0; WILD = !!B.tr.wild; B.dfm = { me: null, foe: null }; B.dhh = new Set();
  for (let i = 0; i < 2; i++) { const b = dblAt(B, 'me', i); if (b) b.seen = 1; }
  /* Byttene dine først, i plassrekkefølge. */
  acts.forEach((a, i) => {
    if (!a || a.t !== 'switch' || B.over || !dblAt(B, 'me', i) || !B.me[a.i] || B.me[a.i].hp <= 0 || B.sl.me.includes(a.i)) return;
    const p = dblPt(B, 'me', i, dblAt(B, 'foe', i) ? i : 1 - i), n0 = ev.length;
    swapTo(B, 'me', a.i, ev); B.sl.me[i] = a.i; dblTag(ev, n0, p);
  });
  /* Veska (lgd1): etter byttene, før angrepene. */
  acts.forEach((a, i) => { if (a && a.t === 'item') dblItem(B, i, a, ev); });
  const q = dblFoeActs(B);
  acts.forEach((a, i) => { const u = dblAt(B, 'me', i); if (u && a && a.t === 'move') { q.push({ s: 'me', i, k: a.k, tg: a.tg, u }); u.dtg = a.tg; } });
  if (!B.over) dblMega(B, acts, q, ev);
  dblOrder(B, q);
  for (const x of q) { if (B.over) break; if (x.u.hp <= 0 || dblSlot(B, x.s, x.u) !== x.i) continue; dblMove(B, x, ev, q); if (x.boom) dblBoomOut(B, x, ev); }
  if (!B.over) dblEnd(B, ev);
  if (!B.over) dblFoeIn(B, ev);
  return ev;
}
