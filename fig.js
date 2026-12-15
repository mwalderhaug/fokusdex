'use strict';
/* Fokusdex – figurene og stjernene (v2-layout, del 3; LAYOUT_V2 «Figurene: riktig sentrert, alle sammen» og «Stjernene»).
   Jazz 15.12: «Jeg likte faktisk de nye pokemon sprites. Gå får de, men de må være sentrert korrekt alle sammen.»
   Figurene er de animerte Black/White-bildene fra PokeAPI, de samme adressene som spr() med ani (formene med bildenummeret i MEGA[i][5]). Appen har ingen
   bilder: de hentes når appen brukes og mellomlagres av sw.js som før.

   KONTRAKTEN (del 1 og 2 kaller med typeof-vern; navnene og argumentene står fast, nye valg kan bare legges til i o):
     figEl(id, o)    → HTML: en boks <span class="fg"> på o.w × o.h px (position:relative, overflow:visible) der figuren står med foten på boksens underkant og
                       midten (regelen under) midt i boksen, skalert q = min(o.cap, o.w/bw, o.h/bh). o = { w, h, cap, sh: 0|1|2, mega, sil, lazy, cls }.
                       sh 1 = shiny (samme tall), sh 2 = den mørke varianten (spr() i boksen), sil = silhuett, lazy = loading="lazy", cls = egne klasser på boksen.
     figPre(id, o)   → Promise (true når bildet er hentet, false når ingen adresse virket), som preSpr.
     figSt(id, o)    → tallene bak plasseringen (til testene).
     strsEl(t, s, g) → en stjernerad: t = fem tegn av g (født, gull), s (trent, sølv), d (shiny, diamant) og - (tom); s = størrelsen og g = mellomrommet i px.
     strsOf(m)       → t for en Pokémon (følger starRow: født = bornStars, nå = nowStars, shiny med st2 = ddddd).
     stjEl(c, s)     → én stjerne alene (c = g, s, d eller -).
     figOn()         → nøkkelen: localStorage 'fokusdex.fig2' !== '0' (på som standard). Av: figEl gir spr() i boksen med bildet nederst på midten.

   REGELEN (LAYOUT_V2, målt over hele animasjonen, ikke bare det første bildet; work/tools/figsent.js fyller tabellen, figRule under er den samme koden):
     1. boksen rundt pikslene med alfa over 40 i hvert bilde (luften rundt teller ikke);
     2. midten = snittet av boksens midte og tyngdepunktet til pikslene, medianen over bildene (en lang hale eller en vinge trekker ikke figuren skjevt);
     3. foten = den nederste raden som ni av ti bilder holder seg på eller over;
     4. bw og bh = medianen av boksens bredde og høyde; W og H = bildets størrelse.
   Midten regnes i pikselkanter (pikselen x går fra x til x + 1), så bildet settes med venstre = w/2 − cx·q og topp = h − (fot + 1)·q, avrundet til hele
   enhetspiksler. Tallene står i tabellen, så plassen er riktig før bildet er lastet (ingen hopp), og bildet toner inn (0,15 s) når det er lastet.
   Det som mangler i tabellen (eller er byttet ut hos PokeAPI), måles i siden første gang og huskes i localStorage 'fokusdex.figm'. */

/* Nøkkelen: på som standard; figSet(0, 1) lagrer av. */
let figK = 1;
try { if (typeof localStorage !== 'undefined') figK = localStorage.getItem('fokusdex.fig2') === '0' ? 0 : 1; } catch (_) {}
const figOn = () => figK === 1;
function figSet(v, keep) { figK = v ? 1 : 0; if (keep) { try { if (figK) localStorage.removeItem('fokusdex.fig2'); else localStorage.setItem('fokusdex.fig2', '0'); } catch (_) {} } return figK; }

/* FIG:START (laget av work/tools/figsent.js: ikke rett for hånd; rettingene står i FIGFIX under) */
/* Per bilde seks tall [W, H, 2·cx, fot, bw, bh], hvert som to tegn i grunntall 36. figTab.d er artene 1–649 etter hverandre (tolv tegn per art; 000000000000
   = ikke målt), figTab.m formene og Mega-formene etter bildenummeret hos PokeAPI. */
const figTab = { d: '', m: {} };
/* FIG:END */

/* Rettet for hånd etter kontaktarket (work/out/lay/del3/): [flytt midten, flytt foten] i bildepiksler, lagt til regelens tall. */
const FIGFIX = {};

