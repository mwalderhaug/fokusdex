'use strict';
/* Fokusdex – enga (steg 7, område 4b): gresset som ett løp. Reglene står i game.js («ENGA»: engKind, engThrow, engStep, engRing); her er skjermen.
   Alle møtene som venter (opptil ENGMAX), står som tuer i enga samtidig, og det spesielle røper seg: «!» er en ny art, glitter en shiny, et gullglimt en
   rare og et lilla glimt en epic. GREPET er ett per kast: du holder på tua, en ring lukker seg, og du slipper når den er i det grønne båndet (gull = perfekt).
   Det du har fra før, fanges der og da. De store (engKind 3) åpner hele scenen som før (meet i ui.js) med et trykk, og enga kommer tilbake av seg selv.
   U.eng = { at: møtet på hver plass, chs: plassen til kjedetua (−1 = ingen), lock: plasser midt i en animasjon, busy: møter midt i et kast, hold: grepet som
   pågår { e, i, R, t0 } }. Tuene bygges én gang (engDraw) og byttes én og én (engPut), så animasjonene i de andre tuene får gå i fred. */
const ENGR = [50, 118], ENGTAP = 0.11, ENGBACK = 2000, ENGCOLS = 6;
const engBl = '<i></i><i></i><i></i><i></i>';
/* Tonen for en fangst stiger med komboen: en pentaton skala, tre oktaver opp. */
const engNote = k => 392 * Math.pow(2, (Math.min(3, Math.floor(k / 5)) * 12 + [0, 2, 4, 7, 9][k % 5]) / 12);
/* LYDEN TIL FANGSTEN (r1-funn, pakke 4, 15.12): de stigende tonene lå 18–20 dB under kastet (pakkens nageru), så selve fangsten var det svakeste i kastet.
   I den nye miksen bærer pakkens ok_lp den, og tonene ligger en oktav ned (mindre skarpe) og sterkere oppå, så komboen fortsatt stiger hørbart; uten pakken
   bærer tonene den alene. Målt gjennom appens lydgraf: fangsten ikke under kastet (rundt −35). Den gamle miksen låter som før. */
function engCatchSnd(k, zone) {
  const f = engNote(k);
  if (MIXOLD) { tone(f, 0, 0.09, 0.05, 'triangle'); tone(f * 1.5, 0.05, 0.12, 0.035, 'triangle'); if (zone === 2) tone(f * 2, 0.1, 0.14, 0.03, 'triangle'); return; }
  const pk = typeof PACK !== 'undefined' && PACK.sys && PACK.sys('ok_lp'), u = pk ? ENGCU[0] : ENGCU[1], h = f / 2;
  tone(h, 0, 0.1, 0.05 * u, 'triangle'); tone(h * 1.5, 0.05, 0.13, 0.035 * u, 'triangle'); if (zone === 2) tone(h * 2, 0.1, 0.16, 0.03 * u, 'triangle');
}
const ENGCU = [2.6, 5], ENGMU = 2;   /* løftet på tonene: [med pakkens ok_lp under, uten]; dunket i bommen */
/* Bommen: pakkens fail (ballen som spretter av, som «It broke free» i den hele scenen) med dunket under; dunket alene lå 20 dB under kastet, og på en telefonhøyttaler
   (som ikke gir noe under 300 Hz) var bommen stille. Uten pakken dunket, løftet. */
function engMissSnd() { const u = MIXOLD ? 1 : ENGMU, pk = !MIXOLD && typeof PACK !== 'undefined' && PACK.sys && PACK.sys('fail'); tone(150, 0, 0.16, 0.06 * u * (pk ? 1 : 1.5), 'triangle', 80); noise(0, 0.1, 0.04 * u * (pk ? 1 : 1.5), 900, 300); }
function engOpen() {
  encQuiet(); cancelAnimationFrame(E.raf); E.e = null; E.done = null; E.busy = false; U.rad = null;
  if (!S.pend.length) { if (U.eng && engDay().n > 0) return engEnd(); U.eng = null; closeOv(); return render(); }
  if (!(S.items[E.ball] > 0)) E.ball = bestBall();
  if (engShRoll()) save();
  const first = !U.eng; if (first) U.eng = { at: new Array(ENGMAX).fill(null), chs: -1, lock: new Set(), busy: new Set(), hold: null };
  const X = U.eng; X.hold = null; X.lock.clear(); X.busy.clear();
  engSync(); engDraw();
  if (first) sfx.rustle();
  if (!(S.tip && S.tip.engi)) setTimeout(() => { if (U.eng && $('#eg-f') && $('#sheet').hidden) engIntro(); }, first ? 450 : 0);
}
/* FORKLARINGEN (Jazz 8.12: «Må også forklare som pop up på skjermen hvordan det fungerer første gang»): tre steg, hvert med en liten animasjon.
   Kommer første gang enga åpnes, og etterpå bare fra «?» i enga. «Got it» setter S.tip.engi. */
