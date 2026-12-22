'use strict';
/* Fokusdex – ENKLERE (Opus 15.12, forenklingen). Jazz 15.12 kl. 20.15: «Det må bli mye enklere å bytte laget sitt. Må også være mye enklere å se antall
   raids man har.»
   NØKKELEN enkOn(): localStorage 'fokusdex.enk' !== '0' (på som standard; ?enk=0 slår av for siden, enkSet(0, 1) for enheten). Av: alt som før.
   LAGET (rommet i lag.js): hver rute på laget har en byttknapp (⇄) oppe til høyre. Ett trykk åpner Box som velger («Swap X»: bare de som ikke er på laget,
   sterkest først), ett trykk på en figur bytter, og du står på laget igjen. Fra byen er det tre trykk for én (TEAM, ⇄, figuren), og to til for hver neste.
   «Swap» i ⋯ på kortet og den ledige plassen (+) går samme vei. Målt før: seks trykk for én, og du endte på kortet til den som gikk ut.
   FØR KAMPEN OG RAIDET: «Edit team» (ligaen) og den nye «Edit team» ved laget på raidskjermene åpner rommet, og når du går ut, står du på skjermen før kampen
   igjen. Før: «Edit team» gikk til den gamle Team-fanen uten vei tilbake, og raidskjermene hadde ingen.
   RAIDENE: tallet på raid du kan ta nå står på RAID-huset i byen (et merke ved skiltet, også i navnet til knappen) og øverst på raidskjermen («Raid 1 of 4 ›»,
   et trykk viser neste). Før: byen viste bare det første, og det legendariske raidet var borte så lenge et pakke-raid ventet.
   LUFT OG STYRKE (Jazz 15.12 kl. 20.48: «litt mer luft i mellom hver og litt mindre kaos» og «power rating både i box og på laget og der man skal bytte
   ut/inn pokemons»): Box og byttevelgeren har tre i bredden i egne stille ruter med luft mellom, og styrken (pwOf, som 1,858) står likt oppe til venstre i hver
   rute i Box, i velgeren og på laget (enkDecor, også for rutene Box legger til når du blar eller søker). Velgeren viser styrken til den som skal ut i linja.
   GROW BARE NÅR DET GIR NOE (Jazz 15.12 kl. 20.55: «fiks "grow" i laget, man blir spurt selv om det ikke har effekt»): lgPlan regner hver del (nivå,
   trening mot det anbefalte, stjernene) på en kopi og tar bare med det som gir mer power (pwOf), som teamSteps gjør for hele laget (tt1). «N can grow» og pila på
   rutene teller bare dem, kortet sier «Fully grown» når ingenting gir noe, og Grow tar aldri mynter for en endring som ikke gir power.
   Alt er kroker rundt funksjonene i lag.js, town.js, bui.js og ui.js (ingen linjer endret der), så flettingen mellom grenene rører ikke denne fila.
   Kommentarene er norske, appens tekst engelsk; norsk står i LNO-blokka nederst. Testen: dev/pw/t_enk.js. */

/* ---------- Nøkkelen ---------- */
let ENKK = 1;
try { ENKK = localStorage.getItem('fokusdex.enk') === '0' ? 0 : 1; const q = typeof location !== 'undefined' ? location.search || '' : ''; if (/[?&]enk=0(&|$)/.test(q)) ENKK = 0; else if (/[?&]enk=1(&|$)/.test(q)) ENKK = 1; } catch (_) {}
const enkOn = () => !!ENKK;
function enkSet(v, keep) {
  ENKK = v ? 1 : 0; if (keep) try { if (ENKK) localStorage.removeItem('fokusdex.enk'); else localStorage.setItem('fokusdex.enk', '0'); } catch (_) {}
  try { enkBadge(); enkRootCls(); } catch (_) {}
  return ENKK;
}
/* Klassen enk-on på <html> bærer stilen i enk.css (luften i Box og styrkene), så '0' gir det gamle. */
const enkRootCls = () => { try { document.documentElement.classList.toggle('enk-on', enkOn()); } catch (_) {} };
enkRootCls();
/* ret = skjermen før kampen som venter på at du går ut av rommet (satt av «Edit team»), cur = den som gjelder for rommet som står nå. */
const ENK = { ret: null, cur: null };
/* Rommet for laget finnes (lag2 på og byen i appen). Uten det gjør «Edit team» det samme som før. */
const enkRoomQ = () => enkOn() && typeof lagOn === 'function' && lagOn() && typeof TOWNROOMS !== 'undefined' && !!TOWNROOMS.team;

