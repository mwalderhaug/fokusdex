'use strict';
/* Fokusdex – KVELDSBYEN (v2, steg 1: grunnmuren; Opus 15.12). Etter «Done for today» er byen menyen: seks steder rundt ett midtpunkt, navnet står på
   huset, kveldens sted lyser, og «Tonight» er den eneste lappen. Lyktene tennes per studietime, raidtårnet er mørkt til et raid venter, og et trykk på et sted
   gir panelet med ett navn, én linje og én knapp. Linja nederst går rett til kveldens modus (todayMode i league.js, som linja i uka.js).
   NØKKELEN townOn(): på som standard fra «Demo v2» (huben 15.12, etter at livslagene ikke går under #ov). Av: localStorage 'fokusdex.town' = '0' (townSet(0, 1), bryteren i Profile › Admin);
   ?town=1 slår den på uansett.
   VALGENE (Appearance › Evening town, per enhet som LOOK): temaet (B Borgberget, D Havna, E Fjellet, F Lyktetreet; Havna er standard), årstiden (Auto etter
   datoen, eller låst til vinter eller vår) og Town eller List (den gamle stabelen er reserven).
   TEGNINGEN: hvert tema er en maler (TOWNT) som tegner byen én gang i full oppløsning med byggeklossene fra Fable sin Havna (townKit: hus, vindu, skilt, lykt,
   røyk, snø, frost, glød …), på et lerret på 390 × 844 skjermpunkter (du). Motoren skalerer og flytter byen så teksten alltid står fritt mellom toppstripa og
   linja nederst, og tegner det som lever (lyktene, kveldens lys, raidtårnet, markeringen og temaets live) over bildet hvert bilde.
   LIVET (Fable 15.12, andre runde): hvert tema har th.life[årstid](L), små lag over bildet som beveger seg med Web Animations (townLifeBuild): fyrlyset som
   feier, nordlys, røyk, frostrøyk, reflekser, gondoler, flammer, snø og ildfluer. Ingenting tegnes per bilde. Alle fire byene er malt, vinter og vår.
   SAFARI: ctx.filter (mykheten i myk) er av i Safari på iPhone (18.0–26.3). Da maler myk() i et grovere lag og skalerer det opp mykt (townPen), så byen blir lik.
   ?debug=1 viser bilder per sekund, tiden per bilde og størrelsen på lerretet. Briefen til Fable: dev/steg7/remake/fable/by_v2/til_fable.md (privat). */

/* ---------- Nøkkelen ---------- */
const TOWNV = 0;
let TOWNK = TOWNV; try { if (!TOWNK) TOWNK = (typeof localStorage !== 'undefined' && localStorage.getItem('fokusdex.town') !== '0') || (typeof location !== 'undefined' && /[?&]town=1(&|$)/.test(location.search || '')) ? 1 : 0; } catch (_) {}
const townOn = () => !!TOWNK;
function townSet(v, keep) { TOWNK = v ? 1 : 0; if (keep) try { localStorage.setItem('fokusdex.town', TOWNK ? '1' : '0'); } catch (_) {} return TOWNK; }

/* ---------- Valgene (Appearance › Evening town), lagret på enheten som utseendet ---------- */
const TOWNPK = 'fokusdex.townp', TOWNTH = ['borg', 'havna', 'fjell', 'lykt'];
function townPref() {
  let o = null; try { o = JSON.parse(localStorage.getItem(TOWNPK) || 'null'); } catch (_) {}
  o = Object.assign({ th: 'havna', se: 'auto', ev: 'town' }, o || {});
  if (!TOWNT[o.th]) o.th = 'havna'; if (!['auto', 'winter', 'spring'].includes(o.se)) o.se = 'auto'; if (o.ev !== 'list') o.ev = 'town';
  return o;
}
function townPrefSet(k, v) { const o = townPref(); o[k] = v; try { localStorage.setItem(TOWNPK, JSON.stringify(o)); } catch (_) {} return o; }
/* Årstiden etter datoen (Auto): snø fra desember til og med februar, gress resten av året (Jazz 15.12: «Snø til vinterstid og gress til vår-tid»). */
const townSeason = (d = new Date()) => [11, 0, 1].includes(d.getMonth()) ? 'winter' : 'spring';
const townSe = () => { const p = townPref(); return p.se === 'auto' ? townSeason() : p.se; };

/* ---------- Tilfeldighet og støy, seedet, så byen blir lik hver gang (fra r2/felles/pix.js) ---------- */
function townRng(seed) {
  let h = 1779033703 ^ seed.length;
  for (let i = 0; i < seed.length; i++) { h = Math.imul(h ^ seed.charCodeAt(i), 3432918353); h = (h << 13) | (h >>> 19); }
  let a = h ^ 0x9e3779b9, b = h ^ 0x243f6a88, c = h ^ 0xb7e15162, d = h ^ 0x85a308d3;
  const r = () => { a |= 0; b |= 0; c |= 0; d |= 0; const t = (((a + b) | 0) + d) | 0; d = (d + 1) | 0; a = b ^ (b >>> 9); b = (c + (c << 3)) | 0; c = (c << 21) | (c >>> 11); c = (c + t) | 0; return (t >>> 0) / 4294967296; };
  for (let i = 0; i < 12; i++) r();
  return r;
}
function townNoise(seed) {
  const r = townRng('n' + seed), v = Array.from({ length: 512 }, () => r());
  const f = x => { const i = Math.floor(x), t = x - i, s = t * t * (3 - 2 * t); return v[i & 511] * (1 - s) + v[(i + 1) & 511] * s; };
  return (x, oct = 3) => { let s = 0, a = 1, n = 0, fr = 1; for (let o = 0; o < oct; o++) { s += f(x * fr + o * 17.3) * a; n += a; a *= 0.5; fr *= 2; } return s / n; };
}

/* ---------- Penselen ----------
   Kan lerretet gjøre mykheten selv (ctx.filter)? Prøvd med et ekte bilde, ikke bare navnet. ?townsoft=1 tvinger reserven (slik Safari tegner), til sammenligning. */
let TOWNFILT = null;
function townFilt() {
  if (TOWNFILT != null) return TOWNFILT;
  try {
    if (/[?&]townsoft=1(&|$)/.test(location.search || '')) return (TOWNFILT = false);
    const c = document.createElement('canvas'); c.width = c.height = 9; const x = c.getContext('2d');
    if (!('filter' in x)) return (TOWNFILT = false);
    x.filter = 'blur(2px)'; x.fillStyle = '#fff'; x.fillRect(4, 4, 1, 1); x.filter = 'none';
    TOWNFILT = x.getImageData(1, 4, 1, 1).data[3] > 0;
  } catch (_) { TOWNFILT = false; }
  return TOWNFILT;
}
/* townPen(ctx): en mellommann foran lerretet. Byggeklossene og temaene skriver g.fill(…), g.globalAlpha = … som før; myk() kan da flytte penselen til et eget,
   grovere lag (P.cur) og måle hva som ble tegnet (P.trk, i lagets piksler), så bare den biten legges tilbake. */
function townPen(real) {
  const P = { cur: real, trk: null, pb: null }, BM = new WeakMap();
  const fnOf = (c, k) => { let o = BM.get(c); if (!o) BM.set(c, o = {}); return o[k] || (o[k] = c[k].bind(c)); };
  const nb = () => [Infinity, Infinity, -Infinity, -Infinity];
  const pts = (b, xy) => { const m = P.cur.getTransform(); for (let i = 0; i < xy.length; i += 2) { const x = xy[i], y = xy[i + 1], X = m.a * x + m.c * y + m.e, Y = m.b * x + m.d * y + m.f; if (X < b[0]) b[0] = X; if (Y < b[1]) b[1] = Y; if (X > b[2]) b[2] = X; if (Y > b[3]) b[3] = Y; } };
  const pp = xy => pts(P.pb || (P.pb = nb()), xy);
  const put = (b, w) => { if (!b || !(b[0] <= b[2])) return; const t = P.trk; t[0] = Math.min(t[0], b[0] - w); t[1] = Math.min(t[1], b[1] - w); t[2] = Math.max(t[2], b[2] + w); t[3] = Math.max(t[3], b[3] + w); };
  const lw = () => { const m = P.cur.getTransform(); return P.cur.lineWidth * Math.max(Math.hypot(m.a, m.b), Math.hypot(m.c, m.d)) / 2 + 1; };
  const R4 = (x, y, w, h) => [x, y, x + w, y, x, y + h, x + w, y + h];
  const T = {
    beginPath() { P.pb = nb(); P.cur.beginPath(); },
    moveTo(x, y) { pp([x, y]); P.cur.moveTo(x, y); },
    lineTo(x, y) { pp([x, y]); P.cur.lineTo(x, y); },
    quadraticCurveTo(a, b, x, y) { pp([a, b, x, y]); P.cur.quadraticCurveTo(a, b, x, y); },
    bezierCurveTo(a, b, c, d, x, y) { pp([a, b, c, d, x, y]); P.cur.bezierCurveTo(a, b, c, d, x, y); },
    arc(x, y, r, ...a) { pp(R4(x - r, y - r, 2 * r, 2 * r)); P.cur.arc(x, y, r, ...a); },
    ellipse(x, y, rx, ry, ...a) { const q = Math.max(rx, ry); pp(R4(x - q, y - q, 2 * q, 2 * q)); P.cur.ellipse(x, y, rx, ry, ...a); },
    rect(x, y, w, h) { pp(R4(x, y, w, h)); P.cur.rect(x, y, w, h); },
    roundRect(x, y, w, h, ...a) { pp(R4(x, y, w, h)); P.cur.roundRect(x, y, w, h, ...a); },
    fill(...a) { put(P.pb, 1); P.cur.fill(...a); },
    stroke(...a) { put(P.pb, lw()); P.cur.stroke(...a); },
    fillRect(x, y, w, h) { const b = nb(); pts(b, R4(x, y, w, h)); put(b, 1); P.cur.fillRect(x, y, w, h); },
    strokeRect(x, y, w, h) { const b = nb(); pts(b, R4(x, y, w, h)); put(b, lw()); P.cur.strokeRect(x, y, w, h); },
    fillText(t, x, y, ...a) { const w = P.cur.measureText(t).width + 30, b = nb(); pts(b, R4(x - w, y - 30, 2 * w, 60)); put(b, 1); P.cur.fillText(t, x, y, ...a); },
    drawImage(im, ...a) { const q = a.length >= 8 ? a.slice(4, 8) : a.length >= 4 ? a : [a[0], a[1], im.width, im.height], b = nb(); pts(b, R4(q[0], q[1], q[2], q[3])); put(b, 1); P.cur.drawImage(im, ...a); }
  };
  P.g = new Proxy({}, {
    get(_, k) { if (P.trk && T[k]) return T[k]; const c = P.cur, v = c[k]; return typeof v === 'function' ? fnOf(c, k) : v; },
    set(_, k, v) { P.cur[k] = v; return true; }
  });
  return P;
}

/* ---------- Byggeklossene (Fable sin Havna 15.12, delt av alle temaene) ----------
   townKit(cv, S, o): penselsettet på lerretet cv, S lerretspiksler per du. o.seed/o.nseed = strømmene (Havna: 'havna-vinter', 'havna-v'), o.vinter = snø på
   tak, karmer og lykter (false: våren, uten snø og istapper), o.box = [x0, y0, x1, y1] maler bare den biten (små lag: lykta som lyser, raidtårnet tent).
   Klossene: hus, vindu, skilt, lykt (rammen; lyset tegner motoren), lyktLys, royk, pute (snø), tapper (istapper), fjell, frost, glow, myk, og de små: A, lin, rad,
   path, poly, line, box, ell, rund, glatt, rect. Alt i du (390 × 844), månen lyser fra venstre: venstre takside er lys, høyre er blå. */