/* De som svever i Black/White-bildene (FLOAT i work/tools/sprfot.py, samme liste): samme fotlinje som de andre, og en myk skygge under. */
const figFly = new Set([12, 15, 17, 22, 41, 42, 49, 72, 73, 81, 82, 92, 93, 109, 110, 116, 117, 118, 119, 137, 142, 144, 145, 146, 151, 166, 169, 170, 171, 176, 187, 188, 189, 193,
  200, 201, 207, 211, 223, 226, 230, 233, 249, 250, 251, 267, 269, 278, 279, 284, 291, 292, 313, 314, 318, 319, 329, 330, 333, 334, 337, 338, 339, 344, 349,
  351, 353, 355, 358, 362, 368, 369, 370, 374, 375, 380, 381, 382, 384, 385, 412, 413, 414, 415, 416, 425, 426, 429, 436, 437, 455, 456, 457, 458, 462, 468,
  469, 472, 474, 477, 478, 479, 480, 481, 482, 488, 489, 490, 491, 517, 518, 527, 528, 546, 550, 561, 562, 563, 567, 577, 578, 579, 582, 583, 584, 587, 592,
  593, 594, 599, 600, 601, 602, 603, 604, 605, 608, 609, 615, 628, 635, 637, 641, 642, 645,
  10007, 10019, 10020,
  10035, 10090, 10073, 10304, 10305, 10278, 10037, 10040, 10042, 10281, 10284, 10067, 10306, 10074, 10089, 10076, 10062, 10063, 10077, 10079, 10308, 10285,
  10312, 10290, 10291, 10070]);

/* Tallene målt på denne enheten (det som mangler i tabellen): { bildenummer: [W, H, 2·cx, fot, bw, bh] }. Leses én gang. */
let figMemo = null;
const figMem = () => { if (figMemo) return figMemo; try { figMemo = JSON.parse(localStorage.getItem('fokusdex.figm') || '{}') || {}; } catch (_) { figMemo = {}; } return figMemo; };
function figMemSet(k, v) { const m = figMem(); m[k] = v; try { localStorage.setItem('fokusdex.figm', JSON.stringify(m)); } catch (_) {} }
/* Tabellens tall for et bildenummer (art 1–649 eller formens nummer), eller null. Det som er målt på enheten, går foran. */
function figNums(k) {
  const m = figMem()[k]; if (Array.isArray(m) && m.length === 6) return m;
  const c = k >= 1 && k <= 649 ? figTab.d.substr((k - 1) * 12, 12) : figTab.m[k] || '';
  if (c.length < 12) return null;
  const v = [0, 1, 2, 3, 4, 5].map(i => parseInt(c.substr(i * 2, 2), 36));
  return v[0] > 0 && v[1] > 0 && v[4] > 0 && v[5] > 0 ? v : null;
}
/* Adressene, i samme rekkefølge som spr() med ani: det animerte bildet, så den statiske PNG-en, så Showdown (formene: animert og statisk). */
const figUrls = (id, o) => spr(id, { ani: 1, sh: o.sh === 1 ? 1 : 0, mega: o.mega || 0, urls: 1 });
/* Hele enhetspiksler: posisjonene rundes til skjermens egne piksler, så kantene ikke blir uskarpe. */
const figR = v => { const d = (typeof devicePixelRatio === 'number' && devicePixelRatio > 0) ? devicePixelRatio : 1; return +(Math.round(v * d) / d).toFixed(3); };

/* Plasseringen i en boks på w × h px med taket cap, for et bildenummer k: tallene, skalaen og stilen til bildet (og skyggen for dem som svever). */
function figPos(k, w, h, cap) {
  const fly = figFly.has(k), L = { k, w, h, cap, fly, W: 0, H: 0 }, v = figNums(k);
  if (!v) return L;
  const fx = FIGFIX[k] || [0, 0], cx = v[2] / 2 + fx[0], fot = v[3] + fx[1], bw = v[4], bh = v[5], q = Math.min(cap, w / bw, h / bh);
  Object.assign(L, { W: v[0], H: v[1], cx, fot, bw, bh, q, left: figR(w / 2 - cx * q), top: figR(h - (fot + 1) * q), width: figR(v[0] * q), height: figR(v[1] * q) });
  L.st = `left:${L.left}px;top:${L.top}px;width:${L.width}px;height:${L.height}px`;
  if (fly) { const a = 0.7 * bw * q, b = 0.12 * bw * q; L.ss = `left:${figR(w / 2 - a / 2)}px;top:${figR(h - b / 2)}px;width:${figR(a)}px;height:${figR(b)}px`; }
  return L;
}
/* Det samme for en art med o (formene har sitt eget bildenummer i MEGA[o.mega - 1][5]). */
function figLay(id, o) {
  o = o || {};
  const mg = o.mega && typeof MEGA !== 'undefined' ? MEGA[o.mega - 1] : null;
  return Object.assign(figPos(mg ? mg[5] : id, +o.w || 96, +o.h || 96, +o.cap || 2), { id, sh: o.sh || 0 });
}
const figSt = (id, o) => figLay(id, o);