/* ---------- Raidene ---------- */
/* Raidene du kan ta nå, i den rekkefølgen byen tar dem (townRaid): pakke-raidene og raidene fra Cynthia og Ghetsis først, så det legendariske raidet. */
function enkRaids() {
  const L = [];
  if (typeof S === 'undefined' || !S || typeof LEG === 'undefined') return L;
  if (S.party.length) for (const R of nx('praids', () => Array.isArray(S.praid) ? S.praid : [])) if (LEG[R.id]) L.push({ k: 'praid', R });
  if (typeof raidOpen === 'function' && raidOpen()) L.push({ k: 'raid', R: S.raid });
  return L;
}
/* Merket på RAID-huset: tallet ved skiltet (tegnet over byen, i byens punkter, så det følger kameraet), og tallet i navnet til knappen. */
function enkBadge() {
  const pl = typeof TWN !== 'undefined' && TWN.el && TWN.el.querySelector('.tw-pls'); if (!pl) return;
  pl.querySelectorAll('.enk-rn').forEach(x => x.remove());
  const b = pl.querySelector('.tw-pl[data-k="raid"]:not([aria-hidden])'), n = enkOn() ? enkRaids().length : 0;
  if (b) b.setAttribute('aria-label', n ? `${tl('Raid')}: ${n === 1 ? tl('1 raid') : tl('{n} raids', { n })}` : tl('Raid'));
  const p = n && TWN.st && TWN.st.th && TWN.st.th.places.raid; if (!p) return;
  const q = p.r[0], sg = p.sign || [(q[0] + q[2]) / 2, q[3] - 14];
  pl.insertAdjacentHTML('beforeend', `<b class="enk-rn tn" aria-hidden="true" style="left:${Math.min(q[2] - 12, sg[0] + 24)}px;top:${sg[1] - 32}px">${n}</b>`);
}
/* Raidskjermene: «Raid 1 of 4 ›» ved merkelappen øverst (et trykk viser neste), og «Edit team» ved laget. cur = { k: 'raid' } eller { k: 'praid', key }. */
function enkRaidOv(cur) {
  const o = document.getElementById('ov'); if (!o || o.hidden || !enkOn()) return;
  const L = enkRaids(), i = L.findIndex(x => cur.k === 'raid' ? x.k === 'raid' : x.k === 'praid' && x.R.k === cur.key);
  const pill = o.querySelector('.ovin > .row .pill');
  if (pill && L.length > 1 && i >= 0) pill.outerHTML = `<span class="enk-rg"><button type="button" class="pill tn enk-rx" data-a="enkrn" data-k="${i}" aria-label="${tl('Raid {a} of {b}', { a: i + 1, b: L.length })}. ${tl('Next')}">${tl('Raid {a} of {b}', { a: i + 1, b: L.length })} ›</button>${pill.outerHTML}</span>`;
  const lab = [...o.querySelectorAll('.lab')].find(x => x.nextElementSibling && x.nextElementSibling.classList.contains('lineup'));
  if (lab && enkRoomQ() && !lab.querySelector('.enk-et')) { lab.classList.add('enk-lb'); lab.insertAdjacentHTML('beforeend', `<button type="button" class="enk-et" data-a="enkteam" data-k="${cur.k}"${cur.key != null ? ` data-u="${cur.key}"` : ''}>${tl('Edit team')}</button>`); }
}
function enkRaidGo(x) { if (!x) return; if (x.k === 'raid') raidScreen(); else praidScreen(x.R.k); }