function townKit(cv, S, o = {}) {
  const W = 390, H = 844, B = o.box || [0, 0, W, H];
  cv.width = Math.max(1, Math.round((B[2] - B[0]) * S)); cv.height = Math.max(1, Math.round((B[3] - B[1]) * S));
  const real = cv.getContext('2d', TWN.cpu ? { willReadFrequently: true } : undefined); real.setTransform(S, 0, 0, S, -B[0] * S, -B[1] * S); real.lineCap = real.lineJoin = 'round';
  const P = townPen(real), g = P.g, FILT = townFilt(), vinter = o.vinter !== false;
  const r = townRng(o.seed || 'by'), n = townNoise(o.nseed || 'by');
  const A = (h, a) => `rgba(${parseInt(h.slice(1, 3), 16)},${parseInt(h.slice(3, 5), 16)},${parseInt(h.slice(5, 7), 16)},${a})`;
  const st = (q, s) => (s.forEach(([o, c]) => q.addColorStop(o, c)), q);
  const lin = (x0, y0, x1, y1, ...s) => st(g.createLinearGradient(x0, y0, x1, y1), s), rad = (x, y, R, ...s) => st(g.createRadialGradient(x, y, 0, x, y, R), s);
  const path = (p, close = true) => { g.beginPath(); p.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); if (close) g.closePath(); };
  const poly = (p, f) => { path(p); g.fillStyle = f; g.fill(); }, line = (p, c, w = 1) => { path(p, false); g.strokeStyle = c; g.lineWidth = w; g.stroke(); };
  const box = (x, y, w, h, f, R = 0) => { g.beginPath(); g.roundRect(x, y, w, h, R); g.fillStyle = f; g.fill(); }, ell = (x, y, a, b, f) => { g.beginPath(); g.ellipse(x, y, a, b, 0, 0, 7); g.fillStyle = f; g.fill(); };
  const rect = (x, y, w, h, f) => { if (f) g.fillStyle = f; g.fillRect(x, y, w, h); };
  /* myk(px, f): det f tegner, blir mykt (blur px du). Med ctx.filter som Fable skrev det; ellers (Safari) i et lag med d ganger færre piksler som legges
     tilbake mykt skalert: kanten fra det grove laget og skaleringen gir til sammen omtrent samme mykhet (σ ≈ d/2). Små mykheter (under 1,2 lerretspiksler)
     tegnes rett: kantutjevningen er like myk. */
  const LAG = new Map();
  const lag = d => { let L = LAG.get(d); if (!L) { const c = document.createElement('canvas'); c.width = Math.ceil(cv.width / d) + 2; c.height = Math.ceil(cv.height / d) + 2; L = { c, x: c.getContext('2d') }; LAG.set(d, L); } return L; };
  const myk = (px, f) => {
    if (FILT) { g.save(); g.filter = `blur(${px * S}px)`; f(); g.restore(); return; }
    const sg = px * S; if (sg < 1.2 || P.trk) { f(); return; }
    const d = Math.pow(2, Math.round(Math.log2(Math.max(1.5, sg * TOWNSOFT)) * 2) / 2), L = lag(d), x = L.x, M = real.getTransform();
    x.setTransform(M.a / d, M.b / d, M.c / d, M.d / d, M.e / d, M.f / d); x.globalAlpha = 1; x.globalCompositeOperation = 'source-over'; x.lineCap = x.lineJoin = 'round';
    P.cur = x; P.trk = [Infinity, Infinity, -Infinity, -Infinity]; P.pb = null;
    try { f(); } finally { P.cur = real; }
    const b = P.trk; P.trk = null; P.pb = null; if (!(b[0] <= b[2])) return;
    const x0 = Math.max(0, Math.floor(b[0]) - 2), y0 = Math.max(0, Math.floor(b[1]) - 2), x1 = Math.min(L.c.width, Math.ceil(b[2]) + 2), y1 = Math.min(L.c.height, Math.ceil(b[3]) + 2);
    if (x1 > x0 && y1 > y0) { real.save(); real.setTransform(1, 0, 0, 1, 0, 0); real.imageSmoothingEnabled = true; real.imageSmoothingQuality = 'high'; real.drawImage(L.c, x0, y0, x1 - x0, y1 - y0, x0 * d, y0 * d, (x1 - x0) * d, (y1 - y0) * d); real.restore(); }
    x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(x0, y0, x1 - x0, y1 - y0);
  };
  const glow = (x, y, R, c, a = 1, ry = 1) => { g.save(); g.globalCompositeOperation = 'screen'; g.globalAlpha = a; g.translate(x, y); g.scale(1, ry); g.fillStyle = rad(0, 0, R, [0, c], [0.25, A(c, 0.5)], [0.6, A(c, 0.13)], [1, A(c, 0)]); g.fillRect(-R, -R, 2 * R, 2 * R); g.restore(); };
  const rund = (p, f) => { const m = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], N = p.length; g.beginPath(); g.moveTo(...m(p[N - 1], p[0])); for (let i = 0; i < N; i++) g.quadraticCurveTo(p[i][0], p[i][1], ...m(p[i], p[(i + 1) % N])); g.closePath(); g.fillStyle = f; g.fill(); };
  const glatt = (f, x0, x1, d = 3) => { const p = []; for (let x = x0; x <= x1; x += d) p.push([x, f(x)]); return p; };
  /* fjell(x, y, w, h, lys, mørk, foten): lys side mot månen, skygge mot høyre, dis ved foten. */
  const fjell = (x, y, w, h, l, d, b) => { const L = [], R = [], M = []; for (let t = 0; t <= 1.001; t += 0.07) { const yy = y + h * t; L.push([x - w * t + (n(t * 8 + x) - 0.5) * 9 * t, yy]); R.push([x + w * 1.1 * t + (n(t * 9 + x + 40) - 0.5) * 9 * t, yy]); M.push([x + (n(t * 10 + x * 3) - 0.42) * w * 0.55 * t, yy]); } poly([...L, ...[...M].reverse()], lin(0, y, 0, y + h, [0, l], [1, b])); poly([...M, ...[...R].reverse()], lin(0, y, 0, y + h, [0, d], [1, b])); };
  /* frost(N, f, a): frostrøyk, N myke slør der f() gir [x, y, w, h]. */
  const frost = (N, f, a) => { g.save(); g.globalCompositeOperation = 'screen'; for (let i = 0; i < N; i++) { const [x, y, w, h] = f(); g.globalAlpha = a * (0.4 + r() * 0.6); myk(5 + w * 0.09, () => ell(x, y, w, h, '#a9c6e8')); } g.restore(); };
  /* Snø på tak, istapper, vinduer, skilt, røyk og lykter. Om våren (vinter = false) er pute og tapper tomme. */
  const tapper = (x0, x1, y) => { if (!vinter) return; for (let x = x0 + 2; x < x1 - 1; x += 3 + r() * 6) { const h = 3 + r() * 8; poly([[x - 1.2, y], [x + 1.2, y], [x + 0.1, y + h]], lin(0, y, 0, y + h, [0, A('#f4f9ff', 0.95)], [1, A('#a9c6ee', 0.55)])); } };
  const pute = (x, y, w, h) => { if (!vinter) return; g.beginPath(); g.moveTo(x - w / 2, y); g.bezierCurveTo(x - w / 2 - 1, y - h * 1.2, x - w / 4, y - h * 1.15, x, y - h * 1.1); g.bezierCurveTo(x + w / 4, y - h * 1.25, x + w / 2 + 1, y - h * 1.1, x + w / 2, y); g.closePath(); g.fillStyle = lin(x - w / 2, y - h, x + w / 2, y, [0, '#ffffff'], [0.6, '#dbe7fa'], [1, '#a9bfe4']); g.fill(); };
  /* vindu(x, y, w, h, o): varmt lys bak karm og sprosser. o.sk = skodder i den fargen, o.inne = det som står i vinduet: 'gardin' (standard, o.gc = fargen),
     'bok' (bokrygger på to hyller), 'plante', 'stake' (adventsstaken, sju lys). Om vinteren: rim i hjørnene og snø på brettet og over karmen. */
  const vindu = (x, y, w, h, o = {}) => {
    if (o.sk) for (const sx of [x - w * 0.34 - 3.4, x + w + 3.4]) { box(sx, y - 1, w * 0.34, h + 2, o.sk, 0.8); for (let j = 2; j < h; j += 2.6) line([[sx + 1, y + j], [sx + w * 0.34 - 1, y + j]], 'rgba(0,0,0,.28)', 0.6); }
    box(x - 3, y - 3, w + 6, h + 6, lin(x, y, x + w, y + h, [0, '#f4f7ff'], [1, '#9fb0d0']), 1.2); box(x - 0.9, y - 0.9, w + 1.8, h + 1.8, '#2c1a12', 0.6); box(x, y, w, h, lin(0, y, 0, y + h, [0, '#ffce7c'], [0.6, '#ffb557'], [1, '#e58535']));
    g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); g.fillStyle = rad(x + w * 0.5, y + h * 0.42, w * 0.75, [0, '#fff3cf'], [1, A('#ffd88f', 0)]); g.fillRect(x, y, w, h);
    const v0 = o.inne || (o.pl ? 'plante' : 'gardin'), v = v0 === 'stake' && !vinter ? 'gardin' : v0;   /* adventsstaken står bare om vinteren */
    if (v === 'gardin') for (const s of [0, 1]) { const a = s ? x + w : x, d = s ? -1 : 1; poly([[a, y], [a + d * w * 0.36, y], [a + d * w * 0.16, y + h * 0.62], [a, y + h * 0.7]], A(o.gc || '#a8472c', 0.42)); }
    if (v === 'bok') for (const sy of [y + h * 0.41, y + h * 0.9]) { for (let bx = x + 0.5; bx < x + w - 1.2;) { const bw = 1.3 + r() * 1.2, bh = h * (0.25 + r() * 0.1); box(bx, sy - bh, bw, bh, A(['#7a2f3a', '#2f5a7a', '#8a6a2a', '#3f6a4a', '#5a3a6a'][(r() * 5) | 0], 0.82)); bx += bw + 0.35; } box(x, sy, w, 1.1, A('#5a2e14', 0.85)); }
    if (v === 'plante') { box(x + w * 0.36, y + h * 0.8, w * 0.28, h * 0.2, A('#7a3a22', 0.9), 0.6); for (const [dx, dy] of [[-0.2, -0.16], [0, -0.3], [0.2, -0.16], [-0.1, -0.06], [0.1, -0.08]]) ell(x + w * (0.5 + dx), y + h * (0.84 + dy), w * 0.13, h * 0.1, A('#2f5b3a', 0.88)); }
    if (v === 'stake') { for (let i = -3; i <= 3; i++) { const lx = x + w * (0.5 + i * 0.115), ly = y + h - 2.4 - (3 - Math.abs(i)) * 1.25; line([[lx, ly + 0.8], [lx, y + h - 0.6]], A('#f6eedd', 0.9), 0.7); ell(lx, ly, 0.75, 0.95, '#fffbe6'); } line([[x + w * 0.12, y + h - 0.7], [x + w * 0.88, y + h - 0.7]], A('#8a5a36', 0.9), 1.1); glow(x + w / 2, y + h - 4, w * 0.5, '#fff0c0', 0.5); }
    if (vinter) for (const s of [0, 1]) ell(s ? x + w : x, y + h, w * 0.34, h * 0.2, A('#ffffff', 0.3));
    g.restore();
    line([[x + w / 2, y], [x + w / 2, y + h]], '#f3ecdc', 1.3); line([[x, y + h * 0.42], [x + w, y + h * 0.42]], '#f3ecdc', 1.2); box(x - 4.4, y + h + 2.6, w + 8.8, 2.4, '#8c9cc0', 1); pute(x + w / 2, y + h + 3.2, w + 8, 2.8); pute(x + w / 2, y - 2.6, w + 5, 1.7); glow(x + w / 2, y + h / 2, w * 1.9, '#ff9a42', 0.5);
  };
  /* skilt(cx, cy, tekst, o): navnet på huset, Georgia 14 px. o.mork = det mørke raidskiltet uten raid (stille, men lesbart: kontrast over 3:1),
     o.lys = { b0, b1, k, t, s, gl } = skiltet tent i en egen farge (raidtårnet med raid). */
  const skilt = (cx, cy, t, o = {}) => {
    g.font = '700 14px Georgia, serif'; g.letterSpacing = '1.6px'; const w = g.measureText(t).width + 17, h = 21, x = cx - w / 2, y = cy - h / 2; myk(2, () => box(x + 1, y + 3, w, h, A('#050a1e', 0.6), 3));
    const L = o.lys;
    box(x, y, w, h, L ? lin(0, y, 0, y + h, [0, L.b0], [1, L.b1]) : o.mork ? lin(0, y, 0, y + h, [0, '#31486f'], [1, '#22365c']) : lin(0, y, 0, y + h, [0, '#8a5a36'], [0.5, '#6e4426'], [1, '#4d2d18']), 2.6); if (!o.mork && !L) { g.save(); g.beginPath(); g.roundRect(x, y, w, h, 2.6); g.clip(); for (let j = 2; j < h; j += 2.7) line(glatt(q => y + j + (n(q * 0.05 + j, 2) - 0.5) * 2.4, x, x + w, 5), A('#2c160a', 0.35), 0.6); g.restore(); }
    g.strokeStyle = L ? L.k : o.mork ? A('#5c79a8', 0.5) : '#2e190c'; g.lineWidth = 1; g.beginPath(); g.roundRect(x, y, w, h, 2.6); g.stroke(); g.textAlign = 'center'; g.textBaseline = 'middle'; const tx = cx + 0.8, ty = cy + 0.8; g.fillStyle = L ? L.s : o.mork ? A('#0c1830', 0.6) : '#24110a'; g.fillText(t, tx + 0.6, ty + 1); g.fillStyle = L ? L.t : o.mork ? '#7a90b4' : '#ffeac2'; g.fillText(t, tx, ty); pute(cx, y + 1, w + 2, o.mork ? 2.4 : 3.8); if (!L && !o.mork) glow(cx, cy, w * 0.62, '#ffb765', 0.22, 0.5);
  };
  const royk = (x, y, h, dr, a = 0.62) => { for (let i = 0; i < 26; i++) { const t = i / 25, q = 2.2 + t * 13; g.globalAlpha = a * Math.pow(1 - t, 0.8) * (0.6 + r() * 0.4); myk(1.2 + t * 4.5, () => ell(x + dr * t * t + Math.sin(t * 9 + x) * 5 * t, y - h * t, q, q * 0.86, t < 0.12 ? '#ffe2c4' : '#eaf1fc')); } g.globalAlpha = 1; };
  /* lykt(x, y, h): rammen med mørkt glass, stolpen (h) og snøen. Lyset (lyktLys) tegner motoren når lykta er tent: én per studietime (TOWNT[…].lamps). */
  const lykt = (x, y, h) => { if (h) { line([[x, y + 8], [x, y + 8 + h]], '#141a2c', 2.6); line([[x - 0.7, y + 8], [x - 0.7, y + 8 + h]], A('#8fa6cf', 0.55), 0.7); ell(x, y + 9 + h, 5, 1.8, vinter ? '#dfe9fa' : '#2c3a30'); } box(x - 4, y - 5, 8, 12, '#161b2b', 1.4); box(x - 2.8, y - 3.6, 5.6, 9, lin(0, y - 4, 0, y + 6, [0, '#3a4262'], [1, '#1c2136']), 0.8); poly([[x - 5.6, y - 5], [x + 5.6, y - 5], [x + 1.6, y - 9], [x - 1.6, y - 9]], '#1b2236'); pute(x, y - 6, 11, 3.6); K.lamps.push([x, y, h || 0]); };
  /* Lyset i lykta, slik Fable tegnet den: varmt glass og to gløder. glass = bare glasset (over bildet), halo = bare gløden (lyst over, 'screen'). */
  const lyktLys = (x, y, del = 'alt') => { if (del !== 'halo') box(x - 2.8, y - 3.6, 5.6, 9, lin(0, y - 4, 0, y + 6, [0, '#fff6d6'], [1, '#ffbf63']), 0.8); if (del !== 'glass') { glow(x, y + 1, 34, '#ffb55c', 0.75); glow(x, y + 1, 9, '#fff1c8', 0.9); } };
  /* hus({ x0, x1, yb, ye, ya, type, c, pipe, inn, T, ov, kant, tak, hjorne, gavl }): kledning v/h, stein s, takskjegg, snø på taket (vinter) eller takstein (vår),
     istapper, hjørnebord, grunnmur og inn() for dører og vinduer. gavl = spon i gavlen over et bånd i høyde med takfoten. */
  const hus = o => {
    const { x0, x1, yb, ye, ya, c, type, T = 10, ov = 9, kant = '#e9eef9', tak = '#4a2c30' } = o, cx = (x0 + x1) / 2, m = (ye - ya) / ((x1 - x0) / 2), E = ye + ov * m, vegg = [[x0, yb], [x0, ye], [cx, ya], [x1, ye], [x1, yb]];
    myk(6, () => ell(cx + 8, yb, (x1 - x0) / 2 + 12, 7, A('#0a1534', 0.65)));
    if (o.pipe) { const [px, py, pw, ph] = o.pipe; box(px, py, pw, ph, lin(px, 0, px + pw, 0, [0, '#a2685a'], [1, '#553038'])); for (let j = 4; j < ph; j += 4) { line([[px, py + j], [px + pw, py + j]], 'rgba(20,10,20,.4)', 0.6); line([[px + ((j / 4) % 2 ? pw * 0.3 : pw * 0.66), py + j - 4], [px + ((j / 4) % 2 ? pw * 0.3 : pw * 0.66), py + j]], 'rgba(20,10,20,.3)', 0.5); } box(px - 1.6, py - 2, pw + 3.2, 4, '#5b3a40', 0.8); box(px + 1.4, py - 4.4, pw - 2.8, 3, '#2a1a22', 0.6); pute(px + pw / 2, py - 1, pw + 5, 5); }
    g.save(); path(vegg); g.clip(); g.fillStyle = lin(x0, 0, x1, 0, [0, c[0]], [0.45, c[1]], [1, c[2]]); g.fillRect(x0, ya, x1 - x0, yb - ya);
    if (type === 'v') for (let x = x0; x < x1; x += 6.2) { box(x, ya, 6.2, yb - ya, `rgba(${r() < 0.5 ? '0,0,10' : '255,220,200'},${r() * 0.1})`); line([[x, ya], [x, yb]], 'rgba(10,4,16,.42)', 0.9); line([[x + 1, ya], [x + 1, yb]], 'rgba(255,235,220,.13)', 0.6); }
    if (type === 'h') for (let y = ya; y < yb; y += 5.2) { line([[x0, y], [x1, y]], 'rgba(10,10,34,.36)', 0.9); line([[x0, y + 1], [x1, y + 1]], 'rgba(255,255,255,.2)', 0.6); }
    if (type === 's') for (let y = ya, k = 0; y < yb; y += 8.4, k++) for (let x = x0 - (k % 2) * 8; x < x1;) { const w = 11 + r() * 9; box(x + 0.5, y + 0.5, w - 1, 7.4, lin(0, y, 0, y + 8, [0, A('#c4cfe6', 0.2 + r() * 0.16)], [1, A('#1a2444', 0.25 + r() * 0.2)]), 1.8); x += w; }
    if (type === 'b') { const bj = o.bj || '#3b2a26', nb = Math.max(3, Math.round((x1 - x0) / 22)), bw = (x1 - x0) / nb; for (let i = 0; i < 260; i++) ell(x0 + r() * (x1 - x0), ya + r() * (yb - ya), 0.6 + r(), 0.5, A('#5a4a3a', 0.05 + r() * 0.08)); for (let y = yb - 4; y > ya; y -= 27) box(x0, y - 1.6, x1 - x0, 3.2, bj); for (let i = 0; i <= nb; i++) box(x0 + i * bw - 1.6, ya, 3.2, yb - ya, bj); for (const [i, d] of [[0, 1], [nb - 1, -1]]) { const xa = x0 + i * bw + (d > 0 ? 0 : bw); for (let y = yb - 4; y - 27 > ye - 30; y -= 27) line([[xa, y], [xa + d * bw, y - 27]], bj, 2.6); } for (const s of [-1, 1]) line([[cx + s * bw, ye], [cx, ya + 12]], bj, 2.6); }
    if (o.gavl) { g.save(); g.beginPath(); g.rect(x0, ya, x1 - x0, ye - ya); g.clip(); g.fillStyle = 'rgba(8,10,40,.13)'; g.fillRect(x0, ya, x1 - x0, ye - ya); if (type === 'v') for (let y = ya + 2, k = 0; y < ye; y += 4.6, k++) line([[x0, y], [x1, y]], 'rgba(10,6,24,.34)', 0.8); else for (let y = ya, k = 0; y < ye; y += 5.2, k++) for (let x = x0 + (k % 2) * 2.7; x < x1; x += 5.4) line([[x, y], [x, y + 5.2]], 'rgba(10,6,24,.34)', 0.7); g.restore(); }
    for (let i = 0; i < 240; i++) ell(x0 + r() * (x1 - x0), ya + r() * (yb - ya), 0.5, 0.5, r() < 0.5 ? 'rgba(0,0,0,.14)' : 'rgba(255,255,255,.09)'); g.fillStyle = lin(0, ye, 0, yb, [0, 'rgba(6,12,40,.42)'], [0.5, 'rgba(6,12,40,.1)'], [1, 'rgba(30,50,110,.36)']); g.fillRect(x0, ya, x1 - x0, yb - ya); myk(3.4, () => line([[x0 - ov, E + 6], [cx, ya + 7], [x1 + ov, E + 6]], A('#040a22', 0.85), 12)); g.restore();
    if (o.gavl) { box(x0 - 0.5, ye - 1.7, x1 - x0 + 1, 3.4, lin(0, ye - 1.7, 0, ye + 1.7, [0, kant], [1, '#7f90b6']), 0.6); line([[x0, ye + 2.2], [x1, ye + 2.2]], 'rgba(6,10,36,.35)', 1); }
    if (o.hjorne !== 0) for (const x of [x0 - 1, x1 - 4]) box(x, ye - 1, 5, yb - ye + 1, lin(x, 0, x + 5, 0, [0, kant], [1, '#93a3c6']), 0.6);
    box(x0 - 2, yb - 6, x1 - x0 + 4, 7, lin(0, yb - 6, 0, yb + 1, [0, '#66779c'], [1, '#33456c']), 1.2); for (let x = x0 + 4 + r() * 6; x < x1 - 4; x += 9 + r() * 8) line([[x, yb - 5.4], [x, yb + 0.4]], 'rgba(12,20,50,.4)', 0.6);
    if (o.inn) o.inn();
    line([[x0 - ov, E + 1], [cx, ya + 1], [x1 + ov, E + 1]], tak, 6.5); line([[x0 - ov, E + 3.6], [cx, ya + 3.6], [x1 + ov, E + 3.6]], kant, 2); line([[x0 - ov, E + 5], [cx, ya + 5], [x1 + ov, E + 5]], 'rgba(6,10,36,.3)', 0.8);
    for (const s of [-1, 1]) { const ex = cx + s * ((x1 - x0) / 2 + ov + 2), top = [], bot = [], L = Math.hypot(ex - cx, E - ya), nx = s * (E - ya) / L, ny = -Math.abs(ex - cx) / L; for (let t = 0; t <= 1.0001; t += 0.05) { const bx = cx + (ex - cx) * t, by = ya + (E + 1 - ya) * t, h = vinter ? T * (0.84 + 0.4 * n(t * 5 + x0 + s * 9, 2)) * Math.min(1, Math.sqrt(Math.max(0, (1.02 - t) * 11))) : T * 0.62; top.push([bx + nx * h * 0.35, by + ny * h]); bot.push([bx, by + 1.4 + (vinter && t > 0.2 ? n(t * 13 + x0, 2) * 2.2 : 0)]); }
      poly([...top, ...[...bot].reverse()], vinter ? (s < 0 ? lin(cx - 40, ya, cx - 30, E, [0, '#ffffff'], [0.55, '#e3edfd'], [1, '#b7cbed']) : lin(cx + 30, ya, cx + 40, E, [0, '#dfe9fb'], [0.5, '#b4c8ea'], [1, '#86a1d2'])) : (s < 0 ? lin(cx - 40, ya, cx - 30, E, [0, o.takl || '#8a4a44'], [1, tak]) : lin(cx + 30, ya, cx + 40, E, [0, tak], [1, '#1c1424'])));
      if (vinter) { line(bot, A(s < 0 ? '#7f9ccd' : '#5674ab', 0.6), 1.1); if (s < 0) line(top.slice(1, -2), A('#ffffff', 0.9), 0.8); ell(ex - s * 4, E - 0.6, 5.4, 3.4, s < 0 ? '#eef4ff' : '#b9cdec'); for (let i = 0; i < 7; i++) { const q = top[2 + ((r() * 14) | 0)]; ell(q[0] - nx * 2 + (r() - 0.5) * 4, q[1] + 2.4 + r() * 2, 0.45, 0.45, A('#ffffff', 0.9)); } }
      tapper(s < 0 ? ex : ex - 24, s < 0 ? ex + 24 : ex, E + 2); }
    if (vinter) { ell(cx, ya - T * 0.82, 7, 3.4, '#f8fbff'); g.save(); g.globalAlpha = 0.95; for (const [a, b] of [[x0 - 4, x0 + 30], [x1 - 34, x1 + 5]]) { pute((a + b) / 2, yb + 2, b - a, 6); } g.restore(); }
  };
  /* gran(x, y, h): gran med snø på greinene (y = foten), månen fra venstre. o.n = lag, o.w = bredden i forhold til høyden. */
  const gran = (x, y, h, o = {}) => {
    const N = o.n || 5, w = h * (o.w || 0.36), m = o.c || ['#2f5a4e', '#1b3a38', '#0d2029'];
    myk(3, () => ell(x + 4, y, w * 0.9, 3, A('#0a1534', 0.5))); box(x - 1.3, y - h * 0.12, 2.6, h * 0.12 + 0.5, '#2b1c1e');
    for (let i = 0; i < N; i++) { const t = i / (N - 1), by = y - h * 0.07 - h * 0.6 * t, tw = w * (1 - 0.7 * t), th = h * (0.36 - 0.1 * t), ty = by - th, d = th * 0.16;
      rund([[x, ty - d], [x + tw * 0.5, by - th * 0.42], [x + tw, by], [x + tw * 0.45, by + d * 0.5], [x, by + d], [x - tw * 0.45, by + d * 0.5], [x - tw, by], [x - tw * 0.5, by - th * 0.42]], lin(x - tw, 0, x + tw, 0, [0, m[0]], [0.5, m[1]], [1, m[2]]));
      if (vinter) rund([[x, ty - d * 1.2], [x + tw * 0.34, by - th * 0.6], [x + tw * 0.66, by - th * 0.2], [x + tw * 0.3, by - th * 0.34], [x, by - th * 0.2], [x - tw * 0.36, by - th * 0.3], [x - tw * 0.9, by - th * 0.02], [x - tw * 0.52, by - th * 0.5]], lin(x - tw, ty, x + tw * 0.7, by, [0, '#ffffff'], [0.5, '#dfeafb'], [1, '#93acd9'])); }
  };
  const tonne = (x, y, w, h) => { myk(2, () => ell(x + 2, y, w * 0.7, 2.2, A('#0a1534', 0.5))); box(x - w / 2, y - h, w, h, lin(x - w / 2, 0, x + w / 2, 0, [0, '#8a5c3a'], [0.5, '#6b4228'], [1, '#3a2218']), 2); for (const q of [0.24, 0.78]) box(x - w / 2 - 0.4, y - h * q - 0.9, w + 0.8, 1.8, '#2b2f42', 0.6); for (let i = 1; i < 4; i++) line([[x - w / 2 + i * w / 4, y - h + 1], [x - w / 2 + i * w / 4, y - 1]], 'rgba(20,8,4,.35)', 0.6); pute(x, y - h + 0.6, w + 2, 4); };
  const kasse = (x, y, w, h) => { myk(2, () => ell(x + 2, y, w * 0.7, 2, A('#0a1534', 0.5))); box(x - w / 2, y - h, w, h, lin(x - w / 2, 0, x + w / 2, 0, [0, '#a5764a'], [1, '#553420']), 0.8); line([[x - w / 2 + 1, y - h + 1], [x + w / 2 - 1, y - 1]], 'rgba(30,12,4,.5)', 0.9); line([[x + w / 2 - 1, y - h + 1], [x - w / 2 + 1, y - 1]], 'rgba(30,12,4,.5)', 0.9); g.strokeStyle = 'rgba(30,12,4,.6)'; g.lineWidth = 0.9; g.strokeRect(x - w / 2 + 0.5, y - h + 0.5, w - 1, h - 1); pute(x, y - h + 0.6, w + 2, 3.4); };
  const snomann = (x, y, s = 1) => {
    myk(2.5, () => ell(x + 5 * s, y, 11 * s, 2.6 * s, A('#1c3566', 0.5)));
    for (const [cy, R] of [[y - 7.2 * s, 8 * s], [y - 18.5 * s, 6 * s], [y - 27.4 * s, 4.4 * s]]) ell(x, cy, R, R * 0.94, rad(x - R * 0.45, cy - R * 0.45, R * 1.9, [0, '#ffffff'], [0.5, '#dbe6f8'], [1, '#8ea7d4']));
    line([[x - 4 * s, y - 23.6 * s], [x + 4 * s, y - 23.2 * s]], '#c23c34', 2.2 * s); line([[x + 2.6 * s, y - 23 * s], [x + 3.6 * s, y - 18.5 * s]], '#a22f2c', 1.8 * s);
    line([[x - 5.4 * s, y - 19.5 * s], [x - 11.5 * s, y - 24 * s], [x - 13 * s, y - 26.4 * s]], '#3a2620', 0.9 * s); line([[x - 11.5 * s, y - 24 * s], [x - 13.6 * s, y - 23.4 * s]], '#3a2620', 0.8 * s); line([[x + 5.4 * s, y - 19.5 * s], [x + 11 * s, y - 22.6 * s]], '#3a2620', 0.9 * s);
    for (const dx of [-1.5, 1.5]) ell(x + dx * s, y - 28.4 * s, 0.6 * s, 0.6 * s, '#1a1620'); poly([[x, y - 27.6 * s], [x + 4.4 * s, y - 26.7 * s], [x, y - 26.2 * s]], '#f08a2c'); for (const dy of [16.5, 19.6]) ell(x, y - dy * s, 0.6 * s, 0.6 * s, '#1a1620');
  };
  /* skru(x, y, w): en liten skrugard, isblokker som er presset opp, lyse mot månen. */
  const skru = (x, y, w) => { myk(2.5, () => ell(x + 3, y + 1, w * 1.1, w * 0.16, A('#16305e', 0.5))); for (let i = 0; i < 6; i++) { const t = (i / 5 - 0.5) * 2, bx = x + t * w, bw = w * (0.2 + r() * 0.22), bh = w * (0.18 + r() * 0.3) * (1 - Math.abs(t) * 0.45), sk = (r() - 0.5) * bw; poly([[bx - bw, y], [bx + sk - bw * 0.2, y - bh], [bx + sk + bw * 0.5, y - bh * 0.72], [bx + bw, y]], lin(bx - bw, 0, bx + bw, 0, [0, '#eef5ff'], [0.5, '#a9c4e6'], [1, '#5a7fb6'])); line([[bx - bw, y], [bx + sk - bw * 0.2, y - bh]], A('#ffffff', 0.8), 0.6); } pute(x, y + 1.5, w * 2.1, w * 0.14); };
  /* mur(x, y, w, h, o): steinmur (x, y = øverst til venstre), lys mot venstre. o.c = [lys, midt, mørk], o.tind = tinder med snø øverst. */
  const mur = (x, y, w, h, o = {}) => { const c = o.c || ['#8c9bbd', '#6d7ca2', '#3d4a72'];
    g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); g.fillStyle = lin(x, 0, x + w, 0, [0, c[0]], [0.45, c[1]], [1, c[2]]); g.fillRect(x, y, w, h);
    for (let yy = y, k = 0; yy < y + h; yy += 8.4, k++) for (let xx = x - (k % 2) * 8; xx < x + w;) { const sw = 11 + r() * 9; box(xx + 0.5, yy + 0.5, sw - 1, 7.4, lin(0, yy, 0, yy + 8, [0, A('#c4cfe6', 0.18 + r() * 0.14)], [1, A('#1a2444', 0.22 + r() * 0.2)]), 1.8); xx += sw; }
    g.fillStyle = lin(0, y, 0, y + h, [0, 'rgba(6,12,40,.08)'], [1, 'rgba(10,18,60,.4)']); g.fillRect(x, y, w, h); g.restore();
    if (o.tind) { const N = Math.max(2, Math.round((w / 7 + 1) / 2)), st = w / (N * 2 - 1); for (let i = 0; i < N; i++) { const tx = x + i * st * 2; box(tx, y - 7, st, 8, lin(tx, 0, tx + st, 0, [0, c[0]], [1, c[1]])); box(tx + st * 0.6, y - 7, st * 0.4, 8, 'rgba(10,16,50,.2)'); pute(tx + st / 2, y - 6.4, st + 2, 3); if (i < N - 1) pute(tx + st * 1.5, y + 0.6, st + 1, 1.8); } }
  };
  /* spir(cx, y, w, h): kjegletak (y = foten), snødekt om vinteren. */
  const spir = (cx, y, w, h, o = {}) => { const c = o.c || ['#56659a', '#28315c'];
    poly([[cx - w / 2, y], [cx, y - h], [cx + w / 2, y]], lin(cx - w / 2, 0, cx + w / 2, 0, [0, c[0]], [1, c[1]]));
    if (vinter) { poly([[cx - w / 2 - 1.5, y + 0.6], [cx, y - h - 1.5], [cx + 1.5, y - h * 0.5], [cx - 1, y + 0.6]], lin(cx - w / 2, y - h, cx, y, [0, '#ffffff'], [1, '#c7d5f1'])); poly([[cx - 1, y + 0.6], [cx + 1.5, y - h * 0.5], [cx, y - h - 1.5], [cx + w / 2 + 1.5, y + 0.6]], lin(cx, y - h, cx + w / 2, y, [0, '#c3d2f0'], [1, '#7e96c6'])); line([[cx - w / 2 - 1, y + 1.2], [cx + w / 2 + 1, y + 1.2]], A('#5a6fa8', 0.6), 1.2); pute(cx - w * 0.2, y + 1.6, w * 0.7, 2.6); }
    else for (let j = 1; j < 5; j++) line([[cx - w / 2 * j / 5, y - h * (1 - j / 5)], [cx + w / 2 * j / 5, y - h * (1 - j / 5)]], 'rgba(10,14,40,.4)', 0.7);
  };
  /* glugg(x, y, w, h): et smalt, buet vindu med varmt lys (borgen og tårnene). */
  const glugg = (x, y, w = 6, h = 11) => { box(x - w / 2 - 1.1, y - 1.1, w + 2.2, h + 2.2, '#161b3a', w / 2 + 1); box(x - w / 2, y, w, h, lin(0, y, 0, y + h, [0, '#ffe9b4'], [1, '#ffa64c']), [w / 2, w / 2, 0.6, 0.6]); line([[x, y + 1], [x, y + h]], A('#5a3a26', 0.7), 0.7); pute(x, y + h + 1.8, w + 3.4, 1.9); glow(x, y + h / 2, w * 2.6, '#ffad55', 0.6); };
  /* berg(p, f): en klippe (polygon) med fasetter og sprekker, klippet til formen. */
  const berg = (p, f) => { poly(p, f); const xs = p.map(q => q[0]), ys = p.map(q => q[1]), xa = Math.max(-10, Math.min(...xs)), xb = Math.min(W + 10, Math.max(...xs)), ya = Math.min(...ys), yb = Math.min(H, Math.max(...ys));
    g.save(); path(p); g.clip(); for (let i = 0, N = (xb - xa) * (yb - ya) / 380; i < N; i++) { const x = xa + r() * (xb - xa), y = ya + r() * (yb - ya), l = 8 + r() * 24, d = r() < 0.5 ? 1 : -1; poly([[x, y], [x + l * 0.5 * d, y + l * 0.9], [x + l * 0.95 * d, y + l * 0.25]], A(r() < 0.55 ? '#070a28' : '#b4bee6', 0.06 + r() * 0.1)); if (r() < 0.45) line([[x, y], [x + d * l * 0.25, y + l * 0.6], [x + d * l * 0.1, y + l * 1.2]], A('#060922', 0.4), 0.7); } g.restore(); };
  /* trapp(pts, w0, w1): en trapp i sikksakk (pts nedenfra og opp), trinn med snø og en lav mur på hver side. */
  const trapp = (pts, w0, w1) => { const M = pts.length - 1;
    for (let i = 0; i < M; i++) { const [ax, ay] = pts[i], [bx, by] = pts[i + 1], N = Math.max(2, Math.round(Math.abs(by - ay) / 4.2)), wA = (w0 + (w1 - w0) * i / M) / 2, wB = (w0 + (w1 - w0) * (i + 1) / M) / 2;
      myk(2.5, () => line([[ax + 2, ay + 3], [bx + 2, by + 3]], A('#060922', 0.45), wA * 2 + 4));
      for (let j = 0; j <= N; j++) { const t = j / N, x = ax + (bx - ax) * t, y = ay + (by - ay) * t, w = wA + (wB - wA) * t; line([[x - w, y + 1.7], [x + w, y + 1.7]], '#232a52', 2.6); line([[x - w, y], [x + w, y]], vinter ? '#e6edfc' : '#98a3c2', 2.1); line([[x + w * 0.3, y + 0.3], [x + w, y + 0.3]], A('#7f93c8', vinter ? 0.55 : 0.3), 1.6); }
      for (const s of [-1, 1]) { line([[ax + s * (wA + 1.6), ay - 1], [bx + s * (wB + 1.6), by - 1]], '#3b4573', 3); line([[ax + s * (wA + 1.6), ay - 2.8], [bx + s * (wB + 1.6), by - 2.8]], vinter ? '#f4f7ff' : '#aab4d2', 1.4); } }
    for (const [x, y] of pts.slice(1, -1)) ell(x, y, w0 * 0.55, 3.2, vinter ? '#eef3ff' : '#98a3c2'); };
  /* maane(x, y, R, d): månesigden med glød (d = 1: lys til venstre, -1: til høyre). */
  const maane = (x, y, R, d = 1) => { glow(x, y, R * 5.4, '#7fa6e6', 0.4); g.save(); g.beginPath(); g.arc(x, y, R, 0, 7); g.clip(); g.fillStyle = A('#2b4a78', 0.35); g.fillRect(x - R - 3, y - R - 3, R * 2 + 6, R * 2 + 6); g.fillStyle = rad(x - d * R * 0.47, y + R * 0.24, R * 1.53, [0, '#fffef8'], [1, '#f6edd0']); g.beginPath(); g.arc(x, y, R, 0, 7); g.arc(x + d * R * 0.41, y - R * 0.26, R * 0.894, 0, 7, true); g.fill('evenodd'); g.restore(); glow(x - d * R * 0.47, y + R * 0.3, R * 1.53, '#fff2cf', 0.45); };
  /* gress, blomst og grus (våren): strå og blomster strødd i en rute, og en grusgang langs punktene. */
  const gress = (x0, y0, x1, y1, N, c = ['#86c27a', '#4f8f56', '#2c6244']) => { for (let i = 0; i < N; i++) { const x = x0 + r() * (x1 - x0), y = y0 + r() * (y1 - y0), h = 2 + r() * 3.4; line([[x, y], [x + (r() - 0.5) * 2.4, y - h]], A(c[(r() * c.length) | 0], 0.55 + r() * 0.4), 0.8); } };
  const blomst = (x0, y0, x1, y1, N) => { for (let i = 0; i < N; i++) { const x = x0 + r() * (x1 - x0), y = y0 + r() * (y1 - y0), c = ['#fff4d0', '#ffd0e0', '#ffe27a', '#e8f0ff', '#ffb0a0'][(r() * 5) | 0]; line([[x, y], [x, y + 2.6]], A('#2f6a40', 0.9), 0.6); ell(x, y, 1.15, 1.15, c); ell(x, y, 0.4, 0.4, '#e0a030'); } };
  const grus = (a, w = 10) => { myk(1.6, () => line(a, '#b9a488', w)); for (let i = 0; i < a.length * 12; i++) { const t = r() * (a.length - 1), q = Math.min(a.length - 2, t | 0), u = t - q; ell(a[q][0] + (a[q + 1][0] - a[q][0]) * u + (r() - 0.5) * w * 0.8, a[q][1] + (a[q + 1][1] - a[q][1]) * u + (r() - 0.5) * w * 0.6, 0.8, 0.6, A(r() < 0.5 ? '#8a7860' : '#e0d2ba', 0.7)); } };
  /* lysflekk(x, y, w, d, a): varmt lys på bakken foran et vindu eller en dør (bredde w, dybde d). */
  const lysflekk = (x, y, w, d, a = 0.5, c = '#ffb05c') => glow(x, y + d * 0.35, w, c, a, d / w);
  /* nordlys(y0, a, o): et slør av stråler (inne i 'screen', eller i et eget lag som legges på med screen). */
  const nordlys = (y0, a, o, x0 = -10, x1 = W + 10) => myk(7, () => { for (let x = x0; x < x1; x += 4) { const y = y0 + Math.sin((x + o) * 0.017) * 26 + n(x * 0.02 + o, 3) * 22, h = 50 + n(x * 0.07 + o, 2) * 64; g.globalAlpha = a * (0.35 + n(x * 0.11 + o, 2)); g.fillStyle = lin(0, y - h, 0, y, [0, A('#3fa7c9', 0)], [0.7, A('#46d6b4', 0.75)], [1, A('#9af5cf', 0)]); g.fillRect(x, y - h, 5, h); } });
  const K = { g, cv, S, W, H, B, P, r, n, vinter, FILT, A, st, lin, rad, path, poly, line, box, ell, rect, myk, glow, rund, glatt, fjell, frost, tapper, pute, vindu, skilt, royk, lykt, lyktLys, hus, gran, tonne, kasse, snomann, skru, mur, spir, glugg, berg, trapp, maane, gress, blomst, grus, lysflekk, nordlys, lamps: [],
    done() { for (const L of LAG.values()) { L.c.width = L.c.height = 0; } LAG.clear(); } };
  return K;
}
/* Hvor grovt myk-laget er i forhold til mykheten (d = σ × TOWNSOFT): 2 gir omtrent samme mykhet som ctx.filter (målt mot Chrome, t_town.js). */
let TOWNSOFT = 2;

/* ---------- Temaene ----------
   Hvert tema: n (navnet i Settings), paint[årstid](K) (bildet, én gang), places (de seks stedene: r = trykkflater i du, sign = midten av skiltet,
   c = midten av markeringen; league har lapp = foten av «Tonight»-lappen og glow = kveldens lys), lamps (lyktene i den rekkefølgen de tennes, én per studietime),
   raid (boksen og malingen av tårnet tent), partner [midten, foten, bredden], keep [y0, y1] (teksten som alltid skal synes) og edge [toppfarge, bunnfarge].
   Alle temaene har samme oppsett i steg 1 (stedene der Havna har dem). Fable kan flytte dem, men da med tallene her (t_town.js sjekker at de holder). */
const TOWNPL = {
  league: { r: [[134, 312, 258, 440], [168, 128, 224, 312]], sign: [196, 375], c: [196, 390], lapp: [196, 352], glow: [[196, 410, 66, '#ffb05a', 0.34], [196, 172, 44, '#fff0c4', 0.28]] },
  dex: { r: [[4, 368, 104, 512]], sign: [50, 416], c: [50, 450] },
  raid: { r: [[298, 252, 384, 378]], sign: [339, 364], c: [339, 310] },
  packs: { r: [[0, 518, 152, 686]], sign: [75, 567], c: [75, 620] },
  team: { r: [[244, 518, 390, 742]], sign: [317, 565], c: [317, 640] },
  study: { r: [[152, 688, 240, 752]], sign: [197, 704], c: [197, 712] },
  /* GRESSET (pakke 1, Jazz 15.12: «det må være en enkel måte å fange pokemons i gresset, jeg finner ingen plass å gjøre det»): ved snømannen, under PACKS.
     Ikke malt: tuene, skiltet og tallet er et DOM-lag over bildet (townGrass), så det lever med S.pend uten at byen males på nytt. */
  grass: { r: [[4, 690, 150, 756]], sign: [58, 704], c: [62, 730], dom: 1 }
};
/* Lyktene per tema, i den rekkefølgen de tennes: x, y og stolpen (0 = på veggen, masta eller greina). */
const HAVNALAMPS = [[162, 678, 28], [232, 678, 28], [298, 646, 0], [121, 441, 22], [141, 417, 14], [267, 432, 0]], BORGLAMPS = [[180, 656, 0], [214, 656, 0], [150, 540, 16], [240, 500, 16], [166, 410, 0], [226, 410, 0]],
  FJELLAMPS = [[162, 678, 28], [232, 678, 28], [298, 646, 0], [222.5, 550, 0], [118, 446, 20], [271, 419, 0]],
  LYKTLAMPS = [[162, 678, 28], [232, 678, 28], [298, 646, 0], [118, 446, 20], [150, 301, 0], [242, 301, 0]];
const TOWNRAID = { box: [282, 120, 396, 390], win: [338.5, 291], top: [339, 262], base: [339, 352], sign: [339, 364] };
/* Raidtårnet tent (felles for temaene til Fable maler sitt eget): fiolett lys i vinduet, en svak stråle opp, lys ved foten og skiltet tent. */
function townRaidOn(K, del) {
  const { g, A, lin, box, glow, skilt } = K, R = TOWNRAID;
  if (del === 'glod') {   /* lagt på med 'screen' */
    glow(R.win[0], 300, 64, '#9b74ff', 0.42, 1.5);
    g.save(); for (let j = 0; j < 120; j++) { const k = 1 - j / 120; g.globalAlpha = 0.2 * k * k; g.fillStyle = '#c7a8ff'; g.fillRect(R.top[0] - 1.2, R.top[1] - 2 - j, 2.4, 1.2); g.globalAlpha = 0.07 * k; g.fillRect(R.top[0] - 4, R.top[1] - 2 - j, 8, 1.2); } g.restore();
    glow(R.win[0], R.win[1], 26, '#b493ff', 0.85); glow(R.win[0], R.win[1], 8, '#f3e6ff', 0.9); glow(R.base[0], R.base[1] + 4, 40, '#a57bff', 0.4, 0.3); glow(R.sign[0], R.sign[1], 30, '#a57bff', 0.45, 0.5);
    return;
  }
  box(334, 284, 9, 15, lin(0, 284, 0, 299, [0, '#f3e6ff'], [1, '#a57bff']), 4.5);
  skilt(R.sign[0], R.sign[1], 'RAID', { lys: { b0: '#56368c', b1: '#2c1b50', k: A('#d9c4ff', 0.7), t: '#f6eeff', s: '#160a2e', gl: '#a57bff' } });
}
const TOWNT = {
  havna: { n: 'Harbour', seeds: ['havna-vinter', 'havna-v'], edge: ['#040817', '#2b4473'], places: TOWNPL, lamps: HAVNALAMPS, raid: TOWNRAID, partner: [337, 737, 98], keep: [322, 716],
    paint: { winter: K => townHavnaVinter(K), spring: K => townHavnaVaar(K) }, life: { winter: L => townHavnaLiv(L), spring: L => townHavnaVaarLiv(L) } },
  borg: { n: 'Castle Rock', seeds: ['borg-v', 'borg-n'], edge: ['#060719', '#262d5a'], places: Object.assign({}, TOWNPL, { league: Object.assign({}, TOWNPL.league, { glow: [[196, 410, 66, '#ffb05a', 0.34], [196, 284, 46, '#ffd9a0', 0.2]] }) }), lamps: BORGLAMPS, raid: TOWNRAID, partner: [337, 737, 98], keep: [322, 716],
    paint: { winter: K => townBorgVinter(K), spring: K => townBorgVinter(K) }, life: { winter: L => townBorgLiv(L), spring: L => townBorgLiv(L) } },
  fjell: { n: 'Mountain', seeds: ['fjell-v', 'fjell-n'], edge: ['#04101f', '#3f5a91'], places: Object.assign({}, TOWNPL, { league: Object.assign({}, TOWNPL.league, { r: [TOWNPL.league.r[0]], glow: [[196, 410, 66, '#ffb05a', 0.34]] }) }), lamps: FJELLAMPS, raid: TOWNRAID, partner: [337, 737, 98], keep: [322, 716],
    paint: { winter: K => townFjellVinter(K), spring: K => townFjellVinter(K) }, life: { winter: L => townFjellLiv(L), spring: L => townFjellLiv(L) } },
  lykt: { n: 'Lantern Tree', seeds: ['lykt-v', 'lykt-n'], edge: ['#030b14', '#3c5a8c'], places: Object.assign({}, TOWNPL, { league: Object.assign({}, TOWNPL.league, { glow: [[196, 410, 66, '#ffb05a', 0.34], [196, 200, 130, '#ffd9a0', 0.14]] }) }), lamps: LYKTLAMPS, raid: TOWNRAID, partner: [337, 737, 98], keep: [322, 716],
    paint: { winter: K => townLyktVinter(K), spring: K => townLyktVinter(K) }, life: { winter: L => townLyktLiv(L), spring: L => townLyktLiv(L) } }
};

/* ---------- Det temaene deler: de tre husene (samme plass og innhold; kledningen, fargene og taket er temaets, o legges over standarden),
   porten, raidtårnet og livet (røyk, ildskjær, stjerner, snø) ---------- */