function figEl(id, o) {
  o = o || {};
  const w = +o.w || 96, h = +o.h || 96, cls = o.cls ? ' ' + o.cls : '', box = `width:${w}px;height:${h}px`;
  /* Nøkkelen av, og den mørke varianten (som farges om på et lerret i spr): spr() i boksen, nederst på midten. */
  if (!figOn() || o.sh === 2) return `<span class="fg fg-sp${cls}" style="${box}" data-n="${id}">${spr(id, { ani: o.sh === 2 ? 0 : 1, sh: o.sh || 0, mega: o.mega || 0, sil: o.sil, lazy: o.lazy, s: Math.min(w, h) + 'px' })}</span>`;
  const L = figLay(id, o), U = figUrls(id, o), d = typeof D === 'function' && D(id) ? D(id)[0] : '';
  const img = `<img class="fg-i" alt="${o.sil ? 'Unknown' : esc(d)}" ${o.lazy ? 'loading="lazy" ' : ''}decoding="async" draggable="false" src="${U[0]}" data-f="${U.slice(1).join('|')}"${L.W ? ` style="${L.st}"` : ''} onload="figOk(this)" onerror="figErr(this)">`;
  /* Er det første bildet statisk (en form uten animasjon), står det nederst på midten som reservene. */
  const fb = !/\.gif$/.test(U[0]) ? ' fg-fb' : '';
  return `<span class="fg${o.sil ? ' fg-sil' : ''}${fb}${cls}" style="${box}" data-n="${id}" data-k="${L.k}" data-c="${L.cap}"${L.W ? ` data-wh="${L.W}x${L.H}"` : ' data-m="1"'}>${L.fly ? `<i class="fg-sh"${L.ss ? ` style="${L.ss}"` : ''}></i>` : ''}${img}</span>`;
}

/* Bildet er lastet: tones inn. Mangler tallene (eller har PokeAPI byttet bildet, så størrelsen ikke stemmer), måles det først og huskes. */
function figOk(img) {
  const b = img.parentNode; if (!b) return;
  if (b.classList.contains('fg-fb') || (!b.dataset.m && b.dataset.wh === img.naturalWidth + 'x' + img.naturalHeight)) return img.classList.add('ok');
  const k = +b.dataset.k; if (b.dataset.mi) return; b.dataset.mi = '1';
  figMeasure(img.currentSrc || img.src).then(r => {
    if (r && r.v[0] === img.naturalWidth && r.v[1] === img.naturalHeight) { figMemSet(k, r.v); figPlace(b, img); } else b.classList.add('fg-fb');
    img.classList.add('ok');
  });
}
/* Setter bildet (og skyggen) på nytt etter tallene, når de er målt i siden. */
function figPlace(b, img) {
  const L = figPos(+b.dataset.k, parseFloat(b.style.width), parseFloat(b.style.height), +b.dataset.c); if (!L.W) return;
  img.setAttribute('style', L.st); b.removeAttribute('data-m'); b.dataset.wh = L.W + 'x' + L.H;
  const s = b.querySelector('.fg-sh'); if (s && L.ss) s.setAttribute('style', L.ss);
}
/* Feil: neste adresse (den statiske PNG-en, så Showdown), som spr(). Et statisk bilde står nederst på midten. Til slutt nummeret i en ring. */
function figErr(img) {
  const f = (img.dataset.f || '').split('|').filter(Boolean), b = img.parentNode;
  if (f.length) { img.dataset.f = f.slice(1).join('|'); if (b) b.classList.add('fg-fb'); img.src = f[0]; }
  else { if (b) b.classList.add('fg-no'); img.remove(); }
}
if (typeof window !== 'undefined') { window.figOk = figOk; window.figErr = figErr; }