/* ---------- Laget i rommet ---------- */
/* Box som velger: u = den som skal ut (0 = en ledig plass). Søket og typen nullstilles, og lista er sterkest først. */
function enkBox(u) {
  if (typeof lgOpenQ !== 'function' || !lgOpenQ()) return false;
  Object.assign(LG.bx, { m: 'best', ty: -1, q: '', so: 0, tyo: 0, n: 40 });
  lgGo({ s: 'box', pick: u || 0 }, 'fade'); return true;
}
/* Byttet: m inn for den som sto der (eller på en ledig plass), og tilbake til laget. */
function enkPick(t, m) {
  if (!m) return;
  if (typeof locked === 'function' && locked()) { snd('warn'); return toast(tl('Your team is locked during a run.')); }
  const out = t.pick ? monBy(t.pick) : null;
  if (!swapParty(out ? out.u : 0, m.u)) return snd('warn');
  snd('ok'); toast(out ? tl('{a} is in for {b}.', { a: mName(m), b: mName(out) }) : tl('{a} joined the team.', { a: mName(m) }));
  const i = LG.st.findIndex(x => x.s === 'team'); if (i >= 0) LG.st.length = i + 1; else LG.st = [{ s: 'team' }];
  lgShow('fade');
}
/* «Edit team» før kampen eller raidet: rommet åpnes fra byen (eller alene), og ret tegner skjermen før kampen igjen når du går ut. */
function enkTeam(ret) {
  try { closeSheet(); } catch (_) {}
  closeOv(); ENK.ret = ret;
  if (typeof townEnter === 'function' && typeof TWN !== 'undefined' && TWN.el && TWN.el.isConnected && !TWN.room) return townEnter('team');
  lagOpen();
}

/* ---------- Grow bare når det gir noe ---------- */
/* Kan m vokse så det gir mer power? (lgPlan med kroken under: bare delene som gir noe) */
const enkCanM = m => !!m && lgPlan(m, 'all').n > 0;
if (typeof lgPlan === 'function') {
  const f = lgPlan;
  lgPlan = function (m, sel) {
    const P = f(m, sel); if (!enkOn() || !m || typeof pwOf !== 'function') return P;
    const on = k => sel === 'all' || sel === k, b = Object.assign({}, m, { ev: m.ev.slice(), ht: m.ht ? m.ht.slice() : null }), p0 = pwOf(b);
    const lv = !!P.lv && pwOf(Object.assign({}, b, { lv: P.L.to, xp: Math.max(m.xp, XPT[P.L.to] || m.xp) })) > p0;
    const at = Object.assign({}, b, lv ? { lv: P.L.to, xp: Math.max(m.xp, XPT[P.L.to] || m.xp) } : {}), p1 = pwOf(at);
    const tr = !!P.tr && pwOf(Object.assign({}, at, { ev: P.R.T.slice() })) > p1;
    const st = !!P.st && pwOf(Object.assign({}, at, { ht: [1, 1, 1, 1, 1, 1] })) > p1;
    return Object.assign({}, P, { lv, tr, st, coins: (on('lv') && lv ? P.L.coins : 0) + (on('tr') && tr ? P.R.cost : 0) + (on('st') && st ? P.H.cost : 0), cd: on('lv') && lv ? P.L.cd : 0, n: [lv, tr, st].filter(Boolean).length });
  };
}
if (typeof lgCardBar === 'function') {
  const f = lgCardBar;
  lgCardBar = function (m) {
    if (!enkOn() || evoOpts(m).some(o => o.ok)) return f(m);
    const P = lgPlan(m, 'all');
    if (P.n) return { i: lgI('up', 25, 2.8), t: P.lv ? tl('Level {n}', { n: P.L.to }) : P.tr ? tl('Training') : tl('Stars'), s: lgPrice(P), b: { t: tl('Grow'), a: 'lggrow', u: m.u } };
    const inP = S.party.includes(m.u);
    return { i: lgI('spark', 25, 1.9, 1), t: tl('Fully grown'), b: S.party[0] === m.u ? null : inP ? { t: tl('Make partner'), a: 'lglead', u: m.u } : { t: tl('Add to team'), a: 'lgparty', u: m.u } };
  };
}
if (typeof lgTeamRows === 'function') {
  const f = lgTeamRows;
  lgTeamRows = function () { const L = f(); if (!enkOn()) return L;
    return L.filter(r => enkCanM(r.m)).map(r => { const P = lgPlan(r.m, 'all'); return Object.assign({}, r, { to: P.lv ? P.L.to : r.m.lv, p: P.coins, tr: P.tr }); }); };
}