function townHusDex(K, o = {}) {
  const { g, A, lin, box, ell, vindu, hus } = K;
  hus(Object.assign({ x0: 9, x1: 91, yb: 506, ye: 428, ya: 386, type: 'h', c: ['#e6ebf6', '#bcc7de', '#7483ab'], tak: '#37496e', pipe: [70, 374, 9, 30], T: 10, gavl: 1, inn() {
    vindu(18, 438, 15, 18, { inne: 'bok' }); vindu(42.5, 438, 15, 18, { inne: 'stake' }); vindu(67, 438, 15, 18, { inne: 'bok' }); vindu(18, 473, 15, 18, { inne: 'plante' }); vindu(67, 473, 15, 18, { inne: 'bok' });
    box(39, 470, 22, 34, '#f1f5fd', 1.4); box(41.5, 473, 17, 31, lin(41, 0, 59, 0, [0, '#3c73a6'], [1, '#234a74']), 1); box(44.5, 477, 11, 8, lin(0, 477, 0, 485, [0, '#ffe2a6'], [1, '#ffb65c']), 1); for (const y of [489, 496]) box(44.5, y, 11, 4.6, A('#122c4c', 0.45), 0.8); ell(56, 491, 0.9, 0.9, '#f2cf7c'); g.strokeStyle = '#2f6b47'; g.lineWidth = 2.2; g.beginPath(); g.arc(50, 481, 4, 0, 7); g.stroke(); ell(50, 485, 1.1, 1.1, '#c23c34');
    box(37, 503.4, 26, 3.6, lin(0, 503, 0, 507, [0, '#7a8bb0'], [1, '#44567e']), 1);
  } }, o));
}
function townHusPacks(K, o = {}) {
  const { g, r, A, lin, rad, box, ell, line, poly, myk, glow, pute, hus } = K;
  hus(Object.assign({ x0: 6, x1: 145, yb: 682, ye: 584, ya: 532, type: 'v', c: ['#c24a3f', '#98302d', '#571a27'], tak: '#3a1c24', T: 13, ov: 10, gavl: 1, inn() {
    for (const sx of [19.5, 121.5]) { box(sx, 604, 9, 77, lin(sx, 0, sx + 9, 0, [0, '#6a3a26'], [1, '#3e2018']), 1); for (let y = 611; y < 680; y += 7) line([[sx + 1, y], [sx + 8, y]], 'rgba(20,6,2,.45)', 0.7); line([[sx + 1, 606], [sx + 8, 642], [sx + 1, 678]], 'rgba(20,6,2,.35)', 0.8); }
    box(30, 602, 90, 80, lin(30, 0, 120, 0, [0, '#eff3fc'], [1, '#9aabcd']), 2); box(34, 606, 82, 76, '#23120e'); g.fillStyle = lin(0, 606, 0, 682, [0, '#ffd68c'], [0.55, '#f5a951'], [1, '#b9652e']); g.fillRect(35, 607, 80, 75); for (let x = 43; x < 115; x += 8.2) line([[x, 607], [x, 654]], 'rgba(120,50,10,.16)', 0.7); g.fillStyle = rad(75, 616, 54, [0, '#fff6d6'], [1, A('#ffce7c', 0)]); g.fillRect(35, 607, 80, 75);
    box(35, 624, 80, 2.4, '#7a4526'); for (let x = 38; x < 110;) { const w = 4 + r() * 3.6, h = 5 + r() * 5.5, f = ['#8a4a5c', '#456a8a', '#a87a3a', '#5a7a52', '#c9a25a'][(r() * 5) | 0]; box(x, 624 - h, w, h, f, 1); box(x, 624 - h, w, 1.5, 'rgba(255,255,255,.35)', 0.8); x += w + 1.6 + r() * 2.4; } box(35, 626.4, 80, 3.6, 'rgba(60,24,8,.32)'); g.fillStyle = 'rgba(50,14,0,.22)'; g.fillRect(35, 607, 80, 4);
    for (const [x, c, d] of [[52, '#4cb4ff', '#1b62c4'], [75, '#c583ff', '#7434c4'], [98, '#ffd353', '#d08a14']]) { myk(1.4, () => ell(x + 1, 655, 10, 2, 'rgba(60,20,0,.55)')); box(x - 9, 628, 18, 26, lin(x - 9, 628, x + 9, 654, [0, c], [1, d]), 1.6); box(x - 9, 628, 18, 4.6, 'rgba(255,255,255,.5)', 1.2); for (let q = x - 7; q < x + 8; q += 2.4) line([[q, 628.6], [q, 632]], 'rgba(255,255,255,.4)', 0.5); poly([[x - 8, 634], [x - 3, 634], [x + 4, 653], [x - 1, 653]], 'rgba(255,255,255,.26)'); ell(x, 643.5, 3.8, 3.8, 'rgba(255,255,255,.82)'); ell(x, 643.5, 1.5, 1.5, A(d, 0.7)); glow(x, 641, 22, c, 0.4); }
    box(31, 654, 88, 5, lin(0, 654, 0, 659, [0, '#c08650'], [1, '#6b3c20']), 1); g.fillStyle = lin(0, 659, 0, 682, [0, '#7c4828'], [1, '#4a2818']); g.fillRect(35, 659, 80, 23); for (let x = 42; x < 114; x += 8) line([[x, 660], [x, 682]], 'rgba(30,10,0,.4)', 0.8); glow(75, 636, 78, '#ffa64e', 0.5);
    for (let i = 0; i < 12; i++) { const ax = 24 + i * 8.5, f = (o.mark || ['#f3ead8', '#b8342e'])[i % 2 ? 0 : 1]; box(ax, 592, 8.5, 11.4, f); ell(ax + 4.25, 603.2, 4.25, 3.4, f); } g.fillStyle = lin(0, 592, 0, 607, [0, 'rgba(255,255,255,.2)'], [0.4, 'rgba(0,0,0,0)'], [1, 'rgba(20,6,10,.4)']); g.fillRect(24, 592, 102, 14.6); pute(75, 593.4, 108, 5.5);
    for (let i = 0; i < 7; i++) { const lx = 33 + i * 14; ell(lx, 609, 1.3, 1.5, '#fff3c8'); glow(lx, 609, 7, '#ffc46a', 0.8); }
  } }, o));
}
function townHusTeam(K, o = {}) {
  const { g, A, lin, box, ell, line, poly, pute, tapper, vindu, hus } = K;
  hus(Object.assign({ x0: 247, x1: 386, yb: 682, ye: 584, ya: 534, type: 'h', c: ['#e0a545', '#bd7f2c', '#70431f'], tak: '#4a2a22', T: 13, ov: 10, gavl: 1, pipe: [351, 522, 12, 42], inn() {
    for (const [x, v] of [[260, 'gardin'], [292, 'stake'], [327, 'gardin'], [359, 'stake']]) vindu(x, 598, 14, 19, { sk: o.sk === undefined ? '#2f5c4a' : o.sk, inne: v });
    if (K.vinter) { line([[250.6, 681], [253, 637]], '#c9503a', 1.6); line([[254.8, 681], [256.8, 638]], '#c9503a', 1.6); for (const [x, y] of [[253, 637], [256.8, 638]]) line([[x, y], [x + 1, y - 3]], '#c9503a', 1.3); }
    box(260, 634, 29, 48, '#eef3fc', 1.6); box(263.5, 637.5, 22, 44.5, lin(263, 0, 286, 0, [0, '#3a7a5c'], [1, '#1e4636']), 1.2); box(267, 642, 15, 12, lin(0, 642, 0, 654, [0, '#ffe2a6'], [1, '#ffb65c']), 1.2); line([[274.5, 642], [274.5, 654]], '#24503e', 1.1); line([[267, 648], [282, 648]], '#24503e', 1); for (const y of [659, 669]) box(267, y, 15, 7, A('#0c2c20', 0.45), 1); ell(282.6, 660, 1.2, 1.2, '#f5d487');
    for (const x of [258.5, 290.5]) line([[x, 634.5], [x, 628.5]], '#3a2218', 1.6); poly([[254, 634], [295, 634], [292, 627], [257, 627]], lin(0, 627, 0, 634, [0, '#6a3a2a'], [1, '#3a1e18'])); pute(274.5, 628.4, 41, 5); tapper(255, 294, 634.4);
    box(256, 679.6, 37, 4, lin(0, 680, 0, 684, [0, '#7a8bb0'], [1, '#44567e']), 1);
    vindu(309, 640, 17, 20, { inne: 'plante' });
  } }, o));
}
/* Porten til kveldens sted: steinbue med kilesteiner, åpne dører og varmt lys (midten 196, terskelen 429). */
function townPortal(K) {
  const { g, A, lin, rad, poly, line, box, glow } = K;
  g.beginPath(); g.moveTo(174, 429); g.lineTo(174, 407); g.arc(196, 407, 22, Math.PI, 0); g.lineTo(218, 429); g.closePath(); g.fillStyle = lin(174, 0, 218, 0, [0, '#a9b6d4'], [0.5, '#7d8bb0'], [1, '#4b5675']); g.fill();
  for (let i = 1; i < 8; i++) { const a = Math.PI + i * Math.PI / 8; line([[196 + Math.cos(a) * 17.5, 407 + Math.sin(a) * 17.5], [196 + Math.cos(a) * 22, 407 + Math.sin(a) * 22]], 'rgba(14,20,48,.5)', 0.7); } for (const y of [413, 421]) for (const x of [174, 213.5]) line([[x, y], [x + 4.5, y]], 'rgba(14,20,48,.5)', 0.7);
  g.beginPath(); g.moveTo(178.5, 429); g.lineTo(178.5, 407); g.arc(196, 407, 17.5, Math.PI, 0); g.lineTo(213.5, 429); g.closePath(); g.fillStyle = lin(0, 389, 0, 429, [0, '#fff0c4'], [0.5, '#ffc768'], [1, '#f08b38']); g.fill();
  g.save(); g.clip(); g.fillStyle = rad(196, 404, 26, [0, '#fffbe6'], [1, A('#ffd88f', 0)]); g.fillRect(176, 388, 40, 42); for (const s of [-1, 1]) poly([[196 + s * 17.5, 429], [196 + s * 17.5, 393], [196 + s * 12.6, 400], [196 + s * 12.6, 429]], A('#5a2a12', 0.5)); box(178, 425.5, 36, 3.5, A('#7a3a14', 0.4)); g.restore(); glow(196, 410, 62, '#ffa54c', 0.8);
}
/* Raidtårnet uten raid: mørkt og nesten borte, men skiltet kan leses. */
function townRaidTarn(K) {
  const { A, lin, poly, line, box, pute, skilt } = K;
  poly([[323, 338], [326, 272], [331, 264], [336, 272], [341, 262], [347, 270], [353, 266], [355, 338]], lin(323, 0, 355, 0, [0, '#405a88'], [0.3, '#2a4069'], [1, '#182a4d'])); for (let y = 276; y < 336; y += 8) for (let x = 327 + (y % 16 ? 5 : 0); x < 352; x += 10) line([[x, y], [x + 7, y]], A('#0d1b38', 0.5), 0.8); line([[324.2, 336], [327, 273]], A('#9db8e4', 0.35), 1); box(334, 284, 9, 15, '#0c1830', 4.5); box(336.5, 312, 4, 6, '#0c1830', 2); for (const [x, y, w] of [[331, 266, 8], [341, 264, 8], [352, 268, 7]]) pute(x, y + 1, w, 3.4); skilt(339, 364, 'RAID', { mork: 1 });
}
/* Livet som temaene deler: røyken fra pipene ([x, y, høyde, drift, ms]), ildskjæret i luka på Packs, stjernene og snøen. */
function townLivRoyk(L, piper) {
  const { spr, add, r } = L, f1 = v => v.toFixed(1);
  // røyken fra pipene (biblioteket og laghuset): ni dotter hver over en svak, fast søyle i bildet, som stiger og driver med vinden
  const puff = spr([0, 0, 40, 40], Q => { const { g, ell, myk } = Q, q = Q.r; for (let i = 0; i < 6; i++) { g.globalAlpha = 0.34 + q() * 0.2; myk(3.2, () => ell(20 + (q() - 0.5) * 13, 20 + (q() - 0.5) * 11, 7 + q() * 5, 6 + q() * 4, '#e9f0fb')); } }, 0.5);
  for (const [x, y, h, dr, ms] of piper) for (let i = 0; i < 9; i++) { const sw = (r() - 0.5) * 7; add(puff, { x: x - 20, y: y - 20, ms, fase: (i + r() * 0.3) / 9, kf: [{ o: 0, t: 'translate(0px,0px) scale(.2)' }, { o: 0.72, at: 0.08, t: `translate(${f1(dr * 0.02)}px,${f1(-h * 0.08)}px) scale(.3)` }, { o: 0.46, at: 0.4, t: `translate(${f1(dr * 0.2 + sw)}px,${f1(-h * 0.42)}px) scale(.62)` }, { o: 0.16, at: 0.75, t: `translate(${f1(dr * 0.6 - sw * 0.5)}px,${f1(-h * 0.77)}px) scale(.95)` }, { o: 0, t: `translate(${dr}px,${-h}px) scale(1.2)` }] }); }
}
function townLivFyr(L) {
  const { spr, add } = L;
  // fyrlyset: linsa går rundt (to kjegler, 20 s per runde). Mot deg er kjegla bred og lys, bort fra deg smal og svak; rett mot deg blir den en myk glød.
  const T = 20000, bm = spr([196, 108, 500, 248], Q => { const { A, lin, poly, myk } = Q; myk(2.4, () => poly([[196, 174.5], [500, 122], [500, 234], [196, 181.5]], lin(196, 0, 500, 0, [0, A('#fff3cf', 0.95)], [0.18, A('#ffe7b0', 0.46)], [0.62, A('#ffdf9c', 0.15)], [1, A('#ffdf9c', 0)]))); myk(1.2, () => poly([[196, 176.5], [460, 162], [460, 194], [196, 179.5]], lin(196, 0, 460, 0, [0, A('#fffbe8', 0.6)], [0.5, A('#fff0c8', 0.14)], [1, A('#fff0c8', 0)]))); }, 0.5);
  const kf = ph => Array.from({ length: 25 }, (_, i) => { const a = i / 24 * 2 * Math.PI + ph, c = Math.cos(a), s = Math.sin(a); return { t: `scale(${c.toFixed(3)},${(1 + 0.42 * s).toFixed(3)})`, o: +(0.9 * (0.6 + 0.4 * s) * Math.min(1, Math.abs(c) * 3.5)).toFixed(3) }; });
  add(bm, { blend: 'screen', org: [0, 70], kf: kf(0), ms: T }); add(bm, { blend: 'screen', org: [0, 70], kf: kf(Math.PI), ms: T });
  add(spr([126, 108, 266, 248], Q => { Q.glow(196, 178, 70, '#fff1cc', 1); Q.glow(196, 178, 24, '#ffffff', 0.9); }, 0.5), { blend: 'screen', ms: T / 2, kf: Array.from({ length: 13 }, (_, i) => ({ o: +(0.08 + 0.8 * Math.pow(Math.sin(i / 12 * Math.PI), 3)).toFixed(3) })) });
}
function townLivVimpel(L) {
  const { spr, add } = L;
  // vimplene på ligahuset rører seg så vidt i vinden
  for (const [x, ms, fa] of [[153, 5200, 0], [225, 6100, 0.3]]) add(spr([x - 3, 389, x + 17, 420], Q => townHavnaVimpel(Q, x)), { org: [10, 2], ease: 'ease-in-out', ms, fase: fa, kf: [{ t: 'skewX(-2.5deg) scaleY(1)' }, { t: 'skewX(3deg) scaleY(.985)', at: 0.45 }, { t: 'skewX(-1deg) scaleY(1)', at: 0.7 }, { t: 'skewX(-2.5deg) scaleY(1)' }] });
}
function townLivBod(L) {
  const { spr, add } = L;
  // lyset i luka på Packs: et rolig ildskjær
  add(spr([15, 590, 135, 700], Q => Q.glow(75, 642, 58, '#ffb060', 1), 0.34), { blend: 'screen', ease: 'ease-in-out', ms: 6400, kf: [{ o: 0.1 }, { o: 0.3, at: 0.3 }, { o: 0.14, at: 0.55 }, { o: 0.34, at: 0.8 }, { o: 0.1 }] });
}
function townLivStjerner(L, pts) {
  const { dot, r } = L;
  // stjerner som blunker rolig
  for (const [x, y] of pts) dot({ x, y, r: 2.6, soft: 1, c: '#dfeaff', ease: 'ease-in-out', ms: 3400 + r() * 3200, fase: r(), kf: [{ o: 0.1 }, { o: 0.95 }, { o: 0.1 }] });
}
function townLivSno(L) {
  if (L.se !== 'winter') return;
  const { dot, r } = L, f1 = v => v.toFixed(1);
  // snøen som faller: tre dybder, de nærmeste er store og myke
  for (let i = 0; i < 40; i++) { const z = i < 22 ? 0 : i < 35 ? 1 : 2, x = r() * 400 - 5, dr = (6 + r() * 22) * (z + 1) * 0.5, sw = (r() - 0.5) * 14, a = [0.55, 0.75, 0.32][z];
    dot({ x, y: -8, r: [0.7, 1.1, 2.6][z] * (0.8 + r() * 0.5), soft: z === 2, ms: [30000, 19000, 12500][z] * (0.8 + r() * 0.4), fase: r(), kf: [{ o: a, t: 'translate(0px,0px)' }, { o: a, at: 0.33, t: `translate(${f1(dr * 0.33 + sw)}px,286px)` }, { o: a, at: 0.66, t: `translate(${f1(dr * 0.66 - sw)}px,572px)` }, { o: a, t: `translate(${f1(dr)}px,862px)` }] }); }
}

/* ---------- D Havna om vinteren (Fable 15.12, andre runde etter Jazz: «Gjerne gjør det mye bedre med en runde til») ----------
   Bildet (townHavnaVinter) males én gang; det som lever (townHavnaLiv), er egne lag: fyrlyset som feier, nordlyset, refleksene i råka, frostrøyken,
   røyken fra pipene, stjerner og snøen som faller. Lyktene tegnes med mørkt glass (lyset er motorens, per studietime), raidskiltet er mørkt, men lesbart
   (#7a90b4, over 3:1), og partneren er appens egen over bildet (bare skyggen er malt). */
/* Fyret i Havna (vinter og vår): tårnet, galleriet, lykthuset og gløden. Kjeglene som feier, ligger i laget over (townLivFyr). */
function townHavnaFyr(K) {
  const { g, r, A, lin, poly, line, box, ell, glow, pute, tapper } = K;
  const fw = y => 15.5 + (y - 200) * 0.045; for (let k = 0; k < 5; k++) { const a = 200 + k * 27, b = a + 27.4; poly([[196 - fw(a), a], [196 + fw(a), a], [196 + fw(b), b], [196 - fw(b), b]], k % 2 ? '#f0ece6' : '#c23c34'); }
  poly([[196 - fw(200), 200], [196 + fw(200), 200], [196 + fw(336), 336], [196 - fw(336), 336]], lin(174, 0, 219, 0, [0, 'rgba(225,238,255,.5)'], [0.16, 'rgba(255,255,255,.12)'], [0.45, 'rgba(10,18,54,.08)'], [1, 'rgba(8,14,48,.74)'])); if (K.vinter) for (let i = 0; i < 160; i++) { const y = 203 + r() * 120, u = Math.pow(r(), 2.4); ell(196 - fw(y) + u * 16, y, 0.5 + r(), 0.4 + r() * 0.6, A('#ffffff', 0.5)); }
  for (const y of [258, 306]) { box(192.4, y - 1, 7.2, 12, '#2a1a1c', 3.6); box(193.4, y, 5.2, 10, lin(0, y, 0, y + 10, [0, '#ffe9b4'], [1, '#ffa64c']), 2.6); pute(196, y + 11.4, 9, 2); glow(196, y + 5, 15, '#ffad55', 0.6); }
  poly([[176, 200], [216, 200], [211, 208], [181, 208]], '#3a2230'); box(171, 195, 50, 5, lin(171, 0, 221, 0, [0, '#8d9dc0'], [1, '#2e3c60']), 1.4); pute(196, 196, 50, 3); tapper(172, 220, 200); for (let x = 173; x <= 219; x += 5.75) line([[x, 195], [x, 184]], '#232f50', 1.1); line([[172, 184], [220, 184]], '#31406a', 1.5);
  box(184.5, 161, 23, 34, '#1d2238', 1.5); box(186, 163, 20, 30, lin(0, 163, 0, 193, [0, '#fff6d8'], [0.5, '#ffffff'], [1, '#ffd07a'])); for (const x of [192.6, 199.4]) line([[x, 163], [x, 193]], '#4a3f46', 1.2); g.beginPath(); g.moveTo(181, 162); g.bezierCurveTo(182, 146, 210, 146, 211, 162); g.closePath(); g.fillStyle = lin(181, 0, 211, 0, [0, '#c2483e'], [1, '#5c1c26']); g.fill(); g.beginPath(); g.moveTo(183, 157); g.bezierCurveTo(185, 143, 206, 143, 208, 156); g.bezierCurveTo(200, 153, 192, 158, 183, 157); g.fillStyle = K.vinter ? lin(183, 144, 208, 158, [0, '#ffffff'], [1, '#aec3e8']) : lin(183, 144, 208, 158, [0, 'rgba(255,214,200,.55)'], [1, 'rgba(255,214,200,0)']); g.fill(); line([[196, 148], [196, 134]], '#26304c', 1.6); ell(196, 134, 2.2, 2.2, '#d9b25c');
  glow(196, 178, 130, '#ffd88e', 0.62); glow(196, 178, 46, '#fff6dc', 0.95);   /* kjeglene som feier, ligger i laget over (townHavnaLiv) */
}
/* Ligahuset ved foten av fyret (vinter og vår): steinhuset med porten, stengene til vimplene og trappa. */
function townHavnaLiga(K) {
  const { lin, line, box, pute, hus } = K;
  hus({ x0: 140, x1: 252, yb: 429, ye: 360, ya: 320, type: 's', c: ['#8c9bbd', '#6d7ca2', '#3d4a72'], tak: '#6a2a2e', hjorne: 0, T: 11, inn() {
    townPortal(K);
    for (const x of [153, 225]) { if (!K.liv) townHavnaVimpel(K, x); line([[x - 1, 391], [x + 15, 391]], '#1a1f33', 1.8); pute(x + 7, 390.4, 17, 2.4); }
  } });
  for (const [x, w, y] of [[170, 52, 428.6], [165, 62, 432]]) box(x, y, w, 3.6, lin(0, y, 0, y + 3.6, [0, '#93a2c4'], [1, '#52648c']), 1); for (const x of [166, 226]) pute(x, 433.5, 14, 4);
}
/* Råka: fra holmen (y 440) til brygga (y 690). Delt av maleren og livet; K trenger bare n (støyen med temaets seed). */
const townHavnaRaak = K => { const n = K.n, mid = y => 196 + Math.sin((y - 440) * 0.02) * 13 * Math.min(1, (y - 440) / 90), br = y => 11 + (y - 440) * 0.155 + (n(y * 0.07, 2) - 0.5) * 9, VL = [], VR = []; for (let y = 440; y <= 690; y += 5) { VL.push([mid(y) - br(y), y]); VR.push([mid(y) + br(y + 300), y]); } return { mid, br, raak: [...VL, ...[...VR].reverse()] }; };
/* Vimpelen på ligahuset (x = venstre kant): i bildet når livet er av (K.liv er usann), ellers et eget lag som rører seg i vinden. */
const townHavnaVimpel = (K, x) => { const { lin, poly, line } = K; poly([[x, 391], [x + 14, 391], [x + 14, 417], [x + 7, 412], [x, 417]], lin(x, 0, x + 14, 0, [0, '#3f70d2'], [1, '#1f3f8e'])); line([[x + 4, 407], [x + 10.5, 397]], '#f5d27c', 1.6); line([[x + 3.6, 402.4], [x + 7, 405.6]], '#f5d27c', 1.4); };
function townHavnaVinter(K) {
  const { g, W, H, r, n, A, lin, rad, path, poly, line, box, ell, myk, glow, rund, glatt, fjell, frost, tapper, pute, vindu, skilt, royk, lykt, hus, gran, tonne, kasse, snomann, skru, lysflekk, nordlys } = K;
  // ---------- himmelen: stjerner, svakt nordlys og månen ----------
  g.fillStyle = lin(0, 0, 0, 312, [0, '#040817'], [0.3, '#0a1636'], [0.62, '#17305c'], [0.86, '#3d628f'], [1, '#86a6c4']); g.fillRect(0, 0, W, 320);
  g.save(); g.globalCompositeOperation = 'screen'; nordlys(150, 0.12, 0); nordlys(196, 0.08, 40); g.restore();
  for (let i = 0; i < 190; i++) { const x = r() * W, y = r() * 236, b = r(); ell(x, y, b > 0.94 ? 1 : 0.35 + b * 0.4, b > 0.94 ? 1 : 0.35 + b * 0.4, A('#e8f0ff', 0.25 + b * 0.65)); if (b > 0.94) glow(x, y, 6, '#bcd2ff', 0.5); }
  /* månen (pakke 1): flyttet fra 58,142 til 100,190, så den ikke ligger rett under avataren og nivået i toppstripa (Jazz sitt bilde 15.12) */
  glow(100, 190, 92, '#7fa6e6', 0.4); g.save(); g.beginPath(); g.arc(100, 190, 17, 0, 7); g.clip(); g.fillStyle = A('#2b4a78', 0.35); g.fillRect(80, 170, 40, 40); g.fillStyle = rad(92, 194, 26, [0, '#fffef8'], [1, '#f6edd0']); g.beginPath(); g.arc(100, 190, 17, 0, 7); g.arc(107, 185.5, 15.2, 0, 7, true); g.fill('evenodd'); g.restore(); glow(92, 195, 26, '#fff2cf', 0.45);

  // ---------- fjellene: lys side mot månen, skygge mot høyre, dis ved foten ----------
  for (const [x, y, w] of [[150, 268, 70], [250, 262, 80], [22, 250, 74], [330, 246, 86]]) fjell(x, y, w, 310 - y, '#7f9dc6', '#48689a', '#86a6c4');
  for (const [x, y, w] of [[74, 262, 66], [-6, 240, 66], [392, 236, 84], [292, 272, 56]]) fjell(x, y, w, 312 - y, '#c3d6ee', '#4f70a2', '#8fadc9');
  myk(7, () => { g.fillStyle = A('#b9cfe4', 0.6); g.fillRect(-20, 296, W + 40, 14); });

  // ---------- den frosne sjøen: snødekt is, blankis, fokksnø, sprekker og månen i isen ----------
  g.fillStyle = lin(0, 300, 0, 690, [0, '#a3bdd6'], [0.1, '#7f9fc4'], [0.4, '#587cab'], [0.75, '#3a5b8f'], [1, '#2b487a']); g.fillRect(0, 303, W, 400);
  for (let i = 0; i < 84; i++) { const y = 308 + Math.pow(r(), 1.5) * 378, k = (y - 296) / 390, x = r() * W, lys = r() < 0.78; g.globalAlpha = lys ? 0.16 + r() * 0.32 : 0.08 + r() * 0.13; myk(0.8 + k * 3, () => ell(x, y, 14 + k * 66 * r() + 6, 0.8 + k * 5 * r() + 0.5, lys ? '#dfebfb' : '#22406f')); } g.globalAlpha = 1;
  for (let i = 0; i < 46; i++) { const y = 312 + Math.pow(r(), 1.4) * 362, k = (y - 296) / 390, x = r() * W - 20, l = 18 + 80 * k * (0.3 + r()); line([[x, y], [x + l * 0.5, y + (r() - 0.5) * 1.6 * k], [x + l, y + (r() - 0.5) * 2.4 * k]], A('#f4f9ff', 0.12 + r() * 0.2), 0.5 + k * 1.3); }
  for (let i = 0; i < 40; i++) { const y = 312 + Math.pow(r(), 1.3) * 366, k = (y - 296) / 390, p = [[r() * W, y]]; let a = r() < 0.5 ? 0 : Math.PI; for (let j = 0; j < 6; j++) { a += (r() - 0.5) * 1.1; const q = p[p.length - 1]; p.push([q[0] + Math.cos(a) * (8 + 26 * k), q[1] + Math.sin(a) * (2 + 8 * k)]); } line(p.map(([x, yy]) => [x, yy + 0.9]), A('#14294f', 0.35), 0.5 + k); line(p, A('#f1f7ff', 0.5), 0.4 + k * 0.7); }
  g.save(); g.globalCompositeOperation = 'screen'; myk(5, () => { g.globalAlpha = 0.22; ell(56, 330, 8, 24, '#eaf2ff'); g.globalAlpha = 0.1; ell(54, 352, 14, 20, '#dfeaff'); }); g.restore(); glow(57, 312, 34, '#cfe0ff', 0.3, 0.16);

  // ---------- råka: iskant med tykkelse, mørkt vann, lyset fra fyret og porten, flak og sørpe ----------
  const { mid, br, raak } = townHavnaRaak(K);
  myk(3, () => poly(raak, A('#eaf3ff', 0.75))); poly(raak.map(([x, y]) => [x, y - 3.6]), '#f4f8ff'); poly(raak.map(([x, y]) => [x, y - 2.2]), lin(0, 438, 0, 690, [0, '#b4d9ee'], [1, '#6c9fd0'])); poly(raak, lin(0, 440, 0, 690, [0, '#2a4877'], [0.4, '#152a52'], [1, '#0a1733']));
  g.save(); path(raak); g.clip(); glow(196, 446, 36, '#ffb05a', 0.5, 0.6); g.globalCompositeOperation = 'screen';
  for (let y = 444; y < 690; y += 4.4) { const k = (y - 440) / 250, w = (5 + br(y) * 0.62 * r()) * (1 - k * 0.15); g.globalAlpha = (0.68 - k * 0.4) * (0.5 + r() * 0.5); myk(0.5, () => ell(mid(y) + (r() - 0.5) * 9, y, w, 0.8 + k * 1.1, '#ffc26e')); }
  g.globalAlpha = 0.55; for (let i = 0; i < 14; i++) { const y = 520 + r() * 165; ell(mid(y) + (r() - 0.5) * 1.5 * br(y), y, 0.7, 0.4, '#cfe0ff'); } g.restore();
  for (const [x, y, w] of [[176, 600, 15], [222, 628, 19], [186, 655, 17], [205, 560, 10], [214, 668, 12]]) { const p = [[x - w, y], [x - w * 0.5, y - w * 0.26], [x + w * 0.6, y - w * 0.22], [x + w, y + w * 0.04], [x + w * 0.4, y + w * 0.26], [x - w * 0.6, y + w * 0.22]]; myk(1.2, () => poly(p.map(([a, b]) => [a + 1, b + 4]), A('#060f2a', 0.5))); poly(p.map(([a, b]) => [a, b + 2.6]), lin(0, y, 0, y + w * 0.3 + 3, [0, '#8fc0e2'], [1, '#4f78ae'])); poly(p, lin(x - w, y, x + w, y, [0, '#f5faff'], [1, '#b3c9e8'])); line([p[0], p[1], p[2]], A('#ffffff', 0.9), 0.7); }
  for (let i = 0; i < 18; i++) { const y = 468 + r() * 214, s = r() < 0.5 ? -1 : 1, x = mid(y) + s * br(y) * (0.5 + r() * 0.32), w = 1.6 + r() * 3.6; poly([[x - w, y], [x - w * 0.3, y - w * 0.32], [x + w, y - w * 0.1], [x + w * 0.5, y + w * 0.3]], A('#eaf3ff', 0.55 + r() * 0.35)); }
  frost(26, () => [r() * W, 306 + r() * 34, 30 + r() * 50, 4 + r() * 7], 0.42); frost(14, () => { const y = 452 + r() * 220, k = (y - 440) / 250; return [mid(y) + (r() - 0.5) * 2.6 * br(y), y - 8, 12 + 30 * k * r(), 10 + 22 * r()]; }, 0.15);

  skru(262, 346, 11); skru(350, 432, 15); skru(146, 556, 17);
  // ---------- raidtårnet på skjæret: mørkt og stille ----------
  myk(4, () => ell(339, 356, 44, 7, A('#dbe8fb', 0.6))); poly([[298, 358], [312, 340], [326, 333], [352, 332], [368, 342], [382, 358]], lin(0, 332, 0, 358, [0, '#3a537f'], [1, '#22375f'])); pute(339, 338, 46, 5); for (const [x, y, w] of [[305, 352, 12], [372, 351, 13]]) pute(x, y, w, 3);
  townRaidTarn(K); g.save(); myk(6, () => { g.globalAlpha = 0.3; ell(339, 330, 52, 14, '#9dbbdd'); }); g.restore();

  // ---------- holmen, fyret og ligahuset ----------
  myk(5, () => ell(196, 452, 92, 9, A('#0d1d40', 0.55))); rund([[106, 456], [120, 434], [142, 426], [196, 421], [252, 426], [272, 437], [282, 452], [240, 460], [150, 460]], lin(0, 421, 0, 460, [0, '#f2f7ff'], [0.4, '#c3d5f0'], [0.62, '#5a739f'], [1, '#2c426c']));
  for (const [x, y, w, h] of [[118, 454, 9, 5], [131, 458, 6, 3.4], [268, 455, 10, 5.5], [254, 459, 6, 3.2]]) { rund([[x - w, y + h * 0.4], [x - w * 0.5, y - h], [x + w * 0.5, y - h * 0.9], [x + w, y + h * 0.4], [x, y + h * 0.8]], lin(x - w, 0, x + w, 0, [0, '#5b6f97'], [1, '#27365a'])); pute(x - w * 0.1, y - h * 0.55, w * 1.5, h * 0.7); }
  townHavnaFyr(K);
  townHavnaLiga(K);
  skilt(196, 375, 'ARENA'); glow(196, 438, 74, '#ffb05a', 0.5, 0.2);

  // ---------- den snødekte haugen til venstre, granene, gangbrua og biblioteket (Dex) ----------
  const haug = [[-30, 392], [20, 374], [74, 376], [106, 398], [114, 440], [124, 482], [114, 532], [84, 566], [30, 582], [-30, 584]]; myk(5, () => rund(haug.map(([x, y]) => [x + 5, y + 7]), A('#1c3566', 0.5))); rund(haug, lin(0, 376, 118, 580, [0, '#f6faff'], [0.4, '#c9daf3'], [1, '#6f8cc2']));
  g.save(); g.globalAlpha = 0.75; for (const [x, y, a, b, c] of [[96, 440, 13, 34, '#8aa5d4'], [104, 506, 14, 34, '#6b88c0'], [70, 548, 44, 12, '#7e9acc'], [52, 384, 40, 5, '#ffffff'], [26, 528, 38, 8, '#a9c0e6']]) myk(5, () => ell(x, y, a, b, c)); g.restore();
  gran(15, 434, 80); gran(103, 416, 40, { n: 4 }); gran(109, 550, 42, { n: 4 });
  poly([[99, 474], [112, 480], [156, 434], [146, 429]], '#3b2a2e'); for (let i = 0; i <= 19; i++) { const t = i / 19, x = 100 + 46 * t, y = 474 - 45 * t, w = 12.5 - 3 * t; line([[x, y], [x + w, y + w * 0.45]], '#6b4a3c', 1.9); line([[x, y - 0.7], [x + w, y + w * 0.45 - 0.7]], A('#eef4ff', 0.9), 1.1); } for (const d of [0, 11]) { line([[101 + d, 462 + d * 0.5], [146 + d * 0.8, 418 + d * 0.45]], '#4a343a', 1.6); line([[101 + d, 460.8 + d * 0.5], [146 + d * 0.8, 416.8 + d * 0.45]], '#f2f7ff', 1.1); } lykt(121, 441, 22); lykt(141, 417, 14);
  townHusDex(K); skilt(50, 416, 'DEX'); royk(74.5, 368, 86, 30, 0.26); lysflekk(50, 510, 30, 9, 0.5); for (const [x, y] of [[63, 513], [68, 520], [75, 524], [81, 531], [88, 534]]) ell(x, y, 2, 1.1, A('#4a68a6', 0.5));

  // ---------- båten, frosset fast ----------
  myk(3, () => ell(282, 494, 44, 6, A('#12264e', 0.55))); line([[267, 482], [267, 434]], '#3a2c30', 2.4); for (const x of [250, 310]) line([[267, 436], [x, 484]], A('#1c2644', 0.7), 0.7); lykt(267, 432, 0); box(279, 464, 24, 19, lin(279, 0, 303, 0, [0, '#eef3fc'], [1, '#8e9dc0']), 1.6); box(279, 464, 24, 3, '#31406a', 1.2); vindu(286, 469, 9, 8); pute(291, 465, 28, 6); g.beginPath(); g.moveTo(246, 482); g.bezierCurveTo(252, 497, 262, 498, 276, 498); g.lineTo(300, 498); g.bezierCurveTo(309, 498, 314, 490, 317, 481); g.closePath(); g.fillStyle = lin(0, 481, 0, 498, [0, '#cf4a40'], [0.55, '#8e2a2c'], [1, '#3d1526']); g.fill(); line([[250, 487], [314, 486]], A('#f5e6d0', 0.5), 0.9); line([[246, 482], [317, 481]], '#f5f8ff', 3); pute(259, 481, 16, 3.4); pute(309, 480.4, 12, 3); myk(1, () => ell(281, 498, 40, 3, '#e6f0ff')); lysflekk(290, 500, 22, 5, 0.4);

  // ---------- brygga: snø, tråkk, plankekant og lys fra husene ----------
  const bt = x => 680 + (n(x * 0.03 + 5, 2) - 0.5) * 3; poly([[0, 700], ...glatt(bt, 0, W, 6), [W, 700]], '#f3f8ff'); g.fillStyle = lin(0, 682, 0, 844, [0, '#e3edfc'], [0.16, '#b9cdee'], [0.5, '#7c97c9'], [1, '#3f5a91']); g.fillRect(0, 682, W, 170);
  g.save(); g.globalAlpha = 0.5; for (let i = 0; i < 34; i++) { const y = 690 + r() * 150; myk(3, () => ell(r() * W, y, 20 + r() * 46, 1.6 + r() * 3.4, r() < 0.6 ? '#f2f8ff' : '#6582b8')); } g.restore();
  g.save(); g.globalAlpha = 0.32; myk(4, () => { line([[78, 700], [120, 722], [176, 742], [197, 748], [232, 738], [268, 706], [276, 692]], '#4f6fae', 9); }); g.restore();
  townHusPacks(K); skilt(75, 567, 'PACKS'); kasse(13, 683, 13, 11); kasse(14, 672.4, 10, 9); tonne(136, 684, 13, 17);
  townHusTeam(K); skilt(317, 565, 'TEAM'); royk(357, 515, 100, 20, 0.26); lykt(298, 646, 0);
  for (const [x, w, a] of [[75, 74, 0.75], [276, 40, 0.6], [318, 34, 0.5], [196, 60, 0.35]]) glow(x, 694, w, '#ffac55', a, 0.26);
  // plankekanten mot råka, pullertene, lyktene og STUDY-skiltet
  box(148, 681, 96, 8, lin(0, 681, 0, 689, [0, '#6b4c40'], [1, '#33242c']), 1); for (let x = 160; x < 240; x += 12) line([[x, 682], [x, 688.6]], 'rgba(16,8,10,.5)', 0.7); tapper(150, 242, 688); pute(196, 683, 98, 5.5); for (const x of [152, 240]) { box(x - 4, 672, 8, 14, lin(x - 4, 0, x + 4, 0, [0, '#5c6c92'], [1, '#222d4c']), 2); box(x - 4.6, 675, 9.2, 2, '#1a2238', 1); pute(x, 673, 10, 4.4); }
  lykt(162, 678, 28); lykt(232, 678, 28); line([[197, 712], [197, 741]], '#4a2e20', 5); line([[195.6, 712], [195.6, 741]], '#8a5c3c', 1.2); skilt(197, 704, 'STUDY'); poly([[189, 723], [205, 723], [197, 732]], '#8a5a36'); pute(197, 743, 30, 6);
  for (let i = 0; i < 13; i++) { const t = i / 12, x = 214 + 52 * t + (i % 2 ? 2.6 : -2.6), y = 738 - 46 * t; ell(x, y, 2.4 - t, 1.3 - t * 0.5, A('#4a68a6', 0.6)); }
  for (let i = 0; i < 9; i++) { const t = i / 8, x = 92 + 84 * t + (i % 2 ? 2.4 : -2.4), y = 706 + 34 * t; ell(x, y, 2.3, 1.2, A('#4a68a6', 0.5)); }
  snomann(122, 754, 1.12);
  for (let i = 0; i < 46; i++) ell(r() * W, 690 + r() * 84, 0.4, 0.4, A('#ffffff', 0.45 + r() * 0.5));

  // ---------- skyggen under partneren (partneren selv står over bildet), disen, den fjerne snøen og vignetten ----------
  myk(3, () => ell(338, 735, 38, 5, A('#2c4680', 0.65)));
  frost(16, () => [110 + r() * 170, 448 + r() * 16, 18 + r() * 30, 4 + r() * 6], 0.3);
  for (let i = 0; i < 120; i++) { const z = r(), x = r() * W, y = r() * H, q = 0.5 + z * z * 1.2; g.globalAlpha = 0.3 + 0.45 * r(); ell(x, y, q * 0.62, q * 0.62, '#f4f9ff'); } g.globalAlpha = 1;
  g.fillStyle = rad(196, 400, 560, [0, 'rgba(0,0,0,0)'], [0.62, 'rgba(3,6,22,.05)'], [1, 'rgba(3,6,22,.62)']); g.fillRect(0, 0, W, H);
}
/* Livet i Havna om vinteren (L: spr, add, dot, r, n; se townLifeBuild). Alt går sakte (3 s eller mer) og svakt: ingen blink. */
function townHavnaLiv(L) {
  const { spr, add, dot, r } = L, f1 = v => v.toFixed(1);
  // nordlyset: to slør som bytter på å lyse og siger sakte
  for (const [y0, o, ms, fa] of [[146, 140, 26000, 0], [188, 260, 34000, 0.45]]) add(spr([-40, 0, 430, 280], Q => Q.nordlys(y0, 0.5, o, -40, 430), 0.22), { blend: 'screen', ease: 'ease-in-out', ms, fase: fa, kf: [{ o: 0.12, t: 'translateX(-12px)' }, { o: 0.8, t: 'translateX(10px)' }, { o: 0.12, t: 'translateX(-12px)' }] });
  townLivFyr(L);
  townLivVimpel(L);
  // refleksene i råka: to sett striper som bytter på å lyse
  const R = townHavnaRaak(L);
  for (const [i, ms, fa] of [[0, 3600, 0], [1, 4900, 0.4]]) add(spr([150, 438, 246, 692], Q => { const { g, ell, path } = Q, q = Q.r; for (let j = 0; j < i * 41; j++) q(); g.save(); path(R.raak); g.clip(); for (let y = 446 + i * 2.2; y < 690; y += 5.2) { const k = (y - 440) / 250; g.globalAlpha = (0.85 - k * 0.45) * (0.4 + q() * 0.6); ell(R.mid(y) + (q() - 0.5) * 12, y, (4 + R.br(y) * 0.55 * q()) * (1 - k * 0.15), 0.7 + k * 1.1, '#ffc878'); } g.restore(); }, 0.67), { blend: 'screen', ease: 'ease-in-out', ms, fase: fa, kf: [{ o: 0.12, t: 'translateY(0px)' }, { o: 0.9, t: 'translateY(1.6px)' }, { o: 0.12, t: 'translateY(0px)' }] });
  // frostrøyken: slør som stiger fra det åpne vannet og driver bort
  const wisp = spr([0, 0, 84, 54], Q => { const { g, ell, myk } = Q, q = Q.r; for (let i = 0; i < 5; i++) { g.globalAlpha = 0.26 + q() * 0.24; myk(6, () => ell(24 + q() * 36, 22 + q() * 14, 13 + q() * 11, 7 + q() * 5, '#cfe2f7')); } }, 0.34);
  for (let i = 0; i < 7; i++) { const y = 474 + i * 30 + r() * 10, x = R.mid(y) + (r() - 0.5) * R.br(y) * 1.5, dx = 6 + r() * 14, a = 0.5 + r() * 0.3; add(wisp, { x: x - 42, y: y - 44, ms: 9000 + r() * 6000, fase: r(), kf: [{ o: 0, t: 'translate(0px,8px) scale(.7)' }, { o: a, at: 0.35, t: `translate(${f1(dx * 0.3)}px,-4px) scale(1)` }, { o: 0, t: `translate(${f1(dx)}px,-28px) scale(1.45)` }] }); }
  townLivRoyk(L, [[74.5, 371, 88, 30, 9600], [357, 519, 104, 20, 10600]]); townLivBod(L);
  townLivStjerner(L, [[24, 152], [118, 130], [150, 208], [250, 142], [300, 198], [356, 152], [88, 224]]); townLivSno(L);
}

