'use strict';
/* Fokusdex – NATT · pix: tegneverktøyet for byen og rommene (STIL.md, bruken i work/steg7/natt/PIX.md). Tegningene er flyttet hit fra stilprøvene: platene,
   knappene og blokkskriften fra A, det indekserte lerretet med natt, dag og skumring fra B, klistrekanten og kjempebokstaven fra C.
   KJERNEN  rute() · W() · H() · Buf · C (fargenavn) · tid() · tidNaa() · skygge() · merke() · kjempe() · tekst() · bredde() · figur() · fordel() · likt().
   DELENE   er HTML-tekst som resten av appen: hoved · knapp · tilbake · fane · plate · karakter · type · skilt · soyle · ark · plata · stripe · mynt · stempel ·
            bilde (rommets egen tegning, meldt inn med nytt()) · rull (liste). tegn(rot) tegner alt nytt under rot, snudd(rot, fn) bygger rommet på nytt når skjermen snus. T er de samme delene rett i en Buf.
   RUTA     et lerret har 1 piksel per rute, og CSS forstørrer det med et helt antall skjermpiksler (image-rendering: pixelated). Alle mål er i ruter.
   Fila gjør ingenting før noe kalles: ingen lyttere, ingen klokke og ingen endring på siden. Ingen avhengighet til spillkoden utenom spr() i figur(),
   og D(), TYN, MEGA, CINE og tl() bare der de finnes. Kommentarene er norske, appens tekst engelsk. */
