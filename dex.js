'use strict';
/* Fokusdex – DEX-ROMMET: boka i biblioteket (v2-layout, del 2; Opus 15.12, etter Fable sin skisse 20 og LAYOUT_V2.md: «Dex (20): som Jazz likte»).
   Jazz 15.12: «Likte pokedex, det var tøft». Om kvelden går DEX i byen inn i et eget rom: hyllene med bøker, plankene, stearinlysene og boka i grønt skinn.
   Bokmerkene er regionene og Shiny, siden viser artene tre i bredden (fanget: figuren og stjernene; sett: silhuetten; ikke sett: «?»), og linja nederst slår
   ruten for regionen på (Track).
   NØKKELEN dexOn(): byen er på (townOn) og localStorage 'fokusdex.dex2' !== '0' (på som standard; ?dex2=0 slår av). Av: DEX i byen går til Dex-fanen som før.
   ROMMET: townRoom('dex', { open: dexOpen, btn }) fra town.js, brukt som den er. Et eget lag #dxrom i body (fixed, z-index 30: over byen, under #ov, arkene og
   toasten), uten faner. Inn: laget toner inn (0,25 s) og boka stiger 10 px. Ut: ‹ toner laget ut (0,2 s) og kaller townBack() i det det starter. Ingen render()
   av #main mens rommet står: bokmerkene, Track og siden tegner bare sitt eget, og et trykk på en art åpner specSheet som før (data-a="spec").
   MALINGEN: bibliotek() fra skissene (mock/penn.js) med townKit som pensel (likt i Safari), i to lerreter: biblioteket og boka, så boka kan stige for seg selv.
   Males én gang per økt (DPR høyst 2), helst alt når panelet til DEX vises (dxWarm), og gjenbrukes; aldri på nytt ved bokmerkebytte. DXR.ms = tida det tok.
   FIGURENE OG STJERNENE: figEl, figPre, strsEl og figOn fra del 3 (fig.js) når de finnes (typeof-vern). Reserven: spr() nederst i en boks på 84 × 70, og enkle ★.
   Notatet: dev/steg7/v2/lay/del2.md (privat). Testen: dev/pw/t_dex2.js. */

/* ---------- Nøkkelen ---------- */
let DEXK = 1; try { DEXK = (typeof localStorage === 'undefined' || localStorage.getItem('fokusdex.dex2') !== '0') && !(typeof location !== 'undefined' && /[?&]dex2=0(&|$)/.test(location.search || '')) ? 1 : 0; } catch (_) {}
const dexOn = () => !!DEXK && typeof townOn === 'function' && townOn();

/* ---------- Tilstanden ---------- */
/* el = laget, out = det toner ut, r = bokmerket (1–5, 6 = Shiny), pv = siden som står, cvA/cvB = lerretene (biblioteket, boka), ms = malingen i millisekunder,
   np = antall malinger i økta, pre = figPre per region, sy = hvor siden sto per region, k = skaleringen, tyAll = alle arter per type (1–649). */
const DXR = { el: null, out: 0, r: 0, pv: null, cvA: null, cvB: null, ms: 0, np: 0, pre: {}, sy: {}, k: 1, wt: 0, tyAll: null, init: 0 };
const DXW = 390, DXH = 844, DXBOX = [0, 140, 390, 784];   /* boka males i sitt eget lerret: fra over skinnet til under skyggen */
const DXC = [null, '#8e3b34', '#8a6a24', '#2f6b4a', '#34568f', '#5b3f86'];   /* bokmerkene: Kanto, Johto, Hoenn, Sinnoh, Unova */
const DXPZ = { glint: 'Glint', gleam: 'Gleam', prism: 'Prism', crown: 'Crown' };   /* premiene, kort på merkene */
const DXIC = { bok: 'M12 6.5C9.5 4.7 6.5 4.5 4 5v13c2.5-.5 5.5-.3 8 1.5 2.5-1.8 5.5-2 8-1.5V5c-2.5-.5-5.5-.3-8 1.5zM12 6.5v13', lock: 'M7.5 11V8.2a4.5 4.5 0 0 1 9 0V11M6 11h12v9.5H6z',
  shy: 'M12 2.8c.8 4.9 3.2 7.1 8.6 8.2-5.4 1.1-7.8 3.3-8.6 8.2-.8-4.9-3.2-7.1-8.6-8.2 5.4-1.1 7.8-3.3 8.6-8.2z', back: 'M15 5l-7 7 7 7' };