/* ---------- D Havna om våren (Fable 15.12): åpent vann, gress og blomster, en lys kveld med varm stripe over fjellene ----------
   Samme oppsett som om vinteren (stedene, lyktene, fyret). Livet (townHavnaVaarLiv): fyrlyset som feier, lyset fra fyret og månen i sjøen, glitter på
   bølgene, to måker langt ute, vimplene, røyken og stjernene. */
const HAVNAGLIT = [[132, 516], [156, 588], [176, 470], [214, 500], [226, 610], [186, 650], [262, 392], [318, 404], [352, 470], [296, 520], [128, 344], [250, 334], [344, 322], [92, 330]];
function townHavnaVaar(K) {
  const { g, W, H, r, n, A, lin, rad, poly, line, box, ell, myk, glow, rund, glatt, fjell, vindu, skilt, royk, lykt, gran, tonne, kasse, maane, lysflekk } = K;
  const gress = (x0, y0, x1, y1, N, c) => { for (let i = 0; i < N; i++) { const x = x0 + r() * (x1 - x0), y = y0 + r() * (y1 - y0), h = 2 + r() * 3.4; line([[x, y], [x + (r() - 0.5) * 2.4, y - h]], A(c[(r() * c.length) | 0], 0.55 + r() * 0.4), 0.8); } };
  const blomst = (x0, y0, x1, y1, N) => { for (let i = 0; i < N; i++) { const x = x0 + r() * (x1 - x0), y = y0 + r() * (y1 - y0), c = ['#fff4d0', '#ffd0e0', '#ffe27a', '#e8f0ff', '#ffb0a0'][(r() * 5) | 0]; line([[x, y], [x, y + 2.6]], A('#2f6a40', 0.9), 0.6); ell(x, y, 1.15, 1.15, c); ell(x, y, 0.4, 0.4, '#e0a030'); } };
  const GR = ['#86c27a', '#4f8f56', '#2c6244'];
  // ---------- himmelen: en lys vårkveld, stjerner høyt oppe og månen ----------
  g.fillStyle = lin(0, 0, 0, 312, [0, '#081230'], [0.35, '#16305e'], [0.68, '#4a6fa0'], [0.9, '#c8a2a4'], [1, '#f4c9a0']); g.fillRect(0, 0, W, 320);
  for (let i = 0; i < 110; i++) { const x = r() * W, y = r() * 190, b = r(); ell(x, y, b > 0.94 ? 1 : 0.35 + b * 0.4, b > 0.94 ? 1 : 0.35 + b * 0.4, A('#e8f0ff', (0.25 + b * 0.6) * (1 - y / 230))); }
  maane(100, 190, 17, 1);   /* pakke 1: ut fra under avataren og nivået i toppstripa */ g.save(); g.globalCompositeOperation = 'screen'; for (const [x, y, w, a] of [[110, 262, 90, 0.2], [300, 250, 110, 0.18], [210, 278, 70, 0.16]]) myk(5, () => { g.globalAlpha = a; ell(x, y, w, 4, '#ffc9a6'); ell(x + w * 0.2, y + 5, w * 0.6, 2.6, '#ffc9a6'); }); g.restore();
  // ---------- fjellene: blå, med snø igjen på toppene ----------
  for (const [x, y, w] of [[150, 268, 70], [250, 262, 80], [22, 250, 74], [330, 246, 86]]) fjell(x, y, w, 310 - y, '#8fa0c8', '#4d5f94', '#d6b0a8');
  for (const [x, y, w] of [[74, 262, 66], [-6, 240, 66], [392, 236, 84], [292, 272, 56]]) { fjell(x, y, w, 312 - y, '#a7b6d8', '#54689a', '#e0b9a8'); poly([[x, y], [x - w * 0.2, y + (312 - y) * 0.26], [x - w * 0.06, y + (312 - y) * 0.2], [x + w * 0.04, y + (312 - y) * 0.3], [x + w * 0.16, y + (312 - y) * 0.18]], A('#f4f8ff', 0.85)); }
  myk(7, () => { g.fillStyle = A('#f2c8a6', 0.5); g.fillRect(-20, 297, W + 40, 13); });

  // ---------- sjøen: åpent vann med småbølger, og månen og fyret som speiler seg ----------
  g.fillStyle = lin(0, 303, 0, 690, [0, '#eab89a'], [0.03, '#a3a6c2'], [0.14, '#5f84b4'], [0.45, '#33568e'], [1, '#182f5c']); g.fillRect(0, 303, W, 400);
  for (let i = 0; i < 240; i++) { const y = 306 + Math.pow(r(), 1.4) * 382, k = (y - 300) / 390, x = r() * W; g.globalAlpha = 0.1 + r() * 0.22; ell(x, y, 4 + k * 22 * r() + 2, 0.4 + k * 1.1, r() < 0.6 ? '#dfeaff' : '#0e2248'); } g.globalAlpha = 1;
  g.save(); g.globalCompositeOperation = 'screen'; for (let y = 307; y < 374; y += 2.6) { const k = (y - 306) / 70; g.globalAlpha = (0.5 - k * 0.3) * (0.4 + r() * 0.6); ell(57 + (r() - 0.5) * (6 + k * 18), y, 3 + k * 9 * r(), 0.6 + k * 0.5, '#eaf2ff'); }
  for (let y = 462; y < 690; y += 3.6) { const k = (y - 460) / 230; g.globalAlpha = (0.62 - k * 0.34) * (0.4 + r() * 0.6); myk(0.5, () => ell(196 + (r() - 0.5) * (12 + k * 30), y, 5 + k * 17 * r(), 0.8 + k * 1.2, '#ffc26e')); } g.restore();
  // ---------- raidtårnet på skjæret ----------
  myk(4, () => ell(339, 359, 46, 6, A('#0e2248', 0.55))); poly([[298, 358], [312, 340], [326, 333], [352, 332], [368, 342], [382, 358]], lin(0, 332, 0, 358, [0, '#4a5d86'], [1, '#22375f'])); poly([[314, 339], [326, 333.4], [352, 332.4], [366, 341], [352, 336.4], [326, 337.4]], A('#3f7a52', 0.9)); townRaidTarn(K);
  // ---------- holmen med gress, fyret og ligahuset ----------
  myk(5, () => ell(196, 458, 92, 8, A('#0d1d40', 0.6))); rund([[106, 456], [120, 434], [142, 426], [196, 421], [252, 426], [272, 437], [282, 452], [240, 460], [150, 460]], lin(0, 421, 0, 460, [0, '#7fb878'], [0.35, '#4a8a56'], [0.62, '#4d5f86'], [1, '#27365a']));
  for (const [x, y, w, h] of [[118, 454, 9, 5], [131, 458, 6, 3.4], [268, 455, 10, 5.5], [254, 459, 6, 3.2]]) rund([[x - w, y + h * 0.4], [x - w * 0.5, y - h], [x + w * 0.5, y - h * 0.9], [x + w, y + h * 0.4], [x, y + h * 0.8]], lin(x - w, 0, x + w, 0, [0, '#6f82aa'], [1, '#27365a']));
  gress(112, 428, 280, 446, 90, GR); blomst(116, 432, 276, 444, 16);
  townHavnaFyr(K); townHavnaLiga(K); skilt(196, 375, 'ARENA'); glow(196, 438, 74, '#ffb05a', 0.5, 0.2);
  // ---------- den grønne haugen til venstre, granene, gangbrua og biblioteket (Dex) ----------
  const haug = [[-30, 392], [20, 374], [74, 376], [106, 398], [114, 440], [124, 482], [114, 532], [84, 566], [30, 582], [-30, 584]]; myk(5, () => rund(haug.map(([x, y]) => [x + 5, y + 7]), A('#0e2248', 0.5))); rund(haug, lin(0, 376, 118, 580, [0, '#86c27a'], [0.4, '#4f8f56'], [1, '#27563e']));
  g.save(); g.globalAlpha = 0.6; for (const [x, y, a, b, c] of [[96, 440, 13, 34, '#2c6244'], [104, 506, 14, 34, '#245238'], [70, 548, 44, 12, '#2c6244'], [52, 384, 40, 5, '#a8d896']]) myk(5, () => ell(x, y, a, b, c)); g.restore();
  gress(0, 380, 116, 574, 220, GR); blomst(4, 384, 112, 570, 40);
  gran(15, 434, 80); gran(103, 416, 40, { n: 4 }); gran(109, 550, 42, { n: 4 });
  poly([[99, 474], [112, 480], [156, 434], [146, 429]], '#3b2a2e'); for (let i = 0; i <= 19; i++) { const t = i / 19, x = 100 + 46 * t, y = 474 - 45 * t, w = 12.5 - 3 * t; line([[x, y], [x + w, y + w * 0.45]], '#8a6248', 1.9); } for (const d of [0, 11]) line([[101 + d, 462 + d * 0.5], [146 + d * 0.8, 418 + d * 0.45]], '#5a3e34', 1.7); lykt(121, 441, 22); lykt(141, 417, 14);
  townHusDex(K, { takl: '#5a6c94' }); skilt(50, 416, 'DEX'); royk(74.5, 368, 70, 26, 0.14); lysflekk(50, 510, 30, 9, 0.5);
  // ---------- båten som ligger og dupper ----------
  myk(2.4, () => ell(282, 503, 40, 5, A('#0a1836', 0.55))); line([[267, 482], [267, 434]], '#3a2c30', 2.4); for (const x of [250, 310]) line([[267, 436], [x, 484]], A('#1c2644', 0.7), 0.7); lykt(267, 432, 0); box(279, 464, 24, 19, lin(279, 0, 303, 0, [0, '#eef3fc'], [1, '#8e9dc0']), 1.6); box(279, 464, 24, 3, '#31406a', 1.2); vindu(286, 469, 9, 8); g.beginPath(); g.moveTo(246, 482); g.bezierCurveTo(252, 497, 262, 498, 276, 498); g.lineTo(300, 498); g.bezierCurveTo(309, 498, 314, 490, 317, 481); g.closePath(); g.fillStyle = lin(0, 481, 0, 498, [0, '#cf4a40'], [0.55, '#8e2a2c'], [1, '#3d1526']); g.fill(); line([[250, 487], [314, 486]], A('#f5e6d0', 0.5), 0.9); line([[246, 482], [317, 481]], '#f5f0e6', 2.4);
  g.save(); g.globalAlpha = 0.3; for (let y = 500; y < 516; y += 2.6) ell(281 + (r() - 0.5) * 6, y, 30 - (y - 500) * 1.2, 0.9, y < 506 ? '#c2483e' : '#f0e6da'); g.restore(); lysflekk(290, 504, 20, 5, 0.4);

  // ---------- brygga: gress, grusgang, plankekant og lys fra husene ----------
  const bt = x => 680 + (n(x * 0.03 + 5, 2) - 0.5) * 3; poly([[0, 700], ...glatt(bt, 0, W, 6), [W, 700]], '#7ab873'); g.fillStyle = lin(0, 682, 0, 844, [0, '#6fae6c'], [0.2, '#4a8a56'], [0.6, '#2c6244'], [1, '#183a34']); g.fillRect(0, 682, W, 170);
  g.save(); g.globalAlpha = 0.5; for (let i = 0; i < 30; i++) { const y = 690 + r() * 150; myk(3, () => ell(r() * W, y, 20 + r() * 46, 1.6 + r() * 3.4, r() < 0.5 ? '#9ad08a' : '#1f4a3a')); } g.restore();
  myk(1.6, () => line([[78, 698], [120, 722], [176, 742], [197, 748], [232, 738], [268, 706], [276, 690]], '#b9a488', 10)); for (let i = 0; i < 70; i++) { const t = r(), a = [[78, 698], [120, 722], [176, 742], [197, 748], [232, 738], [268, 706], [276, 690]], q = Math.min(5, (t * 6) | 0), u = t * 6 - q; ell(a[q][0] + (a[q + 1][0] - a[q][0]) * u + (r() - 0.5) * 8, a[q][1] + (a[q + 1][1] - a[q][1]) * u + (r() - 0.5) * 6, 0.8, 0.6, A(r() < 0.5 ? '#8a7860' : '#e0d2ba', 0.7)); }
  gress(0, 688, W, 770, 420, GR); blomst(4, 700, 150, 764, 26); blomst(226, 746, 300, 768, 8);
  townHusPacks(K, { takl: '#7a3038' }); skilt(75, 567, 'PACKS'); kasse(13, 683, 13, 11); kasse(14, 672.4, 10, 9); tonne(136, 684, 13, 17);
  townHusTeam(K, { takl: '#8a4a32' }); skilt(317, 565, 'TEAM'); royk(357, 515, 84, 18, 0.14); lykt(298, 646, 0);
  for (const [x, w, a] of [[75, 74, 0.6], [276, 40, 0.5], [318, 34, 0.4]]) glow(x, 694, w, '#ffac55', a, 0.26);
  box(148, 681, 96, 8, lin(0, 681, 0, 689, [0, '#8a6248'], [1, '#3a2a2c']), 1); for (let x = 160; x < 240; x += 12) line([[x, 682], [x, 688.6]], 'rgba(16,8,10,.5)', 0.7); for (const x of [152, 240]) { box(x - 4, 672, 8, 14, lin(x - 4, 0, x + 4, 0, [0, '#5c6c92'], [1, '#222d4c']), 2); box(x - 4.6, 675, 9.2, 2, '#1a2238', 1); }
  lykt(162, 678, 28); lykt(232, 678, 28); line([[197, 712], [197, 741]], '#4a2e20', 5); line([[195.6, 712], [195.6, 741]], '#8a5c3c', 1.2); skilt(197, 704, 'STUDY'); poly([[189, 723], [205, 723], [197, 732]], '#8a5a36'); gress(186, 738, 208, 746, 16, GR);
  // ---------- skyggen under partneren og vignetten ----------
  myk(3, () => ell(338, 735, 38, 5, A('#0e2a2c', 0.6)));
  g.fillStyle = rad(196, 400, 560, [0, 'rgba(0,0,0,0)'], [0.62, 'rgba(3,6,22,.05)'], [1, 'rgba(3,6,22,.6)']); g.fillRect(0, 0, W, H);
}
function townHavnaVaarLiv(L) {
  const { spr, add, dot, r } = L, f1 = v => v.toFixed(1);
  townLivFyr(L); townLivVimpel(L);
  // lyset fra fyret i sjøen: to sett striper som bytter på å lyse
  for (const [i, ms, fa] of [[0, 3600, 0], [1, 4900, 0.4]]) add(spr([140, 456, 252, 692], Q => { const { g, ell } = Q, q = Q.r; for (let j = 0; j < i * 41; j++) q(); for (let y = 464 + i * 2.2; y < 688; y += 5.2) { const k = (y - 460) / 230; g.globalAlpha = (0.8 - k * 0.4) * (0.4 + q() * 0.6); ell(196 + (q() - 0.5) * (12 + k * 30), y, 4 + k * 15 * q(), 0.7 + k * 1.1, '#ffc878'); } }, 0.67), { blend: 'screen', ease: 'ease-in-out', ms, fase: fa, kf: [{ o: 0.1, t: 'translateY(0px)' }, { o: 0.85, t: 'translateY(1.6px)' }, { o: 0.1, t: 'translateY(0px)' }] });
  // glitter på bølgene
  for (const [x, y] of HAVNAGLIT) dot({ x, y, r: 2.2, soft: 1, c: '#eaf2ff', ease: 'ease-in-out', ms: 2600 + r() * 2600, fase: r(), kf: [{ o: 0, t: 'scale(2.2,.5)' }, { o: 0.8, t: 'scale(3,.5)' }, { o: 0, t: 'scale(2.2,.5)' }] });
  // to måker langt ute
  const maake = spr([0, 0, 12, 6], Q => { Q.line([[1, 3], [4, 1.4], [6, 3.4], [8, 1.4], [11, 3]], 'rgba(226,234,246,.85)', 1); }, 1);
  for (const [x, y, dx, ms, fa] of [[60, 230, 190, 52000, 0.2], [330, 204, -220, 64000, 0.6]]) add(maake, { x, y, ms, fase: fa, kf: [{ o: 0, t: 'translate(0px,0px)' }, { o: 0.9, at: 0.1, t: `translate(${f1(dx * 0.1)}px,-3px)` }, { o: 0.9, at: 0.5, t: `translate(${f1(dx * 0.5)}px,4px)` }, { o: 0.9, at: 0.9, t: `translate(${f1(dx * 0.9)}px,-2px)` }, { o: 0, t: `translate(${dx}px,0px)` }] });
  townLivRoyk(L, [[74.5, 371, 70, 26, 11000], [357, 519, 84, 18, 12000]]); townLivBod(L);
  townLivStjerner(L, [[24, 132], [118, 120], [250, 128], [356, 140], [300, 96]]);
}

/* ---------- B Borgberget om vinteren (Fable 15.12): borgen på klippa i silhuett mot fullmånen, og trappa opp fra porten nederst ----------
   Stedene står der Havna har dem (TOWNPL), så teksten og trykkflatene er de samme. Lyktene tennes fra porten nederst og opp til borgporten (BORGLAMPS):
   studietimene lyser opp veien. Livet (townBorgLiv): fyrfatene på muren, fanene, røyken, stjernene og snøen. */