/* Henter bildet på forhånd (som preSpr), og måler det som mangler i tabellen, så figEl står riktig med en gang. */
const figPreM = new Map();
function figPre(id, o) {
  o = o || {};
  if (!figOn() || o.sh === 2) return typeof preSpr === 'function' ? preSpr(id, Object.assign({ ani: o.sh === 2 ? 0 : 1 }, o)) : Promise.resolve(false);
  const l = figUrls(id, o), key = l[0]; if (figPreM.has(key)) return figPreM.get(key);
  const mg = o.mega && typeof MEGA !== 'undefined' ? MEGA[o.mega - 1] : null, k = mg ? mg[5] : id;
  const p = new Promise(res => { let i = 0; const im = new Image(); im.onload = () => res(i); im.onerror = () => { i++; if (i < l.length) im.src = l[i]; else res(-1); }; im.src = l[0]; })
    .then(i => i === 0 && /\.gif$/.test(l[0]) && !figNums(k) ? figMeasure(l[0]).then(r => { if (r) figMemSet(k, r.v); return true; }) : i >= 0);
  figPreM.set(key, p); if (figPreM.size > 80) figPreM.delete(figPreM.keys().next().value);
  return p;
}

/* ---------- Regelen ---------- */
/* Ett bilde: boksen rundt pikslene med alfa over 40 og tyngdepunktet. Gir [x0, x1, y0, y1, snitt-x] eller null (tomt bilde). */
function figFrame(d, w, h) {
  let x0 = w, y0 = h, x1 = -1, y1 = -1, sx = 0, n = 0;
  for (let y = 0; y < h; y++) for (let x = 0, i = y * w * 4 + 3; x < w; x++, i += 4) if (d[i] > 40) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; y1 = y; sx += x; n++; }
  return n ? [x0, x1, y0, y1, sx / n] : null;
}
/* Alle bildene → tallene [W, H, 2·cx, fot, bw, bh], og hvor langt hvilebildet (det nærmeste midten og foten) står fra dem (rx, ry, i bildepiksler). */
function figRule(F, W, H) {
  const G = F.filter(Boolean); if (!G.length) return null;
  const pr = (f, q) => G.map(f).sort((a, b) => a - b)[Math.floor(q * (G.length - 1))], mid = f => ((f[0] + f[1]) / 2 + f[4]) / 2 + 0.5;
  const cx = pr(mid, 0.5), fot = pr(f => f[3], 0.9), bw = pr(f => f[1] - f[0] + 1, 0.5), bh = pr(f => f[3] - f[2] + 1, 0.5);
  let best = G[0], bd = 1e9; for (const f of G) { const e = Math.abs(mid(f) - cx) + Math.abs(f[3] - fot); if (e < bd) { bd = e; best = f; } }
  return { v: [W, H, Math.round(2 * cx), fot, bw, bh], cx, rx: +(mid(best) - cx).toFixed(2), ry: best[3] - fot, n: G.length, rest: G.indexOf(best) };
}
/* Måler et bilde i siden: alle bildene i animasjonen med ImageDecoder der den finnes, ellers bare det første. Adressen får ?fm=1, så forespørselen går med CORS
   forbi en ugjennomsiktig kopi i sw.js sin bildecache (spr() henter uten CORS). */
async function figMeasure(url) {
  const u = url + (url.indexOf('?') < 0 ? '?' : '&') + 'fm=1', cv = (w, h) => { const c = typeof OffscreenCanvas === 'function' ? new OffscreenCanvas(w, h) : Object.assign(document.createElement('canvas'), { width: w, height: h }); return [c, c.getContext('2d', { willReadFrequently: true })]; };
  if (typeof ImageDecoder === 'function' && /\.gif(\?|$)/.test(u)) {
    try {
      const r = await fetch(u, { mode: 'cors' }); if (!r.ok) throw new Error(r.status);
      const dec = new ImageDecoder({ data: await r.arrayBuffer(), type: 'image/gif' }); await dec.tracks.ready; await dec.completed;
      const N = dec.tracks.selectedTrack.frameCount, F = []; let W = 0, H = 0, g = null;
      for (let i = 0; i < N; i++) { const { image } = await dec.decode({ frameIndex: i }); if (!g) { W = image.displayWidth; H = image.displayHeight; g = cv(W, H)[1]; } g.clearRect(0, 0, W, H); g.drawImage(image, 0, 0); image.close(); F.push(figFrame(g.getImageData(0, 0, W, H).data, W, H)); }
      dec.close(); const R = figRule(F, W, H); if (R) return R;
    } catch (_) {}
  }
  return new Promise(res => { const im = new Image(); im.crossOrigin = 'anonymous'; im.onload = () => { try { const W = im.naturalWidth, H = im.naturalHeight, g = cv(W, H)[1]; g.drawImage(im, 0, 0); res(figRule([figFrame(g.getImageData(0, 0, W, H).data, W, H)], W, H)); } catch (_) { res(null); } }; im.onerror = () => res(null); im.src = u; });
}