/* ---------- Krokene ---------- */
if (typeof LGV !== 'undefined' && LGV.team) {
  const f = LGV.team;
  /* Byttknappen ligger inne i ruta (et trykk på den går til enksw, ikke til kortet: handlingen er nærmeste data-a). */
  LGV.team = t => { const V = f(t); if (!enkOn() || !V || !V.h) return V;
    /* Linja: bare de som faktisk kan vokse (enkCanM); ingen = «Fully grown» uten knapp. */
    const G = S.party.map(monBy).filter(Boolean).filter(enkCanM);
    V.bar = G.length === 1 ? { i: lgI('up', 25, 2.8), t: tl('{n} can grow', { n: lgEsc(mName(G[0])) }), b: { t: tl('Grow'), a: 'lggrow', u: G[0].u } }
      : G.length ? { i: lgI('up', 25, 2.8), t: tl('{n} can grow', { n: G.length }), b: { t: tl('Grow'), a: 'lggrowt' } } : { i: lgI('spark', 25, 1.9, 1), t: tl('Fully grown') };
    V.h = V.h.replace(/(<button type="button" class="lg-tile lg-a[^"]*" data-a="lgmon" data-u="(\d+)" aria-label="([^",]*)[^"]*">)/g, (m0, open, u, nm) => `${open}<span class="enk-sw" data-a="enksw" data-u="${u}" role="button" aria-label="${tl('Swap {n}', { n: nm })}">${lgI('swap', 19, 2.3)}</span>`);
    return V; };
}
if (typeof LGV !== 'undefined' && LGV.growt) {
  const f = LGV.growt;
  /* Hele laget: står det noen som bare kan vokse alene (treningen mot det anbefalte), men laget ikke har noe å kjøpe (teamPlan), tar knappen ingen mynter: trykk på en. */
  LGV.growt = t => { const V = f(t); if (!enkOn() || !V || !V.bar || !V.bar.b) return V; const T = teamPlan(); if (!T.n) V.bar = { i: V.bar.i, t: V.bar.t, s: tl('Tap one to grow it') }; return V; };
}
if (typeof LGV !== 'undefined' && LGV.box) {
  const f = LGV.box;
  LGV.box = t => { const V = f(t); if (!enkOn() || t.pick == null || !V) return V;
    const out = t.pick ? monBy(t.pick) : null;
    V.h = V.h.replace(`<h2 class="lg-tit lg-a">${tl('Box')}</h2>`, `<h2 class="lg-tit lg-a">${out ? tl('Swap {n}', { n: lgEsc(mName(out)) }) : tl('Add to the team')}</h2>`);
    V.bar = Object.assign({ i: lgI('swap', 24, 2.2), t: out ? tl('Tap one to swap in') : tl('Tap one to add') }, out ? { s: `${lgEsc(mName(out))} · ${nb(pwOf(out))} ${tl('power')}` } : {});
    return V; };
}
if (typeof lgBoxList === 'function') {
  const f = lgBoxList;
  /* Box som velger viser bare de som ikke er på laget. */
  lgBoxList = function (sp) { const L = f(sp), t = typeof lgTop === 'function' && lgTop(); return enkOn() && t && t.s === 'box' && t.pick != null ? L.filter(m => !S.party.includes(m.u)) : L; };
}
if (typeof LGA !== 'undefined') {
  const fm = LGA.lgmon, fa = LGA.lgadd0;
  LGA.lgmon = el => { const t = lgTop(); if (enkOn() && t && t.s === 'box' && t.pick != null) return enkPick(t, lgM(el)); return fm(el); };
  LGA.lgadd0 = el => enkOn() && enkBox(0) ? undefined : fa(el);
}
/* Styrken i hver rute (laget, Box og velgeren): settes inn når rutene kommer i rommet, også de Box legger til når du blar eller søker (en MutationObserver). */
function enkDecor(root) {
  if (!enkOn() || !root || typeof pwOf !== 'function') return;
  /* Pila på ruta (kan vokse) bare når Grow gir noe. */
  root.querySelectorAll('.lg-tile.opp[data-u]').forEach(e => { if (!enkCanM(monBy(+e.dataset.u))) { e.classList.remove('opp'); const s = e.querySelector(':scope>u .lg-i'); if (s) s.remove(); } });
  root.querySelectorAll('.lg-bc[data-u]:not(.enk-p),.lg-tile[data-u]:not(.enk-p)').forEach(e => { const m = monBy(+e.dataset.u); e.classList.add('enk-p'); if (m) e.insertAdjacentHTML('afterbegin', `<span class="enk-pw tn" aria-label="${tl('Power')} ${nb(pwOf(m))}">${nb(pwOf(m))}</span>`); });
}
if (typeof lagOpen === 'function') { const f = lagOpen; lagOpen = function () { ENK.cur = ENK.ret; ENK.ret = null; const x = f.apply(this, arguments);
  try { if (LG.el && !ENK.mo) { ENK.mo = new MutationObserver(() => enkDecor(LG.el)); ENK.mo.observe(LG.el, { childList: true, subtree: true }); } enkDecor(LG.el); } catch (_) {}
  return x; }; }
if (typeof lgClose === 'function') {
  const f = lgClose;
  lgClose = function () { const r = ENK.cur, open = typeof lgOpenQ === 'function' && lgOpenQ(); ENK.cur = null; const x = f.apply(this, arguments);
    if (r && open) setTimeout(() => { try { r(); } catch (_) {} }, 320);   /* etter townBack (byen tegnes på nytt etter 0,21 s) */
    return x; };
}
if (typeof townMount === 'function') { const f = townMount; townMount = function () { const x = f.apply(this, arguments); try { enkBadge(); } catch (_) {} return x; }; }
if (typeof raidScreen === 'function') { const f = raidScreen; raidScreen = function () { const x = f.apply(this, arguments); try { if (S.raid) enkRaidOv({ k: 'raid' }); } catch (_) {} return x; }; }
if (typeof praidScreen === 'function') { const f = praidScreen; praidScreen = function (k) { const x = f.apply(this, arguments); try { if (typeof praidBy === 'function' && praidBy(k)) enkRaidOv({ k: 'praid', key: k }); } catch (_) {} return x; }; }
if (typeof BA !== 'undefined' && BA.bteam) { const f = BA.bteam; BA.bteam = el => enkRoomQ() ? enkTeam(() => { if (typeof ladderOpen !== 'function' || ladderOpen()) preBattle(); }) : f(el); }
if (typeof A !== 'undefined' && A.tsw) { const f = A.tsw; A.tsw = el => { if (enkOn() && typeof lgOpenQ === 'function' && lgOpenQ() && el.closest('#sheet')) { closeSheet(); if (enkBox(+el.dataset.u)) return; } return f(el); }; }

const ENKA = {
  enksw: el => { const u = +el.dataset.u; if (!enkBox(u)) { U.sw = { mode: 'swap', u }; U.swq = ''; swapSheet(); } },
  enkteam: el => { const k = el.dataset.k, u = +el.dataset.u; enkTeam(k === 'praid' ? () => { if (praidBy(u)) praidScreen(u); } : () => { if (S.raid) raidScreen(); }); },
  enkrn: el => { const L = enkRaids(); if (L.length) enkRaidGo(L[((+el.dataset.k || 0) + 1) % L.length]); }
};

/* ---------- Lista etter slippet (samlingen, huben 15.12 etter v166) ----------
   Hvert punkt har sin nøkkel: localStorage 'fokusdex.<nøkkel>' = '0' gir det gamle. Testen: dev/pw/t_enk2.js.
   1 etad: «Add to team» på et kort når laget er fullt går til laget som velger («X comes in»), og ⇄ (eller ruta) på den som går ut bytter (før: arket «Who steps out?»).
   2 rword: ett ord for raidet, rw() i game.js der tekstene står («Fight» og «Raid»).
   3 twtb: fanen heter «Town» først når byen finnes (ui.js, renderNav).
   4 rlist: «Raid 1 of 4 ▾» øverst på raidskjermen viser alle raidene i et ark, og et trykk går til det (før: › viste neste).
   5 pwpos: styrken på rutene på laget står nede til høyre i stjerneraden, så den aldri dekker figuren (før: oppe til venstre). */
const enkKey = k => { try { return localStorage.getItem('fokusdex.' + k) !== '0'; } catch (_) { return true; } };
try { document.documentElement.classList.toggle('enk-pwb', enkKey('pwpos')); } catch (_) {}
/* 1: laget som velger hvem som går ut for t.inn */
function enkInn(t, out) {
  const m = t && monBy(t.inn); if (!m || !out) return;
  if (typeof locked === 'function' && locked()) { snd('warn'); return toast(tl('Your team is locked during a run.')); }
  if (!swapParty(out.u, m.u)) return snd('warn');
  snd('ok'); toast(tl('{a} is in for {b}.', { a: mName(m), b: mName(out) })); LG.st = [{ s: 'team' }]; lgShow('fade');
}
if (typeof LGA !== 'undefined' && LGA.lgparty) {
  const f = LGA.lgparty;
  LGA.lgparty = el => { const m = lgM(el);
    if (enkOn() && enkKey('etad') && m && !S.party.includes(m.u) && S.party.length >= 6 && typeof lgOpenQ === 'function' && lgOpenQ()) { try { closeSheet(); } catch (_) {} lgGo({ s: 'team', inn: m.u }, 'fade'); return; }
    return f(el); };
}
if (typeof LGV !== 'undefined' && LGV.team) {
  const f = LGV.team;
  LGV.team = t => { const V = f(t); const m = t && t.inn && monBy(t.inn); if (!V || !m) return V;
    V.bar = { i: lgI('swap', 24, 2.2), t: tl('{n} comes in', { n: lgEsc(mName(m)) }), s: tl('Tap ⇄ on the one who goes out') }; return V; };
}
{ const fsw = ENKA.enksw; ENKA.enksw = el => { const t = typeof lgTop === 'function' && lgTop(); if (t && t.s === 'team' && t.inn) return enkInn(t, monBy(+el.dataset.u)); return fsw(el); }; }
if (typeof LGA !== 'undefined' && LGA.lgmon) { const f = LGA.lgmon; LGA.lgmon = el => { const t = lgTop(); if (t && t.s === 'team' && t.inn && S.party.includes(+el.dataset.u)) return enkInn(t, monBy(+el.dataset.u)); return f(el); }; }
/* 4: alle raidene i et ark */
function enkRaidList(cur) {
  const L = enkRaids(); if (!L.length) return;
  const row = (x, i) => { const R = x.R, V = x.k === 'raid' && typeof raidShow === 'function' ? raidShow(R) : null, nm = x.k === 'raid' ? (R.seen && V && V.n ? V.n : tl('A legendary Pokémon')) : (R.by ? tl('From {n} · one attempt', { n: R.by }) : tl('From a pack · one attempt'));
    const sub = x.k === 'raid' ? tl('attempt {n} of {m}', { n: (R.tries || 0) + 1, m: typeof raidTries === 'function' ? raidTries(R) : 1 }) : '';
    return `<button type="button" class="btn wide enk-rl${i === cur ? ' on' : ''}" data-a="enkrgo" data-k="${i}"><b>${tl('Raid')} ${i + 1}</b><span>${lgEsc(nm)}${sub ? ` · ${lgEsc(sub)}` : ''}</span></button>`; };
  openSheet(`<h2 class="h" style="margin:0">${tl('{n} raids', { n: L.length })}</h2><div class="stack">${L.map(row).join('')}</div>`);
}
{ const frn = ENKA.enkrn; ENKA.enkrn = el => enkOn() && enkKey('rlist') ? enkRaidList(+el.dataset.k || 0) : frn(el); }
ENKA.enkrgo = el => { const L = enkRaids(), x = L[+el.dataset.k || 0]; try { closeSheet(); } catch (_) {} if (x) enkRaidGo(x); };
if (typeof enkRaidOv === 'function') { const f = enkRaidOv; enkRaidOv = function (cur) { f.apply(this, arguments); if (!enkKey('rlist')) return; const b = document.querySelector('#ov .enk-rx'); if (b) b.innerHTML = b.innerHTML.replace(/ ›$/, ' ▾'); }; }
if (typeof actReg === 'function') actReg(ENKA, { lock: ['enksw'] });
try { enkBadge(); } catch (_) {}   /* byen kan alt stå (ui.js tegnet den før denne fila ble lest) */

/* Norsk (S.lang = 'no'): bare ord som ikke alt har en oversettelse. */
if (typeof LNO !== 'undefined') for (const [k, v] of Object.entries({
  'Swap {n}': 'Bytt {n}', 'Tap one to swap in': 'Trykk på en for å bytte inn', 'Tap one to add': 'Trykk på en for å sette på laget', '{a} is in for {b}.': '{a} er inne for {b}.',
  '{a} joined the team.': '{a} ble med på laget.', 'Raid {a} of {b}': 'Raid {a} av {b}', 'Next': 'Neste', 'Edit team': 'Endre laget', '1 raid': '1 raid', '{n} raids': '{n} raid',
  'Your team is locked during a run.': 'Laget er låst mens et løp pågår.', '{n} comes in': '{n} kommer inn', 'Tap ⇄ on the one who goes out': 'Trykk ⇄ på den som går ut', 'Add to the team': 'Sett på laget', 'power': 'styrke', 'Power': 'Styrke', 'Tap one to grow it': 'Trykk på en for å la den vokse'
})) if (LNO[k] == null) LNO[k] = v;
