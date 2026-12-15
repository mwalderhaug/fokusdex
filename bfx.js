'use strict';
/* Fokusdex – angrepsanimasjoner. Alt er tegnet med kode: ingen bilder fra spillene ligger i appen.
   Lerretet har spillskjermens oppløsning (256 × 192) og forstørres med harde piksler, så effektene får samme grove pikselpreg som Pokémonene.
   Hver type har sin palett og sin partikkel, og hvert angrep får en bevegelse ut fra hva slags angrep det er (slag, klør, stråle, bølge, lyn osv.). */
const FX = (() => {
  const TAU = 6.2832, R = Math.random, px = Math.round;
  /* Lys, hovedfarge og mørk per type (samme rekkefølge som typene). */
  const PAL = [['#fffdf2', '#d9d2bd', '#8f8a78'], ['#ffc27a', '#e8603c', '#8f2a1c'], ['#f1f6ff', '#a9c4f5', '#6f8fd1'], ['#e7b4f7', '#a45bc7', '#5e2f7a'], ['#f3e2ad', '#c9a45c', '#7d6234'], ['#dccba2', '#a08a5c', '#5f5138'],
    ['#e2f58d', '#9ab82e', '#566b12'], ['#c9b9f7', '#7458c2', '#35245f'], ['#f6f8fc', '#b4c0d2', '#6e7c93'], ['#fff2a6', '#ffa23a', '#e2481f'], ['#dcf3ff', '#62b4f5', '#2767c9'], ['#dcf7a8', '#6fcf5a', '#2e8a3c'],
    ['#fffbd0', '#ffe14a', '#e0a012'], ['#ffd6ec', '#f76fa8', '#b02f6c'], ['#f2fdff', '#9fe6f2', '#4fb0cf'], ['#cdbfff', '#7a5cf0', '#3a2aa0'], ['#a79bab', '#4b3f52', '#1d1722'], ['#ffe6f4', '#f7a3cf', '#d0649f']];
  /* Partikkelen som følger typen i strømmer og nedslag. */
  const KP = { 9: 'fl', 15: 'fl', 10: 'dr', 11: 'lf', 14: 'di', 3: 'bb', 4: 'rk', 5: 'rk', 6: 'ln', 7: 'ci', 16: 'ci', 13: 'ri', 2: 'ln' };
  let cv = null, g = null, parts = [], jobs = [], raf = 0, last = 0, clock = 0, inFrame = false, holdT = 0;
  const F = { hooks: {}, speed: 1 };
  const col = (p, f) => Array.isArray(p.c) ? p.c[Math.min(p.c.length - 1, Math.floor(f * p.c.length))] : p.c;
  const SH = {
    sq: (p, s) => g.fillRect(px(p.x - s / 2), px(p.y - s / 2), Math.max(1, px(s)), Math.max(1, px(s))),
    ci: (p, s) => { g.beginPath(); g.arc(px(p.x), px(p.y), Math.max(0.6, s / 2), 0, TAU); g.fill(); },
    ri: (p, s) => { g.lineWidth = p.w || 2; g.beginPath(); g.arc(px(p.x), px(p.y), Math.max(0.6, s / 2), p.a0 || 0, p.a1 || TAU); g.stroke(); },
    sp: (p, s) => { const a = Math.max(1, px(s / 2)), b = Math.max(1, px(s / 5)); g.fillRect(px(p.x) - a, px(p.y - b / 2), a * 2, b); g.fillRect(px(p.x - b / 2), px(p.y) - a, b, a * 2); },
    di: (p, s) => poly(p, [[0, -s / 2], [s * 0.3, 0], [0, s / 2], [-s * 0.3, 0]]),
    lf: (p, s) => poly(p, [[0, -s / 2], [s * 0.34, -s * 0.1], [0, s / 2], [-s * 0.34, -s * 0.1]]),
    rk: (p, s) => { poly(p, [[-s * 0.5, -s * 0.2], [-s * 0.1, -s * 0.5], [s * 0.45, -s * 0.3], [s * 0.5, s * 0.25], [0, s * 0.5], [-s * 0.45, s * 0.3]]); g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(px(p.x - s * 0.1), px(p.y), Math.max(1, px(s * 0.45)), Math.max(1, px(s * 0.3))); },
    fl: (p, s) => { g.beginPath(); g.arc(px(p.x), px(p.y), s / 2, 0, Math.PI); g.lineTo(px(p.x), px(p.y - s * 1.1)); g.closePath(); g.fill(); },
    dr: (p, s) => { g.beginPath(); g.arc(px(p.x), px(p.y), s / 2, 0, TAU); g.fill(); g.fillStyle = '#fff'; g.fillRect(px(p.x - s * 0.25), px(p.y - s * 0.3), 1, 1); },
    bb: (p, s) => { g.lineWidth = 1; g.beginPath(); g.arc(px(p.x), px(p.y), s / 2, 0, TAU); g.stroke(); g.fillStyle = '#fff'; g.fillRect(px(p.x - s * 0.2), px(p.y - s * 0.25), 1, 1); },
    ln: p => { g.lineWidth = p.w || 1; g.beginPath(); g.moveTo(px(p.x), px(p.y)); g.lineTo(px(p.x - p.vx * (p.len || 0.05)), px(p.y - p.vy * (p.len || 0.05))); g.stroke(); },
    bo: p => { g.lineWidth = p.w || 2; g.beginPath(); p.pts.forEach((q, i) => i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1])); g.stroke(); g.strokeStyle = '#fff'; g.lineWidth = 1; g.stroke(); },
    /* Klo eller sverdhugg: en strek som trekkes fra det ene hjørnet til det andre. */
    sl: (p, s, f) => { const k = Math.min(1, f * 2.2), x1 = p.x + p.dx * s, y1 = p.y - s, x2 = x1 - p.dx * s * 2 * k, y2 = y1 + s * 2 * k; g.lineWidth = p.w || 3; g.lineCap = 'round'; g.beginPath(); g.moveTo(px(x1), px(y1)); g.lineTo(px(x2), px(y2)); g.stroke(); g.strokeStyle = '#fff'; g.lineWidth = 1; g.stroke(); },
    bm: (p, s, f) => { const w = (p.w || 6) * (0.7 + 0.3 * Math.sin(f * 40)); g.lineCap = 'round'; g.lineWidth = w; g.beginPath(); g.moveTo(px(p.x), px(p.y)); g.lineTo(px(p.x2), px(p.y2)); g.stroke(); g.strokeStyle = '#fff'; g.lineWidth = Math.max(1, w * 0.4); g.stroke(); },
    fg: (p, s) => poly(p, [[-s * 0.35, 0], [s * 0.35, 0], [0, s * (p.dir || 1)]]),
    ar: (p, s) => { g.lineWidth = 2; g.beginPath(); g.moveTo(px(p.x - s / 2), px(p.y + (p.dir || 1) * s / 2)); g.lineTo(px(p.x), px(p.y)); g.lineTo(px(p.x + s / 2), px(p.y + (p.dir || 1) * s / 2)); g.stroke(); },
    hx: (p, s) => { g.lineWidth = 2; g.beginPath(); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + 0.52; g[i ? 'lineTo' : 'moveTo'](px(p.x + Math.cos(a) * s / 2), px(p.y + Math.sin(a) * s / 2)); } g.closePath(); g.stroke(); g.globalAlpha *= 0.25; g.fill(); },
    tx: (p, s) => { g.font = `bold ${Math.max(6, px(s))}px monospace`; g.textAlign = 'center'; g.fillText(p.txt, px(p.x), px(p.y)); },
    nt: (p, s) => { g.beginPath(); g.arc(px(p.x), px(p.y), s * 0.3, 0, TAU); g.fill(); g.fillRect(px(p.x + s * 0.2), px(p.y - s), 1, px(s)); g.fillRect(px(p.x + s * 0.2), px(p.y - s), px(s * 0.4), 2); },
    fs: p => g.fillRect(0, 0, 256, 192),
    /* En fri form (v2-kamp, kamp7b): p.draw(g, f, p) tegner selv, f = 0–1 gjennom livet. */
    fn: (p, s, f) => { g.save(); p.draw(g, f, p); g.restore(); },
    pl: (p, s) => g.fillRect(px(p.x - s / 2), 0, px(s), px(p.y))
  };
  function poly(p, pts) { const c = Math.cos(p.r || 0), s = Math.sin(p.r || 0); g.beginPath(); pts.forEach(([x, y], i) => g[i ? 'lineTo' : 'moveTo'](px(p.x + x * c - y * s), px(p.y + x * s + y * c))); g.closePath(); g.fill(); }
  function add(p) { p.t = 0; p.life = p.life || 0.4; p.s = p.s || 3; p.vx = p.vx || 0; p.vy = p.vy || 0; parts.push(p); kick(); return p; }
  function at(ms, fn) { jobs.push({ t: clock + ms, fn }); kick(); }
  /* Bare én tegnesløyfe om gangen: partikler som lages mens et bilde tegnes, må ikke starte en ny sløyfe. */
  function kick() { if (!raf && !inFrame && g) { last = performance.now(); raf = requestAnimationFrame(frame); } }
  function frame(ts) {
    raf = 0;
    if (!g || !cv.isConnected) { parts = []; jobs = []; return; }
    inFrame = true;
    try { draw(ts); } finally { inFrame = false; }
    if (parts.length || jobs.length) raf = requestAnimationFrame(frame);
  }
  /* Partiklene som lyser (ild, stråler, lyn, gnister) får et lysskjær rundt seg, så angrepene gløder mot den dempede banen. */
  const GLOW = { ci: 1, fl: 1, sp: 1, di: 1, dr: 1, sl: 1, bm: 2, bo: 3 };
  function draw(ts) {
    const dt = ts < holdT ? 0 : Math.min(0.05, Math.max(0, ts - last) / 1000) * F.speed; last = ts; clock += dt * 1000;
    const due = jobs.filter(j => j.t <= clock); jobs = jobs.filter(j => j.t > clock); due.forEach(j => j.fn());
    g.clearRect(0, 0, 256, 192);
    parts = parts.filter(p => (p.t += dt) < p.life);
    for (const p of parts) { p.vx += (p.ax || 0) * dt; p.vy += (p.ay || 0) * dt; p.x += p.vx * dt; p.y += p.vy * dt; if (p.vr) p.r = (p.r || 0) + p.vr * dt; if (p.up) p.up(p, dt); }
    const al = (p, f) => (p.a == null ? 1 : p.a) * (p.hold ? 1 : f < 0.65 ? 1 : (1 - f) / 0.35);
    g.globalCompositeOperation = 'lighter'; g.lineCap = 'round';
    for (const p of parts) {
      const gk = GLOW[p.k || 'sq']; if (!gk || p.ng) continue;
      const f = p.t / p.life, s = Math.max(0.5, p.s + (p.gs || 0) * p.t), c = col(p, f);
      g.globalAlpha = 0.17 * al(p, f); g.fillStyle = c; g.strokeStyle = c;
      if (gk === 2) { g.lineWidth = (p.w || 6) * 2.4; g.beginPath(); g.moveTo(px(p.x), px(p.y)); g.lineTo(px(p.x2), px(p.y2)); g.stroke(); }
      else if (gk === 3) { g.lineWidth = (p.w || 2) * 3; g.beginPath(); p.pts.forEach((q, i) => i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1])); g.stroke(); }
      else { g.beginPath(); g.arc(px(p.x), px(p.y), s * 1.1 + 2, 0, TAU); g.fill(); }
    }
    g.globalCompositeOperation = 'source-over';
    for (const p of parts) {
      const f = p.t / p.life, s = Math.max(0.5, p.s + (p.gs || 0) * p.t), c = col(p, f);
      g.globalAlpha = al(p, f);
      g.fillStyle = c; g.strokeStyle = c; g.lineCap = 'butt';
      SH[p.k || 'sq'](p, s, f);
    }
    g.globalAlpha = 1;
    if (parts.length > 900) parts.splice(0, parts.length - 900);
  }
  /* ---------- Byggeklosser ---------- */
  const burst = (x, y, c, n, v = 60, k = 'sq', s = 3, life = 0.4, ay = 60) => { for (let i = 0; i < n; i++) { const a = R() * TAU, sp = v * (0.35 + R() * 0.85); add({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, ay, life: life * (0.6 + R() * 0.7), s: s * (0.6 + R() * 0.8), c, k, r: R() * TAU, vr: 6 - R() * 12 }); } };
  const ring = (x, y, c, s0, s1, life = 0.3, w = 2) => add({ x, y, s: s0, gs: (s1 - s0) / life, life, c, k: 'ri', w });
  const flash = (c, life = 0.12, a = 0.55) => add({ k: 'fs', c, life, a, x: 0, y: 0 });
  /* Stråler rett ut fra et punkt: korte streker som skyter utover og dør raskt. */
  const rays = (x, y, c, n, r0, r1, life = 0.2, w = 1) => { for (let i = 0; i < n; i++) { const an = (i + R() * 0.7) / n * TAU, v = (r1 - r0) / life; add({ x: x + Math.cos(an) * r0, y: y + Math.sin(an) * r0, vx: Math.cos(an) * v, vy: Math.sin(an) * v, life, c, k: 'ln', len: 0.06, w }); } };
  /* Fartsstriper fra a mot b: viser hvor angrepet kommer fra. */
  const streaks = (a, b, c, n, ms = 120) => { const an = Math.atan2(b.y - a.y, b.x - a.x), nx = -Math.sin(an), ny = Math.cos(an), v = Math.hypot(b.x - a.x, b.y - a.y) / (ms / 1000); for (let i = 0; i < n; i++) { const off = (R() - 0.5) * 26, f = R() * 0.3; add({ x: a.x + (b.x - a.x) * f + nx * off, y: a.y + (b.y - a.y) * f + ny * off, vx: Math.cos(an) * v, vy: Math.sin(an) * v, life: ms / 1000 * (0.6 + R() * 0.5), c, k: 'ln', len: 0.05 + R() * 0.04, w: 1 }); } };
  /* Smellet der et angrep treffer. n = 0–3: hvor voldsomt det er. */
  const impact = (b, P, n) => {
    n = n === true ? 2 : n || 0;
    ring(b.x, b.y, '#fff', 4, 30 + n * 12, 0.24 + n * 0.02, n > 1 ? 3 : 2); ring(b.x, b.y, P[1], 2, 22 + n * 10, 0.32, 2);
    if (n >= 2) ring(b.x, b.y, P[0], 8, 70 + n * 14, 0.4, 1);
    burst(b.x, b.y, P, 8 + n * 5, 70 + n * 22, 'sp', 4 + n, 0.38);
    rays(b.x, b.y, ['#fff', P[0]], 6 + n * 3, 5, 26 + n * 10, 0.16 + n * 0.02, n > 2 ? 2 : 1);
    add({ x: b.x, y: b.y, s: 14 + n * 5, gs: -50, life: 0.14 + n * 0.02, c: '#fff', k: 'di', r: 0.78 });
    add({ x: b.x, y: b.y, s: 12 + n * 5, gs: -40, life: 0.12, c: '#fff', k: 'ci' });
  };
  /* KRAFTTREFFET til de sterkeste angrepene (t = 2 eller 3), oppå det vanlige smellet. */
  const power = (b, P, t) => {
    const big = t >= 3, n = big ? 20 : 10, L = big ? 150 : 84;
    if (big) { flash('#06070c', 0.07, 0.34); at(60, () => flash('#fff', 0.16, 0.42)); }
    ring(b.x, b.y, P[0], 8, 104 + t * 16, 0.42, big ? 3 : 2); if (big) at(90, () => ring(b.x, b.y, '#fff', 14, 196, 0.5, 2));
    for (let i = 0; i < n; i++) { const an = (i + R() * 0.8) / n * TAU, r0 = 14 + R() * 12, v = L / 0.22; add({ x: b.x + Math.cos(an) * r0, y: b.y + Math.sin(an) * r0, vx: Math.cos(an) * v, vy: Math.sin(an) * v, life: 0.22 + R() * 0.06, c: i % 3 ? [P[0], P[1]] : '#fff', k: 'ln', len: big ? 0.1 : 0.07, w: big ? 2 : 1 }); }
    burst(b.x, b.y, [P[0], P[1], '#fff'], big ? 22 : 12, big ? 160 : 120, 'sp', 5, 0.5, 40);
    if (big) for (let i = 0; i < 12; i++) at(140 + i * 45, () => add({ x: b.x + (R() - 0.5) * 56, y: b.y + (R() - 0.5) * 36, vy: -26 - R() * 34, life: 0.7, s: 3 + R() * 3, c: [P[0], '#fff'], k: 'sp' }));
  };
  /* En partikkel som flyr fra a til b på ms millisekunder, med valgfri bue (arc = piksler opp). */
  const fly = (a, b, ms, o) => { const T = ms / 1000, arc = o.arc || 0; return add(Object.assign({ x: a.x, y: a.y, vx: (b.x - a.x) / T, vy: (b.y - a.y) / T - 4 * arc / T, ay: 8 * arc / (T * T), life: T, hold: 1 }, o)); };
  const jit = (p, d) => ({ x: p.x + (R() - 0.5) * d, y: p.y + (R() - 0.5) * d });
  /* Skjermen rister: varighet og styrke i spillpiksler. kind 1 = lang rumling (jordskjelv), ellers et rykk som dør ut. */
  const shake = (ms, amp, kind) => F.hooks.shake && F.hooks.shake(ms / F.speed, amp || 3, kind || 0);
  /* Etterspillet til et treff følger typen: flammer som slikker opp, vannsprut, gnister som knitrer, is som fryser til og splintres … n = 0–3. */
  const AFT = {
    0: (b, P, n) => { for (let i = 0; i < 3 + n; i++) at(i * 40, () => add({ x: b.x + (R() - 0.5) * 30, y: b.y + (R() - 0.5) * 24, s: 7 + R() * 4, gs: -12, life: 0.3, c: '#fff', k: 'sp' })); },
    1: (b, P, n) => { for (let i = 0; i < 3 + n; i++) at(i * 45, () => { const q = jit(b, 30); add({ x: q.x, y: q.y, s: 8 + R() * 5, gs: -16, life: 0.26, c: [P[0], P[1]], k: 'sp' }); ring(q.x, q.y, P[1], 2, 14, 0.2, 1); }); },
    2: (b, P, n) => { for (let i = 0; i < 6 + n * 3; i++) at(i * 22, () => add({ x: b.x - 26 + R() * 10, y: b.y + (R() - 0.5) * 36, vx: 200 + R() * 120, vy: -30 + R() * 20, life: 0.28, c: P[R() < 0.5 ? 0 : 1], k: 'ln', len: 0.06 })); },
    3: (b, P, n) => { for (let i = 0; i < 6 + n * 3; i++) at(i * 40, () => add({ x: b.x + (R() - 0.5) * 32, y: b.y + 10, vy: -40 - R() * 40, life: 0.55, s: 4 + R() * 4, c: P, k: 'bb' })); },
    4: (b, P, n) => { for (let i = 0; i < 5 + n * 2; i++) at(i * 30, () => add({ x: b.x + (R() - 0.5) * 44, y: b.y + 14 + R() * 4, vx: (R() - 0.5) * 30, vy: -14 - R() * 16, s: 5, gs: 16, life: 0.5, c: [P[0], P[1]], k: 'ci', a: 0.6, ng: 1 })); },
    5: (b, P, n) => burst(b.x, b.y + 4, [P[1], P[2]], 5 + n * 3, 90, 'rk', 5, 0.5, 320),
    6: (b, P, n) => { for (let i = 0; i < 8 + n * 4; i++) add({ x: b.x, y: b.y, life: 0.5, s: 2, c: P, k: 'sq', ph: R() * TAU, rr: 6 + R() * 22, up: (p, dt) => { p.ph += dt * 11; p.x = b.x + Math.cos(p.ph) * p.rr; p.y = b.y + Math.sin(p.ph * 1.3) * p.rr * 0.6; } }); },
    7: (b, P, n) => { for (let i = 0; i < 4 + n * 2; i++) at(i * 60, () => add({ x: b.x + (R() - 0.5) * 30, y: b.y + 10, vy: -46 - R() * 30, life: 0.6, s: 6 + R() * 4, gs: -6, c: [P[0], P[1], P[2]], k: 'ci', ph: R() * TAU, up: (p, dt) => { p.ph += dt * 9; p.x += Math.sin(p.ph) * 0.8; } })); },
    8: (b, P, n) => { rays(b.x, b.y, ['#fff', '#ffe9a0'], 8 + n * 4, 2, 30 + n * 8, 0.18, 1); add({ x: b.x - 12, y: b.y - 12, vx: 160, vy: 160, life: 0.15, c: '#fff', k: 'ln', len: 0.1, w: 2 }); },
    9: (b, P, n) => { for (let i = 0; i < 7 + n * 4; i++) at(i * 30, () => add({ x: b.x + (R() - 0.5) * 30, y: b.y + 8 + R() * 8, vx: (R() - 0.5) * 24, vy: -70 - R() * 60, life: 0.5, s: 6 + R() * 5, gs: -8, c: P, k: 'fl' })); },
    10: (b, P, n) => { burst(b.x, b.y, P, 9 + n * 4, 100, 'dr', 4, 0.55, 380); ring(b.x, b.y + 12, P[0], 6, 44 + n * 8, 0.4, 1); },
    11: (b, P, n) => { const c = 6 + n * 3; for (let i = 0; i < c; i++) add({ x: b.x, y: b.y, life: 0.6, s: 6, c: P, k: 'lf', ph: i / c * TAU, rr: 8, r: R() * TAU, vr: 9, up: (p, dt) => { p.ph += dt * 7; p.rr += dt * 34; p.x = b.x + Math.cos(p.ph) * p.rr; p.y = b.y + Math.sin(p.ph) * p.rr * 0.6; } }); },
    12: (b, P, n) => { for (let i = 0; i < 3 + n; i++) at(i * 70, () => { const q = jit(b, 34), pts = [[q.x, q.y]]; for (let j = 0; j < 3; j++) { const l = pts[pts.length - 1]; pts.push([l[0] + (R() - 0.5) * 16, l[1] + (R() - 0.5) * 16]); } add({ x: 0, y: 0, pts, life: 0.09, c: P[1], k: 'bo', w: 2, hold: 1 }); }); },
    13: (b, P, n) => { ring(b.x, b.y, P[0], 50 + n * 8, 6, 0.36, 1); for (let i = 0; i < 4 + n; i++) add({ x: b.x, y: b.y, life: 0.5, s: 4, c: P, k: 'di', ph: i / (4 + n) * TAU, up: (p, dt) => { p.ph += dt * 8; p.x = b.x + Math.cos(p.ph) * 20; p.y = b.y + Math.sin(p.ph) * 11; } }); },
    14: (b, P, n) => { for (let i = 0; i < 5 + n * 2; i++) { const q = jit(b, 34); add({ x: q.x, y: q.y, s: 2, gs: 40, life: 0.24, c: P, k: 'di', r: R() * TAU, hold: 1 }); at(240, () => burst(q.x, q.y, [P[0], '#fff'], 3, 70, 'di', 3, 0.3, 200)); } },
    15: (b, P, n) => { for (let i = 0; i < 7 + n * 4; i++) at(i * 30, () => add({ x: b.x + (R() - 0.5) * 30, y: b.y + 10, vx: (R() - 0.5) * 30, vy: -80 - R() * 50, life: 0.5, s: 6 + R() * 4, gs: -8, c: [P[0], P[1], P[2]], k: 'fl' })); },
    16: (b, P, n) => { add({ x: b.x, y: b.y, s: 18 + n * 3, dx: 1, life: 0.26, c: P[2], k: 'sl', w: 4, ng: 1 }); add({ x: b.x, y: b.y, s: 18 + n * 3, dx: -1, life: 0.26, c: P[1], k: 'sl', w: 3, ng: 1 }); },
    17: (b, P, n) => { for (let i = 0; i < 7 + n * 3; i++) at(i * 40, () => add({ x: b.x + (R() - 0.5) * 40, y: b.y + (R() - 0.5) * 30, vy: -20, s: 5 + R() * 4, life: 0.4, c: ['#fff', P[1]], k: 'sp' })); }
  };
  const after = (b, ty, n) => (AFT[ty] || AFT[0])(b, PAL[ty] || PAL[0], n || 0);
  /* ---------- Angrepene ----------
     Hvert program tegner angrepet fra a til b og gir varigheten i millisekunder. o.hit settes til øyeblikket angrepet treffer:
     da tar kampskjermen over med treff-stopp, risting og HP-linja, mens resten av effekten spiller ferdig.
     o.tier (0–3) er hvor voldsomt angrepet er: flere partikler, bredere stråler, lengre risting. */
  const PROG = {
    /* Takling og vanlige slag: fartsstriper og et smell. */
    strike: (a, b, P, o) => { streaks(a, b, [P[0], '#fff'], 5 + o.tier * 2); at(130, () => { impact(b, P, o.tier); after(b, o.ty, o.tier); }); o.hit = 130; return 560; },
    /* Klør og sverd: to eller tre hugg på rad, det siste hardest. */
    slash: (a, b, P, o) => {
      const n = o.tier >= 2 ? 3 : 2, T = 120, last = T + (n - 1) * 120;
      for (let i = 0; i < n; i++) at(T + i * 120, () => { const x = b.x + (i - (n - 1) / 2) * 10; add({ x, y: b.y, s: 20 + o.tier * 3 + (i === n - 1 ? 4 : 0), dx: i % 2 ? -1 : 1, life: 0.3, c: P[1], k: 'sl', w: o.tier > 1 ? 4 : 3 }); burst(x, b.y, P, 4, 70, 'sp', 4, 0.25); if (i < n - 1) shake(70, 1.5); });
      at(last, () => { rays(b.x, b.y, ['#fff', P[0]], 8, 4, 30, 0.18); after(b, o.ty, o.tier); });
      o.hit = last; return last + 420;
    },
    /* Knyttneve og spark: en kule av kraft som smeller inn, med sjokkbølge. */
    punch: (a, b, P, o) => { streaks(a, b, [P[0], '#fff'], 6 + o.tier * 2); at(130, () => { add({ x: b.x, y: b.y, s: 26 + o.tier * 5, gs: -90, life: 0.22, c: ['#fff', P[0], P[1]], k: 'ci' }); impact(b, P, Math.min(3, o.tier + 1)); after(b, o.ty, o.tier); }); o.hit = 130; return 600; },
    /* Bitt: to kjever som smeller igjen rundt målet. */
    bite: (a, b, P, o) => {
      for (let i = -2; i <= 2; i++) { add({ x: b.x + i * 7, y: b.y - 30, vy: 150, life: 0.4, s: 9 + o.tier, c: '#fff', k: 'fg', dir: 1, hold: 1, up: p => { if (p.y > b.y - 9) { p.vy = 0; p.y = b.y - 9; } } }); add({ x: b.x + i * 7 + 3, y: b.y + 30, vy: -150, life: 0.4, s: 9 + o.tier, c: '#fff', k: 'fg', dir: -1, hold: 1, up: p => { if (p.y < b.y + 9) { p.vy = 0; p.y = b.y + 9; } } }); }
      at(150, () => { burst(b.x, b.y, P, 9 + o.tier * 3, 80, 'sp', 4); ring(b.x, b.y, P[1], 4, 30 + o.tier * 6, 0.25); rays(b.x, b.y, ['#fff', P[0]], 8, 4, 28, 0.16); after(b, o.ty, o.tier); });
      o.hit = 150; return 600;
    },
    /* Kule som kastes: flyr med hale og sprenges mot målet. */
    ball: (a, b, P, o) => {
      const T = 360 - o.tier * 20;
      fly(a, b, T, { s: 9 + o.tier * 2, c: P[1], k: 'ci', up: p => { if (R() < 0.7) add({ x: p.x, y: p.y, s: p.s * 0.7, gs: -14, life: 0.24, c: P, k: 'ci' }); } }); fly(a, b, T, { s: 4 + o.tier, c: '#fff', k: 'ci' });
      at(T, () => { impact(b, P, o.tier); after(b, o.ty, o.tier); if (o.tier >= 2) flash(P[0], 0.1, 0.3); });
      o.hit = T; return T + 480;
    },
    /* Stråle: holder en stund, skjelver og kaster gnister, og ender i et smell. De sterkeste er brede og får banen til å riste hele veien. */
    beam: (a, b, P, o) => {
      const w = 5 + o.tier * 2.5, D = 420 + o.tier * 130, n = Math.round(D / 26);
      ring(a.x, a.y, P[0], 4, 26, 0.2);
      add({ x: a.x, y: a.y, x2: b.x, y2: b.y, life: D / 1000, c: P[1], k: 'bm', w, hold: 1 });
      if (o.tier >= 2) add({ x: a.x, y: a.y, x2: b.x, y2: b.y, life: D / 1000, c: P[0], k: 'bm', w: w * 1.8, a: 0.3, hold: 1, ng: 1 });
      for (let i = 0; i < n; i++) at(i * 26, () => { const f = R(); add({ x: a.x + (b.x - a.x) * f, y: a.y + (b.y - a.y) * f, vx: (R() - 0.5) * 70, vy: (R() - 0.5) * 70, s: 3, life: 0.25, c: P, k: 'sp' }); burst(b.x, b.y, P, 2, 90, 'sp', 4, 0.3); });
      shake(D, 1 + o.tier * 0.9, 1);
      at(D, () => { impact(b, P, o.tier); after(b, o.ty, o.tier); if (o.tier >= 2) flash('#fff', 0.14, 0.5); });
      o.hit = D; return D + 480;
    },
    /* Strøm av typens egne partikler (ild, vann, blader, is …) som spruter mot målet. */
    stream: (a, b, P, o) => {
      const k = KP[o.ty] || 'sp', D = 480 + o.tier * 110, n = 22 + o.tier * 9, m = 4 + o.tier;
      for (let i = 0; i < n; i++) at(i * D / n, () => { const p = fly(jit(a, 8), jit(b, 22), 280 + R() * 90, { s: k === 'ln' ? 1 : 5 + R() * 4 + o.tier, c: P, k, w: 2, len: 0.04, r: R() * TAU, vr: 8, arc: (R() - 0.3) * 14 }); p.hold = 0; });
      for (let i = 0; i < m; i++) at(300 + i * (D - 200) / m, () => burst(b.x, b.y, P, 4, 60, k === 'ln' ? 'sp' : k, 4, 0.35));
      if (o.tier >= 2) shake(D, 1 + o.tier * 0.5, 1);
      at(D + 160, () => { impact(b, P, Math.max(0, o.tier - 1)); after(b, o.ty, o.tier); });
      o.hit = D + 160; return D + 640;
    },
    /* Lyn: flere nedslag på rad. Skjermen blinker for hvert, og det siste smeller hardest. */
    bolt: (a, b, P, o) => {
      const n = 2 + (o.tier >= 2 ? 1 : 0) + (o.tier >= 3 ? 1 : 0), gap = 140, T = 60 + (n - 1) * gap;
      const one = big => { const pts = [[b.x + (R() - 0.5) * 30, 0]]; while (pts[pts.length - 1][1] < b.y - 8) { const q = pts[pts.length - 1]; pts.push([q[0] + (b.x - q[0]) * 0.35 + (R() - 0.5) * 22, q[1] + 10 + R() * 14]); } pts.push([b.x, b.y]); add({ x: 0, y: 0, pts, life: big ? 0.2 : 0.13, c: P[1], k: 'bo', w: big ? 4 : 3, hold: 1 }); flash(P[0], 0.07, big ? 0.55 : 0.38); burst(b.x, b.y, P, 5, 90, 'sp', 4, 0.25); if (!big) shake(90, 2); };
      for (let i = 0; i < n; i++) at(60 + i * gap, () => one(i === n - 1));
      at(T, () => { impact(b, P, o.tier); after(b, 12, o.tier); });
      o.hit = T; return T + 480;
    },
    /* Stein og is som faller: hver som lander gir et rykk i skjermen. */
    fall: (a, b, P, o) => {
      const k = KP[o.ty] === 'di' ? 'di' : 'rk', n = 5 + o.tier * 2;
      for (let i = 0; i < n; i++) at(i * 80, () => { const x = b.x + (R() - 0.5) * 44, y = b.y + 6 + R() * 8, T = (y + 12) / 520; add({ x, y: -12, vy: 520, life: T, s: 9 + R() * 6 + o.tier, c: P[1], k, r: R() * TAU, vr: 5, hold: 1 }); at(T * 1000, () => { burst(x, y, [P[0], P[2]], 5, 60, 'sq', 3, 0.3); ring(x, y + 4, P[0], 4, 22, 0.2, 1); shake(90, 1.6 + o.tier * 0.5); }); });
      const T = Math.round(n * 0.6) * 80 + 180;
      at(T, () => after(b, o.ty, o.tier));
      o.hit = T; return n * 80 + 560;
    },
    /* Jordskjelv: bakken slår sprekker, stein spruter opp langs hele bakken og skjermen rister lenge. */
    quake: (a, b, P, o) => {
      const D = 720 + o.tier * 170, n = Math.round(D / 50), pts = [[a.x, a.y + 14]];
      shake(D, 3.6 + o.tier * 1.6, 1);
      for (let i = 1; i <= 7; i++) pts.push([a.x + (b.x - a.x) * i / 7 + (R() - 0.5) * 12, a.y + 14 + (b.y - a.y) * i / 7 + (R() - 0.5) * 8]);
      for (let i = 2; i <= 8; i++) at(i * 40, () => add({ x: 0, y: 0, pts: pts.slice(0, i), life: (D - i * 40) / 1000 + 0.15, c: P[2], k: 'bo', w: 3, ng: 1 }));
      for (let i = 0; i < n; i++) at(i * 50, () => { const x = b.x + (R() - 0.5) * 80; burst(x, b.y + 16, [P[0], P[1], P[2]], 4, 50, 'sq', 4, 0.4, 160); add({ x, y: b.y + 16, vy: -150 - R() * 80, ay: 520, life: 0.5, s: 6 + R() * 5 + o.tier, c: P[2], k: 'rk', r: R() * TAU, vr: 6 }); if (i % 3 === 0) ring(x, b.y + 18, P[0], 4, 30, 0.25, 1); });
      at(360, () => { impact({ x: b.x, y: b.y + 10 }, P, o.tier); after(b, o.ty, o.tier); });
      o.hit = 360; return D + 260;
    },
    /* Bølge: vann velter inn fra angriperens side og skyller over målet. */
    wave: (a, b, P, o) => {
      const dir = b.x > a.x ? 1 : -1, n = 46 + o.tier * 12;
      for (let i = 0; i < n; i++) at(i * 9, () => { const y0 = a.y + (b.y - a.y) * R(); add({ x: dir > 0 ? -8 : 264, y: y0 + (R() - 0.5) * 50, vx: dir * (330 + R() * 120), vy: (b.y - a.y) * 0.9 + (R() - 0.5) * 40, life: 0.75, s: 5 + R() * 6 + o.tier, c: P, k: R() < 0.3 ? 'bb' : 'dr' }); });
      shake(520 + o.tier * 80, 1.6 + o.tier * 0.7, 1);
      at(400, () => { ring(b.x, b.y, P[0], 6, 48 + o.tier * 8, 0.3, 3); burst(b.x, b.y, P, 12 + o.tier * 4, 90, 'dr', 5); after(b, 10, o.tier); });
      o.hit = 400; return 900;
    },
    /* Tankekraft: ringer som trekker seg sammen om målet mens det vrir seg. */
    psy: (a, b, P, o) => {
      const n = 3 + o.tier, T = 130 * (n - 1) + 100;
      for (let i = 0; i < n; i++) at(i * 130, () => { ring(b.x, b.y, P[i % 2], 46 + o.tier * 6, 6, 0.34, 2); ring(b.x, b.y, P[1], 4, 40, 0.34, 1); });
      for (let i = 0; i < 6; i++) add({ x: b.x, y: b.y, life: T / 1000 + 0.2, s: 4, c: P, k: 'di', ph: i / 6 * TAU, up: p => { p.ph += 0.2; p.x = b.x + Math.cos(p.ph) * 22; p.y = b.y + Math.sin(p.ph) * 12; } });
      if (o.wobble) o.wobble(T + 100);
      if (o.tier >= 2) flash(P[1], 0.3, 0.22);
      at(T, () => { impact(b, P, Math.max(0, o.tier - 1)); after(b, o.ty, o.tier); });
      o.hit = T; return T + 420;
    },
    /* Sug: kuler av liv som trekkes fra målet og tilbake til angriperen. */
    drain: (a, b, P, o) => { ring(b.x, b.y, P[1], 6, 30, 0.25); for (let i = 0; i < 10 + o.tier * 3; i++) at(100 + i * 45, () => fly(jit(b, 16), jit(a, 8), 340, { s: 5, c: [P[1], P[0], '#fff'], k: 'ci', arc: 14 * (R() - 0.2) })); at(620, () => ring(a.x, a.y, P[0], 30, 6, 0.25)); o.hit = 140; return 820; },
    /* Lyd: buer som brer seg mot målet, og noter som svever. */
    sound: (a, b, P, o) => { const an = Math.atan2(b.y - a.y, b.x - a.x), n = 4 + o.tier; for (let i = 0; i < n; i++) at(i * 90, () => add({ x: a.x + Math.cos(an) * 14, y: a.y + Math.sin(an) * 14, vx: Math.cos(an) * 230, vy: Math.sin(an) * 230, s: 12, gs: 70 + o.tier * 14, life: 0.5, c: P[i % 2], k: 'ri', w: 2, a0: an - 0.9, a1: an + 0.9 })); for (let i = 0; i < 3; i++) at(60 + i * 120, () => add({ x: a.x + (R() - 0.5) * 16, y: a.y - 12, vx: Math.cos(an) * 60, vy: -30, life: 0.6, s: 7, c: P[1], k: 'nt' })); if (o.pow) { shake(n * 90, 1 + o.tier * 0.6, 1); at(420, () => after(b, o.ty, o.tier)); } o.hit = 420; return 460 + n * 80; },
    powder: (a, b, P) => { for (let i = 0; i < 34; i++) at(i * 16, () => add({ x: b.x + (R() - 0.5) * 48, y: b.y - 30 - R() * 14, vy: 40 + R() * 30, life: 0.75, s: 2 + R() * 2, c: P, k: 'sq', ph: R() * TAU, up: (p, dt) => { p.ph += dt * 8; p.x += Math.sin(p.ph) * 0.6; } })); return 900; },
    buff: (a, b, P) => { ring(a.x, a.y, P[0], 54, 8, 0.4, 2); at(200, () => ring(a.x, a.y, '#fff', 44, 6, 0.36, 1)); for (let i = 0; i < 16; i++) at(i * 34, () => add({ x: a.x + (R() - 0.5) * 36, y: a.y + 16, vy: -90 - R() * 50, life: 0.5, s: 4 + R() * 3, c: [P[0], '#fff', P[1]], k: 'sp' })); return 760; },
    heal: (a, b, P) => { const G = ['#eaffd8', '#8be07a', '#3aa85a']; ring(a.x, a.y, G[1], 8, 44, 0.4, 2); at(220, () => ring(a.x, a.y, G[0], 6, 36, 0.4, 1)); for (let i = 0; i < 14; i++) at(i * 40, () => add({ x: a.x + (R() - 0.5) * 34, y: a.y + 12, vy: -70 - R() * 40, life: 0.6, s: 5, c: G, k: 'sp' })); return 780; },
    shield: (a, b, P) => { const x = a.x + (b.x > a.x ? 16 : -16), y = a.y - (b.y < a.y ? 8 : -8); add({ x, y, s: 10, gs: 150, life: 0.2, c: '#fff', k: 'hx' }); at(120, () => add({ x, y, s: 40, life: 0.55, c: P[0], k: 'hx' })); at(200, () => rays(x, y, ['#fff', P[0]], 8, 18, 30, 0.2)); return 720; },
    weather: (a, b, P, o) => { const k = o.name; if (/Rain|Water Sport/.test(k)) for (let i = 0; i < 80; i++) at(i * 10, () => add({ x: R() * 300, y: -6, vx: -90, vy: 420, life: 0.5, c: '#bfe3ff', k: 'ln', len: 0.03 })); else if (/Sunny/.test(k)) { flash('#fff3b0', 0.6, 0.45); for (let i = 0; i < 9; i++) add({ x: 256, y: 0, vx: -260 - i * 14, vy: 120 + i * 30, life: 0.7, c: '#ffe680', k: 'ln', len: 0.5, w: 2 }); } else if (/Hail/.test(k)) for (let i = 0; i < 54; i++) at(i * 13, () => add({ x: R() * 280, y: -6, vx: -50, vy: 300, life: 0.7, s: 3 + R() * 2, c: '#f2fdff', k: 'sq' })); else if (/Sand|Mud/.test(k)) for (let i = 0; i < 80; i++) at(i * 9, () => add({ x: 262, y: R() * 192, vx: -480, vy: 40, life: 0.6, c: ['#ecd9a0', '#c9a45c'], k: 'ln', len: 0.04, w: 2 })); else { flash(P[1], 0.4, 0.3); ring(128, 96, P[0], 10, 260, 0.6, 3); } return 980; },
    /* Eksplosjon: hvitt lys, ildkuler i flere bølger og en skjerm som rister kraftig. */
    boom: (a, b, P, o) => {
      const c = o.self ? a : b, E = ['#fff', '#fff2a6', '#ffa23a', '#e2481f', '#5a2a1a'];
      flash('#fff', 0.2, 0.85); shake(900, 7 + o.tier, 1);
      for (let i = 0; i < 5; i++) at(i * 90, () => { ring(c.x, c.y, i % 2 ? P[1] : '#fff', 8, 90 + i * 24, 0.42, 4); burst(c.x + (R() - 0.5) * 26, c.y + (R() - 0.5) * 20, E, 14, 140, 'ci', 9, 0.5, 0); rays(c.x, c.y, ['#fff', '#fff2a6'], 10, 8, 70 + i * 10, 0.22, 2); });
      at(140, () => after(b, o.ty, 3));
      o.hit = 140; return 1000;
    },
    /* Rulling: en stein som blir større for hvert treff på rad. */
    roll: (a, b, P, o) => { const s = 12 + 4 * (o.roll || 0), dir = b.x > a.x ? 1 : -1; fly({ x: a.x, y: a.y + 8 }, { x: b.x, y: b.y + 6 }, 380, { s, c: P[1], k: 'rk', vr: dir * 22, up: p => { if (R() < 0.5) add({ x: p.x, y: p.y + s / 2, vx: -dir * 30, vy: -20, life: 0.25, s: 3, c: P[0], k: 'sq' }); } }); at(380, () => { impact(b, P, Math.min(3, o.roll || 0)); burst(b.x, b.y, [P[1], P[2]], 6 + 2 * (o.roll || 0), 90, 'rk', 5, 0.4, 300); }); o.hit = 380; return 760; },
    seed: (a, b, P) => { for (let i = 0; i < 3; i++) at(i * 90, () => fly(a, jit(b, 18), 420, { s: 4, c: ['#8a5a2a', '#c9a45c'], k: 'ci', arc: 26 })); at(620, () => { for (let i = 0; i < 8; i++) add({ x: b.x + (R() - 0.5) * 30, y: b.y + 12, vy: -60 - R() * 50, life: 0.5, s: 7, c: P, k: 'lf', r: (R() - 0.5), vr: 3 }); }); return 1100; },
    /* Vind: virvler rundt målet og striper som blåser forbi. Banen svaier med de sterkeste. */
    wind: (a, b, P, o) => { const n = 5 + o.tier * 2; for (let i = 0; i < n; i++) at(i * 70, () => add({ x: b.x, y: b.y + 14 - (i % 6) * 7, s: 44 - (i % 6) * 6 + o.tier * 4, life: 0.4, c: P[i % 2], k: 'ri', w: 2, a0: 0, a1: 2.2, up: (p, dt) => { p.a0 += dt * 16; p.a1 += dt * 16; } })); for (let i = 0; i < 14 + o.tier * 8; i++) at(i * 26, () => add({ x: b.x - 60 + R() * 20, y: b.y + (R() - 0.5) * 50, vx: 320, vy: -40, life: 0.3, c: P[0], k: 'ln', len: 0.06 })); if (o.tier >= 1) shake(n * 70, 1 + o.tier * 0.8, 2); at(360, () => after(b, o.ty, o.tier)); o.hit = 360; return 420 + n * 70; },
    wisp: (a, b, P) => { const W = ['#e8f6ff', '#8fd0ff', '#5b7cf0']; for (let i = 0; i < 3; i++) at(i * 80, () => fly(a, jit(b, 10), 440, { s: 7, c: W, k: 'fl', ph: i * 2, up: (p, dt) => { p.ph += dt * 14; p.y += Math.sin(p.ph) * 1.2; } })); at(540, () => burst(b.x, b.y, W, 9, 50, 'fl', 5, 0.4, -40)); return 860; },
    hazard: (a, b, P) => { for (let i = 0; i < 7; i++) at(i * 50, () => { const x = b.x + (R() - 0.5) * 60, y = b.y + 14 + R() * 8; add({ x, y, s: 2, gs: 30, life: 0.5, c: P[1], k: 'fg', dir: -1 }); }); return 760; },
    /* Nåler og skudd: tynne, raske prosjektiler på rekke og rad. */
    needle: (a, b, P, o) => { const n = 4 + o.tier * 2; for (let i = 0; i < n; i++) at(i * 55, () => { const q = jit(b, 12), an = Math.atan2(q.y - a.y, q.x - a.x), T = 0.17, v = Math.hypot(q.x - a.x, q.y - a.y) / T; add({ x: a.x, y: a.y, vx: Math.cos(an) * v, vy: Math.sin(an) * v, life: T, c: i % 2 ? '#fff' : P[1], k: 'ln', len: 0.06, w: 2, hold: 1 }); at(T * 1000, () => burst(q.x, q.y, P, 3, 60, 'sp', 3, 0.2)); }); at(190, () => after(b, o.ty, o.tier)); o.hit = 190; return 300 + n * 55; },
    /* Stikk og raske slag: korte støt som hagler mot målet, og et smell til slutt. */
    jab: (a, b, P, o) => { const n = 2 + o.tier, an = Math.atan2(b.y - a.y, b.x - a.x), T = 110 + (n - 1) * 70; streaks(a, b, [P[0], '#fff'], 6); for (let i = 0; i < n; i++) at(110 + i * 70, () => { const q = jit(b, 12); add({ x: q.x - Math.cos(an) * 16, y: q.y - Math.sin(an) * 16, vx: Math.cos(an) * 260, vy: Math.sin(an) * 260, life: 0.07, c: i % 2 ? '#fff' : P[1], k: 'ln', len: 0.06, w: 2, hold: 1 }); burst(q.x, q.y, P, 3, 60, 'sp', 3, 0.2); ring(q.x, q.y, '#fff', 2, 14, 0.14, 1); }); at(T, () => { impact(b, P, o.tier); after(b, o.ty, o.tier); }); o.hit = T; return T + 440; },
    /* Snurr: angriperen omgis av ringer som roterer før den braser inn. */
    spin: (a, b, P, o) => { for (let i = 0; i < 3; i++) add({ x: a.x, y: a.y + 6 - i * 6, s: 30 - i * 4, life: 0.26, c: P[i % 2], k: 'ri', w: 2, a0: i * 2, a1: i * 2 + 2.4, up: (p, dt) => { p.a0 += dt * 26; p.a1 += dt * 26; } }); streaks(a, b, [P[0], '#fff'], 8); at(170, () => { impact(b, P, o.tier); for (let i = 0; i < 2; i++) add({ x: b.x, y: b.y + 4 - i * 8, s: 34, life: 0.3, c: P[i], k: 'ri', w: 2, a0: i * 3, a1: i * 3 + 2.6, up: (p, dt) => { p.a0 += dt * 22; p.a1 += dt * 22; } }); after(b, o.ty, o.tier); }); o.hit = 170; return 640; }
  };
  /* Hvilken bevegelse et angrep får. Først etter navnet, så etter klasse og type. */
  const BY = [
    [/Leech Seed|Worry Seed/, 'seed'], [/Rollout|Ice Ball/, 'roll'], [/Pin Missile|Poison Sting|Bullet Seed|Icicle Spear|Spike Cannon|Barrage|Bonemerang|Rock Blast|Ice Shard|Vacuum Wave|Swift|Magical Leaf|Razor Leaf/, 'needle'], [/Fury Attack|Peck|Drill Peck|Horn Attack|Megahorn|Poison Jab|Needle Arm|Twineedle|Arm Thrust|Bone Club|Bone Rush|Quick Attack|Extreme Speed|Aqua Jet|Bullet Punch|Mach Punch|Feint|Fake Out|Sucker Punch|Shadow Sneak|Pursuit|Horn Drill|Double Kick|Double Hit|Dual Chop|Comet Punch|Tail Slap|Gear Grind|Triple Kick/, 'jab'], [/Rapid Spin|Gyro Ball|Flame Wheel|Volt Tackle|Wild Charge|Flare Blitz|Brave Bird|Double-Edge|Take Down|Head Charge|Giga Impact|Skull Bash|Wood Hammer|Dragon Rush|Zen Headbutt|Iron Head|Heavy Slam|Heat Crash|Steamroller|Drill Run/, 'spin'], [/Will-O-Wisp|Confuse Ray|Hex$/, 'wisp'], [/Spikes|Stealth Rock/, 'hazard'],
    [/Rain Dance|Sunny Day|Sandstorm|Hail|Trick Room|Gravity|Water Sport|Mud Sport/, 'weather'],
    [/Explosion|Self-Destruct|Eruption|Overheat|Blast Burn|Fire Blast|Draco Meteor|Giga Impact|Egg Bomb|Searing Shot|Blue Flare|V-create|Final Gambit|Judgment|Lava Plume/, 'boom'],
    [/Mud-Slap|Sand Attack|Powder|Spore|Sweet Scent|Smokescreen|Haze|^Mist$|Poison Gas|Smog|Cotton|String Shot|Spider Web|^Toxic$|^Flash$/, 'powder'],
    [/Bite|Crunch|Fang|Jaw/, 'bite'],
    [/Punch|Chop|Brick Break|Force Palm|Arm Thrust|Hammer|Close Combat|Superpower|Revenge|Slap|Pound|Uppercut|Rock Smash|Vital Throw|Seismic Toss|Submission|Circle Throw|Storm Throw|Low Sweep|Kick|Stomp|Counter|Reversal|Drain Punch|Strength|Slam|Headbutt|Body/, 'punch'],
    [/Scratch|Slash|^Cut$|Claw|Fury Swipes|X-Scissor|Leaf Blade|Psycho Cut|Air Slash|Aerial Ace|False Swipe|Fury Cutter|Cross Poison|Razor Shell|Sacred Sword|Air Cutter|Razor Wind|Whip|Razor Leaf|Guillotine|Horn/, 'slash'],
    [/Earthquake|Magnitude|Bulldoze|Earth Power|Fissure|^Dig$|Drill Run|Sand Tomb/, 'quake'],
    [/Rock Slide|Rock Tomb|Stone Edge|Ancient Power|Rock Throw|Rock Blast|Smack Down|Avalanche|Icicle Crash|Rock Wrecker|Head Smash/, 'fall'],
    [/Thunder|Shock|Spark|Discharge|Zap|Volt|Bolt|Wild Charge/, 'bolt'],
    [/Surf|Muddy Water|Waterfall|Whirlpool|^Dive$|Aqua Tail|Hydro Cannon/, 'wave'],
    [/[Bb]eam|Hydro Pump|Flash Cannon|Dragon Pulse|Tri Attack|Luster Purge|Techno Blast|Hyper Voice|Dark Pulse|Water Pulse|Aura Sphere/, 'beam'],
    [/Absorb|Drain|Leech Life|Dream Eater|Horn Leech|Pain Split/, 'drain'],
    [/Gust|Whirlwind|Twister|Hurricane|Silver Wind|Ominous Wind|Icy Wind|Tailwind|Defog|Leaf Tornado|Blizzard|Heat Wave/, 'wind'],
    [/Growl|Roar|Screech|Sing|Supersonic|Uproar|Snore|Bug Buzz|Chatter|Round|Echoed Voice|Metal Sound|Grass Whistle|Perish Song|Snarl|Howl|Heal Bell|Relic Song|Yawn/, 'sound'],
    [/Recover|Soft-Boiled|Roost|Synthesis|Moonlight|Morning Sun|^Rest$|Milk Drink|Slack Off|Aromatherapy|Wish|Refresh|Aqua Ring|Ingrain|Swallow|Heal Pulse|Heal Order/, 'heal'],
    [/Protect|Detect|Endure|Reflect|Light Screen|Safeguard|Barrier|Substitute|Lucky Chant|Magnet Rise|Iron Defense|Harden|Withdraw|Defense Curl|Acid Armor|Cosmic Power/, 'shield'],
    [/Shadow Ball|Energy Ball|Focus Blast|Electro Ball|Sludge Bomb|Mud Bomb|Zap Cannon|Weather Ball|Mist Ball|Seed Bomb|Octazooka|Gunk Shot|Magnet Bomb|Sludge Wave|Night Daze|Shadow Sneak/, 'ball']
  ];
  const CONTACT = new Set(['bite', 'punch', 'slash', 'strike', 'spin', 'roll', 'jab']);
  function kindOf(m) {
    for (const [re, k] of BY) if (re.test(m[0]) && !(m[4] === 0 && CONTACT.has(k)) && !(m[4] > 0 && (k === 'heal' || k === 'shield'))) return k;
    if (m[4] === 1) return 'strike';
    if (m[4] === 2) return [9, 10, 11, 14, 3, 4, 5, 6, 2, 15, 17].includes(m[1]) ? 'stream' : m[1] === 12 ? 'bolt' : m[1] === 13 ? 'psy' : 'ball';
    return m[17] === 1 || (m[12].length && m[12][0][1] > 0) ? 'buff' : 'psy';
  }
  /* ---------- EGNE ANIMASJONER (v2-kamp, kamp7): de 16 mest brukte angrepene som hadde en lånt eller generisk animasjon ----------
     Hver er bygget av de samme byggeklossene (add, fly, ring, burst, rays, impact, after) og følger kameraet. Setter o.hit (når det treffer) og gir lengden. */
  /* Byggeklossene for de egne (2D-utgaver av oppskriftene i c3/fx.js): FN = en fri form med egen tegning, jag2 = hakkete linje (lynet), tung = en flammetunge
     med mørk kjerne og forløp, sword = et sverd (blad, parerstang og skaft) som peker opp i sitt eget rom. */
  const c01 = k => k < 0 ? 0 : k > 1 ? 1 : k, seg = (f, a, b) => c01((f - a) / (b - a)), eo = k => 1 - Math.pow(1 - k, 3), eio = k => k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
  const FN = (ms, draw, o) => add(Object.assign({ k: 'fn', x: 0, y: 0, s: 1, life: ms / 1000, hold: 1, draw }, o || {}));
  const jag2 = (a, b, lv, amp) => { let P = [a, b], k = amp; for (let l = 0; l < lv; l++) { const Q = []; for (let i = 0; i < P.length - 1; i++) { const p = P[i], q = P[i + 1], dx = q[0] - p[0], dy = q[1] - p[1], len = Math.hypot(dx, dy) || 1, d = (R() - 0.5) * 2 * k * len; Q.push(p, [(p[0] + q[0]) / 2 - dy / len * d, (p[1] + q[1]) / 2 + dx / len * d]); } Q.push(P[P.length - 1]); P = Q; k *= 0.72; } return P; };
  const line2 = (g, P) => { g.beginPath(); P.forEach((q, i) => i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1])); };
  const tung = (g, x, y, w, h, sw, C) => { const gr = g.createLinearGradient(0, y, 0, y - h); gr.addColorStop(0, C[3]); gr.addColorStop(0.22, C[2]); gr.addColorStop(0.65, C[1]); gr.addColorStop(1, C[0]); g.fillStyle = gr; g.beginPath(); g.moveTo(x - w / 2, y); g.bezierCurveTo(x - w * 0.95, y - h * 0.32, x + sw - w * 0.6, y - h * 0.78, x + sw, y - h); g.bezierCurveTo(x + sw + w * 0.12, y - h * 0.84, x + w * 0.98, y - h * 0.36, x + w / 2, y); g.closePath(); g.fill(); };
  const sword = (g, len, w, C) => { const gr = g.createLinearGradient(-w, 0, w, 0); gr.addColorStop(0, C[2]); gr.addColorStop(0.5, C[0]); gr.addColorStop(1, C[1]); g.fillStyle = gr; g.beginPath(); g.moveTo(-w / 2, -6); g.lineTo(-w / 2, -len + w * 1.6); g.lineTo(0, -len); g.lineTo(w / 2, -len + w * 1.6); g.lineTo(w / 2, -6); g.closePath(); g.fill(); g.fillStyle = C[1]; g.fillRect(-w * 1.7, -8, w * 3.4, 3); g.fillStyle = C[2]; g.fillRect(-w * 0.35, -6, w * 0.7, 10); };
  const glow = (g, x, y, r, rgb, a) => { const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, `rgba(${rgb},${a})`); gr.addColorStop(1, `rgba(${rgb},0)`); g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); };
  const korn = (x, y, C, n, d, ms) => { for (let i = 0; i < n; i++) at(i * ms / n, () => { const an = R() * TAU, r = d * (0.7 + R() * 0.5); fly({ x: x + Math.cos(an) * r, y: y + Math.sin(an) * r }, { x, y }, ms * 0.6, { s: 2.5, c: C, k: 'sq' }); }); };
  const DARK = ['#c9b6e8', '#5b3f86', '#1d1430'];
  const OWN = {
    /* Leaf Blade: blader suser inn og legger seg til et langt blad, som hugger i en bue over målet og etterlater et grønt sveip. */
    'Leaf Blade': (a, b, P, o) => {
      const L = ['#efffc0', '#7fd14a', '#2f7a22'], T = 950, len = 62, n = 17, tF = 0.42, s0 = 0.5, s1 = 0.66, a0 = -1.0, a1 = 1.35, hx = b.x - 32, hy = b.y + 30;
      const angAt = f => a0 + (a1 - a0) * eio(seg(f, s0, s1)), tip = (an, fi) => [hx + Math.sin(an) * len * fi, hy - Math.cos(an) * len * fi];
      /* Bladformen bak bladene (et grønt, spisst blad som lyser når bladene har lagt seg), og sveipet etter hugget. */
      FN(T, (g, f) => { const an = angAt(f), e = seg(f, tF - 0.12, tF) * (1 - seg(f, s1, s1 + 0.1)); if (e > 0) { const [tx, ty] = tip(an, 1.08), nx = Math.cos(an), ny = Math.sin(an), gr = g.createLinearGradient(hx, hy, tx, ty); gr.addColorStop(0, L[2]); gr.addColorStop(0.5, L[1]); gr.addColorStop(1, L[0]); g.globalAlpha = 0.8 * e; g.fillStyle = gr; g.beginPath(); g.moveTo(hx - nx * 7, hy - ny * 7); g.quadraticCurveTo((hx + tx) / 2 - nx * 10, (hy + ty) / 2 - ny * 10, tx, ty); g.quadraticCurveTo((hx + tx) / 2 + nx * 10, (hy + ty) / 2 + ny * 10, hx + nx * 7, hy + ny * 7); g.closePath(); g.fill(); }
        const w = seg(f, s0 + 0.02, s1 + 0.1); if (w > 0 && w < 1) { const b1 = angAt(f) - 1.5708, b0 = Math.max(a0 - 1.5708, b1 - 1.2); g.globalAlpha = 0.85 * (1 - seg(f, s1, s1 + 0.12)); const gr = g.createRadialGradient(hx, hy, len * 0.5, hx, hy, len + 4); gr.addColorStop(0, 'rgba(160,230,90,0)'); gr.addColorStop(1, L[0]); g.fillStyle = gr; g.beginPath(); g.arc(hx, hy, len + 4, b0, b1); g.arc(hx, hy, len * 0.5, b1, b0, true); g.closePath(); g.fill(); } });
      for (let i = 0; i < n; i++) { const fi = (i + 1) / n, sx = b.x + (R() - 0.5) * 150, sy = b.y + (R() - 0.5) * 100, r0 = R() * TAU, d0 = 0.04 + i * 0.014;
        FN(T, (g, f) => { const k = eo(seg(f, d0, tF)), an = angAt(f), [tx, ty] = tip(an, fi), x = sx + (tx - sx) * k, y = sy + (ty - sy) * k, rot = r0 + (an - r0) * k, s = 9 + 4 * Math.sin(fi * Math.PI), fd = 1 - seg(f, 0.8, 1); if (fd <= 0) return;
          g.globalAlpha = fd; g.translate(x, y); g.rotate(rot); g.fillStyle = i % 3 ? L[1] : '#9be05c'; g.beginPath(); g.moveTo(0, -s); g.quadraticCurveTo(s * 0.6, 0, 0, s); g.quadraticCurveTo(-s * 0.6, 0, 0, -s); g.fill(); g.strokeStyle = L[2]; g.lineWidth = 1; g.beginPath(); g.moveTo(0, -s); g.lineTo(0, s); g.stroke(); }); }
      at(T * s1, () => { burst(b.x, b.y, L, 14, 120, 'lf', 6, 0.55, 40); after(b, o.ty, o.tier); });
      o.hit = Math.round(T * s1); return T;
    },
    /* Focus Blast: korn trekkes inn i en virvlende kule av kraft hos angriperen, kula kastes tungt og sprenges i en stor, oransje eksplosjon. */
    'Focus Blast': (a, b, P, o) => {
      const C = ['#fffbe8', '#ffd24a', '#ff8a30', '#c0401c'], T = 1050, tT = 0.42, tH = 0.68, ay0 = a.y - 8;
      const pos = f => { const k = eio(seg(f, tT, tH)); return [a.x + (b.x - a.x) * k, ay0 + (b.y - ay0) * k - Math.sin(Math.PI * k) * 12]; };
      korn(a.x, ay0, [C[0], C[1]], 16, 34, 380);
      FN(T, (g, f) => { if (f > tH + 0.01) return; const [x, y] = pos(f), r = 4 + 12 * eo(seg(f, 0, tT)), sp = f * 32; glow(g, x, y, r * 2.4, '255,170,60', 0.55);
        const cg = g.createRadialGradient(x, y, 1, x, y, r); cg.addColorStop(0, '#ffffff'); cg.addColorStop(0.35, C[1]); cg.addColorStop(0.8, C[2]); cg.addColorStop(1, C[3]); g.fillStyle = cg; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill();
        g.strokeStyle = 'rgba(255,245,210,0.9)'; g.lineWidth = 1.6; for (let i = 0; i < 3; i++) { g.beginPath(); g.arc(x, y, r * 1.35, sp + i * 2.1, sp + i * 2.1 + 1.1); g.stroke(); } });
      at(T * tH, () => { FN(440, (g, f) => { const r = 8 + 56 * eo(f), k = 1 - f, eg = g.createRadialGradient(b.x, b.y, 0, b.x, b.y, r); eg.addColorStop(0, `rgba(255,255,235,${k})`); eg.addColorStop(0.45, `rgba(255,190,80,${0.85 * k})`); eg.addColorStop(1, 'rgba(255,110,40,0)'); g.fillStyle = eg; g.beginPath(); g.arc(b.x, b.y, r, 0, TAU); g.fill(); });
        burst(b.x, b.y, C, 18, 170, 'rk', 4, 0.5, 220); flash('#ffe9b0', 0.12, 0.5); shake(420, 6, 0); after(b, o.ty, o.tier); });
      o.hit = Math.round(T * tH); return T;
    },
    /* Sacred Sword: et sverd av gull kommer ned i en lyssøyle ved siden av målet og hugger i en bred bue gjennom det. */
    'Sacred Sword': (a, b, P, o) => {
      const G = ['#fffef0', '#ffd75a', '#a8700e'], T = 950, s0 = 0.46, s1 = 0.62, hx = b.x - 30, hy = b.y + 30, a0 = -0.95, a1 = 1.45, len = 72;
      const angAt = f => a0 + (a1 - a0) * eio(seg(f, s0, s1));
      FN(T, (g, f) => { const k = seg(f, 0, 0.3), fd = 1 - seg(f, 0.8, 1); if (fd <= 0) return;
        if (f < s0) { g.globalAlpha = k * (1 - seg(f, s0 - 0.08, s0)); const lg = g.createLinearGradient(0, 0, 0, hy); lg.addColorStop(0, 'rgba(255,240,170,0)'); lg.addColorStop(1, 'rgba(255,240,170,0.5)'); g.fillStyle = lg; g.fillRect(hx - 16, 0, 32, hy); }
        const w = seg(f, s0, s1 + 0.1); if (w > 0 && w < 1) { const b1 = angAt(f) - 1.5708, b0 = Math.max(a0 - 1.5708, b1 - 1.3); g.globalAlpha = 0.8 * (1 - seg(f, s1, s1 + 0.12)); const gr = g.createRadialGradient(hx, hy, len * 0.4, hx, hy, len); gr.addColorStop(0, 'rgba(255,230,140,0)'); gr.addColorStop(1, G[0]); g.fillStyle = gr; g.beginPath(); g.arc(hx, hy, len, b0, b1); g.arc(hx, hy, len * 0.4, b1, b0, true); g.closePath(); g.fill(); }
        g.globalAlpha = Math.min(1, k * 1.6) * fd; glow(g, hx + Math.sin(angAt(f)) * len * 0.5, hy - Math.cos(angAt(f)) * len * 0.5, 30, '255,230,140', 0.35); g.translate(hx, hy - (1 - eo(k)) * 30); g.rotate(angAt(f)); sword(g, len, 9, G); });
      at(T * s1, () => { rays(b.x, b.y, ['#ffffff', G[1]], 10, 4, 34, 0.2, 2); burst(b.x, b.y, G, 12, 110, 'sp', 5); after(b, o.ty, o.tier); });
      o.hit = Math.round(T * s1); return T;
    },
    /* Surf: en bølge reiser seg bak angriperen, ruller over banen med skum på kammen og slår over målet. */
    'Surf': (a, b, P, o) => {
      const T = 1100, dir = b.x >= a.x ? 1 : -1, xs = dir > 0 ? -40 : 296, xe = b.x + dir * 70, base = 204, H = Math.max(80, base - (b.y - 40));
      const geo = f => { const m = eio(c01(f / 0.72)), front = xs + (xe - xs) * m, rise = Math.sin(Math.PI * c01(f / 0.86)), h = H * (0.4 + 0.6 * rise); return { front, h, crest: front - dir * 20, top: base - h }; };
      FN(T, (g, f) => { const { front, h, crest, top } = geo(f), back = front - dir * 260, fd = 1 - seg(f, 0.8, 1); if (fd <= 0) return; g.globalAlpha = fd;
        const gr = g.createLinearGradient(0, top, 0, base); gr.addColorStop(0, '#effcff'); gr.addColorStop(0.16, '#8fd2ff'); gr.addColorStop(0.55, '#2f80e2'); gr.addColorStop(1, '#163c96'); g.fillStyle = gr;
        g.beginPath(); g.moveTo(back, base); g.lineTo(back, base - h * 0.3); g.bezierCurveTo(back + dir * 130, base - h * 0.45, crest - dir * 46, top - 6, crest, top); g.bezierCurveTo(crest + dir * 24, top - 4, front + dir * 16, top + h * 0.24, front, top + h * 0.42);
        g.bezierCurveTo(front - dir * 10, top + h * 0.36, front - dir * 6, top + h * 0.62, front + dir * 6, base); g.closePath(); g.fill();
        g.strokeStyle = '#ffffff'; g.lineCap = 'round'; g.lineWidth = 3; g.beginPath(); g.moveTo(crest - dir * 40, top + 12); g.quadraticCurveTo(crest - dir * 12, top - 5, crest + dir * 18, top + 5); g.stroke();
        g.globalAlpha = 0.5 * fd; g.lineWidth = 1.5; for (let i = 1; i < 4; i++) { g.beginPath(); g.moveTo(back + dir * i * 50, base - h * 0.28 + i * 6); g.quadraticCurveTo(back + dir * (i * 50 + 25), base - h * 0.36 + i * 6, back + dir * (i * 50 + 50), base - h * 0.28 + i * 6); g.stroke(); } });
      for (let i = 0; i < 24; i++) at(i * T * 0.7 / 24, () => { const { crest, top } = geo((i * 0.7) / 24); for (let k = 0; k < 2; k++) add({ x: crest + (R() - 0.5) * 10, y: top + 2, vx: dir * (40 + R() * 60), vy: -70 - R() * 60, ay: 300, s: 3 + R() * 2, life: 0.45, c: ['#ffffff', '#bfe8ff'], k: 'dr' }); });
      at(T * 0.6, () => { burst(b.x, b.y - 14, ['#ffffff', '#9fdcff', '#3f8ee0'], 24, 160, 'dr', 5, 0.6, 280); shake(420, 4, 2); after(b, o.ty, o.tier); });
      o.hit = Math.round(T * 0.6); return T;
    },
    /* Moonblast: en rosa måne med kratre vokser fram over angriperen mens korn samles, kastes i en bue og sprenges i rosa lys over målet. */
    'Moonblast': (a, b, P, o) => {
      const T = 1050, tT = 0.48, tH = 0.76, mx = a.x + (b.x - a.x) * 0.12, my = Math.max(24, a.y - 74);
      const pos = f => { const k = eio(seg(f, tT, tH)); return [mx + (b.x - mx) * k, my + (b.y - my) * k - Math.sin(Math.PI * k) * 22]; };
      korn(mx, my, ['#ffffff', '#ffb3dc'], 18, 38, 460);
      FN(T, (g, f) => { if (f > tH + 0.01) return; const [x, y] = pos(f), r = 4 + 18 * eo(seg(f, 0, 0.44)); glow(g, x, y, r * 2.8, '255,185,225', 0.7);
        const mg = g.createRadialGradient(x - r * 0.35, y - r * 0.35, r * 0.15, x, y, r); mg.addColorStop(0, '#fffafd'); mg.addColorStop(0.7, '#ffd3ea'); mg.addColorStop(1, '#e389bb'); g.fillStyle = mg; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill();
        g.fillStyle = 'rgba(210,105,165,0.38)'; for (const [cx, cy, cr] of [[0.32, 0.18, 0.22], [-0.28, 0.36, 0.14], [0.06, -0.38, 0.12], [-0.4, -0.1, 0.09]]) { g.beginPath(); g.arc(x + cx * r, y + cy * r, cr * r, 0, TAU); g.fill(); } });
      add({ k: 'fn', x: mx, y: my, s: 1, life: T / 1000, hold: 1, draw: () => {}, up: p => { const f = p.t / p.life; if (f > tT && f < tH) { const [x, y] = pos(f); if (R() < 0.9) add({ x: x + (R() - 0.5) * 8, y: y + (R() - 0.5) * 8, s: 3, life: 0.32, c: ['#ffffff', '#ffb3dc'], k: 'sp' }); } } });
      at(T * tH, () => { FN(380, (g, f) => { glow(g, b.x, b.y, 10 + 50 * eo(f), '255,200,232', 0.9 * (1 - f)); }); burst(b.x, b.y, ['#ffffff', '#ffb3dc', '#e0609f'], 20, 130, 'sp', 5, 0.6, 20); flash('#ffe0f2', 0.1, 0.45); after(b, o.ty, o.tier); });
      o.hit = Math.round(T * tH); return T;
    },
    /* Seed Flare: frø kastes i en bue og lander rundt målet, så bryter bakken under det opp i en kuppel av grønt lys med korn som spruter. */
    'Seed Flare': (a, b, P, o) => {
      const T = 1050, tH = 0.5, gx = b.x, gy = b.y + 24;
      for (let i = 0; i < 12; i++) at(i * 22, () => fly(a, { x: gx + (R() - 0.5) * 70, y: gy + (R() - 0.5) * 10 }, 300, { s: 9, c: ['#c4f57a', '#4f9a2a'], k: 'lf', arc: 30, vr: 9 }));
      FN(T, (g, f) => { const k = eo(seg(f, tH - 0.04, tH + 0.2)), fd = 1 - seg(f, 0.72, 1); if (k <= 0 || fd <= 0) return; const w = 22 + 66 * k, h = 14 + 74 * k; g.globalAlpha = fd;
        const gr = g.createRadialGradient(gx, gy, 2, gx, gy - h * 0.3, Math.max(w, h)); gr.addColorStop(0, 'rgba(255,255,240,0.95)'); gr.addColorStop(0.4, 'rgba(200,250,140,0.8)'); gr.addColorStop(1, 'rgba(90,190,60,0)'); g.fillStyle = gr; g.beginPath(); g.ellipse(gx, gy, w, h, 0, Math.PI, TAU); g.fill(); });
      at(T * tH, () => { for (let i = 0; i < 26; i++) add({ x: gx + (R() - 0.5) * 60, y: gy, vx: (R() - 0.5) * 80, vy: -120 - R() * 120, ay: 120, s: 3, life: 0.55, c: ['#ffffff', '#c8f58a', '#6fcf5a'], k: 'sq' }); flash('#effad0', 0.14, 0.5); shake(460, 5, 1); after(b, o.ty, o.tier); });
      o.hit = Math.round(T * tH); return T;
    },
    /* Extrasensory: et stort øye åpner seg over målet, pupillen lyser opp, og et rosa trykk slår ned i målet. */
    'Extrasensory': (a, b, P, o) => {
      const T = 950, tH = 0.5, ex = b.x, ey = b.y - 30, W = 36;
      FN(T, (g, f) => { const op = eo(seg(f, 0.05, 0.34)) * (1 - seg(f, 0.78, 0.95)), h = 15 * op; if (op <= 0.01) return; glow(g, ex, ey, 54, '220,120,240', 0.35 * op);
        g.fillStyle = '#fff6ff'; g.beginPath(); g.moveTo(ex - W, ey); g.quadraticCurveTo(ex, ey - h * 2, ex + W, ey); g.quadraticCurveTo(ex, ey + h * 2, ex - W, ey); g.fill();
        g.strokeStyle = '#5e2f7a'; g.lineWidth = 2; g.stroke(); g.save(); g.clip(); const ir = 13, ig = g.createRadialGradient(ex, ey, 1, ex, ey, ir); ig.addColorStop(0, '#ffd2ff'); ig.addColorStop(0.5, P[1]); ig.addColorStop(1, '#5e2f7a'); g.fillStyle = ig; g.beginPath(); g.arc(ex, ey, ir, 0, TAU); g.fill();
        const fl = seg(f, tH - 0.06, tH) * (1 - seg(f, tH, tH + 0.12)); g.fillStyle = fl > 0 ? `rgba(255,255,255,${0.6 + 0.4 * fl})` : '#1b0d24'; g.beginPath(); g.ellipse(ex, ey, 3 + 3 * fl, 9, 0, 0, TAU); g.fill(); g.restore(); });
      at(T * tH, () => { FN(360, (g, f) => { glow(g, b.x, b.y, 12 + 46 * eo(f), '240,150,255', 0.8 * (1 - f)); }); flash('#f3d6ff', 0.1, 0.35); after(b, o.ty, o.tier); });
      o.hit = Math.round(T * tH); return T;
    },
    /* Techno Blast: et sekskantet sikte lades og roterer foran angriperen, og en tykk, mekanisk stråle i drivens farge slår inn med sekskanter. */
    'Techno Blast': (a, b, P, o) => {
      const T = 1000, t0 = 0.36, t1 = 0.7, an = Math.atan2(b.y - a.y, b.x - a.x), d = Math.hypot(b.x - a.x, b.y - a.y), cx = a.x + Math.cos(an) * 14, cy = a.y + Math.sin(an) * 14;
      const hexP = (g, x, y, r, rot) => { g.beginPath(); for (let i = 0; i < 6; i++) { const q = rot + i / 6 * TAU; g[i ? 'lineTo' : 'moveTo'](x + Math.cos(q) * r, y + Math.sin(q) * r); } g.closePath(); };
      FN(T, (g, f) => { const k = eo(seg(f, 0, t0)), fd = 1 - seg(f, t1, t1 + 0.1); if (fd > 0) { g.globalAlpha = fd; glow(g, cx, cy, 30 * k + 4, '255,255,255', 0.5); g.strokeStyle = P[1]; g.lineWidth = 2.5; hexP(g, cx, cy, 6 + 12 * k, f * 8); g.stroke(); g.lineWidth = 1.5; hexP(g, cx, cy, 3 + 6 * k, -f * 10); g.stroke(); }
        const bm = seg(f, t0, t0 + 0.05) * (1 - seg(f, t1, t1 + 0.08)); if (bm > 0) { g.globalAlpha = bm; g.translate(cx, cy); g.rotate(an); const lg = g.createLinearGradient(0, -9, 0, 9); lg.addColorStop(0, P[2]); lg.addColorStop(0.3, P[1]); lg.addColorStop(0.5, '#ffffff'); lg.addColorStop(0.7, P[1]); lg.addColorStop(1, P[2]); g.fillStyle = lg; g.fillRect(0, -9, d, 18);
          g.fillStyle = 'rgba(255,255,255,0.75)'; for (let i = 0; i < 6; i++) { const x = ((f * 900 + i * d / 6) % d); g.fillRect(x, -9, 3, 18); } } });
      at(T * t1 - 60, () => { for (let i = 0; i < 6; i++) add({ x: b.x + (R() - 0.5) * 30, y: b.y + (R() - 0.5) * 30, s: 8 + R() * 8, gs: 10, life: 0.4, c: [P[0], P[1]], k: 'hx', vr: 4 }); impact(b, P, 2); shake(360, 4, 1); after(b, o.ty, o.tier); });
      o.hit = Math.round(T * t1 - 60); return T;
    },
    /* Sucker Punch: skyggen under målet blir mørk, og en knyttneve av skygge skyter opp av den og treffer før målet rekker å reagere. */
    'Sucker Punch': (a, b, P, o) => {
      const T = 700, tH = 0.44, fy0 = b.y + 26;
      FN(T, (g, f) => { const k = eo(seg(f, 0, 0.25)) * (1 - seg(f, 0.75, 1)); g.globalAlpha = 0.75 * k; g.fillStyle = '#140c22'; g.beginPath(); g.ellipse(b.x, fy0, 26, 8, 0, 0, TAU); g.fill();
        const u = eio(seg(f, 0.25, tH)) * (1 - seg(f, tH + 0.12, tH + 0.3)); if (u > 0) { const y = fy0 - 58 * u; g.globalAlpha = 1; g.fillStyle = DARK[1]; g.fillRect(b.x - 9, y + 14, 18, fy0 - y - 14); g.fillStyle = DARK[2]; g.beginPath(); g.ellipse(b.x, y + 6, 17, 15, 0, 0, TAU); g.fill();
          g.fillStyle = DARK[2]; for (let i = -1; i <= 2; i++) { g.beginPath(); g.arc(b.x + i * 8 - 4, y - 7, 5, 0, TAU); g.fill(); } g.strokeStyle = DARK[0]; g.lineWidth = 2; g.beginPath(); g.ellipse(b.x, y + 6, 17, 15, 0, Math.PI * 1.05, Math.PI * 1.95); g.stroke(); } });
      at(T * tH, () => { add({ x: b.x, y: b.y, s: 24, gs: -90, life: 0.2, c: ['#ffffff', DARK[0], DARK[1]], k: 'ci' }); burst(b.x, b.y, DARK, 10, 100, 'sq', 3); after(b, o.ty, o.tier); });
      o.hit = Math.round(T * tH); return T;
    },
    /* Secret Sword: et langt, blått sverd av lys ved siden av målet hugger ned gjennom det og opp igjen, og etterlater et kors av blått lys. */
    'Secret Sword': (a, b, P, o) => {
      const B2 = ['#f2fbff', '#7cc4ff', '#2a6fd6'], T = 1000, hx = b.x - 36, hy = b.y + 16, len = 92, s0 = 0.36, s1 = 0.5, s2 = 0.64;
      const angAt = f => f < s1 ? -0.4 + 2.0 * eio(seg(f, s0, s1)) : 1.6 - 1.9 * eio(seg(f, s1, s2));
      FN(T, (g, f) => { const k = seg(f, 0, 0.26), fd = 1 - seg(f, 0.82, 1); if (fd <= 0) return; const an = angAt(f);
        for (const [q0, q1] of [[s0, s1], [s1, s2]]) { const w = seg(f, q0, q1 + 0.12); if (w > 0 && w < 1) { const A = q0 === s0 ? [-0.4, Math.min(1.6, an)] : [Math.max(-0.3, an), 1.6]; g.globalAlpha = 0.7 * (1 - seg(f, q1, q1 + 0.14)); const gr = g.createRadialGradient(hx, hy, len * 0.55, hx, hy, len); gr.addColorStop(0, 'rgba(120,190,255,0)'); gr.addColorStop(1, B2[0]); g.fillStyle = gr; g.beginPath(); g.arc(hx, hy, len, A[0] - 1.5708, A[1] - 1.5708); g.arc(hx, hy, len * 0.55, A[1] - 1.5708, A[0] - 1.5708, true); g.closePath(); g.fill(); } }
        g.globalAlpha = Math.min(1, k * 1.6) * fd; glow(g, hx + Math.sin(an) * len * 0.6, hy - Math.cos(an) * len * 0.6, 26, '140,200,255', 0.4); g.translate(hx, hy); g.rotate(an); sword(g, len, 6, B2); });
      at(T * s1, () => { rays(b.x, b.y, ['#ffffff', B2[1]], 10, 4, 36, 0.2, 2); burst(b.x, b.y, B2, 12, 110, 'dr', 4); after(b, o.ty, o.tier); });
      at(T * s2, () => burst(b.x, b.y, B2, 8, 90, 'dr', 4));
      o.hit = Math.round(T * s1); return T;
    },
    /* Thunder: himmelen mørkner, og et tykt, hakkete lyn med greiner slår ned fra toppen av skjermen i målet, så ett til. */
    'Thunder': (a, b, P, o) => {
      const C = ['#fffbe0', '#ffe14a', '#f0a010'], T = 950;
      FN(T, (g, f) => { const k = Math.min(seg(f, 0, 0.14), 1 - seg(f, 0.7, 1)), gr = g.createLinearGradient(0, 0, 0, b.y + 30); gr.addColorStop(0, `rgba(12,12,34,${0.6 * k})`); gr.addColorStop(1, 'rgba(12,12,34,0)'); g.fillStyle = gr; g.fillRect(0, 0, 256, b.y + 30); });
      const strike = (ms, dx) => at(ms, () => { const main = jag2([b.x + dx + (R() - 0.5) * 30, -6], [b.x, b.y - 2], 5, 0.32), br = [0, 1].map(() => { const i = 3 + Math.floor(R() * (main.length - 8)), s = main[i]; return jag2(s, [s[0] + (R() - 0.5) * 60, s[1] + 18 + R() * 26], 3, 0.36); });
        FN(440, (g, f) => { const k = 1 - seg(f, 0.3, 1); g.lineCap = 'round'; g.lineJoin = 'round'; g.globalCompositeOperation = 'lighter';
          for (const [w, c, al] of [[12, C[2], 0.28], [6, C[1], 0.7], [2.4, '#ffffff', 1]]) { g.strokeStyle = c; g.globalAlpha = al * k; g.lineWidth = w; line2(g, main); g.stroke(); g.lineWidth = w * 0.55; br.forEach(q => { line2(g, q); g.stroke(); }); } });
        flash('#fffbe6', 0.09, 0.7); burst(b.x, b.y, C, 14, 140, 'ln', 3, 0.3, 0); shake(260, 5, 0); });
      strike(150, 0); strike(400, 10); at(150, () => after(b, o.ty, o.tier));
      o.hit = 150; return T;
    },
    /* Blue Flare: en blå ildkule slår inn, og flammetunger med mørk kjerne slår opp rundt målet og omslutter det, med gnister og blått slør. */
    'Blue Flare': (a, b, P, o) => {
      const C = ['#ffffff', '#9fe0ff', '#3f8cff', '#2456c8'], CI = ['#ffffff', '#ffffff', '#d8f3ff', '#8fd0ff'], T = 1050, fy = b.y + 24;
      fly(a, b, 240, { s: 9, c: ['#ffffff', C[1]], k: 'ci', up: p => { if (R() < 0.8) add({ x: p.x, y: p.y, s: 6, gs: -14, life: 0.2, c: [C[1], C[2]], k: 'fl' }); } });
      const TG = Array.from({ length: 7 }, (_, i) => ({ dx: (i - 3) * 9 + (R() - 0.5) * 6, h: 30 + R() * 18 + (3 - Math.abs(i - 3)) * 8, w: 17 + R() * 7, ph: R() * TAU, d: 0.24 + Math.abs(i - 3) * 0.03 }));
      FN(T, (g, f) => { const fd = 1 - seg(f, 0.8, 1); if (fd <= 0) return; glow(g, b.x, b.y - 8, 64, '120,190,255', 0.45 * fd * seg(f, 0.2, 0.35));
        for (const t of TG) { const k = eo(seg(f, t.d, t.d + 0.24)) * fd; if (k <= 0) continue; const hh = t.h * k * (1 + 0.12 * Math.sin(f * 34 + t.ph)), sw = Math.sin(f * 22 + t.ph) * 6; g.globalAlpha = 0.95 * Math.min(1, k * 1.5); tung(g, b.x + t.dx, fy, t.w * (0.8 + 0.2 * k), hh, sw, C); g.globalAlpha = 0.7 * Math.min(1, k * 1.5); tung(g, b.x + t.dx, fy, t.w * 0.4, hh * 0.5, sw * 0.7, CI); }
        for (let i = 0; i < 5; i++) { const q = (f * 2.2 + i / 5) % 1, x = b.x + Math.sin(i * 2.3 + f * 9) * 18, y = fy - 40 - q * 40, r = 6 * (1 - q); if (f > 0.3 && r > 0.5) { g.globalAlpha = 0.8 * (1 - q) * fd; tung(g, x, y, r * 2, r * 3, 0, C); } } });
      at(240, () => { flash('#d6ecff', 0.1, 0.5); shake(400, 4, 1); });
      for (let i = 0; i < 14; i++) at(280 + i * 40, () => add({ x: b.x + (R() - 0.5) * 50, y: b.y + 8, vy: -110 - R() * 60, s: 3, life: 0.4, c: ['#ffffff', C[1]], k: 'sq' }));
      o.hit = 300; return T;
    },
    /* Dazzling Gleam: en stor stjerne av lys vokser fram hos angriperen, og en vifte av rosa og hvite stråler feier over banen og målet. */
    'Dazzling Gleam': (a, b, P, o) => {
      const T = 900, tH = 0.42, an0 = Math.atan2(b.y - a.y, b.x - a.x);
      FN(T, (g, f) => { const k = eo(seg(f, 0, 0.3)), fd = 1 - seg(f, 0.75, 1); if (fd <= 0) return; g.globalAlpha = fd; glow(g, a.x, a.y, 20 + 30 * k, '255,230,245', 0.8);
        g.fillStyle = '#ffffff'; g.beginPath(); for (let i = 0; i < 16; i++) { const r = i % 2 ? 5 * k : 20 * k, q = i / 16 * TAU + f * 2; g[i ? 'lineTo' : 'moveTo'](a.x + Math.cos(q) * r, a.y + Math.sin(q) * r); } g.closePath(); g.fill();
        const sw = seg(f, 0.28, 0.62); if (sw > 0) { g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.55 * (1 - seg(f, 0.6, 0.8)); for (let i = -3; i <= 3; i++) { const q = an0 + i * 0.16 + Math.sin(f * 6) * 0.04, L = 40 + 260 * eo(sw); g.fillStyle = i % 2 ? '#ffd6ec' : '#ffffff'; g.beginPath(); g.moveTo(a.x, a.y); g.lineTo(a.x + Math.cos(q - 0.05) * L, a.y + Math.sin(q - 0.05) * L); g.lineTo(a.x + Math.cos(q + 0.05) * L, a.y + Math.sin(q + 0.05) * L); g.closePath(); g.fill(); } } });
      at(T * tH, () => { flash('#fff0f8', 0.14, 0.55); for (let i = 0; i < 14; i++) at(i * 20, () => add({ x: b.x + (R() - 0.5) * 44, y: b.y + (R() - 0.5) * 36, s: 7, gs: -12, life: 0.4, c: ['#ffffff', '#ffb3dc'], k: 'sp' })); after(b, o.ty, o.tier); });
      o.hit = Math.round(T * tH); return T;
    },
    /* Knock Off: en mørk hånd feier i en bred bue gjennom målet, og gjenstanden det holdt, slås løs og snurrer av gårde. */
    'Knock Off': (a, b, P, o) => {
      const T = 900, tH = 0.3, dx = b.x > 128 ? 1 : -1, hx = b.x + 24 * dx, hy = b.y + 22, r0 = 46;
      FN(T, (g, f) => { const w = seg(f, 0.08, tH + 0.08); if (w > 0 && w < 1) { const q1 = -Math.PI * 0.95 + Math.PI * 0.9 * eio(w), q0 = Math.max(-Math.PI * 0.95, q1 - 1.4); g.globalAlpha = 0.9 * (1 - seg(f, tH, tH + 0.12)); g.fillStyle = DARK[1]; g.beginPath(); g.arc(hx, hy, r0, q0, q1); g.arc(hx, hy, r0 * 0.55, q1, q0, true); g.closePath(); g.fill(); g.strokeStyle = DARK[0]; g.lineWidth = 2; g.beginPath(); g.arc(hx, hy, r0, q0, q1); g.stroke(); }
        const it = seg(f, tH, 1); if (it > 0 && it < 1) { const x = b.x - dx * 4 + dx * 120 * it, y = b.y - 10 - 80 * it + 140 * it * it; g.translate(x, y); g.rotate(it * 12); g.fillStyle = '#ff9a2a'; g.beginPath(); g.arc(0, 0, 8, 0, TAU); g.fill(); g.fillStyle = '#ffe0a0'; g.beginPath(); g.arc(-3, -3, 3, 0, TAU); g.fill(); g.fillStyle = '#3f8c2e'; g.beginPath(); g.ellipse(4, -9, 5, 2.5, -0.5, 0, TAU); g.fill(); g.fillRect(-1, -11, 2, 5); } });
      at(T * tH, () => { impact(b, DARK, 1); after(b, o.ty, o.tier); });
      o.hit = Math.round(T * tH); return T;
    },
    /* Confusion: bølger av sinnskraft vrir seg innover rundt hodet til målet i et rosa slør, så vrir hele målet seg. */
    'Confusion': (a, b, P, o) => {
      const T = 850, tH = 0.5, cx = b.x, cy = b.y - 18;
      FN(T, (g, f) => { const fd = 1 - seg(f, 0.8, 1); if (fd <= 0) return; glow(g, cx, cy, 48, '240,150,240', 0.3 * fd);
        for (let i = 0; i < 4; i++) { const q = c01(f * 1.4 - i * 0.16); if (q <= 0 || q >= 1) continue; const r = 46 * (1 - eo(q)) + 6; g.globalAlpha = 0.95 * Math.sin(Math.PI * q) * fd; g.fillStyle = i % 2 ? '#9a4fd0' : '#ffffff';
          g.beginPath(); for (let j = 0; j <= 48; j++) { const t = j / 48 * TAU, rr = r * (1 + 0.16 * Math.sin(t * 5 + f * 30 + i)); g[j ? 'lineTo' : 'moveTo'](cx + Math.cos(t) * rr, cy + Math.sin(t) * rr * 0.75); } for (let j = 48; j >= 0; j--) { const t = j / 48 * TAU, rr = (r - 4) * (1 + 0.16 * Math.sin(t * 5 + f * 30 + i)); g.lineTo(cx + Math.cos(t) * rr, cy + Math.sin(t) * rr * 0.75); } g.closePath(); g.fill(); }
        g.globalAlpha = 0.9 * fd * seg(f, 0.1, 0.25); g.strokeStyle = '#6a2a98'; g.lineWidth = 2.5; g.beginPath(); for (let j = 0; j <= 60; j++) { const t = j / 60 * 3 * TAU, rr = 3 + j * 0.62; g[j ? 'lineTo' : 'moveTo'](cx + Math.cos(t + f * 14) * rr, cy + Math.sin(t + f * 14) * rr * 0.75); } g.stroke(); });
      at(T * tH, () => { flash(P[0], 0.08, 0.3); after(b, o.ty, o.tier); });
      o.hit = Math.round(T * tH); return T;
    },
    /* Assurance: et mørkt slag med tre klør, og et ekko av det samme som slår hardere, med en mørk sprengning. */
    'Assurance': (a, b, P, o) => {
      const T = 800, h1 = 0.22, h2 = 0.5;
      const claw = (f0, sc) => FN(T, (g, f) => { const w = seg(f, f0 - 0.06, f0 + 0.04) * (1 - seg(f, f0 + 0.08, f0 + 0.2)); if (w <= 0) return; g.globalAlpha = w; g.strokeStyle = DARK[1]; g.lineCap = 'round';
        for (let i = -1; i <= 1; i++) { g.lineWidth = 4 * sc; g.beginPath(); g.moveTo(b.x - 22 * sc + i * 9, b.y - 22 * sc); g.lineTo(b.x + 18 * sc + i * 9, b.y + 20 * sc); g.stroke(); g.strokeStyle = DARK[0]; g.lineWidth = 1.5; g.stroke(); g.strokeStyle = DARK[1]; } });
      claw(h1, 1); claw(h2, 1.4);
      at(T * h1, () => impact(b, DARK, 1));
      at(T * h2, () => { FN(380, (g, f) => { const r = 8 + 40 * eo(f), k = 1 - f, eg = g.createRadialGradient(b.x, b.y, 0, b.x, b.y, r); eg.addColorStop(0, `rgba(20,10,30,${0.9 * k})`); eg.addColorStop(0.7, `rgba(90,60,140,${0.7 * k})`); eg.addColorStop(1, 'rgba(160,120,220,0)'); g.fillStyle = eg; g.beginPath(); g.arc(b.x, b.y, r, 0, TAU); g.fill(); }); burst(b.x, b.y, DARK, 12, 120, 'sq', 4); shake(300, 4, 0); after(b, o.ty, o.tier); });
      o.hit = Math.round(T * h2); return T;
    },
  };
  /* ---------- SIGNATURANGREPENE TIL DE LEGENDARISKE (v2, Fable 15.12; briefen dev/steg7/kamp/signatur_fable.md) ----------
     Hvert er laget for én art: en tydelig oppladning hos angriperen, ett treff (o.hit) og et ettersmell hos målet, høyst rundt 1,6 s i vanlig fart.
     Tegnet med kode som de 16 over og bak samme nøkkel (FXOWN: 'Roar of Time=0' gir den gamle). Ingen egne kamerabevegelser, bare shake.
     SIG binder en signatur til arten der angrepet i appen har et annet navn: Kyogre sin Water Spout, Groudon sin Eruption og Rayquaza sin Outrage
     (Origin Pulse, Precipice Blades og Dragon Ascent finnes ikke som angrep i appen), og Kyurem sin Blizzard i raid (Glaciate). Andre arter som bruker
     de angrepene, får animasjonen de hadde. */
  const lerp = (a, b, k) => a + (b - a) * k, bell = k => Math.sin(Math.PI * c01(k)), ein = k => c01(k) * c01(k), eback = k => { const q = c01(k) - 1; return 1 + 2.7 * q * q * q + 1.7 * q * q; };
  /* Bakken under en figur (midten er litt under midten av bildet), og aldri under tekstboksen. */
  const feet = p => Math.min(150, p.y + 22);
  /* Midten av en form med radius r hos en figur: aldri så lavt at formen går ned i tekstboksen (den dekker banen fra y 144). */
  const vis = (y, r) => Math.min(y, 142 - r);
  /* Et slør over hele banen (himmelen mørkner, havet stiger, varmen slår opp): et forløp ovenfra og ned som toner inn og ut. */
  const veil = (ms, top, bot, a, t0, t1) => FN(ms, (g, f) => { const k = Math.min(seg(f, 0, t0 || 0.16), 1 - seg(f, t1 || 0.78, 1)); if (k <= 0) return; const gr = g.createLinearGradient(0, 0, 0, 192); gr.addColorStop(0, top); gr.addColorStop(1, bot); g.globalAlpha = a * k; g.fillStyle = gr; g.fillRect(0, 0, 256, 192); });
  /* Et bånd som smalner langs punktene Q: bredden w0 ved det første og w1 ved det siste (stråler, haler, halefjær). */
  const band = (g, Q, w0, w1, c) => { g.strokeStyle = c; g.lineCap = 'round'; const n = Q.length - 1; for (let i = 0; i < n; i++) { g.lineWidth = Math.max(0.5, lerp(w0, w1, i / n)); g.beginPath(); g.moveTo(Q[i][0], Q[i][1]); g.lineTo(Q[i + 1][0], Q[i + 1][1]); g.stroke(); } };
  const bz2 = (p, q, r, t) => { const u = 1 - t; return [u * u * p[0] + 2 * u * t * q[0] + t * t * r[0], u * u * p[1] + 2 * u * t * q[1] + t * t * r[1]]; };
  const star4 = (g, x, y, s, c) => { g.fillStyle = c; g.beginPath(); g.moveTo(x, y - s); g.lineTo(x + s * 0.16, y - s * 0.16); g.lineTo(x + s, y); g.lineTo(x + s * 0.16, y + s * 0.16); g.lineTo(x, y + s); g.lineTo(x - s * 0.16, y + s * 0.16); g.lineTo(x - s, y); g.lineTo(x - s * 0.16, y - s * 0.16); g.closePath(); g.fill(); };
  /* Felles former for signaturene og forvarslene deres: havflaten, lyskula, magmasprekken, deltategnet, uret, perlen og solskiva med regnbuevifte. */
  const MAGM = ['#fff3b0', '#ffb02a', '#ff5a1a', '#8a1c08'], GULL = ['#fffbe0', '#ffd84a', '#c98a12'], TIMC = ['#ffffff', '#bcd6ff', '#5f8cf0', '#1c2a8a'], TIMM = '#c58bff', PERL = ['#ffffff', '#ffc9ea', '#ff7cc4', '#c2338a', '#5a1552'], REGN = ['#ff5a5a', '#ffa040', '#ffe24a', '#6fe07a', '#5fd0ff', '#6f8cff', '#c07aff'];
  const sgSea = (g, lv, f) => { const y = x => lv + Math.sin(x * 0.07 + f * 24) * 2.4 + Math.sin(x * 0.19 - f * 33) * 1.3, gr = g.createLinearGradient(0, lv, 0, 192); gr.addColorStop(0, 'rgba(70,160,255,0.36)'); gr.addColorStop(1, 'rgba(6,20,96,0.78)'); g.fillStyle = gr;
    g.beginPath(); g.moveTo(0, 192); for (let x = 0; x <= 256; x += 8) g.lineTo(x, y(x)); g.lineTo(256, 192); g.closePath(); g.fill();
    g.strokeStyle = 'rgba(215,246,255,0.85)'; g.lineWidth = 1.3; g.beginPath(); for (let x = 0; x <= 256; x += 8) g[x ? 'lineTo' : 'moveTo'](x, y(x)); g.stroke(); };
  const sgOrb = (g, x, y, r, pu) => { glow(g, x, y, r * 2.6 * pu, '70,170,255', 0.75); const og = g.createRadialGradient(x - r * 0.3, y - r * 0.3, 0.5, x, y, Math.max(1, r)); og.addColorStop(0, '#ffffff'); og.addColorStop(0.45, '#9fe2ff'); og.addColorStop(1, '#1e5bd8'); g.fillStyle = og; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); };
  const sgMagma = (g, Q, fd) => { if (Q.length < 2) return; g.lineJoin = 'round'; g.lineCap = 'round'; g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.5 * fd; g.strokeStyle = MAGM[2]; g.lineWidth = 10; line2(g, Q); g.stroke(); g.globalCompositeOperation = 'source-over'; g.globalAlpha = fd; g.strokeStyle = MAGM[3]; g.lineWidth = 4.8; line2(g, Q); g.stroke(); g.strokeStyle = MAGM[1]; g.lineWidth = 2.8; line2(g, Q); g.stroke(); g.strokeStyle = MAGM[0]; g.lineWidth = 1.2; line2(g, Q); g.stroke(); };
  const sgDelta = (g, x, y, s, al) => { const tri = q => { g.beginPath(); g.moveTo(x, y - q); g.lineTo(x - q * 0.866, y + q * 0.5); g.lineTo(x + q * 0.866, y + q * 0.5); g.closePath(); };
    g.lineJoin = 'round'; g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.35 * al; g.strokeStyle = GULL[2]; g.lineWidth = 9; tri(s); g.stroke(); g.globalCompositeOperation = 'source-over'; g.globalAlpha = al; g.strokeStyle = GULL[1]; g.lineWidth = 4; tri(s); g.stroke(); g.strokeStyle = GULL[0]; g.lineWidth = 1.5; tri(s); g.stroke(); g.globalAlpha = 0.7 * al; g.strokeStyle = GULL[1]; g.lineWidth = 1.5; tri(s * 0.55); g.stroke(); };
  const sgDial = (g, x, y, r, th, tm, al) => { if (al <= 0 || r < 2) return; g.globalAlpha = al; glow(g, x, y, r * 1.3, '80,130,255', 0.3);
    g.strokeStyle = TIMC[1]; g.lineWidth = 2; g.beginPath(); g.arc(x, y, r, 0, TAU); g.stroke(); g.lineWidth = 1; g.beginPath(); g.arc(x, y, r * 0.84, 0, TAU); g.stroke();
    g.strokeStyle = TIMC[0]; g.lineCap = 'butt'; for (let i = 0; i < 12; i++) { const q = i / 12 * TAU, r0 = r * (i % 3 ? 0.75 : 0.64); g.lineWidth = i % 3 ? 1 : 2.2; g.beginPath(); g.moveTo(x + Math.cos(q) * r * 0.84, y + Math.sin(q) * r * 0.84); g.lineTo(x + Math.cos(q) * r0, y + Math.sin(q) * r0); g.stroke(); }
    g.lineCap = 'round'; g.lineWidth = 3; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(th) * r * 0.46, y + Math.sin(th) * r * 0.46); g.stroke(); g.lineWidth = 2; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(tm) * r * 0.8, y + Math.sin(tm) * r * 0.8); g.stroke();
    g.fillStyle = TIMM; g.beginPath(); g.moveTo(x, y - 4.5); g.lineTo(x + 3.2, y); g.lineTo(x, y + 4.5); g.lineTo(x - 3.2, y); g.closePath(); g.fill(); g.fillStyle = '#ffffff'; g.fillRect(x - 1, y - 1, 2, 2); };
  const sgPearl = (g, x, y, r) => { glow(g, x, y, r * 3, '255,150,215', 0.75); const pg = g.createRadialGradient(x - r * 0.3, y - r * 0.3, 0.5, x, y, Math.max(1, r)); pg.addColorStop(0, '#ffffff'); pg.addColorStop(0.5, PERL[1]); pg.addColorStop(1, PERL[2]); g.fillStyle = pg; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); };
  const sgHalo = (g, hx, hy, k, f) => { g.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 7; i++) { const q = -Math.PI + Math.PI * (i + 0.5) / 7 + Math.sin(f * 7) * 0.05, L = 20 + 34 * k, hw = 0.13; g.globalAlpha = 0.62 * k; g.fillStyle = REGN[i]; g.beginPath(); g.moveTo(hx + Math.cos(q - hw) * 12, hy + Math.sin(q - hw) * 12); g.lineTo(hx + Math.cos(q) * L, hy + Math.sin(q) * L); g.lineTo(hx + Math.cos(q + hw) * 12, hy + Math.sin(q + hw) * 12); g.closePath(); g.fill(); }
    g.globalAlpha = k; glow(g, hx, hy, 30 * k, '255,225,140', 0.85); g.globalCompositeOperation = 'source-over'; g.lineWidth = 1.3; for (let i = 0; i < 7; i++) { g.globalAlpha = 0.8 * k; g.strokeStyle = REGN[i]; g.beginPath(); g.arc(hx, hy, (25 + i * 1.5) * (0.7 + 0.3 * k), Math.PI, TAU); g.stroke(); } };
  Object.assign(OWN, {
    /* Origin Pulse (Kyogre): havet stiger over banen, fem kuler av dypblått lys tennes rundt Kyogre, strålene går i høye buer og samles i målet,
       og en vannsøyle står til værs der de slår ned. */
    'Origin Pulse': (a, b, P, o) => {
      const T = 1750, tH = 0.6, gy = feet(b), N = 5, top = Math.max(14, gy - 150);
      const ORB = Array.from({ length: N }, (_, i) => { const q = -Math.PI * (0.1 + 0.8 * i / (N - 1)), x = a.x + Math.cos(q) * 38, y = vis(a.y - 6, 14) + Math.sin(q) * 30, tx = b.x + (i - 2) * 5, ty = b.y - 2 + Math.abs(i - 2) * 2;
        return { x, y, tx, ty, cx: (x + tx) / 2 + (i - 2) * 9, cy: Math.min(y, ty) - 44 - (i % 2) * 12, t0: 0.05 + i * 0.045, tl: tH - 0.04 + i * 0.02 }; });
      veil(T, 'rgba(4,14,60,1)', 'rgba(4,14,60,0)', 0.5, 0.2, 0.8);
      FN(T, (g, f) => { const up = eo(seg(f, 0, 0.3)) * (1 - eio(seg(f, 0.76, 1))); if (up > 0.01) sgSea(g, 192 - 84 * up, f); });
      /* kulene, hver med en lysende åre inn til Kyogre */
      FN(T, (g, f) => { for (let i = 0; i < N; i++) { const q = ORB[i], k = eback(seg(f, q.t0, q.t0 + 0.12)), go = seg(f, q.tl - 0.22, q.tl - 0.15); if (k <= 0 || go >= 1) continue; const r = 8 * k * (1 - go), pu = 1 + 0.12 * Math.sin(f * 60 + i * 2);
          g.globalAlpha = 0.6 * Math.min(1, k) * (1 - go); g.strokeStyle = '#58c8ff'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(a.x, a.y + 12); g.quadraticCurveTo((a.x + q.x) / 2, q.y + 4, q.x, q.y); g.stroke();
          g.globalAlpha = 1; sgOrb(g, q.x, q.y, r, pu); } });
      /* strålene: bånd av lys langs hver sin bue, med hodet først og halen etter */
      FN(T, (g, f) => { for (let i = 0; i < N; i++) { const q = ORB[i], t0 = q.tl - 0.22, sh = Math.pow(seg(f, t0, q.tl), 1.2), st = Math.pow(seg(f, t0 + 0.1, q.tl + 0.1), 1.2); if (sh <= 0 || st >= 1) continue;
          const Q = []; for (let j = 0; j <= 12; j++) Q.push(bz2([q.x, q.y], [q.cx, q.cy], [q.tx, q.ty], lerp(st, sh, j / 12)));
          g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.3; band(g, Q, 3, 14, '#1e5bd8'); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; band(g, Q, 1, 6, '#58c8ff'); band(g, Q, 0.5, 2.6, '#f2fbff');
          if (sh < 1) { const h = Q[12]; glow(g, h[0], h[1], 11, '200,240,255', 0.9); } } });
      /* vannsøylen der strålene slår ned: en stamme med bølgete kanter og striper som jager oppover, en krone av skum, og armer av vann som faller ut til sidene */
      FN(T, (g, f) => { const u = eo(seg(f, tH - 0.015, tH + 0.1)), dn = eio(seg(f, 0.8, 0.98)); if (u <= 0 || dn >= 1) return; const H = (gy - top) * u * (1 - dn * 0.85), y1 = gy - H, al = 1 - dn, rp = seg(f, tH, tH + 0.26);
        g.globalAlpha = al; glow(g, b.x, gy - H * 0.5, 34 + H * 0.4, '90,180,255', 0.4);
        if (rp < 1) { g.globalAlpha = 0.75 * (1 - rp) * al; g.strokeStyle = '#d7f6ff'; g.lineWidth = 1.6; g.beginPath(); g.ellipse(b.x, gy, 28 + 54 * rp, 5 + 9 * rp, 0, 0, TAU); g.stroke(); }
        for (const sg of [-1, 1]) for (let j = 2; j >= 0; j--) { const Q = []; for (let i = 0; i <= 8; i++) { const s = i / 8; Q.push([b.x + sg * (6 + (18 + j * 13) * s) * (0.6 + 0.4 * u), y1 + 5 + (-(18 - j * 4) * s + (44 + j * 10) * s * s) * u]); } g.globalAlpha = (0.9 - j * 0.16) * al; band(g, Q, 5.5 - j, 1.5, j ? '#8fd2ff' : '#d8f6ff'); }
        const gr = g.createLinearGradient(b.x - 19, 0, b.x + 19, 0); gr.addColorStop(0, 'rgba(24,80,210,0.9)'); gr.addColorStop(0.28, '#58c8ff'); gr.addColorStop(0.5, '#ffffff'); gr.addColorStop(0.72, '#58c8ff'); gr.addColorStop(1, 'rgba(24,80,210,0.9)'); g.fillStyle = gr; g.globalAlpha = 0.94 * al;
        const n = 14, hw = h => (17 - 5 * h) * (0.75 + 0.25 * u) + Math.sin(h * 11 - f * 60) * 2.4 + Math.sin(h * 23 + f * 40); g.beginPath(); for (let j = 0; j <= n; j++) g[j ? 'lineTo' : 'moveTo'](b.x - hw(j / n), gy - H * j / n); for (let j = n; j >= 0; j--) g.lineTo(b.x + hw(j / n), gy - H * j / n); g.closePath(); g.fill();
        g.strokeStyle = '#ffffff'; g.lineWidth = 1.5; g.setLineDash([9, 13]); for (let j = 0; j < 4; j++) { g.globalAlpha = 0.6 * al; g.lineDashOffset = f * 700 + j * 6; g.beginPath(); g.moveTo(b.x - 9 + j * 6.2, gy); g.lineTo(b.x - 8 + j * 5.4, y1 + 8); g.stroke(); } g.setLineDash([]);
        g.fillStyle = '#ffffff'; g.globalAlpha = 0.95 * al; for (let j = 0; j < 7; j++) { const q = j / 6 * 2 - 1; g.beginPath(); g.arc(b.x + q * 17, y1 + 2 + q * q * 7 + Math.sin(f * 50 + j) * 1.5, 7.5 - Math.abs(q) * 3, 0, TAU); g.fill(); }
        g.globalAlpha = 0.85 * al; g.beginPath(); g.ellipse(b.x, gy, 30 * u, 7 * u, 0, 0, TAU); g.fill(); });
      ORB.forEach(q => { at(T * q.t0, () => korn(q.x, q.y, ['#ffffff', '#9fe2ff'], 5, 16, 200)); at(T * q.tl, () => burst(q.tx, q.ty, ['#ffffff', '#9fe2ff', '#58c8ff'], 5, 110, 'dr', 4, 0.4, 260)); });
      at(T * tH, () => { burst(b.x, gy - 16, ['#ffffff', '#bfe9ff', '#58c8ff'], 26, 190, 'dr', 5, 0.7, 320); shake(460, 5, 1);
        for (let i = 0; i < 30; i++) at(120 + i * 16, () => add({ x: b.x + (R() - 0.5) * 130, y: -6, vx: -30, vy: 380 + R() * 80, life: 0.5, c: ['#d8f6ff', '#8fd2ff'], k: 'ln', len: 0.035, w: 1 })); });
      o.hit = Math.round(T * tH); return T;
    },
    /* Precipice Blades (Groudon): en glødende sprekk løper langs bakken mot målet, kjempeblader av stein skyter opp på rekke, hver større enn den forrige,
       de to siste på hver side av målet, og lava slår opp mellom dem. */
    'Precipice Blades': (a, b, P, o) => {
      const T = 1800, tH = 0.6, dir = b.x >= a.x ? 1 : -1, ga = feet(a), gb = feet(b), RK = ['#c79a70', '#7a4e34', '#2c1b14'], MG = MAGM, x0 = a.x + dir * 8;
      const CR = jag2([x0, ga], [b.x, gb], 4, 0.09);
      const BL = [0.22, 0.46, 0.7].map((k, i) => ({ x: lerp(x0, b.x, k), y: lerp(ga, gb, k) + 2, h: 46 + i * 15, w: 26 + i * 7, t0: 0.26 + i * 0.09, lean: dir * (0.07 + R() * 0.07), s: i, sd: i % 2 ? 1 : -1 }));
      BL.push({ x: b.x - 28, y: gb + 3, h: 106, w: 42, t0: 0.55, lean: -0.15, s: 5, sd: -1 }, { x: b.x + 28, y: gb + 3, h: 95, w: 38, t0: 0.575, lean: 0.17, s: 5, sd: 1 });
      const ORD = BL.slice().sort((p, q) => p.y - q.y);
      /* Ett blad: to flater (en lys og en mørk) med en glødende åre opp ryggen, en mørk kant rundt så det står mot lavaen, og en lys kant der gløden treffer. */
      const spike = (g, x, y, w, h, lx) => { const tip = [x + lx, y - h], mid = [x + w * 0.06 + lx * 0.5, y - h * 0.52], bm = [x + w * 0.1, y], L1 = [x - w * 0.42 + lx * 0.3, y - h * 0.34], L2 = [x - w * 0.2 + lx * 0.58, y - h * 0.62];
        let gr = g.createLinearGradient(0, y - h, 0, y); gr.addColorStop(0, '#e2b184'); gr.addColorStop(0.55, '#8d5c3d'); gr.addColorStop(1, '#b54a1e'); g.fillStyle = gr;
        g.beginPath(); g.moveTo(x - w / 2, y); g.lineTo(L1[0], L1[1]); g.lineTo(L2[0], L2[1]); g.lineTo(tip[0], tip[1]); g.lineTo(mid[0], mid[1]); g.lineTo(bm[0], bm[1]); g.closePath(); g.fill();
        gr = g.createLinearGradient(0, y - h, 0, y); gr.addColorStop(0, '#4a2d20'); gr.addColorStop(0.5, '#1c100c'); gr.addColorStop(1, '#7a2a10'); g.fillStyle = gr;
        g.beginPath(); g.moveTo(bm[0], bm[1]); g.lineTo(mid[0], mid[1]); g.lineTo(tip[0], tip[1]); g.lineTo(x + w * 0.17 + lx * 0.64, y - h * 0.68); g.lineTo(x + w * 0.4 + lx * 0.3, y - h * 0.3); g.lineTo(x + w / 2, y); g.closePath(); g.fill();
        g.lineJoin = 'round'; g.strokeStyle = '#120a08'; g.lineWidth = 1; g.beginPath(); g.moveTo(x - w / 2, y); g.lineTo(L1[0], L1[1]); g.lineTo(L2[0], L2[1]); g.lineTo(tip[0], tip[1]); g.lineTo(x + w * 0.17 + lx * 0.64, y - h * 0.68); g.lineTo(x + w * 0.4 + lx * 0.3, y - h * 0.3); g.lineTo(x + w / 2, y); g.stroke();
        g.strokeStyle = 'rgba(255,196,96,0.95)'; g.lineWidth = 1.3; g.beginPath(); g.moveTo(x - w / 2, y); g.lineTo(L1[0], L1[1]); g.lineTo(L2[0], L2[1]); g.stroke();
        g.strokeStyle = MG[1]; g.lineWidth = 1.6; g.beginPath(); g.moveTo(bm[0], bm[1]); g.lineTo(lerp(bm[0], mid[0], 0.5) + 1.6, lerp(bm[1], mid[1], 0.5)); g.lineTo(mid[0], mid[1]); g.stroke(); };
      const blade = (g, q, k, al) => { const h = q.h * k; g.globalAlpha = al; glow(g, q.x, q.y, q.w * 1.5, '255,110,30', 0.6); spike(g, q.x + q.sd * q.w * 0.56, q.y, q.w * 0.56, h * 0.5, q.lean * h * 0.5 + q.sd * 3); spike(g, q.x, q.y, q.w, h, q.lean * h); };
      veil(T, 'rgba(255,90,20,0)', 'rgba(255,70,10,1)', 0.36, 0.2, 0.78);
      /* sprekken */
      FN(T, (g, f) => { const pc = eo(seg(f, 0.02, 0.26)) * (CR.length - 1), fd = 1 - seg(f, 0.84, 1); if (fd <= 0) return; const n = Math.floor(pc), Q = CR.slice(0, n + 1); if (n < CR.length - 1) { const p = CR[n], q = CR[n + 1], k = pc - n; Q.push([lerp(p[0], q[0], k), lerp(p[1], q[1], k)]); } if (Q.length < 2) return;
        sgMagma(g, Q, fd);
        if (n < CR.length - 1) { const h = Q[Q.length - 1]; glow(g, h[0], h[1], 10, '255,220,140', 0.9); } });
      /* lavaen som slår opp under målet, bak de to siste bladene */
      FN(T, (g, f) => { const u = eo(seg(f, tH - 0.01, tH + 0.08)), dn = seg(f, 0.76, 0.92); if (u <= 0 || dn >= 1) return; const H = 62 * u * (1 - dn * 0.7), al = 1 - dn; g.globalCompositeOperation = 'lighter'; g.globalAlpha = al; glow(g, b.x, gb - 14, 44, '255,120,30', 0.6); g.globalCompositeOperation = 'source-over';
        g.globalAlpha = 0.95 * al; tung(g, b.x, gb + 2, 22, H * (1 + 0.1 * Math.sin(f * 80)), Math.sin(f * 50) * 3, MG); g.globalAlpha = 0.85 * al; tung(g, b.x, gb + 2, 10, H * 0.62, Math.sin(f * 60) * 2, ['#ffffff', '#fff3b0', '#ffd24a', '#ffb02a']); });
      /* bladene, bakerst først, med flammer ved foten; til slutt synker de tilbake i bakken */
      FN(T, (g, f) => { const dn = eio(seg(f, 0.8, 0.98)), al = 1 - seg(f, 0.9, 1); for (const q of ORD) { const k = eback(seg(f, q.t0, q.t0 + 0.06)) * (1 - dn); if (k <= 0.02) continue; blade(g, q, k, al);
          const fk = seg(f, q.t0 + 0.03, q.t0 + 0.1) * (1 - seg(f, 0.74, 0.88)); if (fk > 0) { g.globalAlpha = 0.9 * fk; for (const sx of [-0.42, 0.38]) tung(g, q.x + sx * q.w, q.y + 1, 6 + q.s, (9 + q.s * 2) * (1 + 0.25 * Math.sin(f * 60 + q.x + sx * 9)), Math.sin(f * 44 + q.x) * 2, MG); } } });
      shake(T * 0.26, 2, 1);
      for (let i = 0; i < 24; i++) at(40 + i * T * 0.5 / 24, () => { const p = CR[Math.floor(R() * CR.length)]; add({ x: p[0] + (R() - 0.5) * 8, y: p[1], vx: (R() - 0.5) * 16, vy: -40 - R() * 60, life: 0.6, s: 2 + R() * 1.5, c: MG, k: 'sq' }); });
      BL.forEach(q => at(T * q.t0, () => { burst(q.x, q.y - 4, RK, 5 + q.s, 90 + q.s * 16, 'rk', 4 + q.s * 0.5, 0.5, 380); shake(140, 2 + q.s * 0.7, 0); }));
      at(T * tH, () => { for (let i = 0; i < 34; i++) add({ x: b.x + (R() - 0.5) * 16, y: gb - 6, vx: (R() - 0.5) * 170, vy: -140 - R() * 190, ay: 430, s: 3 + R() * 4, life: 0.65 + R() * 0.3, c: MG, k: 'ci' }); shake(480, 6, 1); });
      o.hit = Math.round(T * tH); return T;
    },
    /* Dragon Ascent (Rayquaza): en slange av smaragdlys skyter til værs fra Rayquaza, himmelen mørkner og en stjerne tennes høyt oppe,
       så stuper en grønn komet ned i målet, og deltategnet i gull slår ut fra nedslaget. */
    'Dragon Ascent': (a, b, P, o) => {
      const T = 1700, tH = 0.62, dir = b.x >= a.x ? 1 : -1, gb = feet(b), E = ['#eafff2', '#8dffb0', '#19c46a', '#0b5a34'], GD = GULL, S0 = [b.x - dir * 52, -30];
      const ux = b.x - S0[0], uy = b.y - S0[1], ul = Math.hypot(ux, uy), vx = ux / ul, vy = uy / ul, ex = S0[0] + vx * 36 / vy, sx = lerp(a.x, ex, 0.7);
      /* himmelen mørkner ovenfra */
      FN(T, (g, f) => { const k = Math.min(seg(f, 0.1, 0.3), 1 - seg(f, 0.7, 0.92)); if (k <= 0) return; const gr = g.createLinearGradient(0, 0, 0, 160); gr.addColorStop(0, 'rgba(2,18,12,0.8)'); gr.addColorStop(1, 'rgba(2,18,12,0)'); g.globalAlpha = k; g.fillStyle = gr; g.fillRect(0, 0, 256, 160); });
      const rise = s => [a.x + Math.sin(s * 8 + 1) * 9 * (1 - s * 0.6) + (sx - a.x) * s * s, lerp(a.y, -36, s)];
      FN(T, (g, f) => { const au = bell(seg(f, 0, 0.3)); if (au > 0) glow(g, a.x, a.y, 38, '40,220,120', 0.55 * au);
        const hs = eio(seg(f, 0.08, 0.3)), ts = eio(seg(f, 0.16, 0.4)); if (hs > 0 && ts < 1) { const Q = []; for (let j = 0; j <= 16; j++) Q.push(rise(lerp(ts, hs, j / 16)));
          g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.35; band(g, Q, 5, 24, E[2]); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; band(g, Q, 1.5, 11, E[2]); band(g, Q, 0.8, 4.6, E[0]); const h = Q[16]; glow(g, h[0], h[1], 17, '190,255,215', 0.95); g.fillStyle = '#ffffff'; g.beginPath(); g.arc(h[0], h[1], 5.5, 0, TAU); g.fill(); }
        /* stjernen høyt oppe før stupet */
        const st = bell(seg(f, 0.34, 0.54)); if (st > 0) { const s = 4 + 10 * st * (1 + 0.15 * Math.sin(f * 90)); g.globalAlpha = 1; glow(g, ex, 6, s * 2.2, '120,255,180', 0.7 * st); star4(g, ex, 6, s, GD[0]); } });
      /* kometen: et lysende hode, en hale som smalner, og dragekroppen som en buktende linje i halen */
      FN(T, (g, f) => { if (f < 0.48 || f > tH + 0.03) return; const k = ein(seg(f, 0.48, tH)), x = lerp(S0[0], b.x, k), y = lerp(S0[1], b.y, k), L = 124, nx = -vy, ny = vx, fd = 1 - seg(f, tH, tH + 0.03);
        g.globalAlpha = fd; const gr = g.createLinearGradient(x, y, x - vx * L, y - vy * L); gr.addColorStop(0, 'rgba(141,255,176,0.95)'); gr.addColorStop(0.35, 'rgba(25,196,106,0.75)'); gr.addColorStop(1, 'rgba(25,196,106,0)'); g.fillStyle = gr;
        g.beginPath(); g.moveTo(x + nx * 15, y + ny * 15); g.lineTo(x - vx * L, y - vy * L); g.lineTo(x - nx * 15, y - ny * 15); g.closePath(); g.fill(); g.beginPath(); g.arc(x, y, 15, 0, TAU); g.fill();
        g.strokeStyle = E[3]; g.lineWidth = 2.2; g.globalAlpha = 0.7 * fd; g.beginPath(); for (let j = 0; j <= 14; j++) { const s = j / 14, w = Math.sin(s * 11 - f * 90) * 22 * (1 - s) * s; g[j ? 'lineTo' : 'moveTo'](x - vx * L * s * 0.9 + nx * w, y - vy * L * s * 0.9 + ny * w); } g.stroke();
        g.globalAlpha = 0.8 * fd; g.strokeStyle = GD[1]; g.lineWidth = 1.2; for (const sg of [-1, 1]) { g.beginPath(); g.moveTo(x + nx * 21 * sg - vx * 8, y + ny * 21 * sg - vy * 8); g.lineTo(x + nx * 21 * sg - vx * 52, y + ny * 21 * sg - vy * 52); g.stroke(); }
        g.globalAlpha = fd; glow(g, x, y, 36, '150,255,195', 0.9); g.fillStyle = '#ffffff'; g.beginPath(); g.arc(x, y, 9, 0, TAU); g.fill(); });
      at(T * tH, () => { FN(620, (g, f) => { const k = eo(f), al = Math.pow(1 - f, 1.3), cy = b.y - 2, pl = 1 - seg(f, 0, 0.5);
          if (pl > 0) { const hw = 3 + 12 * pl, gr = g.createLinearGradient(b.x - hw, 0, b.x + hw, 0); gr.addColorStop(0, 'rgba(25,196,106,0)'); gr.addColorStop(0.5, '#eafff2'); gr.addColorStop(1, 'rgba(25,196,106,0)'); g.globalAlpha = 0.75 * pl; g.fillStyle = gr; g.fillRect(b.x - hw, 0, hw * 2, gb); }
          const rx = 86 * k, r0 = rx * 0.7; g.globalAlpha = 0.6 * al; g.fillStyle = E[1]; g.beginPath(); g.ellipse(b.x, gb, rx, rx * 0.2, 0, 0, TAU); g.moveTo(b.x + r0, gb); g.ellipse(b.x, gb, r0, r0 * 0.2, 0, 0, TAU); g.fill('evenodd');
          sgDelta(g, b.x, cy, 20 + 44 * k, al); });
        for (let i = 0; i < 18; i++) { const q = -Math.PI * R(), v = 170 + R() * 170; add({ x: b.x + Math.cos(q) * 8, y: b.y + Math.sin(q) * 8, vx: Math.cos(q) * v, vy: Math.sin(q) * v, life: 0.26 + R() * 0.1, c: [E[0], E[1], GD[1]][i % 3], k: 'ln', len: 0.09, w: 2 }); }
        for (let i = 0; i < 14; i++) at(60 + i * 34, () => add({ x: b.x + (R() - 0.5) * 60, y: b.y + (R() - 0.5) * 36, vy: -24 - R() * 30, life: 0.6, s: 3 + R() * 3, c: i % 3 ? [E[0], E[1]] : GD, k: 'sp' }));
        shake(460, 6, 0); });
      for (let i = 0; i < 18; i++) at(i * 26, () => add({ x: a.x + (R() - 0.5) * 34, y: a.y + 18, vy: -260 - R() * 140, life: 0.3, c: [E[0], E[1]], k: 'ln', len: 0.08, w: 1 }));
      /* Rayquaza selv stiger ut av bildet med lyset og er tilbake i det kometen slår ned (kroken o.lift fra kampskjermen). */
      if (o.lift) o.lift(T * 0.09, T * tH);
      o.hit = Math.round(T * tH); return T;
    },
    /* Roar of Time (Dialga): et ur tennes rundt Dialga og viserne spinner opp til de slår tolv, brølet ruller som bølgefronter i en kjegle av lys mot målet,
       og der står tiden stille: et ur fryser over målet, sprekker og knuses i diamanter. */
    'Roar of Time': (a, b, P, o) => {
      const T = 1850, tH = 0.6, tS = 0.78, C = TIMC, M = TIMM, dial = sgDial, cx = a.x, cy = vis(a.y - 4, 40), tx = b.x, ty = vis(b.y - 2, 34), an = Math.atan2(ty - cy, tx - cx), D = Math.hypot(tx - cx, ty - cy), ca = Math.cos(an), sa = Math.sin(an);
      veil(T, 'rgba(10,8,52,1)', 'rgba(22,14,74,1)', 0.52, 0.12, 0.82);
      /* uret hos Dialga: viserne spinner opp og slår tolv */
      FN(T, (g, f) => { const u = seg(f, 0.02, 0.33), al = seg(f, 0, 0.07) * (1 - seg(f, 0.5, 0.62)); if (al <= 0) return; const r = 40 * eback(seg(f, 0, 0.13)), tm = -Math.PI / 2 + TAU * (u + 6 * u * u), th = -Math.PI / 2 + TAU * (0.25 * u + 1.75 * u * u);
        if (u > 0 && u < 1) { g.globalAlpha = 0.22 * al; g.fillStyle = C[1]; g.beginPath(); g.moveTo(cx, cy); g.arc(cx, cy, r * 0.8, tm - Math.min(1.5, (1 + 12 * u) * 0.11), tm); g.closePath(); g.fill(); }
        dial(g, cx, cy, r, th, tm, al);
        const dong = bell(seg(f, 0.31, 0.42)); if (dong > 0) { g.globalAlpha = dong; glow(g, cx, cy, 30, '200,220,255', 0.8); star4(g, cx, cy, 26 * dong, '#ffffff'); } });
      /* brølet: bølgefronter som ruller fra Dialga mot målet, i en kjegle av lys */
      FN(T, (g, f) => { const on = seg(f, 0.355, 0.4) * (1 - seg(f, tH + 0.02, tH + 0.1)); if (on <= 0) return; const nx = -sa, ny = ca;
        g.globalCompositeOperation = 'lighter'; g.globalAlpha = on; const gr = g.createLinearGradient(tx + nx * 44, ty + ny * 44, tx - nx * 44, ty - ny * 44); gr.addColorStop(0, 'rgba(120,150,255,0)'); gr.addColorStop(0.5, 'rgba(170,195,255,0.42)'); gr.addColorStop(1, 'rgba(190,130,255,0)'); g.fillStyle = gr;
        g.beginPath(); g.moveTo(cx + ca * 14 + nx * 12, cy + sa * 14 + ny * 12); g.lineTo(tx + ca * 12 + nx * 44, ty + sa * 12 + ny * 44); g.lineTo(tx + ca * 12 - nx * 44, ty + sa * 12 - ny * 44); g.lineTo(cx + ca * 14 - nx * 12, cy + sa * 14 - ny * 12); g.closePath(); g.fill(); g.globalCompositeOperation = 'source-over';
        g.lineCap = 'round'; for (let j = 0; j < 7; j++) { const tj = 0.36 + j * 0.03, k = seg(f, tj, tj + 0.2); if (k <= 0 || k >= 1) continue; const r = 16 + (D + 16) * k, hw = 11 + 28 * k, ha = Math.min(1.1, hw / r), al = Math.min(1, k * 8) * (1 - seg(k, 0.75, 1));
          g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.4 * al; g.strokeStyle = j % 2 ? M : C[2]; g.lineWidth = 8 - 3 * k; g.beginPath(); g.arc(cx, cy, r, an - ha, an + ha); g.stroke();
          g.globalCompositeOperation = 'source-over'; g.globalAlpha = al; g.strokeStyle = j % 2 ? '#e3c8ff' : C[1]; g.lineWidth = 3.4 - 1.4 * k; g.beginPath(); g.arc(cx, cy, r, an - ha, an + ha); g.stroke(); g.strokeStyle = '#ffffff'; g.lineWidth = 1.1; g.beginPath(); g.arc(cx, cy, r, an - ha * 0.7, an + ha * 0.7); g.stroke(); } });
      /* tiden stopper hos målet: uret står, sprekker og knuses */
      const KR = [0.4, 2.3, 4.4].map(q => jag2([tx, ty], [tx + Math.cos(q) * 33, ty + Math.sin(q) * 33], 3, 0.16));
      FN(T, (g, f) => { if (f < tH || f > tS + 0.16) return; const x = tx, y = ty;
        if (f < tS) { const slam = 1 + 0.3 * (1 - eo(seg(f, tH, tH + 0.035))); dial(g, x, y, 34 * slam, -2.62, -0.52, 1); const wh = 1 - seg(f, tH, tH + 0.07); if (wh > 0) { g.globalAlpha = 0.35 * wh; g.fillStyle = '#eaf2ff'; g.beginPath(); g.arc(x, y, 34 * slam, 0, TAU); g.fill(); }
          const kc = seg(f, tH + 0.1, tS - 0.01); if (kc > 0) { g.globalAlpha = 1; g.strokeStyle = '#ffffff'; g.lineWidth = 1.5; g.lineJoin = 'round'; for (const Q of KR) { line2(g, Q.slice(0, Math.max(2, Math.ceil(Q.length * kc)))); g.stroke(); } } }
        else { const k = seg(f, tS, tS + 0.16); g.globalAlpha = 0.4 * (1 - k); g.strokeStyle = C[1]; g.lineWidth = 2; g.beginPath(); g.arc(x, y, 34 * (1 + 0.6 * eo(k)), 0, TAU); g.stroke(); } });
      at(T * 0.36, () => shake(T * 0.24, 2.4, 1));
      at(T * tS, () => { for (let i = 0; i < 18; i++) { const q = i / 18 * TAU + R() * 0.3, v = 50 + R() * 120, r0 = 10 + R() * 22; add({ x: tx + Math.cos(q) * r0, y: ty + Math.sin(q) * r0, vx: Math.cos(q) * v, vy: Math.sin(q) * v - 40, ay: 240, s: 5 + R() * 7, life: 0.4 + R() * 0.3, c: [C[0], C[1], C[2]], k: 'di', r: R() * TAU, vr: 8 - R() * 16 }); }
        for (let i = 0; i < 8; i++) at(40 + i * 38, () => add({ x: tx + (R() - 0.5) * 60, y: ty + (R() - 0.5) * 44, s: 6 + R() * 4, gs: -10, life: 0.3, c: ['#ffffff', M], k: 'sp' })); shake(260, 4, 0); });
      o.hit = Math.round(T * tH); return T;
    },
    /* Spacial Rend (Palkia): en perle lyser opp ved skulderen til Palkia og vokser til en halvmåne av rosa lys som kastes mot målet;
       der den treffer, revner rommet på skrå gjennom målet, stjernene synes i mørket bak, og riften smeller igjen. */
    'Spacial Rend': (a, b, P, o) => {
      const T = 1650, tH = 0.56, an = Math.atan2(b.y - a.y, b.x - a.x), ca = Math.cos(an), sa = Math.sin(an), PK = PERL, sx = a.x + ca * 12, sy = a.y - 6 + sa * 8, ph = an + 1.12, cp = Math.cos(ph), sp = Math.sin(ph), L = 80, NR = 18, ry = Math.min(b.y, 138 - Math.abs(sp) * L);
      const J = Array.from({ length: NR + 1 }, () => [0.75 + R() * 0.5, 0.75 + R() * 0.5]), ST = Array.from({ length: 30 }, () => [(R() * 2 - 1) * L * 0.92, (R() * 2 - 1) * 11, R() * TAU, R() < 0.25 ? 1.6 : 1]);
      const cres = (g, x, y, r, w, al) => { if (al <= 0) return; const A = 1.2, n = 14, ox = x - ca * r, oy = y - sa * r, sh = (rr, ww) => { g.beginPath(); for (let i = 0; i <= n; i++) { const q = an - A + 2 * A * i / n; g[i ? 'lineTo' : 'moveTo'](ox + Math.cos(q) * rr, oy + Math.sin(q) * rr); } for (let i = n; i >= 0; i--) { const u = i / n, q = an - A + 2 * A * u, r2 = rr - ww * Math.sin(Math.PI * u); g.lineTo(ox + Math.cos(q) * r2, oy + Math.sin(q) * r2); } g.closePath(); };
        g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.3 * al; g.fillStyle = PK[2]; sh(r + 3, w + 7); g.fill(); g.globalCompositeOperation = 'source-over'; g.globalAlpha = al; const gr = g.createRadialGradient(ox, oy, Math.max(1, r - w), ox, oy, r); gr.addColorStop(0, PK[3]); gr.addColorStop(0.45, PK[2]); gr.addColorStop(0.8, PK[1]); gr.addColorStop(1, PK[0]); g.fillStyle = gr; sh(r, w); g.fill(); };
      veil(T, 'rgba(44,8,54,1)', 'rgba(14,4,32,1)', 0.44, 0.14, 0.82);
      korn(sx, sy, [PK[0], PK[1]], 16, 32, 400);
      /* perlen hos Palkia, og halvmånen som vokser ut av den og kastes */
      FN(T, (g, f) => { const pk = eo(seg(f, 0, 0.2)) * (1 - seg(f, 0.26, 0.34)); if (pk > 0) sgPearl(g, sx, sy, 7.5 * pk);
        if (f > tH + 0.02) return; const gk = eo(seg(f, 0.14, 0.3)), k = Math.pow(seg(f, 0.3, tH), 1.5), px0 = sx + ca * 10, py0 = sy + sa * 10, r = 14 + 12 * gk + 18 * k, w = 3 + 6 * gk + 6 * k;
        if (k > 0) for (let j = 3; j >= 1; j--) { const kk = Math.max(0, k - j * 0.07); cres(g, lerp(px0, b.x, kk), lerp(py0, ry, kk), r - j * 2, w, 0.22 * (4 - j) / 3 * Math.min(1, k * 6)); }
        cres(g, lerp(px0, b.x, k), lerp(py0, ry, k), r, w, gk * (1 - seg(f, tH, tH + 0.02))); });
      /* riften: rommet revner tvers gjennom målet, og stjernene synes i mørket bak */
      FN(T, (g, f) => { if (f < tH - 0.02) return; const cut = seg(f, tH - 0.02, tH + 0.015), op = eback(seg(f, tH, tH + 0.08)) * (1 - ein(seg(f, 0.78, 0.9))), hw = 12.5 * op, pt = (al, ac) => [b.x + cp * al - sp * ac, ry + sp * al + cp * ac];
        const rp = () => { g.beginPath(); for (let i = 0; i <= NR; i++) { const s = i / NR, q = pt((s * 2 - 1) * L, hw * Math.pow(Math.sin(Math.PI * s), 0.6) * J[i][0]); g[i ? 'lineTo' : 'moveTo'](q[0], q[1]); } for (let i = NR; i >= 0; i--) { const s = i / NR, q = pt((s * 2 - 1) * L, -hw * Math.pow(Math.sin(Math.PI * s), 0.6) * J[i][1]); g.lineTo(q[0], q[1]); } g.closePath(); };
        if (op > 0.03) { g.save(); rp(); g.clip(); g.fillStyle = '#07030f'; g.fillRect(0, 0, 256, 192); glow(g, b.x, ry, 50, '170,50,190', 0.6); glow(g, b.x + cp * 30, ry + sp * 30, 26, '60,80,220', 0.45);
          for (const s of ST) { const q = pt(s[0], s[1]); g.globalAlpha = 0.55 + 0.45 * Math.sin(f * 70 + s[2]); g.fillStyle = s[3] > 1 ? '#ffd9f2' : '#ffffff'; g.fillRect(q[0] - s[3] / 2, q[1] - s[3] / 2, s[3], s[3]); } g.restore();
          g.lineJoin = 'round'; rp(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.55; g.strokeStyle = PK[2]; g.lineWidth = 4.5; g.stroke(); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; g.strokeStyle = '#ffffff'; g.lineWidth = 1.3; g.stroke(); }
        /* kuttet: en hvit strek som åpner riften, og den samme i det den lukker seg */
        const ln = f < 0.7 ? cut * (1 - seg(f, tH + 0.03, tH + 0.08)) : seg(f, 0.86, 0.9) * (1 - seg(f, 0.9, 1)); if (ln > 0) { const e = f < 0.7 ? cut : 1, p0 = pt(-L * e, 0), p1 = pt(L * e, 0); g.globalAlpha = Math.min(1, ln); g.lineCap = 'round'; g.strokeStyle = PK[1]; g.lineWidth = 3; g.beginPath(); g.moveTo(p0[0], p0[1]); g.lineTo(p1[0], p1[1]); g.stroke(); g.strokeStyle = '#ffffff'; g.lineWidth = 1.2; g.stroke(); } });
      at(T * tH, () => { for (let i = 0; i < 16; i++) { const sg = i % 2 ? 1 : -1, al = (R() * 2 - 1) * 50, v = 60 + R() * 110; add({ x: b.x + cp * al, y: ry + sp * al, vx: -sp * v * sg + cp * (R() - 0.5) * 60, vy: cp * v * sg + sp * (R() - 0.5) * 60, ay: 120, s: 4 + R() * 5, life: 0.4 + R() * 0.2, c: [PK[0], PK[1], PK[2]], k: 'di', r: R() * TAU, vr: 10 - R() * 20 }); } shake(380, 5, 0); });
      for (let i = 0; i < 10; i++) at(T * 0.84 + i * 22, () => { const al = (R() * 2 - 1) * 60; add({ x: b.x + cp * al, y: ry + sp * al, vy: -14, s: 5 + R() * 4, gs: -8, life: 0.4, c: [PK[0], PK[1]], k: 'sp' }); });
      o.hit = Math.round(T * tH); return T;
    },
    /* Sacred Fire (Ho-Oh): en solskive med en vifte i regnbuens farger tennes bak Ho-Oh, en fugl av ild stuper i en bue mot målet,
       og der den lander, står en søyle av gyllen ild under en regnbue, med fjær som daler ned. */
    'Sacred Fire': (a, b, P, o) => {
      const T = 1750, tH = 0.58, gb = feet(b), G = ['#ffffff', '#fff3b8', '#ffd24a', '#ff8a2a', '#d8401a'], RB = REGN, hx = a.x, hy = vis(a.y - 6, 30), p0 = [a.x, a.y - 8], p1 = [(a.x + b.x) / 2, Math.min(a.y, b.y) - 46], p2 = [b.x, b.y - 2];
      const kOf = f => Math.pow(seg(f, 0.27, tH), 1.45), pos = k => bz2(p0, p1, p2, k);
      veil(T, 'rgba(255,200,90,1)', 'rgba(255,130,40,0)', 0.2, 0.2, 0.8);
      /* solskiva og regnbueviften bak Ho-Oh */
      FN(T, (g, f) => { const k = eo(seg(f, 0, 0.22)) * (1 - seg(f, 0.34, 0.5)); if (k > 0) sgHalo(g, hx, hy, k, f); });
      /* ildfuglen sett ovenfra: tre lange halefjær, to vinger som slår, kropp, hode og nebb */
      FN(T, (g, f) => { if (f < 0.25 || f > tH + 0.02) return; const k = kOf(f), [x, y] = pos(k), q = pos(Math.min(1, k + 0.03)), th = k < 0.97 ? Math.atan2(q[1] - y, q[0] - x) : Math.atan2(p2[1] - p1[1], p2[0] - p1[0]), sc = (1 + 0.85 * k) * eo(seg(f, 0.25, 0.32)), fl = Math.sin(f * 42), al = 1 - seg(f, tH, tH + 0.02);
        if (sc <= 0.01) return; g.translate(x, y); g.rotate(th); g.scale(sc, sc); g.globalAlpha = al; g.globalCompositeOperation = 'lighter'; glow(g, -2, 0, 30, '255,150,50', 0.55); g.globalCompositeOperation = 'source-over';
        for (let i = 0; i < 3; i++) { const Q = []; for (let j = 0; j <= 9; j++) Q.push([-7 - j * 5.2, (i - 1) * 2.6 + Math.sin(j * 0.85 - f * 60 + i * 1.7) * (0.6 + j * 0.55)]); g.globalAlpha = 0.9 * al; band(g, Q, 3.2, 0.6, [RB[0], G[2], RB[4]][i]); }
        g.globalAlpha = al; for (const s of [-1, 1]) { const wy = s * (17 + 7 * fl), gr = g.createLinearGradient(0, 0, -4, wy); gr.addColorStop(0, G[1]); gr.addColorStop(0.45, G[2]); gr.addColorStop(0.8, G[3]); gr.addColorStop(1, G[4]); g.fillStyle = gr;
          g.beginPath(); g.moveTo(5, s * 1.5); g.quadraticCurveTo(11, wy * 0.7, -3, wy + s * 5); g.lineTo(-6, wy * 0.8); g.lineTo(-10.5, wy * 0.84); g.lineTo(-9.5, wy * 0.55); g.lineTo(-14, wy * 0.52); g.lineTo(-11.5, wy * 0.27); g.lineTo(-15, s * 3); g.closePath(); g.fill(); g.strokeStyle = '#b3260c'; g.lineWidth = 0.9; g.lineJoin = 'round'; g.stroke(); }
        const bg = g.createLinearGradient(-10, 0, 12, 0); bg.addColorStop(0, G[3]); bg.addColorStop(0.5, G[2]); bg.addColorStop(1, G[0]); g.fillStyle = bg; g.beginPath(); g.ellipse(0, 0, 10, 4.6, 0, 0, TAU); g.fill(); g.strokeStyle = '#b3260c'; g.lineWidth = 0.8; g.stroke();
        g.fillStyle = G[0]; g.beginPath(); g.arc(9.5, 0, 3.3, 0, TAU); g.fill(); g.fillStyle = G[2]; g.beginPath(); g.moveTo(12, -1.3); g.lineTo(16.5, 0); g.lineTo(12, 1.3); g.closePath(); g.fill();
        g.strokeStyle = G[2]; g.lineWidth = 1.1; g.beginPath(); g.moveTo(8.5, -2.5); g.lineTo(3.5, -6.5); g.moveTo(8.5, 2.5); g.lineTo(3.5, 6.5); g.stroke(); });
      add({ k: 'fn', x: 0, y: 0, s: 1, life: T / 1000, hold: 1, draw: () => {}, up: p => { const f = p.t / p.life; if (f > 0.32 && f < tH) { const [x, y] = pos(Math.max(0, kOf(f) - 0.09)); if (R() < 0.6) add({ x: x + (R() - 0.5) * 10, y: y + (R() - 0.5) * 10, vy: -20, s: 4 + R() * 3, gs: -10, life: 0.26, c: [G[2], G[3], G[4]], k: 'fl' }); if (R() < 0.35) add({ x: x + (R() - 0.5) * 16, y: y + (R() - 0.5) * 16, s: 2, life: 0.35, c: RB[Math.floor(R() * 7)], k: 'sq' }); } } });
      /* ildsøylen under en regnbue */
      const TG = Array.from({ length: 7 }, (_, i) => ({ dx: (i - 3) * 8 + (R() - 0.5) * 5, h: 46 + R() * 18 + (3 - Math.abs(i - 3)) * 11, w: 16 + R() * 6, ph: R() * TAU, d: Math.abs(i - 3) * 0.035 }));
      at(T * tH, () => { FN(T * (1 - tH) - 10, (g, f) => { const fd = 1 - seg(f, 0.62, 1), up = eo(seg(f, 0, 0.3)); if (fd <= 0) return;
          g.lineWidth = 2; for (let i = 0; i < 7; i++) { g.globalAlpha = 0.8 * bell(seg(f, 0, 0.9)); g.strokeStyle = RB[i]; g.beginPath(); g.arc(b.x, gb - 6, (34 + (6 - i) * 2.1) * (0.75 + 0.3 * up), Math.PI * 1.02, Math.PI * 1.98); g.stroke(); }
          g.globalCompositeOperation = 'lighter'; g.globalAlpha = fd; glow(g, b.x, b.y - 10, 62, '255,180,80', 0.5 * up); g.globalCompositeOperation = 'source-over';
          for (const t of TG) { const k = eo(seg(f, t.d, t.d + 0.26)) * fd; if (k <= 0) continue; const hh = t.h * k * (1 + 0.12 * Math.sin(f * 30 + t.ph)), sw = Math.sin(f * 21 + t.ph) * 6; g.globalAlpha = 0.95 * Math.min(1, k * 1.6); tung(g, b.x + t.dx, gb + 2, t.w * (0.8 + 0.2 * k), hh, sw, [G[1], G[2], G[3], G[4]]); g.globalAlpha = 0.8 * Math.min(1, k * 1.6); tung(g, b.x + t.dx, gb + 2, t.w * 0.42, hh * 0.55, sw * 0.7, [G[0], G[0], G[1], G[2]]); } });
        shake(420, 4.5, 1); for (let i = 0; i < 18; i++) at(40 + i * 30, () => add({ x: b.x + (R() - 0.5) * 50, y: gb - 6 - R() * 30, vx: (R() - 0.5) * 20, vy: -70 - R() * 70, s: 2 + R() * 1.5, life: 0.5, c: RB[i % 7], k: 'sq' }));
        for (let i = 0; i < 5; i++) at(160 + i * 60, () => add({ x: b.x + (R() - 0.5) * 70, y: b.y - 50 - R() * 20, vy: 34 + R() * 16, s: 8, life: 0.7, c: [G[2], G[1]], k: 'lf', r: R() * TAU, vr: 3 - R() * 6, ph: R() * TAU, up: (p, dt) => { p.ph += dt * 5; p.x += Math.sin(p.ph) * 0.7; } })); });
      for (let i = 0; i < 6; i++) at(60 + i * 60, () => add({ x: hx + (R() - 0.5) * 44, y: hy + 10, vy: -30 - R() * 24, s: 7, life: 0.6, c: [G[2], G[1]], k: 'lf', r: R() * TAU, vr: 4 - R() * 8 }));
      o.hit = Math.round(T * tH); return T;
    },
  });
  /* FORVARSLENE: runden før slipper raidbossen signaturen løs («… is gathering its power! Roar of Time comes next turn.»). Da vises et lite forvarsel i
     artens eget bilde hos bossen, uten treff: havet stiger og kulene tennes, bakken slår sprekker, deltategnet lyser, uret tikker, perlen gløder,
     solskiva står opp. Hver gir lengden i millisekunder (F.gather). */
  const OWNG = {
    'Origin Pulse': a => { const T = 950, cy = vis(a.y - 6, 14);
      FN(T, (g, f) => { const up = Math.min(eo(seg(f, 0, 0.35)), 1 - eio(seg(f, 0.62, 1))); if (up > 0.01) sgSea(g, 192 - 66 * up, f);
        for (let i = 0; i < 3; i++) { const q = -Math.PI * (0.25 + 0.25 * i), k = eback(seg(f, 0.08 + i * 0.1, 0.28 + i * 0.1)) * (1 - seg(f, 0.7, 0.94)); if (k > 0) { g.globalAlpha = Math.min(1, k); sgOrb(g, a.x + Math.cos(q) * 34, cy + Math.sin(q) * 28, 7 * k, 1 + 0.15 * Math.sin(f * 40 + i * 2)); } } });
      return T; },
    'Precipice Blades': a => { const T = 900, gy = feet(a), CR = [0.2, 1.1, 2.0, 2.9, 3.9, 5.2].map(q => jag2([a.x, gy], [a.x + Math.cos(q) * (30 + R() * 14), gy + Math.sin(q) * 11], 3, 0.14));
      FN(T, (g, f) => { const k = eo(seg(f, 0, 0.45)), fd = 1 - seg(f, 0.68, 1); if (fd <= 0) return; g.globalAlpha = fd; glow(g, a.x, gy, 34 * k, '255,120,30', 0.6); for (const Q of CR) sgMagma(g, Q.slice(0, Math.max(2, Math.ceil(Q.length * k))), fd); });
      for (let i = 0; i < 14; i++) at(i * 40, () => add({ x: a.x + (R() - 0.5) * 60, y: gy, vy: -36 - R() * 50, life: 0.55, s: 2 + R() * 1.5, c: MAGM, k: 'sq' }));
      shake(500, 1.6, 1); return T; },
    'Dragon Ascent': a => { const T = 900, cy = vis(a.y - 4, 30);
      FN(T, (g, f) => { const k = Math.min(eo(seg(f, 0, 0.3)), 1 - seg(f, 0.68, 1)); if (k <= 0) return; g.globalAlpha = k; glow(g, a.x, cy, 42, '40,220,120', 0.5); sgDelta(g, a.x, cy, 17 + 8 * k + 1.5 * Math.sin(f * 30), k); });
      for (let i = 0; i < 16; i++) at(i * 45, () => add({ x: a.x + (R() - 0.5) * 40, y: a.y + 18, vy: -200 - R() * 120, life: 0.32, c: ['#eafff2', '#8dffb0'], k: 'ln', len: 0.07, w: 1 }));
      return T; },
    'Roar of Time': a => { const T = 1000, cy = vis(a.y - 4, 40);
      FN(T, (g, f) => { const al = Math.min(seg(f, 0, 0.16), 1 - seg(f, 0.76, 1)), n = Math.floor(f * 8), e = eo(seg(f * 8 - n, 0, 0.35)); sgDial(g, a.x, cy, 38 * eback(seg(f, 0, 0.22)), -Math.PI / 2 + 0.26, -Math.PI / 2 + TAU / 12 * (n - 1 + e), al); });
      return T; },
    'Spacial Rend': a => { const T = 900, x = a.x, y = vis(a.y - 8, 22);
      FN(T, (g, f) => { const k = Math.min(eo(seg(f, 0, 0.3)), 1 - seg(f, 0.7, 1)); if (k <= 0) return; g.lineWidth = 1.4; for (let i = 0; i < 3; i++) for (const q of [0.3, 3.4]) { g.globalAlpha = 0.85 * k; g.strokeStyle = PERL[1 + i % 2]; g.beginPath(); g.ellipse(x, y, 16 + i * 7, 6 + i * 3, f * 5 + i * 1.05, q, q + 2.3); g.stroke(); } g.globalAlpha = k; sgPearl(g, x, y, 8 * k); });
      korn(x, y, [PERL[0], PERL[1]], 12, 30, 420); return T; },
    'Sacred Fire': a => { const T = 900, hx = a.x, hy = vis(a.y - 6, 30);
      FN(T, (g, f) => { const k = Math.min(eo(seg(f, 0, 0.3)), 1 - seg(f, 0.68, 1)); if (k > 0) sgHalo(g, hx, hy, k, f); });
      for (let i = 0; i < 6; i++) at(60 + i * 70, () => add({ x: hx + (R() - 0.5) * 44, y: hy + 10, vy: -30 - R() * 24, s: 7, life: 0.6, c: ['#ffd24a', '#fff3b8'], k: 'lf', r: R() * TAU, vr: 4 - R() * 8 }));
      return T; },
  };
  /* ---------- Signaturene, del 2: Shadow Force, Psystrike, Judgment, Aeroblast og Crush Grip ---------- */
  /* Felles former: en stråle som smalner mellom to punkter, en avrundet firkant, gullhjulet til Arceus, luftkula til Lugia og prikkene til Regigigas. */
  const ray = (g, p, q, w0, w1, c) => band(g, [0, 0.25, 0.5, 0.75, 1].map(t => [lerp(p[0], q[0], t), lerp(p[1], q[1], t)]), w0, w1, c);
  const rr2 = (g, x, y, w, h, r) => { g.beginPath(); if (g.roundRect) g.roundRect(x, y, w, h, r); else g.rect(x, y, w, h); };
  const sgWheel = (g, x, y, r, rot, al, P) => { if (r < 2) return; g.globalAlpha = al; g.globalCompositeOperation = 'lighter'; glow(g, x, y, r * 2, '255,220,120', 0.5); g.globalCompositeOperation = 'source-over';
    g.strokeStyle = '#ffd45a'; g.lineWidth = 3.5; g.beginPath(); g.arc(x, y, r, 0, TAU); g.stroke(); g.strokeStyle = '#fff7cf'; g.lineWidth = 1.2; g.stroke(); g.lineCap = 'round';
    for (let i = 0; i < 4; i++) { const q = rot + i * Math.PI / 2, c = Math.cos(q), s = Math.sin(q), gx = x + Math.cos(q + 0.785) * r, gy = y + Math.sin(q + 0.785) * r; g.strokeStyle = '#ffd45a'; g.lineWidth = 3; g.beginPath(); g.moveTo(x + c * r * 0.75, y + s * r * 0.75); g.lineTo(x + c * r * 1.55, y + s * r * 1.55); g.stroke();
      g.fillStyle = P[1]; g.beginPath(); g.arc(gx, gy, 3.2, 0, TAU); g.fill(); g.fillStyle = '#ffffff'; g.fillRect(gx - 1.2, gy - 1.4, 1.5, 1.5); } };
  const sgAir = (g, x, y, r, f, al) => { if (r < 1) return; g.globalAlpha = al; glow(g, x, y, r * 2.6, '200,240,255', 0.7); const og = g.createRadialGradient(x, y, 1, x, y, Math.max(1.5, r)); og.addColorStop(0, '#ffffff'); og.addColorStop(0.6, '#dff6ff'); og.addColorStop(1, 'rgba(159,220,245,0.4)'); g.fillStyle = og; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill();
    g.strokeStyle = '#ffffff'; g.lineWidth = 1.6; g.lineCap = 'round'; for (let i = 0; i < 3; i++) { const q = f * 50 + i * 2.09; g.beginPath(); g.arc(x, y, r * 1.5, q, q + 1.3); g.stroke(); g.beginPath(); g.arc(x, y, r * 0.75, -q, -q + 1.1); g.stroke(); } };
  const DOTS = [['#ff4a4a', -15, -6], ['#4a7dff', 0, -10], ['#c9ccd6', 15, -6], ['#ff4a4a', -15, 6], ['#4a7dff', 0, 10], ['#c9ccd6', 15, 6]];
  const sgDots = (g, x, y, u, al) => { if (al <= 0) return; const all = seg(u, 0.85, 1); g.globalAlpha = al; g.globalCompositeOperation = 'lighter'; glow(g, x, y, 36 * c01(u), '255,220,90', 0.5 + 0.3 * all); g.globalCompositeOperation = 'source-over';
    /* når alle seks lyser, bindes de sammen av en gyllen sekskant */ if (all > 0) { g.globalAlpha = al * all; g.strokeStyle = '#f2c21a'; g.lineWidth = 1.6; g.lineJoin = 'round'; g.beginPath(); [0, 1, 2, 5, 4, 3].forEach((i, n) => g[n ? 'lineTo' : 'moveTo'](x + DOTS[i][1] * 1.25, y + DOTS[i][2] * 1.25)); g.closePath(); g.stroke(); }
    DOTS.forEach((d, i) => { const k = eback(seg(u, 0.05 + i * 0.13, 0.25 + i * 0.13)); if (k <= 0) return; const dx = x + d[1] * 1.25, dy = y + d[2] * 1.25; g.globalAlpha = al; glow(g, dx, dy, 10, '255,255,255', 0.75); g.fillStyle = d[0]; g.beginPath(); g.arc(dx, dy, 4.2 * k, 0, TAU); g.fill(); g.fillStyle = '#ffffff'; g.fillRect(dx - 1.5, dy - 1.8, 1.8, 1.8); }); };
  Object.assign(OWN, {
    /* Shadow Force (Giratina): Giratina synker ned i en skygge og er borte; en port av mørke åpner seg bak målet med to røde øyne i,
       seks svarte vinger med røde spisser hugger ut av porten og inn i målet, og porten klapper sammen. */
    'Shadow Force': (a, b, P, o) => {
      const T = 1700, tH = 0.6, ga = feet(a), px0 = b.x, py0 = vis(b.y - 6, 38), SH = ['#c9b6e8', '#6a3fb0', '#2a1244', '#0a0612'], RD = ['#ffd0d8', '#ff3048', '#8a0f24'];
      const TN = [-1, 1].flatMap(sg => [0, 1, 2].map(j => ({ sg, j, t0: 0.5 + j * 0.022 + (sg > 0 ? 0.011 : 0) })));
      veil(T, 'rgba(14,6,30,1)', 'rgba(30,8,44,1)', 0.56, 0.14, 0.82);
      FN(T, (g, f) => { const k = eo(seg(f, 0, 0.2)) * (1 - seg(f, 0.4, 0.55)); if (k <= 0) return; g.globalAlpha = 0.9 * k; g.fillStyle = SH[3]; g.beginPath(); g.ellipse(a.x, ga, 34 * k, 9 * k, 0, 0, TAU); g.fill(); g.strokeStyle = SH[1]; g.lineWidth = 1.5; g.stroke(); });
      for (let i = 0; i < 14; i++) at(i * 30, () => add({ x: a.x + (R() - 0.5) * 50, y: ga - R() * 6, vy: -50 - R() * 50, s: 5 + R() * 4, gs: -6, life: 0.5, c: [SH[2], SH[1]], k: 'ci', ng: 1, a: 0.8 }));
      FN(T, (g, f) => { const op = eback(seg(f, 0.26, 0.42)) * (1 - ein(seg(f, 0.76, 0.9))); if (op <= 0.02) return; const rx = 30 * op, ry = 38 * Math.min(1, op * 1.2), al = Math.min(1, op);
        g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.5 * al; glow(g, px0, py0, 58, '150,50,200', 0.6); g.globalCompositeOperation = 'source-over'; g.globalAlpha = al;
        const pg = g.createRadialGradient(px0, py0, 2, px0, py0, Math.max(3, rx, ry)); pg.addColorStop(0, '#000000'); pg.addColorStop(0.7, SH[3]); pg.addColorStop(1, SH[2]); g.fillStyle = pg; g.beginPath(); g.ellipse(px0, py0, rx, ry, 0, 0, TAU); g.fill(); g.strokeStyle = RD[1]; g.lineWidth = 1.6; g.stroke();
        g.globalAlpha = 0.6 * al; g.strokeStyle = SH[0]; g.lineWidth = 0.9; g.beginPath(); g.ellipse(px0, py0, rx + 3, ry + 3, 0, f * 9, f * 9 + 4.2); g.stroke();
        const ey = seg(f, 0.36, 0.46) * (1 - seg(f, tH + 0.02, tH + 0.1)); if (ey > 0) { g.globalAlpha = ey; g.fillStyle = RD[1]; for (const sg of [-1, 1]) { g.beginPath(); g.moveTo(px0 + sg * 5, py0 - 12); g.lineTo(px0 + sg * 17, py0 - 18); g.lineTo(px0 + sg * 13, py0 - 9); g.closePath(); g.fill(); } }
        for (const t of TN) { const k = eo(seg(f, t.t0, t.t0 + 0.075)) * (1 - seg(f, tH + 0.1, tH + 0.24)); if (k <= 0) continue; const S = [px0 + t.sg * rx * 0.8, py0 - 14 + t.j * 14], C = [px0 + t.sg * (rx + 38), py0 - 34 + t.j * 25], E = [b.x + t.sg * 3, b.y - 4 + (t.j - 1) * 6], Q = []; for (let i = 0; i <= 10; i++) Q.push(bz2(S, C, E, k * i / 10));
          g.globalAlpha = 1; band(g, Q, 8.5, 3.5, SH[1]); band(g, Q, 6, 2, SH[3]); const h = Q[10], p = Q[9], d = Math.atan2(h[1] - p[1], h[0] - p[0]); g.fillStyle = RD[1]; g.beginPath(); g.moveTo(h[0] + Math.cos(d) * 8, h[1] + Math.sin(d) * 8); g.lineTo(h[0] + Math.cos(d + 2.4) * 4.5, h[1] + Math.sin(d + 2.4) * 4.5); g.lineTo(h[0] + Math.cos(d - 2.4) * 4.5, h[1] + Math.sin(d - 2.4) * 4.5); g.closePath(); g.fill(); } });
      at(T * tH, () => { FN(300, (g, f) => { const k = eo(seg(f, 0, 0.4)), al = 1 - seg(f, 0.4, 1); g.lineCap = 'round'; for (const sg of [-1, 1]) { g.globalAlpha = al; g.strokeStyle = RD[1]; g.lineWidth = 5; g.beginPath(); g.moveTo(b.x - 26 * k, b.y - 4 - sg * 26 * k); g.lineTo(b.x + 26 * k, b.y - 4 + sg * 26 * k); g.stroke(); g.strokeStyle = RD[0]; g.lineWidth = 1.6; g.stroke(); } });
        for (let i = 0; i < 16; i++) { const q = R() * TAU, v = 70 + R() * 120; add({ x: b.x, y: b.y - 4, vx: Math.cos(q) * v, vy: Math.sin(q) * v, ay: 80, s: 4 + R() * 5, life: 0.4 + R() * 0.2, c: i % 4 ? [SH[1], SH[2], SH[3]] : [RD[0], RD[1]], k: 'di', r: R() * TAU, vr: 9 - R() * 18, ng: i % 4 ? 1 : 0 }); } shake(440, 5.5, 0); });
      for (let i = 0; i < 12; i++) at(T * 0.7 + i * 30, () => add({ x: b.x + (R() - 0.5) * 50, y: b.y + 10, vy: -40 - R() * 40, s: 5 + R() * 4, gs: -6, life: 0.5, c: [SH[2], SH[1]], k: 'ci', ng: 1, a: 0.7 }));
      /* Giratina selv er borte fra skyggen lukker seg om den til vingene har hugget (kroken o.lift, uten oppstigning). */
      if (o.lift) o.lift(T * 0.1, T * (tH + 0.12), 1);
      o.hit = Math.round(T * tH); return T;
    },
    /* Psystrike (Mewtwo): en boble av tankekraft sveller rundt Mewtwo; åtte kuler av lys tar form i en ring rundt målet, bundet sammen av gnister,
       og slår innover på én gang i et hvitt smell som vrir rommet. */
    'Psystrike': (a, b, P, o) => {
      const T = 1600, tH = 0.6, cx = b.x, cy = vis(b.y - 4, 46), N = 8, PS = ['#ffffff', '#ffc6ff', '#e06cf0', '#8a2fc0', '#3a0f5e'], ay = vis(a.y - 4, 30);
      veil(T, 'rgba(30,8,54,1)', 'rgba(16,6,40,1)', 0.46, 0.14, 0.82);
      FN(T, (g, f) => { const k = eo(seg(f, 0, 0.22)) * (1 - seg(f, 0.34, 0.5)); if (k <= 0) return; const r = 30 * k, bg = g.createRadialGradient(a.x, ay, r * 0.3, a.x, ay, Math.max(1, r)); bg.addColorStop(0, 'rgba(224,108,240,0)'); bg.addColorStop(0.8, 'rgba(224,108,240,0.32)'); bg.addColorStop(1, 'rgba(255,198,255,0.9)'); g.globalAlpha = k; g.fillStyle = bg; g.beginPath(); g.arc(a.x, ay, r, 0, TAU); g.fill(); star4(g, a.x, ay - 12, 9 * bell(seg(f, 0.08, 0.34)), '#ffffff'); });
      const orb = (f, i) => { const q = i / N * TAU + f * 2.2 - 1.2, ap = eback(seg(f, 0.2 + i * 0.03, 0.3 + i * 0.03)), inn = ein(seg(f, tH - 0.07, tH)), rr = 46 * (1 - inn); return [cx + Math.cos(q) * rr, cy + Math.sin(q) * rr * 0.86, ap * (1 - inn * 0.4)]; };
      FN(T, (g, f) => { if (f > tH + 0.01) return; const Q = []; for (let i = 0; i < N; i++) Q.push(orb(f, i));
        g.strokeStyle = PS[1]; g.lineWidth = 1; g.lineJoin = 'round'; for (let i = 0; i < N; i++) { const p = Q[i], q = Q[(i + 1) % N]; if (p[2] < 0.6 || q[2] < 0.6) continue; g.globalAlpha = 0.55 + 0.35 * Math.sin(f * 90 + i); g.beginPath(); g.moveTo(p[0], p[1]); g.lineTo((p[0] + q[0]) / 2 + Math.sin(f * 70 + i * 3) * 4, (p[1] + q[1]) / 2 + Math.cos(f * 60 + i * 2) * 4); g.lineTo(q[0], q[1]); g.stroke(); }
        for (let i = 0; i < N; i++) { const p = Q[i]; if (p[2] <= 0) continue; const r = 6.5 * p[2]; g.globalAlpha = 1; glow(g, p[0], p[1], r * 2.6, '230,110,245', 0.75); const og = g.createRadialGradient(p[0] - r * 0.3, p[1] - r * 0.3, 0.5, p[0], p[1], Math.max(1, r)); og.addColorStop(0, PS[0]); og.addColorStop(0.5, PS[1]); og.addColorStop(1, PS[2]); g.fillStyle = og; g.beginPath(); g.arc(p[0], p[1], r, 0, TAU); g.fill(); } });
      at(T * tH, () => { FN(520, (g, f) => { const k = eo(f), al = Math.pow(1 - f, 1.2), r = 10 + 44 * k, eg = g.createRadialGradient(cx, cy, 0, cx, cy, r); eg.addColorStop(0, `rgba(255,255,255,${al})`); eg.addColorStop(0.5, `rgba(255,198,255,${0.85 * al})`); eg.addColorStop(1, 'rgba(224,108,240,0)'); g.fillStyle = eg; g.beginPath(); g.arc(cx, cy, r, 0, TAU); g.fill();
          for (let j = 0; j < 2; j++) { const rr = (26 + j * 22) * (0.4 + k); g.globalAlpha = 0.5 * al; g.strokeStyle = j ? PS[2] : PS[1]; g.lineWidth = 6 - j * 2; g.beginPath(); g.ellipse(cx, cy, rr, rr * (0.5 + 0.2 * j), f * 3 * (j ? -1 : 1) + j, 0, TAU); g.stroke(); } });
        for (let i = 0; i < 5; i++) at(40 + i * 60, () => { const q = [cx + (R() - 0.5) * 50, cy + (R() - 0.5) * 40]; add({ x: 0, y: 0, pts: jag2(q, [q[0] + (R() - 0.5) * 34, q[1] + (R() - 0.5) * 30], 3, 0.3), life: 0.1, c: PS[2], k: 'bo', w: 2, hold: 1 }); });
        burst(cx, cy, [PS[0], PS[1], PS[2]], 16, 130, 'sp', 5, 0.5, 20); shake(420, 5, 0); });
      o.hit = Math.round(T * tH); return T;
    },
    /* Judgment (Arceus; fargen følger platen): gullhjulet til Arceus tennes og spinner, en søyle av lys skyter til himmels, en glorie åpner seg over målet,
       og spyd av lys regner ned i platens farge; det største slår ned i målet som et kors av lys. */
    'Judgment': (a, b, P, o) => {
      const T = 1850, tH = 0.62, GD = ['#fff7cf', '#ffd45a', '#c98a12'], wy = vis(a.y - 4, 30), gb = feet(b), hx = b.x, hy = 12;
      const SP = Array.from({ length: 9 }, (_, i) => ({ x: i === 4 ? b.x : b.x + (i - 4) * 15 + (R() - 0.5) * 8, y: i === 4 ? b.y - 2 : Math.min(142, gb - 6 + (R() - 0.5) * 16), t0: i === 4 ? tH - 0.085 : 0.44 + (i < 4 ? i : i - 1) * 0.036 + R() * 0.01, big: i === 4 }));
      veil(T, P[2], 'rgba(0,0,0,0)', 0.5, 0.3, 0.85);
      FN(T, (g, f) => { const k = eback(seg(f, 0, 0.16)) * (1 - seg(f, 0.36, 0.5)); if (k > 0.02) sgWheel(g, a.x, wy, 22 * k, f * f * 40, Math.min(1, k), P);
        const up = seg(f, 0.24, 0.34), fd = 1 - seg(f, 0.36, 0.46); if (up > 0 && fd > 0) { const hw = 7 * fd, top = wy - (wy + 10) * eo(up), lg = g.createLinearGradient(a.x - hw, 0, a.x + hw, 0); lg.addColorStop(0, 'rgba(255,255,255,0)'); lg.addColorStop(0.5, '#ffffff'); lg.addColorStop(1, 'rgba(255,255,255,0)'); g.globalAlpha = fd; g.fillStyle = lg; g.fillRect(a.x - hw, top, hw * 2, wy - top); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.5 * fd; g.fillStyle = P[1]; g.fillRect(a.x - hw * 1.8, top, hw * 3.6, wy - top); g.globalCompositeOperation = 'source-over'; } });
      FN(T, (g, f) => { const hk = eo(seg(f, 0.36, 0.48)) * (1 - seg(f, 0.8, 0.95)); if (hk > 0) { g.globalAlpha = hk; g.globalCompositeOperation = 'lighter'; glow(g, hx, hy, 70, '255,240,200', 0.5); g.globalCompositeOperation = 'source-over'; g.strokeStyle = GD[1]; g.lineWidth = 3; g.beginPath(); g.ellipse(hx, hy, 46 * hk, 9 * hk, 0, 0, TAU); g.stroke(); g.strokeStyle = '#ffffff'; g.lineWidth = 1.2; g.stroke(); }
        for (const s of SP) { const k = seg(f, s.t0, s.t0 + 0.085); if (k <= 0 || k >= 1) continue; const x0 = hx + (s.x - hx) * 0.35, L = s.big ? 0.5 : 0.36, kt = Math.max(0, k - L), h = [lerp(x0, s.x, k), lerp(hy, s.y, k)], t = [lerp(x0, s.x, kt), lerp(hy, s.y, kt)], w = s.big ? 9 : 4.5;
          g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.45; ray(g, t, h, 1, w * 2.4, P[1]); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; ray(g, t, h, 0.6, w, P[0]); ray(g, t, h, 0.5, w * 0.45, '#ffffff'); glow(g, h[0], h[1], w * 2.2, '255,255,255', 0.9); } });
      SP.forEach(s => at(T * (s.t0 + 0.085), () => { if (!s.big) { burst(s.x, s.y, [P[0], '#ffffff'], 5, 80, 'sp', 4, 0.3, 0); add({ x: s.x, y: s.y, s: 8, gs: -30, life: 0.22, c: ['#ffffff', P[0]], k: 'di', r: 0 }); shake(90, 1.6, 0); } }));
      at(T * tH, () => { FN(560, (g, f) => { const k = eo(f), al = Math.pow(1 - f, 1.2), cy = b.y - 2, hw = 4 + 14 * (1 - k), lg = g.createLinearGradient(b.x - hw, 0, b.x + hw, 0); lg.addColorStop(0, 'rgba(255,255,255,0)'); lg.addColorStop(0.5, P[0]); lg.addColorStop(1, 'rgba(255,255,255,0)'); g.globalAlpha = 0.8 * al; g.fillStyle = lg; g.fillRect(b.x - hw, 0, hw * 2, gb);
          g.globalAlpha = al; g.globalCompositeOperation = 'lighter'; glow(g, b.x, cy, 30 + 30 * k, '255,255,255', 0.6); g.globalCompositeOperation = 'source-over'; star4(g, b.x, cy, 22 + 40 * k, P[0]); star4(g, b.x, cy, (22 + 40 * k) * 0.6, '#ffffff');
          const rx = 80 * k; g.globalAlpha = 0.55 * al; g.fillStyle = P[1]; g.beginPath(); g.ellipse(b.x, gb, rx, rx * 0.2, 0, 0, TAU); g.moveTo(b.x + rx * 0.72, gb); g.ellipse(b.x, gb, rx * 0.72, rx * 0.144, 0, 0, TAU); g.fill('evenodd'); });
        shake(460, 5.5, 0); for (let i = 0; i < 14; i++) at(60 + i * 36, () => add({ x: b.x + (R() - 0.5) * 70, y: b.y + (R() - 0.5) * 40, vy: -26 - R() * 30, life: 0.6, s: 3 + R() * 3, c: [P[0], '#ffffff', GD[1]], k: 'sp' })); });
      korn(a.x, wy, [GD[0], GD[1]], 14, 34, 380);
      o.hit = Math.round(T * tH); return T;
    },
    /* Aeroblast (Lugia): vinden trekkes inn i en kule av sammenpresset luft foran Lugia, og kula slippes løs som en virvel som borer seg tvers over banen;
       målet står i en kort tornado, og sølvfjær daler ned. */
    'Aeroblast': (a, b, P, o) => {
      const T = 1600, tH = 0.58, AR = ['#ffffff', '#dff6ff', '#9fdcf5', '#5fa8d8'], ty = vis(b.y - 2, 30), ay = vis(a.y - 4, 20), an0 = Math.atan2(ty - ay, b.x - a.x), sx = a.x + Math.cos(an0) * 16, sy = ay + Math.sin(an0) * 12, an = Math.atan2(ty - sy, b.x - sx), D = Math.hypot(b.x - sx, ty - sy), ca = Math.cos(an), sa = Math.sin(an), gb = feet(b);
      veil(T, 'rgba(120,170,220,1)', 'rgba(60,100,170,0)', 0.26, 0.2, 0.8);
      FN(T, (g, f) => { const k = eo(seg(f, 0, 0.26)) * (1 - seg(f, 0.3, 0.38)); if (k > 0) sgAir(g, sx, sy, 11 * k, f, k); });
      for (let i = 0; i < 18; i++) at(i * 22, () => { const q = R() * TAU, r = 40 + R() * 20; fly({ x: sx + Math.cos(q) * r, y: sy + Math.sin(q) * r * 0.7 }, { x: sx, y: sy }, 240, { c: [AR[1], '#ffffff'], k: 'ln', len: 0.05, w: 1 }); });
      /* virvelen: et rør av lys som vider seg ut, med tre bånd som snor seg rundt (de bakerste svakere) */
      FN(T, (g, f) => { const hd = eo(seg(f, 0.3, 0.44)), tl = eio(seg(f, tH + 0.02, tH + 0.16)); if (hd <= 0 || tl >= 1) return; const nx = -sa, ny = ca, rad = s => 5 + 13 * s, pt = (s, off) => [sx + ca * D * s + nx * off, sy + sa * D * s + ny * off];
        g.globalCompositeOperation = 'lighter'; const gr = g.createLinearGradient(b.x + nx * 22, ty + ny * 22, b.x - nx * 22, ty - ny * 22); gr.addColorStop(0, 'rgba(160,220,255,0)'); gr.addColorStop(0.5, 'rgba(220,245,255,0.5)'); gr.addColorStop(1, 'rgba(160,220,255,0)'); g.fillStyle = gr;
        const p0 = pt(tl, rad(tl)), p1 = pt(hd, rad(hd)), p2 = pt(hd, -rad(hd)), p3 = pt(tl, -rad(tl)); g.beginPath(); g.moveTo(p0[0], p0[1]); g.lineTo(p1[0], p1[1]); g.lineTo(p2[0], p2[1]); g.lineTo(p3[0], p3[1]); g.closePath(); g.fill(); g.globalCompositeOperation = 'source-over';
        g.lineCap = 'round'; const n = 28; for (let h = 0; h < 3; h++) { const Q = []; for (let i = 0; i <= n; i++) { const s = lerp(tl, hd, i / n), q = s * 20 - f * 80 + h * 2.09, p = pt(s, Math.sin(q) * rad(s)); Q.push([p[0], p[1], Math.cos(q), s]); }
          for (let i = 0; i < n; i++) { const fr = Q[i][2] > 0; g.globalAlpha = fr ? 1 : 0.4; g.strokeStyle = h === 1 ? AR[2] : '#ffffff'; g.lineWidth = (fr ? 2.4 : 1.2) * (0.6 + 0.6 * Q[i][3]); g.beginPath(); g.moveTo(Q[i][0], Q[i][1]); g.lineTo(Q[i + 1][0], Q[i + 1][1]); g.stroke(); } }
        if (hd < 1) { const h = pt(hd, 0); g.globalAlpha = 1; glow(g, h[0], h[1], 16, '255,255,255', 0.9); } });
      at(T * 0.3, () => shake(T * 0.3, 2.2, 2));
      at(T * tH, () => { FN(600, (g, f) => { const k = eo(seg(f, 0, 0.3)), al = 1 - seg(f, 0.55, 1); if (al <= 0) return; g.lineCap = 'round';
          for (let j = 0; j < 6; j++) { const rx = (9 + j * 5) * k, q = f * 26 + j * 0.9; g.globalAlpha = (0.9 - j * 0.08) * al; g.strokeStyle = j % 2 ? AR[2] : '#ffffff'; g.lineWidth = 2.6 - j * 0.2; g.beginPath(); g.ellipse(b.x + Math.sin(f * 14 + j) * 2.5, gb - 4 - j * 11 * k, rx, rx * 0.3, 0, q, q + 4.4); g.stroke(); } });
        for (let i = 0; i < 3; i++) { const q = an + (i - 1) * 0.9; FN(340, (g, f) => { g.globalAlpha = 1 - f; g.strokeStyle = '#ffffff'; g.lineWidth = 4 * (1 - f) + 1; g.lineCap = 'round'; g.beginPath(); g.arc(b.x - Math.cos(q) * 10, ty - Math.sin(q) * 10, 14 + 54 * eo(f), q - 0.55, q + 0.55); g.stroke(); }); }
        for (let i = 0; i < 20; i++) add({ x: b.x + (R() - 0.5) * 20, y: ty + (R() - 0.5) * 30, vx: ca * (160 + R() * 160) + (R() - 0.5) * 80, vy: sa * (160 + R() * 160) + (R() - 0.5) * 80, life: 0.3, c: [AR[1], '#ffffff'], k: 'ln', len: 0.07, w: 1 });
        shake(420, 4.5, 2);
        for (let i = 0; i < 5; i++) at(140 + i * 70, () => add({ k: 'fn', x: b.x + (R() - 0.5) * 80, y: ty - 44 - R() * 16, vy: 30 + R() * 14, s: 1, life: 0.75, hold: 1, r: R() * TAU, vr: 2 - R() * 4, ph: R() * TAU, up: (p, dt) => { p.ph += dt * 5; p.x += Math.sin(p.ph) * 0.8; },
          draw: (g, f, p) => { g.globalAlpha = 1 - seg(f, 0.7, 1); g.translate(p.x, p.y); g.rotate(p.r); g.fillStyle = '#f4f8ff'; g.beginPath(); g.moveTo(0, -7); g.quadraticCurveTo(4, 0, 0, 7); g.quadraticCurveTo(-4, 0, 0, -7); g.fill(); g.fillStyle = '#6f8fd1'; g.beginPath(); g.moveTo(0, 7); g.quadraticCurveTo(2.6, 3.5, 0, 1); g.quadraticCurveTo(-2.6, 3.5, 0, 7); g.fill(); } })); });
      o.hit = Math.round(T * tH); return T;
    },
    /* Crush Grip (Regigigas): prikkene til Regigigas tennes én etter én, en kjempehånd av hvit stein med gullbånd senker seg over målet med sprikende fingre,
       griper om det og klemmer til, og slipper i en sky av støv og steinflis. */
    'Crush Grip': (a, b, P, o) => {
      const T = 1650, tH = 0.62, cx = b.x, cy = vis(b.y - 6, 30), gb = feet(b), ST = ['#f6f3e8', '#d3ccb2', '#8a836a', '#2a2622'], GL = ['#fff0a0', '#f2c21a', '#a87a08'], ay = vis(a.y - 2, 20);
      const cap = (g, x0, y0, x1, y1, w) => { g.lineCap = 'round'; g.lineWidth = w + 2; g.strokeStyle = ST[3]; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); g.lineWidth = w; g.strokeStyle = ST[0]; g.stroke(); g.lineWidth = w * 0.3; g.strokeStyle = ST[1]; g.beginPath(); g.moveTo(x0 + w * 0.24, y0); g.lineTo(x1 + w * 0.24, y1); g.stroke(); };
      FN(T, (g, f) => sgDots(g, a.x, ay, f / 0.3, 1 - seg(f, 0.36, 0.5)));
      /* skyggen under målet og hånden: tre fingre som spriker når den kommer og krummer seg inn om målet i grepet, håndflaten med gullbånd og striper */
      FN(T, (g, f) => { const dn = eo(seg(f, 0.24, 0.52)), grip = eio(seg(f, tH - 0.08, tH)), up = eio(seg(f, 0.82, 0.98)); if (dn <= 0 || up >= 1) return; const al = 1 - up, sq = bell(seg(f, tH, tH + 0.16)), hy = lerp(-46, cy - 27, dn) - up * 30 + sq * 3, hx = cx + (f > tH && f < 0.8 ? Math.sin(f * 140) * 1.4 : 0);
        g.globalAlpha = 0.5 * dn * al; g.fillStyle = '#000000'; g.beginPath(); g.ellipse(cx, gb, 30 * dn, 7 * dn, 0, 0, TAU); g.fill(); g.globalAlpha = al;
        for (const j of [-1, 0, 1]) { const q1 = Math.PI / 2 - j * lerp(0.72, 0.2, grip), q2 = Math.PI / 2 - j * lerp(0.72, -1.05, grip), L1 = 17, L2 = lerp(17, 14, grip), bx = hx + j * 17, by = hy + 11, mx = bx + Math.cos(q1) * L1, my = by + Math.sin(q1) * L1; cap(g, mx, my, mx + Math.cos(q2) * L2, my + Math.sin(q2) * L2, 12); cap(g, bx, by, mx, my, 13.5); }
        cap(g, hx, hy - 80, hx, hy - 8, 25); g.fillStyle = ST[3]; rr2(g, hx - 28, hy - 15, 56, 30, 9); g.fill(); g.fillStyle = ST[0]; rr2(g, hx - 26.5, hy - 13.5, 53, 27, 8); g.fill(); g.fillStyle = ST[1]; g.fillRect(hx + 12, hy - 10, 10, 20);
        g.fillStyle = GL[2]; g.fillRect(hx - 16, hy - 27, 32, 11); g.fillStyle = GL[1]; g.fillRect(hx - 15, hy - 26, 30, 9); g.fillStyle = GL[0]; g.fillRect(hx - 15, hy - 26, 30, 2.5); g.fillStyle = ST[3]; g.fillRect(hx - 17, hy - 5, 34, 2.8); g.fillRect(hx - 17, hy + 2, 34, 2.8);
        if (sq > 0) { g.globalAlpha = sq; g.strokeStyle = '#ffffff'; g.lineWidth = 2; g.lineCap = 'round'; for (let i = 0; i < 8; i++) { const q = i / 8 * TAU + 0.3; g.beginPath(); g.moveTo(cx + Math.cos(q) * 34, cy + 8 + Math.sin(q) * 26); g.lineTo(cx + Math.cos(q) * (44 + 10 * sq), cy + 8 + Math.sin(q) * (34 + 8 * sq)); g.stroke(); } } });
      at(T * 0.05, () => shake(T * 0.3, 1.6, 1));
      at(T * tH, () => { shake(520, 6, 1); burst(cx, cy + 6, [ST[1], ST[2]], 10, 120, 'rk', 4, 0.5, 300); for (let i = 0; i < 10; i++) add({ x: cx + (R() - 0.5) * 50, y: gb - 2, vx: (R() - 0.5) * 70, vy: -16 - R() * 20, s: 6, gs: 16, life: 0.55, c: ['#e9e2cc', '#b9b199'], k: 'ci', a: 0.6, ng: 1 }); });
      at(T * 0.82, () => burst(cx, cy, [ST[0], ST[1], ST[2]], 8, 90, 'rk', 3, 0.5, 300));
      o.hit = Math.round(T * tH); return T;
    },
  });
  Object.assign(OWNG, {
    'Shadow Force': a => { const T = 850, gy = feet(a), ey = vis(a.y - 12, 20);
      FN(T, (g, f) => { const k = Math.min(eo(seg(f, 0, 0.3)), 1 - seg(f, 0.7, 1)); if (k <= 0) return; g.globalAlpha = 0.9 * k; g.fillStyle = '#0a0612'; g.beginPath(); g.ellipse(a.x, gy, 38 * k, 10 * k, 0, 0, TAU); g.fill(); g.strokeStyle = '#6a3fb0'; g.lineWidth = 1.5; g.stroke();
        const e = bell(seg(f, 0.25, 0.92)); g.globalAlpha = e; g.fillStyle = '#ff3048'; for (const sg of [-1, 1]) { g.beginPath(); g.moveTo(a.x + sg * 5, ey + 6); g.lineTo(a.x + sg * 17, ey); g.lineTo(a.x + sg * 13, ey + 9); g.closePath(); g.fill(); } });
      for (let i = 0; i < 16; i++) at(i * 36, () => add({ x: a.x + (R() - 0.5) * 60, y: gy - R() * 6, vy: -50 - R() * 50, s: 5 + R() * 4, gs: -6, life: 0.5, c: ['#2a1244', '#6a3fb0'], k: 'ci', ng: 1, a: 0.8 }));
      return T; },
    'Psystrike': a => { const T = 850, y = vis(a.y - 4, 30);
      FN(T, (g, f) => { const k = Math.min(eo(seg(f, 0, 0.3)), 1 - seg(f, 0.7, 1)); if (k <= 0) return; const r = 30 * k, bg = g.createRadialGradient(a.x, y, r * 0.3, a.x, y, Math.max(1, r)); bg.addColorStop(0, 'rgba(224,108,240,0)'); bg.addColorStop(0.8, 'rgba(224,108,240,0.3)'); bg.addColorStop(1, 'rgba(255,198,255,0.9)'); g.globalAlpha = k; g.fillStyle = bg; g.beginPath(); g.arc(a.x, y, r, 0, TAU); g.fill();
        for (let i = 0; i < 3; i++) { const q = f * 9 + i * 2.09, x = a.x + Math.cos(q) * 36, yy = y + Math.sin(q) * 14; g.globalAlpha = k; glow(g, x, yy, 9, '240,150,250', 0.8); g.fillStyle = '#ffffff'; g.beginPath(); g.arc(x, yy, 2.6, 0, TAU); g.fill(); } });
      return T; },
    'Judgment': (a, P) => { const T = 900, wy = vis(a.y - 4, 30);
      FN(T, (g, f) => { const k = Math.min(eback(seg(f, 0, 0.3)), 1 - seg(f, 0.7, 1)); if (k > 0.02) sgWheel(g, a.x, wy, 22 * k, f * 6, Math.min(1, k), P); });
      korn(a.x, wy, ['#fff7cf', '#ffd45a'], 12, 34, 420); return T; },
    'Aeroblast': a => { const T = 850, y = vis(a.y - 6, 24);
      FN(T, (g, f) => { const k = Math.min(eo(seg(f, 0, 0.3)), 1 - seg(f, 0.7, 1)); if (k > 0) sgAir(g, a.x, y, 11 * k, f, k); });
      for (let i = 0; i < 16; i++) at(i * 30, () => { const q = R() * TAU, r = 40 + R() * 20; fly({ x: a.x + Math.cos(q) * r, y: y + Math.sin(q) * r * 0.7 }, { x: a.x, y }, 240, { c: ['#dff6ff', '#ffffff'], k: 'ln', len: 0.05, w: 1 }); });
      return T; },
    'Crush Grip': a => { const T = 900, y = vis(a.y - 2, 20);
      FN(T, (g, f) => sgDots(g, a.x, y, f / 0.6, 1 - seg(f, 0.74, 1)));
      shake(520, 1.6, 1); return T; },
  });
  /* ---------- Signaturene, del 3: V-create, Relic Song, Glaciate, Bolt Strike, Fusion Flare og Fusion Bolt ---------- */
  const ILD = ['#ffffff', '#fff3a6', '#ffb02a', '#ff5a1a', '#c21a0a'], LYN = ['#ffffff', '#c8f2ff', '#4fc0ff', '#1a5fd8', '#0a1430'], NOTC = ['#2f8a57', '#e0782a', '#d0508c'];
  /* En V av ild: to tykke streker fra spissen (x, y); rot = retningen spissen peker, s = lengden på armene, w = tykkelsen, sv = halve åpningen. */
  const sgVee = (g, x, y, s, w, rot, al, sv) => { if (al <= 0 || s < 1) return; g.lineCap = 'round'; g.lineJoin = 'round'; const path = () => { g.beginPath(); g.moveTo(x + Math.cos(rot + Math.PI - sv) * s, y + Math.sin(rot + Math.PI - sv) * s); g.lineTo(x, y); g.lineTo(x + Math.cos(rot + Math.PI + sv) * s, y + Math.sin(rot + Math.PI + sv) * s); };
    g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.4 * al; g.strokeStyle = ILD[3]; g.lineWidth = w * 2.4; path(); g.stroke(); g.globalCompositeOperation = 'source-over'; g.globalAlpha = al;
    for (const [c, k] of [[ILD[4], 1.35], [ILD[3], 1], [ILD[2], 0.66], [ILD[1], 0.34], [ILD[0], 0.12]]) { g.strokeStyle = c; g.lineWidth = w * k; path(); g.stroke(); } };
  /* En liten sol: hvit kjerne og flammetunger som slikker rundt randen. */
  const sgSun = (g, x, y, r, f, al) => { if (r < 1) return; g.globalAlpha = al; g.globalCompositeOperation = 'lighter'; glow(g, x, y, r * 2.6, '255,150,50', 0.6); g.globalCompositeOperation = 'source-over';
    for (let i = 0; i < 10; i++) { const q = i / 10 * TAU + f * 7, h = r * (0.55 + 0.25 * Math.sin(f * 50 + i * 2.3)); g.save(); g.translate(x + Math.cos(q) * r * 0.82, y + Math.sin(q) * r * 0.82); g.rotate(q + Math.PI / 2 + 0.5); tung(g, 0, 0, r * 0.62, h, 0, [ILD[1], ILD[2], ILD[3], ILD[4]]); g.restore(); }
    g.globalAlpha = al; const cg = g.createRadialGradient(x - r * 0.25, y - r * 0.25, r * 0.1, x, y, r); cg.addColorStop(0, ILD[0]); cg.addColorStop(0.45, ILD[1]); cg.addColorStop(0.8, ILD[2]); cg.addColorStop(1, ILD[3]); g.fillStyle = cg; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); };
  /* Generatoren til Zekrom: en ring av lyn i seks buer som spinner. */
  const sgGen = (g, x, y, r, rot, al) => { if (r < 2) return; g.globalAlpha = al; g.globalCompositeOperation = 'lighter'; glow(g, x, y, r * 1.8, '80,190,255', 0.5); g.globalCompositeOperation = 'source-over'; g.lineCap = 'round';
    for (let i = 0; i < 6; i++) { const q = rot + i / 6 * TAU; g.strokeStyle = i % 2 ? LYN[2] : LYN[1]; g.lineWidth = 3; g.beginPath(); g.arc(x, y, r, q, q + 0.7); g.stroke(); g.strokeStyle = '#ffffff'; g.lineWidth = 1; g.stroke(); } };
  const gnist = (x, y, rx, ry, inn) => { const q = R() * TAU, p = [x + Math.cos(q) * rx, y + Math.sin(q) * ry]; add({ x: 0, y: 0, pts: jag2(p, inn ? [x + Math.cos(q) * 8, y + Math.sin(q) * 8] : [p[0] + (R() - 0.5) * 36, p[1] + (R() - 0.5) * 32], 3, 0.3), life: 0.09, c: LYN[2], k: 'bo', w: 2, hold: 1 }); };
  Object.assign(OWN, {
    /* V-create (Victini): en V av ild tennes over pannen til Victini og vokser; den slynges av gårde med spissen først og et spor av flammer,
       og der den treffer, står en kjempe-V av ild til værs over målet. */
    'V-create': (a, b, P, o) => {
      const T = 1700, tH = 0.6, vx = a.x, vy = vis(a.y - 10, 26) + 8, ty = vis(b.y - 2, 20), an = Math.atan2(ty - vy, b.x - vx), gb = feet(b);
      veil(T, 'rgba(255,150,40,1)', 'rgba(255,90,20,0)', 0.22, 0.2, 0.8);
      FN(T, (g, f) => { if (f > tH + 0.02) return; const gk = eback(seg(f, 0.02, 0.22)), k = ein(seg(f, 0.32, tH)), rot = lerp(Math.PI / 2, an, eo(seg(f, 0.26, 0.4))), x = lerp(vx, b.x, k), y = lerp(vy, ty, k), s = 20 * gk + 16 * k, w = 5 + 3.5 * k;
        g.globalAlpha = 1; glow(g, x, y, 26 + 14 * k, '255,150,50', 0.55 * Math.min(1, gk));
        if (k > 0.05) for (let j = 2; j >= 1; j--) { const kk = Math.max(0, k - j * 0.08); sgVee(g, lerp(vx, b.x, kk), lerp(vy, ty, kk), s * 0.92, w, rot, 0.28 / j, 0.5); }
        sgVee(g, x, y, s * (1 + 0.1 * Math.sin(f * 90)), w, rot, Math.min(1, gk) * (1 - seg(f, tH, tH + 0.02)), 0.5); });
      add({ k: 'fn', x: 0, y: 0, s: 1, life: T / 1000, hold: 1, draw: () => {}, up: p => { const f = p.t / p.life; if (f > 0.06 && f < 0.3) { if (R() < 0.7) { const sg = R() < 0.5 ? -1 : 1; add({ x: vx + sg * (4 + R() * 8), y: vy - 6 - R() * 12, vy: -50 - R() * 40, s: 5 + R() * 3, gs: -8, life: 0.3, c: [ILD[1], ILD[2], ILD[3]], k: 'fl' }); } }
          else if (f > 0.34 && f < tH && R() < 0.9) { const k = ein(seg(f, 0.32, tH)); add({ x: lerp(vx, b.x, k) + (R() - 0.5) * 14, y: lerp(vy, ty, k) + (R() - 0.5) * 14, vy: -30, s: 6 + R() * 4, gs: -12, life: 0.3, c: [ILD[1], ILD[2], ILD[3]], k: 'fl' }); } } });
      at(T * tH, () => { const x = b.x, y = gb - 2; FN(T * (1 - tH) - 20, (g, f) => { const k = eback(seg(f, 0, 0.16)), fd = 1 - seg(f, 0.55, 1); if (fd <= 0) return; const s = 74 * k, ex = 1 - seg(f, 0.2, 0.6), er = 12 + 30 * eo(seg(f, 0, 0.3));
          g.globalAlpha = fd; g.globalCompositeOperation = 'lighter'; glow(g, x, y - 30, 70, '255,140,40', 0.55); g.globalCompositeOperation = 'source-over';
          if (ex > 0) { const eg = g.createRadialGradient(x, y - 6, 0, x, y - 6, er); eg.addColorStop(0, `rgba(255,255,255,${0.95 * ex})`); eg.addColorStop(0.5, `rgba(255,200,80,${0.8 * ex})`); eg.addColorStop(1, 'rgba(255,90,20,0)'); g.globalAlpha = 1; g.fillStyle = eg; g.beginPath(); g.arc(x, y - 6, er, 0, TAU); g.fill(); }
          sgVee(g, x, y, s * (1 + 0.04 * Math.sin(f * 60)), 13, Math.PI / 2, fd, 0.44);
          for (let i = 0; i < 6; i++) { const sg = i % 2 ? 1 : -1, u = 0.3 + 0.3 * Math.floor(i / 2), q = -Math.PI / 2 + sg * 0.44; g.globalAlpha = 0.9 * fd * Math.min(1, k); tung(g, x + Math.cos(q) * s * u, y + Math.sin(q) * s * u + 3, 12, (16 + 6 * Math.sin(f * 50 + i * 2)) * Math.min(1, k), Math.sin(f * 40 + i) * 3, [ILD[1], ILD[2], ILD[3], ILD[4]]); } });
        shake(520, 7, 1); burst(x, gb - 10, [ILD[1], ILD[2], ILD[3]], 22, 170, 'fl', 6, 0.5, -30);
        for (let i = 0; i < 16; i++) at(80 + i * 34, () => add({ x: x + (R() - 0.5) * 80, y: gb - 10 - R() * 50, vy: -50 - R() * 50, s: 2 + R() * 1.5, life: 0.5, c: [ILD[1], ILD[2]], k: 'sq' })); });
      o.hit = Math.round(T * tH); return T;
    },
    /* Relic Song (Meloetta): fem notelinjer strømmer fra Meloetta i en myk bølge mot målet med noter som rir på dem, legger seg i en ring rundt målet,
       og ringen brister i en klang av noter og lys. Lyst og lett, uten mørke slør. */
    'Relic Song': (a, b, P, o) => {
      const T = 1600, tH = 0.58, GR = ['#f4fff6', '#a8ecb8', '#4fb57a'], PN = '#ffc6e0', sx = a.x, sy = vis(a.y - 8, 20), cx = b.x, cy = vis(b.y - 4, 44), R0 = 34;
      let an = Math.atan2(cy - sy, cx - sx), E = [cx, cy]; for (let i = 0; i < 3; i++) { E = [cx + Math.sin(an) * R0, cy - Math.cos(an) * R0]; an = Math.atan2(E[1] - sy, E[0] - sx); }
      const ca = Math.cos(an), sa = Math.sin(an), d = Math.hypot(E[0] - sx, E[1] - sy), q0 = an - Math.PI / 2, L = d + R0 * TAU * 0.92;
      /* punktet u piksler ut langs linje j (−2…2): først en bølge fra Meloetta, så rundt målet i en ring */
      const pt = (u, j, f) => { if (u <= d) { const o2 = j * 3.2 + Math.sin(u * 0.07 - f * 26) * 9 * Math.sin(Math.PI * u / d); return [sx + ca * u - sa * o2, sy + sa * u + ca * o2]; } const q = q0 + (u - d) / R0, rr = R0 - j * 3.2; return [cx + Math.cos(q) * rr, cy + Math.sin(q) * rr]; };
      const note = (g, x, y, c, s) => { g.fillStyle = c; g.strokeStyle = c; g.beginPath(); g.ellipse(x, y, 3.3 * s, 2.5 * s, -0.35, 0, TAU); g.fill(); g.lineCap = 'butt'; g.lineWidth = 1.3 * s; g.beginPath(); g.moveTo(x + 2.8 * s, y - 0.6 * s); g.lineTo(x + 2.8 * s, y - 10 * s); g.stroke(); g.lineWidth = 1.6 * s; g.beginPath(); g.moveTo(x + 2.8 * s, y - 10 * s); g.quadraticCurveTo(x + 7.5 * s, y - 8.5 * s, x + 6.2 * s, y - 4.5 * s); g.stroke(); };
      veil(T, 'rgba(255,240,250,1)', 'rgba(220,255,235,0)', 0.2, 0.2, 0.8);
      FN(T, (g, f) => { if (f > tH + 0.2) return; const uh = L * eio(seg(f, 0.04, 0.48)), ut = d * eio(seg(f, 0.3, 0.54)), tight = 1 - 0.26 * ein(seg(f, tH - 0.05, tH)), brk = seg(f, tH, tH + 0.2), inn = (u, p) => u > d ? [cx + (p[0] - cx) * tight, cy + (p[1] - cy) * tight] : p; if (uh <= 1) return;
        if (brk <= 0) { g.lineCap = 'round'; g.lineJoin = 'round'; const n = 44; for (let j = -2; j <= 2; j++) { g.beginPath(); for (let i = 0; i <= n; i++) { const u = lerp(ut, uh, i / n), p = inn(u, pt(u, j, f)); g[i ? 'lineTo' : 'moveTo'](p[0], p[1]); } g.globalAlpha = 0.95; g.strokeStyle = j ? GR[1] : '#ffffff'; g.lineWidth = 1.4; g.stroke(); }
          for (let i = 0; i < 8; i++) { const u = uh - 10 - i * 24; if (u < ut + 4 || u < 2) continue; const p = inn(u, pt(u, [1, -1, 2, 0, -2, 1, -1, 0][i], f)); g.globalAlpha = 1; note(g, p[0], p[1] + Math.sin(f * 40 + i) * 1.2, NOTC[i % 3], 1.15); } }
        else { g.setLineDash([9, 7]); for (let j = -2; j <= 2; j++) { g.globalAlpha = 0.9 * (1 - brk); g.strokeStyle = j ? GR[1] : '#ffffff'; g.lineWidth = 1.5; g.beginPath(); g.arc(cx, cy, R0 * 0.74 - j * 3.2 + 46 * eo(brk), 0, TAU); g.stroke(); } g.setLineDash([]); } });
      at(T * tH, () => { FN(420, (g, f) => { g.globalCompositeOperation = 'lighter'; glow(g, cx, cy, 14 + 46 * eo(f), '255,225,240', 0.85 * (1 - f)); });
        for (let i = 0; i < 12; i++) { const q = i / 12 * TAU + R() * 0.3, v = 70 + R() * 70; add({ x: cx + Math.cos(q) * 16, y: cy + Math.sin(q) * 16, vx: Math.cos(q) * v, vy: Math.sin(q) * v - 20, ay: 60, s: 8 + R() * 3, life: 0.6 + R() * 0.2, c: NOTC[i % 3], k: 'nt' }); }
        for (let i = 0; i < 12; i++) at(30 + i * 30, () => add({ x: cx + (R() - 0.5) * 70, y: cy + (R() - 0.5) * 50, s: 6 + R() * 4, gs: -10, life: 0.36, c: ['#ffffff', PN, GR[1]][i % 3], k: 'sp' })); shake(260, 3, 2); });
      for (let i = 0; i < 5; i++) at(40 + i * 70, () => add({ x: sx + (R() - 0.5) * 30, y: sy - 6, vx: (R() - 0.5) * 20, vy: -34 - R() * 20, s: 8, life: 0.6, c: NOTC[i % 3], k: 'nt' }));
      o.hit = Math.round(T * tH); return T;
    },
    /* Glaciate (Kyurem): frosttåke velter ut langs bakken, en bre av istagger vokser fram mot målet, og målet fryses inn i en diger iskrystall
       som slår sprekker og knuses. */
    'Glaciate': (a, b, P, o) => {
      const T = 1700, tH = 0.6, tS = 0.8, IC = ['#ffffff', '#dff6ff', '#9fe0f5', '#5fb0d8', '#2f6fa8'], dir = b.x >= a.x ? 1 : -1, ga = feet(a), gb = feet(b), x0 = a.x + dir * 10, cx = b.x, cy = vis(b.y - 4, 38), N = 13;
      const RG = Array.from({ length: N }, (_, i) => { const k = (i + 0.5) / N; return { x: lerp(x0, b.x - dir * 18, k), y: lerp(ga, gb, k) + 2, h: 12 + 16 * Math.sin(Math.PI * k) + R() * 12 + k * 8, w: 9 + R() * 5, k, ln: (R() - 0.5) * 0.4 }; });
      const KR = [0.5, 2.4, 4.3, 5.5].map(q => jag2([cx, cy], [cx + Math.cos(q) * 28, cy + Math.sin(q) * 34], 3, 0.18));
      const spire = (g, q, k, al) => { const h = q.h * k, x = q.x, y = q.y, w = q.w, lx = q.ln * h, gr = g.createLinearGradient(0, y - h, 0, y); gr.addColorStop(0, IC[0]); gr.addColorStop(0.5, IC[2]); gr.addColorStop(1, IC[3]); g.globalAlpha = al; g.fillStyle = gr; g.beginPath(); g.moveTo(x - w / 2, y); g.lineTo(x + lx, y - h); g.lineTo(x + w * 0.1, y); g.closePath(); g.fill();
        g.fillStyle = IC[3]; g.beginPath(); g.moveTo(x + w * 0.1, y); g.lineTo(x + lx, y - h); g.lineTo(x + w / 2, y); g.closePath(); g.fill(); g.strokeStyle = IC[0]; g.lineWidth = 0.8; g.beginPath(); g.moveTo(x - w / 2, y); g.lineTo(x + lx, y - h); g.stroke(); };
      const block = (g, s, al) => { const w = 27 * s, h = 36 * s, P6 = [[0, -h], [w, -h * 0.5], [w, h * 0.5], [0, h], [-w, h * 0.5], [-w, -h * 0.5]].map(p => [cx + p[0], cy + p[1]]), ring = () => { g.beginPath(); P6.forEach((p, i) => g[i ? 'lineTo' : 'moveTo'](p[0], p[1])); g.closePath(); };
        const gr = g.createLinearGradient(cx - w, cy - h, cx + w, cy + h); gr.addColorStop(0, IC[0]); gr.addColorStop(0.45, IC[2]); gr.addColorStop(1, IC[3]); g.globalAlpha = 0.72 * al; g.fillStyle = gr; ring(); g.fill();
        g.globalAlpha = 0.5 * al; g.fillStyle = IC[0]; g.beginPath(); g.moveTo(P6[0][0], P6[0][1]); g.lineTo(P6[5][0], P6[5][1]); g.lineTo(cx - w * 0.3, cy - h * 0.1); g.lineTo(cx, cy - h * 0.4); g.closePath(); g.fill();
        g.globalAlpha = al; g.strokeStyle = IC[0]; g.lineWidth = 1.6; g.lineJoin = 'round'; ring(); g.stroke(); g.lineWidth = 0.9; g.globalAlpha = 0.7 * al; g.beginPath(); g.moveTo(P6[0][0], P6[0][1]); g.lineTo(cx, cy - h * 0.4); g.lineTo(P6[1][0], P6[1][1]); g.moveTo(cx, cy - h * 0.4); g.lineTo(cx, cy + h * 0.5); g.lineTo(P6[3][0], P6[3][1]); g.moveTo(P6[4][0], P6[4][1]); g.lineTo(cx, cy + h * 0.5); g.lineTo(P6[2][0], P6[2][1]); g.stroke(); };
      veil(T, 'rgba(200,235,255,1)', 'rgba(120,180,230,1)', 0.34, 0.16, 0.84);
      FN(T, (g, f) => { const k = eo(seg(f, 0, 0.3)), fd = 1 - seg(f, 0.82, 1); if (fd <= 0) return; for (let i = 0; i < 7; i++) { const u = (i + 0.5) / 7 * k; g.globalAlpha = 0.5 * fd * Math.min(1, k * 3); glow(g, lerp(x0, b.x, u) + Math.sin(f * 9 + i * 2) * 5, lerp(ga, gb, u) - 2, 22 + 6 * Math.sin(f * 7 + i), '225,245,255', 0.8); } });
      FN(T, (g, f) => { const fd = 1 - seg(f, 0.84, 1); if (fd <= 0) return; for (const q of RG) { const t0 = 0.24 + q.k * 0.3, k = eback(seg(f, t0, t0 + 0.07)); if (k > 0.02) spire(g, q, k, fd); } });
      FN(T, (g, f) => { if (f < tH - 0.03 || f > tS) return; block(g, eback(seg(f, tH - 0.03, tH + 0.04)), 1);
        const gl = bell(seg(f, tH + 0.02, tH + 0.14)); if (gl > 0) { g.globalAlpha = gl; star4(g, cx - 12, cy - 18, 12 * gl, '#ffffff'); }
        const kc = seg(f, tH + 0.1, tS - 0.01); if (kc > 0) { g.globalAlpha = 1; g.strokeStyle = '#ffffff'; g.lineWidth = 1.4; g.lineJoin = 'round'; for (const Q of KR) { line2(g, Q.slice(0, Math.max(2, Math.ceil(Q.length * kc)))); g.stroke(); } } });
      at(T * tH, () => { shake(300, 4, 0); burst(cx, cy + 20, [IC[0], IC[1], IC[2]], 12, 90, 'di', 4, 0.4, 60); });
      at(T * tS, () => { for (let i = 0; i < 22; i++) { const q = i / 22 * TAU + R() * 0.3, v = 60 + R() * 130, r0 = 8 + R() * 22; add({ x: cx + Math.cos(q) * r0, y: cy + Math.sin(q) * r0, vx: Math.cos(q) * v, vy: Math.sin(q) * v - 40, ay: 260, s: 5 + R() * 8, life: 0.45 + R() * 0.3, c: [IC[0], IC[1], IC[2]], k: 'di', r: R() * TAU, vr: 8 - R() * 16 }); }
        for (let i = 0; i < 8; i++) add({ x: cx + (R() - 0.5) * 50, y: cy + 16 + R() * 10, vx: (R() - 0.5) * 50, vy: -10 - R() * 14, s: 7, gs: 18, life: 0.6, c: ['#eaf8ff', '#cfe9f7'], k: 'ci', a: 0.5, ng: 1 }); shake(320, 5, 0); });
      for (let i = 0; i < 22; i++) at(T * 0.3 + i * 40, () => add({ x: R() * 256, y: -4, vx: -14 + R() * 10, vy: 60 + R() * 50, s: 2, life: 1.2, c: ['#ffffff', IC[1]], k: 'sq' }));
      o.hit = Math.round(T * tH); return T;
    },
    /* Bolt Strike (Zekrom): generatoren til Zekrom spinner opp som en ring av blått lyn, himmelen mørkner, og et spyd av lyn skyter fra Zekrom tvers
       gjennom målet; lynet løper ut langs bakken, og gnistene knitrer igjen rundt målet. */
    'Bolt Strike': (a, b, P, o) => {
      const T = 1700, tH = 0.6, ax = a.x, ay = vis(a.y - 2, 26), tx = b.x, ty = vis(b.y - 2, 20), an = Math.atan2(ty - ay, tx - ax), ca = Math.cos(an), sa = Math.sin(an), gb = feet(b), E = [tx + ca * 150, ty + sa * 150];
      veil(T, 'rgba(4,8,30,1)', 'rgba(10,20,60,1)', 0.56, 0.14, 0.82);
      FN(T, (g, f) => { const k = eo(seg(f, 0, 0.14)) * (1 - seg(f, tH - 0.04, tH + 0.04)); if (k <= 0) return; const r = 24 * k; sgGen(g, ax, ay, r, f * f * 240, k);
        const cg = g.createRadialGradient(ax, ay, 0, ax, ay, Math.max(1, r * 0.7)); cg.addColorStop(0, 'rgba(255,255,255,0.95)'); cg.addColorStop(0.5, 'rgba(120,210,255,0.6)'); cg.addColorStop(1, 'rgba(26,95,216,0)'); g.fillStyle = cg; g.globalAlpha = k * seg(f, 0.1, 0.5); g.beginPath(); g.arc(ax, ay, r * 0.7, 0, TAU); g.fill(); });
      for (let i = 0; i < 9; i++) at(60 + i * 95, () => gnist(ax, ay, 40, 30, 1));
      /* spydet: et tykt, hakkete lyn fra Zekrom gjennom målet og ut av bildet, tegnet på nytt et par ganger så det flimrer */
      [0, 0.035, 0.07].forEach((dt, n) => at(T * (tH - 0.02 + dt), () => { const Q = jag2([ax + ca * 16, ay + sa * 16], E, 5, 0.1), BR = [0, 1, 2].map(() => { const s = Q[6 + Math.floor(R() * (Q.length - 14))]; return jag2(s, [s[0] + (R() - 0.5) * 70, s[1] + 14 + R() * 34], 3, 0.3); });
        FN(n === 2 ? 300 : 90, (g, f) => { const k = n === 2 ? 1 - seg(f, 0.3, 1) : 1; g.lineCap = 'round'; g.lineJoin = 'round'; g.globalCompositeOperation = 'lighter'; for (const [w, c, al] of [[16, LYN[3], 0.35], [8, LYN[2], 0.8], [3, '#ffffff', 1]]) { g.strokeStyle = c; g.globalAlpha = al * k; g.lineWidth = w; line2(g, Q); g.stroke(); g.lineWidth = w * 0.5; BR.forEach(q => { line2(g, q); g.stroke(); }); } }); }));
      at(T * tH, () => { for (const sg of [-1, 1]) { const Q = jag2([tx, gb], [tx + sg * 86, gb + (R() - 0.5) * 8], 4, 0.12); FN(320, (g, f) => { const k = 1 - seg(f, 0.5, 1), Z = Q.slice(0, Math.max(2, Math.ceil(Q.length * eo(seg(f, 0, 0.4))))); g.lineCap = 'round'; g.lineJoin = 'round'; g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.8 * k; g.strokeStyle = LYN[2]; g.lineWidth = 4; line2(g, Z); g.stroke(); g.globalAlpha = k; g.strokeStyle = '#ffffff'; g.lineWidth = 1.4; g.stroke(); }); }
        FN(380, (g, f) => { g.globalCompositeOperation = 'lighter'; glow(g, tx, ty, 16 + 40 * eo(f), '150,220,255', 0.85 * (1 - f)); });
        burst(tx, ty, [LYN[0], LYN[1], LYN[2]], 18, 170, 'ln', 3, 0.3, 0); shake(480, 6.5, 0); for (let i = 0; i < 7; i++) at(90 + i * 60, () => gnist(tx, ty, 28, 22, 0)); });
      o.hit = Math.round(T * tH); return T;
    },
    /* Fusion Flare: en liten sol tennes over angriperen med flammer som slikker rundt randen, kastes i en bue og slår ned som en kuppel av ild. */
    'Fusion Flare': (a, b, P, o) => {
      const T = 1700, tH = 0.6, sx = a.x, sy = Math.max(24, vis(a.y - 44, 22)), tx = b.x, ty = vis(b.y - 2, 20), gb = feet(b), cp = [(sx + tx) / 2, Math.min(sy, ty) - 30];
      const pos = f => bz2([sx, sy], cp, [tx, ty], ein(seg(f, 0.36, tH)));
      veil(T, 'rgba(255,150,40,1)', 'rgba(255,90,20,0)', 0.26, 0.2, 0.8);
      korn(sx, sy, [ILD[1], ILD[2]], 16, 40, 420);
      FN(T, (g, f) => { if (f > tH + 0.02) return; const [x, y] = pos(f); sgSun(g, x, y, (4 + 16 * eo(seg(f, 0.02, 0.32))) * (1 + 0.3 * seg(f, 0.36, tH)), f, 1 - seg(f, tH, tH + 0.02)); });
      add({ k: 'fn', x: 0, y: 0, s: 1, life: T / 1000, hold: 1, draw: () => {}, up: p => { const f = p.t / p.life; if (f > 0.38 && f < tH && R() < 0.9) { const [x, y] = pos(f - 0.03); add({ x: x + (R() - 0.5) * 16, y: y + (R() - 0.5) * 16, vy: -24, s: 7 + R() * 4, gs: -14, life: 0.3, c: [ILD[1], ILD[2], ILD[3]], k: 'fl' }); } } });
      at(T * tH, () => { FN(T * (1 - tH) - 20, (g, f) => { const k = eo(seg(f, 0, 0.3)), fd = 1 - seg(f, 0.5, 1); if (fd <= 0) return; const rx = 14 + 44 * k, ry = 10 + 52 * k;
          g.globalAlpha = fd; g.globalCompositeOperation = 'lighter'; glow(g, tx, gb - 16, 76, '255,140,40', 0.5); g.globalCompositeOperation = 'source-over';
          const dg = g.createRadialGradient(tx, gb, 2, tx, gb, Math.max(rx, ry)); dg.addColorStop(0, ILD[0]); dg.addColorStop(0.35, ILD[1]); dg.addColorStop(0.7, ILD[2]); dg.addColorStop(0.92, ILD[3]); dg.addColorStop(1, 'rgba(194,26,10,0.2)'); g.fillStyle = dg; g.globalAlpha = 0.92 * fd; g.beginPath(); g.ellipse(tx, gb, rx, ry, 0, Math.PI, TAU); g.closePath(); g.fill();
          for (let i = 0; i < 9; i++) { const q = Math.PI + (i + 0.5) / 9 * Math.PI; g.save(); g.translate(tx + Math.cos(q) * rx * 0.9, gb + Math.sin(q) * ry * 0.9); g.rotate(q + Math.PI / 2); g.globalAlpha = 0.9 * fd; tung(g, 0, 0, 13, (16 + 8 * Math.sin(f * 44 + i * 1.7)) * k, 0, [ILD[1], ILD[2], ILD[3], ILD[4]]); g.restore(); } });
        shake(500, 6.5, 1); burst(tx, gb - 12, [ILD[1], ILD[2], ILD[3]], 20, 170, 'fl', 6, 0.5, -20);
        for (let i = 0; i < 16; i++) at(100 + i * 34, () => add({ x: tx + (R() - 0.5) * 90, y: gb - 4 - R() * 40, vy: -50 - R() * 50, s: 2 + R() * 1.5, life: 0.5, c: [ILD[1], ILD[2]], k: 'sq' })); });
      o.hit = Math.round(T * tH); return T;
    },
    /* Fusion Bolt: lyn samler seg til en kule av blått tordenvær over angriperen, en mørk kjerne i et bur av lyn; kula faller i en bue ned i målet,
       og lynet slår ned fra himmelen i samme øyeblikk. */
    'Fusion Bolt': (a, b, P, o) => {
      const T = 1700, tH = 0.6, sx = a.x, sy = Math.max(24, vis(a.y - 44, 22)), tx = b.x, ty = vis(b.y - 2, 20), cp = [(sx + tx) / 2, Math.min(sy, ty) - 34];
      const pos = f => bz2([sx, sy], cp, [tx, ty], ein(seg(f, 0.38, tH)));
      veil(T, 'rgba(4,8,30,1)', 'rgba(10,20,60,1)', 0.52, 0.14, 0.82);
      FN(T, (g, f) => { if (f > tH + 0.02) return; const [x, y] = pos(f), r = (3 + 15 * eo(seg(f, 0.04, 0.32))) * (1 + 0.25 * seg(f, 0.38, tH)); if (r < 4) return; g.globalCompositeOperation = 'lighter'; glow(g, x, y, r * 2.8, '80,190,255', 0.7); g.globalCompositeOperation = 'source-over';
        const cg = g.createRadialGradient(x, y, r * 0.2, x, y, r); cg.addColorStop(0, LYN[4]); cg.addColorStop(0.62, LYN[3]); cg.addColorStop(0.9, LYN[2]); cg.addColorStop(1, LYN[1]); g.fillStyle = cg; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill();
        g.lineCap = 'round'; g.lineJoin = 'round'; const st = Math.floor(f * 60); for (let i = 0; i < 5; i++) { const q0 = (st * 2.4 + i * 1.9) % TAU, q1 = q0 + 1.6 + (i % 2) * 0.8, Q = []; for (let j = 0; j <= 6; j++) { const q = lerp(q0, q1, j / 6), rr = r * (0.75 + 0.5 * Math.abs(Math.sin(st * 1.7 + i * 2.3 + j * 1.3))); Q.push([x + Math.cos(q) * rr, y + Math.sin(q) * rr]); } g.strokeStyle = LYN[2]; g.lineWidth = 2.4; line2(g, Q); g.stroke(); g.strokeStyle = '#ffffff'; g.lineWidth = 0.9; g.stroke(); } });
      for (let i = 0; i < 8; i++) at(50 + i * 70, () => gnist(sx, sy, 44, 34, 1));
      at(T * tH, () => { const BS = [-18, 0, 16].map(dx => jag2([tx + dx + (R() - 0.5) * 20, -6], [tx + dx * 0.25, ty], 5, 0.26));
        FN(420, (g, f) => { const k = 1 - seg(f, 0.3, 1), dr = 12 + 40 * eo(seg(f, 0, 0.5)); g.lineCap = 'round'; g.lineJoin = 'round'; g.globalCompositeOperation = 'lighter'; for (const [w, c, al] of [[13, LYN[3], 0.3], [6, LYN[2], 0.75], [2.4, '#ffffff', 1]]) { g.strokeStyle = c; g.globalAlpha = al * k; g.lineWidth = w; BS.forEach((Q, i) => { if (i === 1 || f < 0.5) { line2(g, Q); g.stroke(); } }); }
          const dg = g.createRadialGradient(tx, ty, 0, tx, ty, dr); dg.addColorStop(0, `rgba(255,255,255,${0.9 * (1 - f)})`); dg.addColorStop(0.5, `rgba(120,210,255,${0.7 * (1 - f)})`); dg.addColorStop(1, 'rgba(26,95,216,0)'); g.globalAlpha = 1; g.fillStyle = dg; g.beginPath(); g.arc(tx, ty, dr, 0, TAU); g.fill(); });
        burst(tx, ty, [LYN[0], LYN[1], LYN[2]], 18, 170, 'ln', 3, 0.3, 0); shake(480, 6.5, 0); for (let i = 0; i < 7; i++) at(90 + i * 60, () => gnist(tx, ty, 28, 22, 0)); });
      o.hit = Math.round(T * tH); return T;
    },
  });
  Object.assign(OWNG, {
    'V-create': a => { const T = 900, x = a.x, y = vis(a.y - 10, 26) + 8;
      FN(T, (g, f) => { const k = Math.min(eback(seg(f, 0, 0.3)), 1 - seg(f, 0.7, 1)); if (k <= 0.02) return; g.globalAlpha = 1; glow(g, x, y - 8, 30, '255,150,50', 0.5 * Math.min(1, k)); sgVee(g, x, y, 20 * k * (1 + 0.06 * Math.sin(f * 60)), 5, Math.PI / 2, Math.min(1, k), 0.5); });
      for (let i = 0; i < 12; i++) at(60 + i * 50, () => { const sg = R() < 0.5 ? -1 : 1; add({ x: x + sg * (4 + R() * 8), y: y - 8 - R() * 10, vy: -50 - R() * 40, s: 5 + R() * 3, gs: -8, life: 0.3, c: [ILD[1], ILD[2], ILD[3]], k: 'fl' }); });
      return T; },
    'Relic Song': a => { const T = 900, x = a.x, y = vis(a.y - 8, 26);
      FN(T, (g, f) => { const k = Math.min(eo(seg(f, 0, 0.3)), 1 - seg(f, 0.7, 1)); if (k <= 0) return; g.lineWidth = 1.3; g.lineCap = 'round'; for (let j = -2; j <= 2; j++) { g.globalAlpha = 0.9 * k; g.strokeStyle = j ? '#a8ecb8' : '#ffffff'; g.beginPath(); for (let i = 0; i <= 20; i++) { const u = i / 20, q = -Math.PI * (0.15 + 0.7 * u * k); g[i ? 'lineTo' : 'moveTo'](x + Math.cos(q) * (27 + j * 3), y + Math.sin(q) * (21 + j * 3) + Math.sin(u * 9 + f * 14) * 2); } g.stroke(); } });
      for (let i = 0; i < 6; i++) at(40 + i * 110, () => add({ x: x + (R() - 0.5) * 44, y: y - 8, vx: (R() - 0.5) * 20, vy: -30 - R() * 20, s: 8, life: 0.6, c: NOTC[i % 3], k: 'nt' }));
      return T; },
    'Glaciate': a => { const T = 900, gy = feet(a);
      FN(T, (g, f) => { const k = Math.min(eo(seg(f, 0, 0.35)), 1 - seg(f, 0.7, 1)); if (k <= 0) return; for (let i = 0; i < 5; i++) { g.globalAlpha = 0.5 * k; glow(g, a.x + (i - 2) * 16 + Math.sin(f * 8 + i) * 4, gy - 2, 20, '225,245,255', 0.8); }
        for (let i = 0; i < 7; i++) { const x = a.x + (i - 3) * 12, h = (12 + (i * 7 % 13)) * k; g.globalAlpha = k; g.fillStyle = i % 2 ? '#9fe0f5' : '#dff6ff'; g.beginPath(); g.moveTo(x - 4.5, gy + 2); g.lineTo(x + (i % 3 - 1) * 2, gy + 2 - h); g.lineTo(x + 4.5, gy + 2); g.closePath(); g.fill(); g.strokeStyle = '#ffffff'; g.lineWidth = 0.8; g.beginPath(); g.moveTo(x - 4.5, gy + 2); g.lineTo(x + (i % 3 - 1) * 2, gy + 2 - h); g.stroke(); } });
      for (let i = 0; i < 12; i++) at(i * 50, () => add({ x: a.x + (R() - 0.5) * 80, y: gy - 30 - R() * 30, vy: 26 + R() * 20, s: 2, life: 0.7, c: ['#ffffff', '#dff6ff'], k: 'sq' }));
      return T; },
    'Bolt Strike': a => { const T = 900, x = a.x, y = vis(a.y - 2, 26);
      FN(T, (g, f) => { const k = Math.min(eo(seg(f, 0, 0.3)), 1 - seg(f, 0.7, 1)); if (k > 0) sgGen(g, x, y, 24 * k, f * 14, k); });
      for (let i = 0; i < 6; i++) at(80 + i * 110, () => gnist(x, y, 40, 30, 1));
      return T; },
  });
  /* SIG: arten → angrepet den bruker i appen → signaturen som spilles (nøkkelen i OWN). STY: hvordan angriperen beveger seg under signaturen (stilene i bui.js:
     'cast' lader og skyter, 'stomp' hopper og slår i bakken), i stedet for det angrepets klasse ville gitt. */
  const SIG = { 382: { 'Water Spout': 'Origin Pulse' }, 383: { 'Eruption': 'Precipice Blades' }, 384: { 'Outrage': 'Dragon Ascent' }, 646: { 'Blizzard': 'Glaciate' } };
  /* ONLY: en signatur som bare gjelder én art, selv om flere har angrepet (Sacred Fire er tegnet for Ho-Oh; Entei beholder animasjonen den hadde). */
  const ONLY = { 'Sacred Fire': 250 };
  const STY = { 'Origin Pulse': 'cast', 'Precipice Blades': 'stomp', 'Dragon Ascent': 'own', 'Roar of Time': 'cast', 'Spacial Rend': 'cast', 'Sacred Fire': 'cast',
    'Shadow Force': 'own', 'Psystrike': 'cast', 'Judgment': 'cast', 'Aeroblast': 'cast', 'Crush Grip': 'cast',
    'V-create': 'cast', 'Relic Song': 'cast', 'Glaciate': 'cast', 'Bolt Strike': 'cast', 'Fusion Flare': 'cast', 'Fusion Bolt': 'cast' };
  const ownKey = (m, uid) => { if (!m) return ''; const k = (uid && SIG[uid] && SIG[uid][m[0]]) || m[0]; return OWN[k] && FXOWN[k] && !(ONLY[k] && ONLY[k] !== uid) ? k : ''; };
  /* NØKKELEN (v2-kamp, kamp7): 1 = den egne animasjonen, 0 = som før. localStorage 'fokusdex.fxown' = 'alle=0' eller 'Leaf Blade=0,Surf=0'. */
  const FXOWN = (() => { const o = {}; Object.keys(OWN).forEach(k => { o[k] = 1; });
    try { const q = typeof localStorage !== 'undefined' ? localStorage.getItem('fokusdex.fxown') : ''; if (q) q.split(',').forEach(p => { const [a, v] = p.split('='); if (a === 'alle') Object.keys(o).forEach(k => { o[k] = +v; }); else if (a in o) o[a] = +v; }); } catch (_) {}
    return o; })();
  F.OWNK = FXOWN; F.ownList = () => Object.keys(OWN);
  /* uid = arten som angriper: signaturene i SIG gjelder bare den arten. sigOf(nøkkel) gir arten og angrepet en bundet signatur spilles for (til testene). */
  F.own = (m, uid) => !!ownKey(m, uid); F.ownStyle = (m, uid) => STY[ownKey(m, uid)] || '';
  F.sigOf = k => { for (const id in SIG) for (const n in SIG[id]) if (SIG[id][n] === k) return { id: +id, move: n }; return ONLY[k] ? { id: ONLY[k], move: k } : null; };
  /* ---------- Det skjermen kaller ---------- */
  const wait = ms => new Promise(r => setTimeout(r, Math.max(0, ms) / F.speed));
  F.attach = c => { cv = c; g = c ? c.getContext('2d') : null; parts = []; jobs = []; holdT = 0; if (g) g.imageSmoothingEnabled = false; };
  F.count = () => parts.length + jobs.length;
  F.kindOf = kindOf; F.contact = m => m[4] === 1 && CONTACT.has(kindOf(m));
  /* Treff-stopp: alt på lerretet fryser i ms millisekunder, så smellet står stille et øyeblikk. */
  F.hold = ms => { holdT = performance.now() + ms; kick(); };
  /* Spiller et angrep fra a til b. Gir { hit, ms }: når angrepet treffer, og når hele effekten er ferdig (millisekunder ved vanlig fart). */
  F.move = (m, a, b, o = {}) => { if (!g) return { hit: 200, ms: 320 }; const k = kindOf(m), q = Object.assign({ ty: m[1], pow: m[2] || 0, name: m[0], tier: 0 }, o), ok = ownKey(m, q.uid), ms = (ok ? OWN[ok] : PROG[k])(a, b, PAL[q.pal != null ? q.pal : m[1]] || PAL[0], q); return { hit: q.hit == null ? Math.round(ms * 0.6) : q.hit, ms }; };
  /* Oppladningen før et angrep: lys og kraft som samler seg hos angriperen. Sterkere angrep samler mer. cls = 1 fysisk, 2 spesial, 0 status. */
  F.charge = (a, ty, tier, ms, cls) => {
    if (!g) return;
    const P = PAL[ty] || PAL[0], n = 6 + tier * 5, T = ms / 1000;
    for (let i = 0; i < n; i++) at(i * ms * 0.55 / n, () => { const an = R() * TAU, r = 26 + R() * 18 + tier * 5; fly({ x: a.x + Math.cos(an) * r, y: a.y + Math.sin(an) * r * 0.8 }, a, ms * 0.4 + 60, { s: 2 + R() * 2, c: [P[0], P[1]], k: cls === 1 ? 'sq' : 'sp' }); });
    ring(a.x, a.y, P[1], 40 + tier * 8, 6, T * 0.9, 1);
    if (tier >= 2) at(ms * 0.35, () => ring(a.x, a.y, P[0], 56, 4, T * 0.6, 2));
    if (cls === 2) add({ x: a.x, y: a.y, s: 2, gs: (9 + tier * 4) / T, life: T, c: ['#fff', P[0]], k: 'ci', hold: 1 });
    else if (cls === 1) for (let i = 0; i < 3 + tier; i++) at(i * 50, () => add({ x: a.x + (R() - 0.5) * 24, y: a.y + 14, vx: (R() - 0.5) * 20, vy: -50 - R() * 40, life: 0.35, s: 3, c: [P[0], '#fff'], k: 'sq' }));
    if (tier >= 3) at(ms * 0.75, () => flash(P[0], 0.12, 0.3));
  };
  /* Første runde av et angrep som tar to: lys som samles, vind, jord som spruter eller vann som plasker, etter hva angrepet gjør. */
  F.gather = (name, a, ty, uid) => {
    if (!g) return 500;
    const P = PAL[ty] || PAL[0], gk = ownKey([name], uid); if (gk && OWNG[gk]) return OWNG[gk](a, P);   /* signaturene har sitt eget forvarsel */
    if (/Solar|Sky Attack/.test(name)) { for (let i = 0; i < 30; i++) at(i * 22, () => { const an = R() * TAU, r = 50 + R() * 40; fly({ x: a.x + Math.cos(an) * r, y: a.y + Math.sin(an) * r * 0.7 }, a, 380, { s: 3, c: ['#fff', P[0], P[1]], k: 'sp' }); }); add({ x: a.x, y: a.y, s: 3, gs: 22, life: 0.9, c: ['#fff', P[0]], k: 'ci', hold: 1 }); at(700, () => { ring(a.x, a.y, '#fff', 6, 60, 0.3, 2); flash(P[0], 0.14, 0.3); }); return 950; }
    if (/Dig/.test(name)) { for (let i = 0; i < 5; i++) at(i * 70, () => burst(a.x + (R() - 0.5) * 20, a.y + 14, PAL[4], 6, 80, 'rk', 5, 0.45, 300)); shake(380, 2, 1); return 560; }
    if (/Dive/.test(name)) { for (let i = 0; i < 4; i++) at(i * 60, () => burst(a.x, a.y + 10, PAL[10], 8, 100, 'dr', 4, 0.5, 340)); ring(a.x, a.y + 12, PAL[10][0], 6, 50, 0.4, 2); return 520; }
    if (/Fly|Bounce/.test(name)) { for (let i = 0; i < 16; i++) at(i * 22, () => add({ x: a.x + (R() - 0.5) * 30, y: a.y + 16, vy: -260 - R() * 120, life: 0.3, c: ['#fff', P[0]], k: 'ln', len: 0.07 })); ring(a.x, a.y + 14, '#fff', 6, 46, 0.3, 1); return 480; }
    if (/Shadow/.test(name)) { flash('#000', 0.3, 0.5); ring(a.x, a.y, P[1], 50, 4, 0.35, 2); burst(a.x, a.y, P, 12, 70, 'ci', 5, 0.4, 0); return 520; }
    if (/Razor Wind/.test(name)) { for (let i = 0; i < 6; i++) at(i * 70, () => add({ x: a.x, y: a.y + 12 - i * 5, s: 40 - i * 4, life: 0.4, c: P[i % 2], k: 'ri', w: 2, a0: 0, a1: 2.2, up: (p, dt) => { p.a0 += dt * 16; p.a1 += dt * 16; } })); return 720; }
    ring(a.x, a.y, P[0], 50, 6, 0.4, 2); for (let i = 0; i < 10; i++) at(i * 40, () => add({ x: a.x + (R() - 0.5) * 30, y: a.y + 14, vy: -70 - R() * 40, life: 0.4, s: 3, c: [P[0], '#fff'], k: 'sq' })); return 620;
  };
  /* Smellet når et treff lander. e = hvor effektivt (over 1 = super, under 1 = lite), tier = hvor voldsomt angrepet var, n = hvilket treff i rekka. */
  F.hit = (b, ty, e, crit, tier, n) => {
    if (!g) return;
    const P = PAL[ty] || PAL[0], t = tier || 0;
    if (e < 1) { burst(b.x, b.y, [P[2], '#8a8a92'], 5, 40, 'sq', 3, 0.3); ring(b.x, b.y, '#9a9aa2', 3, 16, 0.2, 1); return; }
    if (n) { burst(b.x, b.y, P, 6, 80, 'sp', 4, 0.3); ring(b.x, b.y, '#fff', 3, 22, 0.18, 2); rays(b.x, b.y, ['#fff', P[0]], 5, 4, 20, 0.14); }
    else if (e > 1) { impact(b, P, Math.min(3, t + 1)); flash('#fff', 0.1, 0.42); ring(b.x, b.y, P[0], 10, 96 + t * 12, 0.36, 2); for (let i = 0; i < 4; i++) add({ x: b.x, y: b.y, vx: [1, -1, 0, 0][i] * 300, vy: [0, 0, 1, -1][i] * 300, life: 0.16, c: '#fff', k: 'ln', len: 0.12, w: 2 }); }
    else { burst(b.x, b.y, P, 6 + t * 2, 70 + t * 10, 'sp', 4, 0.3); ring(b.x, b.y, '#fff', 3, 20 + t * 5, 0.18, 2); }
    if (F.intensity >= 4 && e >= 1) burst(b.x, b.y, [P[0], '#fff'], F.intensity, 110, 'sp', 4, 0.35, 0);
    if (crit) { ring(b.x, b.y, '#ffe14a', 6, 64, 0.3, 3); rays(b.x, b.y, ['#fff', '#ffe14a'], 10, 6, 48, 0.2, 2); }
    if (t >= 2 && !n) power(b, P, t);
  };
  F.status = (k, b) => {
    if (!g) return;
    if (k === 'slp') for (let i = 0; i < 3; i++) at(i * 160, () => add({ x: b.x + 8 + i * 5, y: b.y - 14, vx: 10, vy: -26, life: 0.7, s: 8 + i * 2, c: '#e8ecff', k: 'tx', txt: 'Z' }));
    else if (k === 'par') for (let i = 0; i < 3; i++) at(i * 90, () => burst(b.x + (R() - 0.5) * 24, b.y + (R() - 0.5) * 20, PAL[12], 4, 60, 'sp', 5, 0.2, 0));
    else if (k === 'psn') for (let i = 0; i < 8; i++) at(i * 50, () => add({ x: b.x + (R() - 0.5) * 30, y: b.y + 8, vy: -50 - R() * 30, life: 0.6, s: 5 + R() * 3, c: PAL[3], k: 'bb' }));
    else if (k === 'brn') for (let i = 0; i < 8; i++) at(i * 45, () => add({ x: b.x + (R() - 0.5) * 30, y: b.y + 12, vy: -60 - R() * 40, life: 0.5, s: 6, c: PAL[9], k: 'fl' }));
    else if (k === 'frz') { ring(b.x, b.y, PAL[14][1], 44, 8, 0.4, 2); for (let i = 0; i < 9; i++) add({ x: b.x + (R() - 0.5) * 36, y: b.y + (R() - 0.5) * 30, life: 0.6, s: 8, c: PAL[14], k: 'di', r: R() * TAU }); }
    else if (k === 'conf') for (let i = 0; i < 3; i++) add({ x: b.x, y: b.y - 22, life: 0.9, s: 6, c: PAL[12], k: 'sp', ph: i / 3 * TAU, up: (p, dt) => { p.ph += dt * 9; p.x = b.x + Math.cos(p.ph) * 16; p.y = b.y - 22 + Math.sin(p.ph) * 5; } });
    else if (k === 'seed') for (let i = 0; i < 6; i++) add({ x: b.x + (R() - 0.5) * 30, y: b.y + 12, vy: -50 - R() * 30, life: 0.5, s: 6, c: PAL[11], k: 'lf', r: R() - 0.5 });
  };
  F.stat = (b, up) => { if (!g) return; const c = up ? ['#fff3b0', '#ffc94a', '#e08a12'] : ['#cfe0ff', '#6b8dff', '#3a4fb0']; for (let i = 0; i < 7; i++) at(i * 45, () => add({ x: b.x + (R() - 0.5) * 34, y: b.y + (up ? 16 : -16), vy: up ? -110 : 110, life: 0.42, s: 8, c, k: 'ar', dir: up ? 1 : -1 })); };
  F.heal = b => { if (g) PROG.heal(b, b, PAL[11], {}); };
  F.open = (b, c) => { if (!g) return; flash('#fff', 0.1, 0.35); ring(b.x, b.y, '#fff', 4, 54, 0.3, 3); burst(b.x, b.y, ['#fff', c || '#ffd9d0'], 12, 90, 'sp', 5, 0.35, 0); };
  F.weather = k => { if (g && k) PROG.weather({ x: 128, y: 96 }, { x: 128, y: 96 }, PAL[0], { name: { rain: 'Rain', sun: 'Sunny', sand: 'Sand', hail: 'Hail' }[k] }); };
  /* Inngangen til bossenes ess: lyssøyle, ringer og gnister i trenerens farge. Klasse 9 (gull) og de onde (rødt) får lyn i tillegg. */
  F.ace = (b, ty, o = {}) => {
    if (!g) return wait(900);
    const gold = o.gold || o.th === 'evil', P = o.gold ? ['#fff7cf', '#ffd45a', '#c98a12'] : o.th === 'evil' ? ['#ff8a7a', '#e02020', '#5a0a0a'] : o.cc ? ['#ffffff', o.cc, o.cc] : PAL[ty] || PAL[0];
    add({ k: 'fs', c: '#000', life: 1.25, a: 0.55, x: 0, y: 0 });
    at(150, () => { add({ x: b.x, y: b.y + 18, s: 4, gs: 110, life: 0.9, c: [P[0], P[1]], k: 'pl', a: 0.75 }); add({ x: b.x, y: b.y + 18, s: 2, gs: 36, life: 0.9, c: '#fff', k: 'pl' }); shake(700, 4, 1); });
    for (let i = 0; i < 4; i++) at(250 + i * 150, () => { ring(b.x, b.y + 14, P[i % 2], 8, 120, 0.5, 3); for (let j = 0; j < 8; j++) add({ x: b.x + (R() - 0.5) * 50, y: b.y + 18, vy: -160 - R() * 120, life: 0.6, s: 5, c: [P[0], '#fff', P[1]], k: 'sp' }); });
    if (gold) for (let i = 0; i < 4; i++) at(300 + i * 140, () => PROG.bolt(b, { x: b.x + (R() - 0.5) * 70, y: b.y + 16 }, P, { pow: 0, tier: 0 }));
    at(900, () => { flash('#fff', 0.2, 0.7); ring(b.x, b.y, '#fff', 10, 200, 0.45, 4); });
    return wait(1250);
  };
  /* Bakgrunnsshowet: jo høyere klasse motstanderen har, jo mer skjer bak Pokémonene. Det tegnes på et eget lerret bak spritene (256 × 192), rundt 30 ganger i sekundet.
     Nivå 1: lysbånd · 2: svevende gnister · 4: puls bak motstanderen · 6: fartsstriper · 7: lyn · 8: nordlys.
     o.th = tema: 'evil' (mørkt, rød puls som hjerteslag, aske, røde lyn og forstyrrelser), mesternes egne ('snow', 'bubble', 'flame', 'shard', 'petal', 'spark', 'meteor', rolige og i deres farge o.cc),
     og o.gold (bare klasse 9: gull, nordlys og lyn). */
  let showId = 0;
  F.intensity = 0;
  const TPN = { snow: 46, bubble: 20, flame: 30, shard: 16, petal: 22, spark: 26, meteor: 18, evil: 38 };
  F.show = (c, lvl, ty, o = {}) => {
    cancelAnimationFrame(showId); showId = 0; F.intensity = lvl || 0;
    if (!c || !lvl) return;
    const x = c.getContext('2d'), th = o.th || '', evil = th === 'evil', calm = !!th && !evil;
    const P = o.gold ? ['#fff7cf', '#ffd45a', '#c98a12'] : evil ? ['#ff8a7a', '#e02020', '#5a0a0a'] : o.cc ? ['#ffffff', o.cc, o.cc] : PAL[ty] || PAL[0];
    const motes = Array.from({ length: lvl >= 2 && !th ? Math.min(46, 6 + lvl * 5) : 0 }, () => ({ x: R() * 256, y: R() * 192, v: (6 + R() * 14) * (1 + lvl / 4), s: R() < 0.3 ? 2 : 1, p: R() * TAU }));
    const lines = Array.from({ length: lvl >= 6 && !calm ? 6 + (lvl - 6) * 4 : 0 }, () => ({ x: R() * 256, y: R() < 0.5 ? R() * 34 : 158 + R() * 34, v: 160 + R() * 220, w: 14 + R() * 30 }));
    const tp = Array.from({ length: TPN[th] || 0 }, () => ({ x: R() * 256, y: R() * 192, v: 0.4 + R(), p: R() * TAU, s: R() < 0.3 ? 2 : 1 }));
    let t0 = 0, bolt = null, nextBolt = 1.2, glitch = 0, nextGl = 2;
    const step = ts => {
      if (!c.isConnected) { showId = 0; return; }
      showId = requestAnimationFrame(step);
      if (ts - t0 < 32) return;
      const dt = Math.min(0.1, (ts - t0) / 1000), T = ts / 1000; t0 = ts;
      x.clearRect(0, 0, 256, 192);
      /* De onde: banen mørkner, og kantene pulserer rødt i to slag som et hjerte. */
      let beat = 0;
      if (evil) { const ph = (T % 1.15) / 1.15; beat = Math.max(Math.exp(-Math.pow(ph - 0.06, 2) / 0.0016), 0.7 * Math.exp(-Math.pow(ph - 0.26, 2) / 0.003)); x.fillStyle = 'rgba(0,0,0,.3)'; x.fillRect(0, 0, 256, 192); }
      x.globalCompositeOperation = 'lighter';
      const bands = calm ? 2 : 2 + Math.floor(lvl / 3);
      for (let i = 0; i < bands; i++) { const bx = ((T * (10 + lvl * 3) + i * 320 / bands) % 320) - 32; x.globalAlpha = (0.04 + 0.007 * lvl) * (evil ? 0.5 : 1); x.fillStyle = P[i % 2]; x.beginPath(); x.moveTo(bx, 0); x.lineTo(bx + 12, 0); x.lineTo(bx - 36, 192); x.lineTo(bx - 48, 192); x.fill(); }
      if (lvl >= 4) { const k = evil ? beat : 0.5 + 0.5 * Math.sin(T * (2 + lvl * 0.35)), r = 34 + lvl * 3 + k * 10, gr = x.createRadialGradient(189, 74, 4, 189, 74, r); gr.addColorStop(0, P[1]); gr.addColorStop(1, 'rgba(0,0,0,0)'); x.globalAlpha = 0.14 + 0.03 * lvl + 0.1 * k; x.fillStyle = gr; x.fillRect(189 - r, 74 - r, r * 2, r * 2); }
      if (lvl >= 8 && !th) for (let j = 0; j < 3; j++) { x.globalAlpha = 0.1; x.fillStyle = [P[0], P[1], '#fff'][j]; x.beginPath(); x.moveTo(0, 0); for (let i = 0; i <= 256; i += 16) x.lineTo(i, 24 + j * 9 + Math.sin(i / 40 + T * (0.8 + j * 0.3) + j) * 10); x.lineTo(256, 0); x.fill(); }
      x.globalAlpha = 0.35; x.fillStyle = P[0];
      for (const l of lines) { l.x -= l.v * dt; if (l.x < -l.w) { l.x = 256 + R() * 60; l.y = R() < 0.5 ? R() * 34 : 158 + R() * 34; } x.fillRect(px(l.x), px(l.y), px(l.w), 1); }
      for (const m of motes) { m.y -= m.v * dt; m.x += Math.sin(T * 1.3 + m.p) * 6 * dt; if (m.y < -2) { m.y = 194; m.x = R() * 256; } x.globalAlpha = 0.35 + 0.3 * Math.sin(T * 3 + m.p); x.fillStyle = m.s > 1 ? P[0] : P[1]; x.fillRect(px(m.x), px(m.y), m.s, m.s); }
      /* Temaene: snø som faller, bobler som stiger, flammer fra bunnen, krystaller som glimter, blader som driver, gnister som blinker, og aske og glør hos de onde. */
      for (const q of tp) {
        if (th === 'snow') { q.y += (12 + 20 * q.v) * dt; q.x += (Math.sin(T + q.p) * 8 - 6) * dt; x.globalAlpha = 0.75; x.fillStyle = '#fff'; x.fillRect(px(q.x), px(q.y), q.s, q.s); }
        else if (th === 'bubble') { q.y -= (10 + 16 * q.v) * dt; q.x += Math.sin(T * 1.6 + q.p) * 7 * dt; x.globalAlpha = 0.55; x.strokeStyle = P[q.s > 1 ? 0 : 1]; x.lineWidth = 1; x.beginPath(); x.arc(px(q.x), px(q.y), 1.5 + q.s * 1.5, 0, TAU); x.stroke(); }
        else if (th === 'flame') { q.y -= (36 + 50 * q.v) * dt; q.x += Math.sin(T * 5 + q.p) * 10 * dt; const h = Math.max(0, q.y / 192); x.globalAlpha = 0.7 * h; x.fillStyle = h > 0.7 ? '#fff2a6' : h > 0.4 ? P[1] : '#e2481f'; x.fillRect(px(q.x), px(q.y), q.s, 2 + q.s); }
        else if (th === 'shard') { const a = Math.sin(T * 1.8 + q.p); if (a > 0) { x.globalAlpha = a * 0.8; x.fillStyle = q.s > 1 ? '#fff' : P[1]; const s = 1 + q.s; x.fillRect(px(q.x) - s, px(q.y), s * 2 + 1, 1); x.fillRect(px(q.x), px(q.y) - s, 1, s * 2 + 1); } }
        else if (th === 'petal') { q.x += (14 + 14 * q.v) * dt; q.y += (8 + Math.sin(T * 2 + q.p) * 10) * dt; x.globalAlpha = 0.7; x.fillStyle = q.s > 1 ? '#ffe9b0' : P[1]; x.fillRect(px(q.x), px(q.y), 2, 1); x.fillRect(px(q.x) + 1, px(q.y) + 1, 2, 1); }
        else if (th === 'meteor') { const v = 60 + 90 * q.v; q.x -= v * 0.55 * dt; q.y += v * dt; x.fillStyle = q.s > 1 ? '#fff' : P[1]; for (let j = 0; j < 4 + q.s * 2; j++) { x.globalAlpha = 0.85 * (1 - j / (4 + q.s * 2)); x.fillRect(px(q.x + j * 0.55 * q.s), px(q.y - j * q.s), q.s, q.s); } }
        else if (th === 'spark') { if (Math.sin(T * 5 + q.p) > 0.86) { x.globalAlpha = 0.9; x.fillStyle = q.s > 1 ? '#fff' : P[1]; x.fillRect(px(q.x) - 1, px(q.y), 3, 1); x.fillRect(px(q.x), px(q.y) - 1, 1, 3); } else if (R() < 0.01) { q.x = R() * 256; q.y = R() * 192; } }
        else if (evil) { if (q.s > 1) { q.y -= (10 + 14 * q.v) * dt; x.globalAlpha = 0.5 + 0.4 * Math.sin(T * 4 + q.p); x.fillStyle = '#ff5a3a'; } else { q.y += (9 + 12 * q.v) * dt; q.x += Math.sin(T + q.p) * 5 * dt; x.globalAlpha = 0.5; x.fillStyle = '#6a5a5c'; } x.fillRect(px(q.x), px(q.y), q.s, q.s); }
        if (q.y > 194) { q.y = -2; q.x = R() * 256; } else if (q.y < -3) { q.y = 194; q.x = R() * 256; } if (q.x > 258) q.x = -2; else if (q.x < -3) q.x = 257;
      }
      if ((lvl >= 7 && !calm) || evil) {
        nextBolt -= dt;
        if (nextBolt <= 0) { nextBolt = (lvl >= 8 ? 1.1 : evil ? 1.6 : 2.2) + R() * 2; let bx = 20 + R() * 216, by = 0; const pts = [[bx, by]], end = 60 + R() * 60; while (by < end) { bx += (R() - 0.5) * 26; by += 8 + R() * 12; pts.push([bx, by]); } bolt = { pts, t: 0.22 }; }
        if (bolt) { bolt.t -= dt; x.globalAlpha = Math.max(0, bolt.t / 0.22) * 0.8; x.strokeStyle = P[evil ? 1 : 0]; x.lineWidth = 2; x.beginPath(); bolt.pts.forEach((q, i) => i ? x.lineTo(px(q[0]), px(q[1])) : x.moveTo(px(q[0]), px(q[1]))); x.stroke(); x.strokeStyle = evil ? '#ffd0c8' : '#fff'; x.lineWidth = 1; x.stroke(); if (bolt.t <= 0) bolt = null; }
      }
      x.globalAlpha = 1; x.globalCompositeOperation = 'source-over';
      if (evil) {
        const gr = x.createRadialGradient(128, 100, 50, 128, 100, 165); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, `rgba(${Math.round(60 + 150 * beat)},0,0,${(0.42 + 0.3 * beat).toFixed(2)})`); x.fillStyle = gr; x.fillRect(0, 0, 256, 192);
        /* Forstyrrelser: noen striper som rykker til, og banen rister med (kroken hooks.glitch). */
        nextGl -= dt; if (nextGl <= 0) { nextGl = 2.2 + R() * 3.5; glitch = 0.14; if (F.hooks.glitch) F.hooks.glitch(150); }
        if (glitch > 0) { glitch -= dt; for (let i = 0; i < 5; i++) { x.fillStyle = i % 2 ? 'rgba(255,20,60,.3)' : 'rgba(0,240,255,.16)'; x.fillRect(px((R() - 0.5) * 30), px(R() * 192), 256, 1 + px(R() * 5)); } }
      } else if (lvl >= 6 && !calm) { const k = 0.5 + 0.5 * Math.sin(T * 1.7), gr = x.createRadialGradient(128, 100, 60, 128, 100, 170); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, `rgba(0,0,0,${(0.28 + 0.12 * k).toFixed(2)})`); x.fillStyle = gr; x.fillRect(0, 0, 256, 192); }
    };
    showId = requestAnimationFrame(step);
  };
  return F;
})();