const townBorgFane = (K, x, y) => { const { lin, poly, line } = K; poly([[x, y], [x + 11, y], [x + 11, y + 30], [x + 5.5, y + 25], [x, y + 30]], lin(x, 0, x + 11, 0, [0, '#b8403a'], [1, '#6a1c26'])); line([[x + 3, y + 15], [x + 8, y + 7]], '#f5d27c', 1.4); line([[x + 2.8, y + 10.6], [x + 5.6, y + 13.2]], '#f5d27c', 1.2); };
const townFlamme = (K, x, y, v) => { const { g, lin } = K, d = v ? 1 : -1; for (const [w, h, c0, c1] of [[5, 13, '#ffb04a', '#ff5a1e'], [2.8, 8, '#fff0b4', '#ffb347']]) { g.beginPath(); g.moveTo(x - w, y); g.bezierCurveTo(x - w * 1.2, y - h * 0.5, x + d * w * 0.2, y - h * 0.7, x + d * w * 0.5, y - h); g.bezierCurveTo(x + d * w * 0.3, y - h * 0.55, x + w * 1.3, y - h * 0.45, x + w, y); g.closePath(); g.fillStyle = lin(0, y - h, 0, y, [0, c0], [1, c1]); g.fill(); } };
function townBorgVinter(K) {
  const { g, W, H, r, n, A, lin, rad, poly, line, box, ell, myk, glow, rund, glatt, fjell, tapper, pute, skilt, royk, lykt, gran, tonne, kasse, mur, spir, glugg, berg, trapp, lysflekk, gress, blomst, grus } = K, ST = ['#7f8bb2', '#5c6892', '#2b3360'];
  const V = K.vinter, sv = (a, b) => V ? a : b, hylle = (x, y, w) => { if (V) { pute(x, y, w, 2 + w * 0.1); tapper(x - w / 2 + 1, x + w / 2 - 1, y + 0.6); } else { ell(x, y - 0.4, w / 2, 2.2, '#3f7a52'); gress(x - w / 2, y - 1.4, x + w / 2, y + 0.6, w / 2.5); } };   /* V: vinter (snø); ellers våren (gress) */
  // ---------- himmelen: fullmånen bak borgen, stjerner og tynne skyer ----------
  g.fillStyle = lin(0, 0, 0, 330, [0, '#060719'], [0.35, '#101436'], [0.7, '#272c60'], [1, '#6f74aa']); g.fillRect(0, 0, W, 334);
  for (let i = 0; i < 170; i++) { const x = r() * W, y = r() * 300, b = r(); ell(x, y, b > 0.94 ? 1 : 0.35 + b * 0.4, b > 0.94 ? 1 : 0.35 + b * 0.4, A('#e8ecff', 0.25 + b * 0.6)); if (b > 0.94) glow(x, y, 6, '#c4c8ff', 0.5); }
  glow(196, 196, 190, '#8088e0', 0.42); glow(196, 196, 104, '#e4e6ff', 0.4); ell(196, 196, 58, 58, rad(182, 180, 84, [0, '#fffef6'], [0.6, '#f6efd8'], [1, '#d6ccb4']));
  for (const [x, y, a, b] of [[178, 180, 14, 9], [207, 171, 9, 7], [216, 205, 14, 10], [185, 216, 9, 6], [168, 204, 6, 5], [200, 190, 5, 4]]) myk(2.2, () => ell(x, y, a, b, A('#aaa598', 0.3)));
  g.save(); g.globalCompositeOperation = 'screen'; for (const [x, y, w, a] of [[92, 232, 86, 0.2], [300, 214, 96, 0.18], [60, 150, 70, 0.1], [330, 132, 74, 0.1], [228, 266, 80, 0.16]]) myk(5, () => { g.globalAlpha = a; ell(x, y, w, 4.5, '#b9c0ff'); ell(x + w * 0.2, y + 5, w * 0.6, 3, '#b9c0ff'); }); g.restore();

  // ---------- havet under månen: lyse striper, fjerne nes og drivis ----------
  g.fillStyle = lin(0, 318, 0, 640, [0, '#8b92c4'], [0.05, '#56609a'], [0.28, '#262e62'], [1, '#0d1130']); g.fillRect(0, 318, W, 330);
  g.save(); g.globalCompositeOperation = 'screen'; for (let i = 0; i < 170; i++) { const y = 320 + Math.pow(r(), 1.7) * 230, k = (y - 318) / 230, x = 196 + (r() - 0.5) * (190 + 300 * k); g.globalAlpha = (0.55 - k * 0.3) * r(); ell(x, y, 3 + 11 * k * r() + 2, 0.5 + k * 0.9, '#dfe4ff'); } g.restore();
  fjell(-8, 292, 52, 28, '#b9c2e6', '#4a5488', '#7f88b8'); fjell(388, 286, 60, 34, '#b9c2e6', '#454f84', '#7f88b8'); myk(6, () => { g.fillStyle = A('#aab2dc', 0.45); g.fillRect(-20, 311, W + 40, 11); });
  if (V) for (let i = 0; i < 18; i++) { const y = 336 + r() * 190, k = (y - 318) / 200, x = r() < 0.5 ? r() * 112 : 278 + r() * 112, w = 3 + k * 9 * r() + 2, p = [[x - w, y], [x - w * 0.4, y - w * 0.22], [x + w * 0.7, y - w * 0.18], [x + w, y + w * 0.05], [x + w * 0.3, y + w * 0.24], [x - w * 0.6, y + w * 0.2]]; poly(p.map(([a, b]) => [a, b + 1.4]), '#5a6aa6'); poly(p, lin(x - w, 0, x + w, 0, [0, '#f5f8ff'], [1, '#b0bfe6'])); }

  // ---------- raidtårnet på stakken til høyre: mørkt og stille ----------
  berg([[296, 360], [304, 346], [322, 335], [354, 333], [372, 342], [386, 358], [392, 430], [398, 540], [284, 540], [290, 440]], lin(284, 0, 398, 0, [0, '#56628f'], [0.45, '#343d68'], [1, '#191f42']));
  for (const [x, y, w] of [[303, 402, 16], [378, 424, 18], [318, 462, 22], [366, 490, 26], [300, 506, 14]]) hylle(x, y, w); if (!V) poly([[306, 346], [322, 335], [354, 333], [372, 342], [354, 338.5], [322, 340]], '#3f7a52');
  pute(339, 338, 50, 5.5); for (const [x, y, w] of [[304, 352, 12], [374, 351, 13]]) pute(x, y, w, 3); townRaidTarn(K);

  // ---------- borgen: kjernetårnet og spiret mot månen ----------
  mur(170, 240, 52, 110, { c: ST, tind: 1 }); line([[170.6, 234], [170.6, 348]], A('#e6e9ff', 0.45), 1); mur(187, 200, 18, 41, { c: ST }); spir(196, 200, 25, 36); line([[196, 163], [196, 146]], '#161b3a', 1.2); glugg(196, 214, 4, 8); glugg(196, 262, 6, 12); glugg(183, 300, 5, 10); glugg(209, 300, 5, 10);

  // ---------- klippa: fasetter, hyller med snø og istapper, snøen på platået og på terrassen til venstre ----------
  berg([[-10, 500], [60, 500], [98, 508], [103, 472], [110, 446], [122, 431], [272, 431], [284, 444], [292, 474], [298, 524], [304, 600], [400, 640], [400, 860], [-10, 860]], lin(0, 430, 0, 720, [0, '#5f6a96'], [0.5, '#3b4473'], [1, '#262d5a']));
  for (const [x, y, w] of [[128, 470, 28], [270, 470, 26], [116, 524, 26], [288, 546, 22], [150, 566, 30], [240, 526, 28], [124, 624, 30], [262, 612, 26], [154, 640, 20], [246, 664, 18]]) hylle(x, y, w);
  rund([[104, 440], [124, 428], [196, 424], [270, 428], [290, 440], [270, 437], [196, 433], [124, 437]], lin(0, 424, 0, 440, [0, sv('#f4f7ff', '#7fb878')], [1, sv('#aebde2', '#3f7448')]));
  poly([[-10, 494], [40, 492], [88, 498], [101, 507], [97, 513], [60, 506], [-10, 507]], lin(0, 492, 0, 512, [0, sv('#f6f9ff', '#86c27a')], [1, sv('#a3b3dc', '#3a6e44')])); tapper(2, 96, 509); if (!V) { gress(0, 494, 98, 506, 60); blomst(4, 496, 94, 504, 8); }
  trapp([[197, 688], [220, 646], [172, 600], [220, 554], [174, 508], [196, 466], [196, 436]], 25, 15);

  // ---------- hjørnetårnene, ringmuren med fyrfat og porthuset ----------
  for (const x of [96, 264]) { mur(x, 340, 30, 91, { c: ST, tind: 1 }); spir(x + 15, 333, 37, 42); glugg(x + 15, 392, 4.6, 9); line([[x + 8.5, 345.4], [x + 21.5, 345.4]], '#161b3a', 1.6); pute(x + 15, 344.8, 15, 2.2); }
  for (const x of [124, 240]) { mur(x, 382, 28, 49, { c: ST, tind: 1 }); const fx = x + 14, fy = 372; line([[fx, fy], [fx, fy + 4]], '#141830', 1.8); poly([[fx - 6, fy - 4], [fx + 6, fy - 4], [fx + 3.6, fy + 1], [fx - 3.6, fy + 1]], lin(fx - 6, 0, fx + 6, 0, [0, '#3b4470'], [1, '#141830'])); ell(fx, fy - 4, 5.4, 1.4, '#ff9a3a'); glow(fx, fy - 8, 30, '#ff9a42', 0.5); }
  mur(150, 346, 92, 85, { c: ST, tind: 1 }); townPortal(K);
  for (const [x, w, y] of [[170, 52, 428.6], [165, 62, 432]]) box(x, y, w, 3.6, lin(0, y, 0, y + 3.6, [0, '#93a2c4'], [1, '#52648c']), 1); for (const x of [162, 230]) pute(x, 434, 16, 4.4);
  skilt(196, 375, 'ARENA'); lykt(166, 410, 0); lykt(226, 410, 0); glow(196, 438, 74, '#ffb05a', 0.5, 0.2);

  // ---------- terrassen til venstre: grana og biblioteket (Dex), og lyktene på hyllene ved trappa ----------
  gran(15, 436, 78); townHusDex(K, { type: 's', c: ['#939fc4', '#6f7ca6', '#3c4874'], tak: '#2c3358', gavl: 0, hjorne: 0 }); skilt(50, 416, 'DEX'); royk(74.5, 368, 86, 30, 0.26); lysflekk(50, 510, 30, 9, 0.5);
  lykt(150, 540, 16); lykt(240, 500, 16); gran(128, 570, 36, { n: 4 }); gran(263, 568, 32, { n: 4 });

  // ---------- plassen nederst: snø, tråkk, butikken (Packs) og laghuset (Team) i bindingsverk ----------
  const bt = x => 680 + (n(x * 0.03 + 5, 2) - 0.5) * 3; poly([[0, 700], ...glatt(bt, 0, W, 6), [W, 700]], sv('#f3f6ff', '#7ab873')); g.fillStyle = V ? lin(0, 682, 0, 844, [0, '#e4eafc'], [0.16, '#bcc8ee'], [0.5, '#8090c8'], [1, '#434c8c']) : lin(0, 682, 0, 844, [0, '#6fae6c'], [0.2, '#4a8a56'], [0.6, '#2c6244'], [1, '#183a34']); g.fillRect(0, 682, W, 170);
  g.save(); g.globalAlpha = 0.5; for (let i = 0; i < 34; i++) { const y = 690 + r() * 150; myk(3, () => ell(r() * W, y, 20 + r() * 46, 1.6 + r() * 3.4, r() < 0.6 ? sv('#f2f6ff', '#9ad08a') : sv('#6878b8', '#1f4a3a'))); } g.restore();
  if (V) { g.save(); g.globalAlpha = 0.32; myk(4, () => { line([[78, 700], [120, 722], [176, 742], [197, 748], [232, 738], [268, 706], [276, 692]], '#5362ae', 9); }); g.restore(); } else { grus([[78, 698], [120, 722], [176, 742], [197, 748], [232, 738], [268, 706], [276, 690]]); gress(0, 688, W, 770, 380); blomst(4, 700, 150, 764, 22); blomst(226, 746, 300, 768, 8); }
  townHusPacks(K, { type: 'b', c: ['#dcb86e', '#bb9049', '#6e5030'], tak: '#2c3358', mark: ['#f3ead8', '#3f5fae'], gavl: 0, hjorne: 0 }); skilt(75, 567, 'PACKS'); kasse(13, 683, 13, 11); kasse(14, 672.4, 10, 9); tonne(136, 684, 13, 17);
  townHusTeam(K, { type: 'b', c: ['#ece3d0', '#cbbfa6', '#877c72'], tak: '#2c3358', gavl: 0, hjorne: 0, sk: '#7a2c30' }); skilt(317, 565, 'TEAM'); royk(357, 515, 100, 20, 0.26);
  for (const [x, w, a] of [[75, 74, 0.75], [276, 40, 0.6], [318, 34, 0.5], [196, 50, 0.25]]) glow(x, 694, w, '#ffac55', a, 0.26);
  // brystningen mot stupet, portstolpene med lykter og STUDY-skiltet
  for (const [x, w] of [[148, 28], [218, 28]]) { mur(x, 678, w, 11, { c: ST }); pute(x + w / 2, 679, w + 3, 4.6); }
  for (const x of [180, 214]) { mur(x - 5, 664, 10, 26, { c: ST }); pute(x, 665, 13, 3.6); lykt(x, 656, 0); }
  line([[197, 712], [197, 741]], '#4a2e20', 5); line([[195.6, 712], [195.6, 741]], '#8a5c3c', 1.2); skilt(197, 704, 'STUDY'); poly([[189, 723], [205, 723], [197, 732]], '#8a5a36'); pute(197, 743, 30, 6);
  if (V) for (let i = 0; i < 13; i++) { const t = i / 12, x = 214 + 52 * t + (i % 2 ? 2.6 : -2.6), y = 738 - 46 * t; ell(x, y, 2.4 - t, 1.3 - t * 0.5, A('#4a58a6', 0.6)); }
  if (V) for (let i = 0; i < 9; i++) { const t = i / 8, x = 92 + 84 * t + (i % 2 ? 2.4 : -2.4), y = 706 + 34 * t; ell(x, y, 2.3, 1.2, A('#4a58a6', 0.5)); }
  if (V) for (let i = 0; i < 46; i++) ell(r() * W, 690 + r() * 84, 0.4, 0.4, A('#ffffff', 0.45 + r() * 0.5));

  // ---------- skyggen under partneren, den fjerne snøen og vignetten ----------
  myk(3, () => ell(338, 735, 38, 5, A('#2c3680', 0.65)));
  if (V) for (let i = 0; i < 120; i++) { const z = r(), x = r() * W, y = r() * H, q = 0.5 + z * z * 1.2; g.globalAlpha = 0.3 + 0.45 * r(); ell(x, y, q * 0.62, q * 0.62, '#f4f6ff'); } g.globalAlpha = 1;
  g.fillStyle = rad(196, 400, 560, [0, 'rgba(0,0,0,0)'], [0.62, 'rgba(3,6,22,.05)'], [1, 'rgba(3,6,22,.62)']); g.fillRect(0, 0, W, H);
}
function townBorgLiv(L) {
  const { spr, add } = L;
  // fyrfatene på muren: to flammer som bytter på, og gløden som puster
  for (const [x, y, fa] of [[138, 368, 0], [254, 368, 0.37]]) {
    for (const v of [0, 1]) add(spr([x - 9, y - 16, x + 9, y + 1], Q => townFlamme(Q, x, y, v)), { org: [9, 16], ease: 'ease-in-out', ms: 2300, fase: fa + v * 0.5, kf: [{ o: 1, t: 'scale(1,1)' }, { o: 0.15, t: 'scale(.9,.8)' }, { o: 1, t: 'scale(1,1)' }] });
    add(spr([x - 36, y - 42, x + 36, y + 30], Q => Q.glow(x, y - 6, 36, '#ff9a42', 1), 0.34), { blend: 'screen', ease: 'ease-in-out', ms: 3300, fase: fa, kf: [{ o: 0.22 }, { o: 0.55, at: 0.4 }, { o: 0.3, at: 0.7 }, { o: 0.22 }] });
  }
  // fanene på tårnene og vimpelen på spiret rører seg så vidt
  for (const [x, ms, fa] of [[105.5, 5600, 0], [273.5, 6300, 0.3]]) add(spr([x - 3, 344, x + 14, 380], Q => townBorgFane(Q, x, 346)), { org: [8.5, 2], ease: 'ease-in-out', ms, fase: fa, kf: [{ t: 'skewX(-2deg) scaleY(1)' }, { t: 'skewX(2.6deg) scaleY(.985)', at: 0.45 }, { t: 'skewX(-0.8deg) scaleY(1)', at: 0.7 }, { t: 'skewX(-2deg) scaleY(1)' }] });
  add(spr([194, 144, 212, 158], Q => Q.poly([[196, 147], [208, 150.4], [196, 154]], '#b8403a')), { org: [2, 6], ease: 'ease-in-out', ms: 4300, kf: [{ t: 'scaleX(1) skewY(-4deg)' }, { t: 'scaleX(.82) skewY(5deg)', at: 0.5 }, { t: 'scaleX(1) skewY(-4deg)' }] });
  townLivRoyk(L, [[74.5, 371, 88, 30, 9600], [357, 519, 104, 20, 10600]]); townLivBod(L);
  townLivStjerner(L, [[30, 136], [96, 150], [332, 140], [366, 190], [58, 214], [300, 250], [120, 250]]); townLivSno(L);
}

/* ---------- E Fjellet om vinteren (Fable 15.12): fjellbygda under nordlyset, ligaen i steinhuset på hylla, og taubanen opp fra dalstasjonen ----------
   Stedene står der Havna har dem (TOWNPL). Lyktene tennes fra dalstasjonen og opp: plattformen, laghuset, masta, stien ved biblioteket og toppstasjonen.
   Livet (townFjellLiv): nordlyset, de to gondolene som går i hver sin retning, vimplene, røyken, stjernene og snøen. */
const FJELLKAB = [[191, 660, 217.5, 539, 244, 426], [201, 660, 227.5, 539, 254, 426]];   /* kablene: dalstasjonen, masta, toppstasjonen */
const townFjellGondol = (K, x, y) => { const { A, lin, box, line, glow } = K; line([[x, y], [x, y + 7.5]], '#141a2e', 1.3); box(x - 2.2, y - 1.2, 4.4, 2.4, '#1c2338', 1); box(x - 7.5, y + 7, 15, 3, '#7a1f24', [2.4, 2.4, 0, 0]); box(x - 7, y + 9.4, 14, 9.6, lin(x - 7, 0, x + 7, 0, [0, '#d8463c'], [1, '#8e2429']), [0, 0, 2.6, 2.6]); box(x - 5.6, y + 10.6, 11.2, 4.4, lin(0, y + 10, 0, y + 15, [0, '#ffe9b4'], [1, '#ffb45a']), 0.8); for (const dx of [-1.9, 1.9]) line([[x + dx, y + 10.6], [x + dx, y + 15]], '#7a1f24', 0.8); line([[x - 7, y + 16.4], [x + 7, y + 16.4]], A('#ffffff', 0.5), 0.7); glow(x, y + 13, 13, '#ffb45a', 0.55); };
function townFjellVinter(K) {
  const { g, W, H, r, n, A, lin, rad, poly, line, box, ell, myk, glow, rund, glatt, fjell, tapper, pute, vindu, skilt, royk, lykt, hus, gran, tonne, kasse, berg, maane, lysflekk, nordlys, gress, blomst, grus } = K;
  const V = K.vinter, sv = (a, b) => V ? a : b, hylle = (x, y, w) => { if (V) { pute(x, y, w, 2 + w * 0.1); tapper(x - w / 2 + 1, x + w / 2 - 1, y + 0.6); } else { ell(x, y - 0.4, w / 2, 2.2, '#3f7a52'); gress(x - w / 2, y - 1.4, x + w / 2, y + 0.6, w / 2.5); } };   /* V: vinter (snø); ellers våren (gress i dalen, snø på tindene) */
  // ---------- himmelen: nordlyset, stjernene og månen ----------
  g.fillStyle = lin(0, 0, 0, 440, [0, '#04101f'], [0.3, '#0a2038'], [0.6, '#15405e'], [1, '#5a8fa8']); g.fillRect(0, 0, W, 444);
  g.save(); g.globalCompositeOperation = 'screen'; nordlys(150, 0.2, 20); nordlys(196, 0.15, 70); nordlys(240, 0.1, 120); g.restore();
  for (let i = 0; i < 180; i++) { const x = r() * W, y = r() * 300, b = r(); ell(x, y, b > 0.94 ? 1 : 0.35 + b * 0.4, b > 0.94 ? 1 : 0.35 + b * 0.4, A('#e8f4ff', 0.25 + b * 0.6)); if (b > 0.94) glow(x, y, 6, '#bce0ff', 0.5); }
  maane(326, 150, 15, -1);

  // ---------- fjellet: én tind bak ligaen, lys mot månen og blå i skyggen. Ingen andre tinder og ingen berg på sidene (Jazz 15.12: «for rotete») ----------
  { const aas = x => 424 - 9 * Math.exp(-(((x - 196) / 250) ** 2)) + (n(x * 0.011 + 3, 2) - 0.5) * 7; myk(5, () => poly([[-20, 446], ...glatt(aas, -20, W + 20, 10), [W + 20, 446]], A('#8fb0cc', 0.6))); }   /* en lav, disig ås i horisonten, så dalen ikke ender i en strek */
  fjell(196, 128, 172, 316, '#f2f7ff', '#5a7bb2', '#a3bbdc');
  myk(8, () => { g.fillStyle = A('#bcd0e6', 0.55); g.fillRect(-20, 416, W + 40, 28); });

  // ---------- dalsiden: snø helt ned, fonner og blå skygger ----------
  g.fillStyle = V ? lin(0, 432, 0, 700, [0, '#dde8f9'], [0.4, '#b6caec'], [1, '#7f9ccd']) : lin(0, 432, 0, 700, [0, '#8fc284'], [0.4, '#5a9860'], [1, '#2f6a48']); g.fillRect(0, 436, W, 270);
  for (let i = 0; i < 46; i++) { const y = 446 + r() * 236, x = r() * W, lys = r() < 0.6; g.globalAlpha = lys ? 0.3 + r() * 0.4 : 0.14 + r() * 0.18; myk(5, () => ell(x, y, 22 + r() * 50, 3 + r() * 9, lys ? sv('#f6faff', '#a8d896') : sv('#5f7fba', '#245238'))); } g.globalAlpha = 1; if (!V) { gress(0, 440, W, 680, 520); blomst(110, 536, 300, 672, 40); }
  // raidtårnet på knausen til høyre
  berg([[296, 360], [304, 346], [322, 335], [354, 333], [372, 342], [386, 358], [394, 420], [400, 480], [280, 480], [288, 424]], lin(280, 0, 400, 0, [0, '#5c6f9c'], [0.45, '#3a4a78'], [1, '#1e2a52']));
  for (const [x, y, w] of [[303, 402, 16], [378, 424, 18], [320, 452, 22]]) hylle(x, y, w); if (!V) poly([[306, 346], [322, 335], [354, 333], [372, 342], [354, 338.5], [322, 340]], '#3f7a52');
  pute(339, 338, 50, 5.5); for (const [x, y, w] of [[304, 352, 12], [374, 351, 13]]) pute(x, y, w, 3); townRaidTarn(K);
  rund([[270, 486], [300, 468], [340, 462], [380, 466], [400, 478], [400, 500], [330, 498]], lin(0, 462, 0, 500, [0, sv('#f4f8ff', '#86c27a')], [1, sv('#aebfe4', '#3f7448')]));

  // ---------- hylla med ligaen: bergbåndet, steinhuset og toppstasjonen ----------
  berg([[104, 452], [124, 436], [196, 430], [270, 436], [288, 452], [298, 498], [282, 524], [112, 524], [96, 498]], lin(0, 430, 0, 524, [0, '#66799f'], [1, '#2c3a64']));
  rund([[106, 456], [120, 434], [142, 426], [196, 421], [252, 426], [272, 437], [282, 452], [240, 458], [150, 458]], V ? lin(0, 421, 0, 458, [0, '#f2f7ff'], [0.5, '#c3d5f0'], [1, '#93aad4']) : lin(0, 421, 0, 458, [0, '#86c27a'], [0.5, '#4f8f56'], [1, '#3a6e44']));
  for (const [x, y, w] of [[130, 478, 26], [264, 480, 24], [196, 492, 30], [156, 506, 22], [240, 508, 22]]) hylle(x, y, w);
  for (const [x, y, w, h] of [[128, 530, 76, 13], [264, 532, 80, 15], [196, 536, 64, 9]]) rund([[x - w / 2, y], [x - w / 4, y - h], [x + w / 4, y - h * 0.9], [x + w / 2, y], [x, y + 4]], lin(0, y - h, 0, y + 4, [0, sv('#f6faff', '#8fc284')], [1, sv('#b4c8ea', '#4a8a56')]));
  hus({ x0: 140, x1: 252, yb: 429, ye: 360, ya: 320, type: 's', c: ['#8c9bbd', '#6d7ca2', '#3d4a72'], tak: '#4a3230', hjorne: 0, T: 12, inn() { townPortal(K); for (const x of [153, 225]) { line([[x - 1, 391], [x + 15, 391]], '#1a1f33', 1.8); pute(x + 7, 390.4, 17, 2.4); } } });
  for (const [x, w, y] of [[170, 52, 428.6], [165, 62, 432]]) box(x, y, w, 3.6, lin(0, y, 0, y + 3.6, [0, '#93a2c4'], [1, '#52648c']), 1); for (const x of [166, 226]) pute(x, 433.5, 14, 4);
  for (const x of [236.5, 263.5]) line([[x, 414], [x, 432]], '#2a2230', 2.6); ell(249, 425, 8, 2.4, '#1c2338'); ell(249, 424.2, 8, 2.4, '#3b4668'); poly([[230, 415.5], [270, 415.5], [267, 408], [233, 408]], lin(0, 408, 0, 416, [0, '#5a3a30'], [1, '#2e1c1c'])); pute(250, 409.6, 39, 5); tapper(232, 268, 416); lykt(271, 419, 0);
  skilt(196, 375, 'ARENA'); glow(196, 438, 74, '#ffb05a', 0.5, 0.2);

  // ---------- bakken til venstre, granene og biblioteket (Dex) i tømmer ----------
  const haug = [[-30, 392], [20, 374], [74, 376], [106, 398], [114, 440], [124, 482], [114, 532], [84, 566], [30, 582], [-30, 584]]; myk(5, () => rund(haug.map(([x, y]) => [x + 5, y + 7]), A('#1c3566', 0.4))); rund(haug, V ? lin(0, 376, 118, 580, [0, '#f6faff'], [0.4, '#c9daf3'], [1, '#7f9aca']) : lin(0, 376, 118, 580, [0, '#86c27a'], [0.4, '#4f8f56'], [1, '#27563e'])); if (!V) { gress(0, 380, 116, 574, 200); blomst(4, 384, 112, 570, 36); }
  gran(15, 434, 80); gran(103, 416, 40, { n: 4 }); lykt(118, 446, 20);
  townHusDex(K, { c: ['#b58a62', '#8e6540', '#4c3222'], tak: '#3a2620', gavl: 0, kant: '#f1e7d6' }); skilt(50, 416, 'DEX'); royk(74.5, 368, 86, 30, 0.26); lysflekk(50, 510, 30, 9, 0.5);
  // granskogen i lia, på begge sider av banen
  for (const [x, y, h] of [[150, 560, 34], [132, 574, 42], [166, 584, 30], [268, 548, 40], [290, 562, 34], [304, 540, 28], [352, 512, 26], [374, 524, 22], [336, 530, 20]]) gran(x, y, h, { n: 4 });

  // ---------- taubanen: masta, kablene og dalstasjonen ----------
  for (const [a, b] of [[216.5, 220.6], [228.5, 224.4]]) line([[a, 594], [b, 540]], '#1a2236', 1.7); for (let y = 548; y < 588; y += 11) { line([[219, y], [226.4, y + 9]], '#1a2236', 0.8); line([[226, y], [218.6, y + 9]], '#1a2236', 0.8); } line([[210.5, 539.4], [234.5, 539.4]], '#1a2236', 2.4); pute(222.5, 538.6, 26, 3); pute(222.5, 596, 18, 4.4);
  for (const [x0, y0, xm, ym, x1, y1] of FJELLKAB) line([[x0, y0], [xm, ym], [x1, y1]], A('#0a1124', 0.9), 0.9); lykt(222.5, 550, 0);
  const bt = x => 680 + (n(x * 0.03 + 5, 2) - 0.5) * 3; poly([[0, 700], ...glatt(bt, 0, W, 6), [W, 700]], sv('#f3f8ff', '#7ab873')); g.fillStyle = V ? lin(0, 682, 0, 844, [0, '#e3edfc'], [0.16, '#b9cdee'], [0.5, '#7c97c9'], [1, '#3f5a91']) : lin(0, 682, 0, 844, [0, '#6fae6c'], [0.2, '#4a8a56'], [0.6, '#2c6244'], [1, '#183a34']); g.fillRect(0, 682, W, 170);
  g.save(); g.globalAlpha = 0.5; for (let i = 0; i < 34; i++) { const y = 690 + r() * 150; myk(3, () => ell(r() * W, y, 20 + r() * 46, 1.6 + r() * 3.4, r() < 0.6 ? sv('#f2f8ff', '#9ad08a') : sv('#6582b8', '#1f4a3a'))); } g.restore();
  if (V) { g.save(); g.globalAlpha = 0.32; myk(4, () => { line([[78, 700], [120, 722], [176, 742], [197, 748], [232, 738], [268, 706], [276, 692]], '#4f6fae', 9); }); g.restore(); } else { grus([[78, 698], [120, 722], [176, 742], [197, 748], [232, 738], [268, 706], [276, 690]]); gress(0, 688, W, 770, 380); blomst(4, 700, 150, 764, 22); blomst(226, 746, 300, 768, 8); }
  box(153, 656, 30, 27, lin(153, 0, 183, 0, [0, '#a5764a'], [1, '#5a3a24']), 1); for (let y = 661; y < 682; y += 5) line([[153, 661 + (y - 661)], [183, 661 + (y - 661)]], 'rgba(30,12,4,.4)', 0.8); vindu(162, 664, 9, 9); poly([[149, 657.5], [168, 645], [187, 657.5], [187, 654.5], [168, 641.5], [149, 654.5]], '#3a2620'); pute(168, 646.4, 30, 7.5); pute(158, 654, 20, 4); pute(178, 654, 20, 4);
  line([[196, 683], [196, 661]], '#1a2236', 2.6); ell(196, 661, 9.5, 2.6, '#1c2338'); ell(196, 660.2, 9.5, 2.6, '#3b4668'); ell(196, 660.2, 2.4, 0.8, '#1c2338');

  // ---------- plassen nederst: butikken (Packs), laghuset (Team), plattformen, lyktene og STUDY-skiltet ----------
  townHusPacks(K, { type: 'h', c: ['#a85a40', '#7f3d2c', '#44201c'], tak: '#3a2620', mark: ['#f3ead8', '#2f6a4a'], gavl: 0, kant: '#f1e7d6' }); skilt(75, 567, 'PACKS'); kasse(13, 683, 13, 11); kasse(14, 672.4, 10, 9); tonne(136, 684, 13, 17);
  townHusTeam(K, { c: ['#d6a56c', '#ac7c48', '#5e3f26'], tak: '#3a2620', gavl: 0, kant: '#f1e7d6', sk: '#8e2a2c' }); skilt(317, 565, 'TEAM'); royk(357, 515, 100, 20, 0.26); lykt(298, 646, 0);
  for (const [x, w, a] of [[75, 74, 0.75], [276, 40, 0.6], [318, 34, 0.5]]) glow(x, 694, w, '#ffac55', a, 0.26);
  box(148, 681, 96, 8, lin(0, 681, 0, 689, [0, '#6b4c40'], [1, '#33242c']), 1); for (let x = 160; x < 240; x += 12) line([[x, 682], [x, 688.6]], 'rgba(16,8,10,.5)', 0.7); tapper(150, 242, 688); pute(196, 683, 98, 5.5);
  lykt(162, 678, 28); lykt(232, 678, 28); line([[197, 712], [197, 741]], '#4a2e20', 5); line([[195.6, 712], [195.6, 741]], '#8a5c3c', 1.2); skilt(197, 704, 'STUDY'); poly([[189, 723], [205, 723], [197, 732]], '#8a5a36'); pute(197, 743, 30, 6);
  // skiene i snøen, sporene og snøen som glitrer
  if (V) { for (const [x, c] of [[128, '#c9503a'], [133, '#c9503a'], [142, '#3f6fb8'], [147, '#3f6fb8']]) { line([[x, 752], [x + 1.6, 716]], c, 1.7); line([[x + 1.6, 716], [x + 2.8, 713]], c, 1.4); } for (const x of [137, 152]) { line([[x, 752], [x - 1, 724]], '#2a3048', 0.9); ell(x - 0.3, 746, 2, 0.7, '#2a3048'); } pute(139, 754, 36, 4); }
  if (V) for (let i = 0; i < 13; i++) { const t = i / 12, x = 214 + 52 * t + (i % 2 ? 2.6 : -2.6), y = 738 - 46 * t; ell(x, y, 2.4 - t, 1.3 - t * 0.5, A('#4a68a6', 0.6)); }
  if (V) for (let i = 0; i < 46; i++) ell(r() * W, 690 + r() * 84, 0.4, 0.4, A('#ffffff', 0.45 + r() * 0.5));
  myk(3, () => ell(338, 735, 38, 5, A('#2c4680', 0.65)));
  if (V) for (let i = 0; i < 120; i++) { const z = r(), x = r() * W, y = r() * H, q = 0.5 + z * z * 1.2; g.globalAlpha = 0.3 + 0.45 * r(); ell(x, y, q * 0.62, q * 0.62, '#f4f9ff'); } g.globalAlpha = 1;
  g.fillStyle = rad(196, 400, 560, [0, 'rgba(0,0,0,0)'], [0.62, 'rgba(3,6,22,.05)'], [1, 'rgba(3,6,22,.6)']); g.fillRect(0, 0, W, H);
}
function townFjellLiv(L) {
  const { spr, add } = L, f1 = v => v.toFixed(1);
  // nordlyset: tre slør som bytter på å lyse og siger sakte
  for (const [y0, o, ms, fa] of [[140, 150, 24000, 0], [186, 270, 31000, 0.4], [226, 390, 38000, 0.7]]) add(spr([-40, 0, 430, 300], Q => Q.nordlys(y0, 0.6, o, -40, 430), 0.22), { blend: 'screen', ease: 'ease-in-out', ms, fase: fa, kf: [{ o: 0.15, t: 'translateX(-12px)' }, { o: 0.9, t: 'translateX(10px)' }, { o: 0.15, t: 'translateX(-12px)' }] });
  // gondolene: én opp og én ned, rolig forbi masta, med en liten stans på stasjonene
  FJELLKAB.forEach(([x0, y0, xm, ym, x1, y1], i) => { const [ax, ay, bx, by] = i ? [x1, y1, x0, y0] : [x0, y0, x1, y1], M = `translate(${f1(xm - ax)}px,${f1(ym - ay)}px)`, B = `translate(${f1(bx - ax)}px,${f1(by - ay)}px)`, O = 'translate(0px,0px)';
    add(spr([ax - 11, ay - 3, ax + 11, ay + 22], Q => townFjellGondol(Q, ax, ay)), { ms: 48000, fase: 0.12, kf: [{ t: O, e: 'ease-in' }, { t: M, at: 0.22, e: 'ease-out' }, { t: B, at: 0.44 }, { t: B, at: 0.5, e: 'ease-in' }, { t: M, at: 0.72, e: 'ease-out' }, { t: O, at: 0.94 }, { t: O }] }); });
  townLivVimpel(L); townLivRoyk(L, [[74.5, 371, 88, 30, 9600], [357, 519, 104, 20, 10600]]); townLivBod(L);
  townLivStjerner(L, [[24, 152], [118, 130], [60, 208], [250, 142], [300, 110], [366, 232], [88, 250]]); townLivSno(L);
}

/* ---------- F Lyktetreet om vinteren (Fable 15.12): en lysning i granskogen, og det store, gamle treet med lykter i krona ----------
   Ligaen bor bak den runde døra i stammen. Stedene står der Havna har dem (TOWNPL). Lyktene tennes fra stien nederst og opp: de to siste timene
   tenner de store lyktene i treet. Livet (townLyktLiv): lysene i krona som blafrer rolig, røyken, stjernene og snøen. */