/* ---------- Stjernene (LAYOUT_V2 «Stjernene»; stj() i mock/skjermer.js) ----------
   Ti fasetter som metall. Født = gull, trent = sølv i samme form, shiny = diamant (hvit kjerne, blå og rosa fasetter, hvit kant, glimt i tuppene og en lys
   glorie), tom = utskåret plass. Hver stjernetype lages én gang, som et bilde i CSS (stjCss), så Box med hundrevis av rader ikke får hundrevis av gradienter.
   En rad med diamanter glinser: et hvitt lysbånd går over raden på 0,9 s hvert 2,4. sekund, og glimtene i tuppene tennes etter det, én og én (fig.css).
   Med «reduser bevegelse» står de stille, med glimtene tent, som i skissen. */
const stjP = (i, r) => { const a = -Math.PI / 2 + i * Math.PI / 5; return [50 + Math.cos(a) * r, 50 + Math.sin(a) * r]; };
function stjSvg(k) {
  const P = Array.from({ length: 10 }, (_, i) => stjP(i, i % 2 ? 22.5 : 49)), f = p => p.map(n => n.toFixed(1)).join(','), o = P.map(f).join(' ');
  const S = b => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">${b}</svg>`;
  if (k === 'm') return S(`<polygon points="${o}" fill="#000"/>`);
  if (k === '-') return S(`<polygon points="${o}" fill="rgba(0,0,0,.42)" stroke="rgba(255,226,178,.34)" stroke-width="5" stroke-linejoin="round"/>`);
  if (k === '*') return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-1 -1 2 2"><defs><radialGradient id="b"><stop offset="0" stop-color="#fff"/><stop offset=".4" stop-color="#dff6ff" stop-opacity=".75"/><stop offset="1" stop-color="#9fe0ff" stop-opacity="0"/></radialGradient></defs><circle r=".62" fill="url(#b)"/><path d="M0 -1C.09 -.16 .16 -.09 1 0C.16 .09 .09 .16 0 1C-.09 .16 -.16 .09 -1 0C-.16 -.09 -.09 -.16 0 -1z" fill="#fff"/></svg>`;
  if (k === 'd') {
    const T = P.map((p, i) => [f(p), f(P[(i + 1) % 10]), f(stjP(i + 0.5, 12)), f(stjP(i - 0.5, 12))]), bx = 26;
    const F = ['rgba(255,255,255,.92)', 'rgba(38,120,240,.5)', 'rgba(255,255,255,.35)', 'rgba(150,90,255,.42)', 'rgba(255,255,255,.75)', 'rgba(30,150,240,.46)', 'rgba(255,170,230,.5)', 'rgba(255,255,255,.6)', 'rgba(70,90,235,.46)', 'rgba(255,255,255,.85)'];
    return S(`<defs><linearGradient id="a" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff"/><stop offset=".2" stop-color="#9beaff"/><stop offset=".4" stop-color="#4fa8ff"/><stop offset=".56" stop-color="#d9c2ff"/><stop offset=".72" stop-color="#ffc4ea"/><stop offset=".86" stop-color="#7fe0ff"/><stop offset="1" stop-color="#fff"/></linearGradient><clipPath id="c"><polygon points="${o}"/></clipPath></defs>`
      + `<polygon points="${o}" fill="url(#a)" stroke="#3f7fe0" stroke-width="6" stroke-linejoin="round"/>`
      + T.map(([p, q, m, n], i) => `<polygon points="${p} ${q} ${m}" fill="${F[i]}"/><polygon points="50,50 ${m} ${n}" fill="${i % 2 ? '#fff' : '#a9e4ff'}"/><polygon points="${p} ${m} ${n}" fill="${F[(i + 5) % 10]}"/>`).join('')
      + `<g clip-path="url(#c)"><path d="M${bx - 22} 104L${bx + 34} -4H${bx + 54}L${bx - 2} 104z" fill="#fff" opacity=".72"/><path d="M${bx + 6} 104L${bx + 62} -4H${bx + 67}L${bx + 11} 104z" fill="#fff" opacity=".6"/></g>`
      + `<polygon points="${o}" fill="none" stroke="#fff" stroke-width="2.2" stroke-linejoin="round"/>`);
  }
  const c = k === 'g' ? ['#fff3c0', '#ffd463', '#eba92c', '#b97410', '#7c4a08'] : ['#ffffff', '#dfe6f1', '#aeb9cd', '#77839a', '#4b566c'];
  return S(`<polygon points="${o}" fill="${c[2]}" stroke="${c[4]}" stroke-width="5.5" stroke-linejoin="round"/>` + P.map((p, i) => {
    const q = P[(i + 1) % 10], a = (i + 0.5) * Math.PI / 5 - Math.PI / 2, l = -(Math.cos(a) * 0.55 + Math.sin(a) * 0.85) + (i % 2 ? -0.34 : 0.34), n = l > 0.75 ? 0 : l > 0.2 ? 1 : l > -0.35 ? 2 : 3;
    return `<polygon points="50,50 ${f(p)} ${f(q)}" fill="${c[n]}"/>`;
  }).join(''));
}
/* Bildene til stjernene, lagt inn én gang per side (første gang en rad tegnes). Resten av utseendet og bevegelsen står i fig.css. */
let stjOk = 0;
function stjCss() {
  if (stjOk || typeof document === 'undefined' || !document.head) return; stjOk = 1;
  const u = k => `url("data:image/svg+xml,${encodeURIComponent(stjSvg(k))}")`, e = document.createElement('style'), m = u('m');
  e.id = 'fgs-img';
  e.textContent = `.fgs-g{background-image:${u('g')}}.fgs-s{background-image:${u('s')}}.fgs-e{background-image:${u('-')}}.fgs-d{background-image:${u('d')}}`
    + `.fgs-d::before{-webkit-mask-image:${m};mask-image:${m}}.fgs-d::after{background-image:${u('*')}}`;
  document.head.appendChild(e);
}
/* En stjernerad. t = fem tegn (g, s, d, -), s = størrelsen og g = mellomrommet i px. */
function strsEl(t, s, g) {
  stjCss();
  t = String(t == null ? '-----' : t); s = s == null ? 14 : +s; g = g == null ? 2 : +g;
  const n = c => [...t].filter(x => x === c).length, nd = n('d'), b = n('g') + nd, tr = n('s');
  const lab = nd === t.length ? tl('Shiny') : (nd ? tl('Shiny') + ', ' : '') + tl('Born with {b} of 5 stars', { b }) + (tr ? ', ' + tl('{n} with training', { n: b + tr }) : '');
  return `<span class="fgs${nd ? ' fgs-dia' : ''}${s >= 28 ? ' fgs-l' : ''}" style="--s:${s}px;--g:${g}px" role="img" aria-label="${lab}">${[...t].map(c => `<i class="fgs-${c === 'g' || c === 's' || c === 'd' ? c : 'e'}"></i>`).join('')}</span>`;
}
/* t for en Pokémon, som starRow: født = bornStars(m), nå = nowStars(m); shiny (m.sh === 1 og st2On()) = fem diamanter. */
function strsOf(m) {
  if (!m) return '-----';
  if (m.sh === 1 && typeof st2On === 'function' && st2On()) return 'ddddd';
  const b = Math.max(0, Math.min(5, bornStars(m))), n = Math.max(b, Math.min(5, nowStars(m)));
  return 'g'.repeat(b) + 's'.repeat(n - b) + '-'.repeat(5 - n);
}
/* Én stjerne alene. */
const stjEl = (c, s) => strsEl(c === 'g' || c === 's' || c === 'd' ? c : '-', s, 0);

/* Norsk (S.lang = 'no'): bare ord som ikke alt har en oversettelse. */
for (const [k, v] of Object.entries({
  'Shiny': 'Shiny', 'Unknown': 'Ukjent', 'Born with {b} of 5 stars': 'Født med {b} av 5 stjerner', '{n} with training': '{n} med trening'
})) if (LNO[k] == null) LNO[k] = v;