const dxSvg = (k, s = 24, w = 2) => `<svg viewBox="0 0 24 24" width="${s}" height="${s}" fill="${k === 'shy' ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="${k === 'shy' ? 0 : w}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${DXIC[k]}"/></svg>`;
const dxCalm = () => { try { return matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (_) { return false; } };
const dxShy = () => typeof pgOn === 'function' && !!pgOn();   /* Shiny-bokmerket følger premiene (pg), som fanen i dag */
const dxEsc = s => typeof esc === 'function' ? esc(s) : String(s);
const dxSnd = k => { try { if (typeof sfx !== 'undefined' && sfx[k]) sfx[k](); } catch (_) {} };
const dxFigOk = () => typeof figEl === 'function' && (typeof figOn !== 'function' || !!figOn());

/* ---------- Malingen: bibliotek() i mock/penn.js, med townKit som pensel ----------
   Biblioteket og boka trekker fra samme tilfeldighet ('bibliotek', som skissen), i samme rekkefølge, så bildet blir likt skissen. Lyset over alt (gløden,
   mørket nederst og vignetten) legges i begge lerretene; i boka bare over boka (source-atop), så de to lerretene over hverandre blir ett bilde. */
function dxBord(k, r, n, x, y, w, h, c, o = {}) {   /* en planke (bord i pensel()): lys kant øverst, årer og kvist */
  const { g, lin, line, ell } = k, v = o.v;
  g.save(); g.beginPath(); g.roundRect(x, y, w, h, o.R ?? 1.5); g.clip();
  g.fillStyle = v ? lin(x, 0, x + w, 0, [0, c[0]], [0.3, c[1]], [1, c[2]]) : lin(0, y, 0, y + h, [0, c[0]], [0.3, c[1]], [1, c[2]]); g.fillRect(x, y, w, h);
  const t = (r() - 0.5) * 0.16; g.fillStyle = t > 0 ? `rgba(255,210,160,${t})` : `rgba(10,4,0,${-t * 1.6})`; g.fillRect(x, y, w, h);
  const N = Math.max(2, Math.round((v ? w : h) / 5)), q = r() * 90;
  for (let i = 0; i < N; i++) {
    const a = (i + 0.5 + (r() - 0.5) * 0.7) / N, p = [];
    for (let s = 0; s <= (v ? h : w); s += 8) { const d = (n(s * 0.018 + q + i * 3.1, 2) - 0.5) * (v ? w : h) * 0.22; p.push(v ? [x + w * a + d, y + s] : [x + s, y + h * a + d]); }
    line(p, `rgba(20,8,2,${0.1 + r() * 0.16})`, 0.5 + r() * 0.7);
  }
  if (r() < (o.kvist ?? 0.35)) { const kx = x + 14 + r() * Math.max(1, w - 28), ky = y + h * (0.35 + r() * 0.3); ell(kx, ky, 3.4, 2.1, 'rgba(34,14,4,.5)'); ell(kx, ky, 1.7, 1, 'rgba(14,5,1,.55)'); }
  g.fillStyle = 'rgba(255,220,180,.16)'; v ? g.fillRect(x, y, 0.9, h) : g.fillRect(x, y, w, 0.9); g.fillStyle = 'rgba(10,4,0,.5)'; v ? g.fillRect(x + w - 1.1, y, 1.1, h) : g.fillRect(x, y + h - 1.2, w, 1.2);
  g.restore();
}
function dxStearin(k, x, y, h = 12) {   /* et stearinlys med flammen og gløden */
  const { box, lin, ell, glow } = k;
  box(x - 2.4, y - h, 4.8, h, lin(x - 2, 0, x + 3, 0, [0, '#fff3da'], [1, '#c8a987']), 1); ell(x, y - h - 4, 1.7, 4, '#ffd678'); ell(x, y - h - 3, 0.9, 2.2, '#fff8e0'); glow(x, y - h - 4, 30, '#ffb35c', 0.75);
}
function dxLib(k, r, n) {   /* biblioteket: to hyller med bøker, plankene og stearinlysene */
  const { g, A, lin, box, glow, W, H } = k;
  g.fillStyle = '#1a100c'; g.fillRect(0, 0, W, H);
  for (const [a, b] of [[-20, 58], [66, 128]]) {
    for (let x = -4; x < W;) {
      const w = 8 + r() * 12, h = (b - a) * (0.66 + r() * 0.26), c = ['#7a2e30', '#2e5a48', '#2d4a7a', '#8a6a2a', '#5a3a6a', '#8c5a34', '#3b6a74'][(r() * 7) | 0];
      box(x, b - h, w - 1, h, lin(x, 0, x + w, 0, [0, A(c, 1)], [0.35, A(c, 0.85)], [1, '#140c0a']), 1.2);
      if (w > 10) { box(x + 1, b - h + 6, w - 3, 2, 'rgba(240,200,120,.55)'); box(x + 1, b - 12, w - 3, 1.6, 'rgba(240,200,120,.4)'); }
      x += w;
    }
    dxBord(k, r, n, -4, b, 400, 8, ['#8a5c38', '#5e3b22', '#2c190e'], { R: 1 });
  }
  g.fillStyle = lin(0, 0, 0, 150, [0, 'rgba(8,4,8,.8)'], [1, 'rgba(8,4,8,.3)']); g.fillRect(0, 0, W, 150);
  for (let y = 136; y < H; y += 46) dxBord(k, r, n, -10, y, 420, 46, ['#7a4e2e', '#5f3a21', '#3a2213'], { R: 1 });
  glow(372, 130, 260, '#ff9a42', 0.34); dxStearin(k, 364, 138, 20); dxStearin(k, 350, 138, 12);
}
function dxBook(k, r) {   /* boka: skyggen, skinnet med gullkanten, sidekantene og pergamentsiden med flekkene */
  const { g, lin, box, ell, myk } = k;
  myk(12, () => box(8, 168, 378, 572, 'rgba(6,2,3,.8)', 16));
  box(5, 156, 380, 582, lin(5, 156, 385, 738, [0, '#2f5a4a'], [0.5, '#1d3d33'], [1, '#0f231e']), 14);
  g.strokeStyle = 'rgba(230,190,110,.55)'; g.lineWidth = 1.4; g.beginPath(); g.roundRect(9.5, 160.5, 371, 573, 11); g.stroke();
  for (let i = 5; i >= 0; i--) box(14 + i * 0.4, 164 + i, 362 + i * 0.7, 562, i % 2 ? '#d9c39a' : '#c8ae82', 8);
  box(14, 163, 360, 562, lin(14, 0, 374, 0, [0, '#cdb58a'], [0.06, '#ead9b4'], [0.4, '#f5e9cc'], [1, '#ecdcb9']), 8);
  g.save(); g.beginPath(); g.roundRect(14, 163, 360, 562, 8); g.clip();
  for (let i = 0; i < 26; i++) myk(10, () => ell(14 + r() * 360, 163 + r() * 562, 20 + r() * 50, 14 + r() * 40, `rgba(150,105,50,${r() * 0.06})`));
  for (let i = 0; i < 900; i++) ell(14 + r() * 360, 163 + r() * 562, 0.5, 0.4, `rgba(90,55,20,${r() * 0.12})`);
  g.fillStyle = lin(14, 0, 60, 0, [0, 'rgba(70,40,14,.42)'], [1, 'rgba(70,40,14,0)']); g.fillRect(14, 163, 60, 562);
  g.fillStyle = lin(0, 163, 0, 725, [0, 'rgba(255,240,205,.2)'], [0.7, 'rgba(120,70,30,0)'], [1, 'rgba(90,48,16,.3)']); g.fillRect(14, 163, 360, 562);
  g.restore();
  g.strokeStyle = 'rgba(110,70,30,.34)'; g.lineWidth = 1; g.beginPath(); g.roundRect(24, 173, 340, 542, 5); g.stroke(); g.lineWidth = 0.6; g.beginPath(); g.roundRect(27, 176, 334, 536, 4); g.stroke();
}
function dxLys(k, bok) {   /* lyset over alt: gløden fra lysene, mørket nederst og vignetten (vignett i pensel()) */
  const { g, A, lin, rad, glow, W, H } = k;
  if (!bok) glow(380, 170, 220, '#ffb35c', 0.16);
  else { g.save(); g.globalCompositeOperation = 'source-atop'; g.globalAlpha = 0.16; g.translate(380, 170); g.fillStyle = rad(0, 0, 220, [0, '#ffb35c'], [0.25, A('#ffb35c', 0.5)], [0.6, A('#ffb35c', 0.13)], [1, A('#ffb35c', 0)]); g.fillRect(-220, -220, 440, 440); g.restore(); }
  g.save(); if (bok) g.globalCompositeOperation = 'source-atop';
  g.fillStyle = lin(0, 730, 0, H, [0, 'rgba(8,4,8,.1)'], [1, 'rgba(8,4,8,.85)']); g.fillRect(0, 730, W, 120);
  g.fillStyle = rad(200, 430, 560, [0, 'rgba(0,0,0,0)'], [0.55, `rgba(6,3,10,${0.6 * 0.14})`], [1, 'rgba(6,3,10,0.6)']); g.fillRect(0, 0, W, H);
  g.restore();
}
function dxPaint() {
  if (DXR.cvA || typeof townKit !== 'function') return;
  const t0 = performance.now(), S = Math.min(2, (typeof devicePixelRatio === 'number' && devicePixelRatio) || 1);
  const A = document.createElement('canvas'), B = document.createElement('canvas');
  const ka = townKit(A, S, { seed: 'bibliotek', nseed: 'bibliotek' }), kb = townKit(B, S, { box: DXBOX, seed: 'bibliotek', nseed: 'bibliotek' });
  const r = townRng('bibliotek'), n = townNoise('bibliotek');
  dxLib(ka, r, n); dxBook(kb, r); dxLys(ka, 0); dxLys(kb, 1);
  if (ka.done) ka.done(); if (kb.done) kb.done();
  A.className = 'dx-lib'; B.className = 'dx-bkc'; A.setAttribute('aria-hidden', 'true'); B.setAttribute('aria-hidden', 'true');
  DXR.cvA = A; DXR.cvB = B; DXR.np++; DXR.ms = Math.round(performance.now() - t0);
}

/* ---------- Figurene og stjernene (del 3, med reserve) ---------- */
function dxFig(id, i) {
  const lazy = i >= 15 ? 1 : 0;   /* de første 15 er hentet på forhånd (figPre) og lastes med en gang */
  if (dxFigOk()) { try { return figEl(id, { w: 84, h: 70, cap: 1, lazy }); } catch (_) {} }
  return typeof spr === 'function' ? `<span class="dx-fb">${spr(id, { ani: 1, lazy, s: '70px' })}</span>` : '';
}
function dxStrs(t) {
  if (typeof strsEl === 'function') { try { return strsEl(t, 13, 1); } catch (_) {} }
  return `<span class="dx-sf">${[...t].map(c => `<i class="${c === 'g' ? 'g' : c === 'd' ? 'd' : ''}">★</i>`).join('')}</span>`;
}
function dxPre(id) {
  try {
    if (dxFigOk() && typeof figPre === 'function') return Promise.resolve(figPre(id, { w: 84, h: 70, cap: 1 })).catch(() => 0);
    if (typeof preSpr === 'function') return preSpr(id, { ani: 1 });
  } catch (_) {}
  return Promise.resolve(0);
}
/* figPre for de første 15 rutene i regionen (de som har et bilde), én gang per region og økt. */
function dxPreR(r) {
  if (!(r >= 1 && r <= 5)) return Promise.resolve();
  if (DXR.pre[r]) return DXR.pre[r];
  const g = REG[r], ps = [];
  for (let id = g.a; id <= Math.min(g.b, g.a + 14); id++) if (S.caught[id] || S.seen[id]) ps.push(dxPre(id));
  return (DXR.pre[r] = Promise.all(ps).catch(() => 0));
}
/* Når panelet til DEX vises i byen (townRoom sin line-krok, som ikke endrer linja): figurene hentes og boka males før «Open». */
function dxWarm() {
  if (!dexOn() || DXR.el) return '';
  try { dxPreR(dxStart()); } catch (_) {}
  if (!DXR.cvA && !DXR.wt) DXR.wt = setTimeout(() => { DXR.wt = 0; try { dxPaint(); } catch (_) {} }, 350);
  return '';
}

/* ---------- Bokmerket som står ---------- */
function dxStart() {
  let r = (typeof U !== 'undefined' && U.dex) || S.region || 1;
  if (r === 6 && !dxShy()) r = S.region || 1;
  return r >= 1 && r <= 6 ? r : 1;
}
const dxShp = () => typeof pgShpL === 'function' ? pgShpL() : typeof pgShp === 'function' ? pgShp() : PGSHP;
const dxPrize = (k, c) => (c > 1 ? c + ' × ' : '') + (k === 'glint' || k === 'gleam' ? SHOP[k].n : k === 'prism' ? 'Prism Lure' : 'Crown Pack');
/* Låst region: nivået som åpner den (med progresjonen pg er det PGREG, som regReady bruker; ellers regNeed). Bare den neste kan åpnes; de andre venter på den. */
function dxNeed(r) {
  const o = typeof regOrder === 'function' ? regOrder() : [1, 2, 3, 4, 5], i = o.indexOf(r), nx = o.find(x => !S.regions.includes(x));
  if (nx !== r && i > 0) return tl('Opens after {r}', { r: REG[o[i - 1]].n });
  const g = dxShy() && typeof PGREG !== 'undefined' ? PGREG[i] : typeof regNeed === 'function' ? regNeed(r) : null;
  return g ? tl('Opens at trainer level {n}', { n: g.lv }) : tl('Opens later');
}
function dxTyAll() {
  if (DXR.tyAll) return DXR.tyAll;
  const a = new Array(18).fill(0);
  for (let id = 1; id <= 649; id++) { const d = D(id); if (!d) continue; for (const t of new Set([d[1], d[2]])) if (t >= 0 && t < 18) a[t]++; }
  return (DXR.tyAll = a);
}
const dxTyIc = t => typeof tyIc === 'function' ? tyIc(t, 'lg') : `<i class="dx-td" style="background:var(--t${t})"></i>`;

/* ---------- Siden ---------- */
function dxRegHtml(r) {
  const g = REG[r], tot = g.b - g.a + 1, c = dexCount(r), rows = Math.ceil(tot / 3);
  return `<h2 class="dx-nm">${dxEsc(g.n)}</h2><span class="dx-ct tn">${c} <em>${tl('of {n}', { n: tot })}</em></span><i class="dx-pr"><i style="width:${(c / tot * 100).toFixed(2)}%;background:${DXC[r]}"></i></i>`
    + `<div class="dx-sc"><div class="dx-gr" style="height:${rows * 94 - 2}px"></div></div>`;
}
function dxCell(P, i) {
  const id = REG[P.r].a + i, st = `left:${6 + (i % 3) * 109}px;top:${Math.floor(i / 3) * 94}px`, no = `<small class="dx-n tn">${id}</small>`;
  if (S.caught[id]) {
    const sh = P.shy.has(id), gb = typeof st2On === 'function' && st2On() && typeof gstBest === 'function' ? gstBest(id) : 0, t = sh ? 'ddddd' : gb ? 'g'.repeat(gb) + '-'.repeat(5 - gb) : '';
    return `<button type="button" class="dx-c" data-a="spec" data-k="${id}" style="${st}" aria-label="${dxEsc(D(id)[0])}${sh ? ', shiny' : gb ? `, ${gb} of 5 stars` : ''}"><span class="dx-f" aria-hidden="true">${dxFig(id, i)}</span>${no}${t ? `<span class="dx-s" aria-hidden="true">${dxStrs(t)}</span>` : ''}</button>`;
  }
  if (S.seen[id]) return `<button type="button" class="dx-c" data-a="spec" data-k="${id}" style="${st}" aria-label="${tl('No. {n}: seen, not caught', { n: id })}"><span class="dx-f sil" aria-hidden="true">${dxFig(id, i)}</span>${no}</button>`;
  return `<span class="dx-c un" style="${st}">${no}<span class="dx-q" aria-hidden="true">?</span></span>`;
}
/* Rutene lages i biter på 30 mens du ruller: alltid én side under det du ser. */
function dxMore(P) {
  const need = P.sc.scrollTop + (P.sc.clientHeight || 470) + 470;
  while (P.n < P.tot && Math.ceil(P.n / 3) * 94 < need) {
    const to = Math.min(P.tot, P.n + 30); let h = ''; for (let i = P.n; i < to; i++) h += dxCell(P, i);
    P.gr.insertAdjacentHTML('beforeend', h); P.n = to;
  }
}
function dxShinyHtml() {
  const l = pgShinyIds().filter(id => id >= 1 && id <= 649), n = l.length, L = dxShp(), nx = L.find(x => n < x[0]), top = nx ? nx[0] : L[L.length - 1][0];
  const all = dxTyAll(), mine = new Array(18).fill(0);
  for (const id of new Set(l)) { const d = D(id); if (!d) continue; for (const t of new Set([d[1], d[2]])) if (t >= 0 && t < 18) mine[t]++; }
  const pz = L.map(([at, k, c]) => `<span class="${n >= at ? 'on' : ''}" role="img" aria-label="${at}: ${dxEsc(dxPrize(k, c))}${n >= at ? ' ✓' : ''}"><b class="tn">${at}</b><small>${dxEsc(DXPZ[k] || k)}</small>${c > 1 ? `<u class="tn">×${c}</u>` : ''}</span>`).join('');
  const ty = TYN.map((nm, t) => `<span class="${all[t] && mine[t] >= all[t] ? 'full' : mine[t] ? '' : 'none'}">${dxTyIc(t)}<b>${dxEsc(tl(nm))}</b><em class="tn">${mine[t]} <i>${tl('of {n}', { n: all[t] })}</i></em></span>`).join('');
  return `<h2 class="dx-nm">${tl('Shiny')}</h2><span class="dx-ct tn">${n} <em>${tl('species')}</em></span><i class="dx-pr"><i class="shy" style="width:${(Math.min(1, n / top) * 100).toFixed(2)}%"></i></i>`
    + `<div class="dx-sc"><div class="dx-pz">${pz}</div><div class="dx-ty">${ty}</div></div>`;
}
function dxPageEl(r) {
  const v = document.createElement('div'); v.className = 'dx-pv'; v.dataset.r = r;
  v.innerHTML = r === 6 ? dxShinyHtml() : dxRegHtml(r);
  if (r !== 6) {
    const g = REG[r], P = { r, n: 0, tot: g.b - g.a + 1, sc: v.querySelector('.dx-sc'), gr: v.querySelector('.dx-gr'), shy: new Set(pgShinyIds()), q: 0 };
    v._dx = P; dxMore(P);
    P.sc.addEventListener('scroll', () => { if (!P.q) P.q = requestAnimationFrame(() => { P.q = 0; dxMore(P); }); }, { passive: true });
  }
  return v;
}

/* ---------- Linja ---------- */
const dxBarIn = (ic, t, s, btn) => `<div class="dx-bi"><i class="dx-ic${ic === 'shy' ? ' shy' : ''}" aria-hidden="true">${dxSvg(ic, 25, 1.9)}</i><span class="dx-tx"><b>${dxEsc(t)}</b>${s ? `<em>${dxEsc(s)}</em>` : ''}</span>${btn}</div>`;
const dxTrHtml = on => on ? tl('Tracking') : tl('Track');
function dxBarHtml(r) {
  if (r === 6) {
    const n = pgShinyIds().filter(id => id >= 1 && id <= 649).length, nx = dxShp().find(x => n < x[0]);
    return nx ? dxBarIn('shy', tl('{n} to the next prize', { n: nx[0] - n }), dxPrize(nx[1], nx[2]), '') : dxBarIn('shy', tl('Every prize is yours'), '', '');
  }
  const g = REG[r], left = g.b - g.a + 1 - dexCount(r);
  if (!S.regions.includes(r)) return dxBarIn('lock', dxNeed(r), '', '');
  if (!left) return dxBarIn('bok', tl('{r} is complete', { r: g.n }), '', '');
  const on = S.routes.includes(r);
  return dxBarIn('bok', tl('{n} left in {r}', { n: left, r: g.n }), tl('Find them while you study'), `<button type="button" class="dx-tr${on ? ' on' : ''}" data-dx="tr" data-k="${r}" aria-pressed="${on}">${dxTrHtml(on)}</button>`);
}

/* ---------- Bytte: det nye bokmerket løftes, siden og linja kryssfader (0,15 s); biblioteket og boka står stille ---------- */
function dxSwap(r, first) {
  const el = DXR.el, pg = el.querySelector('.dx-pg'), bar = el.querySelector('.dx-bar'), calm = first || dxCalm();
  pg.querySelectorAll('.dx-pv.gone').forEach(e => e.remove()); bar.querySelectorAll('.dx-bi.gone').forEach(e => e.remove());
  const old = DXR.pv, obi = bar.querySelector('.dx-bi'), v = dxPageEl(r);
  if (old && old._dx) DXR.sy[old._dx.r] = old._dx.sc.scrollTop;
  bar.insertAdjacentHTML('beforeend', dxBarHtml(r)); const bi = bar.lastElementChild;
  if (!calm) { v.classList.add('new'); bi.classList.add('new'); }
  pg.appendChild(v); DXR.pv = v;
  if (v._dx) { const y = DXR.sy[r] || 0; if (y) v._dx.sc.scrollTop = y; dxMore(v._dx); }   /* siden står der du var sist i regionen */
  if (old) old.classList.add('gone'); if (obi && obi !== bi) obi.classList.add('gone');
  if (calm) { if (old) old.remove(); if (obi && obi !== bi) obi.remove(); return; }
  void v.offsetWidth; v.classList.remove('new'); bi.classList.remove('new');
  setTimeout(() => { if (old) old.remove(); if (obi && obi !== bi) obi.remove(); }, 180);
}
function dxPick(r) {
  if (!DXR.el || DXR.out || r === DXR.r || !(r >= 1 && r <= 6) || (r === 6 && !dxShy())) return;
  DXR.r = r; if (typeof U !== 'undefined') U.dex = r;
  DXR.el.querySelectorAll('.dx-bm button').forEach(b => { const on = +b.dataset.k === r; b.classList.toggle('on', on); b.setAttribute('aria-selected', on ? 'true' : 'false'); });
  dxSwap(r); dxSnd('tab');
}
/* Track: ruten for regionen på (toggleRoute, som handlingen reg). Står den på, slår et trykk den av; den siste kan ikke slås av (samme toast som i dag). */
function dxTrack(r) {
  if (!S.regions.includes(r)) return;
  const was = S.routes.includes(r); toggleRoute(r);
  if (was && S.routes.includes(r) && typeof toast === 'function') toast(tl('At least one route has to stay on.'));
  const on = S.routes.includes(r), b = DXR.el && DXR.el.querySelector('.dx-bi:not(.gone) .dx-tr');
  if (b) { b.classList.toggle('on', on); b.setAttribute('aria-pressed', on ? 'true' : 'false'); b.innerHTML = dxTrHtml(on); }
  dxSnd('chip');
}

/* ---------- Rommet ---------- */
function dxFit() {   /* scenen (390 × 844) skaleres til skjermen og står midt på; ‹ og linja står mot kantene som i byen */
  const el = DXR.el; if (!el) return;
  const w = el.clientWidth || innerWidth, h = el.clientHeight || innerHeight, k = Math.min(w / DXW, h / DXH), st = el.querySelector('.dx-st');
  DXR.k = k; st.style.transform = `translate(${((w - DXW * k) / 2).toFixed(2)}px,${Math.max(0, (h - DXH * k) / 2).toFixed(2)}px) scale(${k.toFixed(4)})`;
}
function dxClick(ev) {
  const b = ev.target.closest('[data-dx]'); if (!b || !DXR.el || DXR.out) return;
  const a = b.dataset.dx, k = +b.dataset.k;
  if (a === 'back') dxClose(); else if (a === 'r') dxPick(k); else if (a === 'tr') dxTrack(k);
}
function dexOpen() {
  if (DXR.el && !DXR.out) return;
  if (DXR.el) dxKill();
  if (DXR.wt) { clearTimeout(DXR.wt); DXR.wt = 0; }
  try { dxPaint(); } catch (_) {}
  const r = DXR.r = dxStart(), shy = dxShy(), el = document.createElement('div');
  el.id = 'dxrom'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-label', tl('Dex'));
  const tabs = [1, 2, 3, 4, 5].map(x => [x, REG[x].n, DXC[x]]).concat(shy ? [[6, tl('Shiny'), '']] : []);
  el.innerHTML = `<div class="dx-st"><div class="dx-bk"><nav class="dx-bm" role="tablist" aria-label="${tl('Regions')}">${tabs.map(([x, nm, c]) => `<button type="button" role="tab" class="${x === 6 ? 'shy' : ''}${x === r ? ' on' : ''}" data-dx="r" data-k="${x}" aria-selected="${x === r}"${c ? ` style="--c:${c}"` : ''}><span>${dxEsc(nm)}</span></button>`).join('')}</nav><div class="dx-pg"></div></div></div>`
    + `<button type="button" class="dx-back" data-dx="back" aria-label="${tl('Back to town')}">${dxSvg('back', 22, 2.6)}</button><div class="dx-bar"></div>`;
  const st = el.firstChild, bk = st.firstChild;
  if (DXR.cvA) { st.insertBefore(DXR.cvA, bk); bk.insertBefore(DXR.cvB, bk.firstChild); }
  el.addEventListener('click', dxClick);
  el.addEventListener('touchstart', () => {}, { passive: true });   /* så :active (trykklyset) virker på iPhone */
  document.body.appendChild(el); DXR.el = el; DXR.out = 0; DXR.pv = null;
  dxFit(); dxSwap(r, 1);
  const go = () => { if (DXR.el !== el || DXR.out) return; void el.offsetWidth; el.classList.add('in'); };
  if (dxCalm()) return go();
  Promise.race([dxPreR(r), new Promise(res => setTimeout(res, 250))]).then(() => requestAnimationFrame(go));
}
function dxKill() {
  const el = DXR.el; if (!el) return;
  if (DXR.cvA && DXR.cvA.parentNode) DXR.cvA.remove(); if (DXR.cvB && DXR.cvB.parentNode) DXR.cvB.remove();   /* lerretene gjenbrukes neste gang */
  el.remove(); DXR.el = null; DXR.out = 0; DXR.pv = null;
}
function dxClose() {
  const el = DXR.el; if (!el || DXR.out) return;
  if (DXR.pv && DXR.pv._dx) DXR.sy[DXR.pv._dx.r] = DXR.pv._dx.sc.scrollTop;
  DXR.out = 1; el.classList.add('out'); dxSnd('close');
  const back = () => { if (typeof townBack === 'function') townBack(); };
  if (dxCalm()) { back(); return dxKill(); }
  requestAnimationFrame(() => requestAnimationFrame(back));   /* uttoningen er i gang før byen tegnes */
  setTimeout(() => { if (DXR.el === el) dxKill(); }, 230);
}

/* ---------- Oppstart: rommet meldes inn når town.js er lest (dex.js lastes før) ---------- */
function dexInit() {
  if (DXR.init) return; DXR.init = 1;
  if (typeof townRoom !== 'function' || !dexOn()) return;
  townRoom('dex', { open: dexOpen, get btn() { return tl('Open'); }, line: dxWarm });
  window.addEventListener('resize', () => { if (DXR.el) dxFit(); });
  document.addEventListener('keydown', ev => { if (ev.key !== 'Escape' || !DXR.el || DXR.out) return; const sh = document.getElementById('sheet'); if (!sh || sh.hidden) dxClose(); });
}
if (typeof document !== 'undefined' && document.addEventListener && typeof window !== 'undefined') {
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', dexInit); else setTimeout(dexInit, 0);
}
/* For testene (t_dex2.js) og målingene. */
const DEX2 = { on: dexOn, open: dexOpen, close: dxClose, pick: dxPick, st: DXR };

/* Norsk (S.lang = 'no'): bare ord som ikke alt har en oversettelse. */
if (typeof LNO !== 'undefined') for (const [k, v] of Object.entries({
  'Regions': 'Regionene', 'of {n}': 'av {n}', 'species': 'arter', '{n} left in {r}': '{n} igjen i {r}', 'Find them while you study': 'Finn dem mens du studerer',
  'Track': 'Følg', 'Tracking': 'Følger', '{r} is complete': '{r} er fullført', 'Opens at trainer level {n}': 'Åpner på trenernivå {n}', 'Opens after {r}': 'Åpner etter {r}',
  'Opens later': 'Åpner senere', '{n} to the next prize': '{n} til neste premie', 'Every prize is yours': 'Alle premiene er dine', 'At least one route has to stay on.': 'Minst én rute må stå på.',
  'No. {n}: seen, not caught': 'Nr. {n}: sett, ikke fanget'
})) if (LNO[k] == null) LNO[k] = v;