const LYKTLYS = [[58, 218], [78, 164], [100, 232], [112, 180], [128, 132], [140, 204], [152, 158], [166, 122], [174, 196], [184, 144], [202, 118], [212, 172], [222, 138], [236, 196], [246, 122], [258, 168], [270, 222], [282, 150], [296, 190], [312, 232], [322, 158], [338, 214], [124, 250], [268, 256], [196, 226], [346, 180]];
function townLyktVinter(K) {
  const { g, W, H, r, n, A, lin, rad, poly, line, box, ell, myk, glow, rund, glatt, tapper, pute, skilt, royk, lykt, gran, tonne, kasse, maane, lysflekk, gress, blomst, grus } = K;
  const V = K.vinter, sv = (a, b) => V ? a : b, ENDS = [];   /* V: vinter (snø, bare greiner); ellers våren (gress, løv i krona, bekken renner) */
  // ---------- himmelen og granskogen rundt lysningen ----------
  g.fillStyle = lin(0, 0, 0, 340, [0, '#030b14'], [0.4, '#08202a'], [0.75, '#123a3c'], [1, '#2f5d58']); g.fillRect(0, 0, W, 344);
  for (let i = 0; i < 170; i++) { const x = r() * W, y = r() * 290, b = r(); ell(x, y, b > 0.94 ? 1 : 0.35 + b * 0.4, b > 0.94 ? 1 : 0.35 + b * 0.4, A('#e8fff6', 0.25 + b * 0.6)); if (b > 0.94) glow(x, y, 6, '#bcffe6', 0.45); }
  /* månen (samlingen, som Havna i pakke 1): ut fra under avataren og nivået i toppstripa, til den åpne himmelen mellom greinene og skogen til venstre
     (62,148 → 34,236; 100,190 som i Havna står bak en grein her). localStorage fokusdex.lyktm = '0' gir det gamle. */
  { const old = (() => { try { return localStorage.getItem('fokusdex.lyktm') === '0'; } catch (_) { return false; } })(); maane(old ? 62 : 34, old ? 148 : 236, 13, 1); } glow(196, 190, 190, '#ffb765', 0.2);
  const skog = (yb, h0, h1, c0, c1, st) => { for (let x = -10; x < W + 14; x += st * (0.7 + r() * 0.6)) { const h = h0 + r() * (h1 - h0), w = h * 0.24; poly([[x - w, yb + 2], [x, yb - h], [x + w, yb + 2]], lin(x - w, 0, x + w, 0, [0, c0], [1, c1])); if (V) poly([[x - w * 0.52, yb - h * 0.3], [x, yb - h], [x - w * 0.04, yb - h * 0.56], [x - w * 0.22, yb - h * 0.42]], A('#dfeef2', 0.32)); } };
  skog(316, 34, 66, '#17353c', '#0a1c23', 8); myk(6, () => { g.fillStyle = A('#5a8f8a', 0.3); g.fillRect(-20, 300, W + 40, 22); }); skog(340, 50, 92, '#10282e', '#05131a', 12);

  // ---------- lysningen: snø med blågrønne skygger ----------
  g.fillStyle = V ? lin(0, 334, 0, 700, [0, '#cfe2ea'], [0.35, '#a9c6d8'], [1, '#6f93b4']) : lin(0, 334, 0, 700, [0, '#5f9a66'], [0.35, '#3f7a52'], [1, '#1f4a3c']); g.fillRect(0, 338, W, 366);
  for (let i = 0; i < 60; i++) { const y = 346 + Math.pow(r(), 1.2) * 336, x = r() * W, lys = r() < 0.6; g.globalAlpha = lys ? 0.28 + r() * 0.4 : 0.12 + r() * 0.18; myk(5, () => ell(x, y, 20 + r() * 52, 2.4 + r() * 8, lys ? sv('#f4fbff', '#8cc88a') : sv('#4f7ea6', '#17382e'))); } g.globalAlpha = 1; if (!V) { gress(0, 344, W, 690, 620, ['#7fb878', '#4a8a56', '#27563e']); blomst(20, 450, 370, 680, 60); }
  glow(196, 440, 150, '#ffb765', 0.3, 0.3);
  // raidtårnet på knausen mellom granene
  gran(300, 366, 54); gran(380, 372, 70); myk(4, () => ell(339, 358, 46, 7, A('#16303e', 0.5))); poly([[298, 358], [312, 340], [326, 333], [352, 332], [368, 342], [382, 358]], lin(0, 332, 0, 358, [0, '#3f5a76'], [1, '#213a52'])); pute(339, 338, 46, 5); for (const [x, y, w] of [[305, 352, 12], [372, 351, 13]]) pute(x, y, w, 3); townRaidTarn(K);

  // ---------- det store treet: stammen med den runde døra, greinene med snø, og lyktene i krona ----------
  const BK = lin(120, 0, 280, 0, [0, '#7c5e46'], [0.5, '#4c3a30'], [1, '#231a18']);
  const gren = (x0, y0, x1, y1, w0, w1, b = 0) => { const mx = (x0 + x1) / 2 - (y1 - y0) * b, my = (y0 + y1) / 2 + (x1 - x0) * b, Lp = [], Rp = [], T = []; for (let t = 0; t <= 1.001; t += 0.1) { const u = 1 - t, x = u * u * x0 + 2 * u * t * mx + t * t * x1, y = u * u * y0 + 2 * u * t * my + t * t * y1, dx = 2 * u * (mx - x0) + 2 * t * (x1 - mx), dy = 2 * u * (my - y0) + 2 * t * (y1 - my), l = Math.hypot(dx, dy) || 1, w = (w0 + (w1 - w0) * t) / 2; Lp.push([x - dy / l * w, y + dx / l * w]); Rp.push([x + dy / l * w, y - dx / l * w]); T.push([x, y - w * 0.8 - 0.3]); } poly([...Lp, ...Rp.reverse()], BK); if (V) line(T, A('#eef6ff', 0.92), Math.max(0.8, (w0 + w1) * 0.17)); else ENDS.push([x1, y1, (w0 + w1) * 0.5]); for (let i = 0; i < 3; i++) { const a = Math.atan2(y1 - y0, x1 - x0) + (i - 1) * 0.6, l = 9 + r() * 12; line([[x1, y1], [x1 + Math.cos(a) * l * 0.6, y1 + Math.sin(a) * l * 0.6 - 1.5], [x1 + Math.cos(a) * l, y1 + Math.sin(a) * l - 1]], '#3a2c26', Math.max(0.8, w1 * 0.4)); } return t => { const u = 1 - t; return [u * u * x0 + 2 * u * t * mx + t * t * x1, u * u * y0 + 2 * u * t * my + t * t * y1]; }; };
  const kvist = (f, d) => { for (const [t, s] of [[0.34, 1], [0.52, -1], [0.7, 1], [0.86, -1]]) { const [x, y] = f(t), l = 22 + r() * 16; gren(x, y, x + d * l * (0.5 + 0.3 * s), y - l * (0.75 - 0.25 * s), 5, 1.6, s * 0.1); } };
  myk(6, () => ell(202, 440, 74, 9, A('#10283a', 0.55)));
  g.beginPath(); g.moveTo(138, 440); g.bezierCurveTo(166, 428, 172, 384, 178, 300); g.lineTo(181, 264); g.quadraticCurveTo(196, 252, 211, 264); g.lineTo(214, 300); g.bezierCurveTo(220, 384, 226, 428, 254, 440); g.closePath(); g.fillStyle = BK; g.fill();
  g.save(); g.clip(); for (let i = 0; i < 26; i++) { const x = 150 + r() * 92, y0 = 256 + r() * 120; line(glatt(q => x + (n(q * 0.03 + i, 2) - 0.5) * 9 + (q - 256) * (x < 196 ? -0.08 : 0.08), y0, y0 + 30 + r() * 60, 6).map(([a, b]) => [b, a]), A(r() < 0.6 ? '#1a1210' : '#a88a6a', 0.3), 0.8); } g.fillStyle = lin(0, 250, 0, 440, [0, 'rgba(10,20,40,.3)'], [0.5, 'rgba(0,0,0,0)'], [1, 'rgba(255,170,80,.16)']); g.fillRect(136, 250, 120, 192); g.restore();
  kvist(gren(196, 266, 190, 150, 27, 10, 0.05), 1); gren(192, 196, 150, 118, 9, 3, 0.1); gren(191, 172, 232, 104, 9, 3, -0.1); gren(190, 152, 196, 98, 7, 2.5, 0);
  kvist(gren(186, 274, 96, 206, 25, 8, 0.12), -1); gren(132, 228, 72, 152, 8, 3, -0.1); gren(110, 214, 46, 212, 7, 2.5, 0.1); gren(152, 244, 122, 150, 8, 3, 0.08); gren(96, 206, 60, 186, 6, 2, 0.05);
  kvist(gren(206, 274, 300, 200, 25, 8, -0.12), 1); gren(262, 224, 322, 144, 8, 3, 0.1); gren(284, 210, 350, 206, 7, 2.5, -0.1); gren(242, 242, 268, 148, 8, 3, -0.08); gren(300, 200, 338, 176, 6, 2, -0.05);
  gren(180, 304, 146, 286, 10, 4.5, 0.12); gren(212, 304, 246, 286, 10, 4.5, -0.12);
  for (const [x, w] of [[146, 32], [246, 32], [196, 26]]) pute(x, 441, w, 5.5);
  // den runde døra: karm, åpen dør og varmt lys
  ell(196, 410, 21, 21, lin(175, 0, 217, 0, [0, '#8a6444'], [1, '#3a2418'])); ell(196, 410, 17.5, 17.5, lin(0, 392, 0, 428, [0, '#fff0c4'], [0.5, '#ffc768'], [1, '#f08b38'])); g.save(); g.beginPath(); g.arc(196, 410, 17.5, 0, 7); g.clip(); g.fillStyle = rad(196, 406, 24, [0, '#fffbe6'], [1, A('#ffd88f', 0)]); g.fillRect(176, 390, 40, 40); ell(168, 410, 17.5, 17.5, A('#5a2a12', 0.7)); box(178, 424, 36, 6, A('#7a3a14', 0.4)); g.restore(); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 + 0.39; ell(196 + Math.cos(a) * 19.2, 410 + Math.sin(a) * 19.2, 0.9, 0.9, '#d9b25c'); } glow(196, 410, 62, '#ffa54c', 0.8); pute(196, 392.4, 30, 3.4);
  skilt(196, 375, 'ARENA'); glow(196, 438, 74, '#ffb05a', 0.5, 0.2);
  // løvet om våren: en klynge ved hver greinende, lyst mot månen
  if (!V) for (const [x, y, s] of ENDS) for (let i = 0; i < 3; i++) { const R = 13 + s * 0.9 + r() * 8, cx = x + (r() - 0.5) * 22, cy = y + (r() - 0.5) * 16 - 4; rund([[cx - R, cy], [cx - R * 0.6, cy - R * 0.62], [cx, cy - R * 0.74], [cx + R * 0.66, cy - R * 0.56], [cx + R, cy + 2], [cx + R * 0.5, cy + R * 0.5], [cx - R * 0.5, cy + R * 0.46]], lin(cx - R, cy - R, cx + R * 0.6, cy + R, [0, A('#5f9a5a', 0.92)], [0.5, A('#2f6a44', 0.92)], [1, A('#143a30', 0.9)])); }
  // lyktene i krona: en snor, en liten lykt og gløden (de lever i laget over)
  for (const [x, y] of LYKTLYS) { line([[x, y - 7 - (x * 7 % 5)], [x, y - 2]], A('#1a1410', 0.8), 0.6); box(x - 2.1, y - 2.8, 4.2, 5.8, lin(0, y - 3, 0, y + 3, [0, '#fff3c8'], [1, '#ffc060']), 1.4); box(x - 2.6, y - 3.6, 5.2, 1.3, '#3a2a1c', 0.5); glow(x, y, 15, '#ffb55c', 0.6); }
  for (const x of [150, 242]) { line([[x, 286], [x, 292]], '#1a1410', 0.9); lykt(x, 301, 0); }

  // ---------- bakken til venstre, granene og biblioteket (Dex) ----------
  const haug = [[-30, 392], [20, 374], [74, 376], [106, 398], [114, 440], [124, 482], [114, 532], [84, 566], [30, 582], [-30, 584]]; myk(5, () => rund(haug.map(([x, y]) => [x + 5, y + 7]), A('#16303e', 0.4))); rund(haug, V ? lin(0, 376, 118, 580, [0, '#f2fafc'], [0.4, '#c5dcea'], [1, '#7a9cc0']) : lin(0, 376, 118, 580, [0, '#7fb878'], [0.4, '#4a8a56'], [1, '#234e3a'])); if (!V) { gress(0, 380, 116, 574, 200, ['#7fb878', '#4a8a56', '#27563e']); blomst(4, 384, 112, 570, 30); }
  gran(15, 434, 80); gran(103, 416, 40, { n: 4 }); lykt(118, 446, 20);
  townHusDex(K, { c: ['#93a98c', '#6e8669', '#39493a'], tak: '#2c3a30', gavl: 0, kant: '#eef3e6' }); skilt(50, 416, 'DEX'); royk(74.5, 368, 86, 30, 0.26); lysflekk(50, 510, 30, 9, 0.5);

  // ---------- den frosne bekken, brua og stien opp til treet ----------
  const bekk = glatt(x => 548 + (x - 112) * 0.26 + Math.sin(x * 0.05) * 7, 104, 306, 6); line(bekk, sv('#eef6fb', '#2a5c40'), 14); line(bekk, V ? lin(0, 540, 0, 600, [0, '#86b4cc'], [1, '#5f8fb4']) : lin(0, 540, 0, 600, [0, '#4a7fb4'], [1, '#1f4a80']), 8.5); line(bekk.map(([x, y]) => [x, y - 2.2]), A('#e6f6ff', sv(0.55, 0.35)), 1.1);
  g.save(); g.globalAlpha = 0.34; myk(4, () => line([[197, 690], [214, 650], [186, 612], [196, 584]], sv('#4f7ea6', '#d9c49a'), 11)); myk(4, () => line([[196, 558], [206, 530], [188, 490], [196, 448]], sv('#4f7ea6', '#d9c49a'), 10)); g.restore();
  g.beginPath(); g.moveTo(180, 582); g.quadraticCurveTo(196, 560, 212, 582); g.strokeStyle = '#4a3226'; g.lineWidth = 7; g.stroke(); g.beginPath(); g.moveTo(180, 579.6); g.quadraticCurveTo(196, 557.6, 212, 579.6); g.strokeStyle = sv('#eef6fb', '#8a6248'); g.lineWidth = 2.6; g.stroke(); for (const x of [181, 211]) { line([[x, 583], [x, 572]], '#3a2620', 1.8); pute(x, 572.6, 5, 2.2); }
  for (const [x, y, h] of [[330, 452, 46], [362, 486, 40], [296, 470, 30], [384, 520, 34], [150, 606, 30], [140, 508, 30], [252, 524, 36], [262, 624, 28], [286, 560, 34], [300, 536, 26], [134, 574, 40]]) gran(x, y, h, { n: 4 });

  // ---------- plassen nederst: butikken (Packs), laghuset (Team), lyktene og STUDY-skiltet ----------
  const bt = x => 680 + (n(x * 0.03 + 5, 2) - 0.5) * 3; poly([[0, 700], ...glatt(bt, 0, W, 6), [W, 700]], sv('#f1f9fc', '#6aa86a')); g.fillStyle = V ? lin(0, 682, 0, 844, [0, '#e0eef6'], [0.16, '#b6cfe6'], [0.5, '#789ac4'], [1, '#3c5a8c']) : lin(0, 682, 0, 844, [0, '#6fae6c'], [0.2, '#4a8a56'], [0.6, '#2c6244'], [1, '#183a34']); g.fillRect(0, 682, W, 170);
  g.save(); g.globalAlpha = 0.5; for (let i = 0; i < 34; i++) { const y = 690 + r() * 150; myk(3, () => ell(r() * W, y, 20 + r() * 46, 1.6 + r() * 3.4, r() < 0.6 ? sv('#f2fbff', '#9ad08a') : sv('#5f86b4', '#1f4a3a'))); } g.restore();
  if (V) { g.save(); g.globalAlpha = 0.32; myk(4, () => { line([[78, 700], [120, 722], [176, 742], [197, 748], [232, 738], [268, 706], [276, 692]], '#4f7ea6', 9); }); g.restore(); } else { grus([[78, 698], [120, 722], [176, 742], [197, 748], [232, 738], [268, 706], [276, 690]]); gress(0, 688, W, 770, 380); blomst(4, 700, 150, 764, 22); blomst(226, 746, 300, 768, 8); }
  townHusPacks(K, { c: ['#b07c44', '#865a2e', '#472d1a'], tak: '#2c3a30', mark: ['#f3ead8', '#c7802a'], gavl: 0, kant: '#eef3e6' }); skilt(75, 567, 'PACKS'); kasse(13, 683, 13, 11); kasse(14, 672.4, 10, 9); tonne(136, 684, 13, 17);
  townHusTeam(K, { c: ['#a2604a', '#784232', '#3e2018'], tak: '#2c3a30', gavl: 0, kant: '#eef3e6', sk: '#2f5c4a' }); skilt(317, 565, 'TEAM'); royk(357, 515, 100, 20, 0.26); lykt(298, 646, 0);
  for (const [x, w, a] of [[75, 74, 0.75], [276, 40, 0.6], [318, 34, 0.5]]) glow(x, 694, w, '#ffac55', a, 0.26);
  for (const x of [152, 240]) { box(x - 3.4, 664, 6.8, 22, lin(x - 3.4, 0, x + 3.4, 0, [0, '#7a5c44'], [1, '#33241c']), 1.6); pute(x, 665, 9, 4); } line([[152, 672], [176, 677], [197, 678.5], [218, 677], [240, 672]], '#3a2a1c', 1.1); for (let i = 0; i < 7; i++) { const t = (i + 0.5) / 7, x = 152 + 88 * t, y = 672 + Math.sin(t * Math.PI) * 6.5; ell(x, y + 1.6, 1.2, 1.5, '#fff0c0'); glow(x, y + 1.6, 6, '#ffc46a', 0.7); }
  lykt(162, 678, 28); lykt(232, 678, 28); line([[197, 712], [197, 741]], '#4a2e20', 5); line([[195.6, 712], [195.6, 741]], '#8a5c3c', 1.2); skilt(197, 704, 'STUDY'); poly([[189, 723], [205, 723], [197, 732]], '#8a5a36'); pute(197, 743, 30, 6);
  if (V) for (let i = 0; i < 13; i++) { const t = i / 12, x = 214 + 52 * t + (i % 2 ? 2.6 : -2.6), y = 738 - 46 * t; ell(x, y, 2.4 - t, 1.3 - t * 0.5, A('#4a78a6', 0.6)); }
  if (V) for (let i = 0; i < 46; i++) ell(r() * W, 690 + r() * 84, 0.4, 0.4, A('#ffffff', 0.45 + r() * 0.5));
  myk(3, () => ell(338, 735, 38, 5, A('#2c4f80', 0.65)));
  if (V) for (let i = 0; i < 120; i++) { const z = r(), x = r() * W, y = r() * H, q = 0.5 + z * z * 1.2; g.globalAlpha = 0.3 + 0.45 * r(); ell(x, y, q * 0.62, q * 0.62, '#f4fbff'); } g.globalAlpha = 1;
  g.fillStyle = rad(196, 400, 560, [0, 'rgba(0,0,0,0)'], [0.62, 'rgba(2,8,18,.06)'], [1, 'rgba(2,8,18,.64)']); g.fillRect(0, 0, W, H);
}
function townLyktLiv(L) {
  const { dot, r } = L, f1 = v => v.toFixed(1);
  // ildfluer over gresset om våren: de driver rundt og blunker rolig
  if (L.se !== 'winter') for (let i = 0; i < 18; i++) { const x = 60 + r() * 280, y = 300 + r() * 380, p = () => `translate(${f1((r() - 0.5) * 30)}px,${f1((r() - 0.5) * 22)}px)`; dot({ x, y, r: 2.4, soft: 1, c: 'rgba(226,255,150,.95)', blend: 'screen', ease: 'ease-in-out', ms: 6000 + r() * 6000, fase: r(), kf: [{ o: 0, t: 'translate(0px,0px)' }, { o: 0.95, at: 0.2, t: p() }, { o: 0.25, at: 0.45, t: p() }, { o: 0.9, at: 0.7, t: p() }, { o: 0, t: 'translate(0px,0px)' }] }); }
  // lysene i krona: hver lykt blafrer rolig i sin egen takt
  for (const [x, y] of LYKTLYS) dot({ x, y, r: 8, soft: 1, c: 'rgba(255,196,110,.9)', blend: 'screen', ease: 'ease-in-out', ms: 3200 + r() * 3600, fase: r(), kf: [{ o: 0.15 }, { o: 0.85, at: 0.4 + r() * 0.2 }, { o: 0.15 }] });
  townLivRoyk(L, [[74.5, 371, 88, 30, 9600], [357, 519, 104, 20, 10600]]); townLivBod(L);
  townLivStjerner(L, [[24, 122], [108, 96], [300, 84], [366, 130], [338, 262], [20, 250], [372, 300]]); townLivSno(L);
}

/* ---------- Kvelden: modusen, raidet, lyktene ----------
   townMode(): kveldens modus for linja og LEAGUE. Med uka (ukaOn) er det todayMode(), som linja i uka.js; uten er det kampene slik de er i dag (modusvalget). */
function townMode() {
  if (typeof ukaOn === 'function' && ukaOn() && typeof todayMode === 'function') {
    const T = todayMode(), mn = k => typeof ukaMn === 'function' ? ukaMn(k) : MODEN[k] || k;
    const sub = T.done ? tl('Done. Tomorrow: {m}', { m: tl(T.next.n) }) : T.first ? tl('Start here') : T.pick && T.base === 'week' ? tl('Friday: you choose') : T.soon === 'gym' ? tl('Gym Leader opens soon') : T.lock === 'week' && T.wk === 'open' ? tl('The only mode tonight') : '';
    return { n: T.pick ? tl('Your pick') : tl(mn(T.k)), k: T.k, x: T.x, go: T.go, done: !!T.done, shut: !!T.shut, sub, week: T.week, uka: 1 };
  }
  const d = dayKey(), open = !!S.lad.day && S.lad.day === d, shut = open && typeof dayStop === 'function' && !!dayStop();
  const M = S.mode && S.mode.day === S.lad.day ? S.mode : null, ks = M ? M.ks : [], k = ks.find(x => ukaPlay(x)) || ks[0] || '';
  const picks = open && typeof modePicks === 'function' ? modePicks() : 0, done = open && !shut && !picks && ks.length > 0 && !ks.some(x => ukaPlay(x));
  const go = !open ? (S.party.length ? 'bdone' : '') : shut || done ? '' : picks > 0 ? 'mopen' : k && ukaPlay(k) ? UKAGO[k] || '' : '';
  const x = open && k ? smFor(k) : open ? Math.max(...MODES.map(smFor)) : ukaSm(d);
  return { n: k ? tl(MODEN[k] || k) : tl('Battles'), k, x, go, done, shut, sub: done ? tl('Done for tonight') : '', week: null, uka: 0 };
}
/* Raidet: 'raid' (kan tas nå), 'praid' (fra en pakke, ett forsøk), 'later' (i morgen) eller null. Tårnet lyser bare for de to første. */
function townRaid() {
  const pr = nx('praids', () => Array.isArray(S.praid) ? S.praid : []).filter(x => LEG[x.id]); if (pr.length && S.party.length) return { k: 'praid', R: pr[0] };
  const R = S.raid; if (R && !R.hid && LEG[R.id]) return { k: raidOpen() ? 'raid' : 'later', R };
  return null;
}
/* Lyktene: én per hele studietime i dag (todayMin), i rekkefølgen temaet gir. Et kvarter inn i neste time gløder neste lykt svakt (brønnlykta i PLAN.md). */
function townLit(N, min) { const h = Math.max(0, min) / 60; return Array.from({ length: N }, (_, i) => h >= i + 1 ? 1 : h - i >= 0.25 ? 0.35 : 0); }

/* ---------- Panelet: ett navn, én linje, én knapp ----------
   Et trykk på et sted går rett inn (townTap, pakke 1: «Man trenger bare å trykke på husene for å gå inn»). Panelet vises bare når stedet ikke har noe å gå
   inn til nå (knappen er av: Raid «Quiet»/«Tomorrow», kampene «Done»/«Rest», gresset uten møter) eller kampene ikke er åpnet ennå (lock: studietid igjen).
   ic = navnet i icn(), eller 'nav:<fane>' for fanelinjas eget ikon (Team = pota, Dex = rutenettet, som i fanelinja). */
const TOWNIC = { league: 'flag', team: 'nav:lag', packs: 'gift', dex: 'nav:dex', raid: 'spark', study: 'clock', grass: 'grass' };
const townIcn = ic => { const n = String(ic).indexOf('nav:') === 0 && typeof NAV !== 'undefined' ? NAV.find(x => x[0] === ic.slice(4)) : null; return n ? `<svg class="icn" viewBox="0 0 24 24" aria-hidden="true">${n[2]}</svg>` : icn(ic); };
/* Minuttene som står igjen før kampene kan åpnes i kveld (openNeed i league.js), bare før de er åpnet (Go = bdone). */
const townNeed = M => M && M.go === 'bdone' && typeof openNeed === 'function' ? openNeed() : 0;
function townCard(k, st) {
  const M = st.mode;
  if (k === 'league') {
    const need = townNeed(M), ic = typeof UKAIC !== 'undefined' ? UKAIC[M.k] || 'spark' : 'flag';
    if (need > 0) return { ic, t: M.n, l: tl('{n} min more study opens the battles', { n: need }), b: { a: 'twstudy', t: tl('Study more') }, wk: M.week, lock: 1 };
    const b = M.done ? { t: tl('Done'), off: 1 } : M.go ? { a: M.go === 'bdone' ? 'twgo' : M.go, t: M.go === 'mopen' ? tl('Choose') : tl('Go') } : { t: tl('Rest'), off: 1 };
    return { ic, t: M.n, l: M.sub || (M.shut ? tl('No battles tonight') : tl('Coins ×{x} tonight', { x: M.x })), b, wk: M.week };
  }
  if (k === 'raid') {
    const q = st.raid;
    if (!q) return { ic: 'spark', t: tl('Raid'), l: tl('No raid right now'), b: { t: tl('Quiet'), off: 1 } };
    if (q.k === 'praid') return { ic: 'spark', t: tl('Raid'), l: nx('praidTxt', x => x, q.R.by ? tl('From {n} · one attempt', { n: q.R.by }) : tl('From a pack · one attempt'), q.R, 'by'), b: { a: 'praid', d: q.R.k, t: rw(tl('Fight'), tl('Face it')) } };
    const R = q.R, nt = (R.tries || 0) + 1, V = typeof raidShow === 'function' ? raidShow(R) : { n: '' }, who = R.seen && V.n ? V.n : tl('A legendary Pokémon');
    return q.k === 'raid' ? { ic: 'spark', t: tl('Raid'), l: `${who} · ${tl('attempt {n} of {m}', { n: nt, m: raidTries(R) })}`, b: { a: 'raid', t: rw(tl('Fight'), tl('Challenge')) } } : { ic: 'spark', t: tl('Raid'), l: tl('Again tomorrow'), b: { t: tl('Tomorrow'), off: 1 } };
  }
  /* TEAM går alltid til laget (U.lag = 'lag'), og PACKS til pakkene (U.shop = 'packs'): twtab, ikke det fanen sist viste (pakke 1). */
  if (k === 'team') { const ev = S.party.map(monBy).filter(m => m && typeof evoOpts === 'function' && evoOpts(m).some(x => x.ok)).length;
    return { ic: TOWNIC.team, t: tl('Team'), l: ev ? tl('{n} ready to evolve', { n: ev }) : tl('{n} in the team · {m} in all', { n: S.party.length, m: nb(S.mons.length) }), b: { a: 'twtab', d: 'lag', t: tl('Open') } }; }
  if (k === 'packs') { const n = typeof myPacksN === 'function' ? myPacksN() : 0, shop = !(typeof jOn === 'function' && jOn() && !has('shop'));
    return n ? { ic: 'gift', t: tl('Packs'), l: n === 1 ? tl('1 pack to open') : tl('{n} packs to open', { n }), b: { a: 'claim', t: tl('Open') } } : shop ? { ic: 'gift', t: tl('Packs'), l: tl('The shop · {c} coins', { c: nb(S.coins) }), b: { a: 'twtab', d: 'butikk', t: tl('Shop') } } : { ic: 'gift', t: tl('Packs'), l: tl('The shop opens soon'), b: { t: tl('Soon'), off: 1 } }; }
  if (k === 'dex') { const c = Object.keys(S.caught || {}).length, s = Object.keys(S.seen || {}).length; return { ic: TOWNIC.dex, t: tl('Dex'), l: tl('{c} caught · {s} seen', { c: nb(c), s: nb(Math.max(c, s)) }), b: { a: 'twtab', d: 'dex', t: tl('Open') } }; }
  /* GRESSET: møtene fra øktene venter her, og ett trykk går rett i enga (hunt). Uten møter sier panelet hvordan de kommer. */
  if (k === 'grass') { const np = (S.pend || []).length;
    return np ? { ic: 'grass', t: tl('Grass'), l: np === 1 ? tl('1 wild Pokémon waiting') : tl('{n} wild Pokémon waiting', { n: np }), b: { a: 'hunt', t: tl('Catch') } } : { ic: 'grass', t: tl('Grass'), l: tl('Quiet · 1 wild Pokémon per 20 min of study'), b: { t: tl('Quiet'), off: 1 } }; }
  /* STUDY gir alltid «Study more» (pakke 1: før var det bare «Catch» så lenge noe ventet i gresset, og da fantes ingen vei til en ny økt). */
  return { ic: 'clock', t: tl('Study'), l: tl('{a} of {b} today', { a: hm(todayMin()), b: hm(S.cap) }), b: { a: 'twstudy', t: tl('Study more') } };
}
const TOWNDAY = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];   /* to bokstaver, så uka får plass i panelet på 320 px */
const townEsc = s => typeof esc === 'function' ? esc(s) : String(s);
function townPanelHtml(k, st) {
  const c = townCard(k, st), b = c.b;
  const wk = c.wk ? `<div class="tw-wk">${c.wk.map(w => `<em class="${w.on ? 'on' : ''}${w.past ? ' past' : ''}" aria-label="${tl(UKADAY[w.dow])}: ${townEsc(tl(w.soon ? 'Gym Leader' : w.n))}"><span>${tl(TOWNDAY[w.dow])}</span>${icn(UKAIC[w.k] || 'spark')}</em>`).join('')}</div>` : '';
  const RM = TOWNROOMS[k]; if (RM && b.a && !b.off && !c.lock) { b.a = 'twroom'; b.d = k; if (RM.btn) b.t = RM.btn; if (RM.line) { const l = RM.line(st); if (l) c.l = l; } }
  return `<span class="tw-pic${k === 'league' && !st.mode.done && !c.lock ? ' tn' : k === 'grass' && !b.off ? ' gr' : ''}">${townIcn(c.ic)}</span><span class="tw-ptx"><b>${townEsc(c.t)}</b><span>${townEsc(c.l)}</span></span>${wk}`
    + `<button type="button" class="tw-pbtn"${b.a ? ` data-a="${b.a}"` : ''}${b.d != null ? ` data-k="${b.d}"` : ''}${b.off ? ' disabled' : ''}>${townEsc(b.t)}</button>`;
}
/* Linja nederst: kveldens modus, gangeren og «Go» (som ukaLine, i byens drakt). Navnet viser uka (med uka) eller LEAGUE-panelet.
   Før kampene kan åpnes (openNeed), står «{n} min left» avslått der «Go» står (pakke 1: før så «Go» klar ut og ga bare en toast). Gangeren åpner hjelpen om bonusen. */
/* Kampene fra i går står åpne (dayOld, ikke ferdige), og byen viser dem (todayMode tar den dagen): linja og lappen sier «LAST NIGHT» i stedet for «TONIGHT». */
const townOldQ = () => typeof dayOld === 'function' && dayOld() && typeof dayDone === 'function' && !dayDone() && (typeof oldtOn !== 'function' || oldtOn());
/* LAPPEN OVER LINJA (smooth 15.12): det som står åpent i kveld uten et eget sted i byen, ett om gangen. «Keep one of your rentals» (Nightfall-premien, S.fac.keep:
   før sto den bare på seierskortet og ble skrevet over av neste akt), så ekspedisjonen fra fredag som står åpen lørdag ved siden av Nightfall (før fantes ingen vei
   dit fra byen). localStorage fokusdex.twxt = '0' gir det gamle (ingen lapp). */