function engIntro() {
  const C = S.chain;
  openSheet(`<h2 class="h" style="margin-top:0">${tl('The grass, as one run')}</h2>
    <div class="eint">
      <div class="eint-r"><span class="eint-a a1" aria-hidden="true"><span class="etf sg0">${engBl}</span><u class="g"></u><u class="m"></u></span><span class="sp"><b>${tl('Hold a patch, let go in the green')}</b><span class="sm">${tl('The ring closes in. Let go when it is in the green band. Gold is perfect.')}</span></span></div>
      <div class="eint-r"><span class="eint-a a2" aria-hidden="true"><b class="tn">0</b><span class="bar"><i></i></span></span><span class="sp"><b>${tl('Catch in a row')}</b><span class="sm">${tl(`A bonus patch at ${ENGSTEP[0]}, more shinies at ${ENGSTEP[1]}, a golden patch at ${ENGSTEP[2]}. A miss halves the combo.`)}</span></span></div>
      <div class="eint-r"><span class="eint-a a3" aria-hidden="true"><span class="etf new">${engBl}<b class="etf-m">!</b></span><span class="etf shy">${engBl}<b class="etf-m sp">✦</b></span></span><span class="sp"><b>${tl('New ones get the full encounter')}</b><span class="sm">${tl('Tap a patch with ! or a sparkle to meet a new species or a shiny the old way.')}</span></span></div>
    </div>
    <p class="sm tn" style="text-align:center;margin-top:4px">${tl('You set the pace. Nothing in the grass moves on without you.')}</p>
    <div class="acts"><button type="button" class="btn gold" data-a="engintro">${tl('Got it')}</button></div>`);
}
/* Plassene: hvert møte som synes, beholder plassen sin så lenge enga står. Gir plassene som fikk en ny tue. */
function engSync() {
  const X = U.eng, wantCh = !!(S.chain && chainFuel() && !S.pend.some(e => e.ch != null)), vis = S.pend.slice(0, ENGMAX - (wantCh ? 1 : 0)), put = [];
  for (let i = 0; i < ENGMAX; i++) { const e = X.at[i]; if (e && !vis.includes(e) && !X.lock.has(i)) X.at[i] = null; }
  if (!wantCh || (X.chs >= 0 && X.at[X.chs])) X.chs = -1;
  const free = []; for (let i = 0; i < ENGMAX; i++) if (!X.at[i] && !X.lock.has(i) && i !== X.chs) free.push(i);
  const take = () => free.splice(rnd(free.length), 1)[0];
  for (const e of vis) if (!X.at.includes(e) && free.length) { const i = take(); X.at[i] = e; put.push(i); if (typeof preSpr === 'function') preSpr(e.id, { sh: e.sh, ani: 1 }); }
  if (wantCh && X.chs < 0 && free.length) { X.chs = take(); put.push(X.chs); }
  return put;
}
/* Hva en tue røper: klassen (utseendet) og teksten for skjermlesere. Hvem det er, vises aldri før du møter den. */
function engLook(e) {
  const k = engKind(e);
  if (e.bn === 'g') return ['gold', 'The golden patch'];
  if (e.bn === 'b') return ['bonus', 'The bonus patch'];
  if (e.sh) return ['shy', 'A patch with a sparkle: a shiny'];
  if (k === 3) return isLeg(e.id) || e.myst ? ['leg', 'A patch with something big in it'] : !S.caught[e.id] ? ['new', 'A patch with a new species'] : ['star', 'A patch with a prize in it'];
  return k === 2 ? ['epic', 'A patch with a purple glint: an epic'] : k === 1 ? ['rare', 'A patch with a gold glint: a rare'] : ['', 'A moving patch'];
}
function engTuft(i, cls) {
  const X = U.eng, e = X.at[i], C = S.chain, pos = `data-i="${i}" style="grid-column:${i % ENGCOLS + 1};grid-row:${Math.floor(i / ENGCOLS) + 1};--jx:${(i * 37) % 11 - 5}px;--jy:${(i * 53) % 9 - 4}px;--dl:${((i * 29) % 10) / 10}s"`;
  if (i === X.chs && C) return `<button type="button" class="etf ch sg${C.sg || 0}${cls ? ' ' + cls : ''}" data-a="etuft" ${pos} aria-label="The patch that moves like your chain">${engBl}<b class="etf-n tn">${C.n}</b></button>`;
  if (!e) return `<span class="etf off${cls ? ' ' + cls : ''}" ${pos} aria-hidden="true">${engBl}</span>`;
  const [lk, lab] = engLook(e), k = engKind(e), ch = e.ch != null && C, tr = k === 2 && e.tr < encTr(e) ? `<span class="etf-tr" aria-hidden="true">${'<u></u>'.repeat(Math.max(0, e.tr))}</span>` : '';
  const mark = lk === 'new' ? '<b class="etf-m">!</b>' : lk === 'shy' ? '<b class="etf-m sp">✦</b>' : lk === 'leg' ? '<b class="etf-m">?</b>' : lk === 'bonus' || lk === 'gold' || lk === 'star' ? '<b class="etf-m">★</b>' : ch ? `<b class="etf-n tn">${C.n}</b>` : '';
  return `<button type="button" class="etf k${k}${lk ? ' ' + lk : ''}${ch ? ' ch sg' + (C.sg || 0) : ' sg' + (i % 3)}${cls ? ' ' + cls : ''}" data-a="etuft" ${pos} aria-label="${lab}${k === 3 ? '. Tap to meet it' : '. Hold, and let go in the green'}">${engBl}${mark}${tr}</button>`;
}
const engEl = i => { const f = $('#eg-f'); return f ? f.querySelector(`.etf[data-i="${i}"]`) : null; };
function engPut(i, cls) { const el = engEl(i); if (el) el.outerHTML = engTuft(i, cls); }
/* Kjedelinja over enga: kjeden bygges bare i kjedetua, og bare en bom der bryter den. */
function engChainRow() {
  const C = S.chain; if (!C || C.n < 2) return '';
  const on = U.eng && (U.eng.chs >= 0 || S.pend.some(e => e.ch != null));
  return `<div class="rchn echn2"><span class="rtf sg${C.sg || 0} mini" aria-hidden="true">${engBl}</span><span class="sp"><b>Chain ${C.n} · ${esc(D(C.id)[0])}</b><span class="sm tn">${on ? `the next one is shiny 1 in ${Math.max(1, Math.round(1 / chainOdds(C.n)))}` : tl('Resting: it needs a waiting encounter as common as itself.')}</span></span>${spr(C.id, { s: '40px' })}</div>`;
}
function engBalls() {
  if (!BALLS.some(k => S.items[k] > 0)) return `<p class="sm" style="text-align:center">You are out of balls. Buy more in the shop and the grass will wait here.</p><div class="acts"><button type="button" class="btn pri" data-a="toshop">To the shop</button></div>`;
  return `<div class="balls">${BALLS.filter(k => S.items[k] > 0 || k === 'poke' || k === 'great' || k === 'ultra').map(k => `<button type="button" data-a="eball" data-k="${k}" aria-pressed="${E.ball === k}" aria-label="${SHOP[k].n}"${S.items[k] > 0 ? '' : ' disabled'}>${ballEl(k, '28px')}<span class="tn">${S.items[k]}</span></button>`).join('')}</div>`;
}
const engLeft = () => `${S.pend.length} left`;
function engDraw() {
  const X = U.eng, G = engDay(), tufts = Array.from({ length: ENGMAX }, (_, i) => engTuft(i)).join('');
  const marks = ENGSTEP.map((n, j) => `<i class="m${G.m & (1 << j) ? ' on' : ''}" style="left:${n / ENGSTEP[2] * 100}%" title="Combo ${n}: ${['a bonus patch', 'shiny odds ×3 today', 'a golden patch'][j]}">${['＋', '✦', '★'][j]}</i>`).join('');
  ov(`<div class="row" style="justify-content:space-between"><button type="button" class="btn sm2" data-a="elater">Save for later</button><span class="row" style="gap:8px"><span class="pill tn" id="eg-left">${engLeft()}</span><button type="button" class="btn sm2 engq" data-a="engq" aria-label="How the grass works">?</button></span></div>
    <div id="eg-chn">${engChainRow()}</div>
    <div class="eng-field" id="eg-f">${tufts}<div class="ering" id="eg-ring" hidden><span class="ering-g" id="eg-rg"></span><span class="ering-a" id="eg-ra"></span><span class="ering-m" id="eg-rm"></span></div><div class="eng-fx" id="eg-fx" aria-hidden="true"></div><div class="eng-ban" id="eg-ban" role="status" aria-live="polite"></div></div>
    <div class="ecombo"><div class="ecombo-n" id="eg-kw"><b class="tn" id="eg-k">${G.k}</b><span class="sm">combo</span></div><div class="ecombo-bar" role="img" aria-label="Combo ${G.k}. Marks at ${ENGSTEP.join(', ')}."><span class="f" id="eg-bar" style="width:${Math.min(100, G.k / ENGSTEP[2] * 100)}%"></span>${marks}</div><div class="epotx" title="Shared XP: pour it into anyone from their card"><span class="sm">Shared XP</span><b class="tn" id="eg-x">${nb(fxp())}</b></div></div>
    <p class="sm tn eng-how" id="eg-how">${tl('Hold a patch and let go when the ring is in the green. A tap opens the marked ones.')}</p>
    <div id="eg-b" style="display:flex;flex-direction:column;gap:12px">${engBalls()}</div>`, 'tint eng', 'var(--r1)');
}
function engHud(bump) {
  const G = engDay(), k = $('#eg-k'); if (!k) return;
  k.textContent = G.k; $('#eg-bar').style.width = Math.min(100, G.k / ENGSTEP[2] * 100) + '%'; $('#eg-left').textContent = engLeft(); $('#eg-x').textContent = nb(fxp());
  document.querySelectorAll('.ecombo-bar .m').forEach((m, j) => m.classList.toggle('on', !!(G.m & (1 << j))));
  const w = $('#eg-kw'); if (bump && w) { w.classList.remove('up', 'brk'); void w.offsetWidth; w.classList.add(bump); }
  const b = $('#eg-b'); if (b) b.innerHTML = engBalls();
  const c = $('#eg-chn'); if (c) c.innerHTML = engChainRow();
}
/* Midten av en tue, i enga sine egne piksler. */
function engXY(i) { const f = $('#eg-f'), el = engEl(i); if (!f || !el) return [0, 0]; const a = f.getBoundingClientRect(), b = el.getBoundingClientRect(); return [b.left - a.left + b.width / 2, b.top - a.top + b.height / 2]; }
/* ---------- Grepet: hold og slipp ---------- */
function engDown(el) {
  const X = U.eng; if (!X || X.hold || !el || el.disabled) return false;
  const i = +el.dataset.i; let e = X.at[i];
  if (i === X.chs) {
    /* Kjedetua: møtet lages nå og bruker opp et av dem som venter (chainEnter). Tua under fingeren byttes ikke ut, så grepet lever videre. */
    const fuel = chainFuel(); e = chainEnter(); if (!e) { X.chs = -1; engPut(i); return false; }
    const fi = X.at.indexOf(fuel); if (fi >= 0) { X.at[fi] = null; engPut(fi, 'gone'); }
    X.at[i] = e; X.chs = -1; engHud();
    if (engKind(e) === 3) { el.classList.add('shy'); shinyFx(el, {}); buzz([30, 40, 30]); setTimeout(() => { if (U.eng === X && S.pend.includes(e) && !$('#e-stage')) meet(e); }, 450); return false; }
  }
  if (!e || X.busy.has(e) || engKind(e) === 3 || !S.pend.includes(e)) return false;
  if (!(S.items[E.ball] > 0)) { E.ball = bestBall(); engHud(); if (!(S.items[E.ball] > 0)) return false; }
  const R = engRing(e, E.ball, engDay().k), ring = $('#eg-ring'), [x, y] = engXY(i), d = ENGR[1] - ENGR[0], put = (n, w) => { const q = $(n), o = ENGR[0] + w * d / 2; q.style.width = q.style.height = 2 * o + 'px'; q.style.borderWidth = Math.min(o, w * d) + 'px'; };
  X.hold = { e, i, R, t0: performance.now(), el, raf: 0 };
  put('#eg-rg', R.g); put('#eg-ra', R.au);
  ring.style.left = x + 'px'; ring.style.top = y + 'px'; ring.hidden = false; el.classList.add('hold');
  noise(0, Math.min(0.5, R.T), 0.012, 1400, 4200);
  engTick(); return true;
}
function engTick() {
  const X = U.eng, Hd = X && X.hold, m = $('#eg-rm'); if (!Hd || !m) return;
  const s = (performance.now() - Hd.t0) / 1000, d = ENGR[1] - ENGR[0], r = Math.max(4, ENGR[1] - d * engRingU(Hd.R, s)), z = engRingZone(Hd.R, s);
  m.style.width = m.style.height = 2 * r + 'px'; m.className = 'ering-m z' + z;
  if (Hd.R.drift) { const c = (ENGR[1] - d * engRingC(Hd.R, s)) / ENGR[0]; $('#eg-rg').style.transform = $('#eg-ra').style.transform = `translate(-50%,-50%) scale(${c.toFixed(3)})`; }
  Hd.raf = requestAnimationFrame(engTick);
}
function engDrop() { const X = U.eng, Hd = X && X.hold; if (!Hd) return null; cancelAnimationFrame(Hd.raf); X.hold = null; const ring = $('#eg-ring'); if (ring) { ring.hidden = true; $('#eg-rg').style.transform = $('#eg-ra').style.transform = ''; } if (Hd.el) Hd.el.classList.remove('hold'); return Hd; }
function engUp() {
  const Hd = engDrop(), X = U.eng; if (!Hd) return;
  const s = (performance.now() - Hd.t0) / 1000, e = Hd.e;
  /* Et kort trykk er ikke et kast: ingen ball brukt, og komboen står. */
  if (s < ENGTAP) { const h = $('#eg-how'); if (h) { h.classList.remove('nudge'); void h.offsetWidth; h.classList.add('nudge'); } return; }
  if (!S.pend.includes(e)) return;
  const zone = engRingZone(Hd.R, s), ball = E.ball, r = engThrow(e, ball, zone); if (!r) return engHud();
  engFx(Hd.i, e, r, zone, ball);
}
/* ---------- Det kastet viser ---------- */
function engFlash(i, html, cls, ms) {
  const fx = $('#eg-fx'), f = $('#eg-f'); if (!fx || !f) return null;
  const [x, y] = engXY(i), el = document.createElement('span'); el.className = 'epop ' + (cls || ''); el.innerHTML = html;
  el.style.top = Math.max(cls === 'bad' ? 46 : 88, y) + 'px'; fx.appendChild(el);
  /* Boblen holdes inne i enga etter sin egen bredde (r1-funn, pakke 4: «+10 coins» gjør den bredere; før et fast mål på 52 px). */
  const w = Math.max(52, Math.ceil(el.offsetWidth / 2) + 4); el.style.left = Math.max(w, Math.min(f.clientWidth - w, x)) + 'px'; setTimeout(() => el.remove(), ms || 1000); return el;
}
function engFx(i, e, r, zone, ball) {
  const X = U.eng, fx = $('#eg-fx'), f = $('#eg-f'); if (!fx || !f) return;
  const [x, y] = engXY(i), hit = zone > 0, T0 = 170;
  X.busy.add(e); X.lock.add(i); sfx.thr(); buzz(15);
  /* Ballen flyr fra bunnen av enga til tua. */
  const b = document.createElement('span'); b.className = 'eball'; b.innerHTML = ballEl(ball, '26px'); b.style.left = x + 'px'; b.style.top = y + 'px'; fx.appendChild(b);
  const from = `translate(${(f.clientWidth / 2 - x).toFixed(0)}px,${(f.clientHeight - y + 40).toFixed(0)}px) scale(1.5)`;
  try { b.animate([{ transform: from, opacity: 0.9 }, { transform: 'translate(0,0) scale(.8)', opacity: 1 }], { duration: T0, easing: 'cubic-bezier(.3,0,.5,1)', fill: 'both' }); } catch (_) {}
  /* Komboen følger kastet, så telleren svarer med en gang. */
  engHud(hit ? 'up' : r.k0 > 0 ? 'brk' : '');
  const done = () => { b.remove(); X.busy.delete(e); X.lock.delete(i); if (U.eng !== X || !$('#eg-f')) return; if (!S.pend.includes(e)) X.at[i] = null; engPut(i); engSync().forEach(j => { if (j !== i) engPut(j, 'in'); else engPut(j, 'in'); }); engHud(); engAfter(r); };
  const el = () => engEl(i);
  const got = () => {
    const t = el(); if (t) t.classList.add('pop'); b.remove();
    const st = r.mon ? bornStars(r.mon) : 0;
    engFlash(i, `${spr(e.id, { s: '60px', sh: e.sh, ani: 1 })}<b>${esc(D(e.id)[0])}</b><i class="tn">+${nb(r.xp)} XP${r.bonus.c ? ` · +${nb(r.bonus.c)} ${r.bonus.c === 1 ? 'coin' : 'coins'}` : ''}</i>${zone === 2 ? '<u>Perfect</u>' : ''}${st >= 4 ? `<u class="st">${'★'.repeat(st)}</u>` : ''}`, `r${e.t} got`, 1150);
    engCatchSnd(r.k, zone);
    if (e.t >= 2) setTimeout(() => sfx.chip(), 140);
    buzz(zone === 2 ? [20, 30, 40] : 25);
    if (r.chain && r.chain.egg >= 0) toast(`${D(e.id)[0]} knows ${MOVES[r.chain.egg][0]}.`);
    if (r.step) { engStepFx(r.step); r.stepped = 1; engSync().forEach(j => engPut(j, 'in')); }
    setTimeout(done, 520);
  };
  const miss = () => {
    const t = el(); if (t) { t.classList.remove('miss'); void t.offsetWidth; t.classList.add('miss'); }
    try { b.animate([{ transform: 'translate(0,0) scale(.8)', opacity: 1 }, { transform: `translate(${x < f.clientWidth / 2 ? 46 : -46}px,-52px) scale(.7)`, opacity: 1, offset: 0.5 }, { transform: `translate(${x < f.clientWidth / 2 ? 80 : -80}px,40px) scale(.6)`, opacity: 0 }], { duration: 420, easing: 'ease-out', fill: 'both' }); } catch (_) {}
    engMissSnd(); buzz([40, 30, 40]);
    engFlash(i, `<b>${r.k0 >= 2 ? `Combo ${r.k0} → ${r.k}` : 'Missed'}</b>`, 'bad', 800);
    if (r.chb) toast(`Your chain of ${r.chb} ended.`);
    setTimeout(done, 430);
  };
  setTimeout(() => {
    if (U.eng !== X || !$('#eg-f')) { X.busy.delete(e); X.lock.delete(i); return; }
    if (r.kind < 2) return r.ok ? got() : miss();
    /* En epic du har: ballen ligger i tua og vingler, og terningen avgjør som før. */
    const wobs = r.crit ? 1 : r.ok ? 2 : 1 + (Math.random() < r.p ? 1 : 0), t = el(); let n = 0;
    if (!hit) { tone(150, 0, 0.12, 0.05, 'triangle', 80); if (r.k0 >= 2) engFlash(i, `<b>Combo ${r.k0} → ${r.k}</b>`, 'bad', 800); }
    if (t) t.classList.add('held');
    const step = () => {
      if (U.eng !== X || !$('#eg-f')) { X.busy.delete(e); X.lock.delete(i); return; }
      if (n < wobs) { b.classList.remove('wob'); void b.offsetWidth; b.classList.add('wob'); sfx.wob(n); buzz(15); n++; return setTimeout(step, 340); }
      if (r.ok) return got();
      b.remove(); if (r.fled) sfx.flee(); else sfx.fail();
      engFlash(i, `<b>${r.fled ? (r.chb ? `It ran away, and your chain of ${r.chb} ended` : 'It ran away') : `It broke free · ${e.tr} left`}</b>`, 'bad', 900);
      setTimeout(done, 300);
    };
    step();
  }, T0);
}
/* Etter et kast: trinnene sitt øyeblikk, tomt for baller, og sluttkortet når enga er tom. */
function engAfter(r) {
  const X = U.eng; if (!X) return;
  if (r && r.step && !r.stepped) { engStepFx(r.step); engSync().forEach(j => engPut(j, 'in')); }
  if (!S.pend.length && !X.busy.size) setTimeout(() => { if (U.eng === X && !S.pend.length && $('#eg-f')) engEnd(); }, r && r.step ? 1500 : 650);
}
function engStepFx(step) {
  const ban = $('#eg-ban'), f = $('#eg-f'); if (!ban || !f) return;
  const l = []; if (step & 1) l.push([`Combo ${ENGSTEP[0]}`, 'A bonus patch appeared.']); if (step & 2) l.push([`Combo ${ENGSTEP[1]}`, 'Shiny odds ×3 for the rest of today.']); if (step & 4) l.push([`Combo ${ENGSTEP[2]}`, 'A golden patch appeared.']);
  ban.innerHTML = l.map(x => `<div class="eban${step & 4 ? ' g' : step & 2 ? ' s' : ''}"><b>${x[0]}</b><span>${x[1]}</span></div>`).join('');
  setTimeout(() => { if (ban.isConnected) ban.innerHTML = ''; }, 2300);
  sfx.found(); setTimeout(() => sfx.ok(), 180); buzz([40, 40, 40, 40, 120]);
  if (step & 2) { f.classList.remove('glit'); void f.offsetWidth; f.classList.add('glit'); if (sfx.shiny) setTimeout(() => sfx.shiny(), 350); for (let i = 0; i < ENGMAX; i++) { const e = U.eng.at[i]; if (e && e.sh && !U.eng.lock.has(i)) { const el = engEl(i); if (el && !el.classList.contains('shy')) engPut(i, 'in'); } } }
  engHud();
}
/* Sluttkortet: det løpet ga i dag, og potten rett til laget. */
function engEnd() {
  const G = engDay(), p = S.party.map(monBy).filter(Boolean), st = ['a bonus patch', 'shiny odds ×3', 'a golden patch'].filter((_, j) => G.m & (1 << j));
  U.eng = null;
  ov(`<div class="mid eend"><div><p class="mut">${tl('The grass is quiet.')}</p><h1 class="big eend-h"><b class="tn">${G.n}</b> caught</h1>
    <p class="eend-l">best combo <b class="tn">${G.kb}</b> · <b class="tn">+${nb(G.x || 0)}</b> shared XP</p>${st.length ? `<p class="sm tn" style="margin-top:6px">Today's combo gave ${st.join(', ')}.</p>` : ''}</div>
    <div class="card stack eend-pot"><div class="row" style="justify-content:space-between"><b>Shared XP</b><b class="tn" id="eend-x">${nb(fxp())}</b></div><p class="sm">${tl('Pour it into anyone in your box from their card.')}</p>
    <div class="eend-team">${p.map(m => `<button type="button" data-a="mon" data-u="${m.u}" aria-label="${esc(D(m.id)[0])}, level ${m.lv}">${spr(m.id, { s: '44px', sh: m.sh, mega: m.mega })}<span class="tn sm">Lv ${m.lv}</span></button>`).join('')}</div></div></div>
    <div class="acts"><button type="button" class="btn pri" data-a="home">Done</button></div>`, 'tint', 'var(--r1)');
  sfx.ok(); buzz([40, 40, 120]);
}
/* Hele scenen er ferdig (fanget eller borte): enga kommer tilbake av seg selv etter ENGBACK ms, eller med knappen. Kalles fra doThrow i ui.js. */
function engBack(e, ok) {
  const ctl = $('#e-ctl'); if (!ctl) return;
  ctl.innerHTML = `<div class="acts"><button type="button" class="btn gold" data-a="hunt">${S.pend.length ? `Back to the grass · ${S.pend.length} left` : 'Finish'}</button></div>`;
}
/* POTTEN PÅ KORTET (monSheet i ui.js, under Rare Candy): «+1 level» og «Pour all». Reglene: fxpPour i game.js. Raden vises når enga er i bruk eller potten har noe. */
function fxpRow(m) {
  const pot = fxp(); if (!pot && !engOn()) return '';
  const cap = capOf(m), need = fxpNeed(m), all = fxpNeed(m, true), lock = cap || !pot;
  return `<div class="crow cnd fxr"><span class="ic fxi" aria-hidden="true">XP</span><span class="sp"><b>Shared XP</b><small class="tn">${cap ? `Lv ${m.lv} is ${m.lv >= 100 ? 'the top' : 'your cap'}` : pot ? `${nb(pot)} · ${nb(need)} to Lv ${m.lv + 1}` : 'Empty · catches fill it'}</small></span><button type="button" class="btn sm2" data-a="fxpour" data-u="${m.u}"${lock ? ' disabled' : ''}>${pot >= need || lock ? '+1 level' : `+${nb(pot)} XP`}</button><button type="button" class="btn sm2" data-a="fxpour" data-u="${m.u}" data-all="1"${lock || pot <= need || all <= need ? ' disabled' : ''}>Pour all</button></div>`;
}
actReg({
  fxpour: el => { const m = monBy(+el.dataset.u), r = m ? fxpPour(m, el.dataset.all === '1') : null; if (!r) return; sfx.coin(); buzz(20); if ($('#ov').hidden) render(); const x = $('#eend-x'); if (x) x.textContent = nb(fxp()); monSheet(m, 1); toast(`${mName(m)}: +${nb(r.x)} XP${r.l1 > r.l0 ? `, Lv ${r.l0} → ${r.l1}` : ''}.`); },
  /* Tuene: de store åpnes med et trykk. De andre fanges med grepet (pekerne under), så et klikk gjør ingenting der. */
  etuft: el => { const X = U.eng, i = +el.dataset.i, e = X && X.at[i]; if (!e || X.hold || X.busy.has(e) || !S.pend.includes(e) || engKind(e) !== 3) return;
    X.busy.add(e); X.lock.add(i); el.classList.add('peek'); buzz([20, 40, 20]); sfx.found();
    const [lk] = engLook(e), say = e.sh ? 'Shiny!' : lk === 'gold' ? 'Golden patch!' : lk === 'bonus' ? 'Bonus patch!' : lk === 'new' ? 'New species!' : isLeg(e.id) || e.myst ? 'Something big…' : 'A prize!';
    engFlash(i, `<b>${tl(say)}</b>`, 'big', 900); if (e.sh) shinyFx(el, { quiet: 1 });
    setTimeout(() => { X.busy.delete(e); X.lock.delete(i); if (U.eng === X && S.pend.includes(e) && $('#eg-f')) meet(e); }, 650); },
  engintro: () => { (S.tip || (S.tip = {})).engi = 1; save(true); closeSheet(); },
  engq: () => engIntro(),
  eball: el => { E.ball = el.dataset.k; engHud(); sfx.tap && sfx.tap(); },
  elater: () => { const k = engDay().k; engDrop(); U.eng = null; closeOv(); render(); if (k >= 3) toast(`Your combo of ${k} stays until midnight.`); }
}, { own: ['etuft', 'eball', 'fxpour', 'engintro'], lock: ['fxpour'] });
/* Pekerne: trykk og hold starter ringen, slipp kaster. Mus, finger og penn går samme vei. Tastaturet: hold mellomrom eller Enter på en tue. */
document.addEventListener('pointerdown', ev => { if (!U.eng || ev.button > 0) return; const el = ev.target.closest && ev.target.closest('button.etf'); if (el && engDown(el)) ev.preventDefault(); });
document.addEventListener('pointerup', () => { if (U.eng && U.eng.hold) engUp(); });
document.addEventListener('pointercancel', () => { if (U.eng && U.eng.hold) engDrop(); });
document.addEventListener('contextmenu', ev => { if (U.eng && ev.target.closest && ev.target.closest('.eng-field')) ev.preventDefault(); });
document.addEventListener('keydown', ev => { if (!U.eng || ev.repeat || (ev.key !== ' ' && ev.key !== 'Enter')) return; const el = ev.target.closest && ev.target.closest('button.etf'); if (el && engDown(el)) { U.eng.hold.key = 1; ev.preventDefault(); } });
document.addEventListener('keyup', ev => { if (U.eng && U.eng.hold && U.eng.hold.key && (ev.key === ' ' || ev.key === 'Enter')) { ev.preventDefault(); engUp(); } });