const PIX = (() => {
  /* ---------- 1 Fargene: navn, natt, dag, skumring (PAL fra B). Natta er dyp blå og fiolett med lys blå snø og varme vinduer. ---------- */
  const PAL = [['_', '#000000', '#000000', '#000000'],
    ['sky1', '#0F1440', '#7DBDEB', '#4B3F8F'], ['sky2', '#1B2468', '#9FD2F2', '#A8437E'], ['sky3', '#33369A', '#C8E8F6', '#FF9E5E'],
    ['sea1', '#141B55', '#3E8FC8', '#3B3F8C'], ['sea2', '#232F80', '#5AA8DA', '#5B5AAE'], ['sea3', '#5F6BCB', '#A6D8F0', '#F4A08C'],
    ['snowW', '#F7F9FF', '#FFFFFF', '#FFF3EC'], ['snowL', '#BFC9F7', '#EEF2F8', '#C9CCF2'], ['snowM', '#9AA4EA', '#CDD6EE', '#A6A8E2'], ['snowS', '#7F86DC', '#AAB6E0', '#8385CF'], ['snowD', '#4E4CA6', '#8090C4', '#5D5AAA'],
    ['lightW', '#FFEFA8', '#E6F4FF', '#FFF2B0'], ['lightY', '#FFC233', '#8EC4EA', '#FFC83C'], ['lightO', '#E07A22', '#5E98D0', '#E07A2A'],
    ['poolA', '#FBE7B8', '#EEF2F8', '#FFE5BC'], ['poolB', '#D9D2EC', '#EEF2F8', '#E4D4E0'],
    ['ink', '#10123A', '#20263A', '#15123A'], ['dk', '#1B2468', '#3A4A5A', '#2A2466'], ['teal2', '#33369A', '#5A7888', '#4A4398'],
    ['leafD', '#132C4C', '#2C5838', '#1E3358'], ['leafM', '#1C5458', '#488246', '#27605C'], ['leafL', '#2E8468', '#72AE58', '#3E8A6A'], ['leafH', '#5CC47E', '#9AD070', '#62BC80'],
    ['stoneD', '#2C3060', '#5B6087', '#37386E'], ['stoneM', '#555C98', '#8B91B5', '#5E619E'], ['stoneL', '#868EC4', '#B7BDD9', '#9094C8'],
    ['woodD', '#3B2840', '#5B3B34', '#40283C'], ['woodM', '#6E4850', '#96603F', '#75484A'], ['woodL', '#A9714A', '#C88E59', '#B4774A'], ['woodH', '#D9A777', '#EBC08A', '#E2AE7C'],
    ['wallL', '#EFE2D0', '#FBF3DC', '#F4E4D0'], ['wallM', '#BDB0C4', '#DCCDAE', '#C8B6C4'],
    ['orL', '#F89820', '#FFA42C', '#F89820'], ['orM', '#D8581C', '#E2641F', '#D8581C'], ['orD', '#A63424', '#B03A26', '#A63424'],
    ['blL', '#4A90CC', '#58A0DC', '#4A90CC'], ['blM', '#24619F', '#2C6EB0', '#24619F'], ['blD', '#0E3B8C', '#144698', '#0E3B8C'],
    ['grL', '#4FA878', '#5CB884', '#4FA878'], ['grM', '#2C7A5E', '#34886A', '#2C7A5E'], ['grD', '#1C5148', '#225C50', '#1C5148'],
    ['yeL', '#F7DE8C', '#FBE698', '#F7DE8C'], ['yeM', '#D9A441', '#E2AE48', '#D9A441'], ['yeD', '#A8703A', '#B27A40', '#A8703A'],
    ['redL', '#F0604A', '#F46C56', '#F0604A'], ['redM', '#D7372B', '#DD3D30', '#D7372B'], ['redD', '#B32A20', '#B92E24', '#B32A20'], ['redK', '#701838', '#822226', '#701838'],
    ['raidL', '#D9B6F2', '#D9B6F2', '#D9B6F2'], ['raidM', '#7D4FB8', '#7D4FB8', '#7D4FB8'], ['raidD', '#4A2F78', '#4A2F78', '#4A2F78'],
    ['pink', '#B02A72', '#B02A72', '#B02A72'], ['hud', '#F7F9FF', '#20263A', '#FFF3EC'], ['hudS', '#10123A', '#FFFFFF', '#15123A']];
  /* Fargene som er like i alle tre settene: plata og knappene (A), husene slik knappene bruker dem, typene (STIL.md §3) og klistremerket (C). */
  const fast = o => { for (const k in o) PAL.push([k, o[k], o[k], o[k]]); };
  fast({ K: '#0B0C0F', PL: '#38383E', PD: '#4B4C51', W: '#FFFFFF', BW: '#DAD7EC', WM: '#A8A2D8', GR: '#9A9CA6', R1: '#E3273D', R2: '#B50029', R3: '#6E0F3C', OR: '#FFA71A', Y1: '#FFE36A', B1: '#6CB8FF', B2: '#2A6CF0', B3: '#2A3AA8',
    A0: '#101A4A', A1: '#909DE2', A2: '#AEBBF0', isbl: '#A9CDF2', gul: '#FFD100', skBl: '#1B2F8F', skOr: '#B8321F', skGul: '#E08A00' });
  const tre = (navn, l) => fast({ [navn + 1]: l[0], [navn + 2]: l[1], [navn + 3]: l[2] }), HUS = {};
  for (const [k, l, f] of [['team', 'orL', '#F89820 #D8581C #A63424'], ['packs', 'blL', '#4A90CC #24619F #0E3B8C'], ['dex', 'grL', '#4FA878 #2C7A5E #1C5148'], ['study', 'yeL', '#F7DE8C #D9A441 #A8703A'], ['arena', 'redL', '#F0604A #D7372B #B32A20'],
    ['raid', 'raidL', '#D9B6F2 #7D4FB8 #4A2F78'], ['grass', 'leafH', '#5CC47E #2E8468 #1C5458']]) { tre(k, f.split(' ')); HUS[k] = { skilt: l, f: [k + 1, k + 2, k + 3] }; }
  /* De 18 typene i appens rekkefølge (TYN): [klar, mørk]. Hvit skrift bare på den mørke. */
  const TY = { normal: ['#B5AEA3', '#66625C'], fighting: ['#D92A1A', '#94160E'], flying: ['#A9B2FF', '#6061BC'], poison: ['#BC52DC', '#8414A6'], ground: ['#DD9C45', '#874200'], rock: ['#D2BF72', '#68591F'], bug: ['#B6E02C', '#527700'], ghost: ['#7A5CAB', '#472E7A'],
    steel: ['#C3D0D8', '#3C5F70'], fire: ['#FF7810', '#BF4000'], water: ['#2F8CFF', '#1254CE'], grass: ['#35CC33', '#137A38'], electric: ['#FFD20A', '#925E00'], psychic: ['#FF5590', '#BF1254'], ice: ['#55E2F4', '#04768A'], dragon: ['#5F40FF', '#2E12C4'],
    dark: ['#6E5C50', '#302A27'], fairy: ['#FB9AD2', '#B51E88'] };
  const TYPER = Object.keys(TY); for (const k of TYPER) fast({ ['t_' + k + 1]: TY[k][0], ['t_' + k + 2]: TY[k][1] });
  const C = {}; PAL.forEach((p, i) => { C[p[0]] = i; });
  const f = c => typeof c === 'number' ? c : C[c] || 0;
  /* Én tabell per fargesett, som RGBA i ett tall. Figurenes farger legges til etter hvert: eksakte, og like i alle tre. */
  const rgba = (r, g, b) => (255 << 24 | b << 16 | g << 8 | r) >>> 0, hexen = h => rgba(parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16));
  let RGB = [1, 2, 3].map(k => { const u = new Uint32Array(1024); PAL.forEach((p, i) => { u[i] = i ? hexen(p[k]) : 0; }); return u; }), antall = PAL.length;
  const FIGF = new Map();
  function farge(r, g, b) {
    const v = rgba(r, g, b); let n = FIGF.get(v); if (n) return n;
    if (antall >= 65535) return C.K; if (antall >= RGB[0].length) RGB = RGB.map(u => { const s = new Uint32Array(u.length * 2); s.set(u); return s; });
    n = antall++; for (const u of RGB) u[n] = v; FIGF.set(v, n); return n;
  }
  const lum = v => { const k = i => { const q = (v >>> i & 255) / 255; return q <= 0.04045 ? q / 12.92 : Math.pow((q + 0.055) / 1.055, 2.4); }; return 0.2126 * k(0) + 0.7152 * k(8) + 0.0722 * k(16); };
  const kontrast = (a, b) => { const x = lum(RGB[TID][f(a)]), y = lum(RGB[TID][f(b)]); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
  /* Skriftfargen på en flate: hvit når den når 4,5, ellers den av hvit og svart som er tydeligst. */
  const paa = c => { const w = kontrast('W', c); return w >= 4.5 || w >= kontrast('K', c) ? 'W' : 'K'; };
  /* Omriss: ett trinn mørkere enn egen farge. Skygge på bakken: kaldere, ikke bare mørkere. */
  const OUT = {}, SH = {}, o = (a, b) => { a.split(' ').forEach(n => { OUT[C[n]] = C[b]; }); };
  o('snowW snowL', 'snowS'); o('snowM', 'snowD'); o('snowS', 'teal2'); o('snowD teal2', 'dk'); o('leafH leafL leafM', 'leafD'); o('leafD dk ink', 'ink');
  o('stoneL stoneM', 'stoneD'); o('stoneD woodD', 'ink'); o('woodH woodL woodM', 'woodD'); o('wallL wallM', 'woodM');
  o('orL orM', 'orD'); o('blL blM', 'blD'); o('grL grM', 'grD'); o('yeL yeM', 'yeD'); o('redL redM redD', 'redK'); o('orD yeD', 'woodD'); o('blD grD redK raidD', 'ink');
  o('lightW lightY', 'lightO'); o('lightO', 'woodD'); o('raidL raidM', 'raidD'); o('poolA poolB', 'snowS'); o('sea1 sea2 sea3', 'ink');
  const s = (a, b) => { SH[C[a]] = C[b]; };
  s('snowW', 'snowM'); s('snowL', 'snowS'); s('snowM', 'snowS'); s('snowS', 'snowD'); s('poolA', 'poolB'); s('poolB', 'snowM'); s('stoneL', 'stoneM'); s('stoneM', 'stoneD'); s('woodH', 'woodL'); s('woodL', 'woodM'); s('woodM', 'woodD'); OUT[C.pink] = C.ink;

  /* ---------- 2 Lerretet: fargenummer i hele ruter, 0 er tomt. Farger gis som navn eller nummer. ---------- */
  function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function Buf(w, h) { this.w = w; this.h = h; this.d = new Uint16Array(w * h); }
  Buf.prototype = {
    in(x, y) { return x >= 0 && y >= 0 && x < this.w && y < this.h; },
    get(x, y) { return this.in(x, y) ? this.d[y * this.w + x] : 0; },
    set(x, y, c) { if (x >= 0 && y >= 0 && x < this.w && y < this.h) this.d[y * this.w + x] = typeof c === 'number' ? c : f(c); return this; },
    rect(x, y, w, h, c) { const a = Math.max(0, x), b = Math.min(this.w, x + w), y1 = Math.min(this.h, y + h); c = f(c); if (b > a) for (let j = Math.max(0, y); j < y1; j++) this.d.fill(c, j * this.w + a, j * this.w + b); return this; },
    hl(x, y, w, c) { return this.rect(x, y, w, 1, c); }, vl(x, y, h, c) { return this.rect(x, y, 1, h, c); },
    line(x0, y0, x1, y1, c) { c = f(c); let dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1, e = dx + dy; for (;;) { this.set(x0, y0, c); if (x0 === x1 && y0 === y1) break; const e2 = 2 * e; if (e2 >= dy) { e += dy; x0 += sx; } if (e2 <= dx) { e += dx; y0 += sy; } } return this; },
    /* fylt, konveks mangekant med hjørner i hele ruter (kanten er med) */
    poly(p, c) { c = f(c); let y0 = 1e9, y1 = -1e9; for (const q of p) { y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]); } for (let y = y0; y <= y1; y++) { const xs = []; for (let i = 0; i < p.length; i++) { const a = p[i], b = p[(i + 1) % p.length]; if (a[1] === b[1]) { if (a[1] === y) xs.push(a[0], b[0]); continue; } const lo = a[1] < b[1] ? a : b, hi = a[1] < b[1] ? b : a; if (y < lo[1] || y > hi[1]) continue; xs.push(Math.round(lo[0] + (y - lo[1]) / (hi[1] - lo[1]) * (hi[0] - lo[0]))); } if (!xs.length) continue; const a = Math.min.apply(null, xs), b = Math.max.apply(null, xs); this.hl(a, y, b - a + 1, c); } return this; },
    /* fylt ellipse: cx, cy kan være halve. til(x, y) kan begrense. */
    ell(cx, cy, rx, ry, c, til) { c = f(c); for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) { const u = (x + .5 - cx) / rx, v = (y + .5 - cy) / ry; if (u * u + v * v <= 1 && (!til || til(x, y))) this.set(x, y, c); } return this; },
    /* map(nummer) kan bytte farge (C.<navn> tilbake), til(x, y) kan klippe */
    blit(src, dx, dy, map, til) { for (let y = 0; y < src.h; y++) for (let x = 0; x < src.w; x++) { const c = src.d[y * src.w + x]; if (c && (!til || til(dx + x, dy + y))) this.set(dx + x, dy + y, map ? map(c) : c); } return this; },
    swap(x, y, w, h, a, b) { a = f(a); b = f(b); for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) if (this.get(i, j) === a) this.set(i, j, b); return this; },
    /* tegnet rad for rad: tegnene slås opp i kartet k (tegn uten farge er tomme) */
    art(rows, x, y, k) { rows.forEach((r, j) => { for (let i = 0; i < r.length; i++) { const c = k[r[i]]; if (c) this.set(x + i, y + j, c); } }); return this; },
    /* omriss rundt alt som er tegnet: farge fra naboen (OUT) eller én fast */
    outline(col) { const w = this.w, h = this.h, add = []; if (col != null) col = f(col); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { if (this.d[y * w + x]) continue; const n = this.get(x, y + 1) || this.get(x + 1, y) || this.get(x - 1, y) || this.get(x, y - 1); if (n) add.push(x, y, col || OUT[n] || C.ink); } for (let i = 0; i < add.length; i += 3) this.d[add[i + 1] * w + add[i]] = add[i + 2]; return this; },
    /* spredte prikker og streker der fargen er `on` */
    speck(x, y, w, h, on, c, n, seed, len) { on = f(on); c = f(c); const r = rng(seed); for (let i = 0; i < n; i++) { const px = x + Math.floor(r() * w), py = y + Math.floor(r() * h), l = len ? 1 + Math.floor(r() * len) : 1; for (let k = 0; k < l; k++) if (this.get(px + k, py) === on) this.set(px + k, py, c); } return this; },
    /* form fra A: mangekant (prøvd midt i ruta) med fyll og kant av tk ruter innenfor. fyll er en farge eller (x, y) → farge. Formen kan gå utenfor lerretet. */
    form(pts, fyll, kant, tk) { let a = 1e9, b = 1e9, c = -1e9, d = -1e9; for (const p of pts) { a = Math.min(a, p[0]); b = Math.min(b, p[1]); c = Math.max(c, p[0]); d = Math.max(d, p[1]); } a = Math.floor(a); b = Math.floor(b); c = Math.ceil(c); d = Math.ceil(d);
      const w = c - a, m = new Uint8Array(w * (d - b)); for (let y = b; y < d; y++) { const xs = kryss(pts, y + 0.5); for (let k = 0; k + 1 < xs.length; k += 2) m.fill(1, (y - b) * w + Math.max(0, Math.ceil(xs[k] - .5) - a), (y - b) * w + Math.max(0, Math.min(w, Math.ceil(xs[k + 1] - .5) - a))); }
      return this.maske(a, b, w, d - b, m, fyll, kant, tk); },
    /* det samme for en prøve (x, y) → sant innenfor bb = [x0, y0, x1, y1] */
    prov(bb, t, fyll, kant, tk) { const w = bb[2] - bb[0], h = bb[3] - bb[1], m = new Uint8Array(w * h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (t(bb[0] + x, bb[1] + y)) m[y * w + x] = 1; return this.maske(bb[0], bb[1], w, h, m, fyll, kant, tk); },
    maske(x0, y0, w, h, m, fyll, kant, tk = 1) { const fn = typeof fyll === 'function', ff = fn ? 0 : f(fyll), kf = kant ? f(kant) : 0, er = (x, y) => x >= 0 && y >= 0 && x < w && y < h && m[y * w + x] === 1;
      for (let y = Math.max(0, -y0); y < h && y0 + y < this.h; y++) for (let x = Math.max(0, -x0); x < w && x0 + x < this.w; x++) { if (!m[y * w + x]) continue; let k = false; if (kf) for (let d = 1; d <= tk && !k; d++) k = !er(x - d, y) || !er(x + d, y) || !er(x, y - d) || !er(x, y + d);
        const c = k ? kf : fn ? f(fyll(x0 + x, y0 + y)) : ff; if (c) this.d[(y0 + y) * this.w + x0 + x] = c; } return this; }
  };
  /* der linja y krysser kantene, sortert */
  function kryss(p, y) { const xs = []; for (let i = 0, j = p.length - 1; i < p.length; j = i++) { const a = p[i], b = p[j]; if ((a[1] > y) !== (b[1] > y)) xs.push((b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]); } return xs.sort((a, b) => a - b); }
  /* Hard slagskygge nedover til høyre: silhuetten skjøvet n trinn, bare på bakkefarger, hver rute én gang (ferdig = Uint8Array på størrelse med bakken). */
  function skygge(bakke, ferdig, src, ox, oy, n) { for (let y = 0; y < src.h; y++) for (let x = 0; x < src.w; x++) { if (!src.d[y * src.w + x]) continue; for (let k = 1; k <= n; k++) { const tx = ox + x + k, ty = oy + y + ((k + 1) >> 1); if (!bakke.in(tx, ty)) continue; const i = ty * bakke.w + tx; if (ferdig[i]) continue; const to = SH[bakke.d[i]]; if (to) { bakke.d[i] = to; ferdig[i] = 1; } } } }
  /* Klistremerket (C): hvit kant på r ruter rundt silhuetten i S, isblå ytterst nede til høyre, og en hard skygge i bunnens mørke tone. S og dst er like store.
     Gir masken tilbake. o.r = kant, o.sk = skyggens fall (0 = ingen), o.skf = skyggefarge, o.fas = fasetten (0 = ingen). */
  function merke(dst, S, o = {}) {
    const r = o.r == null ? 2 : o.r, sk = o.sk == null ? 2 : o.sk, w = S.w, h = S.h, m = new Uint8Array(w * h), skf = o.skf == null ? C.skBl : f(o.skf), fas = o.fas == null ? C.isbl : f(o.fas);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (S.d[y * w + x]) for (let dy = -r; dy <= r; dy++) { const Y2 = y + dy; if (Y2 < 0 || Y2 >= h) continue; for (let dx = -r; dx <= r; dx++) { const X2 = x + dx; if (X2 >= 0 && X2 < w && dx * dx + dy * dy <= r * r + 1) m[Y2 * w + X2] = 1; } }
    if (sk) for (let y = sk; y < h; y++) for (let x = 1; x < w; x++) if (m[(y - sk) * w + x - 1]) dst.d[y * w + x] = skf;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = y * w + x; if (!m[i]) continue; if (S.d[i]) { dst.d[i] = S.d[i]; continue; }
      const ute = x + 1 < w && y + 1 < h && !m[i + w + 1] && (!m[i + 1] || !m[i + w]); dst.d[i] = fas && ute ? fas : C.W; }
    return m;
  }

  /* sh som i lagringen: 1 er shiny og får gnisten, 2 er den mørke (Shadow), som har figuren sin og ingen gnist. */
  const gnister = sh => sh === true || +sh === 1;
  /* ---------- 3 Blokkskriften F12 (A): strek 2 av 12, åpninger 3, ytre hjørner kuttet. Bare store bokstaver, tall og tegn. Liten v finnes bare i «Lv». ---------- */
  const F12 = { A: '.#####.|#######|##...##|##...##|##...##|#######|#######|##...##|##...##|##...##|##...##|##...##', B: '######.|#######|##...##|##...##|##...##|######.|#######|##...##|##...##|##...##|#######|######.',
    C: '.#####.|#######|##...##|##.....|##.....|##.....|##.....|##.....|##.....|##...##|#######|.#####.', D: '#####..|######.|##..###|##...##|##...##|##...##|##...##|##...##|##...##|##..###|######.|#####..',
    E: '#######|#######|##.....|##.....|##.....|######.|######.|##.....|##.....|##.....|#######|#######', F: '#######|#######|##.....|##.....|##.....|######.|######.|##.....|##.....|##.....|##.....|##.....',
    G: '.#####.|#######|##...##|##.....|##.....|##.####|##.####|##...##|##...##|##...##|#######|.#####.', H: '##...##|##...##|##...##|##...##|##...##|#######|#######|##...##|##...##|##...##|##...##|##...##',
    I: '##|##|##|##|##|##|##|##|##|##|##|##', J: '.....##|.....##|.....##|.....##|.....##|.....##|.....##|.....##|##...##|##...##|#######|.#####.',
    K: '##...##|##..###|##.###.|#####..|####...|###....|###....|####...|#####..|##.###.|##..###|##...##', L: '##.....|##.....|##.....|##.....|##.....|##.....|##.....|##.....|##.....|##.....|#######|#######',
    M: '##....##|###..###|########|########|##.##.##|##.##.##|##....##|##....##|##....##|##....##|##....##|##....##', N: '##....##|###...##|####..##|####..##|##.##.##|##.##.##|##..####|##..####|##...###|##....##|##....##|##....##',
    O: '.#####.|#######|##...##|##...##|##...##|##...##|##...##|##...##|##...##|##...##|#######|.#####.', P: '######.|#######|##...##|##...##|##...##|#######|######.|##.....|##.....|##.....|##.....|##.....',
    Q: '.#####.|#######|##...##|##...##|##...##|##...##|##...##|##...##|##.####|##.####|#######|.#####.', R: '######.|#######|##...##|##...##|##...##|#######|######.|##.###.|##..###|##...##|##...##|##...##',
    S: '.######|#######|##.....|##.....|##.....|######.|.######|.....##|.....##|.....##|#######|######.', T: '######|######|..##..|..##..|..##..|..##..|..##..|..##..|..##..|..##..|..##..|..##..',
    U: '##...##|##...##|##...##|##...##|##...##|##...##|##...##|##...##|##...##|##...##|#######|.#####.', V: '##...##|##...##|##...##|##...##|##...##|##...##|##...##|##...##|.##.##.|.##.##.|..###..|..###..',
    W: '##....##|##....##|##....##|##....##|##....##|##....##|##.##.##|##.##.##|########|########|###..###|##....##', X: '##...##|##...##|##...##|.##.##.|.##.##.|..###..|..###..|.##.##.|.##.##.|##...##|##...##|##...##',
    Y: '##..##|##..##|##..##|##..##|##..##|.####.|..##..|..##..|..##..|..##..|..##..|..##..', Z: '#######|#######|.....##|....###|...###.|..###..|..###..|.###...|###....|##.....|#######|#######',
    0: '.#####.|#######|##...##|##...##|##...##|##...##|##...##|##...##|##...##|##...##|#######|.#####.', 1: '..##..|.###..|####..|..##..|..##..|..##..|..##..|..##..|..##..|..##..|######|######',
    2: '.#####.|#######|##...##|.....##|.....##|...####|..####.|.###...|###....|##.....|#######|#######', 3: '######.|#######|.....##|.....##|.....##|..####.|..#####|.....##|.....##|.....##|#######|######.',
    4: '....###|...####|..#####|.###.##|###..##|##...##|#######|#######|.....##|.....##|.....##|.....##', 5: '#######|#######|##.....|##.....|##.....|######.|#######|.....##|.....##|.....##|#######|######.',
    6: '.#####.|#######|##.....|##.....|##.....|######.|#######|##...##|##...##|##...##|#######|.#####.', 7: '#######|#######|.....##|.....##|....###|....##.|...###.|...##..|..###..|..##...|..##...|..##...',
    8: '.#####.|#######|##...##|##...##|##...##|.#####.|.#####.|##...##|##...##|##...##|#######|.#####.', 9: '.#####.|#######|##...##|##...##|##...##|#######|.######|.....##|.....##|.....##|#######|.#####.',
    '+': '......|......|..##..|..##..|..##..|######|######|..##..|..##..|..##..|......|......', '%': '###...##|###..##.|###..##.|....##..|....##..|...##...|...##...|..##....|..##....|.##..###|.##..###|##...###',
    '!': '##|##|##|##|##|##|##|##|..|..|##|##', v: '.......|.......|.......|.......|.......|##...##|##...##|##...##|.##.##.|.##.##.|..###..|..###..',
    '-': '.....|.....|.....|.....|.....|#####|#####|.....|.....|.....|.....|.....', '.': '..|..|..|..|..|..|..|..|..|..|##|##', ',': '...|...|...|...|...|...|...|...|...|.##|.##|##.',
    /* Lagt til i pix.js, i samme strek: norske tegn, É, og tegnene i navn, tid og regnestykker. */
    'Æ': '.##########|###########|##...##....|##...##....|##...##....|##########.|##########.|##...##....|##...##....|##...##....|##...######|##...######', 'Ø': '..#######|.########|.##..####|.##..####|.##.##.##|.##.##.##|.####..##|.####..##|.###...##|.###...##|########.|#######..',
    'Å': '..###..|..#.#..|..###..|.#####.|#######|##...##|##...##|#######|#######|##...##|##...##|##...##', 'É': '....##.|...##..|#######|#######|##.....|##.....|######.|######.|##.....|##.....|#######|#######',
    '/': '....##|....##|....##|...##.|...##.|..##..|..##..|.##...|.##...|##....|##....|##....', ':': '..|..|..|##|##|..|..|..|##|##|..|..', "'": '.##|.##|##.|...|...|...|...|...|...|...|...|...',
    '×': '.......|.......|.......|##...##|###.###|.#####.|..###..|.#####.|###.###|##...##|.......|.......', '?': '.#####.|#######|##...##|.....##|.....##|...####|..####.|..##...|..##...|.......|..##...|..##...',
    '(': '..##|.###|###.|##..|##..|##..|##..|##..|##..|###.|.###|..##', ')': '##..|###.|.###|..##|..##|..##|..##|..##|..##|.###|###.|##..',
    '→': '..........|..........|.....##...|.....###..|......###.|##########|##########|......###.|.....###..|.....##...|..........|..........',
    '✓': '..........|..........|........##|.......###|......###.|##...###..|###.###...|.#####....|..###.....|...#......|..........|..........',
    '♀': '.######.|########|##....##|##....##|########|.######.|...##...|...##...|.######.|.######.|...##...|...##...', '♂': '.....#####|.....#####|.......###|......####|.######.##|#######...|##...##...|##...##...|##...##...|##...##...|#######...|.#####....' };
  const F = {}, GLY = new Map(); for (const k in F12) F[k] = F12[k].split('|');
  /* Tegnene slik de står i skriften: { l, mangler }. Ukjente tegn mister aksenten, og finnes de fortsatt ikke, blir de en strek og konsollen sier fra. kan(s): alle tegnene finnes. */
  const NORM = new Map(), tegnene = s => { s = String(s == null ? '' : s); let v = NORM.get(s); if (v) return v; v = { l: null, mangler: '' };
    v.l = [...s.replace(/[’‘`´]/g, "'").replace(/[–—−]/g, '-').replace(/…/g, '...').replace(/\s/g, ' ')].map((c, i, a) => { if (c === ' ') return c; if (c === 'v' && a[i - 1] === 'L' && !/\p{L}/u.test(a[i + 1] || '')) return 'v'; const u = c.toUpperCase(), e = F[u] ? u : u.normalize('NFD')[0]; if (F[e]) return e; v.mangler += c; return '-'; });
    if (NORM.size > 800) NORM.clear(); NORM.set(s, v); return v; };
  const norm = s => { const v = tegnene(s); if (v.mangler) sagt('tekst', s, `blokkskriften mangler ${v.mangler}`); return v.l; }, kan = s => !tegnene(s).mangler;
  /* Et tegn i størrelse sk som striper [x, y, lengde …]. Fra størrelse 2 kuttes alle ytre hjørner. */
  function glyf(ch, sk) {
    const key = ch + sk; let l = GLY.get(key); if (l) return l; l = []; const g = F[ch], gw = g[0].length, k = sk - 1, on = (i, j) => j >= 0 && j < 12 && i >= 0 && i < gw && g[j][i] === '#', W = gw * sk, m = new Uint8Array(W * 12 * sk);
    for (let j = 0; j < 12; j++) for (let i = 0; i < gw; i++) { if (!on(i, j)) continue; const tl = !on(i - 1, j) && !on(i, j - 1), tr = !on(i + 1, j) && !on(i, j - 1), bl = !on(i - 1, j) && !on(i, j + 1), br = !on(i + 1, j) && !on(i, j + 1);
      for (let v = 0; v < sk; v++) for (let u = 0; u < sk; u++) if (!(k && ((tl && u + v < k) || (tr && (sk - 1 - u) + v < k) || (bl && u + (sk - 1 - v) < k) || (br && (sk - 1 - u) + (sk - 1 - v) < k)))) m[(j * sk + v) * W + i * sk + u] = 1; }
    for (let y = 0; y < 12 * sk; y++) for (let x = 0; x < W; x++) if (m[y * W + x]) { let n = 1; while (x + n < W && m[y * W + x + n]) n++; l.push(x, y, n); x += n; }
    GLY.set(key, l); return l;
  }
  const str = h => Math.max(1, Math.min(4, Math.round((h || 12) / 12)));
  function bredde(s, hoyde, o = {}) { const sk = str(hoyde), gap = o.gap == null ? 2 : o.gap; let w = 0; for (const ch of norm(s)) w += (ch === ' ' ? 2 + gap : F[ch][0].length + gap) * sk; return Math.max(0, w - gap * sk); }
  /* valg: sk = skyggefarge, skd = skyggens lengde (vanlig: 1 per 12), gap = luft mellom tegn (2, eller 1 når et navn ellers ikke får plass). Gir x etter siste tegn. */
  function tekst(b, s, x, y, hoyde, c, o = {}) {
    const sk = str(hoyde), gap = o.gap == null ? 2 : o.gap, l = norm(s);
    const ett = (d, cc) => { let cx = x; for (const ch of l) { if (ch === ' ') { cx += (2 + gap) * sk; continue; } const g = glyf(ch, sk); for (let i = 0; i < g.length; i += 3) b.rect(cx + g[i] + d, y + g[i + 1] + d, g[i + 2], 1, cc); cx += (F[ch][0].length + gap) * sk; } return cx - gap * sk; };
    if (o.sk) for (let d = 1; d <= (o.skd || sk); d++) ett(d, f(o.sk));
    return ett(0, f(c));
  }
  /* Størst mulig: den første av høydene, med 2 og så 1 rute mellom bokstavene, som får plass i maks ruter. */
  function passer(s, maks, hoyder) { for (const h of hoyder) for (const gap of [2, 1]) if (bredde(s, h, { gap }) <= maks) return { h, gap, w: bredde(s, h, { gap }) }; const h = hoyder[hoyder.length - 1]; return { h, gap: 1, w: bredde(s, h, { gap: 1 }) }; }

  /* ---------- 4 Kjempebokstaven (C): mangekanter i et nett som er 10 høyt, [bredde, omriss, klipp …], og en liste som starter med '+' legges til.
     Bare til én bokstav eller ett tall i 148–232 ruter bak alt annet, skåret av kanten og dreid −5 til 5 grader. ---------- */
  const GL = {
    A: [6, [0, 10, 1.4, 0, 4.6, 0, 6, 10], [2.2, 10, 2.5, 7.6, 3.5, 7.6, 3.8, 10], [2.5, 5.4, 2.8, 2.6, 3.2, 2.6, 3.5, 5.4]],
    B: [6, [0, 0, 4.6, 0, 6, 1.4, 6, 4.2, 5.2, 5, 6, 5.8, 6, 8.6, 4.6, 10, 0, 10], [2.2, 2.2, 3.8, 2.2, 3.8, 3.9, 2.2, 3.9], [2.2, 6.1, 3.8, 6.1, 3.8, 7.8, 2.2, 7.8]],
    C: [6, [1.4, 0, 6, 0, 6, 10, 1.4, 10, 0, 8.6, 0, 1.4], [6, 3.3, 2.2, 2.2, 2.2, 7.8, 6, 6.7]],
    D: [6, [0, 0, 4.4, 0, 6, 1.8, 6, 8.2, 4.4, 10, 0, 10], [2.2, 2.2, 3.8, 2.9, 3.8, 7.1, 2.2, 7.8]],
    E: [5.6, [0, 0, 5.6, 0, 5.6, 10, 0, 10], [2.2, 2.2, 5.6, 2.1, 5.6, 6.5, 4.7, 6.3, 4.7, 3.9, 2.2, 3.9], [2.2, 6.1, 4.7, 6.1, 4.7, 6.3, 5.6, 6.3, 5.6, 7.9, 2.2, 7.8]],
    F: [5.6, [0, 0, 5.6, 0, 5.6, 10, 0, 10], [2.2, 2.2, 5.6, 2.1, 5.6, 6.5, 4.7, 6.3, 4.7, 3.9, 2.2, 3.9], [2.2, 6.1, 4.7, 6.1, 4.7, 6.3, 5.6, 6.3, 5.6, 10, 2.2, 10]],
    G: [6, [1.4, 0, 6, 0, 6, 10, 1.4, 10, 0, 8.6, 0, 1.4], [6, 3.1, 2.2, 2.2, 2.2, 7.8, 3.8, 7.8, 3.8, 6.4, 3.2, 6.4, 3.2, 4.6, 6, 4.6]],
    H: [6, [0, 0, 6, 0, 6, 10, 0, 10], [2.2, 0, 3.8, 0, 3.8, 3.7, 2.2, 4.1], [2.2, 6.3, 3.8, 5.9, 3.8, 10, 2.2, 10]],
    I: [2.4, [0, .3, 2.4, 0, 2.4, 10, 0, 9.7]],
    J: [5.8, [3.4, 0, 5.8, 0, 5.8, 8.4, 4.4, 10, 0, 10, 0, 6.2, 2.2, 6.4, 2.2, 7.7, 3.4, 7.7]],
    K: [6, [0, 0, 2.3, 0, 2.3, 3.6, 3.9, 0, 6, 0, 3.7, 4.8, 6, 10, 3.8, 10, 2.3, 6.2, 2.3, 10, 0, 10]],
    L: [5.4, [0, 0, 2.3, 0, 2.3, 7.8, 5.4, 7.6, 5.4, 10, 0, 10]],
    M: [7.6, [0, 0, 2.2, 0, 3.8, 3.6, 5.4, 0, 7.6, 0, 7.6, 10, 5.4, 10, 5.4, 4.6, 3.8, 8, 2.2, 4.6, 2.2, 10, 0, 10]],
    N: [6.4, [0, 0, 2.2, 0, 4.2, 4.8, 4.2, 0, 6.4, 0, 6.4, 10, 4.2, 10, 2.2, 5.2, 2.2, 10, 0, 10]],
    O: [6, [1.6, 0, 6, 0, 6, 8.4, 4.4, 10, 0, 10, 0, 1.6], [2.2, 2.6, 3.8, 2.2, 3.8, 7.4, 2.2, 7.8]],
    P: [6, [0, 0, 4.6, 0, 6, 1.4, 6, 4.8, 4.6, 6.2, 2.3, 6.2, 2.3, 10, 0, 10], [2.2, 2.2, 3.8, 2.2, 3.8, 4, 2.2, 4]],
    Q: [6, [1.6, 0, 6, 0, 6, 8.4, 4.4, 10, 0, 10, 0, 1.6], [2.2, 2.6, 3.8, 2.2, 3.8, 7.4, 2.2, 7.8], ['+', 3.4, 7.4, 6.4, 10.6, 4.4, 10.6, 2.6, 8.6]],
    R: [6, [0, 0, 4.6, 0, 6, 1.4, 6, 4.4, 4.9, 5.5, 6, 10, 3.7, 10, 2.8, 6.2, 2.3, 6.2, 2.3, 10, 0, 10], [2.2, 2.2, 3.8, 2.2, 3.8, 4, 2.2, 4]],
    S: [6, [1.6, 0, 4.6, 0, 6, 1.4, 6, 2.9, 3.8, 2.9, 3.8, 2.2, 2.2, 2.2, 2.2, 3.9, 4.6, 3.9, 6, 5.2, 6, 8.6, 4.4, 10, 1.4, 10, 0, 8.6, 0, 7.1, 2.2, 7.1, 2.2, 7.8, 3.8, 7.8, 3.8, 6.1, 1.4, 6.1, 0, 4.8, 0, 1.6]],
    T: [6, [0, 0, 6, 0, 6, 2.4, 4.1, 2.2, 4.1, 10, 1.9, 10, 1.9, 2.2, 0, 2.4]],
    U: [6, [0, 0, 6, 0, 6, 8.4, 4.4, 10, 0, 10], [2.2, 0, 3.8, 0, 3.8, 7.6, 2.2, 7.9]],
    V: [6.2, [0, 0, 2.3, 0, 3.1, 6.2, 3.9, 0, 6.2, 0, 4.3, 10, 1.9, 10]],
    W: [8, [0, 0, 2.1, 0, 2.7, 5.6, 4, 1.6, 5.3, 5.6, 5.9, 0, 8, 0, 6.6, 10, 4.9, 10, 4, 6.6, 3.1, 10, 1.4, 10]],
    X: [6, [0, 0, 2.3, 0, 3, 2.9, 3.7, 0, 6, 0, 4.3, 5, 6, 10, 3.7, 10, 3, 7.1, 2.3, 10, 0, 10, 1.7, 5]],
    Y: [6, [0, 0, 2.3, 0, 3, 3.4, 3.7, 0, 6, 0, 4.1, 6, 4.1, 10, 1.9, 10, 1.9, 6]],
    Z: [6, [0, 0, 6, 0, 6, 2.2, 3, 7.7, 6, 7.6, 6, 10, 0, 10, 0, 7.8, 3, 2.3, 0, 2.4]],
    0: [6, [1.4, 0, 6, 0, 6, 8.6, 4.6, 10, 0, 10, 0, 1.4], [2.2, 2.2, 3.8, 2.2, 3.8, 7.8, 2.2, 7.8]],
    1: [4, [.2, 1.9, 2, 0, 4, 0, 4, 10, 1.8, 10, 1.8, 3, .2, 3.8]],
    2: [6, [0, 0, 4.6, 0, 6, 1.4, 6, 4.6, 2.9, 7.7, 6, 7.6, 6, 10, 0, 10, 0, 7.4, 3.7, 3.9, 3.7, 2.2, 0, 2.4]],
    3: [6, [0, 0, 4.6, 0, 6, 1.4, 6, 4.2, 5.2, 5, 6, 5.8, 6, 8.6, 4.6, 10, 0, 10], [0, 2.3, 3.8, 2.2, 3.8, 3.9, 0, 4.1], [0, 5.9, 3.8, 6.1, 3.8, 7.8, 0, 7.7]],
    4: [6.4, [2.6, 0, 5.6, 0, 5.6, 5.4, 6.4, 5.4, 6.4, 7.6, 5.6, 7.6, 5.6, 10, 3.4, 10, 3.4, 7.8, 0, 7.8, 0, 5.6], [2.4, 5.5, 3.4, 2.8, 3.4, 5.5]],
    5: [6, [0, 0, 6, 0, 6, 2.2, 2.2, 2.4, 2.2, 3.8, 4.6, 3.6, 6, 5, 6, 8.6, 4.6, 10, 0, 10, 0, 7.6, 3.8, 7.8, 3.8, 5.9, 0, 6.1]],
    6: [6, [1.6, 0, 6, 0, 6, 2.2, 2.2, 2.4, 2.2, 3.8, 4.6, 3.6, 6, 5, 6, 8.6, 4.6, 10, 0, 10, 0, 1.6], [2.2, 5.9, 3.8, 5.9, 3.8, 7.8, 2.2, 7.8]],
    7: [6, [0, 0, 6, 0, 6, 2.4, 3.3, 10, .9, 10, 3.5, 2.2, 0, 2.4]],
    8: [6, [1.2, 0, 4.8, 0, 6, 1.2, 6, 4.2, 5.3, 5, 6, 5.8, 6, 8.8, 4.8, 10, 1.2, 10, 0, 8.8, 0, 5.8, .7, 5, 0, 4.2, 0, 1.2], [2.2, 2.2, 3.8, 2.2, 3.8, 3.8, 2.2, 3.8], [2.2, 6.1, 3.8, 6.1, 3.8, 7.8, 2.2, 7.8]],
    9: [6, [1.4, 0, 6, 0, 6, 8.4, 4.4, 10, 0, 10, 0, 7.8, 3.8, 7.6, 3.8, 6.2, 1.4, 6.4, 0, 5, 0, 1.4], [2.2, 2.2, 3.8, 2.2, 3.8, 4.1, 2.2, 4.1]],
    '/': [5.6, [3.6, 0, 5.6, 0, 2, 10, 0, 10]],
    '+': [6, [1.9, 2.2, 4.1, 2.2, 4.1, 3.9, 6, 3.9, 6, 6.1, 4.1, 6.1, 4.1, 7.8, 1.9, 7.8, 1.9, 6.1, 0, 6.1, 0, 3.9, 1.9, 3.9]],
    '%': [7.4, [5.2, 0, 7.2, 0, 2.2, 10, .2, 10], ['+', 0, 0, 3, 0, 3, 3.6, 0, 3.6], ['+', 4.4, 6.4, 7.4, 6.4, 7.4, 10, 4.4, 10]],
    '>': [7.6, [0, 3.8, 3.6, 3.8, 3.6, 1.2, 7.6, 5, 3.6, 8.8, 3.6, 6.2, 0, 6.2]],
    '<': [7.6, [7.6, 3.8, 4, 3.8, 4, 1.2, 0, 5, 4, 8.8, 4, 6.2, 7.6, 6.2]],
    '.': [2.4, [0, 7.6, 2.4, 7.6, 2.4, 10, 0, 10]],
    '-': [4, [0, 3.9, 4, 3.9, 4, 6.1, 0, 6.1]],
    '!': [2.4, [0, 0, 2.4, 0, 2.2, 6.6, .2, 6.6], ['+', 0, 7.7, 2.4, 7.7, 2.4, 10, 0, 10]],
  };
  function kjempe(b, s, x, y, hoyde, c, o = {}) {
    const u = hoyde / 10, l = [...String(s).toUpperCase()].map(ch => GL[ch]), full = l.reduce((w, g) => w + (g ? Math.round(g[0] * u + u) : 3 * u), 0) - u, g0 = (o.grad || 0) * Math.PI / 180, cs = Math.cos(g0), sn = Math.sin(g0), cx = o.om ? o.om[0] : x + full / 2, cy = o.om ? o.om[1] : y + hoyde / 2, T = new Buf(b.w, b.h);
    const flate = (p, v, ox) => { const q = []; for (let i = 0; i < p.length; i += 2) { const X = ox + p[i] * u, Y = y + p[i + 1] * u; q.push([cs * X - sn * Y + cx - cs * cx + sn * cy, sn * X + cs * Y + cy - sn * cx - cs * cy]); }
      let y0 = 1e9, y1 = -1e9; for (const p of q) { y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); }
      for (let Y = Math.max(0, Math.ceil(y0 - .5)); Y <= Math.min(T.h - 1, Math.floor(y1 - .5)); Y++) { const xs = kryss(q, Y + .5); for (let k = 0; k + 1 < xs.length; k += 2) { const a = Math.max(0, Math.ceil(xs[k] - .5)), e = Math.min(T.w, Math.ceil(xs[k + 1] - .5)); if (e > a) T.d.fill(v, Y * T.w + a, Y * T.w + e); } } };
    let ox = x; c = f(c); for (const g of l) { if (!g) { ox += 3 * u; continue; } T.d.fill(0); for (let k = 1; k < g.length; k++) { const p = g[k]; if (p[0] === '+') flate(p.slice(1), 1, ox); else flate(p, k === 1 ? 1 : 0, ox); } for (let i = 0; i < T.d.length; i++) if (T.d[i]) b.d[i] = c; ox += Math.round(g[0] * u + u); }
    return b;
  }

  /* ---------- 5 Platefamilien (A) og byens skilt og kuppel (B), rett i en Buf. st = tilstanden: dy = trykket ned så mange ruter, trykt = uten lys stripe,
     mork = en annen knapp er trykket. ---------- */
  const IKON = { normal: ['..######..', '.##....##.', '##......##', '#........#', '#........#', '#........#', '#........#', '##......##', '.##....##.', '..######..'],
    fire: ['....#.....', '...##.....', '...###..#.', '..####.##.', '.########.', '.########.', '####.#####', '###...####', '.##...###.', '..######..'],
    water: ['....##....', '....##....', '...####...', '...####...', '..######..', '.########.', '.########.', '.#.######.', '.##.#####.', '..######..'],
    electric: ['......###.', '.....###..', '....###...', '...###....', '..#######.', '.#######..', '....###...', '...###....', '..###.....', '.###......'],
    grass: ['......####', '....######', '...####.##', '..####.###', '.####.####', '.###.####.', '.##.####..', '.#.####...', '#.###.....', '#.........'],
    ice: ['....##....', '.#..##..#.', '..#.##.#..', '...####...', '##########', '##########', '...####...', '..#.##.#..', '.#..##..#.', '....##....'],
    fighting: ['..#######.', '.##.#.#.##', '.##.#.#.##', '.#########', '.#########', '.#######.#', '..########', '...######.', '...######.', '..........'],
    poison: ['..######..', '.########.', '##.####.##', '#...##...#', '##.####.##', '.########.', '..######..', '..#.##.#..', '..#.##.#..', '..........'],
    ground: ['....##....', '...####...', '..######..', '.########.', '..........', '##########', '..........', '.########.', '..........', '..######..'],
    flying: ['.......###', '.....#####', '...#######', '.########.', '########..', '.....###..', '...####...', '.#####....', '...##.....', '..........'],
    psychic: ['..........', '..######..', '.##....##.', '##..##..##', '#..####..#', '#..####..#', '##..##..##', '.##....##.', '..######..', '..........'],
    bug: ['.#......#.', '..#....#..', '...####...', '..######..', '###.##.###', '..######..', '###.##.###', '..######..', '###.##.###', '...####...'],
    rock: ['...#####..', '..#######.', '.####.####', '####...###', '###.....##', '##########', '####.#####', '.###.####.', '..##.###..', '..........'],
    ghost: ['..######..', '.########.', '##.####.##', '##.####.##', '##########', '##########', '##########', '##########', '#.##..##.#', '#..#..#..#'],
    dragon: ['.....##...', '....###...', '..######..', '.####.###.', '##########', '##########', '.....####.', '..#######.', '.#.#.###..', '..........'],
    dark: ['...#####..', '..####....', '.####.....', '.###......', '####......', '####......', '.###......', '.####....#', '..####..##', '...######.'],
    steel: ['...####...', '..######..', '.###..###.', '###....###', '##......##', '##......##', '###....###', '.###..###.', '..######..', '...####...'],
    fairy: ['.##....##.', '####..####', '##########', '##########', '.########.', '..######..', '...####...', '....##....', '..........', '..........'] };
  const GNIST = ['...s...', '...s...', '..sss..', 'sssssss', '..sss..', '...s...', '...s...'];
  const GNISTL = ['..s..', '..s..', 'sssss', '..s..', '..s..'];
  const PIL = ['.....KK.............', '....KKK.............', '...KKKK.............', '..KKKKKKKKKKKKKKKK..', '.KKKKKKKKKKKKKKKKKK.', 'KKKKKKKKKKKKKKKKKKKK', '.KKKKKKKKKKKKKKKKKK.', '..KKKKKKKKKKKKKKKK..', '...KKKK.............', '....KKK.............', '.....KK.............'];
  const seks = (x, y, w, h) => { const d = Math.round(h / 2 * 0.577); return [[x, y + h / 2], [x + d, y], [x + w - d, y], [x + w, y + h / 2], [x + w - d, y + h], [x + d, y + h]]; };
  const okt = (x, y, w, h, c) => [[x + c, y], [x + w - c, y], [x + w, y + c], [x + w, y + h - c], [x + w - c, y + h], [x + c, y + h], [x, y + h - c], [x, y + c]];
  const mod = (a, n) => (a % n + n) % n, prikk = (x, y) => { x = mod(x, 6); y = mod(y, 6); return (x === 0 && y === 0) || (x === 3 && y === 3); };
  const AV = ['PD', 'PD', 'PL'], FLAT = ['PD', 'PD', 'PD'], FARGE = { blaa: ['B1', 'B2', 'B3'], rod: ['R1', 'R2', 'R3'] }; for (const k in HUS) FARGE[k] = HUS[k].f;
  const tonene = v => Array.isArray(v) ? v : FARGE[v] || FARGE.blaa;
  const KF = { F: 'GR', D: 'GR', C: 'BW', B: 'BW', A: 'W', S: 'W', SS: 'OR', 'SS+': 'OR' };
  const typ = t => typeof t === 'number' ? TYPER[t] || 'normal' : TY[String(t || '').toLowerCase()] ? String(t).toLowerCase() : 'normal';
  const T = {
    seks, okt, prikk,
    prikker(b, x0, y0, x1, y1, a = 'PL', c = 'PD', ox = 0, oy = 0) { a = f(a); c = f(c); for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) b.set(x, y, prikk(x + ox, y + oy) ? c : a); },
    myntet(b, x, y) { b.prov([x - 1, y - 1, x + 13, y + 13], (X, Y) => { const dx = X + 0.5 - x - 6, dy = Y + 0.5 - y - 6; return dx * dx + dy * dy <= 36; }, 'OR', 'K'); b.rect(x + 3, y + 3, 2, 4, 'Y1'); b.rect(x + 5, y + 2, 2, 1, 'Y1'); },
    /* Hvordan prisen settes: { s, h, gap, luft, w }. maks(h) er plassen det svarte feltet har når skriften er h høy. Først strammes bokstavene og luften i feltet, så går skriften til 12. */
    prisP(s, mynt, maks) { const v = (s, h, gap, luft) => ({ s, h, gap, luft, w: bredde(s, h, { gap }) + (mynt ? 16 : 0) }); for (const [h, gap, luft] of [[24, 2, 8], [24, 1, 8], [24, 1, 5], [12, 2, 6], [12, 1, 5]]) { const p = v(s, h, gap, luft); if (p.w + 2 * luft <= maks(h)) return p; }
      sagt('pris', s); let q = String(s), p; do { q = q.slice(0, -1).trimEnd(); p = v(q + '...', 12, 1, 5); } while (q.length > 1 && p.w + 10 > maks(12)); return p; },
    /* Det svarte feltet med pris eller gevinst, midt på cx: 30 høyt med skrift i 24, eller 18 høyt med skrift i 12. */
    pris(b, cx, y, s, mynt, st = {}, p = null) { p = p || T.prisP(s, mynt, () => 1e9); const stor = p.h > 12, tx = Math.round(cx - p.w / 2); if (!stor) y += 6; b.form(okt(tx - p.luft, y, p.w + 2 * p.luft, stor ? 30 : 18, stor ? 4 : 3), 'K'); if (mynt) T.myntet(b, tx, y + (stor ? 9 : 3)); tekst(b, p.s, tx + (mynt ? 16 : 0), y + 3, p.h, st.mork ? 'GR' : 'OR', { gap: p.gap }); },
    /* Hovedknappen, sekskanten: hvit strek, svart omriss, ordet i 24 og prisen under. o.cx = midten av det som synes, o.syn = hvor bredt det synes. */
    hoved(b, x, y, w, h, ord, pris, o = {}, st = {}) {
      const t = o.av ? AV : st.mork ? AV : tonene(o.farge || 'rod'), dy = st.dy || 0, cx = o.cx || x + (w >> 1);
      b.form(seks(x - 4, y - 3, w + 8, h + 6), st.mork ? 'BW' : 'W'); y += dy; const y0 = y;
      b.form(seks(x, y, w, h - dy), (X, Y) => Y < y0 + 5 ? t[st.trykt ? 1 : 0] : Y >= y0 + h - 10 ? t[2] : t[1], 'K', 2);
      const kant = Math.floor(Math.round(h / 2 * 0.577) * (1 - 5 / (h / 2))), p = passer(ord, 2 * Math.min(cx - x - kant, x + (o.syn || w - kant) - cx) - 10, [24, 12]), sf = t === AV ? 'GR' : paa(t[1]), to = pris || o.av;
      tekst(b, ord, Math.round(cx - p.w / 2), y + (to ? 5 : (h >> 1) - 13) + (24 - p.h >> 1), p.h, sf, sf === 'W' ? { sk: t[2], gap: p.gap } : { gap: p.gap });
      /* feltet står 3 ruter fra det svarte omrisset, der sekskanten er smalest ved hjørnet av feltet, og 3 fra skjermkanten */
      if (pris && !o.av) { const d = Math.round(h / 2 * 0.577), k = hh => d * (hh > 12 ? h - 12 - h / 2 : h - 17 - h / 2) / (h / 2) + 5; T.pris(b, cx, y + h - 38, pris, o.mynt, st, T.prisP(pris, o.mynt, hh => 2 * Math.min(cx - x - k(hh), o.syn ? x + o.syn - 3 - cx : x + w - k(hh) - cx))); }
    },
    /* Hovedknappen, kuppelen i byen (formen fra B, streken fra A). cx, y1 = midten av grunnlinja. Ordet i 36, eller 24 med pris under.
       o.av = grå i én flat tone, med ordet i 24 og plass til grunnen under. */
    kuppel(b, cx, y1, rx, ry, ord, pris, o = {}, st = {}) {
      const t = o.av ? FLAT : st.mork ? AV : tonene(o.farge || 'rod'), dy = st.dy || 0, el = (x, y, X, Y, a, c) => { const u = (x + .5 - X) / a, v = (y + .5 - Y) / c; return u * u + v * v; }, q = y1 + dy, c1 = f(t[st.trykt ? 1 : 0]), c2 = f(t[1]), c3 = f(t[2]);
      for (let y = y1 - ry - 5; y < y1; y++) for (let x = cx - rx - 5; x < cx + rx + 5; x++) { if (el(x, y, cx, q, rx, ry) <= 1) b.set(x, y, el(x, y, cx + 6, q + 8, rx, ry) > 1 ? c1 : el(x, y, cx, q + 26, rx * 1.3, 40) < 1 ? c3 : c2); else if (el(x, y, cx, y1, rx + 2, ry + 2) <= 1) b.set(x, y, C.K); else if (el(x, y, cx, y1, rx + 5, ry + 5) <= 1) b.set(x, y, st.mork ? C.BW : C.W); }
      const to = pris || o.av, topp = to ? 63 : 52, p = passer(ord, 2 * rx * Math.sqrt(1 - Math.pow((topp - 3) / ry, 2)) - 12, to ? [24, 12] : [36, 24, 12]), sf = t === AV || t === FLAT ? 'GR' : paa(t[1]);
      tekst(b, ord, Math.round(cx - p.w / 2), q - topp + ((to ? 24 : 36) - p.h >> 1), p.h, sf, sf === 'W' ? { sk: t[2], gap: p.gap } : { gap: p.gap }); if (pris && !o.av) T.pris(b, cx, q - 34, pris, o.mynt, st, T.prisP(pris, o.mynt, () => 2 * (rx * Math.sqrt(1 - Math.pow(34 / ry, 2)) - 6)));
    },
    /* Vanlig knapp: åttekant i én ren farge, lys stripe øverst og skygge nederst. o.av = grå, uten stripe og uten skygge på skriften.
       o.grunn = hvor mange ruter ned ordet (i 12) står når grunnen skal stå under: da er hele flaten én tone. o.pris (og o.mynt) = pris eller gevinst i 12 på svart under ordet. */
    /* Knappen med pris: raden ordet (ph høyt) starter på, og lufta det trenger på hver side der: hjørnekuttet på den raden + omrisset (2) + 6 ruter (STIL.md §4). */
    prisOrd(h, ph) { const y = 5 + Math.max(0, (h - 32 - ph >> 1) - 1); return { y, luft: Math.max(0, 10 - y) + 8 }; },
    knapp(b, x, y, w, h, farger, ord, o = {}, st = {}) {
      const graa = o.av || st.mork, t = o.grunn ? FLAT : graa ? AV : tonene(farger); y += st.dy || 0; b.form(okt(x, y, w, h, o.c || 10), (X, Y) => Y < y + 5 ? t[st.trykt ? 1 : 0] : Y >= y + h - 7 ? t[2] : t[1], 'K', 2);
      const pr = o.pris && !o.av, by = h - 27; if (!ord) return; let p, oy; const sf = graa ? 'GR' : paa(t[1]);
      if (pr) for (const ph of o.hoyde === 12 || h < 56 ? [12] : [24, 12]) { const q = T.prisOrd(h, ph); p = passer(ord, w - 2 * q.luft, [ph]); oy = q.y; if (p.w <= w - 2 * q.luft) break; }
      else { p = passer(ord, w - 12, o.hoyde === 12 || o.grunn ? [12] : [24, 12]); oy = o.grunn || Math.round((h - p.h) / 2) - 1; }
      tekst(b, ord, x + Math.round((w - p.w) / 2), y + oy, p.h, sf, sf === 'W' ? { sk: 'K', gap: p.gap } : { gap: p.gap });
      if (pr) T.pris(b, x + w / 2, y + by - 6, o.pris, o.mynt, st, T.prisP(o.pris, o.mynt, hh => hh > 12 ? 0 : w - 10));
    },
    tilbake(b, x, y, w, h, ord, st = {}) {
      y += st.dy || 0; b.form(okt(x, y, w, h, 10), (X, Y) => Y < y + 5 ? (st.mork ? 'PD' : st.trykt ? 'BW' : 'W') : Y >= y + h - 7 ? (st.mork ? 'PL' : 'WM') : st.mork ? 'PD' : 'BW', 'K', 2); const c = st.mork ? 'GR' : 'K';
      b.art(PIL, x + ((w - 20) >> 1), y + 7, { K: c }); const p = passer(ord, w - 8, [12]); tekst(b, ord, x + Math.round((w - p.w) / 2), y + 22, 12, c, { gap: p.gap });
    },
    /* o.les = ordet står i lesskriften i stedet (LES), når raden er trang */
    fane(b, x, y, w, ord, valgt, st = {}, o = {}) { y += st.dy || 0; b.form(seks(x, y, w, 40), valgt ? (st.mork ? 'BW' : 'W') : 'PD', 'K', 2); if (o.les) return; const hs = String(ord).length > 2 || o.hoyde === 12 ? 12 : 24, p = o.gap ? { h: hs, gap: o.gap, w: bredde(ord, hs, { gap: o.gap }) } : passer(ord, w - 12, String(ord).length > 2 ? [12] : [24, 12]); tekst(b, ord, x + Math.round((w - p.w) / 2), y + (40 - p.h >> 1), p.h, valgt ? 'K' : st.mork ? 'GR' : 'W', { gap: p.gap }); },
    karb: k => k === 'SS+' ? 39 : k.length > 1 ? 31 : bredde(k, 24),
    /* karakteren i 24 (eller 48, da med hard skygge): SS har 3 ruter mellom (o.tett: 2, når et navn trenger plassen), og plusset er halvt så høyt og hevet */
    kar(b, x, y, k, o = {}) { const h = o.hoyde || 24, n = h / 24, c = o.farge || KF[k] || 'W', v = o.sk ? { sk: o.sk, skd: 2 } : {}, s2 = o.tett ? 16 : 17; if (k.length === 1) { tekst(b, k, x, y, h, c, v); return; } tekst(b, 'S', x, y, h, c, v); tekst(b, 'S', x + s2 * n, y, h, c, v); if (k === 'SS+') tekst(b, '+', x + (s2 + 16) * n, y, h / 2, c, v); },
    /* «Lv 8» i feltet til karakteren (INNHOLD.md del 0.6): 12 høyt, midt i et felt så bredt som SS. Lange tall mister luften først. */
    lv(n) { if (n == null || n === '') return null; let v = null; for (const [s, gap] of [['Lv ' + n, 2], ['Lv ' + n, 1], ['Lv' + n, 1]]) { v = { s, gap, w: bredde(s, 12, { gap }) }; if (v.w <= 31) break; } return v; },
    karbrikke(b, x, y, k, st = {}) { const w = T.karb(k) + 8; b.form(okt(x, y, w, 30, 4), 'K'); T.kar(b, x + 4, y + 3, k, st.mork ? { farge: 'GR' } : {}); return w; },
    /* Plata til én Pokémon, w × 30: klo i klar typefarge, navnet på den mørke, karakteren på svart. m = { navn, kar, t, sh, valgt, svak }, eller null for en tom plass.
       Karakteren står alltid i 24 og navnet i 12 når det går. m.form er hvordan den er satt opp (plass() under): 0 blokk, 1 navnet i lesskriften på 17 px, 2 på 15 px, 3 karakteren i 12 også. */
    plate(b, x, y, w, m, st = {}) {
      const h = 30; y += st.dy || 0; const mid = y + 15;
      if (!m) { b.form(seks(x, y, w, h), (X, Y) => prikk(X - x, Y - y) ? 'PD' : 'PL', 'GR', 1); tekst(b, '+', x + (w - 12 >> 1), y + 3, 24, 'GR'); return; }
      const t = 't_' + typ(m.t), p = T.plass(m.navn, m.kar, w, m), kb = p.kb, klo = p.klo, lys = st.mork ? 'PL' : st.trykt ? t + 2 : t + 1, midt = st.mork ? 'PD' : t + 2, felt = m.svak && !st.mork ? 'R3' : 'K';
      if (m.valgt) { b.form(seks(x - 5, y - 3, w + 10, h + 6), 'K'); b.form(seks(x - 3, y - 2, w + 6, h + 4), st.mork ? 'BW' : 'W'); }
      const cl = f(lys), cm = f(midt), cf = f(felt); b.form(seks(x, y, w, h), (X, Y) => { const e = Math.abs(Y + 0.5 - mid) * 9 / 15, u = X - x; return u < e + klo ? cl : kb && u > w - 1 - (e + kb) ? cf : cm; }, 'K', 2);
      if (!p.les) tekst(b, m.navn, x + 4 + klo, y + 9, 12, st.mork ? 'GR' : 'W', st.mork ? { gap: p.gap } : { sk: 'K', gap: p.gap });
      if (gnister(m.sh)) T.gnist(b, x, y, klo, st);
      const lv = T.lv(m.nivaa); if (lv) { tekst(b, lv.s, x + w - p.kw - (p.liten ? 6 : 8) + (p.kw - lv.w >> 1), y + 9, 12, st.mork ? 'GR' : 'BW', { gap: lv.gap }); return; }
      if (!m.kar) return; if (p.liten) tekst(b, m.kar, x + w - p.kw - 6, y + 9, 12, st.mork ? 'GR' : KF[m.kar] || 'W'); else T.kar(b, x + w - p.kw - 8, y + 3, m.kar, st.mork ? { farge: 'GR', tett: p.tett } : { tett: p.tett });
    },
    /* Gnisten på kloa: kloa går hel rundt den ytterst, også på mørk bunn. Kort klo får den lille. */
    gnist(b, x, y, klo, st = {}) { const c = { s: st.mork ? 'GR' : 'K' }; if (klo > 6) b.art(GNIST, x + 2, y + 12, c); else b.art(GNISTL, x + 2, y + 13, c); },
    /* Hvor mye plass navnet får: { form, gap, klo, kw, kb, les, px, liten, tett }. Form 0 er navnet i blokk og karakteren i 24. Da krymper luft, klo (7 → 3, shiny 5) og avstanden i SS
       før noe annet. Form 1 og 2: navnet i lesskriften på 17 og 15 px, karakteren i 24. Form 3: 15 px, og karakteren i 12. Har navnet tegn blokkskriften mangler, står det alltid i lesskriften. o.form er den laveste som brukes (hele lista lik, se likt()). */
    plass(navn, kar, w, o = {}) {
      const lv = T.lv(o.nivaa); if (lv) kar = 'SS'; const minst = gnister(o.sh) ? 5 : 3, fra = o.form | 0, kw = lv ? Math.max(31, lv.w) : kar ? T.karb(kar) : 0, dobbel = !lv && kar && kar.length > 1 ? 1 : 0;
      if (!fra && kan(navn)) for (const [gap, klo, luft, tett] of [[2, 7, 7], [1, 7, 7], [1, 6, 7], [1, 5, 7], [1, 4, 7], [1, 3, 7], [1, 3, 5], [1, 3, 4], [1, 3, 4, 1]]) { const k = Math.max(klo, minst), W1 = kw - (tett ? dobbel : 0), kb = kar ? W1 + 8 : 0; if (4 + k + bredde(navn, 12, { gap }) <= w - (kb || 3) - luft) return { form: 0, kw: W1, kb, gap, klo: k, tett: tett ? dobbel : 0 }; }
      const nb = lesB(navn, 15); for (const [form, px] of [[1, 17], [2, 15]]) if (fra <= form) for (const [klo, tett] of [[7, 0], [5, 0], [3, 0], [3, 1]]) { const k = Math.max(klo, minst), W1 = kw - (tett ? dobbel : 0), kb = kar ? W1 + 8 : 0; if (4 + k + lesB(navn, px) <= w - (kb || 3) - 4) return { form, les: 1, px, kw: W1, kb, gap: 1, klo: k, tett: tett ? dobbel : 0 }; }
      const k2 = lv ? lv.w : kar ? bredde(kar, 12) : 0, kb = kar ? k2 + 6 : 0; for (const klo of [7, 5, 3]) { const k = Math.max(klo, minst); if (4 + k + nb <= w - (kb || 3) - 4 || klo === 3) return { form: 3, les: 1, px: 15, liten: 1, kw: k2, kb, gap: 1, klo: k, trang: 4 + k + nb > w - (kb || 3) - 3 }; }
    },
    type(b, x, y, t) { t = typ(t); b.form(okt(x, y, 16, 16, 3), (X, Y) => Y < y + 3 ? 't_' + t + 1 : 't_' + t + 2, 'K', 1); b.art(IKON[t], x + 3, y + 4, { '#': 'W' }); },
    /* Navneskiltet (B): blekk med ord og kant i husets lyse farge, kuttet én rute i hjørnene. Med stolper er det 24 høyt. */
    skiltB: ord => bredde(ord, 12) + 8,
    skilt(b, x, y, ord, hus, o = {}, st = {}) { const c = st.mork ? 'GR' : (HUS[hus] || { skilt: hus || 'BW' }).skilt, w = T.skiltB(ord) - 2; if (o.stolper) { b.rect(x + 5, y + 18, 2, 5, 'ink'); b.rect(x + w - 5, y + 18, 2, 5, 'ink'); } y += st.dy || 0; b.rect(x + 1, y, w, 18, c); b.rect(x, y + 1, w + 2, 16, c); b.rect(x + 1, y + 1, w, 16, 'ink'); for (const q of [[1, 1], [w, 1], [1, 16], [w, 16]]) b.set(x + q[0], y + q[1], c); tekst(b, ord, x + 4, y + 3, 12, c); },
    /* Søylen: før er lys, veksten oransje, tapet røde skråstriper. Streken viser hvor den sto før. foer og etter er 0–1. */
    soyle(b, x, y, h, foer, etter) { b.rect(x, y, 24, h, 'K'); b.rect(x + 2, y + 2, 20, h - 4, 'PD'); const a = Math.round((h - 4) * foer), e = Math.round((h - 4) * etter), bunn = y + h - 2; b.rect(x + 2, bunn - Math.min(a, e), 20, Math.min(a, e), 'BW');
      if (e > a) b.rect(x + 2, bunn - e, 20, e - a, 'OR'); else for (let j = 0; j < a - e; j++) for (let i = 0; i < 20; i++) if ((i + j) % 4 < 2) b.set(x + 2 + i, bunn - a + j, 'R1'); b.rect(x + 2, bunn - a, 20, 1, 'K'); },
    /* Arket: lys flate over hele bredden, toppen faller 5 grader, høyre hjørne er kuttet, og over ligger en hard svart skygge. oy = hvor prikkene starter.
       Tittelen går aldri inn i kanten som faller: 24 ruter der det er plass (seks bokstaver øverst, ni litt lavere), ellers 12. */
    tittel(s, w) { const plass = y => { let x = 10; while (x < w && Math.floor(x * 2 / 23) + Math.max(0, x - w + 29) + 3 < y) x++; return x - 11; }; for (const [h, y] of [[24, 14], [24, 18], [12, 22]]) for (const gap of [2, 1]) if (bredde(s, h, { gap }) <= plass(y)) return { h, y, gap }; sagt('ark', s); return { h: 12, y: 22, gap: 1 }; },
    ark(b, y0, bunn, tittel, oy = 0) { const w = b.w; for (let x = 0; x < w; x++) { const t = y0 + Math.floor(x * 2 / 23) + (x > w - 28 ? x - w + 28 : 0); b.rect(x, t - 3, 1, 3, 'K'); b.rect(x, t, 1, 2, 'W'); for (let y = t + 2; y < bunn; y++) b.set(x, y, prikk(x, y + oy) ? C.W : C.BW); } if (tittel) { const p = T.tittel(tittel, w); tekst(b, tittel, 10, y0 + p.y, p.h, 'K', { gap: p.gap }); } },
    /* Streken over plata: stor starter 171 ruter over bunnen, faller 2 per 23 til x = 70 og stuper 1 per 2 ned i hovedknappen. Lav faller jevnt over hele bredden. */
    linje(lav, w, H) { if (!lav) return x => H - 171 + Math.floor(Math.min(x, 70) * 2 / 23) + (x > 70 ? Math.floor((x - 70) / 2) : 0); const y = H - 73 - Math.floor(w * 2 / 23); return x => y + Math.floor(x * 2 / 23); },
    /* Plata i skjermens koordinater, forskjøvet oy ruter opp. v = det som venter: { tall, ord, typer } til venstre på den store. */
    plata(b, lav, H, oy, v) { const L = T.linje(lav, b.w, H), bunn = H - 148; for (let x = 0; x < b.w; x++) { const l = L(x), g = lav || x < 72 ? l : Math.min(l, bunn); for (let y = g; y < H; y++) b.set(x, y - oy, prikk(x, y) ? C.PD : C.PL); if (lav || l < bunn) { b.set(x, l - 1 - oy, C.K); b.rect(x, l - oy, 1, 2, 'W'); } }
      if (!v || lav) return; const ty = (v.typer || []).slice(0, 2), s = v.tall == null ? '' : String(v.tall), h = s.length > 1 ? 24 : 36, y = H - 161 - oy; let bx = 30; if (s) { const e = tekst(b, s, 4, h === 24 ? y + 9 : y, h, 'OR', { sk: 'K', skd: 2 }); bx = Math.max(30, e + 5); } else bx = 4;
      ty.forEach((t, i) => { if (bx < 44) T.type(b, bx, y + 1 + i * 18, t); }); if (v.ord) { const p = passer(v.ord, 46, [12]); tekst(b, v.ord, 4, y + 40, 12, 'W', { gap: p.gap }); } },
    /* Tekststripa (B): blekk fra kant til kant, 16 ruter (h, når setningen trenger to linjer) og en linje under */
    stripe(b, y, h = 16) { const w = b.w; b.rect(0, y, w, h, 'ink'); b.hl(0, y, w, 'snowS'); b.hl(0, y + 1, w, 'teal2'); b.hl(0, y + h, w, 'dk'); },
    /* Stempelet (C): en firkant der ingen sider er parallelle, med klistrekant rundt. Tar med luft til kant og skygge: 2 over, 3 til høyre, 4 under. */
    stempel(b, x, y, ord, o = {}) { const h = o.hoyde || 12, w = bredde(ord, h), S = new Buf(b.w, b.h), X = x + 4, Y = y + 4; S.form([[X - 3, Y - 3], [X + w + 3, Y - 4], [X + w + 4, Y + h + 3], [X - 4, Y + h + 2]], o.flate || 'gul'); tekst(S, ord, X, Y, h, o.skrift || paa(o.flate || 'gul')); return merke(b, S, { skf: o.skf || 'skGul' }); }
  };

  /* ---------- 6 Ruta og skjermen ---------- */
  const HAR = typeof document !== 'undefined';
  let lytter = 0;
  const M = { r: 5 / 3, n: 5, W: 234, H: 507, pw: 112, sett: 0 };
  /* Måler skjermen og legger tallene på siden som CSS-variabler. Gir sant når noe er endret. */
  function maal() {
    if (!HAR) return false; const dpr = window.devicePixelRatio || 1, n = Math.max(1, Math.round(5 * dpr / 3)), hel = px => Math.ceil(Math.round(px * dpr) / n - 1e-6), W = hel(window.innerWidth), H = hel((document.body && document.body.clientHeight) || window.innerHeight);
    if (M.sett && M.n === n && M.dpr === dpr && M.W === W && M.H === H) return false;
    Object.assign(M, { n, dpr, r: n / dpr, W, H, pw: Math.min(112, W - 10 >> 1), sett: 1 }); const s = document.documentElement.style;
    s.setProperty('--pix-r', (M.r + 5e-6).toFixed(6) + 'px');   /* litt over: nettleseren runder ned til 1/64, og da skal hele ruter treffe hele skjermpiksler */
     s.setProperty('--pix-W', W); s.setProperty('--pix-H', H); s.setProperty('--pix-lm', W - 2 * M.pw - 2 >> 1); return true;
  }
  const sikker = () => { if (!lytter && HAR) { maal(); lytt(); } return M; };
  const rolig = () => { try { return matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (_) { return false; } };

  /* ---------- 7 Døgnet: sola på 60 grader nord. Dag når den er oppe, skumring til den er 9 grader under, ellers natt. ---------- */
  const TIDER = ['natt', 'dag', 'skumring']; let TID = 0, AUTO = 1;
  function tidNaa(d = new Date()) {
    const aar = d.getFullYear(), n = Math.floor((d - new Date(aar, 0, 1)) / 864e5), sommer = d.getTimezoneOffset() < Math.max(new Date(aar, 0, 1).getTimezoneOffset(), new Date(aar, 6, 1).getTimezoneOffset()) ? 1 : 0, G = Math.PI / 180;
    const dek = -23.44 * G * Math.cos(2 * Math.PI * (n + 10) / 365), v = (d.getHours() + d.getMinutes() / 60 - 12.25 - sommer) * 15 * G, h = Math.asin(Math.sin(60 * G) * Math.sin(dek) + Math.cos(60 * G) * Math.cos(dek) * Math.cos(v)) / G;
    return h > 1 ? 'dag' : h > -9 ? 'skumring' : 'natt';
  }
  /* tid() gir settet som er på. tid('dag') låser det, tid('auto') følger klokka igjen. Alt som er tegnet, tegnes på nytt når det skifter. */
  function tid(t) { if (t !== undefined) { AUTO = t === 'auto' ? 1 : 0; if (!AUTO) skift(TIDER.indexOf(t)); } if (AUTO) skift(TIDER.indexOf(tidNaa())); return TIDER[TID]; }
  const skift = i => { if (i >= 0 && i !== TID) { TID = i; omtegn(); } };

  /* ---------- 8 Figurene: hentes slik appen gjør det (adressene fra spr() i ui.js), leses i eksakte farger og legges i en Buf på 96 × 96. ---------- */
  const FIG = new Map(), FERDIG = new Map(); let LES = null;
  const figNavn = (id, o = {}) => id + '|' + (o.sh | 0) + '|' + (o.back ? 1 : 0) + '|' + (o.mega | 0);
  /* Adressen får ?c=1: uten det kan service workeren ha lagret et bilde som ikke lar seg lese (samme grep som den mørke varianten i ui.js). */
  function figur(id, o = {}) {
    const k = figNavn(id, o); let p = FIG.get(k); if (p) { FIG.delete(k); FIG.set(k, p); return p; }
    p = new Promise(res => {
      let l = []; try { l = spr(id, { sh: o.sh | 0, back: o.back, mega: o.mega, urls: 1 }); } catch (_) {} let i = -1, t = 0; const im = new Image(); im.crossOrigin = 'anonymous';
      const neste = () => { clearTimeout(t); if (++i >= l.length) { FIG.delete(k); return res(null); } t = setTimeout(neste, 9000); im.src = /\?/.test(l[i]) ? l[i] : l[i] + '?c=1'; };
      im.onerror = neste; im.onload = () => { clearTimeout(t); try { const b = lesBilde(im, o.sh === 2); FERDIG.set(k, b); res(b); } catch (_) { neste(); } }; neste();
    });
    FIG.set(k, p); if (FIG.size > 500) { const g = FIG.keys().next().value; FIG.delete(g); FERDIG.delete(g); } return p;
  }
  /* Alfa under 128 er tomt. Et bilde i en annen størrelse legges nederst på midten, aldri strukket. b.ramme = [x0, y0, x1, y1] rundt det som er tegnet, og
     b.ansikt = raden haka står på, regnet fra toppen av ramma. De fleste har hodet øverst (32 rader holder). ANS er alle der ansiktet når lenger ned (vinger, haler, horn eller skall over hodet).
     Lest av bildene for alle 649 artene og de 85 formene i MEGA (22.12). Nøkkelen er nummeret på bildet. */
  const ANS = { 2: 45, 3: 62, 6: 55, 15: 35, 17: 46, 19: 37, 20: 34, 22: 44, 30: 36, 33: 45, 42: 50, 44: 35, 45: 41, 47: 41, 48: 34, 49: 47, 67: 34, 70: 42, 76: 38, 79: 38, 82: 40, 85: 46, 87: 36, 89: 44, 91: 44, 92: 40, 93: 37, 94: 40, 95: 50, 99: 43, 101: 40, 103: 42, 106: 36, 110: 56, 111: 47, 119: 40, 121: 37, 123: 36, 127: 36, 128: 41, 129: 37, 130: 71, 139: 41, 142: 53, 144: 38, 145: 40, 146: 62, 156: 35, 157: 34, 168: 43, 169: 36, 171: 38, 184: 34, 187: 37, 189: 38, 196: 34, 200: 36, 206: 39, 208: 40, 214: 35, 221: 48, 222: 36, 226: 44, 227: 36, 230: 36, 232: 40, 234: 36, 237: 45, 243: 34, 245: 36, 247: 36, 249: 74, 250: 70, 260: 34, 269: 34, 272: 46, 275: 35, 284: 42, 294: 48, 295: 52, 305: 42, 310: 35, 318: 38, 319: 62, 321: 44, 323: 53, 324: 36, 329: 41, 338: 42, 340: 38, 342: 35, 346: 43, 349: 36, 359: 34, 362: 50, 367: 58, 368: 38, 369: 43, 372: 35, 376: 38, 382: 56, 384: 40, 388: 44, 389: 62, 392: 38, 405: 34, 411: 46, 413: 36, 417: 37, 424: 45, 427: 40, 428: 34, 429: 35, 431: 36, 434: 35, 435: 45, 437: 50, 438: 36, 439: 41, 443: 45, 450: 42, 451: 37, 457: 45, 458: 38, 467: 34, 469: 54, 470: 35, 485: 34, 491: 38, 494: 38, 512: 38, 518: 52, 528: 37, 533: 46, 547: 36, 548: 36, 553: 38, 555: 39, 556: 35, 558: 54, 561: 38, 563: 43, 567: 39, 578: 36, 586: 34, 589: 37, 594: 50, 596: 37, 598: 54, 601: 40, 603: 35, 606: 36, 609: 50, 615: 45, 621: 36, 626: 40, 628: 63, 635: 38, 636: 36, 639: 34, 646: 66, 10007: 40, 10018: 36, 10019: 34, 10021: 60, 10022: 44, 10024: 35, 10033: 66, 10036: 50, 10037: 54, 10038: 48, 10040: 45, 10041: 64, 10042: 48, 10047: 52, 10048: 38, 10050: 35, 10052: 40, 10055: 44, 10056: 37, 10060: 47, 10064: 46, 10066: 40, 10067: 40, 10070: 52, 10072: 54, 10074: 54, 10076: 44, 10077: 62, 10079: 56, 10087: 50, 10089: 34, 10278: 37, 10279: 50, 10280: 38, 10281: 38, 10283: 48, 10286: 43, 10287: 38, 10288: 55, 10290: 46, 10291: 60, 10304: 35, 10305: 34, 10306: 47, 10307: 34, 10308: 34, 10312: 36, 10313: 40 };
  /* Plata skjuler de nederste 6 rutene av figuren. Disse fem er små og har ansiktet helt nederst (Swinub, Lotad, Slakoth, Finneon, Tynamo), så de står oppå. */
  const LAVE = new Set([220, 270, 287, 456, 602]);
  function lesBilde(im, mork) {
    const w = im.naturalWidth, h = im.naturalHeight; if (!LES) { LES = document.createElement('canvas'); LES.x = LES.getContext('2d', { willReadFrequently: true }); } LES.width = w; LES.height = h; LES.x.drawImage(im, 0, 0); const q = LES.x.getImageData(0, 0, w, h); if (mork && typeof CINE !== 'undefined' && CINE.darken) CINE.darken(q.data);
    const d = q.data, b = new Buf(96, 96), ox = 96 - w >> 1, oy = 96 - h; let x0 = 96, y0 = 96, x1 = 0, y1 = 0;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = (y * w + x) * 4, X = x + ox, Y = y + oy; if (d[i + 3] < 128 || X < 0 || Y < 0 || X > 95 || Y > 95) continue; b.d[Y * 96 + X] = farge(d[i], d[i + 1], d[i + 2]); if (X < x0) x0 = X; if (X >= x1) x1 = X + 1; if (Y < y0) y0 = Y; if (Y >= y1) y1 = Y + 1; }
    b.ramme = x1 ? [x0, y0, x1, y1] : [0, 0, 1, 1]; const nr = +(/(\d+)\.png/.exec(im.src) || [])[1]; b.ansikt = Math.min(b.ramme[3] - b.ramme[1], ANS[nr] || 32); b.skjul = LAVE.has(nr) ? 0 : 6; return b;
  }
  /* Deler høyden mellom figurene i én rad med plater: gir fh for hver, så høye som det er plass til. Bare de høyeste skjules litt bak plata, og ansiktet går foran resten av kroppen. */
  function fordel(figurer, hoyde, luft = 3) {
    const v = figurer.map(b => (b ? Math.max(8, b.ramme[3] - b.ramme[1]) - (b.skjul != null ? b.skjul : 6) : 2)), plass = hoyde - v.length * 30 - (v.length - 1) * luft, a = v.map((h, i) => Math.min(h, (figurer[i] && figurer[i].ansikt || 0) + 2)), ut = (g, c) => v.map((h, i) => Math.min(h, Math.max(c, g ? a[i] : 0))), sum = l => l.reduce((x, y) => x + y, 0);
    const g = sum(a) <= plass; let tak = 100; while (tak > 10 && sum(ut(g, tak)) > plass) tak--; return ut(g, tak);
  }

  /* ---------- 9 Delene som HTML. En del er [felter som tegnes, mål(o) → { w, h, l, t, r, b } med luft utenfor boksen, tegn(b, x, y, o, st, m)]. ---------- */
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])), nb = n => typeof n === 'number' ? Math.round(n).toLocaleString('en-US') : String(n);
  const si = (s, v) => typeof tl === 'function' ? tl(s, v) : v ? s.replace(/\{(\w+)\}/g, (m, k) => v[k]) : s;
  /* Store bokstaver leses bokstav for bokstav av skjermleseren, så ordet får bare stor forbokstav der. */
  const pent = s => { s = String(s == null ? '' : s); return s.length > 2 && s === s.toUpperCase() ? s[0] + s.slice(1).toLowerCase() : s; };
  const typNavn = t => { t = typ(t); return t[0].toUpperCase() + t.slice(1); };
  const m0 = (w, h, l = 0, t = 0, r = 0, b = 0) => ({ w, h, l, t, r, b });
  /* Lesskriften på delene: måles før den settes, så ingenting stikker utenfor. */
  const LESSKRIFT = '"Arial Rounded MT Bold","Avenir Next Condensed","Roboto Condensed",sans-serif', BR = new Map(), SAGT = new Set(); let MT = null;
  const lesPx = (s, px) => { if (!HAR) return 0; const k = px + s; let v = BR.get(k); if (v != null) return v; if (!MT) MT = document.createElement('canvas').getContext('2d'); MT.font = `700 ${px}px ${LESSKRIFT}`; v = MT.measureText(s).width; if (BR.size > 3000) BR.clear(); BR.set(k, v); return v; }, lesB = (s, px) => Math.ceil(lesPx(String(s), px) / M.r);
  /* en tekst som er lengre enn PIX.md tillater: den kuttes med … på flaten, og sies fra om i konsollen */
  function sagt(del, s, hva = 'for lang tekst') { const k = del + '|' + s; if (SAGT.has(k)) return; SAGT.add(k); if (HAR) console.warn(`PIX.${del}: ${hva}: ${s}`); }
  /* én linje, eller to som er så like lange som mulig. plass = bredden til hver linje i ruter. Gir null når det ikke går. */
  function delt(s, px, plass) { if (plass.length < 2) return lesB(s, px) <= plass[0] ? [s] : null; const o = s.split(' '); let best = null, bv = 1e9; for (let i = 1; i < o.length; i++) { const a = o.slice(0, i).join(' '), c = o.slice(i).join(' '), x = lesB(a, px), y = lesB(c, px); if (x <= plass[0] && y <= plass[1] && Math.max(x, y) < bv) { bv = Math.max(x, y); best = [a, c]; } } return best; }
  /* Setter s midt i feltet fra topp til bunn, der bredde(t, b) er plassen mellom radene t og b. valg = [skriftstørrelse, linjer] i den rekkefølgen de prøves. */
  function settes(s, topp, bunn, bredde, valg, tving) {
    for (const [px, n] of valg) { const lh = px + 2, hr = n * lh / M.r; if (hr > bunn - topp + .01) continue; const y = topp + (bunn - topp - hr) / 2, w = []; for (let i = 0; i < n; i++) w.push(Math.floor(bredde(y + i * lh / M.r, y + (i + 1) * lh / M.r))); const l = delt(s, px, w); if (l) return { l, px, lh, y }; if (tving && px === tving[0] && n === tving[1]) { let q = s; while (q.length > 1) { q = q.slice(0, -1).trimEnd(); const k = delt(q + '…', px, w); if (k) return { l: k, px, lh, y, kuttet: 1 }; } } }
    return null;
  }
  const VALG = [[17, 1], [17, 2], [15, 1], [15, 2]];
  const hovedM = o => { const x = o.x == null ? 54 : o.x, ut = o.w == null, w = ut ? M.W - x + 24 : o.w, syn = ut ? M.W - x : w; return Object.assign(m0(w, 70, 4, 3, 4, 5), { cx: ut ? 6 + (syn >> 1) : w >> 1, syn: ut ? syn : 0 }); };
  const kuppelM = () => { const rx = 112 + (M.W - 234 >> 1); return Object.assign(m0(M.W - 28, 72, 5, 5, 0, 0), { rx }); };
  const plateM = o => { const e = o.valgt ? 5 : 0, w = o.w || M.pw; return Object.assign(m0(w, 30 + (o.fh | 0), e, e ? 3 : 0, e, e ? 5 : 2)); };
  /* Grunnen til at en knapp er av: { l, px, lh, y } fra toppen av knappen, og x og w feltet den er midtstilt i. */
  const grHoved = (o, m) => { const w = m.w, h = 70, d = Math.round(h / 2 * 0.577), k = (t, b) => d * Math.max(Math.abs(t - 35), Math.abs(b - 35)) / 35 + 6, hoyre = m.syn || w, br = (t, b) => 2 * Math.min(m.cx - k(t, b), (m.syn ? hoyre - 5 : w - k(t, b)) - m.cx), f = () => settes(si(o.av), 31, h - 11, br, VALG, [15, 2]), g = f(); if (g && g.kuttet) sagt('hoved', si(o.av)); return g && Object.assign(g, { x: 0, w: 2 * m.cx }); };
  const grKuppel = (o, m) => { const g = settes(si(o.av), 35, 70, t => 2 * m.rx * Math.sqrt(1 - Math.pow((72 - t) / 72, 2)) - 18, VALG, [15, 2]); if (g && g.kuttet) sagt('hoved', si(o.av)); return g && Object.assign(g, { x: 0, w: 2 * m.rx }); };
  /* Den vanlige knappen: ordet i 12 og grunnen i 15 px under, sentrert sammen. Knappen vokser bare når to linjer ikke holder. */
  const grKnapp = (s, w, h, tving) => { for (const n of [1, 2]) { const hr = n * 17 / M.r, oy = Math.max(4, Math.round((h - 14 - hr) / 2)), t = oy + 14; if (t + hr > h - 2.4) continue; const g = settes(s, t, t + hr + .1, (a, b) => w - 2 * Math.max(6, 15 - Math.min(a, h - b)), [[15, n]], tving && n === 2 ? [15, 2] : 0); if (g) return Object.assign(g, { oy, x: 0, w }); } return null; };
  const knappM = o => { const h = o.pris ? Math.max(46, o.h || 62) : o.h || 44, ph = o.pris && h < 56 ? 12 : o.hoyde || 24, ord = Math.max(bredde(o.ord, ph) + (o.pris ? 2 * T.prisOrd(h, ph).luft : 12), o.pris ? bredde(o.pris, 12) + (o.mynt ? 38 : 22) : 0), w0 = Math.min(Math.max(o.w || 0, ord, 44), o.maks || 1e9); if (!o.av) return m0(w0, h, 0, 0, 0, 2); const s = si(o.av), tak = Math.max(w0, o.maks || M.W - 8); let w = w0, g = null; while (!(g = grKnapp(s, w, h)) && w < tak) w = Math.min(tak, w + 2); if (!g) { g = grKnapp(s, w, h, 1); sagt('knapp', s); } return Object.assign(m0(w, h, 0, 0, 0, 2), { gr: g }); };
  /* Tekststripa: 17 px, så 15, så to linjer (da er den høyere). Får ikke blokkskriften plass, står ordene i lesskriften. */
  const stripeM = o => { const w = M.W - 16; let bl = o.blokk ? passer(o.blokk, w, [12]) : null; if (bl && bl.w > w) bl = null; const s = bl ? '' : String(o.tekst || o.blokk || ''); let g = null, h = 16; if (s) for (const [px, n] of [[17, 1], [15, 1], [17, 2], [15, 2]]) { const lh = px + 2, l = delt(s, px, n > 1 ? [w, w] : [w]) || (px === 15 && n === 2 ? (sagt('stripe', s), [s]) : null); if (!l) continue; h = n > 1 ? Math.ceil(n * lh / M.r) + 5 : 16; g = { l, px, lh, y: 2 + (h - 2 - n * lh / M.r) / 2, x: 8, w, venstre: 1 }; break; } return Object.assign(m0(M.W, h + 1), { bl, g, hs: h }); };
  const DEL = {
    hoved: ['ord pris mynt farge x w av', hovedM, (b, x, y, o, st, m) => T.hoved(b, x, y, m.w, 70, o.ord, o.pris, { mynt: o.mynt, farge: o.farge, av: o.av, cx: x + m.cx, syn: m.syn }, st)],
    kuppel: ['ord pris mynt farge av', kuppelM, (b, x, y, o, st, m) => T.kuppel(b, x + m.rx, y + 72, m.rx, 72, o.ord, o.pris, o, st)],
    knapp: ['ord pris mynt farge w h hoyde av maks', knappM, (b, x, y, o, st, m) => T.knapp(b, x, y, m.w, m.h, o.farge, o.ord, { av: o.av, pris: o.pris, mynt: o.mynt, hoyde: o.hoyde, grunn: m.gr && m.gr.oy }, st)],
    tilbake: ['ord', o => m0(Math.max(60, bredde(o.ord, 12) + 12), 44, 0, 0, 0, 2), (b, x, y, o, st, m) => T.tilbake(b, x, y, m.w, 44, o.ord, st)],
    fane: ['ord valgt w gap les hoyde', o => m0(o.w || faneB(o.ord), 40, 0, 0, 0, 2), (b, x, y, o, st, m) => T.fane(b, x, y, m.w, o.ord, o.valgt, st, o)],
    plate: ['navn t kar nivaa sh valgt svak tom w fh fig hoyre form ansikt mega', plateM, (b, x, y, o, st, m) => T.plate(b, x, y + (o.fh | 0), m.w, o.tom ? null : o, st)],
    karakter: ['kar stor farge nivaa', o => T.lv(o.nivaa) ? m0(Math.max(31, T.lv(o.nivaa).w) + 8, 30) : o.stor ? m0(o.kar.length < 2 ? 28 : o.kar === 'SS+' ? 78 : 62, 48, 0, 0, 2, 2) : m0(T.karb(o.kar) + 8, 30), (b, x, y, o, st) => { const lv = T.lv(o.nivaa); if (!lv) return o.stor ? T.kar(b, x, y, o.kar, { hoyde: 48, farge: o.farge || 'OR', sk: 'K' }) : T.karbrikke(b, x, y, o.kar, st); const w = Math.max(31, lv.w) + 8; b.form(okt(x, y, w, 30, 4), 'K'); tekst(b, lv.s, x + (w - lv.w >> 1), y + 9, 12, st.mork ? 'GR' : 'BW', { gap: lv.gap }); }],
    type: ['t ord farge', o => m0(16 + (o.ord ? 4 + bredde(typ(o.t), 12) : 0), 16), (b, x, y, o) => { T.type(b, x, y, o.t); if (o.ord) tekst(b, typ(o.t), x + 20, y + 2, 12, o.farge || 'W'); }],
    skilt: ['ord hus stolper', o => m0(T.skiltB(o.ord), o.stolper ? 23 : 18, 0, 0, 0, 2), (b, x, y, o, st) => T.skilt(b, x, y, o.ord, o.hus, o, st)],
    soyle: ['h foer etter', o => m0(24, o.h || 70), (b, x, y, o, st, m) => T.soyle(b, x, y, m.h, o.foer, o.etter == null ? o.foer : o.etter)],
    ark: ['tittel h', o => m0(M.W, o.h || 110, 0, 3), (b, x, y, o, st, m) => T.ark(b, y, y + m.h, o.tittel, M.H - m.h - 3)],
    plata: ['lav venter', o => { const y = T.linje(o.lav, M.W, M.H)(0); return m0(M.W, M.H - y, 0, 1); }, (b, x, y, o, st, m) => T.plata(b, o.lav, M.H, M.H - m.h - 1, o.venter)],
    stripe: ['blokk tekst', stripeM, (b, x, y, o, st, m) => { T.stripe(b, y, m.hs); if (m.bl) tekst(b, o.blokk, 8, y + 3, 12, 'snowW', { sk: 'dk', gap: m.bl.gap }); }],
    mynt: ['tall hoyde', o => { const s = nb(o.tall); return o.hoyde === 24 ? m0(bredde(s, 24) + 32, 30) : m0(bredde(s, 12) + 24, 18); }, (b, x, y, o, st, m) => { if (o.hoyde === 24) return T.pris(b, x + m.w / 2, y, nb(o.tall), 1); b.form(okt(x, y, m.w, 18, 3), 'K'); T.myntet(b, x + 4, y + 3); tekst(b, nb(o.tall), x + 19, y + 3, 12, 'OR'); }],
    stempel: ['ord hoyde flate skrift skf', o => m0(bredde(o.ord, o.hoyde) + 8, (o.hoyde || 12) + 7, 2, 2, 3, 4), (b, x, y, o) => T.stempel(b, x, y, o.ord, o)],
    bilde: ['*', o => m0(o.w || M.W, o.h || M.H), (b, x, y, o, st) => { const fn = LAG[o.lag]; if (fn) fn(b, o, st || {}); }]
  };
  /* Det som står i lesskriften på hver del (lagt over lerretet av mal()): [klasse, felt] */
  const LES2 = {
    hoved: (o, m) => o.av ? ['pix-grunn', grHoved(o, m)] : null, kuppel: (o, m) => o.av ? ['pix-grunn', grKuppel(o, m)] : null, knapp: (o, m) => m.gr ? ['pix-grunn', m.gr] : null, stripe: (o, m) => m.g ? ['pix-stripet', m.g] : null,
    plate: (o, m, st) => { if (o.tom) return null; const p = T.plass(o.navn, o.kar || '', m.w, o); return p.les ? ['pix-navn', { l: [o.navn], px: p.px, lh: 20 * M.r, y: (o.fh | 0) + 5 + (st.dy || 0), x: 4 + p.klo, w: m.w - (p.kb || 3) - 4 - p.klo, venstre: 1, farge: st.mork ? 'GR' : 'W' }] : null; },
    fane: (o, m, st) => o.les ? ['pix-navn', { l: [String(o.ord)], px: 15, lh: 20 * M.r, y: 10 + (st.dy || 0), x: 0, w: m.w, farge: o.valgt ? 'K' : st.mork ? 'GR' : 'W' }] : null };
  const faneB = ord => Math.max(44, bredde(ord, String(ord).length > 2 ? 12 : 24) + (String(ord).length > 2 ? 24 : 12)), LAG = Object.create(null);
  /* rommets egen tegning: fn(buf, o) får feltene fra bilde({ lag: navn, … }) */
  const nytt = (navn, fn) => { LAG[navn] = fn; HUSK.clear(); husket = 0; };
  /* Stedet: x, y fra venstre og toppen, fraH, fraB fra høyre kant og bunnen av skjermen (ark: av arket) til delens nærmeste kant. Uten noe av det står delen i flyten. std = [x, ruter fra bunnen til toppen av delen]. */
  function sted(o, m, dx, dy, std) {
    let x = o.x, y = o.y, xs = '', ys = ''; if (std) { if (x == null && o.fraH == null) x = std[0]; if (y == null && o.fraB == null) ys = `calc(var(--pix-r)*(var(--pix-H) - ${std[1] + dy}))`; }
    if (o.fraH != null) xs = `calc(var(--pix-r)*(var(--pix-W) - ${o.fraH + m.w + dx}))`; else if (x != null) xs = `calc(var(--pix-r)*${x - dx})`; if (!ys) { if (o.fraB != null) ys = `calc(var(--pix-r)*(var(--pix-H) - ${o.fraB + m.h + dy}))`; else if (y != null) ys = `calc(var(--pix-r)*${y - dy})`; }
    return xs || ys ? `position:absolute;left:${xs || 0};top:${ys || 0};` : '';
  }
  /* Boksen er trykkflaten: minst 48 px hver vei, med tegningen midt i. */
  const boks = (m, knapp) => { const n = knapp ? Math.ceil(48 / M.r - 1e-6) : 0, w = Math.max(m.w, n), h = Math.max(m.h, n); return { w, h, dx: w - m.w >> 1, dy: h - m.h >> 1 }; };
  function html(del, o, q = {}) {
    sikker(); const D = DEL[del], m = D[1](o), knapp = q.knapp != null ? q.knapp : !!o.a, b = boks(m, knapp), t = {}; if (D[0] === '*') for (const k in o) { if (!/^(a|k|id|navn|x|y|fraH|fraB|data)$/.test(k)) t[k] = o[k]; } else for (const k of D[0].split(' ')) if (o[k] != null && o[k] !== false && o[k] !== '' && !(o[k] === 0 && del === 'fane' && k !== 'ord')) t[k] = o[k];
    const navn = o.navn2 || q.navn, tag = knapp ? 'button' : q.tag || 'span', at = (knapp ? ` type="button"${o.av ? ' disabled' : ''}` : q.tag ? '' : navn ? ' role="img"' : ' aria-hidden="true"') + (o.a && !o.av ? ` data-a="${esc(o.a)}"` : '') + (o.k != null ? ` data-k="${esc(o.k)}"` : '') + (o.id != null ? ` id="${esc(o.id)}"` : '') + (navn ? ` aria-label="${esc(navn)}"` : '') + (q.at || '');
    let mer = ''; for (const k in o.data || {}) mer += ` data-${esc(k)}="${esc(o.data[k])}"`;
    return `<${tag} class="pix pix-${del}${q.kl ? ' ' + q.kl : ''}"${at}${mer} data-pix="${del}" data-o="${esc(JSON.stringify(t))}" style="${sted(o, m, b.dx, b.dy, q.std)}--w:${b.w};--h:${b.h}">${q.inn || ''}</${tag}>`;
  }
  const avN = o => o.av ? `, ${si('not available')}: ${si(o.av)}` : '', prisT = o => o.pris == null ? '' : nb(o.pris), prisN = o => prisT(o) ? ' ' + prisT(o) + (o.mynt ? ' ' + si('coins') : '') : '';
  /* o.form = 'kuppel' gir ballen i byen. pris = tekst eller tall på svart («A → S»), med mynt: 1 foran. av = hvorfor den er av. */
  function hoved(o) { sikker(); const p = prisT(o), v = Object.assign({}, o, { pris: p }), k = o.form === 'kuppel', navn = o.navn || pent(o.ord) + prisN(o) + avN(o); return html(k ? 'kuppel' : 'hoved', v, { knapp: true, navn, std: k ? [28, 92] : [54, 145] }); }
  const knapp = o => html('knapp', Object.assign({}, o, { farge: o.farge || o.hus, pris: prisT(o) }), { knapp: true, navn: (o.navn || pent(o.ord) + prisN(o)) + avN(o) });
  const tilbake = o => html('tilbake', o, { knapp: true, navn: o.navn || `${si('Back')}: ${pent(o.ord)}`, std: [4, 65] });
  /* Raden av faner mellom tilbakeknappen og høyre kant: { x, y (fra bunnen), w, gap, les } for hver. Får de ikke plass i vanlig størrelse, går først luften ned (6 → 1) og bredden inn til ordet
     (minst 48 px), så 1 rute mellom bokstavene, så tallene fra 24 til 12, så ordene i lesskriften. Alt gjelder hele raden. Er det fortsatt for trangt, står raden på en egen linje over tilbakeknappen. fra = der plassen starter. */
  function faneRad(ord, fra = 66) {
    ord = ord.map(String); const n = ord.length, min = Math.ceil(48 / M.r - 1e-6), full = ord.map(faneB), sum = l => l.reduce((s, w) => s + w, 0), h = (o, l) => l || o.length > 2 ? 12 : 24, kant = (o, l) => h(o, l) > 12 ? 22 : 16;   /* minst 2 ruter mellom bokstavene og den skrå kanten */
    if (sum(full) + 6 * (n - 1) <= M.W - 2 - fra) { const s = sum(full) + 6 * (n - 1); let x = M.W - s - Math.max(2, Math.min(12, M.W - fra - 2 - s)); return ord.map((o, i) => { const r = { x, y: 63, w: full[i] }; x += full[i] + 6; return r; }); }
    for (const [a, y] of [[fra, 63], [4, 109]]) { const P = M.W - 2 - a; for (const [gap, les, liten] of [[2, 0], [1, 0], [1, 0, 1], [1, 1]]) {
      const w = ord.map(o => Math.max(min, les ? lesB(o, 15) + 14 : bredde(o, h(o, liten), { gap }) + kant(o, liten))); let fri = P - sum(w) - (n - 1); if (fri < 0) continue; let luft = 1; while (luft < 4 && fri >= n - 1) { luft++; fri -= n - 1; } for (let k = 1; k && fri > 0;) { k = 0; for (let i = 0; i < n && fri > 0; i++) if (w[i] < full[i]) { w[i]++; fri--; k = 1; } }
      let x = M.W - 2 - sum(w) - luft * (n - 1); return ord.map((o, i) => { const r = { x, y, w: w[i], gap: les ? 0 : gap, les, hoyde: liten ? 12 : 0 }; x += w[i] + luft; return r; }); } }
    sagt('fane', ord.join(' ')); const w = Math.max(min, (M.W - 6 - (n - 1)) / n | 0); return ord.map((o, i) => ({ x: 4 + i * (w + 1), y: 109, w, les: 1 }));
  }
  /* Én fane, eller hele raden nederst til høyre: { a, liste: [{ ord, navn, k, valgt }], fra } */
  function fane(o) { sikker(); const en = (v, s) => html('fane', v, { knapp: true, navn: v.navn || pent(String(v.ord)), std: s, at: ` aria-pressed="${!!v.valgt}"` }); if (!o.liste) return en(o);
    const rad = faneRad(o.liste.map(v => v.ord), o.fra); return `<div class="pix-faner" role="group"${o.navn ? ` aria-label="${esc(o.navn)}"` : ''}${o.fra ? ` data-fra="${+o.fra}"` : ''}${o.liste.some(v => v.y != null || v.fraB != null) ? ' data-fast="1"' : ''}>${o.liste.map((v, i) => en(Object.assign({ a: o.a }, v, { w: rad[i].w, gap: rad[i].gap, les: rad[i].les, hoyde: rad[i].hoyde }), [rad[i].x, rad[i].y])).join('')}</div>`; }
  /* skjermen er snudd: raden regnes ut på nytt på det nye målet */
  function faneSnu(rad) { const R = [...rad.children].map(e => E.get(e)); if (!R.length || R.some(r => !r)) return; const p = faneRad(R.map(r => r.o.ord), +rad.dataset.fra || undefined); R.forEach((r, i) => { const o = r.o; for (const k of ['w', 'gap', 'les', 'hoyde']) if (p[i][k]) o[k] = p[i][k]; else delete o[k]; r.s = r.el.dataset.o = JSON.stringify(o); const m = DEL.fane[1](o), b = boks(m, r.knapp), c = document.createElement('i'); c.style.cssText = sted({}, m, b.dx, b.dy, [p[i].x, p[i].y]); r.el.style.left = c.style.left; if (!rad.dataset.fast) r.el.style.top = c.style.top; }); }
  /* Pokémon: id (tallet) gir navn, type og figur fra appens tabeller, og navn, t og fig går foran. fh = hvor mye av figuren som synes over plata (0 = bare plata). */
  function plate(o) {
    const v = Object.assign({}, o), har = typeof D === 'function' && o.id != null ? D(o.id) : null; if (har) { if (v.navn == null) v.navn = har[0]; if (v.t == null) v.t = har[1]; } v.t = typ(v.t); v.kar = v.kar || ''; v.navn = v.navn || '';
    if (v.fh && !v.tom) v.fig = v.fig === undefined ? o.id : v.fig; else { delete v.fig; } if (v.sh) v.sh = +v.sh; v.id = null;
    const navn = o.navn2 || (o.tom ? si('Empty place') : [pent(v.navn), typNavn(v.t), v.nivaa != null && v.nivaa !== '' ? `${si('level')} ${v.nivaa}` : v.kar && `${si('grade')} ${v.kar}`, gnister(v.sh) ? si('shiny') : v.sh === 2 && si('shadow'), v.svak && si('weak'), v.valgt && si('selected')].filter(Boolean).join(', '));
    return html('plate', v, { navn, at: o.a && o.valgt ? ' aria-current="true"' : '' });
  }
  const karakter = o => html('karakter', o, { navn: o.navn || (T.lv(o.nivaa) ? `${si('Level')} ${o.nivaa}` : `${si('Grade')} ${o.kar}`) });
  const type = o => html('type', o, { navn: o.navn || typNavn(o.t) });
  const skilt = o => html('skilt', o, { navn: o.navn || pent(o.ord) });
  const soyle = o => { const p = v => Math.round(v * 100) + '%'; return html('soyle', o, { navn: o.navn || (o.etter == null || o.etter === o.foer ? p(o.foer) : `${si('Before')} ${p(o.foer)}, ${si('after')} ${p(o.etter)}`) }); };
  /* Arket glir opp nedenfra. inn = delene, med x og y fra arkets øverste venstre hjørne. a = trykk utenfor arket (lukk). */
  const ark = o => { sikker(); const h = o.h || 110; return (o.a ? `<button type="button" class="pix-bak" data-a="${esc(o.a)}"${o.k != null ? ` data-k="${esc(o.k)}"` : ''} aria-label="${esc(si('Close'))}"></button>` : '') + html('ark', { tittel: o.tittel, h, id: o.id }, { knapp: false, tag: 'section', navn: o.navn || pent(o.tittel), at: ' role="dialog" aria-modal="true" tabindex="-1"', std: [0, h], inn: o.inn || '' }); };
  const plata = (o = {}) => { sikker(); const v = o.venter, m = DEL.plata[1](o); return html('plata', o, { navn: v ? [v.tall, pent(v.ord)].filter(x => x != null && x !== '').join(' ') + ((v.typer || []).length ? ': ' + v.typer.map(t => typNavn(t)).join(', ') : '') : '', std: [0, m.h] }); };
  /* tekst = en setning i lesskriften, eller høyst fire ord i blokk */
  const stripe = o => { sikker(); return html('stripe', { blokk: o.blokk, tekst: o.tekst, x: o.x, y: o.y, fraB: o.fraB, id: o.id }, { tag: 'p', std: [0, 95 + stripeM(o).h], inn: `<span class="pix-skjult">${esc(o.tekst || pent(o.blokk))}</span>` }); };
  const mynt = o => html('mynt', o, { navn: o.navn || `${nb(o.tall)} ${si('coins')}` });
  const stempel = o => html('stempel', o, { navn: o.navn || pent(o.ord) });
  const bilde = o => html('bilde', Object.assign({ x: 0, y: 0 }, o), { navn: o.navn });
  /* Den samme oppsettingen for alle platene i en gruppe: gi svaret som form til hver PIX.plate. Den laveste som holder for alle på bredden w (0 blokk, 1 lesskrift på 17 px, 2 på 15 px, 3 lesskrift og liten karakter). */
  const somPlate = o => { const har = typeof D === 'function' && o.id != null ? D(o.id) : null; return Object.assign({}, o, { navn: o.navn == null && har ? har[0] : o.navn || '', kar: o.kar || '' }); };
  function likt(liste, w) { sikker(); let f = 0; for (const o of liste) { if (!o || o.tom) continue; const v = somPlate(o); f = Math.max(f, T.plass(v.navn, v.kar, w || o.w || M.pw, { sh: v.sh, nivaa: v.nivaa }).form); } return f; }
  /* En liste som ruller mellom y og fraB ruter fra bunnen. plater = feltene til hver plate: to i bredden når alle navnene går i blokk ved siden av karakteren i 24 (112 ruter brede, eller så brede som skjermen gir), ellers én i bredden for hele lista.
     Et navn med tegn blokkskriften mangler, står i lesskriften uten å endre de andre. (inn = ferdig HTML i stedet, to i bredden.) */
  const rull = o => { sikker(); let inn = o.inn || '', en = 0, venstre = ''; if (o.plater) { const bred = M.W - 10 >> 1, l = o.plater.filter(p => p && !p.tom && kan(somPlate(p).navn)), w = !likt(l, M.pw) ? M.pw : !likt(l, bred) ? bred : M.W - 10; en = w > bred ? 1 : 0; if (!en) venstre = ` style="padding-left:calc(var(--pix-r)*${M.W - 2 * w - 2 >> 1})"`; inn = o.plater.map(v => plate(Object.assign({}, v, { w }))).join(''); } return `<div class="pix-rull${en ? ' pix-en' : ''}"${o.id ? ` id="${esc(o.id)}"` : ''} style="top:calc(var(--pix-r)*${o.y || 0});height:calc(var(--pix-r)*(var(--pix-H) - ${(o.y || 0) + (o.fraB || 0)}))"><div class="pix-liste"${venstre}>${inn}</div></div>`; };

  /* ---------- 10 tegn(rot): bare det som synes, får et lerret, og like tegninger tegnes én gang ---------- */
  const E = new WeakMap(), LEV = new Set(), HUSK = new Map(), KASSE = new Map(), IOer = new WeakMap(), ST = [{}, { dy: 2, trykt: 1 }, { mork: 1 }, { dy: 0, trykt: 1 }];
  let husket = 0, NED = null, SIST = null, MORK = null, IO0 = null, ventT = 0, slippT = 0, nedT = 0;
  function bildet(b) { const im = new ImageData(b.w, b.h), u = new Uint32Array(im.data.buffer), p = RGB[TID], d = b.d; for (let i = 0; i < d.length; i++) u[i] = p[d[i]]; return im; }
  function husk(k, lag) { let im = HUSK.get(k); if (im) { HUSK.delete(k); HUSK.set(k, im); return im; } im = bildet(lag()); const n = im.width * im.height; if (n > 60000) return im; HUSK.set(k, im); husket += n; while (husket > 3e6) { const g = HUSK.keys().next().value, v = HUSK.get(g); husket -= v.width * v.height; HUSK.delete(g); } return im; }
  function nyttLerret(w, h) { const k = w + 'x' + h, l = KASSE.get(k); if (l && l.length) return l.pop(); const c = document.createElement('canvas'); c.width = w; c.height = h; c.setAttribute('aria-hidden', 'true'); return c; }
  function gjem(c) { if (!c) return; c.remove(); const k = c.width + 'x' + c.height, l = KASSE.get(k) || []; if (l.length < 24) l.push(c); KASSE.set(k, l); if (KASSE.size > 40) KASSE.delete(KASSE.keys().next().value); }
  function legg(r, felt, im, x, y) { let c = r[felt]; if (c && (c.width !== im.width || c.height !== im.height)) { gjem(c); c = null; } if (!c) { c = nyttLerret(im.width, im.height); r[felt] = c; } c.getContext('2d').putImageData(im, 0, 0);
    const s = `left:calc(var(--pix-r)*${x});top:calc(var(--pix-r)*${y});width:calc(var(--pix-r)*${im.width});height:calc(var(--pix-r)*${im.height})`; if (c.st !== s) { c.style.cssText = s; c.st = s; } if (c.parentNode !== r.el) r.el.insertBefore(c, felt === 'c' && r.f ? r.f.nextSibling : r.el.firstChild); }
  const tilst = r => r === NED ? (rolig() ? 3 : 1) : MORK && r.knapp && MORK.contains(r.el) ? 2 : 0;
  function mal(r) {
    const D = DEL[r.t], o = r.o, m = D[1](o), b = boks(m, r.knapp), s = tilst(r), k = [r.t, r.s, s, TID, M.W, M.H, M.n].join('|'); r.el.style.setProperty('--w', b.w); r.el.style.setProperty('--h', b.h);
    legg(r, 'c', husk(k, () => { const q = new Buf(m.w + m.l + m.r, m.h + m.t + m.b); D[2](q, m.l, m.t, o, ST[s], m); return q; }), b.dx - m.l, b.dy - m.t);
    lesLag(r, m, b, ST[s]); if (o.fig != null) figLag(r, m, b); if (r.t === 'ark' && !r.inne) { r.inne = 1; opp(r.el, m.h); if (!r.el.contains(document.activeElement)) r.el.focus({ preventScroll: true }); }
  }
  /* lesskriften over lerretet */
  function lesLag(r, m, b, st) {
    const v = LES2[r.t] && LES2[r.t](r.o, m, st), q = v && v[1]; if (!q) { if (r.n) { r.n.remove(); r.n = null; } return; }
    if (!r.n) { r.n = document.createElement('span'); r.n.setAttribute('aria-hidden', 'true'); r.el.appendChild(r.n); } r.n.className = v[0]; r.n.textContent = q.l.join('\n');
    r.n.style.cssText = `left:calc(var(--pix-r)*${b.dx + q.x});top:calc(var(--pix-r)*${+(b.dy + q.y).toFixed(3)});width:calc(var(--pix-r)*${q.w});font-size:${q.px}px;line-height:${+q.lh.toFixed(3)}px;text-align:${q.venstre ? 'left' : 'center'}${q.farge && q.farge !== 'W' ? ';color:' + PAL[C[q.farge]][1] : ''}`;
  }
  /* Figuren bak plata: foten står 3 ruter ned bak kanten, og fh er det som synes over. Er ansiktet lenger ned enn fh, flyttes figuren opp så det synes, og det øverste (vinger, hale) er bak det som står over. */
  function figLag(r, m, b) {
    const o = r.o, v = { sh: o.sh, mega: o.mega }, fb = FERDIG.get(figNavn(o.fig, v)); if (!fb) { if (r.venter) return; r.venter = 1; figur(o.fig, v).then(x => { r.venter = 0; if (x && r.c && LEV.has(r)) figLag(r, DEL[r.t][1](o), boks(m, r.knapp)); }); return; }
    const fh = o.fh, k = ['fig', o.fig, o.sh | 0, o.mega | 0, fh, m.w, o.hoyre | 0, o.ansikt | 0, TID].join('|');
    legg(r, 'f', husk(k, () => { const q = new Buf(m.w, fh + 3), a = fb.ramme, fw = a[2] - a[0], hel = Math.max(8, a[3] - a[1]) - (fb.skjul != null ? fb.skjul : 6), vis = Math.min(hel, fh), opp = Math.max(0, Math.min(hel, (o.ansikt || fb.ansikt) + 2) - vis); q.blit(fb, (o.hoyre ? m.w - 6 - fw : (m.w >> 1) - (fw >> 1)) - a[0], fh - vis - a[1] - opp); return q; }), b.dx, b.dy);
  }
  function opp(el, h) { if (rolig() || !el.animate) return; const n = 12, k = []; for (let i = 0; i <= n; i++) k.push({ transform: `translateY(${Math.round(h * (1 - i / n)) * M.r}px)`, offset: i / n, easing: 'steps(1,end)' }); el.animate(k, 200); }
  function slett(r) { gjem(r.c); gjem(r.f); r.c = r.f = null; if (r.n) { r.n.remove(); r.n = null; } }
  /* Arket er åpent: fokus flyttes inn, Tab går rundt i arket og «lukk», og når arket er borte, går fokus til knappen som åpnet det (også når rommet er bygd på nytt). */
  const arket = () => [...document.querySelectorAll('.pix-ark')].filter(e => E.has(e) && e.getClientRects().length).pop();
  function fang(e) {
    if (e.key !== 'Tab') return; const k = arket(); if (!k) return; const a = document.activeElement, rom = k.closest('.pix-rom') || k.parentNode; if (a && a !== document.body && !rom.contains(a)) return; e.preventDefault();
    const bak = k.previousElementSibling, l = [...k.querySelectorAll('button,a[href],input,select,textarea,[tabindex="0"]')].filter(x => !x.disabled && x.getClientRects().length); if (bak && bak.classList.contains('pix-bak')) l.push(bak); const i = l.indexOf(a); (l.length ? l[e.shiftKey ? (i > 0 ? i : l.length) - 1 : (i + 1) % l.length] : k).focus();
  }
  function hjem() { const a = document.activeElement; if (!SIST || arket() || (a && a !== document.body)) return; const e = SIST.isConnected ? SIST : [...document.querySelectorAll('button.pix')].find(x => x.dataset.a === SIST.dataset.a && x.dataset.k === SIST.dataset.k); if (e) e.focus({ preventScroll: true }); }
  function rydd() { let lukket = 0; for (const r of LEV) if (!r.el.isConnected && !r.los) { if (r.t === 'ark') lukket = 1; r.io.unobserve(r.el); slett(r); LEV.delete(r); E.delete(r.el); if (r === NED) NED = null; } if (lukket) hjem(); }
  function vakt(el) { const rot = el.closest('.pix-rull'); let io = rot ? IOer.get(rot) : IO0; if (io) return io; io = new IntersectionObserver(l => { for (const e of l) { const r = E.get(e.target); if (!r) continue; r.los = 0; if (e.isIntersecting) { if (!r.c) mal(r); } else if (r.c) slett(r); } }, { root: rot, rootMargin: rot ? '260px 0px' : '80px' }); if (rot) IOer.set(rot, io); else IO0 = io; return io; }
  /* Tegner alt som er nytt eller endret under rot. Det som synes nå, er ferdig når tegn() er ferdig; resten tegnes når det nærmer seg. */
  function tegn(rot) {
    if (!HAR) return; rot = rot || document; const snudd = maal(); lytt(); rydd(); tid(); if (snudd) { omtegn(1); requestAnimationFrame(meld); }
    const l = [...rot.querySelectorAll('[data-pix]')]; if (rot.matches && rot.matches('[data-pix]')) l.unshift(rot);
    const nye = l.filter(e => { const r = E.get(e); return !r || r.s !== e.dataset.o || r.t !== e.dataset.pix; }), R = nye.map(e => e.getBoundingClientRect()), vh = window.innerHeight + 80, vw = window.innerWidth + 80;
    nye.forEach((el, i) => { let r = E.get(el); if (!r) { r = { el, io: vakt(el), los: el.isConnected ? 0 : 1 }; E.set(el, r); LEV.add(r); r.io.observe(el); } r.t = el.dataset.pix; r.s = el.dataset.o; r.o = JSON.parse(r.s); r.knapp = el.tagName === 'BUTTON'; if (r.o.fig == null && r.f) { gjem(r.f); r.f = null; }
      const q = R[i]; if (r.c || (q.width && q.bottom > -80 && q.top < vh && q.right > -80 && q.left < vw)) mal(r); });
  }
  /* boksene måles på nytt når skjermen er en annen, og alt som har et lerret, tegnes igjen */
  function omtegn(snudd) { if (!HAR) return; if (snudd) for (const d of document.querySelectorAll('.pix-faner')) faneSnu(d); for (const r of LEV) { if (snudd) { const b = boks(DEL[r.t][1](r.o), r.knapp); r.el.style.setProperty('--w', b.w); r.el.style.setProperty('--h', b.h); if (r.t === 'plata') r.el.style.top = `calc(var(--pix-r)*(var(--pix-H) - ${b.h}))`; } if (r.c) mal(r); } }
  /* Rommet sier hvordan det bygges på nytt når skjermen får et annet mål: snudd(rot, fn), kalt etter at HTML-en er satt inn. Gjelder så lenge akkurat det rommet står i siden, så ingenting må ryddes. */
  const SNU = new Map(), snudd = (rot, fn) => { const e = rot.matches && rot.matches('.pix-rom') ? rot : rot.querySelector('.pix-rom') || rot; for (const k of SNU.keys()) if (!k.isConnected) SNU.delete(k); if (fn) SNU.set(e, fn); else SNU.delete(e); };
  const meld = () => { for (const [e, fn] of [...SNU]) if (e.isConnected) fn(); else SNU.delete(e); };

  /* ---------- 11 Trykk (STIL.md §9): flaten går 2 ruter ned med en gang, den lyse stripa forsvinner, og de andre knappene mørkner til den slippes. ---------- */
  function ned(el) {
    const r = el && E.get(el); if (!r || !r.knapp || el.disabled || !r.c) return; slipp(1); NED = r; if (!el.closest('.pix-ark')) SIST = el; nedT = performance.now(); mal(r);
    /* i en liste som ruller, venter mørkningen litt, så den ikke blinker hver gang en rulling starter */
    const rom = el.closest('.pix-ark, .pix-rom') || document.body, mork = () => { MORK = rom; andre(); }; if (el.closest('.pix-rull')) ventT = setTimeout(mork, 110); else mork();
  }
  const andre = () => { for (const r of LEV) if (r !== NED && r.knapp && r.c) mal(r); };
  function slipp(naa) { clearTimeout(ventT); clearTimeout(slippT); if (!NED && !MORK) return; const fn = () => { const r = NED, m = MORK; NED = MORK = null; if (r && r.c) mal(r); if (m) andre(); }, rest = 60 - (performance.now() - nedT); if (naa === 1 || rest <= 0) fn(); else slippT = setTimeout(fn, rest); }
  function lytt() {
    if (lytter) return; lytter = 1; const d = document, v = { capture: true, passive: true }, pix = e => e.target && e.target.closest ? e.target.closest('button.pix') : null;
    d.addEventListener('pointerdown', e => { if (e.isPrimary !== false && !e.button) ned(pix(e)); }, v); for (const n of ['pointerup', 'pointercancel']) d.addEventListener(n, slipp, v);
    d.addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && !e.repeat) ned(pix(e)); }, v); d.addEventListener('keyup', slipp, v); d.addEventListener('keydown', fang, true); window.addEventListener('blur', slipp);
    let t = 0; window.addEventListener('resize', () => { if (!maal()) return; cancelAnimationFrame(t); t = requestAnimationFrame(() => { omtegn(1); meld(); }); });
    const klokke = () => { if (!d.hidden) tid(); }; klokke(); setInterval(klokke, 60000); d.addEventListener('visibilitychange', klokke);
  }

  return { rute: () => sikker().r, W: () => sikker().W, H: () => sikker().H, pw: () => sikker().pw, C, HUS, TYPER, FARGER: PAL, Buf, T, OUT, SH, rng, farge, paa, kontrast, tid, tidNaa, skygge, merke, kjempe, tekst, bredde, passer, figur, fordel, likt,
    hoved, knapp, tilbake, fane, plate, karakter, type, skilt, soyle, ark, plata, stripe, mynt, stempel, bilde, nytt, rull, tegn, snudd, kan, rolig, bildet, tilstand: () => ({ levende: LEV.size, tegnet: [...LEV].filter(r => r.c).length, husket: HUSK.size }) };
})();