function townXtraHtml(st) {
  try { if (localStorage.getItem('fokusdex.twxt') === '0') return ''; } catch (_) {}
  /* ul2 (Jazz 19.12: «Fritt valg bare i kveld», for alle): fram til midnatt står de tre modusene her som tre knapper (en premie som venter, står først). */
  if (!(S.fac && S.fac.keep && S.fac.keep.length) && typeof unlOn === 'function' && unlOn() && S.lad && S.lad.day && !(typeof dayStop === 'function' && dayStop())) { const h = townUl3(); if (h) return h; }
  if (S.fac && S.fac.keep && S.fac.keep.length) return `<button type="button" class="tw-xb" data-a="fkeeps">${icn('gift')}<b>${tl('Keep one of your rentals')}</b></button>`;
  const M = st.mode, T = typeof todayMode === 'function' && M.uka ? todayMode() : null, ks = S.mode && S.mode.day === S.lad.day ? S.mode.ks : [];
  /* gdrun1: et Gym-forsvar fra denne kampdagen som ikke er over, kan spilles ferdig selv om Gym ikke er kveldens modus (runOn i league.js). Etter midnatt viser byen neste dags modus (todayMode), som kan være Gym
     uten å være åpen ennå: knappen står til Gym-dagen selv er åpnet. */
  /* gdul1: på lørdagens kampdag står Gym åpent også uten et løp (gdUl), med forsøkene som er igjen. */
  if (typeof runOn === 'function' && (runOn('gym') || (typeof gdUl === 'function' && gdUl()) || (typeof gdJz === 'function' && gdJz())) && !(T && T.open && T.k === 'gym') && typeof gdOpen === 'function' && gdOpen()) { const Rg = S.gd && S.gd.run, nl = typeof gdLeft === 'function' ? gdLeft() : 1;
    return `<button type="button" class="tw-xb tw-lg4" data-a="gymgo">${icn(typeof UKAIC !== 'undefined' && UKAIC.gym || 'spark')}<b>${Rg ? tl('Continue your Gym defense') : tl('Gym Leader is open too')}</b><i>${Rg ? tl('Battle {n}', { n: Rg.k }) : nl === 1 ? tl('1 try left today') : tl('{n} tries left today', { n: nl })}</i></button>`; }
  if (T && T.open && T.k !== 'week' && ks.includes('week') && typeof ukaPlay === 'function' && ukaPlay('week')) return `<button type="button" class="tw-xb" data-a="wkisle">${icn('globe')}<b>${tl('The Expedition is still open')}</b></button>`;
  if (T && T.open && T.k !== 'league' && typeof lg4On === 'function' && lg4On() && typeof ladderOpen === 'function' && ladderOpen()) { const n = Math.max(0, ladLives() - ladFails());   /* lg4 */
    return `<button type="button" class="tw-xb tw-lg4" data-a="bpre">${icn('flag')}<b>${tl('Trainer League is open too')}</b><i>${typeof unlOn === 'function' && unlOn() ? tl('Unlimited tries until midnight') : n === 1 ? tl('1 try left today') : tl('{n} tries left today', { n })}</i></button>`; }
  /* Dagens event (huben 15.12: på eventdagen tok eventkortet plassen til byen): i eventets farger, og et trykk viser hva det gjør (evinfo). twev = '0': ingen. */
  const E = typeof evNow === 'function' && twevOn() ? evNow() : null, I = E && typeof evInfo === 'function' ? evInfo(E) : null;
  if (I) return `<button type="button" class="tw-xb tw-ev" data-a="evinfo" style="--ec:${I.c};--ec2:${I.c2 || I.c}" aria-label="${townEsc(tl('Special event'))}: ${townEsc(I.n)}"><span class="tw-evi" aria-hidden="true">${I.ic}</span><b>${townEsc(I.n)}</b><i>${townEsc(I.s)}</i></button>`;
  return '';
}
/* ul2: de tre modusene som tre knapper, dagens i ukeplanen markert (bonusen), og en som ikke kan spilles nå (ferdig, låst av et løp), er avslått. */
const TWUL = { league: 'League', factory: 'Nightfall', gym: 'Gym' };   /* «Gym Leader» fikk ikke plass på 390 px */
function townUl3() {
  const T = typeof todayMode === 'function' ? todayMode() : null, ks = ['league', 'factory'].concat(typeof ukaGym === 'function' && ukaGym() ? ['gym'] : []);
  const b = ks.map(k => { const ok = typeof ukaPlay === 'function' && ukaPlay(k), on = !!T && T.k === k;
    return `<button type="button" class="tw-ulb${on ? ' on' : ''}" data-a="${UKAGO[k]}"${ok ? '' : ' disabled'} aria-label="${townEsc(tl(TWUL[k]))}${on ? ' · ' + townEsc(tl('bonus today')) : ''}">${icn(UKAIC[k] || 'spark')}<b>${townEsc(tl(TWUL[k]))}</b></button>`; }).join('');
  return `<div class="tw-ul3" role="group" aria-label="${townEsc(tl('Free choice until midnight'))}"><div class="tw-ulr">${b}</div><i>${townEsc(tl('Free choice and unlimited tries until midnight'))}</i></div>`;
}
/* EVENTDAGEN (samlingen, huben 15.12): `.wrap.evpage>*{position:relative}` i style.css tok `position:fixed` fra byen, så på 390 × 844 ble den for liten
   (TWN.ok = 0) og den gamle lista kom i stedet. Med klassen twev på <html> står byen som andre dager (town.css), og eventet står i lappen over linja.
   Leses når siden lastes. localStorage fokusdex.twev = '0' gir det gamle. */
const twevOn = () => { try { return localStorage.getItem('fokusdex.twev') !== '0'; } catch (_) { return true; } };
try { if (typeof document !== 'undefined' && document.documentElement && twevOn()) document.documentElement.classList.add('twev'); } catch (_) {}
function townLineHtml(st) {
  const M = st.mode, need = townNeed(M);
  const right = M.done ? `<span class="tw-ok" role="img" aria-label="${tl('Done')}">${icn('check')}</span>` : need > 0 ? `<button type="button" class="tw-go" disabled>${tl('{n} min left', { n: need })}</button>` : M.go ? `<button type="button" class="tw-go" data-a="${M.go === 'bdone' ? 'twgo' : M.go}">${M.go === 'mopen' ? tl('Choose') : tl('Go')}</button>` : '';
  const old = townOldQ();
  return `<button type="button" class="tw-ln" data-a="${M.uka ? 'ukweek' : 'twpl'}" data-k="league" aria-label="${old ? tl('Last night') : tl('Tonight')}: ${townEsc(M.n)}"><span class="tw-ic">${icn(typeof UKAIC !== 'undefined' ? UKAIC[M.k] || 'spark' : 'flag')}</span><span class="tw-tx"><small>${old ? tl('LAST NIGHT') : tl('TONIGHT')}</small><b>${townEsc(M.n)}</b>${M.sub ? `<i>${townEsc(M.sub)}</i>` : ''}</span></button>${M.done || M.shut ? '' : `<button type="button" class="tw-x" data-a="help" data-k="bonus" aria-label="${tl('Coins ×{x} tonight', { x: M.x })}: ${tl('The battle bonus')}">×${M.x}</button>`}${right}`;
}

/* ---------- Motoren ---------- */
const TWN = { cpu: 0, still: 0, el: null, sc: null, cv: null, lts: null, liv: null, fx: null, fxg: null, base: null, key: '', th: null, se: '', k: 1, dx: 0, dy: 0, S: 1, dpr: 1, raf: 0, st: null, sel: '', hl: 0, spr: {}, lit: [], paintMs: 0, fr: [], cost: [], dbg: 0, ok: 1, lay: '', room: '', flk: '' };
try { TWN.dbg = typeof location !== 'undefined' && /[?&]debug=1(&|$)/.test(location.search || '') ? 1 : 0; TWN.meas = TWN.dbg; TWN.cpu = /[?&]towncpu=1(&|$)/.test(location.search || '') ? 1 : 0; } catch (_) {}   /* towncpu=1: lerretene på CPU (verste tilfelle i målingen) */
/* Byen er det eneste navet om kvelden (Jazz 15.12: «etter trykke på done for today så teleporteres man til nattbyen. Ikke noe todeling»): møter i gresset
   fanges fra STUDY, og nyhetene kommer som et ark over byen. Bare sandkassa, klokkekortet og en skjerm som er for lav til å lese, får den gamle stabelen. */
function townBase() { return townOn() && typeof S !== 'undefined' && !!S && !!S.started && townPref().ev !== 'list' && !(typeof SBX !== 'undefined' && SBX) && !!S.party.length && !(typeof jOn === 'function' && jOn() && !has('battles')); }
function townShow() {
  if (!townBase() || U.tab !== 'fokus' || U.tstudy || !TWN.ok || !dayOpenQ()) return false;
  return !(typeof clockLock === 'function' && clockLock());
}
/* Studieskjermen med byen på: bare måleren (Jazz 15.12: «studietiden va kun studiemåleren slik som i dag»): før «Done for today», og når STUDY i byen tar deg
   dit (U.tstudy, «Back to town» nederst). Raidet, pakkene og kampene står i byen. List i Appearance gir alt som før. */
function townStudy(open) { if (!townOn() || typeof S === 'undefined' || !S || !S.started || townPref().ev === 'list') return false; return !open || (!!U.tstudy && townBase()); }
/* Tilstanden byen tegner: modusen, raidet, lyktene. Kalles ved hver tegning. raidCard og praidCards kalles for det de gjør i bakgrunnen (henter artens 3D-filer,
   som stabelen gjør), og modeSt skriver dagens regel inn i S.mode som før. */
function townState() {
  try { if (typeof modeSt === 'function' && S.lad && S.lad.day) modeSt(); } catch (_) {}
  try { if (typeof raidCard === 'function') raidCard(); if (typeof praidCards === 'function') praidCards(); } catch (_) {}
  const th = TOWNT[townPref().th] || TOWNT.havna, mode = townMode(), raid = townRaid();
  return { th, mode, raid, raidOn: !!raid && raid.k !== 'later', tonight: !mode.done && !mode.shut, lit: townLit(th.lamps.length, todayMin()) };
}
function townBuild() {
  const el = document.createElement('div'); el.className = 'town'; el.dataset.a = 'twx'; el.setAttribute('role', 'region'); el.setAttribute('aria-label', tl('Town'));
  el.innerHTML = `<div class="tw-sc"><canvas class="tw-cv" aria-hidden="true"></canvas><div class="tw-lts" aria-hidden="true"></div><div class="tw-liv" aria-hidden="true"></div><canvas class="tw-fx" aria-hidden="true" hidden></canvas><div class="tw-gr" aria-hidden="true"></div><span class="tw-pt" data-a="twpl" data-k="team" aria-hidden="true"></span><div class="tw-pls"></div><button type="button" class="tw-lapp" data-a="twpl" data-k="league" hidden>${icn('flame')}<b>${tl('Tonight')}</b></button></div>`
    + `<div class="tw-hud"><div class="tw-panel" data-a="twnop" aria-live="polite"></div><div class="tw-line"></div><div class="tw-xt"></div></div>${TWN.dbg ? '<div class="tw-dbg" aria-hidden="true"></div>' : ''}`;
  TWN.el = el; TWN.sc = el.querySelector('.tw-sc'); TWN.cv = el.querySelector('.tw-cv'); TWN.lts = el.querySelector('.tw-lts'); TWN.fx = el.querySelector('.tw-fx'); TWN.liv = el.querySelector('.tw-liv');
}
/* Mot DOM-en etter render: roten flyttes inn i plassholderen (samme lerret, ingen ny maling), tilstanden leses, oppsettet regnes, og lysene settes. */
function townMount() {
  const h = document.getElementById('twh'); if (!h) return;
  if (!TWN.el) townBuild();
  h.replaceWith(TWN.el);
  /* Kom vi fra noe annet enn byen (en fane, studieskjermen)? Da står ingen panel fra sist (pakke 1), og kameraet går ut fra stedet du var i (townCamOut),
     bortsett fra etter teleporten (Done), som har sin egen ankomst. */
  const away = !TWN.pv, tp = TWN.tpx; TWN.tpx = 0; if (away) TWN.sel = '';
  const nav = document.getElementById('nav'); if (nav) nav.hidden = true;
  const st = TWN.st = townState(), th = st.th, se = townSe();
  TWN.el.dataset.th = townPref().th; TWN.el.dataset.se = se; TWN.el.style.setProperty('--twa', th.edge[0]); TWN.el.style.setProperty('--twb', th.edge[1]);
  // stedene: knappene over husene, med navnet for skjermlesere
  const np = (S.pend || []).length, names = { league: st.mode.n, team: tl('Team'), packs: tl('Packs'), dex: tl('Dex'), raid: tl('Raid'), study: tl('Study'), grass: np ? `${tl('Grass')}: ${np === 1 ? tl('1 wild Pokémon waiting') : tl('{n} wild Pokémon waiting', { n: np })}` : tl('Grass') };
  TWN.el.querySelector('.tw-pls').innerHTML = Object.entries(th.places).map(([k, p]) => p.r.map((q, i) => `<button type="button" class="tw-pl" data-a="twpl" data-k="${k}"${i ? ' aria-hidden="true" tabindex="-1"' : ` aria-label="${townEsc(k === 'league' ? `${tl('Arena')}: ${names[k]}` : names[k])}"`} style="left:${q[0]}px;top:${q[1]}px;width:${q[2] - q[0]}px;height:${q[3] - q[1]}px"></button>`).join('')).join('');
  /* «Tonight: Nightfall»: lappen sier kveldens modus (pakke 1), og står dempet til kampene kan åpnes (openNeed). */
  const lp = TWN.el.querySelector('.tw-lapp'), L = th.places.league.lapp, lt = `${townOldQ() ? tl('Last night') : tl('Tonight')}: ${st.mode.n}`; lp.hidden = !st.tonight; lp.style.left = L[0] + 'px'; lp.style.top = L[1] + 'px';
  if (lp.lastChild.textContent !== lt) lp.lastChild.textContent = lt; lp.classList.toggle('lock', townNeed(st.mode) > 0);
  townGrass(st);
  // partneren står på kaia (appens egen sprite, mykt skalert)
  const p = partner(), pt = TWN.el.querySelector('.tw-pt'), [px, py, pw] = th.partner;
  if (p) { const key = `${p.id}|${p.sh}|${p.mega}`; if (pt.dataset.p !== key) { pt.dataset.p = key; pt.innerHTML = spr(p.id, { ani: 1, sh: p.sh, mega: p.mega, s: pw + 'px' }); } pt.style.left = (px - pw / 2) + 'px'; pt.style.top = (py - pw) + 'px'; pt.style.width = pt.style.height = pw + 'px'; pt.hidden = false; } else pt.hidden = true;
  TWN.el.querySelector('.tw-line').innerHTML = townLineHtml(st);
  { const x = TWN.el.querySelector('.tw-xt'), h = townXtraHtml(st); if (x && x.innerHTML !== h) x.innerHTML = h; }
  if (TWN.sel) townSel(TWN.sel, 1); else townPanel('');
  townLayout();
  if (away && !tp && TWN.ok) townCamOut(TWN.lt ? TOWNTABPL[TWN.lt] || '' : TWN.from || '');   /* fanen du var i sist, ellers stedet du gikk inn i (et rom) */
  TWN.from = ''; TWN.lt = '';
  townLights(); townGo(); townNews();
}
/* GRESSET i byen (pakke 1): tuer, et skilt og tallet som venter (engPeek), som et DOM-lag i byens du over bildet, så ingenting males. Tuene rasler så lenge
   noe venter, og tallet står i en grønn lapp ved skiltet; uten møter står tuene stille og dempet. Plassen er th.places.grass (sign = midten av skiltet). */
const TOWNTUER = [[16, 747, 1.3], [35, 734, 1.1], [54, 753, 1.4], [74, 739, 1.2], [92, 755, 1.25], [96, 737, 0.95]];
function townGrass(st) {
  const g = TWN.el && TWN.el.querySelector('.tw-gr'), p = st && st.th.places.grass; if (!g) return;
  if (!p) { g.hidden = true; return; } g.hidden = false;
  const pk = typeof engPeek === 'function' ? engPeek() : { n: (S.pend || []).length, sh: 0 }, n = pk.n || 0, [sx, sy] = p.sign;
  if (g.dataset.at !== `${sx},${sy}`) { g.dataset.at = `${sx},${sy}`;
    g.innerHTML = TOWNTUER.map(([x, y, s], i) => `<i class="tw-tue" style="left:${x}px;top:${y}px;--s:${s};--d:-${(i * 0.37 % 1.2).toFixed(2)}s"><b></b><b></b><b></b></i>`).join('')
      + `<i class="tw-gpost" style="left:${sx}px;top:${sy + 9}px"></i><span class="tw-skilt" style="left:${sx}px;top:${sy}px">GRASS</span><span class="tw-gn" style="left:${sx + 24}px;top:${sy - 25}px">${icn('grass')}<b></b></span>`; }
  g.classList.toggle('on', n > 0); g.classList.toggle('sh', !!pk.sh); g.querySelector('.tw-gn b').textContent = n ? nb(n) : '';
}
/* Ankomsten etter Done: gresset rasler én gang (sfx.rustle), og tuene med, når noe venter der. */
function townRustle() {
  const g = TWN.el && TWN.el.querySelector('.tw-gr'); if (!g || !(S.pend || []).length) return;
  townSnd('gress');
  g.classList.remove('ras'); void g.offsetWidth; g.classList.add('ras'); setTimeout(() => g.classList.remove('ras'), 1300);
}
/* Oppsettet: byen fyller bredden (telefon) eller høyden (bredt vindu), og flyttes så teksten (th.keep, lappen og skiltene) står mellom toppstripa og det høyeste
   panelet nederst, med 6 px luft. Blir byen for liten til å lese (under 0,8), vises stabelen i stedet (townShow, ved neste tegning). */
function townLayout() {
  const el = TWN.el; if (!el || !el.isConnected) return;
  const th = TWN.st.th, vw = el.clientWidth || innerWidth, vh = el.clientHeight || innerHeight, dpr = Math.min(3, devicePixelRatio || 1);
  const top = document.querySelector('.wrap>.top'), tb = top ? top.getBoundingClientRect().bottom : 70, line = el.querySelector('.tw-line').getBoundingClientRect(), bb = line.top - TOWNPH + line.height;
  const wide = vw > 520; let k = wide ? Math.min(vh / 844, vw / 390) : vw / 390;
  const [y0, y1] = th.keep, room = bb - tb - 12; if ((y1 - y0) * k > room) k = room / (y1 - y0);
  let dy = wide ? (vh - 844 * k) / 2 : 0; if (y1 * k + dy > bb - 6) dy = bb - 6 - y1 * k; if (y0 * k + dy < tb + 6) dy = tb + 6 - y0 * k;
  const dx = (vw - 390 * k) / 2, S = Math.round(k * dpr * 100) / 100;
  if (k < 0.8) { TWN.ok = 0; setTimeout(() => { if (typeof render === 'function') render(); }, 0); return; }   /* for lavt til å lese: stabelen (resize slår byen på igjen) */
  TWN.k = k; TWN.dx = dx; TWN.dy = dy; TWN.dpr = dpr; TWN.lay = `${Math.round(vw)}x${Math.round(vh)} k${k.toFixed(3)} dy${Math.round(dy)}`;
  if (!TWN.room) TWN.el.classList.remove('tw-in', 'tw-cam'); TWN.sc.style.transition = ''; TWN.sc.style.opacity = ''; TWN.sc.style.transform = townCam(TWN.room ? TOWNZ : 1);   /* et rom står: byen blir stående inne, under flaten */
  const key = `${townPref().th}|${townSe()}|${S}`;
  if (TWN.key !== key) { TWN.key = key; TWN.S = S; TWN.base = null; TWN.cv.classList.remove('on'); TWN.lts.innerHTML = ''; TWN.liv.innerHTML = ''; clearTimeout(TWN.pt); TWN.pt = setTimeout(townPaint, 30); }   /* males etter at siden er vist: toppstripa og linja kommer først */
  if (TWN.room) townFlate();   /* et nytt oppsett mens et rom står (dreid skjerm): flaten følger */
}
/* Bildet males én gang per tema, årstid og størrelse (S lerretspiksler per du), rett i lerretet som vises. Så males lysene som egne små lag (townLights). */
function townPaint() {
  if (!TWN.el || !TWN.st) return;
  const th = TWN.st.th, se = townSe(), S = TWN.S, t0 = performance.now(), cv = TWN.cv, vin = se === 'winter';
  const K = townKit(cv, S, { seed: th.seeds[0], nseed: th.seeds[1], vinter: vin }); K.liv = !!(th.life && th.life[se]);
  (th.paint[se] || th.paint.winter)(K); K.done(); TWN.base = cv; TWN.lamps = K.lamps;
  if (TWN.meas) { const f = document.createElement('canvas'); f.width = f.height = 1; const x = f.getContext('2d'); x.drawImage(cv, 0, 0, 1, 1); x.getImageData(0, 0, 1, 1); }   /* ?debug=1: vent til bildet faktisk er rastret, så tiden er ærlig */
  TWN.paintMs = Math.round(performance.now() - t0);
  // lysene: glasset og gløden i lykta, kveldens lys, raidtårnet tent (fast del og glød), malt med de samme klossene
  const sp = (box, f) => { const c = document.createElement('canvas'), Q = townKit(c, S, { box, seed: th.seeds[0], nseed: th.seeds[1], vinter: vin }); f(Q); Q.done(); return { c, x: box[0], y: box[1] }; };
  const G = th.places.league.glow, gb = [Math.min(...G.map(q => q[0] - q[2])), Math.min(...G.map(q => q[1] - q[2])), Math.max(...G.map(q => q[0] + q[2])), Math.max(...G.map(q => q[1] + q[2]))];
  TWN.spr = { glass: sp([-6, -6, 6, 8], Q => Q.lyktLys(0, 0, 'glass')), halo: sp([-36, -36, 36, 38], Q => Q.lyktLys(0, 0, 'halo')), pool: sp([-30, -9, 30, 9], Q => Q.glow(0, 0, 30, '#ffb55c', 0.55, 0.28)), tn: sp(gb, Q => G.forEach(([x, y, R, c, a]) => Q.glow(x, y, R, c, a))),
    raid: sp(th.raid.box, Q => (th.raidOn || townRaidOn)(Q, 'fast')), raidg: sp(th.raid.box, Q => (th.raidOn || townRaidOn)(Q, 'glod')) };
  townLightsBuild(); townLights(); townLifeBuild();
  cv.classList.add('on');
  if (TWN.room) townFlate();
}
/* Lysene som lever, som egne lag over bildet: glasset og gløden i hver lykt, kveldens lys, raidtårnet tent og markeringen. De pulserer med Web Animations
   (opasitet, på GPU-en): ingen tegning per bilde, og ingen blink (2,3–4,8 s, høyst 12 % ned). Gløden legges på med 'screen', som glow() i klossene. */
function townLightsBuild() {
  const th = TWN.st.th, S = TWN.S, sp = TWN.spr, L = TWN.lts; L.innerHTML = '';
  const cl = (s, cls, x, y) => { const c = document.createElement('canvas'); c.width = s.c.width; c.height = s.c.height; c.getContext('2d').drawImage(s.c, 0, 0); c.className = 'tw-lt ' + cls; Object.assign(c.style, { left: (x + s.x) + 'px', top: (y + s.y) + 'px', width: s.c.width / S + 'px', height: s.c.height / S + 'px' }); L.append(c); return c; };
  cl(sp.tn, 'tw-tn', 0, 0);
  th.lamps.forEach(([x, y, h]) => { cl(sp.halo, 'tw-halo', x, y); cl(sp.glass, 'tw-glass', x, y); const p = cl(sp.pool, 'tw-pool', x, y + 9 + (h || 0)); if (!h) p.hidden = true; });   /* lyset på bakken under lykter som står på en stolpe */
  cl(sp.raidg, 'tw-raidg', 0, 0); cl(sp.raid, 'tw-raid', 0, 0);
  const s = document.createElement('i'); s.className = 'tw-lt tw-selg'; L.append(s);
}
/* townAnim(e, a, kf, ms, fase): lyset e står på a og pulserer etter kf (ganger a) i ms; et nytt nivå tones inn eller ut på 0,9 s (en lykt som tennes, tårnet som lyser). */
const townAnim = (e, a, kf, ms, fase = 0) => {
  if (!e) return; const from = e.style.opacity === '' ? a : +e.style.opacity; if (e._tw && e._tw.a === a) return;
  if (e._tw) e._tw.cancel(); e.style.opacity = a; e._tw = null; if (!e.animate || TWN.still) return;
  const fade = Math.abs(from - a) > 0.02 ? 900 : 0; if (fade) e.animate([{ opacity: from }, { opacity: kf ? Math.min(1, a * kf[0]) : a }], { duration: fade, easing: 'ease-out' });
  if (a > 0.003 && kf) { e._tw = e.animate(kf.map(f => ({ opacity: Math.min(1, a * f) })), { duration: ms, iterations: Infinity, easing: 'ease-in-out', delay: fade, iterationStart: fase }); e._tw.a = a; }
};
function townLights() {
  const st = TWN.st, L = TWN.lts; if (!L || !L.firstChild || !st) return;
  if (TWN.intro) { TWN.intro = 0; return townIntro(); }
  townAnim(L.querySelector('.tw-tn'), st.tonight ? 1 : 0, [0.82, 1, 0.82], 4200);
  const ha = L.querySelectorAll('.tw-halo'), gl = L.querySelectorAll('.tw-glass'), po = L.querySelectorAll('.tw-pool');
  st.lit.forEach((a, i) => { townAnim(ha[i], a, [1, 0.9, 0.97, 0.88, 1], 2300 + (i * 370) % 900, (i * 0.37) % 1); townAnim(gl[i], a); townAnim(po[i], a, [1, 0.9, 0.97, 0.88, 1], 2300 + (i * 370) % 900, (i * 0.37) % 1); });
  townAnim(L.querySelector('.tw-raidg'), st.raidOn ? 1 : 0, [0.86, 1, 0.86], 4800); townAnim(L.querySelector('.tw-raid'), st.raidOn ? 1 : 0);
  townSelGlow();
}
function townSelGlow() {
  const s = TWN.lts && TWN.lts.querySelector('.tw-selg'), p = TWN.sel && TWN.st && TWN.st.th.places[TWN.sel]; if (!s) return;
  if (p) { s.style.left = (p.c[0] - 70) + 'px'; s.style.top = (p.c[1] - 56) + 'px'; }
  townAnim(s, p ? 0.32 : 0, [0.8, 1, 0.8], 2600);
}
/* Livet i byen (th.life[årstid](L)): små lag over bildet som beveger seg med Web Animations, bare transform og opacity (på GPU-en), så ingenting tegnes per
   bilde: røyk, frostrøyk, fyrlyset som feier, reflekser, snø. L.spr(box, paint, q) maler et lite lag med klossene (q = oppløsningen i forhold til bildet; myke
   ting trenger lite), L.add(lag, { x, y, blend, org, kf, ms, fase, ease }) legger det ut og lar det gå (kf: [{ t: transform, o: opacity, at, e: easing til neste }]), og L.dot er
   en rund prikk uten lerret (snø, stjerner). calm() og TWN.still: lagene står stille i den posen fasen gir. */
function townLifeBuild() {
  const host = TWN.liv, st = TWN.st; if (!host || !st) return; host.innerHTML = '';
  const th = st.th, se = townSe(), S = TWN.S, f = th.life && th.life[se]; if (!f) return;
  const still = !!TWN.still || (typeof calm === 'function' && !!calm());
  const run = (e, o) => {
    const k0 = o.kf && o.kf[0]; if (k0) { e.style.opacity = k0.o == null ? 1 : k0.o; if (k0.t) e.style.transform = k0.t; } else if (o.op != null) e.style.opacity = o.op;
    if (!o.kf || !e.animate) return;
    const a = e.animate(o.kf.map(k => Object.assign({ opacity: k.o == null ? 1 : k.o }, k.t ? { transform: k.t } : {}, k.at == null ? {} : { offset: k.at }, k.e ? { easing: k.e } : {})), { duration: o.ms || 4000, iterations: Infinity, iterationStart: o.fase || 0, easing: o.ease || 'linear' });
    if (still) a.pause();
  };
  const L = { S, se, st, th, r: townRng(th.seeds[0] + '-liv'), n: townNoise(th.seeds[1]),
    spr(box, paint, q = 1) { const c = document.createElement('canvas'), Q = townKit(c, Math.max(0.2, S * q), { box, seed: th.seeds[0], nseed: th.seeds[1], vinter: se === 'winter' }); paint(Q); Q.done(); return { c, x: box[0], y: box[1], w: box[2] - box[0], h: box[3] - box[1], n: 0 }; },
    add(s, o = {}) {
      let c = s.c; if (s.n++) { c = document.createElement('canvas'); c.width = s.c.width; c.height = s.c.height; c.getContext('2d').drawImage(s.c, 0, 0); }
      c.className = 'tw-lv'; const cs = c.style; cs.left = (o.x == null ? s.x : o.x) + 'px'; cs.top = (o.y == null ? s.y : o.y) + 'px'; cs.width = s.w + 'px'; cs.height = s.h + 'px';
      if (o.blend) cs.mixBlendMode = o.blend; if (o.org) cs.transformOrigin = `${o.org[0]}px ${o.org[1]}px`; host.append(c); run(c, o); return c;
    },
    dot(o) {
      const e = document.createElement('i'); e.className = 'tw-lv'; const cs = e.style; cs.left = (o.x - o.r) + 'px'; cs.top = (o.y - o.r) + 'px'; cs.width = cs.height = (o.r * 2) + 'px'; cs.borderRadius = '50%';
      cs.background = o.soft ? `radial-gradient(closest-side,${o.c || '#f4f9ff'},rgba(244,249,255,0))` : (o.c || '#f4f9ff'); if (o.blend) cs.mixBlendMode = o.blend; host.append(e); run(e, o); return e;
    } };
  f(L);
}
/* Temaets eget liv (th.live(g, t, st)): et lerret over bildet som tømmes og tegnes hvert bilde, bare når temaet har det (th.liveBlend = CSS-blandingen,
   'normal' eller 'screen'). Uten live går ingen løkke, bortsett fra tellingen med ?debug=1. */
function townFrame(now) {
  TWN.raf = 0;
  const el = TWN.el, ov = document.getElementById('ov'), st = TWN.st;
  if (!el || !el.isConnected || document.hidden || (ov && !ov.hidden) || !st || TWN.room) return;   /* et rom står over byen: ingenting tegnes under flaten */
  const th = st.th, t0 = performance.now();
  if (th.live && TWN.base) {
    const fx = TWN.fx, S = TWN.S; if (fx.width !== TWN.cv.width || fx.height !== TWN.cv.height) { fx.width = TWN.cv.width; fx.height = TWN.cv.height; }
    fx.hidden = false; fx.style.mixBlendMode = th.liveBlend || 'normal'; const g = TWN.fxg || (TWN.fxg = fx.getContext('2d'));
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, fx.width, fx.height); g.setTransform(S, 0, 0, S, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; th.live(g, now / 1000, st);
  } else if (TWN.fx) TWN.fx.hidden = true;
  const ms = performance.now() - t0;
  if (TWN.meas) { TWN.fr.push(now); TWN.cost.push(ms); if (TWN.fr.length > 240) { TWN.fr.shift(); TWN.cost.shift(); } if (TWN.dbg && TWN.fr.length % 15 === 0) townDbg(); }
  if (th.live || TWN.meas) TWN.raf = requestAnimationFrame(townFrame);
}
const townGo = () => { if (!TWN.raf && TWN.el && TWN.el.isConnected) TWN.raf = requestAnimationFrame(townFrame); };
/* Målingene (?debug=1, og TOWN.stats() for pw/fps_town.js): bilder per sekund over de siste 4 s, tiden løkka bruker per bilde, lerretene og malingen. */
function townStats() {
  const f = TWN.fr, n = f.length, dt = n > 1 ? (f[n - 1] - f[0]) / (n - 1) : 0, c = [...TWN.cost].sort((a, b) => a - b), cv = TWN.cv;
  const lts = TWN.el ? [...TWN.el.querySelectorAll('.tw-lts canvas, .tw-liv canvas')].reduce((s, e) => s + e.width * e.height, 0) : 0, fx = TWN.fx && !TWN.fx.hidden ? TWN.fx.width * TWN.fx.height : 0;
  return { fps: dt ? Math.round(10000 / dt) / 10 : 0, ms: c.length ? Math.round(c[Math.floor(c.length / 2)] * 100) / 100 : 0, p95: c.length ? Math.round(c[Math.floor(c.length * 0.95)] * 100) / 100 : 0,
    w: cv ? cv.width : 0, h: cv ? cv.height : 0, mp: cv ? Math.round(cv.width * cv.height / 1e4) / 100 : 0, mb: cv ? Math.round((cv.width * cv.height + lts + fx) * 4 / 1048576 * 10) / 10 : 0,
    paint: TWN.paintMs, S: TWN.S, k: TWN.k, lay: TWN.lay, filt: townFilt(), live: !!(TWN.st && TWN.st.th.live), th: TWN.key };
}
function townDbg() { const d = TWN.el && TWN.el.querySelector('.tw-dbg'); if (!d) return; const s = townStats(); d.textContent = `${s.fps} fps · ${s.ms} ms (p95 ${s.p95}) · paint ${s.paint} ms\n${s.w}×${s.h} (${s.mp} MP, ${s.mb} MB) · ${s.filt ? 'filter' : 'soft'}${s.live ? ' · live' : ''}`; }
/* Et sted er valgt: panelet tar plassen til linja nederst, og stedet får en myk markering. Et tomt sted lukker (med lukkelyden). Samme sted en gang til
   lukker ikke lenger (pakke 1: «trykk nummer to på samme hus lukker kortet igjen»): panelet står til du trykker utenfor eller går et annet sted. */
function townSel(k, keep) {
  const pn = TWN.el && TWN.el.querySelector('.tw-panel'); if (!pn) return;
  const was = TWN.sel; TWN.sel = k; townPanel(k); townSelGlow();
  if (!keep && k && k !== was) townSnd('sel'); else if (!keep && !k && was) townSnd('lukk');
}
/* ETT TRYKK GÅR INN (pakke 1, Jazz 15.12: «Man trenger bare å trykke på husene for å gå inn, og man kommer seg enklere ut igjen raskt»): townTap kjører
   knappen stedet ville hatt i panelet (townCard) med en gang, etter at kameraet har gått inn mot huset (townCamGo). Panelet vises bare når knappen er av eller
   kampene venter på mer studietid (c.lock), så du ser hvorfor. Rommene til v2-layout (townRoom) går foran, som før. */
const TOWNTABPL = { lag: 'team', dex: 'dex', butikk: 'packs', study: 'study' };
function townTap(k) {
  const st = TWN.st; if (!st || !st.th.places[k] || TWN.busy || TWN.room) return;   /* et rom er på vei inn eller står */
  const c = townCard(k, st), b = c.b;
  if (b.off || !b.a || c.lock) return townSel(k);
  if (TOWNROOMS[k]) { TWN.sel = ''; return townEnter(k); }
  townGoTo(k, b.a, b.d);
}
/* Handlingene bak stedene, med kameraet først. Fanene (twtab) og studieskjermen tegnes på nytt (render), og byen er da borte; et overlegg (kampene, raidet,
   enga) legges over byen, og da settes kameraet tilbake bak det, så byen står som før når overlegget lukkes. */
function townGoTo(k, a, d) {
  TWN.sel = ''; townPanel(''); townSelGlow();
  townSnd(k === 'grass' ? 'gress' : 'dor');
  if (k === 'team' && typeof preSpr === 'function') S.party.forEach(u => { const m = monBy(u); if (m) preSpr(m.id, { sh: m.sh, mega: m.mega }); });   /* laget står klart når fanen tegnes */
  townCamGo(k, () => townRun(a, d, k));
}
function townRun(a, d, k) {
  if (a === 'twtab') return townTabGo(d);
  if (a === 'twstudy') return townStudyGo();
  if (a === 'twgo') return townGoNow();
  const f = (typeof A !== 'undefined' && A[a]) || (typeof BA !== 'undefined' && BA[a]) || (typeof WA !== 'undefined' && WA[a]) || (typeof actFind === 'function' && actFind(a));
  if (!f) return;
  const el = document.createElement('button'); el.dataset.a = a; if (d != null) el.dataset.k = d;
  f(el);   /* trykklyden er alt spilt (townSnd 'dor'), så ikke press() med en til */
}
/* Fanene fra byen: TEAM gir alltid laget, PACKS alltid pakkene (pakke 1: «Med U.lag = 'boks' gir TEAM › Open fortsatt 'boks'»). */
function townTabGo(t) {
  if (t === 'lag') U.lag = 'lag'; if (t === 'butikk') U.shop = 'packs';
  U.tab = t; U.tstudy = 0; render(); const m = document.getElementById('main'); if (m) m.scrollTop = 0; if (typeof enter === 'function') enter();
}
function townStudyGo() { TWN.sel = ''; U.tstudy = 1; U.sopen = 1; render(); const m = document.getElementById('main'); if (m) m.scrollTop = 0; if (typeof enter === 'function') enter(); }
/* KAMERAET (pakke 1: «Sykt viktig at overganger er smooth»): inn mot stedet på 0,42 s (skalaen 2,2 mot midten av stedet, byen tones ut, linja og lappen viker),
   så then(). Bare for steder uten rom: rommene (v2-layout) har sitt eget kamera, townEnter med townCam(TOWNZ) og flaten. Står byen fortsatt etterpå (et overlegg kom over), settes kameraet tilbake med en gang bak det. calm() og TWN.still gir et rett bytte. */
function townCamGo(k, then) {
  const p = TWN.st && TWN.st.th.places[k], sc = TWN.sc, el = TWN.el;
  if (!p || !sc || !el || !el.isConnected || (typeof calm === 'function' && calm()) || TWN.still) { TWN.from = k; then(); return; }
  const z = 2.2, kk = TWN.k, [cx, cy] = p.c, tx = TWN.dx + cx * kk * (1 - z), ty = TWN.dy + cy * kk * (1 - z);
  TWN.busy = 1; el.classList.remove('tw-out'); el.classList.add('tw-in', 'tw-cam');
  sc.style.transition = 'transform .42s cubic-bezier(.45,0,.6,1), opacity .42s ease'; sc.style.transform = `translate(${tx}px,${ty}px) scale(${kk * z})`; sc.style.opacity = '0';
  setTimeout(() => { TWN.busy = 0; TWN.from = k; try { then(); } finally { if (TWN.el && TWN.el.isConnected) { if (townOvWait()) setTimeout(() => { if (TWN.el && TWN.el.isConnected && !TWN.room) townLayout(); }, 320); else townLayout(); } } }, 400);
}
/* Kom et overlegg i full skjerm over byen (kampene, raidet, enga), venter kameraet med å gå tilbake til overlegget har tonet seg inn (.ovfade, 0,2 s). Før sto
   hele byen i full lysstyrke i ett bilde mellom den mørke zoomen og overlegget som tonet inn over den (samlingen, smooth 15.12: målt i t_ovg, et sprang på +70
   i lysstyrke). Et ark dekker ikke byen: da går kameraet tilbake med en gang, som før. localStorage fokusdex.ovg = '0' gir det gamle. */
function townOvWait() {
  try { if (localStorage.getItem('fokusdex.ovg') === '0') return false; } catch (_) {}
  const o = document.getElementById('ov'); return !!o && !o.hidden;
}
/* Tilbake fra en fane eller studieskjermen: byen starter inne ved stedet du kom fra og går ut på 0,36 s (linja og lappen kommer etter). Uten et sted
   (Profile) kommer byen inn fra litt nærmere midten. */
function townCamOut(k) {
  const sc = TWN.sc, el = TWN.el; if (!sc || !el || (typeof calm === 'function' && calm()) || TWN.still) return;
  const p = k && TWN.st.th.places[k], z = p ? 1.7 : 1.06, kk = TWN.k, [cx, cy] = p ? p.c : [195, 470], tx = TWN.dx + cx * kk * (1 - z), ty = TWN.dy + cy * kk * (1 - z), end = sc.style.transform;
  sc.style.transition = 'none'; sc.style.transform = `translate(${tx}px,${ty}px) scale(${kk * z})`; sc.style.opacity = '0'; void sc.offsetWidth;
  el.classList.remove('tw-out'); void el.offsetWidth; el.classList.add('tw-out');
  sc.style.transition = 'transform .36s cubic-bezier(.2,.7,.25,1), opacity .26s ease'; sc.style.transform = end; sc.style.opacity = '';
  clearTimeout(TWN.ot); TWN.ot = setTimeout(() => { if (TWN.el) TWN.el.classList.remove('tw-out'); if (TWN.sc) TWN.sc.style.transition = ''; }, 700);
}
function townPanel(k) {
  const el = TWN.el, pn = el.querySelector('.tw-panel'), ln = el.querySelector('.tw-line');
  if (!k) { pn.classList.remove('on'); pn.innerHTML = ''; ln.classList.remove('off'); return; }
  pn.innerHTML = townPanelHtml(k, TWN.st); pn.classList.toggle('wide', !!(k === 'league' && TWN.st.mode.week)); pn.classList.add('on'); ln.classList.add('off');
}
/* LYDENE (pakke 1): myke og uten pling (Jazz: «ingen lyse pling»), men mellom 300 Hz og 3 kHz og på trykkenes nivå, så de høres i en telefonhøyttaler.
   Før lå de på 48–225 Hz og ble borte på iPhonen (−63 til −102 dB mot −32 til −36 for vanlige trykk, r1lyd/tlf.js). Trykkene er pakkens egne (sfx: tick,
   tab, cancel, open_lp, alle normert til trykknivået), gresset rasler (sfx.rustle), og teleporten og lyktene er myke trekanttoner over 300 Hz. */
function townSnd(k, i = 0) {
  if (typeof sfx === 'undefined') return;
  if (k === 'sel') sfx.tap();                       /* et panel åpnes (stedet har ingenting å gå inn til nå) */
  if (k === 'lukk') sfx.close();                    /* panelet lukkes */
  if (k === 'dor') sfx.tab();                       /* inn i et sted, som en fane */
  if (k === 'gress' && typeof noise === 'function') { noise(0, 0.2, 1, 1400, 3400); noise(0.22, 0.16, 0.8, 1700, 3800); }   /* gresset rasler (sfx.rustle ligger på −68 dB i en telefon) */
  if (k === 'kort') sfx.open();
  if (k === 'tp') { sfx.open(); if (typeof swellN === 'function') swellN(0.05, 0.9, 0.007, 700, 2600, 0.45); }   /* teleporten: åpningen og et mykt sus opp */
  if (k === 'lykt' && typeof tone === 'function') { const f = [440, 494, 523][i % 3]; tone(f, 0, 0.34, 0.11, 'triangle', f * 0.75); tone(f * 1.5, 0.015, 0.26, 0.044, 'triangle', f * 1.12); }   /* en lykt tennes: et mykt pust */
}

/* ---------- Kvelden: teleporten fra «Done», «Go», nyhetene og rommene ---------- */
/* Teleporten (Jazz 15.12: «etter trykke på done for today så teleporteres man til nattbyen»): et nattslør legges over skjermen (0,48 s), byen eller
   studieskjermen tegnes under, og sløret glir bort når bildet er malt. Ved ankomsten etter Done (o.intro) tennes lyktene én og én. Én myk, dyp lyd; calm()
   gir et rett bytte. Bryteren med dagen som går ned (PLAN.md, Fable) kan erstatte townTeleport. */
function townTeleport(then, o = {}) {
  if ((typeof calm === 'function' && calm()) || TWN.still) { TWN.intro = 0; then(); return; }
  const v = document.createElement('div'); v.className = 'tw-tp' + (o.kort ? ' kort' : ''); v.setAttribute('aria-hidden', 'true'); document.body.appendChild(v);
  townSnd(o.kort ? 'kort' : 'tp'); requestAnimationFrame(() => requestAnimationFrame(() => v.classList.add('in')));
  setTimeout(() => {
    TWN.intro = o.intro ? 1 : 0; TWN.tpx = 1; then();
    const t0 = performance.now(), ut = () => { const ok = !document.querySelector('.wrap>.town') || (TWN.cv && TWN.cv.classList.contains('on')); if (ok || performance.now() - t0 > 3000) { v.classList.add('ut'); setTimeout(() => v.remove(), 900); } else setTimeout(ut, 50); };
    setTimeout(ut, 60);
  }, o.kort ? 300 : 480);
}
/* «Done for today» med byen på (kroken i A.dn): teleporten til byen i stedet for modusvalget. Kampene åpnes når du trykker «Go» (townGoNow). Reisearket
   (jReveal) og raidvarselet (raidArrive) kommer etter ankomsten som før; et ark fra reisen sender videre til raidet (U.jfrom = 'tw' i A.jok). */
function townIn() {
  if (!townBase()) return false;
  U.tab = 'fokus'; U.tstudy = 0; U.sopen = 0; TWN.sel = '';
  townTeleport(() => {
    render(); const m = document.getElementById('main'); if (m) m.scrollTop = 0;
    setTimeout(() => { if (typeof jReveal === 'function' && jReveal()) { U.jfrom = 'tw'; return; } if (typeof raidArrive === 'function') raidArrive(); }, 1500);
  }, { intro: 1 });
  return true;
}
/* Ankomsten: alt er mørkt, så tennes lyktene én og én (0,38 s mellom), og til slutt kveldens lys og «Tonight». */
function townIntro() {
  const st = TWN.st, L = TWN.lts, ha = L.querySelectorAll('.tw-halo'), gl = L.querySelectorAll('.tw-glass'), po = L.querySelectorAll('.tw-pool'), lp = TWN.el.querySelector('.tw-lapp');
  [...ha, ...gl, ...po].forEach(e => townAnim(e, 0)); townAnim(L.querySelector('.tw-tn'), 0); lp.classList.add('tw-wait');
  let t = 700; st.lit.forEach((a, i) => { if (!a) return; setTimeout(() => { townAnim(ha[i], a, [1, 0.9, 0.97, 0.88, 1], 2300 + (i * 370) % 900, (i * 0.37) % 1); townAnim(gl[i], a); townAnim(po[i], a, [1, 0.9, 0.97, 0.88, 1], 2300 + (i * 370) % 900, (i * 0.37) % 1); townSnd('lykt', i); }, t); t += 380; });
  setTimeout(() => { townLights(); lp.classList.remove('tw-wait'); }, t + 250);
  setTimeout(townRustle, t + 650);   /* pakke 1: gresset rasler én gang når noe venter der */
}
/* «Go» før kampene er åpnet: kveldens kamper åpnes (bdone) og du går rett inn i modusen, uten toasten (PLAN.md: fra Done til kampen er det to trykk, «Go»
   og «Battle»). Står modusvalget eller et ark fram etter bdone (uten uka, eller fredagens frie valg), tar det over. */
function townGoNow() {
  const run = a => { const f = (typeof A !== 'undefined' && A[a]) || (typeof BA !== 'undefined' && BA[a]) || (typeof WA !== 'undefined' && WA[a]) || (typeof actFind === 'function' && actFind(a)); if (f) f(document.createElement('button')); return !!f; };
  const M0 = townMode(); if (M0.go !== 'bdone') return M0.go ? run(M0.go) : false;
  run('bdone');
  const sh = document.getElementById('sheet'), ov = document.getElementById('ov'); if ((sh && !sh.hidden) || (ov && !ov.hidden)) return true;
  const M1 = townMode(); if (M1.go && M1.go !== 'bdone' && M1.go !== 'mopen') { const t = document.getElementById('toast'); if (t) t.hidden = true; run(M1.go); }
  return true;
}
/* Nyhetene (S.news: noe nytt er åpnet) kommer som et ark over byen, med «Got it» som før; arket følger lista til den er tom. */
function townNews() {
  const n = (S.news || []).length, cur = document.getElementById('twnews');
  if (cur) { if (n && typeof newsEl === 'function' && newsEl()) cur.innerHTML = newsEl(); else if (typeof closeSheet === 'function') closeSheet(); return; }
  const sh = document.getElementById('sheet'), ov = document.getElementById('ov');
  if (!n || (sh && !sh.hidden) || (ov && !ov.hidden) || typeof newsEl !== 'function' || typeof openSheet !== 'function') return;
  const h = newsEl(); if (h) openSheet(`<div id="twnews" class="stack">${h}</div>`);
}
/* ROMMENE (v2-layout): townRoom(k, { open(k), btn?, line?(st) }) gir stedet k et rom. Da går knappen i panelet inn i rommet (twroom → townEnter), med btn som
   tekst på knappen og line(st) som linja om de er gitt. Rommet er et eget lag i body (z-index 30: over byen, under #ov, arket og toasten), uten faner og
   gjennomsiktig over FLATEN, og kaller townBack() i det det toner seg ut (0,2 s). Uten rom går knappen dit den går i dag (fanene).
   INN (townEnter, 0,3 s): byen skaleres ×1,15 mot husets midte mens flaten toner inn over den; så åpnes rommet. Mens rommet står, er byen skjult under flaten
   (ingen tegning per bilde, livslagene av), og en render() tar ikke flaten bort. UT (townBack, 0,2 s): byen går tilbake og flaten toner ut; byen tegnes på
   nytt først etterpå. Ingen blink og ingen nye lyder (døra er den samme). calm() gir rene bytter. Notatet: dev/steg7/v2/lay/del1.md. */
const TOWNROOMS = {}, TOWNZ = 1.15;
function townRoom(k, def) { TOWNROOMS[k] = def; if (TWN.el && TWN.el.isConnected && TWN.sel) townPanel(TWN.sel); }
/* Kameraet: byen i oppsettet (z = 1), eller z ganger nærmere midten av stedet til rommet som står. */
function townCam(z) {
  const k = TWN.k, p = z !== 1 && TWN.room && TWN.st ? TWN.st.th.places[TWN.room] : null;
  if (!p) return `translate(${TWN.dx}px,${TWN.dy}px) scale(${k})`;
  const [cx, cy] = p.c; return `translate(${TWN.dx + cx * k * (1 - z)}px,${TWN.dy + cy * k * (1 - z)}px) scale(${k * z})`;
}
/* FLATEN (LAYOUT_V2 «Reglene for alle skjermene», flate() i penn.js): byen slik den står på skjermen (TWN.cv med TWN.dx, TWN.dy og TWN.k), uskarp og mørk, som
   et eget lag i .town. Uskarpheten lages ved å skalere ned til omtrent 1/12 i to steg og opp igjen i to (aldri ctx.filter: Safari på iPhone har det ikke),
   lysstyrken er 0,62, og over ligger gradienten fra flate(). Lages én gang per tema, årstid, skala og oppsett (TWN.flk), i 1× (den er uskarp uansett). */
function townFlate() {
  const el = TWN.el; if (!el) return null;
  let c = el.querySelector('.tw-fl'); if (!c) { c = document.createElement('canvas'); c.className = 'tw-fl'; c.setAttribute('aria-hidden', 'true'); el.insertBefore(c, el.querySelector('.tw-hud')); }
  const W = Math.max(8, Math.round(el.clientWidth || innerWidth)), H = Math.max(8, Math.round(el.clientHeight || innerHeight)), key = `${TWN.key}|${TWN.lay}|${W}x${H}|${TWN.base ? 1 : 0}`;
  if (TWN.flk === key && c.width === W) return c;
  TWN.flk = key; c.width = W; c.height = H;
  const mk = (w, h) => { const q = document.createElement('canvas'); q.width = Math.max(4, Math.round(w)); q.height = Math.max(4, Math.round(h)); const g = q.getContext('2d'); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; return [q, g]; };
  const th = TWN.st && TWN.st.th, [a, ga] = mk(W / 4, H / 4), [b, gb] = mk(W / 12, H / 12), g = c.getContext('2d');
  const bg = ga.createLinearGradient(0, 0, 0, a.height); bg.addColorStop(0, th ? th.edge[0] : '#040817'); bg.addColorStop(1, th ? th.edge[1] : '#2b4473'); ga.fillStyle = bg; ga.fillRect(0, 0, a.width, a.height);
  if (TWN.base) ga.drawImage(TWN.cv, TWN.dx / 4, TWN.dy / 4, 390 * TWN.k / 4, 844 * TWN.k / 4);
  gb.drawImage(a, 0, 0, b.width, b.height); ga.clearRect(0, 0, a.width, a.height); ga.drawImage(b, 0, 0, a.width, a.height);
  g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.drawImage(a, 0, 0, W, H);
  g.fillStyle = 'rgba(0,0,0,.38)'; g.fillRect(0, 0, W, H);   /* lysstyrken 0,62 */
  const gr = g.createLinearGradient(0, 0, 0, H); [[0, 'rgba(7,13,38,.5)'], [0.2, 'rgba(8,14,40,.72)'], [0.6, 'rgba(8,13,36,.86)'], [1, 'rgba(6,9,26,.95)']].forEach(([o, q]) => gr.addColorStop(o, q));
  g.fillStyle = gr; g.fillRect(0, 0, W, H);
  return c;
}
function townEnter(k) {
  const R = TOWNROOMS[k]; if (!R) return;
  const el = TWN.el, p = TWN.st && TWN.st.th.places[k], sc = TWN.sc; townSnd('dor');
  if (!el || !el.isConnected || !p || !sc) return R.open(k);
  clearTimeout(TWN.rt2); clearTimeout(TWN.bt); TWN.room = k; const fl = townFlate(); el.classList.add('tw-in');
  if ((typeof calm === 'function' && calm()) || TWN.still) { el.classList.add('tw-rom', 'tw-hid'); return R.open(k); }
  void fl.offsetWidth; sc.style.transition = 'transform .3s cubic-bezier(.4,0,.2,1)'; sc.style.transform = townCam(TOWNZ); el.classList.add('tw-rom');
  TWN.rt2 = setTimeout(() => { if (TWN.room !== k) return; el.classList.add('tw-hid'); R.open(k); }, 300);
}
/* Tilbake til byen fra et rom (eller fra noe annet om kvelden). Rommet kaller den i det det toner seg ut. */
function townBack() {
  U.tab = 'fokus'; U.tstudy = 0; TWN.sel = '';
  try { if (typeof closeSheet === 'function') closeSheet(); if (typeof closeOv === 'function') closeOv(); } catch (_) {}
  const el = TWN.el, k = TWN.room; TWN.room = ''; clearTimeout(TWN.rt2); clearTimeout(TWN.bt);
  if (!k || !el || !el.isConnected || (typeof calm === 'function' && calm()) || TWN.still) { if (el) el.classList.remove('tw-rom', 'tw-hid', 'tw-in'); return render(); }
  el.classList.add('tw-now'); if (el.querySelector('.tw-panel')) { townPanel(''); townSelGlow(); } void el.offsetWidth; el.classList.remove('tw-now');   /* linja står under rommet som toner ut */
  el.classList.remove('tw-hid'); TWN.sc.style.transition = 'transform .2s cubic-bezier(.4,0,.2,1)'; TWN.sc.style.transform = townCam(1);
  el.classList.remove('tw-rom', 'tw-in');
  TWN.bt = setTimeout(() => { if (!TWN.room) render(); }, 210);
}
/* Kroken i handlingen tab (ui.js): om kvelden går alle veier inn til laget og Dex til rommene (lag → team, dex → dex), når byen står og rommet finnes. */
function townRoomTab(t) {
  const k = { lag: 'team', dex: 'dex' }[t]; if (!k || !TOWNROOMS[k] || !TWN.el || !TWN.el.isConnected || !townShow()) return false;
  if (TWN.room) return true;
  try { if (typeof closeSheet === 'function') closeSheet(); const o = document.getElementById('ov'); if (o && !o.hidden && typeof closeOv === 'function') closeOv(); } catch (_) {}
  townEnter(k); return true;
}

/* ---------- Krokene i ui.js (én linje hver) ---------- */
/* VIEW.fokus etter «Done»: byen i stedet for stabelen (toppstripa beholdes). */
function townPage(top) { if (!townShow()) return ''; TWN.cur = 1; queueMicrotask(townMount); return `${top}<div id="twh"></div>`; }
/* Studieskjermen etter STUDY i byen: «Back to town» nederst, der «Done for today» står før Done (fanelinja er skjult der, town.css). */
const townBar = () => `<button type="button" class="btn wide st-done tw-back" data-a="twback"><b>${tl('Back to town')}</b></button>`;
/* renderNav: fanen heter «Town» om kvelden når byen er på; studieskjermen etter STUDY gjelder til en annen fane velges. */
function townTab() { if (!townOn()) return false; TWN.pv = TWN.cur; TWN.cur = 0; if (U.tab !== 'fokus') TWN.lt = U.tab; else if (U.tstudy) TWN.lt = 'study'; if (U.tab !== 'fokus') U.tstudy = 0; return townPref().ev !== 'list' && typeof dayOpenQ === 'function' && dayOpenQ(); }
/* Appearance › Evening town (bare med nøkkelen på). */
function townLook() {
  if (!townOn()) return '';
  const p = townPref(), se = townSe();
  return `<div><div class="lab">${tl('Evening town')}</div><div class="seg tw-thseg">${TOWNTH.map(k => `<button type="button" data-a="twth" data-v="${k}" aria-pressed="${p.th === k}">${tl(TOWNT[k].n)}</button>`).join('')}</div>
    <div class="seg" style="margin-top:8px">${[['auto', 'Auto'], ['winter', 'Winter'], ['spring', 'Spring']].map(([v, n]) => `<button type="button" data-a="twse" data-v="${v}" aria-pressed="${p.se === v}">${tl(n)}</button>`).join('')}</div>
    <div class="seg" style="margin-top:8px">${[['town', 'Town'], ['list', 'List']].map(([v, n]) => `<button type="button" data-a="twev" data-v="${v}" aria-pressed="${p.ev === v}">${tl(n)}</button>`).join('')}</div>
    <p class="sm" style="margin-top:6px">${tl('Auto has snow from December to February and grass the rest of the year. Now: {s}.', { s: tl(se === 'winter' ? 'Winter' : 'Spring') })}</p></div>`;
}
/* Profile › Admin: bryteren for nøkkelen, så byen kan prøves på telefonen. */
const townAdm = () => typeof tog === 'function' ? `<div class="tgls">${tog('twkey', townOn(), 'Evening town (test)')}</div>` : '';
/* Skiltene på skjermen (testene og Fable: står teksten fritt?): midten fra temaet, bredden slik skilt() regner den (Georgia 14 px, 1,6 px mellom bokstavene). */
const TOWNSIGN = { league: 'ARENA', team: 'TEAM', packs: 'PACKS', dex: 'DEX', raid: 'RAID', study: 'STUDY', grass: 'GRASS' };   /* ARENA (pakke 1): stedet har kveldens modus, ikke bare ligaen; GRASS er DOM (townGrass) */
function townSigns() {
  const st = TWN.st; if (!st || !TWN.el || !TWN.el.isConnected) return [];
  const c = document.createElement('canvas').getContext('2d'); c.font = '700 14px Georgia, serif'; c.letterSpacing = '1.6px';
  const sc = TWN.sc.getBoundingClientRect(), k = TWN.k;
  return Object.entries(st.th.places).map(([key, p]) => { const w = c.measureText(TOWNSIGN[key]).width + 17, [x, y] = p.sign; return { k: key, dom: p.dom ? 1 : 0, x, y, w, l: sc.left + (x - w / 2) * k, t: sc.top + (y - 10.5) * k, r: sc.left + (x + w / 2) * k, b: sc.top + (y + 10.5) * k }; });
}
/* For målingene og testene. */
const TOWN = { on: townOn, set: townSet, pref: townPref, setPref: townPrefSet, season: townSeason, stats: townStats, show: townShow, mode: townMode, T: TOWNT, kit: townKit, state: () => TWN.st, eng: TWN, go: townGo, lights: townLights, signs: townSigns, room: townRoom, back: townBack, enter: townEnter, inn: townIn, flate: townFlate, cam: townCam , sel: townSel, tap: townTap, card: townCard, camGo: townCamGo };
const TOWNPH = 104;   /* det høyeste panelet (LEAGUE med uka): byen holder teksten over det */

actReg({
  twpl: el => { if (TWN.el && TWN.el.isConnected) townTap(el.dataset.k); },
  twtab: el => { if (TWN.el && TWN.el.isConnected) townGoTo(TOWNTABPL[el.dataset.k] || '', 'twtab', el.dataset.k); else townTabGo(el.dataset.k); },
  twx: () => { if (TWN.sel) townSel(''); },
  twnop: () => {},
  twstudy: () => { if (TWN.el && TWN.el.isConnected) townGoTo('study', 'twstudy'); else townStudyGo(); },   /* pakke 1: kameraet inn mot STUDY, som de andre stedene */
  twback: () => { townSnd('kort'); TWN.from = 'study'; TWN.intro = 0; U.tstudy = 0; U.sopen = 0; render(); },   /* og ut igjen fra STUDY (townCamOut) */
  twgo: () => townGoNow(),
  twroom: el => townEnter(el.dataset.k),
  twth: el => { townPrefSet('th', el.dataset.v); if (typeof setRe === 'function') setRe(); render(); },
  twse: el => { townPrefSet('se', el.dataset.v); if (typeof setRe === 'function') setRe(); render(); },
  twev: el => { townPrefSet('ev', el.dataset.v); if (typeof setRe === 'function') setRe(); render(); },
  twkey: () => { townSet(!townOn(), 1); if (typeof setRe === 'function') setRe(); render(); }
}, { own: ['twpl', 'twtab', 'twx', 'twnop', 'twstudy', 'twback', 'twgo', 'twroom'] });
/* VINDUET (kv10; Jazz 15.12, Demo v2 på iPhonen: «av og til tegnes hele siden krympet til omtrent 2/3 i øvre venstre hjørne, med svart under og til høyre»).
   iOS kan la Hjem-skjerm-appen stå zoomet ut etter et appbytte eller en rotasjon (bildet: skala 0,6725 i iOS 26 sitt for korte vindu, 402 × 812 av 874).
   Appen zoomer aldri ut (minimum-scale=1 i index.html). Står siden likevel under 1, får viewport-taggen startskala 1,0001 med 1 som gulv i to bilder og så den
   gamle igjen, og motoren regner skalaen på nytt til 1 (townVp; gulv og tak alene flytter ikke en skala som står). Størrelsen som endres mens siden er skjult
   (kortet i appveksleren), venter til siden vises igjen (townRe): byen rives ikke ned til stabelen og tegnes på nytt i bakgrunnen. Test: work/pw/t_townvp.js. */
function townVp() {
  const v = window.visualViewport, m = document.querySelector('meta[name="viewport"]');
  if (!v || !m || !(v.scale < 0.99) || TWN.vpm) return false;
  const c = m.getAttribute('content'); TWN.vpm = 1; TWN.vpn = (TWN.vpn || 0) + 1;
  m.setAttribute('content', c.replace(/,?\s*(initial|minimum|maximum)-scale=[^,]*/g, '') + ',initial-scale=1.0001,minimum-scale=1');
  requestAnimationFrame(() => requestAnimationFrame(() => { m.setAttribute('content', c); TWN.vpm = 0; }));
  return true;
}
function townRe() {
  clearTimeout(TWN.rt);
  TWN.rt = setTimeout(() => {
    if (document.hidden) return;   /* appbyttet: venter til siden vises (visibilitychange kaller townRe igjen) */
    townVp();
    if (TWN.el && TWN.el.isConnected) townLayout(); else if (!TWN.ok && townOn()) { TWN.ok = 1; if (typeof U !== 'undefined' && U.tab === 'fokus' && typeof render === 'function') render(); }
  }, 120);
}
if (typeof window !== 'undefined') {
  ['resize', 'orientationchange', 'pageshow'].forEach(e => window.addEventListener(e, townRe));
  if (window.visualViewport) window.visualViewport.addEventListener('resize', townRe);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) { townGo(); townRe(); } });
}

/* Norsk (S.lang = 'no'): bare ord som ikke alt har en oversettelse. */
for (const [k, v] of Object.entries({
  'Town': 'Byen', 'Evening town': 'Kveldsbyen', 'Harbour': 'Havna', 'Castle Rock': 'Borgberget', 'Mountain': 'Fjellet', 'Lantern Tree': 'Lyktetreet', 'Winter': 'Vinter', 'Spring': 'Vår', 'List': 'Liste',
  'Auto has snow from December to February and grass the rest of the year. Now: {s}.': 'Auto har snø fra desember til februar og gress resten av året. Nå: {s}.',
  'Fight': 'Kjemp', 'Special event': 'Spesielt event', 'LAST NIGHT': 'I GÅR KVELD', 'Last night': 'I går kveld', "Back to last night's battles": 'Tilbake til kampene fra i går', 'They close when you start a session.': 'De lukkes når du starter en økt.', 'Keep one of your rentals': 'Behold en av leiene', 'The Expedition is still open': 'Ekspedisjonen står fortsatt åpen',
  'League': 'Ligaen', 'Arena': 'Arenaen', 'Team': 'Laget', 'Packs': 'Pakkene', 'Dex': 'Dex', 'Raid': 'Raid', 'Study': 'Studier', 'Battles': 'Kampene', 'Open': 'Åpne', 'Shop': 'Butikken', 'Soon': 'Snart', 'Quiet': 'Stille', 'Rest': 'Hvile',
  'Coins ×{x} tonight': 'Mynter ×{x} i kveld', 'No battles tonight': 'Ingen kamper i kveld', 'Done for tonight': 'Ferdig for i kveld', 'No raid right now': 'Ingen raid nå', 'From a pack · one attempt': 'Fra en pakke · ett forsøk',
  'From {n} · one attempt': 'Fra {n} · ett forsøk', 'A legendary Pokémon': 'En legendarisk Pokémon', 'attempt {n} of {m}': 'forsøk {n} av {m}', 'Challenge it': 'Utfordre', 'Again tomorrow': 'Igjen i morgen', 'Tomorrow': 'I morgen', 'Face it': 'Møt den',
  '{n} ready to evolve': '{n} klare til å utvikle seg', '{n} in the team · {m} in all': '{n} på laget · {m} i alt', '1 pack to open': '1 pakke å åpne', '{n} packs to open': '{n} pakker å åpne', 'The shop · {c} coins': 'Butikken · {c} mynter',
  'The shop opens soon': 'Butikken åpner snart', '{c} caught · {s} seen': '{c} fanget · {s} sett', '{a} of {b} today': '{a} av {b} i dag', 'Study more': 'Studer mer', 'Back to town': 'Tilbake til byen', '1 in the grass': '1 i gresset', '{n} in the grass': '{n} i gresset', 'Catch': 'Fang', 'Su': 'Sø', 'Mo': 'Ma', 'Tu': 'Ti', 'We': 'On', 'Th': 'To', 'Fr': 'Fr', 'Sa': 'Lø'
})) if (LNO[k] == null) LNO[k] = v;
