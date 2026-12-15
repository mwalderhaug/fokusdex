'use strict';
/* Fokusdex – v2-introen «Into the Starfield», den nye logoen og valget mellom å fortsette og å starte på nytt.
   Én scene, én funksjon av tiden (sekunder fra første akkord i låta, eller fra filmens egen klokke uten pakke): hvert bilde tegnes helt på nytt for
   tidspunktet, uten egen tilstand, så filmen kan spoles, hoppes i, tas opp bilde for bilde og holdes i takt med musikken (som CINE i raid.js).
   Rekkefølgen (låst i briefen, dev/steg7/v2/INTRO_V2.md): 1 åpningen (et stjernefelt tennes i et mørkt rom) · 2 det nye, ett bilde per akkord (seks
   stjernebilder) · 3 høydepunktet (stjernebildene samles til logoen) · 4 «your semester» (spillerens egne tall som en lysende sti) · 5 valget som graf ·
   6 knappene. Tidene står i CUE og er MIDLERTIDIGE til kartet over låta finnes (V2I.cues(kart) legger dem på).
   Lagene: et WebGL-lerret (himmelen, stjernene, stjernestøvet og gløden), et 2D-lerret oppå (streker, figurer, logoen, tall og tekst) og vanlige knapper
   (Skip og valget). Alt er tegnet i kode: ingen bilder, fonter eller lyder i fila. Figurene til «to side om side» og «seks silhuetter» hentes som ellers i
   appen (spillerens egne Pokémon og trenerbildene), og har en kodetegnet reserve.
   Uten pakke går filmen på sin egen klokke uten låt. Med «redusert bevegelse» vises logoen som stillbilde og så valget. Aldri mer enn tre blink i sekundet.
   NØKKELEN: introen vises bare når V2I.on() er sann (V2 = true ved slippet av v2, eller localStorage «fokusdex.v2» = 1 / ?v2=1 i adressen til da). */
const V2I = (() => {
  const C = {}, TAU = Math.PI * 2, PI = Math.PI, sin = Math.sin, cos = Math.cos, abs = Math.abs, max = Math.max, min = Math.min, floor = Math.floor, sqrt = Math.sqrt, hypot = Math.hypot;
  const c01 = x => x < 0 ? 0 : x > 1 ? 1 : x, mix = (a, b, k) => a + (b - a) * k;
  /* seg: 0 → 1 mellom a og b. hit: 1 → 0 over d sekunder etter t0 (et slag). pulse: 0 → 1 → 0 mellom a og b. */
  const seg = (t, a, b) => c01((t - a) / (b - a)), hit = (t, t0, d) => t < t0 ? 0 : max(0, 1 - (t - t0) / (d || 0.4)), pulse = (t, a, b) => t < a || t > b ? 0 : sin((t - a) / (b - a) * PI);
  const io = k => k * k * (3 - 2 * k), eo = k => 1 - (1 - k) * (1 - k) * (1 - k), ei = k => k * k * k, eo5 = k => 1 - Math.pow(1 - k, 5), io5 = k => k < 0.5 ? 16 * k * k * k * k * k : 1 - Math.pow(-2 * k + 2, 5) / 2;
  const back = k => { k -= 1; return k * k * (2.70158 * k + 1.70158) + 1; };
  /* Fast «tilfeldighet»: samme tall for samme (i, s) hver gang, så filmen er lik fra gang til gang og bilde for bilde. */
  const rnd = (i, s) => { const x = sin(i * 127.1 + (s || 0) * 311.7 + 0.5) * 43758.5453; return x - floor(x); };
  const gauss = (i, s) => (rnd(i, s) + rnd(i, s + 7.7) + rnd(i, s + 13.1) - 1.5) * 1.15;

  /* ================= BANER =================
     En bane er en liste punkter [x, y] (en brukket linje). Buer og kurver deles opp i korte biter, så den samme banen kan tegnes (helt eller så langt en
     strek er kommet), gi plass til stjernestøv langs seg og skrives ut som SVG. */
  const P = {
    line: (...a) => { const o = []; for (let i = 0; i < a.length; i += 2) o.push([a[i], a[i + 1]]); return o; },
    /* Bue rundt (cx, cy): vinklene i radianer, 0 = mot høyre, med klokka (y peker ned). rx, ry: en ellipse. */
    arc: (cx, cy, rx, a0, a1, ry) => { ry = ry == null ? rx : ry; const n = max(4, Math.ceil(abs(a1 - a0) / TAU * 72)), o = []; for (let i = 0; i <= n; i++) { const a = mix(a0, a1, i / n); o.push([cx + cos(a) * rx, cy + sin(a) * ry]); } return o; },
    /* Kvadratisk og kubisk kurve. */
    quad: (x0, y0, x1, y1, x2, y2, n) => { n = n || 14; const o = []; for (let i = 0; i <= n; i++) { const k = i / n, u = 1 - k; o.push([u * u * x0 + 2 * u * k * x1 + k * k * x2, u * u * y0 + 2 * u * k * y1 + k * k * y2]); } return o; },
    cub: (x0, y0, x1, y1, x2, y2, x3, y3, n) => { n = n || 18; const o = []; for (let i = 0; i <= n; i++) { const k = i / n, u = 1 - k; o.push([u * u * u * x0 + 3 * u * u * k * x1 + 3 * u * k * k * x2 + k * k * k * x3, u * u * u * y0 + 3 * u * u * k * y1 + 3 * u * k * k * y2 + k * k * k * y3]); } return o; },
    /* Avrundet rektangel, lukket. */
    rrect: (x, y, w, h, r) => [].concat(P.arc(x + w - r, y + r, r, -PI / 2, 0), P.arc(x + w - r, y + h - r, r, 0, PI / 2), P.arc(x + r, y + h - r, r, PI / 2, PI), P.arc(x + r, y + r, r, PI, PI * 1.5), [[x + w - r, y]]),
    /* Regulær mangekant, lukket. rot = dreining i radianer (0: første hjørne rett opp). */
    ngon: (cx, cy, r, n, rot) => { const o = []; for (let i = 0; i <= n; i++) { const a = -PI / 2 + (rot || 0) + i / n * TAU; o.push([cx + cos(a) * r, cy + sin(a) * r]); } return o; },
    /* Den firetaggede stjerna (merkets stjerne): a = halv høyde, b = halv bredde, k = hvor smal midjen er (0–1). */
    star4: (cx, cy, a, b, k) => { k = k == null ? 0.13 : k; const o = [], T = [[0, -a], [b, 0], [0, a], [-b, 0]]; for (let i = 0; i < 4; i++) { const p = T[i], q = T[(i + 1) % 4], m = [(p[0] + q[0]) * k, (p[1] + q[1]) * k]; const c = P.quad(cx + p[0], cy + p[1], cx + m[0], cy + m[1], cx + q[0], cy + q[1], 10); if (i) c.shift(); o.push(...c); } return o; },
    /* Vanlig femtagget stjerne, lukket (brukes ikke i merket, bare som form i merkeskrinet). */
    star5: (cx, cy, r, r2) => { const o = []; for (let i = 0; i <= 10; i++) { const a = -PI / 2 + i / 10 * TAU, q = i % 2 ? (r2 || r * 0.42) : r; o.push([cx + cos(a) * q, cy + sin(a) * q]); } return o; },
    len: p => { let s = 0; for (let i = 1; i < p.length; i++) s += hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]); return s; },
    /* Punktet en andel k (0–1) ut i banen, som [x, y, vinkel]. */
    at: (p, k) => { const L = P.len(p); let s = c01(k) * L; for (let i = 1; i < p.length; i++) { const d = hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]); if (s <= d || i === p.length - 1) { const u = d ? min(1, s / d) : 0; return [mix(p[i - 1][0], p[i][0], u), mix(p[i - 1][1], p[i][1], u), Math.atan2(p[i][1] - p[i - 1][1], p[i][0] - p[i - 1][0])]; } s -= d; } return [p[0][0], p[0][1], 0]; },
    /* Flytter, skalerer og dreier en bane. */
    tf: (p, dx, dy, s, r) => { s = s == null ? 1 : s; const c = cos(r || 0), n = sin(r || 0); return p.map(q => [dx + (q[0] * c - q[1] * n) * s, dy + (q[0] * n + q[1] * c) * s]); },
    /* Tegner banen fra andel a til b av lengden på lerretet g (bare banen; strek og farge settes av den som kaller). */
    trace: (g, p, a, b) => {
      a = a == null ? 0 : c01(a); b = b == null ? 1 : c01(b); if (b <= a) return false;
      if (a === 0 && b === 1) { g.moveTo(p[0][0], p[0][1]); for (let i = 1; i < p.length; i++) g.lineTo(p[i][0], p[i][1]); return true; }
      const L = P.len(p), s0 = a * L, s1 = b * L; let s = 0, on = false;
      for (let i = 1; i < p.length; i++) {
        const d = hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]), e = s + d;
        if (e > s0 && s < s1 && d > 0) {
          const u0 = max(0, (s0 - s) / d), u1 = min(1, (s1 - s) / d);
          if (!on) { g.moveTo(mix(p[i - 1][0], p[i][0], u0), mix(p[i - 1][1], p[i][1], u0)); on = true; }
          g.lineTo(mix(p[i - 1][0], p[i][0], u1), mix(p[i - 1][1], p[i][1], u1));
        }
        s = e; if (s >= s1) break;
      }
      return on;
    },
    svg: p => p.map((q, i) => (i ? 'L' : 'M') + q[0].toFixed(2) + ' ' + q[1].toFixed(2)).join('')
  };
  C.P = P;

  /* ================= LOGOEN =================
     Merket: fokusringen (økta som går: en bue på tre firedeler, med resten som et svakt spor) og stjerna i midten. Det er den samme tanken som app-ikonet
     hadde (ringen og den firetaggede stjerna), tegnet på nytt: ringen er blitt en bane rundt stjerna, og stjerna har fått høyde, som en ledestjerne.
     Ordmerket: FOKUSDEX i versaler med jevn strek og runde ender, bygget av rette linjer og sirkelbuer på et rutenett der versalhøyden er 100. Hver bokstav
     er noen få baner, så den kan tegnes strek for strek som et stjernebilde (hjørnene er stjernene) og fylles med stjernestøv i filmen.
     Ingen font og ingenting fra andre: alt står her. */
  const mkLogo = (SW, gapAdd) => {
    const h = SW / 2, T = h, B = 100 - h, L = {}, ga = gapAdd || 0;
    L.F = { w: 50, p: [P.line(h, B, h, T, 50 - h, T), P.line(h, 48, 40 - h, 48)] };
    L.O = { w: 100, p: [P.arc(50, 50, 50 - h, -PI / 2, PI * 1.5)], round: 1 };
    L.K = { w: 60, p: [P.line(h, T, h, B), P.line(57 - h, T, h + 1, 57), P.line(mix(57 - h, h + 1, 0.56), mix(T, 57, 0.56), 60 - h, B)] };
    L.U = { w: 72, p: [[].concat(P.line(h, T), P.arc(36, 64, 36 - h, PI, 0), P.line(72 - h, T))] };
    { const r = (100 - SW) / 4, rx = 27, cx = h + rx; L.S = { w: 2 * rx + SW, p: [[].concat(P.arc(cx, T + r, rx, -0.62, -PI * 1.5, r), P.arc(cx, B - r, rx, -PI / 2, PI * 0.8, r).slice(1))] }; }
    L.D = { w: 78, p: [[].concat(P.line(h, T, 28, T), P.arc(28, 50, 50 - h, -PI / 2, PI / 2).slice(1), P.line(h, B, h, T))], closed: 1 };
    L.E = { w: 52, p: [P.line(52 - h, T, h, T, h, B, 52 - h, B), P.line(h, 48, 42 - h, 48)] };
    L.X = { w: 64, p: [P.line(h + 1, T, 64 - h - 1, B), P.line(64 - h - 1, T, h + 1, B)] };
    /* Mellomrommene er satt for øyet: runde former står tettere enn rette. */
    const WORD = 'FOKUSDEX', GAP = [22, 24, 27, 26, 26, 24, 24];
    const lay = []; let x = 0; for (let i = 0; i < WORD.length; i++) { const c = WORD[i]; lay.push({ c, x, w: L[c].w }); x += L[c].w + (i < WORD.length - 1 ? GAP[i] + ga : 0); }
    const W = x;
    /* Merket i en rute på 100 × 100 med midten i (50, 50). sw = strekbredden. */
    const mark = (sw, v) => { v = v || {}; const r = 50 - (sw || SW) / 2; return { r, arc: P.arc(50, 50, r, -PI / 2, PI), track: P.arc(50, 50, r, PI, PI * 1.5), star: P.star4(50, 50, v.a || 33, v.b || 21, v.k == null ? 0.06 : v.k), bead: [50 - r, 50] }; };
    return { SW, L, WORD, lay, W, H: 100, mark };
  };
  const LOGO = mkLogo(8.5, 6);
  C.mkLogo = mkLogo;
  C.LOGO = LOGO;
  /* Tegner logoen på et 2D-lerret. o: x, y = midten · s = skala (versalhøyden blir 100 · s) · kind: 'mark' | 'word' | 'stack' (merket over ordet) | 'inline'
     (ordet med merket som O) · col = strekfargen · gold = stjernefargen · a = dekning · ring = hvor langt ringen er tegnet (0–1) · star = stjernas størrelse
     (0–1) · ink = hvor langt hver bokstav er tegnet (ett tall eller en liste) · glow = glød bak (0–1) · sw = strekbredden i merket. */
  function logoDraw(g, o) {
    const LG = o.L || LOGO, s = o.s || 1, kind = o.kind || 'stack', col = o.col || '#f3f1f8', gold = o.gold || '#f6cf7e', a = o.a == null ? 1 : o.a, SW = LG.SW, MV = o.mv || null;
    if (a <= 0.003) return;
    const stroke = (p, k0, k1, w, c, al) => { g.beginPath(); if (!P.trace(g, p, k0, k1)) return; g.lineWidth = w; g.strokeStyle = c; g.globalAlpha = c01(al); g.stroke(); };
    g.save(); g.translate(o.x || 0, o.y || 0); g.scale(s, s); g.lineCap = 'round'; g.lineJoin = 'round';
    /* Gløden: en myk skygge i strekens egen farge (bare til stillbilder og ferdige flater: i filmen kommer gløden fra stjernestøvet under). */
    const glowOn = k => { if (o.glow) { g.shadowColor = o.glowCol || 'rgba(190,200,255,.55)'; g.shadowBlur = (o.glowR || 16) * s * (k || 1) * o.glow; } }, glowOff = () => { g.shadowColor = 'transparent'; g.shadowBlur = 0; };
    const drawMark = (mx, my, ms, sw, ringK, starK, al) => {
      const M = LG.mark(sw, MV); g.save(); g.translate(mx, my); g.scale(ms, ms); g.translate(-50, -50);
      stroke(M.track, 0, 1, sw, col, 0.24 * al * c01(ringK * 1.5));
      glowOn(ms); stroke(M.arc, 0, ringK, sw, col, al); glowOff();
      const bead = o.bead == null ? 1.4 : o.bead; if (bead && ringK > 0.9) { g.beginPath(); g.arc(M.bead[0], M.bead[1], sw * 0.5 * bead * c01((ringK - 0.9) * 10), 0, TAU); g.fillStyle = gold; g.globalAlpha = c01(al); g.fill(); }
      if (starK > 0.003) {
        g.save(); g.translate(50, 50); g.scale(starK, starK); g.translate(-50, -50);
        if (o.glow) { const gr = g.createRadialGradient(50, 50, 0, 50, 50, 46); gr.addColorStop(0, 'rgba(255,214,130,.42)'); gr.addColorStop(0.4, 'rgba(255,196,96,.13)'); gr.addColorStop(1, 'rgba(255,190,90,0)'); g.globalCompositeOperation = 'lighter'; g.globalAlpha = c01(o.glow * al); g.fillStyle = gr; g.fillRect(0, 0, 100, 100); g.globalCompositeOperation = 'source-over'; }
        g.beginPath(); P.trace(g, M.star); g.closePath(); g.globalAlpha = c01(al);
        const sg = g.createLinearGradient(50, 20, 50, 80); sg.addColorStop(0, '#fff3cf'); sg.addColorStop(0.45, gold); sg.addColorStop(1, '#e2a94a'); g.fillStyle = sg; g.fill();
        g.restore();
      }
      g.restore();
    };
    const drawWord = (wx, wy, withMark) => {
      const ink = o.ink == null ? 1 : o.ink;
      LG.lay.forEach((q, i) => {
        const k = Array.isArray(ink) ? (ink[i] == null ? 1 : ink[i]) : ink; if (k <= 0) return;
        if (q.c === 'O' && withMark) { if (!o.noMark) drawMark(wx + q.x + 50, wy + 50, 1, SW, o.ring == null ? k : o.ring, o.star == null ? k : o.star, a); return; }
        const Lc = LG.L[q.c]; g.save(); g.translate(wx + q.x, wy);
        /* Hver bokstav tegnes strek for strek: banene etter hverandre, hver sin del av tiden. */
        const n = Lc.p.length; glowOn(1); Lc.p.forEach((p, j) => { const kj = c01(k * n - j * 0.75 * (n > 1 ? 1 : 0)); stroke(p, 0, kj, SW, col, a); }); glowOff();
        g.restore();
      });
    };
    if (kind === 'mark') drawMark(0, 0, 1, o.sw || 7.5, o.ring == null ? 1 : o.ring, o.star == null ? 1 : o.star, a);
    else if (kind === 'word') drawWord(-LG.W / 2, -50, false);
    else if (kind === 'inline') drawWord(-LG.W / 2, -50, true);
    else { const ms = o.ms || 3; drawMark(0, -(ms * 50 + 70), ms, o.sw || 4.6, o.ring == null ? 1 : o.ring, o.star == null ? 1 : o.star, a); drawWord(-LG.W / 2, 0, false); }
    g.restore(); g.globalAlpha = 1;
  }
  C.logoDraw = logoDraw;
  /* Logoen som SVG (til app-ikonet og andre steder den trengs som fil). kind som i logoDraw; bg = bakgrunnsfarge (ikonet), ellers gjennomsiktig. */
  C.logoSvg = (kind, o) => {
    o = o || {}; const col = o.col || '#f3f1f8', gold = o.gold || '#f6cf7e', SW = LOGO.SW, out = [];
    const path = (p, w, c, op, tf) => `<path d="${P.svg(p)}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"${op < 1 ? ` stroke-opacity="${op}"` : ''}${tf ? ` transform="${tf}"` : ''}/>`;
    const markS = (tf, sw) => { const M = LOGO.mark(sw); return `<g transform="${tf}">${path(M.track, sw, col, 0.16)}${path(M.arc, sw, col, 1)}<circle cx="${M.bead[0].toFixed(2)}" cy="${M.bead[1]}" r="${(sw * 0.7).toFixed(2)}" fill="${gold}"/><path d="${P.svg(M.star)}Z" fill="url(#fdxg)"/></g>`; };
    const wordS = (wx, wy, withMark) => LOGO.lay.map(q => q.c === 'O' && withMark ? markS(`translate(${wx + q.x} ${wy})`, SW) : LOGO.L[q.c].p.map(p => path(p, SW, col, 1, `translate(${wx + q.x} ${wy})`)).join('')).join('');
    let vb;
    if (kind === 'mark') { vb = [-4, -4, 108, 108]; out.push(markS('', o.sw || 7.5)); }
    else if (kind === 'icon') { vb = [0, 0, 512, 512]; out.push(`<rect width="512" height="512" fill="url(#fdxb)"/>`, markS('translate(102.4 102.4) scale(3.072)', o.sw || 8.5)); }
    else if (kind === 'word' || kind === 'inline') { vb = [-12, -12, LOGO.W + 24, 124]; out.push(wordS(0, 0, kind === 'inline')); }
    else { const ms = 3; vb = [-12, -(ms * 100 + 70) - 12, LOGO.W + 24, ms * 100 + 70 + 100 + 24]; out.push(markS(`translate(${LOGO.W / 2 - ms * 50} ${-(ms * 100 + 70)}) scale(${ms})`, 4.6), wordS(0, 0, false)); }
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb.join(' ')}"><defs><linearGradient id="fdxg" x1="0" y1="0.2" x2="0" y2="0.8"><stop offset="0" stop-color="#fff3cf"/><stop offset="0.45" stop-color="${gold}"/><stop offset="1" stop-color="#e2a94a"/></linearGradient><radialGradient id="fdxb" cx="0.5" cy="0.46" r="0.8"><stop offset="0" stop-color="#1d1840"/><stop offset="0.6" stop-color="#0e0c1c"/><stop offset="1" stop-color="#07060d"/></radialGradient></defs>${out.join('')}</svg>`;
  };

  /* ================= TIDENE (MIDLERTIDIGE) =================
     Sekunder fra første bilde. Delene står i den låste rekkefølgen; tallene er en midlertidig klokke til kartet over låta finnes
     (dev/steg7/v2/intro/laata_kart.md). V2I.cues({ … }) legger de riktige tidene på: alt i filmen regnes ut fra disse navnene. */
  const CUE = {
    chord: 2.0,                                   /* første akkord: stjernefeltet tennes */
    title: [4.4, 9.2],                            /* «A new semester» inn og ut */
    pic: [10.0, 14.6, 19.2, 23.8, 28.4, 33.0],    /* det nye, ett bilde per akkord */
    gather: 38.0,                                 /* stjernebildene løfter seg og går i ring */
    logo: 42.0,                                   /* høydepunktet: logoen */
    calm: 50.0,                                   /* «your semester» (nye spillere: filmen slutter her) */
    node: [51.8, 54.2, 56.6],                     /* timene, trenernivået og laget */
    graph: 61.0,                                  /* grafen: aksene og den grå linja */
    white: 63.4,                                  /* den hvite linja (en vanlig ny start) */
    star: [66.0, 67.6, 69.2, 70.8, 72.4],         /* stjernene, én per slag */
    back: 74.4,                                   /* feltet over «der du står» tones inn (det du vinner) */
    choice: 78.0                                  /* knappene kommer på et slag */
  };
  C.CUE = CUE;
  let built = null;                               /* formene til stjernestøvet (bygges på nytt når tidene eller størrelsen endres) */
  C.cues = m => { Object.assign(CUE, m || {}); built = null; return CUE; };

  /* ================= SPILLERENS TALL =================
     Bare spillerens egne tall vises. Uten en startet lagring er spilleren ny: introen går til logoen, uten «your semester» og uten valget. */
  function stats() {
    const has = typeof S !== 'undefined' && S && S.started;
    if (!has) return { neu: 1, team: [], lv: 1, min: 0, mons: 0, coins: 0, items: 0, days: 0 };
    const byU = new Map((S.mons || []).map(m => [m.u, m]));
    const team = (S.party || []).map(u => byU.get(u)).filter(Boolean).slice(0, 6).map(m => ({ id: m.id, sh: m.sh === 1 ? 1 : 0, lv: m.lv }));
    const items = Object.values(S.items || {}).reduce((a, b) => a + (+b || 0), 0);
    return { neu: 0, team, lv: typeof tlv === 'function' ? tlv() : 1, min: typeof totalMin === 'function' ? totalMin() : 0, mons: (S.mons || []).length, coins: S.coins || 0, items, days: Object.keys(S.log || {}).length };
  }
  /* Semesterstjernene kommer fra ngStars() i game.js (plan-økta, dev/steg7/v2/BELONNINGER.md §6). Grafen viser bare AT en ny start med stjerner går
     raskere, ikke hvor mye og ikke hvor mange dager (Jazz 15.12: «ikke skriv antall dager men vis i grafen at ting blir raskere»). Balansen justeres videre,
     så ingen tall vises, og helningen på gullinja tegnes med GSTEP per stjerne (10 %, altså høyst 50 % med fem): tydelig brattere, ikke voldsomt. */
  const GSTEP = 0.10;
  function ngInfo(st) {
    let r = null; try { if (typeof ngStars === 'function' && !st.neu) r = ngStars(); } catch (_) {}
    const o = {};
    if (r && typeof r === 'object') { o.stars = r.stars; o.pts = r.pts; }
    if (o.stars == null) o.stars = st.neu ? 0 : max(1, min(5, floor(st.lv / 9)));
    o.stars = max(0, min(5, Math.round(o.stars)));
    return o;
  }
  /* Hvor langt bortover gullinja krysser «der du står» med s stjerner tent, der 1 er stedet den hvite krysser (s kan være et desimaltall mens kurven bøyer seg). */
  const crossAt = s => 1 / (1 + GSTEP * s);

  /* ================= BILDER SOM HENTES =================
     Spillerens egne Pokémon, to motstandere og trenerbildene hentes slik resten av appen gjør (PokeAPI sitt åpne arkiv, pakken eller Showdown). Ingenting ligger
     i fila. Kommer et bilde ikke, tegnes den kodetegnede reserven. */
  const IMG = new Map(), SPRU = 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/';
  function img(url, cors) {
    if (IMG.has(url)) return IMG.get(url);
    const o = { im: new Image(), ok: 0, box: null }; if (cors) o.im.crossOrigin = 'anonymous';
    o.im.onload = () => { o.ok = 1; }; o.im.onerror = () => { o.ok = -1; }; o.im.src = url; IMG.set(url, o); return o;
  }
  const sprUrl = (id, sh) => typeof C.sprite === 'function' ? C.sprite(id, sh) : SPRU + (sh ? 'shiny/' : '') + id + '.png?c=1';
  const artUrl = id => typeof C.art === 'function' ? C.art(id) : SPRU + 'other/official-artwork/' + id + '.png?c=1';
  function trUrl(key) { try { if (typeof PACK !== 'undefined' && PACK.ok) { const u = PACK.portrait(key); if (u) return u; } } catch (_) {} return typeof C.trainer === 'function' ? C.trainer(key) : 'https://play.pokemonshowdown.com/sprites/trainers/' + key + '.png'; }
  /* Bildet i én farge (silhuett). Pikslene leses ikke, så det virker også for bilder uten lov til det. */
  function sil(o, col) { const k = 's' + col; if (o[k]) return o[k]; const c = document.createElement('canvas'); c.width = o.im.naturalWidth || 1; c.height = o.im.naturalHeight || 1; const x = c.getContext('2d'); x.drawImage(o.im, 0, 0); x.globalCompositeOperation = 'source-in'; x.fillStyle = col; x.fillRect(0, 0, c.width, c.height); o[k] = c; return c; }
  /* Ruta figuren fyller i bildet (når pikslene kan leses), ellers hele bildet. */
  function box(o) {
    if (o.box) return o.box; const w = o.im.naturalWidth || 1, h = o.im.naturalHeight || 1; let b = [0, 0, w, h];
    try { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); x.drawImage(o.im, 0, 0); const d = x.getImageData(0, 0, w, h).data; let x0 = w, y0 = h, x1 = -1, y1 = -1;
      for (let y = 0; y < h; y++) for (let q = 0; q < w; q++) if (d[(y * w + q) * 4 + 3] > 24) { if (q < x0) x0 = q; if (q > x1) x1 = q; if (y < y0) y0 = y; if (y > y1) y1 = y; }
      if (x1 >= x0) b = [x0, y0, x1 - x0 + 1, y1 - y0 + 1]; } catch (_) {}
    return (o.box = b);
  }
  /* Tegner en silhuett med føttene i (x, y) og høyden hgt: en mørk form som dekker stjernene bak, med en smal kant av stjernelys. flip = speilvendt.
     Kanten og den mørke formen bakes én gang til ett bilde per figur (tynn kant til det store bildet, tykk til det lille merket), så figuren kan tones
     inn og ut uten at kanten skinner gjennom, og hvert bilde koster én tegning. */
  function drawSil(g, o, x, y, hgt, a, q) {
    if (!o || o.ok !== 1) return false; a *= GA; if (a <= 0.003) return true; q = q || {};
    const thick = q.d > 2, rimC = q.rim || '#cfd8ff', key = 'b' + rimC + (thick ? 'T' : 't'), b = box(o), pad = thick ? 5 : 2;
    let B = o[key];
    if (!B) { B = o[key] = document.createElement('canvas'); B.width = b[2] + pad * 2; B.height = b[3] + pad * 2; const c = B.getContext('2d'), rim = sil(o, rimC), dark = sil(o, q.fill || '#05040a'); c.imageSmoothingEnabled = false; c.globalAlpha = q.rimA == null ? 0.8 : q.rimA;
      for (const r of (thick ? [2, 4] : [1])) for (let i = 0; i < 8; i++) { const an = i / 8 * TAU; c.drawImage(rim, b[0], b[1], b[2], b[3], pad + Math.round(cos(an) * r), pad + Math.round(sin(an) * r), b[2], b[3]); }
      c.globalAlpha = 1; c.drawImage(dark, b[0], b[1], b[2], b[3], pad, pad, b[2], b[3]); }
    const sc = hgt / b[3], w = b[2] * sc;
    g.save(); g.translate(x, y); if (q.flip) g.scale(-1, 1); g.imageSmoothingEnabled = !q.px; g.globalAlpha = c01(a); g.drawImage(B, -w / 2 - pad * sc, -hgt - pad * sc, B.width * sc, B.height * sc);
    g.restore(); g.globalAlpha = 1; return true;
  }

  /* ================= SCENEN OG LERRETENE ================= */
  const FONT = 'system-ui,-apple-system,"SF Pro Display","SF Pro Text","Segoe UI",Roboto,"Helvetica Neue",sans-serif';
  let root = null, glc = null, cv2 = null, g2 = null, R = null, W = 390, H = 844, DPR = 2, U = 1, KY = 1, opts = {}, ST = null, NG = null;
  /* Mål: tegneflaten er 390 enheter bred (en iPhone på høykant), med (0, 0) midt på skjermen. U = punkter per enhet. KY trykker høydene sammen på lave skjermer. */
  function size() {
    const r = root.getBoundingClientRect(); W = max(200, r.width); H = max(300, r.height);
    U = min(W / 390, H / 690); KY = max(0.78, min(1.06, (H / U) / 844));
    DPR = min(window.devicePixelRatio || 1, opts.dpr || 2);
    for (const c of [glc, cv2]) { c.width = Math.round(W * DPR); c.height = Math.round(H * DPR); }
    if (R) R.resize(); built = null;
  }

  /* ================= WEBGL: HIMMELEN, STJERNENE, STØVET OG GLØDEN =================
     Tegnes i denne rekkefølgen: tåka (i lav oppløsning) → bakgrunnen (tåka forstørret, med dither mot fargebånd og aldri helt svart) → de fjerne stjernene
     (retninger i det uendelige: bare dreiningen flytter dem) → det nære støvet (med dybde: det er dette som viser at kameraet beveger seg, og som blir
     striper når farten øker) → stjernestøvet som danner bildene (regnet ut i JS for hvert bilde) → gløden (det samme støvet i kvart oppløsning, uskarpt,
     lagt oppå) → stjerneglimtet på høydepunktet. Alt lys legges til (additivt). */
  const HP = '#ifdef GL_FRAGMENT_PRECISION_HIGH\nprecision highp float;\n#else\nprecision mediump float;\n#endif\n';
  const NOISE = 'float h21(vec2 p){p=fract(p*vec2(234.34,435.345));p+=dot(p,p+34.23);return fract(p.x*p.y);}' +
    'float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1.,0.)),f.x),mix(h21(i+vec2(0.,1.)),h21(i+vec2(1.,1.)),f.x),f.y);}' +
    'float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*vn(p);p=p*2.02+vec2(13.7,7.1);a*=.5;}return s;}';
  const SH = {
    quad: 'attribute vec2 aQ;void main(){gl_Position=vec4(aQ,0.,1.);}',
    /* Tåka: et svakt bånd formet av mørke støvstriper (aldri en jevn neontåke), og en enda svakere dis utenfor. uA: styrke, vinkel, varme. */
    neb: NOISE + 'uniform vec2 uR,uO;uniform float uT;uniform vec3 uA,uC1,uC2,uC3;void main(){vec2 p=(gl_FragCoord.xy-.5*uR)/uR.x;float ca=cos(uA.y),sa=sin(uA.y);' +
      'vec2 q=vec2(ca*p.x-sa*p.y,sa*p.x+ca*p.y)+uO;float w=fbm(q*1.7+vec2(uT*.006,0.));float bb=(q.y+(w-.5)*.42)/.36;float band=exp(-bb*bb);' +
      'float cl=fbm(q*3.1+vec2(4.2,1.3)+w*.6);float ln=fbm(q*6.3+vec2(-2.1,8.4)-w*.9+vec2(uT*.004,0.));float d=band*smoothstep(.26,.78,cl);d*=1.-.82*smoothstep(.42,.68,ln);' +
      'float wide=smoothstep(.38,.9,fbm(p*1.3+7.+uO*.5));vec3 col=mix(uC1,uC2,smoothstep(.3,.72,fbm(q*2.1+11.)));col=mix(col,uC3,uA.z*smoothstep(.4,.8,cl));' +
      'gl_FragColor=vec4((col*d+uC1*wide*.16)*uA.x,1.);}',
    /* Bakgrunnen: svart løftet litt (aldri 0), tåka, et varmt lys der scenen har ett (lyktene, logoen), mørkere mot kantene og trekantstøy mot fargebånd. */
    fin: 'uniform sampler2D uN;uniform vec2 uR,uGp;uniform float uT,uV;uniform vec3 uB,uGc;uniform vec2 uG;float h21(vec2 p){p=fract(p*vec2(234.34,435.345));p+=dot(p,p+34.23);return fract(p.x*p.y);}' +
      'void main(){vec2 uv=gl_FragCoord.xy/uR;vec3 c=uB+texture2D(uN,uv).rgb;vec2 p=(gl_FragCoord.xy-.5*uR)/uR.x;vec2 g=(gl_FragCoord.xy-uGp)/uR.x;c+=uGc*uG.x*exp(-dot(g,g)/uG.y);' +
      'c*=1.-uV*smoothstep(.2,1.1,length(p*vec2(1.,.6))*1.7);float n=h21(gl_FragCoord.xy+fract(uT)*61.)+h21(gl_FragCoord.xy*1.37+7.+fract(uT)*37.)-1.;gl_FragColor=vec4(c+n/255.,1.);}',
    /* De fjerne stjernene. aP: lysstyrke, frø, fargetone, når den tennes (0–1 utover fra den første stjerna). */
    starV: 'attribute vec3 aD;attribute vec4 aP;uniform mat3 uM;uniform vec2 uPr;uniform float uT,uIg,uPx,uDim,uTw;varying vec3 vC;varying float vA,vK;' +
      'void main(){vec3 d=uM*aD;vec2 p=d.xy/max(d.z,.05)*uPr;gl_Position=d.z<.05?vec4(2.,2.,2.,1.):vec4(p,0.,1.);float dt=uIg-aP.w;float on=clamp(dt*7.,0.,1.);' +
      'float fl=1.+2.4*exp(-max(dt,0.)*13.)*step(0.,dt);float tw=1.+uTw*(.5*sin(uT*(1.3+aP.y*2.7)+aP.y*40.)+.3*sin(uT*(3.1+aP.y*1.7)+aP.y*17.));' +
      'float s=1.5+3.6*pow(aP.x,.55);vK=s>3.5?2.6:1.;gl_PointSize=max(1.5,s*uPx*vK*(1.+.2*(fl-1.)));vA=aP.x*on*fl*tw*uDim;' +
      'vec3 t=mix(vec3(.79,.84,1.),vec3(1.,.97,.93),smoothstep(0.,.5,aP.z));vC=mix(t,vec3(1.,.82,.63),smoothstep(.74,1.,aP.z));}',
    starF: 'varying vec3 vC;varying float vA,vK;void main(){vec2 q=(gl_PointCoord*2.-1.)*vK;float r2=dot(q,q);float a=exp(-r2*5.5);' +
      'if(vK>1.5){a+=.4*(exp(-abs(q.x)*13.)*exp(-abs(q.y)*1.9)+exp(-abs(q.y)*13.)*exp(-abs(q.x)*1.9))+.12*exp(-r2*.9);}gl_FragColor=vec4(vC*a*vA,1.);}',
    /* Det nære støvet: hvert korn er en liten firkant fra hodet til halen. Halen ligger lenger bak i dybden, så kornet blir en stripe når uW (farten) øker. */
    dustV: 'attribute vec3 aB;attribute vec4 aS;uniform float uZ,uW,uDim,uPx;uniform vec2 uHalf;varying vec2 vQ;varying float vA,vL;' +
      'void main(){float z0=fract(aB.z-uZ);float z1=min(z0+uW*(.4+.6*aS.x),1.);float d0=.12+1.3*z0,d1=.12+1.3*z1;vec2 ph=aB.xy/d0*uHalf.x,pt=aB.xy/d1*uHalf.x;vec2 dv=ph-pt;float L=length(dv);' +
      'vec2 dir=L>.5?dv/L:normalize(ph+vec2(.001,0.));vec2 nr=vec2(-dir.y,dir.x);float hw=(.8+1.9*(1.-z0))*(.6+.8*aS.y)*uPx;vec2 p=mix(ph,pt,aS.z)+nr*aS.w*hw+dir*(aS.z<.5?1.:-1.)*hw;' +
      'gl_Position=vec4(p/uHalf,0.,1.);vL=L/hw;vQ=vec2(aS.w,aS.z<.5?1.:-vL-1.);vA=smoothstep(0.,.1,z0)*(1.-smoothstep(.8,1.,z0))*uDim*(.22+.78*aS.y);}',
    dustF: 'varying vec2 vQ;varying float vA,vL;void main(){float ax=vQ.y>0.?vQ.y:(vQ.y<-vL?vQ.y+vL:0.);float a=max(0.,1.-vQ.x*vQ.x-ax*ax);a*=a;float tl=vL>.05?clamp(1.+vQ.y/vL,0.,1.):1.;gl_FragColor=vec4(vec3(.8,.87,1.)*a*vA*mix(.1,1.,tl),1.);}',
    /* Stjernestøvet: plass, størrelse og farge kommer ferdig regnet fra JS. uK forstørrer (gløden tegnes i kvart oppløsning). */
    partV: 'attribute vec2 aX;attribute float aZ;attribute vec4 aC;uniform vec2 uSc;uniform float uPx,uK;varying vec4 vC;void main(){gl_Position=vec4(aX.x*uSc.x,-aX.y*uSc.y,0.,1.);gl_PointSize=max(1.,aZ*uPx*uK);vC=aC;}',
    partF: 'varying vec4 vC;void main(){vec2 q=gl_PointCoord*2.-1.;float a=exp(-dot(q,q)*4.2);gl_FragColor=vec4(vC.rgb*vC.a*a,1.);}',
    /* Kloden nederst i bildet (daggryet på høydepunktet): en mørk skive som dekker stjernene bak seg, en hårfin rand av luft (blå, og varm der lyset
       kommer over kanten) og et svakt lys rett under randen. uC: midten, uL: daggry, hvor på randen, randens styrke, dekning. Tegnes med forhåndsganget alfa. */
    planet: 'uniform vec2 uC;uniform float uRad,uSc;uniform vec4 uL;void main(){vec2 p=gl_FragCoord.xy-uC;float d=length(p)-uRad;float ins=1.-smoothstep(-1.2,1.2,d);float h=max(d,0.)/uSc;' +
      'float sx=(gl_FragCoord.x-uC.x-uL.y)/(uSc*11.);float sun=exp(-sx*sx)*uL.x;float rim=exp(-h*7.)+.22*exp(-h*1.5);vec3 atm=mix(vec3(.22,.42,1.),vec3(1.,.6,.28),clamp(sun*1.2,0.,1.));' +
      'float dep=clamp(-d/uSc,0.,40.);vec3 body=vec3(.011,.012,.026)+mix(vec3(.06,.11,.26),vec3(.5,.26,.1),clamp(sun,0.,1.))*exp(-dep*.55)*(.3+.9*sun)*uL.z;' +
      'vec3 col=ins*body+(1.-ins)*atm*rim*(.3+1.1*sun)*uL.z;gl_FragColor=vec4(col*uL.w,ins*uL.w);}',
    blur: 'uniform sampler2D uS;uniform vec2 uR,uD;void main(){vec2 uv=gl_FragCoord.xy/uR;vec3 c=texture2D(uS,uv).rgb*.227;c+=(texture2D(uS,uv+uD*1.385).rgb+texture2D(uS,uv-uD*1.385).rgb)*.316;' +
      'c+=(texture2D(uS,uv+uD*3.231).rgb+texture2D(uS,uv-uD*3.231).rgb)*.07;gl_FragColor=vec4(c,1.);}',
    add: 'uniform sampler2D uS;uniform vec2 uR;uniform float uA;void main(){gl_FragColor=vec4(texture2D(uS,gl_FragCoord.xy/uR).rgb*uA,1.);}',
    /* Stjerneglimtet: en kjerne, en glorie og fire stråler (de loddrette lengst), som merkets stjerne. uA: kjerne, stråler · uK: hvor smale og lange strålene er. */
    flare: 'uniform vec2 uP,uA;uniform float uS;uniform vec3 uK,uC;void main(){vec2 d=(gl_FragCoord.xy-uP)/uS;float r=length(d);float f=(exp(-r*r*30.)+.2*exp(-r*3.4))*uA.x;' +
      'f+=(exp(-abs(d.x)*uK.x)*exp(-abs(d.y)*uK.y)+.8*exp(-abs(d.y)*uK.x)*exp(-abs(d.x)*uK.z))*uA.y;gl_FragColor=vec4(uC*f,1.);}'
  };
  const NSTAR = 3600, NDUST = 520;
  function glInit() {
    let gl = null; try { gl = glc.getContext('webgl', { alpha: false, antialias: false, depth: false, stencil: false, preserveDrawingBuffer: !!opts.rec, powerPreference: 'high-performance' }); } catch (_) {}
    if (!gl) return null;
    const sh = (ty, src) => { const s = gl.createShader(ty); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error('v2i shader: ' + gl.getShaderInfoLog(s)); return s; };
    const prog = (vs, fs, attrs) => { const p = gl.createProgram(); gl.attachShader(p, sh(gl.VERTEX_SHADER, vs)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, HP + fs)); attrs.forEach((a, i) => gl.bindAttribLocation(p, i, a)); gl.linkProgram(p);
      if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error('v2i program: ' + gl.getProgramInfoLog(p)); const u = {}, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); for (let i = 0; i < n; i++) { const a = gl.getActiveUniform(p, i); u[a.name] = gl.getUniformLocation(p, a.name); } return { p, u }; };
    const PR = { neb: prog(SH.quad, SH.neb, ['aQ']), fin: prog(SH.quad, SH.fin, ['aQ']), star: prog(SH.starV, SH.starF, ['aD', 'aP']), dust: prog(SH.dustV, SH.dustF, ['aB', 'aS']), part: prog(SH.partV, SH.partF, ['aX', 'aZ', 'aC']),
      blur: prog(SH.quad, SH.blur, ['aQ']), add: prog(SH.quad, SH.add, ['aQ']), flare: prog(SH.quad, SH.flare, ['aQ']), planet: prog(SH.quad, SH.planet, ['aQ']) };
    const buf = (data, dyn) => { const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, data, dyn ? gl.DYNAMIC_DRAW : gl.STATIC_DRAW); return b; };
    /* lay = [[plass, antall tall], …] i et sammenflettet buffer */
    const bind = (b, stride, lay) => { gl.bindBuffer(gl.ARRAY_BUFFER, b); let off = 0; for (let i = 0; i < 3; i++) { if (i < lay.length) { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, lay[i], gl.FLOAT, false, stride * 4, off * 4); off += lay[i]; } else gl.disableVertexAttribArray(i); } };
    const quad = buf(new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]));
    /* De fjerne stjernene: mange svake og noen få sterke (potenslov), nesten hvite med et stikk av blått, gult eller oransje. Tennes utover fra midten. */
    const sd = new Float32Array(NSTAR * 7);
    for (let i = 0; i < NSTAR; i++) {
      const u = rnd(i, 1), v = rnd(i, 2), ct = 1 - u * (1 - cos(1.12)), st = sqrt(1 - ct * ct), ph = v * TAU, o = i * 7;
      sd[o] = st * cos(ph); sd[o + 1] = st * sin(ph); sd[o + 2] = ct;
      sd[o + 3] = min(1.5, 0.115 * Math.pow(max(0.004, rnd(i, 3)), -0.62)); sd[o + 4] = rnd(i, 4); sd[o + 5] = rnd(i, 5);
      sd[o + 6] = min(1, Math.acos(ct) / 0.95 * 0.86 + rnd(i, 6) * 0.14);
    }
    const starB = buf(sd);
    /* Det nære støvet: fire hjørner per korn */
    const dd = new Float32Array(NDUST * 4 * 7), di = new Uint16Array(NDUST * 6);
    for (let i = 0; i < NDUST; i++) {
      const x = (rnd(i, 11) * 2 - 1) * 1.7, y = (rnd(i, 12) * 2 - 1) * 3.6, z = rnd(i, 13), se = rnd(i, 14), br = Math.pow(rnd(i, 15), 2.2);
      [[0, -1], [0, 1], [1, -1], [1, 1]].forEach((c, k) => { const o = (i * 4 + k) * 7; dd[o] = x; dd[o + 1] = y; dd[o + 2] = z; dd[o + 3] = se; dd[o + 4] = br; dd[o + 5] = c[0]; dd[o + 6] = c[1]; });
      di.set([i * 4, i * 4 + 1, i * 4 + 2, i * 4 + 1, i * 4 + 3, i * 4 + 2], i * 6);
    }
    const dustB = buf(dd), dustI = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, dustI); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, di, gl.STATIC_DRAW);
    let partB = null, partN = 0;
    const fbo = (w, h) => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      const f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0); gl.bindFramebuffer(gl.FRAMEBUFFER, null); return { f, t, w, h }; };
    let FN = null, FA = null, FB = null, Wd = 1, Hd = 1;
    const kill = o => { if (o) { gl.deleteFramebuffer(o.f); gl.deleteTexture(o.t); } };
    const use = (P2, target) => { gl.useProgram(P2.p); gl.bindFramebuffer(gl.FRAMEBUFFER, target ? target.f : null); gl.viewport(0, 0, target ? target.w : Wd, target ? target.h : Hd); return P2.u; };
    const tex = (o, unit) => { gl.activeTexture(gl.TEXTURE0 + (unit || 0)); gl.bindTexture(gl.TEXTURE_2D, o.t); };
    const o = {
      gl,
      resize() { Wd = glc.width; Hd = glc.height; kill(FN); kill(FA); kill(FB); FN = fbo(max(8, Math.round(Wd / 6)), max(8, Math.round(Hd / 6))); FA = fbo(max(8, Math.round(Wd / 4)), max(8, Math.round(Hd / 4))); FB = fbo(FA.w, FA.h); },
      /* F: alt bildet trenger (se frame under). pd = stjernestøvet (x, y, størrelse, r, g, b, a per korn), pn = antall korn. */
      frame(F, pd, pn) {
        gl.disable(gl.BLEND); gl.disable(gl.DEPTH_TEST);
        let u = use(PR.neb, FN); bind(quad, 2, [2]); gl.uniform2f(u.uR, FN.w, FN.h); gl.uniform2f(u.uO, F.nebO[0], F.nebO[1]); gl.uniform1f(u.uT, F.t); gl.uniform3f(u.uA, F.neb, F.nebAng, F.nebWarm);
        gl.uniform3fv(u.uC1, F.nebC1); gl.uniform3fv(u.uC2, F.nebC2); gl.uniform3fv(u.uC3, F.nebC3); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
        /* gløden: støvet i kvart oppløsning, uskarpt i to retninger */
        if (!partB) partB = gl.createBuffer();
        gl.bindBuffer(gl.ARRAY_BUFFER, partB); if (pn !== partN) { gl.bufferData(gl.ARRAY_BUFFER, pd, gl.DYNAMIC_DRAW); partN = pn; } else gl.bufferSubData(gl.ARRAY_BUFFER, 0, pd);
        const sc = [2 * U / W, 2 * U / H];
        u = use(PR.part, FA); gl.clearColor(0, 0, 0, 1); gl.clear(gl.COLOR_BUFFER_BIT); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE);
        bind(partB, 7, [2, 1, 4]); gl.uniform2f(u.uSc, sc[0], sc[1]); gl.uniform1f(u.uPx, U * DPR); gl.uniform1f(u.uK, 0.25 * 2.6); gl.drawArrays(gl.POINTS, 0, pn);
        gl.disable(gl.BLEND);
        u = use(PR.blur, FB); bind(quad, 2, [2]); tex(FA); gl.uniform1i(u.uS, 0); gl.uniform2f(u.uR, FB.w, FB.h); gl.uniform2f(u.uD, 1 / FB.w, 0); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
        u = use(PR.blur, FA); tex(FB); gl.uniform1i(u.uS, 0); gl.uniform2f(u.uR, FA.w, FA.h); gl.uniform2f(u.uD, 0, 1 / FA.h); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
        /* bildet */
        u = use(PR.fin, null); tex(FN); gl.uniform1i(u.uN, 0); gl.uniform2f(u.uR, Wd, Hd); gl.uniform1f(u.uT, F.t); gl.uniform1f(u.uV, F.vig); gl.uniform3fv(u.uB, F.base);
        gl.uniform2f(u.uGp, Wd / 2 + F.glowP[0] * U * DPR, Hd / 2 - F.glowP[1] * U * DPR); gl.uniform3fv(u.uGc, F.glowC); gl.uniform2f(u.uG, F.glow, F.glowR); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
        gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE);
        u = use(PR.star, null); bind(starB, 7, [3, 4]); gl.uniformMatrix3fv(u.uM, false, F.rot); const tn = Math.tan(0.62); gl.uniform2f(u.uPr, 1 / (tn * W / H), 1 / tn);
        gl.uniform1f(u.uT, F.t); gl.uniform1f(u.uIg, F.ign); gl.uniform1f(u.uPx, U * DPR * 0.5 * F.starPx); gl.uniform1f(u.uDim, F.stars); gl.uniform1f(u.uTw, F.twinkle); gl.drawArrays(gl.POINTS, 0, NSTAR);
        if (F.dust > 0.003) { u = use(PR.dust, null); bind(dustB, 7, [3, 4]); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, dustI); gl.uniform1f(u.uZ, F.dustZ); gl.uniform1f(u.uW, F.warp); gl.uniform1f(u.uDim, F.dust); gl.uniform1f(u.uPx, U * DPR * 0.5);
          gl.uniform2f(u.uHalf, Wd / 2, Hd / 2); gl.drawElements(gl.TRIANGLES, NDUST * 6, gl.UNSIGNED_SHORT, 0); }
        if (F.pl > 0.003) { gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); u = use(PR.planet, null); bind(quad, 2, [2]); gl.uniform2f(u.uC, Wd / 2 + F.plC[0] * U * DPR, Hd / 2 - F.plC[1] * U * DPR); gl.uniform1f(u.uRad, F.plR * U * DPR); gl.uniform1f(u.uSc, 13 * U * DPR);
          gl.uniform4f(u.uL, F.plSun, F.plSx * U * DPR, F.plRim, F.pl); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); gl.blendFunc(gl.ONE, gl.ONE); }
        u = use(PR.part, null); bind(partB, 7, [2, 1, 4]); gl.uniform2f(u.uSc, sc[0], sc[1]); gl.uniform1f(u.uPx, U * DPR); gl.uniform1f(u.uK, 1); gl.drawArrays(gl.POINTS, 0, pn);
        if (F.bloom > 0.003) { u = use(PR.add, null); bind(quad, 2, [2]); tex(FA); gl.uniform1i(u.uS, 0); gl.uniform2f(u.uR, Wd, Hd); gl.uniform1f(u.uA, F.bloom); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); }
        if (F.flare > 0.003 || F.rays > 0.003) { u = use(PR.flare, null); bind(quad, 2, [2]); gl.uniform2f(u.uP, Wd / 2 + F.flareP[0] * U * DPR, Hd / 2 - F.flareP[1] * U * DPR); gl.uniform2f(u.uA, F.flare, F.rays); gl.uniform1f(u.uS, F.flareS * U * DPR);
          gl.uniform3fv(u.uK, F.flareK); gl.uniform3fv(u.uC, F.flareC); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); }
        gl.disable(gl.BLEND);
      }
    };
    o.resize(); return o;
  }

  /* ================= PLASSENE I BILDET ================= (i enheter, y nedover, (0, 0) midt på skjermen) */
  const PY = () => -56 * KY;                                             /* midten av de seks bildene */
  const MINI = { s: 0.15, y: () => 334 * KY, x: k => (k - 2.5) * 51 };   /* rekka nederst, der hvert bilde legger seg som et lite merke */
  const MARKC = () => [0, -66 * KY], MARKS = 2.0;                        /* det store merket på høydepunktet */
  const WORDY = () => -46 * KY, WORDS = 0.4;                            /* ordmerket (med merket som O) */
  const ORB = v => 132 - 39.5 * ei(seg(v, CUE.logo - CUE.gather - 1.1, CUE.logo - CUE.gather));   /* ringens radius mens stjernebildene samles */
  const OMEGA = v => 0.55 * v + 0.5 * v * v;                              /* hvor langt ringen har dreid (radianer): den går fortere og fortere */
  const STAR = '#dfe6ff', GOLD = '#f6cf7e', WARM = '#ffb45e', MOON = '#cfe0ff', INK = '#05040a';

  /* ================= TEGNEVERKTØY (2D) ================= GA = felles dekning som ganges inn (når et bilde tones mellom stort og lite). */
  let GA = 1;
  const LN = (g, p, k0, k1, w, col, a, glow) => {
    a *= GA; if (a <= 0.004) return; g.lineCap = 'round'; g.lineJoin = 'round'; g.strokeStyle = col;
    if (glow) { g.globalCompositeOperation = 'lighter'; g.globalAlpha = c01(a * 0.09 * glow); g.lineWidth = w * 5.5; g.beginPath(); if (P.trace(g, p, k0, k1)) g.stroke(); g.globalAlpha = c01(a * 0.2 * glow); g.lineWidth = w * 2.5; g.beginPath(); if (P.trace(g, p, k0, k1)) g.stroke(); g.globalCompositeOperation = 'source-over'; }
    g.globalAlpha = c01(a); g.lineWidth = w; g.beginPath(); if (P.trace(g, p, k0, k1)) g.stroke(); g.globalAlpha = 1;
  };
  const FILL = (g, p, col, a, add) => { a *= GA; if (a <= 0.004) return; if (add) g.globalCompositeOperation = 'lighter'; g.globalAlpha = c01(a); g.fillStyle = col; g.beginPath(); P.trace(g, p); g.closePath(); g.fill(); g.globalAlpha = 1; if (add) g.globalCompositeOperation = 'source-over'; };
  /* Mykt lys som legges til. col = 'r,g,b'. */
  const GLOW = (g, x, y, r, col, a) => { a *= GA; if (a <= 0.004 || r <= 0.5) return; const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, `rgba(${col},${c01(a)})`); gr.addColorStop(0.35, `rgba(${col},${c01(a) * 0.32})`); gr.addColorStop(1, `rgba(${col},0)`);
    g.globalCompositeOperation = 'lighter'; g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2); g.globalCompositeOperation = 'source-over'; };
  const DOT = (g, x, y, r, col, a) => { a *= GA; if (a <= 0.004) return; g.globalAlpha = c01(a); g.fillStyle = col; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); g.globalAlpha = 1; };
  /* Et lite stjernekors (to tynne stråler) på en klar stjerne. */
  const SPARK = (g, x, y, r, col, a) => { a *= GA; if (a <= 0.004) return; g.globalCompositeOperation = 'lighter'; g.strokeStyle = col; g.lineCap = 'round';
    for (let i = 0; i < 2; i++) { const dx = i ? r * 0.72 : 0, dy = i ? 0 : r; g.globalAlpha = c01(a * 0.35); g.lineWidth = 1.6; g.beginPath(); g.moveTo(x - dx, y - dy); g.lineTo(x + dx, y + dy); g.stroke(); g.globalAlpha = c01(a); g.lineWidth = 0.7; g.beginPath(); g.moveTo(x - dx * 0.6, y - dy * 0.6); g.lineTo(x + dx * 0.6, y + dy * 0.6); g.stroke(); }
    g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; };
  /* Tekst med luft mellom bokstavene (tr, i deler av størrelsen). rev = hvor mye av teksten som er kommet (bokstav for bokstav). Gir bredden. */
  function txt(g, s, x, y, o) {
    o = o || {}; const sz = o.size || 16, tr = (o.tr || 0) * sz, al = o.al || 'c', a = (o.a == null ? 1 : o.a) * GA; if (a <= 0.004) return 0;
    g.font = `${o.w || 400} ${sz}px ${FONT}`; g.fillStyle = o.col || '#f3f1f8'; g.textBaseline = 'middle'; g.textAlign = 'left';
    const ch = Array.from(s), ws = ch.map(c => g.measureText(c).width); let tot = ws.reduce((q, w) => q + w + tr, 0) - tr, cx = al === 'l' ? x : al === 'r' ? x - tot : x - tot / 2;
    ch.forEach((c, i) => { const k = o.rev == null ? 1 : c01(o.rev * (ch.length + 3) - i); if (k > 0) { g.globalAlpha = c01(a * k); g.fillText(c, cx, y + (o.rise || 0) * (1 - eo(k))); } cx += ws[i] + tr; });
    g.globalAlpha = 1; return tot;
  }
  const nf = n => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');

  /* ================= DE SEKS BILDENE =================
     Hvert bilde er noen baner (stjernestøvet legger seg langs dem), noen klare stjerner (hjørnene i stjernebildet) og en tegning oppå som viser det ene nye.
     u = sekunder siden akkorden. m = sant når bildet tegnes som et lite merke i rekka (da uten glød og bevegelse). Ingen navn og ingen tall. */
  const PICS = [];
  /* 1. Merkeskrinet (Gym Leader): åtte merker som tennes ett for ett. */
  PICS.push((() => {
    const body = P.rrect(-132, -50, 264, 158, 18), lid = P.line(-126, -58, -108, -134, 108, -134, 126, -58), rim = P.line(-98, -122, 98, -122);
    const xs = [-96, -32, 32, 96], ys = [-2, 62], B = [];
    const mk = (i, cx, cy) => [P.arc(cx, cy, 21, 0, TAU), P.ngon(cx, cy, 23, 6), [].concat(P.cub(cx, cy - 25, cx + 6, cy - 10, cx + 20, cy - 3, cx + 20, cy + 5), P.arc(cx, cy + 5, 20, 0, PI).slice(1), P.cub(cx - 20, cy + 5, cx - 20, cy - 3, cx - 6, cy - 10, cx, cy - 25).slice(1)),
      P.ngon(cx, cy, 25, 4), P.star4(cx, cy, 25, 25, 0.3), [].concat(P.line(cx - 19, cy - 21, cx + 19, cy - 21), P.cub(cx + 19, cy - 21, cx + 19, cy + 6, cx + 8, cy + 18, cx, cy + 25).slice(1), P.cub(cx, cy + 25, cx - 8, cy + 18, cx - 19, cy + 6, cx - 19, cy - 21).slice(1)),
      P.ngon(cx, cy + 4, 26, 3), P.ngon(cx, cy, 23, 8, PI / 8)][i];
    for (let i = 0; i < 8; i++) B.push(mk(i, xs[i % 4], ys[i >> 2]));
    return {
      paths: [{ p: body, w: 1.1 }, { p: lid, w: 1 }, { p: rim, w: 0.5, b: 0.6 }].concat(B.map(p => ({ p, w: 1.15, c: 3 }))),
      keys: [[-108, -134, 1], [108, -134, 1], [-132, -42, 0.7], [132, -42, 0.7], [-124, 104, 0.6], [124, 104, 0.6]],
      draw(g, u, m) {
        const on = m ? 1 : eo(seg(u, 0, 0.55)), lw = m ? 1 / MINI.s * 0.2 : 1;
        LN(g, body, 0, on, 1.5 * lw, STAR, 0.85, m ? 0 : 1); LN(g, lid, 0, on, 1.3 * lw, STAR, 0.7, m ? 0 : 0.8); if (!m) LN(g, rim, 0, on, 1 * lw, STAR, 0.3);
        B.forEach((p, i) => { const k = m ? 1 : seg(u, 0.5 + i * 0.21, 0.72 + i * 0.21), cx = xs[i % 4], cy = ys[i >> 2];
          LN(g, p, 0, on, 1.2 * lw, k > 0 ? GOLD : STAR, 0.45 + 0.55 * k);
          if (k > 0) { FILL(g, p, GOLD, 0.2 * k + 0.5 * hit(u, 0.5 + i * 0.21, 0.5) * (m ? 0 : 1), 1); if (!m) { GLOW(g, cx, cy, 34, '255,205,120', 0.2 * k + 0.5 * hit(u, 0.5 + i * 0.21, 0.6)); DOT(g, cx, cy, 2.2, '#fff6dd', k); } } });
      }
    };
  })());
  /* 2. Månen over nattkartet (Nightfall): veien tennes stopp for stopp, fra skumring til daggry. */
  PICS.push((() => {
    /* halvmånen: den store sirkelen minus en forskjøvet */
    const cx = -6, cy = -84, R0 = 50, dx = 22, dy = -13, r1 = 43, moon = [];
    { const d = hypot(dx, dy), a = (R0 * R0 - r1 * r1 + d * d) / (2 * d), h = sqrt(max(0, R0 * R0 - a * a)), bx = cx + dx * a / d, by = cy + dy * a / d, t1 = [bx - dy * h / d, by + dx * h / d], t2 = [bx + dy * h / d, by - dx * h / d];
      const a1 = Math.atan2(t1[1] - cy, t1[0] - cx), a2 = Math.atan2(t2[1] - cy, t2[0] - cx), b1 = Math.atan2(t1[1] - cy - dy, t1[0] - cx - dx), b2 = Math.atan2(t2[1] - cy - dy, t2[0] - cx - dx);
      const up = (x, y) => { while (y < x) y += TAU; return y; };
      moon.push(...P.arc(cx, cy, R0, a1, up(a1, a2)), ...P.arc(cx + dx, cy + dy, r1, up(b1, b2) , b1).slice(1)); if (hypot(moon[0][0] - moon[1][0], moon[0][1] - moon[1][1]) > 40) moon.length = 0; if (!moon.length) moon.push(...P.arc(cx, cy, R0, 0.5, TAU - 0.9)); }
    const nodes = [[-126, 112], [-78, 64], [-28, 108], [24, 56], [74, 98], [124, 40]], segs = nodes.slice(1).map((n, i) => P.line(nodes[i][0], nodes[i][1], n[0], n[1]));
    const sp = [[-84, -128, 8], [72, -36, 6], [58, -134, 5], [-112, -44, 4]];
    return {
      paths: [{ p: moon, w: 1.5, c: 0, b: 1.1 }].concat(segs.map(p => ({ p, w: 0.9 })), nodes.map(n => ({ p: P.arc(n[0], n[1], 8, 0, TAU), w: 1.4, c: 2 }))),
      keys: nodes.map(n => [n[0], n[1], 0.8]).concat(sp.map(s => [s[0], s[1], s[2] / 9])),
      tint: [0.5, 0.62, 1], draw(g, u, m) {
        const on = m ? 1 : eo(seg(u, 0, 0.5)), lw = m ? 1 / MINI.s * 0.2 : 1;
        if (!m) GLOW(g, cx + 6, cy, 96, '150,180,255', 0.16 * on); FILL(g, moon, MOON, 0.16 * on, 1); LN(g, moon, 0, on, 1.5 * lw, MOON, 0.95, m ? 0 : 1.2);
        nodes.forEach((n, i) => { const k = m ? 1 : seg(u, 0.4 + i * 0.4, 0.62 + i * 0.4), last = i === nodes.length - 1, col = last ? WARM : GOLD;
          if (i) LN(g, segs[i - 1], 0, m ? 1 : eo(seg(u, 0.15 + i * 0.4, 0.5 + i * 0.4)), 1.2 * lw, STAR, 0.7, m ? 0 : 0.7);
          LN(g, P.arc(n[0], n[1], 8, 0, TAU), 0, on, 1.2 * lw, k > 0 ? col : STAR, 0.5 + 0.5 * k); if (k > 0) { DOT(g, n[0], n[1], 4.4 * back(k), col, k);
            if (!m) { GLOW(g, n[0], n[1], last ? 46 : 26, last ? '255,170,90' : '255,210,130', (last ? 0.42 : 0.24) * k + 0.4 * hit(u, 0.4 + i * 0.4, 0.5)); if (last) for (let j = 0; j < 8; j++) { const an = j / 8 * TAU + 0.39, r0 = 13, r1b = 13 + 10 * eo(k) + 1.5 * sin(u * 2 + j); LN(g, P.line(n[0] + cos(an) * r0, n[1] + sin(an) * r0, n[0] + cos(an) * r1b, n[1] + sin(an) * r1b), 0, 1, 1.3, WARM, 0.8 * k); } } } });
        if (!m) sp.forEach((s, i) => SPARK(g, s[0], s[1], s[2] * (1 + 0.25 * sin(u * 1.7 + i * 2)), MOON, 0.8 * on));
      }
    };
  })());
  /* 3. Lyktene i kveldsbyen: takene mot himmelen og en snor med lykter som tennes varmt, én for én. */
  PICS.push((() => {
    const mir = (p, ax) => p.map(q => [2 * ax - q[0], q[1]]).reverse();
    const r1l = P.cub(-90, 20, -104, 44, -134, 52, -160, 36), r2l = P.cub(-90, -36, -100, -16, -120, -10, -140, -22);
    const roof1 = [].concat(mir(r1l, -90), r1l.slice(1)), roof2 = [].concat(mir(r2l, -90), r2l.slice(1));
    const pag = [roof1, P.line(-146, 46, -34, 46), P.line(-124, 46, -124, 118), P.line(-56, 46, -56, 118), roof2, P.line(-130, -14, -50, -14), P.line(-112, -14, -112, 20), P.line(-68, -14, -68, 20), P.line(-90, -36, -90, -56),
      [].concat(P.line(-101, 118, -101, 90), P.arc(-90, 90, 11, PI, TAU).slice(1), P.line(-79, 118))];
    const house = [P.line(44, 52, 94, -12, 144, 52), P.line(56, 44, 56, 118), P.line(132, 44, 132, 118), P.line(56, 82, 132, 82), P.line(94, 44, 94, 82), P.line(114, 14, 114, -8, 127, -8, 127, 30), P.rrect(100, 92, 20, 18, 2), [].concat(P.line(68, 118, 68, 98), P.arc(76, 98, 8, PI, TAU).slice(1), P.line(84, 118))];
    const ground = P.line(-164, 118, 164, 118), rope = P.quad(-20, 36, 12, 92, 44, 52, 22);
    const LK = [0.16, 0.39, 0.62, 0.84].map(k => P.at(rope, k)).concat([[-160, 36], [144, 52]]);
    const lant = (x, y) => [P.line(x, y, x, y + 7), P.arc(x, y + 18, 8.5, 0, TAU, 11), P.line(x - 5, y + 7.5, x + 5, y + 7.5), P.line(x - 5, y + 28.5, x + 5, y + 28.5), P.line(x, y + 29, x, y + 35)];
    return {
      paths: pag.concat(house).map(p => ({ p, w: 0.9 })).concat([{ p: ground, w: 0.6, b: 0.7 }, { p: rope, w: 0.8 }], LK.map(q => ({ p: P.arc(q[0], q[1] + 18, 8.5, 0, TAU, 11), w: 2, c: 5, b: 1.2 }))),
      keys: [[-90, -56, 1], [94, -12, 0.9], [-160, 36, 0.6], [144, 52, 0.6], [-20, 36, 0.5]],
      tint: [1, 0.66, 0.36], warm: 1, draw(g, u, m) {
        const on = m ? 1 : eo(seg(u, 0, 0.55)), lw = m ? 1 / MINI.s * 0.2 : 1;
        pag.forEach(p => LN(g, p, 0, on, 1.3 * lw, STAR, 0.78, m ? 0 : 0.7)); house.forEach(p => LN(g, p, 0, on, 1.3 * lw, STAR, 0.78, m ? 0 : 0.7)); LN(g, ground, 0, on, 1 * lw, STAR, 0.45); LN(g, rope, 0, on, 1 * lw, STAR, 0.6);
        const wk = m ? 1 : seg(u, 2.3, 2.9); FILL(g, P.rrect(100, 92, 20, 18, 2), WARM, 0.55 * wk, 1); if (!m) GLOW(g, 110, 101, 30, '255,170,90', 0.22 * wk);
        { const w2 = m ? 1 : seg(u, 1.9, 2.5), w3 = m ? 1 : seg(u, 2.6, 3.2); FILL(g, pag[9], WARM, 0.4 * w2, 1); FILL(g, P.rrect(-97, -8, 14, 18, 2), WARM, 0.5 * w3, 1); FILL(g, house[7], WARM, 0.32 * w3, 1); if (!m) { GLOW(g, -90, 104, 30, '255,170,90', 0.2 * w2); GLOW(g, -90, 1, 24, '255,170,90', 0.18 * w3); } }
        LK.forEach((q, i) => { const k = m ? 1 : seg(u, 0.55 + i * 0.3, 0.8 + i * 0.3), sw = m ? 0 : sin(u * 1.5 + i * 1.3) * 0.07 * (i < 4 ? 1 : 0.5);
          g.save(); g.translate(q[0], q[1]); g.rotate(sw); g.translate(-q[0], -q[1]); const L = lant(q[0], q[1]);
          if (k > 0) { const gr = g.createLinearGradient(q[0], q[1] + 7, q[0], q[1] + 29); gr.addColorStop(0, '#ffe2a6'); gr.addColorStop(1, '#ff9a48'); FILL(g, L[1], gr, 0.92 * k); if (!m) GLOW(g, q[0], q[1] + 18, 40, '255,160,80', 0.3 * k * (0.9 + 0.1 * sin(u * 5 + i * 2.1)) + 0.4 * hit(u, 0.55 + i * 0.3, 0.5)); }
          L.forEach((p, j) => LN(g, p, 0, on, (j === 1 ? 1.2 : 1) * lw, k > 0 ? '#ffd9a0' : STAR, 0.8)); g.restore(); });
      }
    };
  })());
  /* Reservefigurer tegnet i kode (når bildene ikke kommer): et lite monster og en trener, som mørke former med en kant av stjernelys. */
  function blob(g, x, y, h, v, a, flip) {
    const s = h / 100; g.save(); g.translate(x, y); g.scale(flip ? -s : s, s);
    const p = v % 2 ? [].concat(P.arc(0, -38, 34, 0.5, PI - 0.5), P.cub(-30, -22, -58, -30, -66, -62, -40, -70).slice(1), P.cub(-40, -70, -36, -96, -8, -104, 6, -88).slice(1), P.cub(6, -88, 18, -108, 44, -98, 36, -74).slice(1), P.cub(36, -74, 60, -60, 52, -28, 30, -22).slice(1))
      : [].concat(P.line(-34, 0, -40, -34), P.cub(-40, -34, -46, -70, -22, -84, -24, -100).slice(1), P.line(-10, -80), P.cub(-10, -80, 0, -86, 10, -86, 16, -80).slice(1), P.line(30, -100), P.cub(30, -100, 34, -78, 50, -62, 40, -30).slice(1), P.cub(40, -30, 62, -30, 70, -50, 60, -62).slice(1), P.cub(60, -62, 82, -44, 64, -8, 36, -8).slice(1), P.line(34, 0));
    FILL(g, p, INK, a); g.lineJoin = 'round'; LN(g, p.concat([p[0]]), 0, 1, 1.6 / s, '#cfd8ff', 0.75 * a); g.restore();
  }
  function figure(g, x, y, h, v, a) {
    const s = h / 100, cape = v % 3 === 0, hair = v % 2; g.save(); g.translate(x, y); g.scale(s, s);
    const p = [].concat(P.line(-9, 0, -11, -44), cape ? P.line(-30, -6, -22, -70) : P.line(-17, -46, -16, -72), P.line(-8, -77), P.arc(0, -88, 11 + hair * 2, PI * 0.72, PI * 2.28).slice(0), P.line(8, -77), cape ? P.line(22, -70, 30, -6) : P.line(16, -72, 17, -46), P.line(11, -44, 9, 0), P.line(2, 0, 0, -38, -2, 0));
    FILL(g, p, INK, a); LN(g, p.concat([p[0]]), 0, 1, 1.6 / s, '#cfd8ff', 0.75 * a); g.restore();
  }
  /* 4. To figurer side om side (doble kamper): spillerens egne to fremst, to motstandere bak, og angrepene som krysser. */
  PICS.push((() => {
    const PL = [[-106, 110, 56, 14], [2, 134, 56, 14], [26, -44, 40, 10], [114, -20, 40, 10]], HG = [104, 104, 72, 72];
    const el = PL.map(q => P.arc(q[0], q[1], q[2], 0, TAU, q[3]));
    const beams = [P.line(-80, 52, 106, -66), P.line(26, 74, 34, -88)], link = [P.quad(-106, 124, -52, 154, 2, 148, 12), P.quad(26, -34, 70, -10, 114, -10, 12)];
    return {
      paths: el.map((p, i) => ({ p, w: i < 2 ? 1.5 : 1.2, c: i < 2 ? 3 : 0 })).concat(beams.map(p => ({ p, w: 1.2, c: 4, sg: 2.2 })), link.map(p => ({ p, w: 0.6 }))),
      keys: [[-80, 52, 0.7], [106, -66, 0.9], [26, 74, 0.7], [34, -88, 0.9]],
      tint: [0.62, 0.84, 1], imgs() { const t = ST.team, a = t[0] || { id: 6 }, b = t[1] || { id: 9 }; return [img(sprUrl(a.id, a.sh), 1), img(sprUrl(b.id, b.sh), 1), img(sprUrl(248), 1), img(sprUrl(373), 1)]; },
      draw(g, u, m) {
        const on = m ? 1 : eo(seg(u, 0, 0.5)), lw = m ? 1 / MINI.s * 0.2 : 1, I = this.imgs();
        el.forEach((p, i) => { FILL(g, p, i < 2 ? GOLD : MOON, 0.07 * on, 1); LN(g, p, 0, on, 1.3 * lw, i < 2 ? GOLD : MOON, 0.8, m ? 0 : 0.8); }); link.forEach(p => LN(g, p, 0, on, 0.9 * lw, STAR, 0.35));
        /* de bakerste først, så de fremste står foran */
        [2, 3, 0, 1].forEach(i => { const q = PL[i], k = m ? 1 : eo(seg(u, 0.05 + (i < 2 ? i : i - 2) * 0.12, 0.5 + (i < 2 ? i : i - 2) * 0.12)), bob = m ? 0 : sin(u * 1.6 + i * 1.7) * 1.4, y = q[1] + 3 + (1 - k) * 10 + bob;
          if (!drawSil(g, I[i], q[0], y, HG[i], k, { flip: i < 2, px: 1, rim: i < 2 ? '#ffe2a8' : '#cfd8ff', d: m ? 2.6 : 1.3 })) blob(g, q[0], y, HG[i] * 0.86, i, k, i < 2); });
        if (!m) beams.forEach((p, i) => { const t0 = 1.0 + i * 0.62, k = eo(seg(u, t0, t0 + 0.26)), f = 1 - seg(u, t0 + 0.5, t0 + 1.5) * 0.65; LN(g, p, max(0, k - 0.5), k, 2.2, i ? '#9fd8ff' : '#ffe2a8', 0.9 * f * (k > 0 ? 1 : 0), 1.5);
          const e = p[1], h = hit(u, t0 + 0.24, 0.55); if (h > 0) { GLOW(g, e[0], e[1], 30 + 30 * (1 - h), i ? '150,210,255' : '255,220,150', 0.7 * h); SPARK(g, e[0], e[1], 16 + 14 * (1 - h), '#ffffff', h); } });
        else beams.forEach(p => LN(g, p, 0, 1, 1.2 * lw, STAR, 0.6));
      }
    };
  })());
  /* 5. Seks silhuetter (championene): de trer fram én for én under hver sin stjerne. Ingen navn. */
  PICS.push((() => {
    const KEYS = ['lance', 'blue', 'cynthia', 'n', 'diantha', 'ghetsis'], XS = [-130, -79, -27, 27, 79, 130], HG = [98, 106, 120, 120, 106, 98], BY = 114;
    const ground = P.line(-168, BY, 168, BY), top = XS.map((x, i) => [x, BY - HG[i] - 20 - (i === 2 || i === 3 ? 8 : 0)]), arch = top.slice(1).map((q, i) => P.line(top[i][0], top[i][1], q[0], q[1]));
    return {
      paths: [{ p: ground, w: 1.2, c: 3 }].concat(arch.map(p => ({ p, w: 0.8 })), XS.map((x, i) => ({ p: P.line(x, BY - 4, x, BY - HG[i] - 6), w: 1.1, sg: 13, b: 0.5, c: 0 })), top.map(q => ({ p: P.star4(q[0], q[1], 9, 7, 0.2), w: 1.6, c: 3 }))),
      keys: top.map(q => [q[0], q[1], 0.85]),
      tint: [0.74, 0.6, 1], imgs() { return KEYS.map(k => img(trUrl(k), 0)); },
      draw(g, u, m) {
        const on = m ? 1 : eo(seg(u, 0, 0.5)), lw = m ? 1 / MINI.s * 0.2 : 1, I = this.imgs();
        LN(g, ground, 0, on, 1.4 * lw, GOLD, 0.8, m ? 0 : 1); arch.forEach((p, i) => LN(g, p, 0, m ? 1 : eo(seg(u, 0.5 + i * 0.26, 0.8 + i * 0.26)), 1 * lw, STAR, 0.5));
        /* ytterst først, så de to i midten står foran */
        [0, 5, 1, 4, 2, 3].forEach(i => { const t0 = 0.3 + i * 0.27, k = m ? 1 : eo(seg(u, t0, t0 + 0.45)), x = XS[i], y = BY + (1 - k) * 14;
          if (!m) GLOW(g, x, BY - HG[i] * 0.5, HG[i] * 0.62, '150,130,255', 0.1 * k);
          if (!drawSil(g, I[i], x, y, HG[i], k, { px: 1, rim: '#d9d2ff', rimA: 0.8, d: m ? 2.6 : 1.3, flip: i > 2 })) figure(g, x, y, HG[i], i, k);
          const q = top[i]; FILL(g, P.star4(q[0], q[1], 9 * back(c01(k)), 7 * back(c01(k)), 0.2), GOLD, k); if (!m) GLOW(g, q[0], q[1], 22, '255,210,130', 0.3 * k + 0.5 * hit(u, t0 + 0.1, 0.5)); });
      }
    };
  })());
  /* 6. Én stor silhuett (de nye introene): noe enormt reiser seg ut av mørket og dekker stjernene, og et øye åpner seg. Ingen navn. Tegningen hentes fra det
     åpne arkivet, som bildene ellers i appen. Kommer den ikke, brukes den kodetegnede reserven (hode og skuldre med horn). */
  PICS.push((() => {
    const col = [].concat(P.line(-250, 460), P.cub(-250, 460, -244, 250, -210, 160, -150, 132).slice(1), P.cub(-150, 132, -100, 120, -84, 100, -80, 58).slice(1), P.cub(-80, 58, -92, 10, -128, -60, -134, -150).slice(1), P.cub(-134, -150, -104, -96, -74, -66, -50, -56).slice(1),
      P.cub(-50, -56, -30, -84, -12, -96, 0, -118).slice(1), P.cub(0, -118, 12, -96, 30, -84, 50, -56).slice(1), P.cub(50, -56, 76, -70, 112, -104, 146, -166).slice(1), P.cub(146, -166, 136, -64, 96, 8, 82, 58).slice(1),
      P.cub(82, 58, 86, 100, 104, 122, 156, 134).slice(1), P.cub(156, 134, 214, 162, 246, 250, 252, 460).slice(1));
    const eyes = [[-34, -4, 27, 1], [34, -4, 27, 0]], ART = 487, EYE = [0.437, 0.2], ETILT = -0.12, ESEP = 11.5, WD = 520, TOP = -206;
    /* Et øye: smalt og skarpt, rødt, med en svak glød. To buer som møtes i spisse hjørner; det øvre lokket er nesten rett (blikket er strengt), og det
       indre hjørnet står lavest. k åpner øyet fra en strek. fl speiler det (venstre øye). Ingen lys kjerne og ingen ring. */
    function slit(g, x, y, L, rot, fl, k, pl, gl) {
      if (k <= 0) return; const h = L * 0.3 * (0.12 + 0.88 * k), a = c01(k * 1.6) * GA, sl = 0.4;
      if (gl) GLOW(g, x, y, L * 1.15, '255,44,30', gl * k * (0.8 + 0.2 * pl));
      g.save(); g.translate(x, y); g.rotate(rot); if (fl) g.scale(-1, 1); g.rotate(-sl); g.globalAlpha = c01(a);
      const gr = g.createLinearGradient(-L / 2, 0, L / 2, 0); gr.addColorStop(0, '#ff5a3a'); gr.addColorStop(0.45, '#ff2a1f'); gr.addColorStop(1, '#c80f1c');
      g.beginPath(); g.moveTo(-L / 2, 0); g.quadraticCurveTo(-L * 0.02, -h * 0.42, L / 2, -h * 0.1); g.quadraticCurveTo(L * 0.1, h * 1.2, -L / 2, 0); g.closePath(); g.fillStyle = gr; g.fill();
      g.restore(); g.globalAlpha = 1;
    }
    /* TRE VARIANTER AV ØYNENE (Jazz 15.12: «Øynene til giratina føler fortsatt ikke helt rett»), valgt med ?oye=a|b|c til han har bestemt seg. Plassene og formen er
       målt på modellen i pakken (dev/steg7/v2/intro/ref487.js), tegnet fra samme vinkel som silhuetten: hodet er vridd, så det nære øyet (IR) er en rund iris
       som krona dekker halve av, i en svart åpning under brynet, og det fjerne øyet står FAR bortenfor nesa og er egentlig skjult.
       a: tro mot modellen (rød iris, mørk pupill, krona svakt opplyst) · b: to små røde lyspunkter som tennes langsomt · c: ingen øyne, rødt skjær bak. */
    const IR = [209.7, 94.8], IRR = 4.5, BROW = -27 * PI / 180, FAR = [-21.2, -1];
    let lit = null;
    /* a: tegningens egne farger rundt øyet, dempet og tonet ut, så krona, nesa og den svarte åpningen under brynet kommer svakt fram av mørket. */
    function headLight(o) {
      if (lit) return lit; const R = 64, k = 4, c = document.createElement('canvas'); c.width = c.height = R * 2 * k; const x = c.getContext('2d'), w = o.im.naturalWidth * k, h = o.im.naturalHeight * k, ox = (R - IR[0]) * k, oy = (R - IR[1]) * k, put = () => x.drawImage(o.im, ox, oy, w, h);
      x.imageSmoothingQuality = 'high'; put(); x.globalCompositeOperation = 'multiply'; x.fillStyle = '#85694c'; x.fillRect(0, 0, c.width, c.height);
      let gr = x.createRadialGradient(R * k, R * k, 0, R * k, R * k, 30 * k); gr.addColorStop(0, 'rgba(255,60,36,.3)'); gr.addColorStop(0.5, 'rgba(255,60,36,.1)'); gr.addColorStop(1, 'rgba(255,60,36,0)'); x.globalCompositeOperation = 'overlay'; x.fillStyle = gr; x.fillRect(0, 0, c.width, c.height);
      x.globalCompositeOperation = 'destination-in'; put(); gr = x.createRadialGradient((R - 4) * k, (R - 11) * k, 2 * k, (R - 4) * k, (R - 11) * k, 52 * k); for (const [q, a] of [[0, 1], [0.2, 0.9], [0.4, 0.62], [0.6, 0.32], [0.8, 0.1], [1, 0]]) gr.addColorStop(q, `rgba(0,0,0,${a})`); x.fillStyle = gr; x.fillRect(0, 0, c.width, c.height);
      return (lit = { c, R });
    }
    /* Irisen: en rød skive med mørk pupill, kuttet av brynet (krona ligger over den øvre delen). k løfter lokket. */
    function iris(g, x, y, r, brow, k, pl) {
      if (k <= 0) return; GLOW(g, x, y + r * 0.3, r * 4, '255,44,30', 0.22 * k * (0.82 + 0.18 * pl));
      g.save(); g.globalAlpha = c01(k * 1.5 * GA); g.translate(x, y); g.rotate(brow); g.beginPath(); g.rect(-r * 3, -r * 0.3, r * 6, r * (0.06 + 1.5 * k)); g.clip(); g.rotate(-brow);
      const gr = g.createRadialGradient(-r * 0.05, r * 0.5, r * 0.1, 0, 0, r); gr.addColorStop(0, '#ff8468'); gr.addColorStop(0.42, '#f0342a'); gr.addColorStop(0.8, '#c41620'); gr.addColorStop(1, '#7a0c16');
      g.beginPath(); g.arc(0, 0, r, 0, TAU); g.fillStyle = gr; g.fill(); g.beginPath(); g.ellipse(-r * 0.04, -r * 0.2, r * 0.36, r * 0.4, 0, 0, TAU); g.fillStyle = '#12030a'; g.fill();
      g.restore(); g.globalAlpha = 1;
    }
    /* Et lyspunkt: mykt hele veien ut, ingen kant og ingen ring. */
    function ember(g, x, y, r, a) { if (a <= 0) return; GLOW(g, x, y, r * 8, '255,40,28', 0.3 * a); GLOW(g, x, y, r * 2.6, '255,48,32', 0.9 * a); DOT(g, x, y, r, '#ff4a34', a); DOT(g, x, y, r * 0.5, '#ff9c84', a * 0.9); }
    const baked = {}; let edges;
    const art = () => img(artUrl(ART), 1), rise = u => (1 - eo(seg(u, -0.9, 3.0))) * 118;
    /* Silhuetten bakes én gang: kanten av stjernelys og den mørke formen i ett bilde, tonet ut nedover (den reiser seg ut av mørket). */
    function bake(o, red) {
      const bk = red ? 'r' : 'b'; if (baked[bk]) return baked[bk]; const b = box(o), k = 2, w = b[2] * k, h = b[3] * k, c = document.createElement('canvas'); c.width = w + 12; c.height = h + 12; const x = c.getContext('2d'), rim = sil(o, red ? '#d08486' : '#b9c6ff'), dark = sil(o, INK);
      x.globalAlpha = 0.55; for (let i = 0; i < 10; i++) { const an = i / 10 * TAU; x.drawImage(rim, b[0], b[1], b[2], b[3], 6 + cos(an) * 2.8, 6 + sin(an) * 2.8, w, h); } x.globalAlpha = 1; x.drawImage(dark, b[0], b[1], b[2], b[3], 6, 6, w, h);
      const gr = x.createLinearGradient(0, h * 0.46, 0, h * 0.84); gr.addColorStop(0, 'rgba(0,0,0,1)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); x.globalCompositeOperation = 'destination-in'; x.fillStyle = gr; x.fillRect(0, 0, c.width, c.height);
      return (baked[bk] = { c, b, k });
    }
    return {
      /* Bakes mens åpningen går (kalt fra preload), så det ikke blir et hakk idet figuren reiser seg. Gir true når det er gjort. */
      prep() { const o = art(); if (o.ok !== 1) return false; bake(o, false); if (EYEV === 'c') bake(o, true); if (EYEV === 'a') headLight(o); return true; },
      big: 1, rise, paths: [{ p: P.arc(0, 40, 240, PI * 1.13, PI * 1.87), w: 1, sg: 6, c: 0, b: 0.45 }], keys: [], tint: [1, 0.4, 0.3],
      /* Kanten av figuren som punkter [x, y, styrke], når tegningen er kommet: stjernestøvet legger seg langs den. */
      edge() {
        const o = art(); if (o.ok !== 1) return null; if (edges !== undefined) return edges; edges = null;
        try { const w = o.im.naturalWidth, h = o.im.naturalHeight, c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); x.drawImage(o.im, 0, 0); const d = x.getImageData(0, 0, w, h).data, b = box(o), sc = WD / b[2], pts = [];
          const A = (px, py) => px < 0 || py < 0 || px >= w || py >= h ? 0 : d[(py * w + px) * 4 + 3];
          for (let py = 0; py < h; py++) for (let px = 0; px < w; px++) if (A(px, py) > 128 && (A(px - 1, py) <= 128 || A(px + 1, py) <= 128 || A(px, py - 1) <= 128 || A(px, py + 1) <= 128)) { const fy = (py - b[1]) / b[3]; if (fy < 0.78) pts.push([-WD / 2 + (px - b[0]) * sc, TOP + (py - b[1]) * sc, 1 - seg(fy, 0.46, 0.78)]); }
          edges = pts; } catch (_) {}
        return edges;
      },
      draw(g, u, m) {
        const o = art(), on = m ? 1 : seg(u, -0.75, 0.4);
        if (o.ok === 1) {
          const B = bake(o, EYEV === 'c' && !m), sc = WD / (B.b[2] * B.k), w = B.c.width * sc, h = B.c.height * sc;
          if (m) { const s2 = 330 / w; g.globalAlpha = c01(GA); g.drawImage(B.c, -165, -150, 330, h * s2); g.globalAlpha = 1; return; }
          const x0 = -w / 2, y0 = TOP - 6 * sc + rise(u), pl0 = 0.5 + 0.5 * sin(u * 2.2);
          if (EYEV === 'c') { const kc = io(seg(u, 0.6, 3.2)) * on, yh = TOP + 70 + rise(u); g.globalCompositeOperation = 'lighter'; GLOW(g, -10, yh + 20, 340, '170,18,40', 0.26 * kc * (0.92 + 0.08 * pl0)); GLOW(g, -6, yh - 24, 170, '214,40,36', 0.13 * kc); g.globalCompositeOperation = 'source-over'; }
          g.globalAlpha = c01(on * GA); g.drawImage(B.c, x0, y0, w, h); g.globalAlpha = 1;
          if (EYEV) {
            const nx = x0 + (6 + (IR[0] - B.b[0]) * B.k) * sc, ny = y0 + (6 + (IR[1] - B.b[1]) * B.k) * sc, sn = sc * B.k;
            if (EYEV === 'a') { const k = io(seg(u, 1.4, 2.7)), HL = headLight(o); g.globalAlpha = c01(io(seg(u, 1.0, 2.8)) * GA * 0.8); g.drawImage(HL.c, nx - HL.R * sn, ny - HL.R * sn, HL.R * 2 * sn, HL.R * 2 * sn); g.globalAlpha = 1; iris(g, nx, ny, IRR, BROW, k, pl0); }
            else if (EYEV === 'b') { const k = eo(seg(u, 1.2, 3.6)), a = k * k * (0.86 + 0.14 * pl0); ember(g, nx, ny, 1.9, a); ember(g, nx + FAR[0], ny + FAR[1], 1.6, a * 0.85); }
            return;
          }
          /* Øynene står midt i hodet på silhuetten, like under kronen, og følger hodets helning. */
          const ex = x0 + (6 + (EYE[0] * o.im.naturalWidth - B.b[0]) * B.k) * sc, ey = y0 + (6 + (EYE[1] * o.im.naturalHeight - B.b[1]) * B.k) * sc, k = io(seg(u, 1.5, 2.6)), pl = 0.5 + 0.5 * sin(u * 2.2), cx = cos(ETILT) * ESEP, cy = sin(ETILT) * ESEP;
          slit(g, ex + cx, ey + cy, 16, ETILT, 0, k, pl, 0.26); slit(g, ex - cx, ey - cy, 16, ETILT, 1, k, pl, 0.26);
          return;
        }
        const lw = m ? 1 / MINI.s * 0.2 : 1;
        g.save(); if (m) { g.beginPath(); g.rect(-170, -175, 340, 330); g.clip(); g.scale(0.62, 0.62); } else g.translate(0, rise(u));
        const pl0 = m ? 0 : 0.5 + 0.5 * sin(u * 2.2), kc = EYEV === 'c' && !m ? io(seg(u, 0.6, 3.2)) * on : 0;
        if (kc > 0) { g.globalCompositeOperation = 'lighter'; GLOW(g, 0, -20, 340, '170,18,40', 0.26 * kc * (0.92 + 0.08 * pl0)); GLOW(g, 0, -60, 170, '214,40,36', 0.13 * kc); g.globalCompositeOperation = 'source-over'; }
        FILL(g, col, INK, on); LN(g, col, 0, 1, 1.4 * lw, kc > 0 ? '#d08486' : '#aab6f0', 0.5 * on, m ? 0 : 0.6);
        if (EYEV === 'a' && !m) {   /* hodet ser rett fram her, så begge irisene synes under hvert sitt bryn, og pannen tar et svakt lys */
          const kl = io(seg(u, 1.0, 2.8)), k = io(seg(u, 1.4, 2.7)); if (kl > 0) { g.save(); g.beginPath(); P.trace(g, col); g.clip(); GLOW(g, 0, -34, 92, '150,96,40', 0.42 * kl); g.restore(); }
          for (const q of [-1, 1]) { LN(g, P.line(q * 14, 1, q * 48, -15), 0, 1, 1.6, '#8a5a30', 0.55 * kl); iris(g, q * 31, -4, 6.5, -q * 25 * PI / 180, k, pl0); }
        } else if (EYEV === 'b' && !m) { const k = eo(seg(u, 1.2, 3.6)), a = k * k * (0.86 + 0.14 * pl0); ember(g, -30, -4, 2.1, a); ember(g, 30, -4, 2.1, a); }
        else if (!EYEV) eyes.forEach(e => slit(g, e[0], e[1], e[2], 0, e[3], m ? 1 : io(seg(u, 1.5, 2.6)), m ? 0 : 0.5 + 0.5 * sin(u * 2.2), m ? 0 : 0.26));
        g.restore();
      }
    };
  })());

  /* ================= STJERNESTØVET =================
     N korn som hele tiden er et sted: hjemme i stjernefeltet, langs banene i et bilde, i ringen, i logoen, langs stien eller langs grafen. En form gir
     hvert korn en plass, en størrelse, en lysstyrke og en farge. Mellom to former flyr hvert korn i en svak bue, med sin egen forsinkelse, og lander på
     tidspunktet overgangen sier (akkorden). Alt regnes fra tiden, så det er ingen tilstand å holde orden på. */
  const N = 4200, KEYN = 48, NP = N + KEYN;
  const PAL = [[0.80, 0.86, 1.0], [1.0, 0.97, 0.94], [1.0, 0.84, 0.62], [1.0, 0.78, 0.42], [0.62, 0.84, 1.0], [1.0, 0.62, 0.32]];
  const pbuf = new Float32Array(NP * 7);
  const mkF = () => ({ x: new Float32Array(N), y: new Float32Array(N), z: new Float32Array(N), s: new Float32Array(N), b: new Float32Array(N), c: new Uint8Array(N) });
  const SA = mkF(), SB = mkF();
  /* Legger korn langs banene (jevnt etter lengden, litt spredt på tvers) og en svak dis rundt. Resten blir hjemme, dempet. */
  function shape(home, paths, ox, oy, sc, o) {
    o = o || {}; const f = mkF(), segs = []; let tot = 0;
    paths.forEach(q => { const w = q.w || 1; for (let i = 1; i < q.p.length; i++) { const a = q.p[i - 1], b = q.p[i], L = hypot(b[0] - a[0], b[1] - a[1]) * w; if (L <= 0) continue; segs.push([a[0], a[1], b[0], b[1], tot, tot + L, q.c == null ? 1 : q.c, q.b || 1, q.sg || 0.9]); tot += L; } });
    const M = segs.length ? min(N - 300, Math.round((o.m || 1) * min(2600, 420 + tot * sc * 1.9))) : 0, Hn = segs.length ? min(N - M, o.halo == null ? 620 : o.halo) : 0, dim = o.dim == null ? 0.6 : o.dim;
    const find = s => { let lo = 0, hi = segs.length - 1; while (lo < hi) { const md = (lo + hi) >> 1; if (segs[md][5] < s) lo = md + 1; else hi = md; } return segs[lo]; };
    for (let i = 0; i < N; i++) {
      if (i < M + Hn) {
        const halo = i >= M, s = (halo ? rnd(i, 31) : (i + rnd(i, 32)) / M) * tot, q = find(s), k = c01((s - q[4]) / (q[5] - q[4])), dx = q[2] - q[0], dy = q[3] - q[1], L = hypot(dx, dy) || 1, off = gauss(i, 33) * (halo ? q[8] * 9 + 5 : q[8]);
        f.x[i] = ox + (mix(q[0], q[2], k) - dy / L * off) * sc; f.y[i] = oy + (mix(q[1], q[3], k) + dx / L * off) * sc; f.z[i] = gauss(i, 34) * (halo ? 36 : 10);
        f.s[i] = halo ? 1.1 + rnd(i, 35) : 1.15 + 1.6 * Math.pow(rnd(i, 35), 3); f.b[i] = (halo ? 0.06 + 0.12 * rnd(i, 36) : 0.24 + 0.76 * Math.pow(rnd(i, 36), 1.7)) * q[7]; f.c[i] = halo ? (rnd(i, 37) < 0.5 ? 0 : 1) : q[6];
      } else { f.x[i] = home.x[i]; f.y[i] = home.y[i]; f.z[i] = home.z[i]; f.s[i] = home.s[i]; f.b[i] = home.b[i] * dim; f.c[i] = home.c[i]; }
    }
    f.M = M + Hn; return f;
  }
  /* Korn langs kanten av en figur (punkter [x, y, styrke]) og en svak dis rundt. */
  function edgeForm(home, pts, oy) {
    const f = mkF(), n = pts.length, M = 2300, Hn = 800;
    for (let i = 0; i < N; i++) {
      if (i < M + Hn) { const e = pts[(i * 7919) % n], halo = i >= M, j = halo ? 13 : 1.1; f.x[i] = e[0] + gauss(i, 33) * j; f.y[i] = oy + e[1] + gauss(i, 34) * j; f.z[i] = gauss(i, 38) * (halo ? 30 : 8); f.s[i] = halo ? 1.1 + rnd(i, 35) : 1.15 + 1.6 * Math.pow(rnd(i, 35), 3);
        f.b[i] = (halo ? 0.05 + 0.1 * rnd(i, 36) : 0.2 + 0.7 * Math.pow(rnd(i, 36), 1.7)) * e[2]; f.c[i] = rnd(i, 37) < 0.16 ? 5 : 0; }
      else { f.x[i] = home.x[i]; f.y[i] = home.y[i]; f.z[i] = home.z[i]; f.s[i] = home.s[i]; f.b[i] = home.b[i] * 0.6; f.c[i] = home.c[i]; }
    }
    f.M = M + Hn; return f;
  }
  /* En bane som oppslagstabell med jevne steg: plass og retning på tvers for en andel av lengden. */
  function lut(p, n) { n = n || 200; const o = new Float32Array((n + 1) * 4), L = P.len(p); let j = 1, s0 = 0; for (let i = 0; i <= n; i++) { const s = i / n * L; let d = hypot(p[j][0] - p[j - 1][0], p[j][1] - p[j - 1][1]); while (s0 + d < s && j < p.length - 1) { s0 += d; j++; d = hypot(p[j][0] - p[j - 1][0], p[j][1] - p[j - 1][1]); }
    const k = d ? c01((s - s0) / d) : 0, dx = p[j][0] - p[j - 1][0], dy = p[j][1] - p[j - 1][1], q = hypot(dx, dy) || 1; o[i * 4] = mix(p[j - 1][0], p[j][0], k); o[i * 4 + 1] = mix(p[j - 1][1], p[j][1], k); o[i * 4 + 2] = -dy / q; o[i * 4 + 3] = dx / q; } o.n = n; return o; }
  /* Stien i «your semester»: en myk kurve gjennom de tre stoppene (timene, nivået og laget). */
  function journey() {
    const pts = [[-176, 344], [-88, 204], [84, 40], [-78, -122], [30, -250]].map(q => [q[0], q[1] * KY]), o = [];
    for (let i = 0; i < pts.length - 1; i++) { const p0 = pts[max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[min(pts.length - 1, i + 2)];
      for (let j = (i ? 1 : 0); j <= 24; j++) { const k = j / 24, k2 = k * k, k3 = k2 * k; o.push([0.5 * (2 * p1[0] + (-p0[0] + p2[0]) * k + (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * k2 + (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * k3), 0.5 * (2 * p1[1] + (-p0[1] + p2[1]) * k + (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * k2 + (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * k3)]); } }
    const L = P.len(o), nodeK = []; let s = 0, n = 1; for (let i = 1; i < o.length && n < 4; i++) { s += hypot(o[i][0] - o[i - 1][0], o[i][1] - o[i - 1][1]); if (i === n * 24) { nodeK.push(s / L); n++; } }
    return { p: o, nodes: pts.slice(1, 4), nodeK, lut: lut(o, 240) };
  }
  /* Grafen: tiden bortover (uten enhet: 1 = der en vanlig ny start er tilbake), og hvor langt du er kommet oppover, der 1 = der du står i dag.
     Skalaen er den samme for alle, så fem stjerner gir en brattere gullinje på skjermen enn to. */
  function graphGeo() {
    const x0 = -150, x1 = 150, y0 = 24 * KY, y1 = -308 * KY, DM = 1.72, vmax = DM * (1 + GSTEP * 5) * 1.03;
    return { x0, x1, y0, y1, DM, vmax, X: d => x0 + d / DM * (x1 - x0), Y: v => y0 + v / vmax * (y1 - y0), rowY: 106 * KY, rowX: k => (k - 2) * 52, btnY: 216 * KY, keepY: 294 * KY };
  }
  /* Hvor mange stjerner som er tent på tidspunktet t (et desimaltall mens en stjerne tennes: kurven bøyer seg med et lite sprett). */
  const starsAt = (t, flat) => { let s = 0; for (let k = 0; k < min(NG.stars, CUE.star.length); k++) s += t < CUE.star[k] ? 0 : (flat ? eo : back)(seg(t, CUE.star[k], CUE.star[k] + 0.55)); return s; };

  function build() {
    const fw = W / U / 2 + 26, fh = H / U / 2 + 26, home = mkF(), far = hypot(fw, fh), ord = new Float32Array(N), SEED = [0, -66 * KY];
    for (let i = 0; i < N; i++) { home.x[i] = (rnd(i, 21) * 2 - 1) * fw; home.y[i] = (rnd(i, 22) * 2 - 1) * fh; home.z[i] = rnd(i, 23) * 520 - 60; home.s[i] = 1.1 + 1.7 * Math.pow(rnd(i, 24), 3); home.b[i] = 0.03 + 0.44 * Math.pow(rnd(i, 25), 3.3); home.c[i] = rnd(i, 26) < 0.3 ? 0 : rnd(i, 26) < 0.88 ? 1 : 2; ord[i] = min(1, hypot(home.x[i] - SEED[0], home.y[i] - SEED[1]) / far * 1.05); }
    const forms = [home], py = PY();
    PICS.forEach(pc => forms.push(shape(home, pc.paths, 0, py, 1, { halo: pc.big ? 900 : 620, m: pc.big ? 1.25 : 1 })));
    /* 7 ringen og 8 merket lages for hvert bilde (de beveger seg); 9 ordmerket står stille */
    forms.push(null, null);
    const M0 = LOGO.mark(LOGO.SW), wp = [];
    LOGO.lay.forEach(q => { if (q.c === 'O') { wp.push({ p: P.tf(M0.arc, q.x, 0), w: 1.2, c: 1, b: 0.6 }, { p: P.tf(M0.star, q.x, 0), w: 1.6, c: 3, b: 0.8 }); } else LOGO.L[q.c].p.forEach(p => wp.push({ p: P.tf(p, q.x, 0), w: 1, c: 1, sg: 1.4, b: 0.6 })); });
    forms.push(shape(home, wp, -LOGO.W / 2 * WORDS, WORDY() - 50 * WORDS, WORDS, { halo: 520, dim: 0.75 }));
    forms.push(null, null);
    const TR = [];
    CUE.pic.forEach((t, k) => TR.push({ a: k, b: k + 1, t1: t + 0.05, dur: 1.0, lag: 0.3, arc: 0.24 }));
    TR.push({ a: 6, b: 7, t1: CUE.gather + 1.3, dur: 1.1, lag: 0.5, arc: 0.3 }, { a: 7, b: 8, t1: CUE.logo + 0.3, dur: 0.3, lag: 0.08, arc: 0.04 }, { a: 8, b: 9, t1: CUE.logo + 3.3, dur: 1.0, lag: 0.5, arc: 0.22 });
    if (!ST.neu) TR.push({ a: 9, b: 10, t1: CUE.calm + 1.6, dur: 1.2, lag: 0.5, arc: 0.25 }, { a: 10, b: 11, t1: CUE.graph + 1.3, dur: 0.95, lag: 0.35, arc: 0.14 });
    TR.forEach(q => { q.t0 = q.t1 - q.lag - q.dur * 1.3; });
    const M = LOGO.mark(7.5), mc = MARKC(), big = p => P.tf(p, mc[0] - 50 * MARKS, mc[1] - 50 * MARKS, MARKS);
    built = { home, ord, forms, TR, SEED, far, J: ST.neu ? null : journey(), G: ST.neu ? null : graphGeo(), markArc: lut(big(M.arc), 200), markStar: lut(big(M.star.concat([M.star[0]])), 120), mc };
  }
  /* Formene som beveger seg, regnet for tidspunktet t inn i o. */
  function evalForm(idx, t, o) {
    const B = built, hm = B.home;
    if (idx === 6) {       /* den store silhuetten: støvet langs kanten følger med mens den reiser seg */
      const f = B.forms[6], r = PICS[5].rise(t - CUE.pic[5]); if (r < 0.5) return f;
      if (!o.y6) o.y6 = new Float32Array(N); for (let i = 0; i < N; i++) o.y6[i] = f.y[i] + (i < f.M ? r : 0);
      return { x: f.x, y: o.y6, z: f.z, s: f.s, b: f.b, c: f.c };
    }
    if (idx !== 0 && B.forms[idx]) return B.forms[idx];
    if (idx === 0) {       /* hjemme: stjernene tennes utover fra den første */
      const ign = (t - CUE.chord) / 2.6; if (ign > 1.5) return hm;
      for (let i = 0; i < N; i++) { const dt = ign - B.ord[i]; o.b[i] = dt <= 0 ? 0 : hm.b[i] * c01(dt * 7) * (1 + 2.4 * Math.exp(-dt * 13)); }
      o.x = hm.x; o.y = hm.y; o.z = hm.z; o.s = hm.s; o.c = hm.c; return o;
    }
    if (o.x === hm.x) { o.x = new Float32Array(N); o.y = new Float32Array(N); o.z = new Float32Array(N); o.s = new Float32Array(N); o.c = new Uint8Array(N); }
    const X = o.x, Y = o.y, Z = o.z, Sz = o.s, Br = o.b, Co = o.c, rest = (i, d) => { X[i] = hm.x[i]; Y[i] = hm.y[i]; Z[i] = hm.z[i]; Sz[i] = hm.s[i]; Br[i] = hm.b[i] * d; Co[i] = hm.c[i]; };
    if (idx === 7) {       /* ringen: seks haler som blir til én ring, fortere og fortere, og litt mørkere rett før slaget */
      const v = t - CUE.gather, G = CUE.logo - CUE.gather, Rr = ORB(v), Om = OMEGA(max(0, v)), sp = 0.1 + 0.95 * seg(v, 0.5, G - 0.6), up = 0.45 + 0.55 * seg(v, 0.4, G - 1), dip = 1 - 0.5 * seg(v, G - 0.5, G - 0.06), mc = B.mc;
      for (let i = 0; i < N; i++) {
        if (i >= 3300) { rest(i, 0.5 * dip); continue; }
        const lag = abs(gauss(i, 71)) * sp * 1.7 + 0.02, a = -PI / 2 + (i % 6) * PI / 3 + Om - lag, rr = Rr + gauss(i, 72) * (3 + 7 * rnd(i, 73));
        X[i] = mc[0] + cos(a) * rr; Y[i] = mc[1] + sin(a) * rr; Z[i] = gauss(i, 74) * 14; Sz[i] = 1.4 + 1.6 * Math.pow(rnd(i, 75), 2); Br[i] = (0.3 + 0.7 * rnd(i, 76)) * up * dip * Math.exp(-lag * 0.7); Co[i] = lag < 0.22 ? 3 : rnd(i, 77) < 0.5 ? 1 : 0;
      }
      return o;
    }
    if (idx === 8) {       /* merket: ringen, stjerna og en bølge av støv som slår utover. Hvert korn beholder vinkelen det hadde i ringen, så ingenting krysser skiva. */
      const w = t - CUE.logo, LA = B.markArc, LS = B.markStar, mc = B.mc, fl = (1 + 0.6 * hit(w, 0, 0.5)) * (0.55 + 0.45 * seg(w, 0, 0.5)), G = CUE.logo - CUE.gather, Om = OMEGA(G), R1 = 50 * MARKS - 7.5 * MARKS / 2;
      for (let i = 0; i < N; i++) {
        if (i >= 3300) { rest(i, 0.5); continue; }
        const an = -PI / 2 + (i % 6) * PI / 3 + Om - (abs(gauss(i, 71)) * 1.05 * 1.7 + 0.02);
        if (i < 1500) { let ph = (an + PI / 2) % TAU; if (ph < 0) ph += TAU; const off = gauss(i, 82) * 2.2; Z[i] = gauss(i, 83) * 8; Sz[i] = 1.2 + 1.6 * Math.pow(rnd(i, 84), 3); Co[i] = 1;
          if (ph <= PI * 1.5) { const j = min(LA.n, floor(ph / (PI * 1.5) * LA.n)) * 4; X[i] = LA[j] + LA[j + 2] * off; Y[i] = LA[j + 1] + LA[j + 3] * off; Br[i] = (0.25 + 0.75 * Math.pow(rnd(i, 85), 1.7)) * fl; }
          else { X[i] = mc[0] + cos(an) * (R1 + off); Y[i] = mc[1] + sin(an) * (R1 + off); Br[i] = 0.1 + 0.12 * rnd(i, 85); } }
        else if (i < 2100) { const k = (i - 1500 + rnd(i, 81)) / 600, j = min(LS.n, floor(k * LS.n)) * 4, off = gauss(i, 82) * 1.6, g = c01(w * 3.2 + 0.05); X[i] = mix(mc[0], LS[j] + LS[j + 2] * off, back(g)); Y[i] = mix(mc[1], LS[j + 1] + LS[j + 3] * off, back(g)); Z[i] = gauss(i, 83) * 6; Sz[i] = 1.2 + 1.5 * Math.pow(rnd(i, 84), 2); Br[i] = (0.4 + 0.6 * rnd(i, 85)) * fl; Co[i] = 3; }
        else { const q = rnd(i, 87), rr = R1 + (24 + 560 * q) * eo(seg(w, 0, 1.2 + 1.3 * q)); X[i] = mc[0] + cos(an) * rr; Y[i] = mc[1] + sin(an) * rr; Z[i] = gauss(i, 83) * 30 - 200 * seg(w, 0, 2); Sz[i] = 1.3 + 2 * Math.pow(rnd(i, 84), 2); Br[i] = (0.35 + 0.65 * rnd(i, 85)) * (1 - seg(w, 0.4 + q * 0.6, 1.5 + q * 1.0)) * 1.25; Co[i] = rnd(i, 88) < 0.45 ? 3 : 1; }
      }
      return o;
    }
    if (idx === 10) {      /* stien: støvet renner oppover langs den, og en krans rundt hvert stopp */
      const J = B.J, Lu = J.lut, pd = pathK(t), c = t - CUE.calm;
      for (let i = 0; i < N; i++) {
        if (i < 2300) { const s = ((rnd(i, 91) + c * (0.03 + 0.03 * rnd(i, 92))) % 1) * pd, j = min(Lu.n, floor(s * Lu.n)) * 4, off = gauss(i, 93) * (1.5 + 9 * Math.pow(rnd(i, 94), 2.5)); X[i] = Lu[j] + Lu[j + 2] * off; Y[i] = Lu[j + 1] + Lu[j + 3] * off; Z[i] = gauss(i, 95) * 14; Sz[i] = 1.3 + 1.5 * Math.pow(rnd(i, 96), 2); Br[i] = (0.25 + 0.6 * rnd(i, 97)) * c01(pd * 6) * c01(s / max(0.001, pd) * 14) * c01((1 - s / max(0.001, pd)) * 14); Co[i] = rnd(i, 98) < 0.4 ? 3 : 1; }
        else if (i < 3200) { const k = i % 3, n = J.nodes[k], on = seg(t, CUE.node[k] - 0.05, CUE.node[k] + 0.4), a = rnd(i, 91) * TAU + c * (0.35 + 0.3 * rnd(i, 92)) * (k % 2 ? 1 : -1), rr = (24 + gauss(i, 93) * 3.5) * (0.3 + 0.7 * eo(on)) + 26 * hit(t, CUE.node[k], 0.7) * rnd(i, 94); X[i] = n[0] + cos(a) * rr; Y[i] = n[1] + sin(a) * rr; Z[i] = gauss(i, 95) * 8; Sz[i] = 1.3 + 1.3 * rnd(i, 96); Br[i] = (0.3 + 0.6 * rnd(i, 97)) * on; Co[i] = 3; }
        else rest(i, 0.6);
      }
      return o;
    }
    if (idx === 11) {      /* grafen: gullstøv renner langs gullinja, litt langs den hvite, en krans rundt hver tente stjerne og et slør rundt gullknappen */
      const G = B.G, q = t - CUE.graph, se = starsAt(t), dN = crossAt(se), dEnd = min(G.DM, G.vmax * dN), gon = seg(t, CUE.star[0] - 1.05, CUE.star[0] - 0.3), won = seg(t, CUE.white, CUE.white + 1.2), wEnd = min(G.DM, G.vmax), ch = seg(t, CUE.choice, CUE.choice + 0.8);
      for (let i = 0; i < N; i++) {
        if (i < 1500) { const s = (rnd(i, 101) + q * (0.04 + 0.05 * rnd(i, 102))) % 1, d = s * dEnd * gon, off = gauss(i, 103) * (1.2 + 6 * Math.pow(rnd(i, 104), 2.5)), nx = (G.Y(1 / dN) - G.Y(0)), ny = -(G.X(1) - G.X(0)), nl = hypot(nx, ny) || 1; X[i] = G.X(d) + nx / nl * off; Y[i] = G.Y(d / dN) + ny / nl * off; Z[i] = gauss(i, 105) * 10; Sz[i] = 1.3 + 1.6 * Math.pow(rnd(i, 106), 2); Br[i] = (0.3 + 0.7 * rnd(i, 107)) * gon * c01(s * 12) * c01((1 - s) * 12); Co[i] = 3; }
        else if (i < 1900) { const s = (rnd(i, 101) + q * 0.03) % 1, d = s * wEnd * won, off = gauss(i, 103) * 2.2; X[i] = G.X(d) + off * 0.5; Y[i] = G.Y(d) + off; Z[i] = gauss(i, 105) * 10; Sz[i] = 1.2 + rnd(i, 106); Br[i] = (0.12 + 0.25 * rnd(i, 107)) * won * c01(s * 12) * c01((1 - s) * 12); Co[i] = 0; }
        else if (i < 2500) { const k = i % 5, lit = k < NG.stars ? seg(t, CUE.star[k], CUE.star[k] + 0.3) : 0, a = rnd(i, 101) * TAU + q * (0.5 + 0.4 * rnd(i, 102)), rr = (15 + gauss(i, 103) * 3) * eo(lit) + 30 * hit(t, CUE.star[k], 0.8) * rnd(i, 104), yy = mix(G.rowY, G.btnY, io(ch)); X[i] = G.rowX(k) + cos(a) * rr; Y[i] = yy + sin(a) * rr; Z[i] = gauss(i, 105) * 6; Sz[i] = 1.2 + 1.2 * rnd(i, 106); Br[i] = (0.2 + 0.5 * rnd(i, 107)) * lit * (1 - 0.8 * ch); Co[i] = 3; }
        else if (i < 3100) { const a = rnd(i, 101) * TAU + q * (0.12 + 0.1 * rnd(i, 102)), ex = 1 + gauss(i, 103) * 0.07; X[i] = cos(a) * 162 * ex; Y[i] = G.btnY + sin(a) * 44 * ex; Z[i] = gauss(i, 105) * 12; Sz[i] = 1.2 + 1.4 * rnd(i, 106); Br[i] = (0.15 + 0.4 * rnd(i, 107)) * ch; Co[i] = 3; if (ch <= 0) { X[i] = hm.x[i]; Y[i] = hm.y[i]; Z[i] = hm.z[i]; Br[i] = hm.b[i] * 0.5; Co[i] = hm.c[i]; } }
        else rest(i, 0.5);
      }
      return o;
    }
    return hm;
  }
  /* Hvor langt stien er tegnet (0–1): lyset når hvert stopp akkurat på sitt slag. */
  function pathK(t) { const J = built.J, a = [[CUE.calm + 0.3, 0], [CUE.node[0], J.nodeK[0]], [CUE.node[1], J.nodeK[1]], [CUE.node[2], J.nodeK[2]], [CUE.node[2] + 1.3, 1]]; if (t <= a[0][0]) return 0; for (let i = 1; i < a.length; i++) if (t <= a[i][0]) return mix(a[i - 1][1], a[i][1], io(seg(t, a[i - 1][0], a[i][0]))); return 1; }

  /* Kameraet: en rolig drift hele veien, et lite pust på hver akkord, inn mot ringen før høydepunktet og et rykk framover idet logoen tennes. */
  const FOC = 900;
  function camAt(t) {
    /* bump: et mykt dytt som starter uten rykk (fart 0), topper etter tau sekunder og klinger ut */
    const bump = (x, tau) => x <= 0 ? 0 : (x / tau) * (x / tau) * Math.exp(2 * (1 - x / tau));
    let z = 44 * io(seg(t, CUE.chord, CUE.pic[0]));
    for (const p of CUE.pic) z += 10 * bump(t - p, 0.3);
    z += 34 * io(seg(t, CUE.gather, CUE.logo)) + 44 * bump(t - CUE.logo, 0.34) - 34 * io(seg(t, CUE.logo, CUE.logo + 4.5));
    return { x: 6 * sin(t * 0.19 + 1), y: 4 * sin(t * 0.14), z, yaw: 0.0021 * t + 0.03 * sin(t * 0.05), pit: 0.018 * sin(t * 0.07 + 2) };
  }
  /* Kloden: [toppen av randen (y), dekning, daggry]. Den stiger opp nedenfra mens stjernebildene samles, lyset slår over kanten idet stjerna tennes,
     og den blir liggende lavt i bildet under «your semester», grafen og valget (med gullet fra knappen som det varme lyset). */
  const PLR = 640, PLX = -36;
  function planetAt(t) {
    const w = t - CUE.logo, up = io(seg(t, CUE.gather + 0.6, CUE.logo + 0.4)), low = ST.neu ? 0 : io(seg(t, CUE.calm - 0.2, CUE.calm + 1.6));
    const top = (mix(520, 274, up) + 54 * low) * KY, a = seg(t, CUE.gather + 0.6, CUE.gather + 1.8) * (ST.neu ? 1 - seg(t, CUE.calm + 0.1, CUE.calm + 1.3) : 1);
    const sun = w < 0 ? 0.12 * up : 0.5 + 0.6 * Math.exp(-w * 0.55) - 0.2 * low;
    return [top, a, sun];
  }
  let keyN = 0, CAM = null, CK = 1;
  /* En klar stjerne (hjørnet i et stjernebilde, lyset på stien, glimtet i merket). Plassen er i bildets plan (z = 0). */
  function key(x, y, sz, a, c) { if (keyN >= KEYN || a <= 0.004) return; const o = (N + keyN++) * 7, p = PAL[c == null ? 1 : c]; pbuf[o] = (x - CAM.x) * CK; pbuf[o + 1] = (y - CAM.y) * CK; pbuf[o + 2] = sz * CK; pbuf[o + 3] = p[0]; pbuf[o + 4] = p[1]; pbuf[o + 5] = p[2]; pbuf[o + 6] = a; }
  let PLT = 9999, PLA = 0;
  function particles(t) {
    { const pl = planetAt(t); PLT = pl[0]; PLA = pl[1]; }
    const B = built, TR = B.TR; let j = -1; for (let i = 0; i < TR.length; i++) if (t >= TR[i].t0) j = i;
    const q = j < 0 ? null : TR[j], A = evalForm(q ? q.a : 0, t, SA), Bf = q ? evalForm(q.b, t, SB) : A, cam = CAM, same = !q || t >= q.t1;
    for (let i = 0; i < N; i++) {
      let x, y, z, s, b, c0, c1, k = 1;
      if (same) { const Fm = q ? Bf : A; x = Fm.x[i]; y = Fm.y[i]; z = Fm.z[i]; s = Fm.s[i]; b = Fm.b[i]; c0 = c1 = Fm.c[i]; }
      else {
        const d = q.dur * (0.7 + 0.6 * rnd(i, 40 + j)), st = q.t1 - q.lag * rnd(i, 60 + j) - d; k = c01((t - st) / d);
        if (k <= 0) { x = A.x[i]; y = A.y[i]; z = A.z[i]; s = A.s[i]; b = A.b[i]; c0 = c1 = A.c[i]; }
        else if (k >= 1) { x = Bf.x[i]; y = Bf.y[i]; z = Bf.z[i]; s = Bf.s[i]; b = Bf.b[i]; c0 = c1 = Bf.c[i]; }
        else { const e = io(k), dx = Bf.x[i] - A.x[i], dy = Bf.y[i] - A.y[i], bow = sin(e * PI) * q.arc * (rnd(i, 50 + j) < 0.5 ? -1 : 1) * (0.5 + rnd(i, 55 + j));
          x = A.x[i] + dx * e - dy * bow; y = A.y[i] + dy * e + dx * bow; z = mix(A.z[i], Bf.z[i], e) - 60 * sin(e * PI); s = mix(A.s[i], Bf.s[i], e) + 0.5 * sin(e * PI); b = mix(A.b[i], Bf.b[i], e) + 0.25 * sin(e * PI) * max(A.b[i], Bf.b[i]); c0 = A.c[i]; c1 = Bf.c[i]; k = e; }
      }
      const o = i * 7, dz = FOC + z - cam.z;
      if (PLA > 0.01 && y > PLT) { const dx = x - PLX, yl = PLT + PLR - sqrt(max(0, PLR * PLR - dx * dx)); if (y > yl + 3) b *= 1 - 0.9 * PLA; }
      if (dz < 60 || b <= 0.003) { pbuf[o + 6] = 0; pbuf[o + 2] = 0; continue; }
      const pr = FOC / dz, p0 = PAL[c0], tw = 0.8 + 0.2 * sin(t * (1.1 + rnd(i, 44) * 2.6) + i);
      pbuf[o] = (x - cam.x) * pr; pbuf[o + 1] = (y - cam.y) * pr; pbuf[o + 2] = min(9, s * pr) * 1.38;
      if (c0 === c1) { pbuf[o + 3] = p0[0]; pbuf[o + 4] = p0[1]; pbuf[o + 5] = p0[2]; } else { const p1 = PAL[c1]; pbuf[o + 3] = mix(p0[0], p1[0], k); pbuf[o + 4] = mix(p0[1], p1[1], k); pbuf[o + 5] = mix(p0[2], p1[2], k); }
      pbuf[o + 6] = min(1.3, b * tw);
    }
  }

  /* Tekstene på norsk (LNO i game.js): bare de som ikke finnes der fra før. */
  try { if (typeof LNO !== 'undefined') { const no = { 'A new semester': 'Et nytt semester', 'Your semester': 'Ditt semester', 'Start fresh': 'Start på nytt', 'Keep my team': 'Behold laget mitt', 'Start fresh?': 'Starte på nytt?', 'Back': 'Tilbake', 'Skip': 'Hopp over', 'Close': 'Lukk', 'Tap to begin': 'Trykk for å starte', 'The version 2 intro': 'Introen til versjon 2' }; for (const k in no) if (LNO[k] == null) LNO[k] = no[k]; } } catch (_) {}

  /* ================= SCENENE OPPÅ (2D) ================= */
  const T_ = (s, v) => typeof tl === 'function' ? tl(s, v) : (v ? s.replace(/\{(\w+)\}/g, (m, k) => v[k] != null ? v[k] : m) : s);
  const HM = m => typeof hm === 'function' ? hm(m) : (m >= 60 ? Math.floor(m / 60) + ' h' : Math.round(m) + ' min');
  function view(g) { g.setTransform(DPR * U * CK, 0, 0, DPR * U * CK, DPR * (W / 2 - CAM.x * CK * U), DPR * (H / 2 - CAM.y * CK * U)); }
  /* 1. Åpningen: én stjerne i mørket, så tennes feltet utover fra den på første akkord. «A new semester». */
  function ovOpen(g, t) {
    if (t > CUE.pic[0] + 1) return;
    const S0 = built.SEED, a0 = 0.45 * seg(t, 0.45, CUE.chord) + (t >= CUE.chord ? 0.55 : 0), out = 1 - seg(t, CUE.title[1] - 0.5, CUE.title[1] + 0.9), h = hit(t, CUE.chord, 1.3);
    key(S0[0], S0[1], 4 + 9 * a0 + 18 * h * h, a0 * out * (0.82 + 0.18 * sin(t * 1.7)), 1);
    SPARK(g, S0[0], S0[1], 7 + 9 * a0 + 46 * h * h, '#ffffff', (0.3 * a0 + 0.7 * h) * out);
    const wv = seg(t, CUE.chord, CUE.chord + 2.7); if (wv > 0 && wv < 1) { const rr = 8 + wv * built.far * 0.95, a = 0.05 * (1 - wv) * (1 - wv); for (let i = 0; i < 3; i++) LN(g, P.arc(S0[0], S0[1], rr - i * 9, 0, TAU), 0, 1, 10 + 16 * wv + i * 10, '#aebcff', a * (1 - i * 0.3)); }
    const ti = seg(t, CUE.title[0], CUE.title[0] + 1.7), to = 1 - seg(t, CUE.title[1] - 0.9, CUE.title[1]);
    if (ti > 0 && to > 0) txt(g, T_('A new semester').toUpperCase(), 0, S0[1] + 92, { size: 19, w: 300, tr: mix(0.8, 0.46, eo(ti)), a: to * c01(ti * 1.4), rev: ti * 1.15, rise: 5 });
  }
  /* 2 og 3a. De seks bildene: hvert kommer på sin akkord, viser det ene nye, krymper ned i rekka nederst, og til slutt løfter alle seg og går i ring. */
  function ovPics(g, t) {
    if (t < CUE.pic[0] - 1 || t > CUE.logo + 0.1) return;
    const v = t - CUE.gather, G = CUE.logo - CUE.gather, mc = built.mc, py = PY();
    if (v > 0) LN(g, P.arc(mc[0], mc[1], ORB(v), 0, TAU), 0, 1, 1, STAR, 0.16 * seg(v, 0.7, 2) * (1 - seg(v, G - 0.4, G)));
    { const sa = seg(t, CUE.pic[0] - 0.4, CUE.pic[0] + 0.6) * (1 - seg(v, -0.2, 0.5)); if (sa > 0) for (let k = 0; k < 6; k++) { const t1 = k < 5 ? CUE.pic[k + 1] : CUE.gather, fill = seg(t, t1 - 0.75, t1 - 0.5); LN(g, P.arc(MINI.x(k), MINI.y(), 4, 0, TAU), 0, 1, 1, STAR, 0.3 * sa * (1 - fill)); } }
    for (let k = 0; k < 6; k++) {
      const pc = PICS[k], t0 = CUE.pic[k], t1 = k < 5 ? CUE.pic[k + 1] : CUE.gather, D = t1 - t0, u = t - t0;
      if (u < (pc.big ? -0.95 : -0.05)) continue;
      const e = io(seg(u, D - 1.2, D - 0.55));
      if (e < 1) {
        g.save();
        if (pc.big) { g.translate(0, py + e * 160); GA = 1 - e; pc.draw(g, u, false, D); }
        else { const sc = mix(1, MINI.s, e); g.translate(mix(0, MINI.x(k), e), mix(py, MINI.y(), e)); g.scale(sc, sc); if (e > 0) { GA = 1 - e; pc.draw(g, u, false, D); GA = e; pc.draw(g, 99, true, D); } else pc.draw(g, u, false, D); }
        g.restore(); GA = 1;
        if (!pc.big && e < 0.4) pc.keys.forEach((q, i) => { const pop = back(seg(u, -0.1 + i * 0.03, 0.24 + i * 0.03)), a = c01(pop) * (1 - seg(u, D - 1.35, D - 1.05)); if (a <= 0) return; key(q[0], py + q[1], (5 + 7 * q[2]) * max(0.4, pop), a * (0.75 + 0.25 * sin(t * 2.3 + i * 1.9)), 1); SPARK(g, q[0], py + q[1], (7 + 9 * q[2]) * pop, '#ffffff', 0.6 * a); });
      }
      if (e >= 1 || (pc.big && e > 0)) {
        let x = MINI.x(k), y = MINI.y(), sc = MINI.s, a = pc.big ? e : 1;
        if (v > 0) { const m = io(seg(v, k * 0.06, 0.95 + k * 0.06)), an = -PI / 2 + k * PI / 3 + OMEGA(v), Rr = ORB(v); x = mix(x, mc[0] + cos(an) * Rr, m); y = mix(y, mc[1] + sin(an) * Rr, m); a *= 1 - seg(v, G - 1.9, G - 0.7); sc *= mix(1, 1.45, m); GLOW(g, x, y, 40 * m, '255,215,150', 0.2 * m * a); }
        if (a > 0.004) { g.save(); g.translate(x, y); g.scale(sc, sc); GA = a; pc.draw(g, 99, true, D); GA = 1; g.restore(); }
      }
    }
  }
  /* 3b. Høydepunktet: ringen står, stjerna tennes i midten, og merket blir O-en i ordet mens resten av bokstavene tegnes strek for strek. */
  const HEADY = () => -372 * KY, HEADS = 0.2;
  function logoPos(t) {
    const w = t - CUE.logo, mc = built.mc, hk = ST.neu ? 0 : io(seg(t, CUE.calm - 0.1, CUE.calm + 1.0)), toW = io(seg(w, 1.9, 3.0)), ws = mix(WORDS, HEADS, hk), wy = mix(WORDY(), HEADY(), hk);
    return { w, hk, toW, ws, wy, ms: mix(MARKS, ws, toW), mx: mix(mc[0], (LOGO.lay[1].x + 50 - LOGO.W / 2) * ws, toW), my: mix(mc[1], wy, toW), sw: mix(7.5, LOGO.SW, toW) };
  }
  function ovLogo(g, t) {
    const L = logoPos(t), w = L.w; if (w < -0.05) return;
    const A = ST.neu ? 1 - seg(t, CUE.calm + 0.2, CUE.calm + 1.3) : 1 - 0.18 * L.hk;
    logoDraw(g, { kind: 'mark', x: L.mx, y: L.my, s: L.ms, sw: L.sw, ring: eo(seg(w, -0.03, 0.34)), star: w <= 0 ? 0 : back(seg(w, 0, 0.36)), a: A });
    const ORD = [1, 0, 0, 1, 2, 3, 4, 5], ink = LOGO.lay.map((q, i) => eo(seg(w, 2.3 + ORD[i] * 0.14, 2.95 + ORD[i] * 0.14)));
    logoDraw(g, { kind: 'inline', noMark: 1, x: 0, y: L.wy, s: L.ws, ink, a: A });
    const va = seg(w, 3.7, 4.5) * (1 - seg(t, CUE.calm - 0.6, CUE.calm + (ST.neu ? 1.2 : 0)));
    if (va > 0) { const vy = L.wy + 50 * L.ws + 30, tw = txt(g, 'VERSION 2', 0, vy, { size: 12.5, w: 600, tr: 0.6, a: 0.85 * va, col: GOLD, rev: seg(w, 3.7, 4.7) * 1.2 });
      const hl = eo(seg(w, 4.0, 4.9)); LN(g, P.line(-tw / 2 - 14, vy, -tw / 2 - 14 - 44 * hl, vy), 0, 1, 1, GOLD, 0.45 * va); LN(g, P.line(tw / 2 + 14, vy, tw / 2 + 14 + 44 * hl, vy), 0, 1, 1, GOLD, 0.45 * va); }
    const sh = seg(w, 4.6, 5.7);   /* glansen som går over ordet én gang */
    if (sh > 0 && sh < 1) { const hw = LOGO.W / 2 * L.ws + 70, bx = mix(-hw, hw, io(sh)); g.save(); g.beginPath(); g.moveTo(bx - 30, L.wy - 44); g.lineTo(bx + 6, L.wy - 44); g.lineTo(bx + 30, L.wy + 44); g.lineTo(bx - 6, L.wy + 44); g.closePath(); g.clip();
      g.globalCompositeOperation = 'lighter'; logoDraw(g, { kind: 'inline', x: 0, y: L.wy, s: L.ws, a: 0.9 * sin(sh * PI), col: '#ffffff', gold: '#fff6d8', glow: 1.3, glowCol: 'rgba(255,255,255,.95)', glowR: 14 }); g.restore(); g.globalCompositeOperation = 'source-over'; }
  }
  /* Ett av spillerens egne bilder i en rute (eller en gyllen kule til det er lastet). */
  function sprite(g, o, x, y, sz, a) {
    if (a <= 0.004) return;
    if (o && o.ok === 1) { const b = box(o), sc = min(sz / b[2], sz / b[3]); g.save(); g.imageSmoothingEnabled = false; g.globalAlpha = c01(a * GA); g.drawImage(o.im, b[0], b[1], b[2], b[3], x - b[2] * sc / 2, y - b[3] * sc / 2, b[2] * sc, b[3] * sc); g.restore(); g.globalAlpha = 1; }
    else { GLOW(g, x, y, sz * 0.5, '255,210,130', 0.5 * a); DOT(g, x, y, sz * 0.16, GOLD, a); }
  }
  /* Flere tekstbiter på én linje, midtstilt: [[tekst, størrelse, vekt, farge], …]. */
  function row(g, parts, x, y, a, gap) {
    if (a <= 0.004) return; gap = gap == null ? 7 : gap; g.textBaseline = 'middle'; g.textAlign = 'left';
    const ws = parts.map(p => { g.font = `${p[2] || 400} ${p[1]}px ${FONT}`; return g.measureText(p[0]).width; }); let cx = x - (ws.reduce((q, w) => q + w, 0) + gap * (parts.length - 1)) / 2;
    parts.forEach((p, i) => { g.font = `${p[2] || 400} ${p[1]}px ${FONT}`; g.fillStyle = p[3] || '#f3f1f8'; g.globalAlpha = c01(a * GA * (p[4] == null ? 1 : p[4])); g.fillText(p[0], cx, y + (p[5] || 0)); cx += ws[i] + gap; }); g.globalAlpha = 1;
  }
  /* 4. «Your semester»: spillerens egen reise som en lysende sti. Lyset går foran og når timene, trenernivået og laget på hvert sitt slag. */
  function ovCalm(g, t) {
    if (ST.neu || t < CUE.calm - 0.2 || t > CUE.graph + 0.7) return;
    const J = built.J, c = t - CUE.calm, out = 1 - seg(t, CUE.graph - 0.35, CUE.graph + 0.45), pd = pathK(t); GA = out;
    txt(g, T_('Your semester').toUpperCase(), 0, -312 * KY, { size: 13.5, w: 500, tr: 0.5, a: 0.75 * seg(c, 0.8, 1.7), rev: seg(c, 0.8, 2.0) * 1.2 });
    LN(g, J.p, 0, pd, 2.2, '#fbe3ae', 0.92, 1.5);
    if (pd > 0 && pd < 1) { const hp = P.at(J.p, pd); key(hp[0], hp[1], 13, 0.95 * out, 3); SPARK(g, hp[0], hp[1], 14, '#ffffff', 0.9); }
    J.nodes.forEach((n, k) => {
      const t0 = CUE.node[k], on = seg(t, t0 - 0.04, t0 + 0.4); if (on <= 0) return; const pop = back(c01(on)), h = hit(t, t0, 0.8), x = n[0], y = n[1], cu = eo(seg(t, t0, t0 + 1.0));
      GLOW(g, x, y, 46 + 22 * h, '255,205,120', 0.2 * on + 0.5 * h); DOT(g, x, y, 19 * pop, '#0c0a17', 0.94 * on); LN(g, P.arc(x, y, 19 * pop, 0, TAU), 0, 1, 1.9, GOLD, on, 1);
      if (k === 0) { LN(g, P.arc(x, y, 9.5, 0, TAU), 0, 1, 1.5, GOLD, on); LN(g, P.line(x, y - 6, x, y, x + 4.5, y + 2.5), 0, 1, 1.5, GOLD, on); const s = HM(ST.min * cu), m = /^(\d+ h)(.*)$/.exec(s); row(g, m && m[2] ? [[m[1], 31, 650], [m[2].trim(), 17, 500, '#cfcbe0', 1, 4]] : [[s, 31, 650]], x + 34 + 90, y, on); }
      else if (k === 1) { LN(g, P.line(x, y + 8, x, y - 7), 0, 1, 1.7, GOLD, on); LN(g, P.line(x - 6, y - 1, x, y - 7.5, x + 6, y - 1), 0, 1, 1.7, GOLD, on); row(g, [['Lv', 19, 500, '#cfcbe0', 1, 4], [String(max(1, Math.round(ST.lv * cu))), 35, 650]], x - 34 - 44, y, on); }
      else { for (let i = 0; i < 6; i++) DOT(g, x + cos(i / 6 * TAU - PI / 2) * 8.5, y + sin(i / 6 * TAU - PI / 2) * 8.5, 2.3, GOLD, on);
        ST.team.forEach((m, i) => { const k2 = back(seg(t, t0 + 0.15 + i * 0.1, t0 + 0.5 + i * 0.1)); if (k2 <= 0) return; const sx = x + 52 + (i % 3) * 52, sy = y - 26 + floor(i / 3) * 54; GLOW(g, sx, sy + 4, 30, '255,205,120', 0.16 * c01(k2)); sprite(g, img(sprUrl(m.id, m.sh), 1), sx, sy, 46 * k2, c01(k2) * on); }); }
    });
    GA = 1;
  }
  /* 5. Valget som graf: tre linjer over tiden. Grå = der du står. Hvit = en vanlig ny start. Gull = din nye start med stjernene: for hver stjerne som tennes,
     blir gullinja brattere, og krysset med «der du står» flytter seg mot venstre. Ingen tall, ingen dager og ingen prosent: bare at det går raskere. */
  function ovGraph(g, t) {
    if (ST.neu || t < CUE.graph - 0.2) return;
    const G = built.G, q = t - CUE.graph, se = starsAt(t), dN = crossAt(se), ch = seg(t, CUE.choice - 0.15, CUE.choice + 0.45), Y1 = G.Y(1);
    const ax = eo(seg(q, 0.3, 1.4)); LN(g, P.line(G.x0, G.y0, G.x1, G.y0), 0, ax, 1.1, STAR, 0.55); LN(g, P.line(G.x0, G.y0, G.x0, G.y1), 0, ax, 1.1, STAR, 0.28);
    const gk = eo(seg(q, 0.9, 2.2)); g.setLineDash([5, 6]); LN(g, P.line(G.x0, Y1, G.x1, Y1), 0, gk, 1.6, '#a5a1bf', 0.9); g.setLineDash([]);
    const td = back(seg(q, 0.45, 0.95)); if (td > 0) { GLOW(g, G.x0, Y1, 22, '220,225,255', 0.4 * c01(td)); DOT(g, G.x0, Y1, 5 * td, '#f3f1f8', 1); }
    const wEnd = min(G.DM, G.vmax), wk2 = eo(seg(t, CUE.white, CUE.white + 1.5));
    LN(g, P.line(G.x0, G.y0, G.X(wEnd), G.Y(wEnd)), 0, wk2, 1.9, '#e9ecff', 0.82, 0.5);
    LN(g, P.arc(G.X(1), Y1, 4.5, 0, TAU), 0, 1, 1.4, '#e9ecff', 0.85 * seg(t, CUE.white + 0.85, CUE.white + 1.25));
    const gon = eo(seg(t, CUE.star[0] - 1.05, CUE.star[0] - 0.3));
    if (gon > 0) {
      const dEnd = min(G.DM, G.vmax * dN), gp = P.line(G.x0, G.y0, G.X(dEnd), G.Y(dEnd / dN)), cx = G.X(dN), ar = seg(t, CUE.back, CUE.back + 1.0);
      if (ar > 0) { const gr = g.createLinearGradient(0, G.y1, 0, Y1); gr.addColorStop(0, 'rgba(246,207,126,.34)'); gr.addColorStop(1, 'rgba(246,207,126,.03)'); g.globalCompositeOperation = 'lighter'; g.globalAlpha = ar; g.fillStyle = gr; g.beginPath(); g.moveTo(cx, Y1); g.lineTo(G.X(dEnd), G.Y(dEnd / dN)); g.lineTo(G.X(dEnd), Y1); g.closePath(); g.fill(); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; }
      LN(g, gp, 0, gon, 2.9, GOLD, 1, 1.7);
      const rp = P.at(gp, ((t * 0.3) % 1) * gon); key(rp[0], rp[1], 8, 0.75 * gon, 3);
      let hh = 0; for (const s of CUE.star) hh = max(hh, hit(t, s, 0.6));
      GLOW(g, cx, Y1, 26 + 14 * hh, '255,210,130', 0.45 * gon + 0.4 * hh); DOT(g, cx, Y1, 5.5, '#fff3cf', gon); LN(g, P.arc(cx, Y1, 9.5 + 3 * hh, 0, TAU), 0, 1, 1.5, GOLD, 0.9 * gon);
      key(cx, Y1, 9 + 6 * hh, 0.8 * gon, 3);
    }
    for (let k = 0; k < 5; k++) {
      const ap = seg(q, 1.0 + k * 0.1, 1.5 + k * 0.1) * (1 - ch), x = G.rowX(k), y = mix(G.rowY, G.btnY, io(ch)), lit = k < NG.stars ? seg(t, CUE.star[k], CUE.star[k] + 0.32) : 0, h = k < NG.stars ? hit(t, CUE.star[k], 0.7) : 0;
      if (ap <= 0) continue; GA = ap; LN(g, P.star4(x, y, 17, 12, 0.12), 0, 1, 1.3, STAR, 0.42);
      if (lit > 0) { const s = back(c01(lit)); GLOW(g, x, y, 30 + 22 * h, '255,205,120', 0.3 * lit + 0.55 * h); FILL(g, P.star4(x, y, 17 * s, 12 * s, 0.12), GOLD, 1); FILL(g, P.star4(x, y - 1, 9 * s, 6 * s, 0.12), '#fff3cf', 0.85); if (h > 0) SPARK(g, x, y, 20 + 26 * (1 - h), '#ffffff', h); }
      GA = 1;
    }
  }

  /* ================= BILDET ================= */
  const F = { t: 0, neb: 0, nebAng: 0.62, nebWarm: 0, nebO: [0, 0], nebC1: [0, 0, 0], nebC2: [0, 0, 0], nebC3: [0, 0, 0], base: [0, 0, 0], vig: 0.5, glow: 0, glowR: 0.05, glowP: [0, 0], glowC: [1, 0.7, 0.4], rot: new Float32Array(9), ign: 0, starPx: 1, stars: 1, twinkle: 0.13,
    dust: 0, dustZ: 0, warp: 0, bloom: 0.9, pl: 0, plR: 600, plC: [0, 0], plSun: 0, plSx: 0, plRim: 1, flare: 0, rays: 0, flareP: [0, 0], flareS: 120, flareK: [40, 1.6, 2.4], flareC: [1, 0.86, 0.6] };
  function uniforms(t) {
    const cam = CAM, w = t - CUE.logo, lit = seg(t, CUE.chord, CUE.chord + 5), pre = seg(t, CUE.logo - 0.7, CUE.logo - 0.05), gr = ST.neu ? 0 : seg(t, CUE.graph - 0.3, CUE.graph + 1);
    F.t = t; F.ign = (t - CUE.chord) / 2.6; F.base[0] = mix(0.010, 0.019, lit); F.base[1] = mix(0.009, 0.016, lit); F.base[2] = mix(0.018, 0.036, lit);
    /* tåka får et stikk av bildets egen farge mens det står (kaldt for natta, varmt for lyktene) */
    let tr = 0.2, tg = 0.17, tb = 0.42, warm = 0, wk = 0, pk = -1;
    for (let k = 0; k < 6; k++) { const t0 = CUE.pic[k], t1 = k < 5 ? CUE.pic[k + 1] : CUE.gather, a = seg(t, t0 - 0.4, t0 + 0.5) * (1 - seg(t, t1 - 1.1, t1 - 0.3)); if (a > wk) { wk = a; pk = k; } }
    if (pk >= 0 && PICS[pk].tint) { const c = PICS[pk].tint; tr = mix(tr, c[0] * 0.42, wk * 0.75); tg = mix(tg, c[1] * 0.42, wk * 0.75); tb = mix(tb, c[2] * 0.42, wk * 0.75); if (PICS[pk].warm) warm = wk; }
    F.nebC1[0] = tr; F.nebC1[1] = tg; F.nebC1[2] = tb; F.nebC2[0] = 0.07; F.nebC2[1] = 0.22; F.nebC2[2] = 0.33; F.nebC3[0] = 0.5; F.nebC3[1] = 0.3; F.nebC3[2] = 0.16;
    F.neb = lit * (0.95 - 0.3 * gr) * (1 - 0.45 * pre) * (1 + 0.5 * (w >= 0 ? Math.exp(-w * 1.2) : 0)); F.nebWarm = 0.25 + 0.6 * warm + 0.5 * (w >= 0 ? Math.exp(-w * 0.5) : 0); F.nebAng = 0.62 + 0.0016 * t; F.nebO[0] = cam.yaw * 0.6 + 0.004 * t; F.nebO[1] = cam.pit * 0.6;
    const cy = cos(cam.yaw), sy = sin(cam.yaw), cp = cos(cam.pit), sp = sin(cam.pit), m = F.rot;
    m[0] = cy; m[1] = sp * sy; m[2] = -cp * sy; m[3] = 0; m[4] = cp; m[5] = sp; m[6] = sy; m[7] = -sp * cy; m[8] = cp * cy;
    F.stars = (1 - 0.3 * wk - 0.4 * gr) * (1 - 0.5 * pre) * (1 + 0.5 * (w >= 0 ? Math.exp(-w * 2) : 0)); F.starPx = 1 + 0.5 * (CK - 1);
    F.dust = lit * 0.85 * (1 - 0.4 * gr); F.dustZ = 0.011 * t + 0.07 * io(seg(t, CUE.gather, CUE.logo)) + (w >= 0 ? 0.5 * (1 - Math.exp(-w * 1.7)) : 0); F.warp = w >= 0 ? 0.5 * Math.exp(-w * 1.6) + 0.004 : 0.004 + 0.1 * ei(seg(t, CUE.logo - 1.4, CUE.logo));
    let beat = 0; for (const p of CUE.pic) beat = max(beat, hit(t, p, 0.55)); for (const p of CUE.star) beat = max(beat, 0.6 * hit(t, p, 0.45)); for (const p of CUE.node) beat = max(beat, 0.6 * hit(t, p, 0.45));
    F.bloom = 0.8 * (1 - 0.4 * pre) + 0.38 * beat * beat + (w >= 0 ? 0.4 * Math.exp(-w * 1.5) : 0);
    /* det varme lyset: lyktene, og gullet bak merket og knappen */
    const mc = built.mc, L = logoPos(t), ch = ST.neu ? 0 : seg(t, CUE.choice, CUE.choice + 0.8);
    if (warm > 0.01) { F.glow = 0.085 * warm; F.glowR = 0.09; F.glowP[0] = 0; F.glowP[1] = PY() + 40; F.glowC[0] = 1; F.glowC[1] = 0.62; F.glowC[2] = 0.3; }
    else if (ch > 0) { F.glow = 0.07 * ch; F.glowR = 0.05; F.glowP[0] = 0; F.glowP[1] = built.G.btnY; F.glowC[0] = 1; F.glowC[1] = 0.74; F.glowC[2] = 0.4; }
    else if (w >= 0) { F.glow = (0.045 + 0.1 * Math.exp(-w * 1.3)) * (1 - 0.7 * L.hk) * (ST.neu ? 1 - seg(t, CUE.calm, CUE.calm + 1.2) : 1); F.glowR = 0.05 * L.ms / MARKS + 0.012; F.glowP[0] = (L.mx - cam.x) * CK; F.glowP[1] = (L.my - cam.y) * CK; F.glowC[0] = 1; F.glowC[1] = 0.76; F.glowC[2] = 0.45; }
    else F.glow = 0;
    { const pl = planetAt(t); F.pl = pl[1]; F.plR = PLR * CK; F.plC[0] = (PLX - cam.x) * CK; F.plC[1] = (pl[0] + PLR - cam.y) * CK; F.plSun = pl[2]; F.plSx = 70 * CK; F.plRim = 1; }
    /* stjerneglimtet: et lite frø rett før slaget, så strålene, og etterpå et rolig blink i merkets stjerne */
    F.flareP[0] = (L.mx - cam.x) * CK; F.flareP[1] = (L.my - cam.y) * CK; F.flareS = 118 * (w >= 0 ? L.ms / MARKS : 1) * CK;
    if (w < 0) { F.flare = 0.22 * ei(pre); F.rays = 0; }
    else { const e = Math.exp(-w * 2.4), fo = ST.neu ? 1 - seg(t, CUE.calm, CUE.calm + 1.2) : 1; F.flare = (1.0 * e + 0.1 * (1 - L.hk)) * fo; F.rays = (1.5 * Math.exp(-w * 2.0) + 0.06 * (1 - L.hk) * (0.8 + 0.2 * sin(t * 1.3))) * fo; F.flareK[0] = mix(44, 20, e); F.flareK[1] = mix(2.1, 0.55, e); F.flareK[2] = mix(3.2, 1.0, e); }
    return F;
  }
  let fpsN = 0, fpsT = 0, fpsV = 0, fpsMin = 99, lastP = 0, jsMs = 0, jsMax = 0;
  function frame(t) {
    const p0 = opts.fps ? performance.now() : 0;
    if (!built) build();
    if (!built.e6) { const e = PICS[5].edge(); if (e && e.length > 60) { built.forms[6] = edgeForm(built.home, e, PY()); built.e6 = 1; } }
    CAM = camAt(t); CK = FOC / (FOC - CAM.z); keyN = 0; GA = 1;
    const g = g2; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cv2.width, cv2.height);
    particles(t);
    if (!R) { g.fillStyle = '#07060d'; g.fillRect(0, 0, cv2.width, cv2.height); view(g); g.fillStyle = '#dfe6ff'; for (let i = 0; i < N; i += 3) { const o = i * 7, a = pbuf[o + 6]; if (a > 0.05) { g.globalAlpha = min(1, a); g.fillRect(pbuf[o] / CK + CAM.x, pbuf[o + 1] / CK + CAM.y, 1.4, 1.4); } } g.globalAlpha = 1; }
    view(g); ovOpen(g, t); ovPics(g, t); ovLogo(g, t); ovCalm(g, t); ovGraph(g, t);
    for (let i = keyN; i < KEYN; i++) { const o = (N + i) * 7; pbuf[o + 2] = 0; pbuf[o + 6] = 0; }
    if (R) R.frame(uniforms(t), pbuf, NP);
    dom(t);
    if (opts.fps) { const p = performance.now(); jsMs = jsMs * 0.9 + (p - p0) * 0.1; jsMax = max(jsMax, p - p0); if (lastP) { const d = p - lastP; fpsN++; fpsT += d; if (fpsT >= 500) { fpsV = fpsN / fpsT * 1000; fpsMin = min(fpsMin, fpsV); fpsN = 0; fpsT = 0; } } lastP = p;
      g.setTransform(DPR, 0, 0, DPR, 0, 0); g.fillStyle = 'rgba(0,0,0,.55)'; g.fillRect(6, 6, 118, 22); g.fillStyle = '#9f9'; g.font = '12px ui-monospace,Menlo,monospace'; g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillText(`${fpsV.toFixed(0)} fps · ${t.toFixed(1)} s`, 12, 17); }
  }
  C.fpsNow = () => { const o = { fps: fpsV, min: fpsMin, js: jsMs, jsMax, t: now() }; jsMax = 0; return o; };
  /* Til selvsjekken (fartskurver): tegner bildet på t og gir kameraet, merket, ordet, stien, krysset og hvert tiende korn (x, y, lys). */
  C.probe = t => { recT = t; frame(t); const L = logoPos(t), o = { cam: [CAM.x, CAM.y, CAM.z], mark: [L.mx, L.my, L.ms], word: [L.wy, L.ws] }; if (!ST.neu) { o.path = pathK(t); o.se = starsAt(t); o.cross = built.G.X(crossAt(starsAt(t))); } const p = []; for (let i = 0; i < N; i += 10) { const q = i * 7; p.push(+pbuf[q].toFixed(2), +pbuf[q + 1].toFixed(2), +pbuf[q + 6].toFixed(3)); } o.p = p; return o; };

  /* ================= KNAPPENE OG ARKET ================= */
  const STAR_SVG = on => `<svg viewBox="0 0 24 24" width="17" height="17" aria-hidden="true"><path d="M12 1.2Q12.9 9.6 20.2 12Q12.9 14.4 12 22.8Q11.1 14.4 3.8 12Q11.1 9.6 12 1.2Z" fill="currentColor" opacity="${on ? 1 : 0.22}"/></svg>`;
  const CSS = `#v2i{position:fixed;left:0;top:0;width:100%;height:var(--appH,100%);z-index:2147483000;background:#07060d;overflow:hidden;touch-action:manipulation;-webkit-user-select:none;user-select:none;font-family:${FONT};color:#f3f1f8;-webkit-tap-highlight-color:transparent;transition:opacity .55s ease}
#v2i.out{opacity:0;pointer-events:none}#v2i canvas{position:absolute;left:0;top:0;width:100%;height:100%;display:block}
#v2i button{font-family:inherit;cursor:pointer;-webkit-appearance:none;appearance:none}
#v2i .v2i-skip{position:absolute;top:calc(env(safe-area-inset-top,0px) + 14px);right:14px;z-index:3;padding:9px 15px;border-radius:999px;border:1px solid rgba(255,255,255,.2);background:rgba(10,9,20,.4);color:rgba(243,241,248,.78);font-size:12.5px;font-weight:500;line-height:1;letter-spacing:.1em;text-transform:uppercase}
#v2i .v2i-tap{position:absolute;left:0;top:0;width:100%;height:100%;z-index:2;border:0;background:transparent;color:rgba(243,241,248,.72);font-size:13px;font-weight:400;letter-spacing:.42em;text-transform:uppercase;display:flex;align-items:flex-end;justify-content:center;padding:0 0 22vh .42em}
#v2i .v2i-tap span{animation:v2itap 2.4s ease-in-out infinite}@keyframes v2itap{0%,100%{opacity:.35}50%{opacity:1}}
#v2i .v2i-ch{position:absolute;left:50%;top:50%;width:0;height:0;z-index:2}
#v2i .v2i-b{position:absolute;border:0;white-space:nowrap;display:flex;align-items:center;justify-content:center;gap:12px;will-change:transform,opacity}
#v2i .v2i-fresh{left:-154px;width:308px;height:68px;margin-top:-34px;border-radius:34px;color:#2a2109;font-size:20px;font-weight:700;letter-spacing:.01em;background-image:linear-gradient(105deg,rgba(255,255,255,0) 42%,rgba(255,255,255,.6) 50%,rgba(255,255,255,0) 58%),linear-gradient(180deg,#ffe9b4 0%,#f6cf7e 48%,#e0a646 100%);background-size:260% 100%,100% 100%;background-repeat:no-repeat;box-shadow:inset 0 0 0 1px rgba(255,244,214,.55),inset 0 -6px 14px rgba(160,100,10,.22),0 10px 34px rgba(246,190,90,.3),0 0 54px rgba(246,190,90,.22)}
#v2i .v2i-fresh .st{display:inline-flex;gap:1px;color:#3a2a06}#v2i .v2i-fresh:active{filter:brightness(.94)}
#v2i .v2i-keep{left:-112px;width:224px;height:46px;margin-top:-23px;border-radius:23px;border:1px solid rgba(243,241,248,.26);background:rgba(12,11,22,.5);color:#cfcbe0;font-size:15px;font-weight:500;letter-spacing:.02em}
#v2i .v2i-cf{position:absolute;left:0;top:0;width:100%;height:100%;z-index:5;display:flex;align-items:center;justify-content:center;background:rgba(5,4,10,.72);transition:opacity .3s ease}
#v2i .v2i-cf[hidden],#v2i .v2i-ch[hidden],#v2i .v2i-skip[hidden],#v2i .v2i-tap[hidden]{display:none}
#v2i .v2i-card{width:min(332px,calc(100% - 32px));padding:22px 20px 18px;border-radius:26px;background:linear-gradient(180deg,#191630,#0f0d1d);border:1px solid rgba(255,255,255,.1);box-shadow:0 30px 80px rgba(0,0,0,.6);text-align:center}
#v2i .v2i-card h3{margin:0 0 14px;font-size:21px;font-weight:700;letter-spacing:.01em}
#v2i .v2i-team{display:flex;justify-content:center;gap:2px;min-height:54px}#v2i .v2i-team img{width:50px;height:50px;image-rendering:pixelated;object-fit:contain;filter:grayscale(.55) brightness(.8);opacity:.75}
#v2i .v2i-lose{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:10px 0 4px}
#v2i .v2i-chip{display:flex;align-items:center;gap:9px;padding:9px 12px;border-radius:14px;background:rgba(255,255,255,.045);color:#a9a5bf;font-size:15px;font-weight:600;font-variant-numeric:tabular-nums}
#v2i .v2i-chip svg{flex:none;opacity:.8}#v2i .v2i-chip s{text-decoration-color:rgba(231,154,140,.9);text-decoration-thickness:1.5px}
#v2i .v2i-arrow{margin:8px auto 6px;color:#6f6a88;line-height:0}
#v2i .v2i-stay{display:flex;align-items:center;justify-content:center;gap:12px;padding:12px;border-radius:16px;background:rgba(246,207,126,.09);border:1px solid rgba(246,207,126,.35);color:#f6cf7e;font-size:19px;font-weight:700}
#v2i .v2i-stay .st{display:inline-flex;gap:1px}#v2i .v2i-stay svg{width:20px;height:20px}
#v2i .v2i-acts{display:flex;flex-direction:column;gap:9px;margin-top:16px}
#v2i .v2i-acts button{height:52px;border-radius:26px;border:0;font-size:17px;font-weight:700}
#v2i .v2i-acts .g{color:#2a2109;background:linear-gradient(180deg,#ffe9b4,#f6cf7e 48%,#e0a646)}#v2i .v2i-acts .n{background:transparent;border:1px solid rgba(243,241,248,.22);color:#cfcbe0;font-weight:500;height:44px}`;
  const IC = { box: '<rect x="3.5" y="3.5" width="7" height="7" rx="1.7"/><rect x="13.5" y="3.5" width="7" height="7" rx="1.7"/><rect x="3.5" y="13.5" width="7" height="7" rx="1.7"/><rect x="13.5" y="13.5" width="7" height="7" rx="1.7"/>', coin: '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.2"/>', bag: '<path d="M6 9h12l1.2 10.5H4.8z"/><path d="M9 9V7a3 3 0 0 1 6 0v2"/>', lv: '<path d="M12 20V5M6 11l6-6 6 6"/>' };
  const ic = k => `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${IC[k]}</svg>`;
  let elSkip = null, elCh = null, elFresh = null, elKeep = null, elCf = null, mode = '';
  function mkDom() {
    if (!document.getElementById('v2i-css')) { const st = document.createElement('style'); st.id = 'v2i-css'; st.textContent = CSS; document.head.appendChild(st); }
    root = document.createElement('div'); root.id = 'v2i'; root.setAttribute('role', 'dialog'); root.setAttribute('aria-label', 'Fokusdex version 2');
    const stars = n => Array.from({ length: 5 }, (_, i) => STAR_SVG(i < n)).join(''), end = ST.neu || opts.replay;
    root.innerHTML = `<canvas class="v2i-gl"></canvas><canvas class="v2i-2d"></canvas><button type="button" class="v2i-tap" data-v="tap" hidden><span>${T_('Tap to begin')}</span></button><button type="button" class="v2i-skip" data-v="skip">${T_('Skip')}</button>
      <div class="v2i-ch" hidden>${end ? `<button type="button" class="v2i-b v2i-keep" data-v="close">${T_('Close')}</button>` : `<button type="button" class="v2i-b v2i-fresh" data-v="fresh"><span>${T_('Start fresh')}</span><span class="st">${stars(NG.stars)}</span></button><button type="button" class="v2i-b v2i-keep" data-v="keep">${T_('Keep my team')}</button>`}</div>
      <div class="v2i-cf" hidden></div>`;
    document.body.appendChild(root);
    glc = root.querySelector('.v2i-gl'); cv2 = root.querySelector('.v2i-2d'); g2 = cv2.getContext('2d'); elSkip = root.querySelector('.v2i-skip'); elTap = root.querySelector('.v2i-tap'); elCh = root.querySelector('.v2i-ch'); elFresh = root.querySelector('.v2i-fresh'); elKeep = root.querySelector('.v2i-keep'); elCf = root.querySelector('.v2i-cf');
    root.addEventListener('click', ev => { const b = ev.target.closest('[data-v]'); if (!b) return; const v = b.dataset.v; if (v === 'skip') skip(); else if (v === 'tap') songStart(); else if (v === 'keep') choose('keep'); else if (v === 'fresh') confirmFresh(); else if (v === 'yes') choose('fresh'); else if (v === 'no') { elCf.hidden = true; } else if (v === 'close') finish(); });
  }
  /* Knappene følger filmens tid, så de kommer på slaget (og blir like i et opptak). */
  function dom(t) {
    const neu = ST.neu, endT = neu ? CUE.calm + 1.5 : CUE.choice, G = built.G;
    elSkip.hidden = t >= endT - 0.6 || !!opts.calm;
    if (neu) { elCh.hidden = true; return; }
    const k = seg(t, CUE.choice, CUE.choice + 0.34), k2 = seg(t, CUE.choice + 0.5, CUE.choice + 1.0);
    elCh.hidden = k <= 0; if (k <= 0) return;
    if (k >= 1 && !elCh.dataset.f && !opts.rec) { elCh.dataset.f = '1'; try { (elFresh || elKeep).focus({ preventScroll: true }); } catch (_) {} }   /* tastaturet står på det tydelige valget */
    elCh.style.transform = `scale(${(U * CK).toFixed(4)})`;
    const f = elFresh || elKeep, kk = elFresh ? k : k2;
    if (elFresh) { elFresh.style.top = G.btnY.toFixed(1) + 'px'; elFresh.style.opacity = c01(k * 1.3).toFixed(3); elFresh.style.transform = `scale(${mix(0.86, 1, back(k)).toFixed(4)})`; const sh = ((t - CUE.choice) % 4.2) / 1.5; elFresh.style.backgroundPosition = `${mix(140, -60, c01(sh)).toFixed(1)}% 0,0 0`; }
    elKeep.style.top = (elFresh ? G.keepY : G.btnY).toFixed(1) + 'px'; elKeep.style.opacity = (elFresh ? k2 : k).toFixed(3); elKeep.style.transform = `translateY(${((1 - eo(elFresh ? k2 : k)) * 8).toFixed(1)}px)`;
  }
  /* «Start fresh» spør én gang, med det som forsvinner vist som ikoner og spillerens egne tall, og det som blir med (stjernene). */
  function confirmFresh() {
    const st = ST, stars = Array.from({ length: 5 }, (_, i) => STAR_SVG(i < NG.stars)).join('');
    elCf.innerHTML = `<div class="v2i-card"><h3>${T_('Start fresh?')}</h3>
      <div class="v2i-team">${st.team.map(m => `<img alt="" src="${sprUrl(m.id, m.sh).replace('?c=1', '')}">`).join('')}</div>
      <div class="v2i-lose"><span class="v2i-chip">${ic('box')}<s>${nf(st.mons)}</s></span><span class="v2i-chip">${ic('coin')}<s>${nf(st.coins)}</s></span><span class="v2i-chip">${ic('bag')}<s>${nf(st.items)}</s></span><span class="v2i-chip">${ic('lv')}<s>Lv ${st.lv}</s></span></div>
      <div class="v2i-arrow"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 5v14M6 13l6 6 6-6"/></svg></div>
      <div class="v2i-stay"><span class="st">${stars}</span></div>
      <div class="v2i-acts"><button type="button" class="g" data-v="yes">${T_('Start fresh')}</button><button type="button" class="n" data-v="no">${T_('Back')}</button></div></div>`;
    elCf.hidden = false;
  }

  /* ================= VALGET =================
     Fortsett: alt står, og ingen stjerner. Start på nytt: alt nullstilles, og bare semesterstjernene følger med (S.ngs). Den gamle lagringen legges til side
     på enheten først (KEY + '.pre2'), så et feiltrykk kan rettes. ngFresh(ng) fra plan-økta gjør selve nullstillingen når den finnes (arkivet i
     lagringsrepoet og synken hører hjemme der); reserven under er bare til prøving i en testlagring. */
  function choose(kind) {
    if (typeof S === 'undefined') return finish();
    if (kind === 'fresh') {
      try { localStorage.setItem((typeof KEY !== 'undefined' ? KEY : 'fokusdex.v1') + '.pre2', JSON.stringify(S)); } catch (_) {}
      let done = false; try { if (typeof ngFresh === 'function') { ngFresh(NG); done = true; } } catch (_) {}
      if (!done) { const o = fresh(); for (const k of ['sound', 'cries', 'vol', 'cvol', 'mvol', 'music', 'lang', 'av', 'diff', 'hfx', 'hty', 'sndc', 'bfast', 'tour', 'wn']) if (S[k] !== undefined) o[k] = S[k]; o.rev = (S.rev || 0) + 1; o.ngs = NG.stars; S = o; if (typeof buildFags === 'function') try { buildFags(); } catch (_) {} }
      S.v2i = 2; S.v2c = 'fresh'; if (S.ngs == null) S.ngs = NG.stars;
    } else { S.v2i = 2; S.v2c = 'keep'; }
    try { localStorage.setItem('fokusdex.v2n', '1'); } catch (_) {}
    try { save(); } catch (_) {}
    finish();
  }

  /* ================= GANGEN ================= */
  let raf = 0, t0p = 0, tOff = 0, recT = -1, calmT = -1, closing = false, resolveReady = null;
  C.ready = null;
  /* LÅTA: «Into the Starfield» fra pakken når den finnes og lyden er på. Da er låtas tid filmens tid (CUE er sekunder i låta). Nettleseren krever et trykk
     før lyd, så filmen venter i mørket med «Tap to begin». Uten låt (ingen pakke, lyden av, redusert bevegelse) går filmen på egen klokke med en gang.
     &song=<ord> i adressen (bare med ?v2i) velger en annen låt fra pakken, til prøving før den ekte er på plass. */
  let songF = '', songOn = false, hold = false, elTap = null, packP = null;
  /* Pakken spørres én gang (to PACK.init() rett etter hverandre gir «nei» på den andre mens den første henter innholdsfortegnelsen). */
  const packReady = () => packP || (packP = (typeof PACK !== 'undefined' && PACK.init ? Promise.resolve(PACK.init()) : Promise.resolve(false)).catch(() => false));
  function songFind() { try { if (!PACK.ok || !PACK.man.music) return ''; const re = opts.song ? new RegExp(opts.song, 'i') : /Into the Starfield/i, h = PACK.man.music.find(x => re.test(x.t || '') || re.test(x.f || '')); return h ? h.f : ''; } catch (_) { return ''; } }
  function songPrep(direct) {
    try { if (typeof PACK === 'undefined' || typeof S === 'undefined' || !S.sound || S.music === 0) return; } catch (_) { return; }
    hold = true; const my = root;
    const done = f => { if (root !== my || !hold) return; if (!f) { hold = false; t0p = performance.now(); return; } songF = f; try { PACK.url(f); } catch (_) {} if (direct) songStart(); else { elTap.hidden = false; } };
    Promise.race([packReady().then(ok => ok ? songFind() : ''), new Promise(r => setTimeout(() => r(''), 1500))]).then(done, () => done(''));
  }
  async function songStart() {
    const my = root; if (!hold) return; elTap.hidden = true; let ok = false;
    try { PACK.unlock(); ok = await PACK.music(songF, { loop: false, fade: 0.02 }); if (ok && typeof music === 'function') music(''); } catch (_) {}
    if (root !== my) return; songOn = !!ok; hold = false; t0p = performance.now();
  }
  const now = () => { if (recT >= 0) return recT; if (hold) return tOff; const own = tOff + (performance.now() - t0p) / 1000; if (songOn) try { const p = PACK.pos(); if (p >= 0 && abs(p - own) < 2.5) return p; } catch (_) {} return own; };
  const endAt = () => ST.neu ? CUE.calm + 1.5 : Infinity;
  function loop() {
    raf = requestAnimationFrame(loop);
    if (opts.calm) { const e = (performance.now() - t0p) / 1000, t = ST.neu || e < 2.6 ? CUE.logo + 6 : CUE.choice + 4; if (ST.neu && e > 3.2) return finish(); if (t !== calmT) { calmT = t; frame(t); } return; }
    const t = now(); frame(t); if (t >= endAt() && !closing) finish();
  }
  function skip() { if (ST.neu || opts.replay) return finish(); if (hold) { hold = false; elTap.hidden = true; } tOff = CUE.choice - 0.4; t0p = performance.now(); if (songOn) try { PACK.seek(tOff, { x: 0.05 }); } catch (_) {} }
  function onSize() { if (!root) return; size(); calmT = -1; if (recT >= 0 || opts.calm) frame(recT >= 0 ? recT : calmT < 0 ? CUE.choice + 4 : calmT); }
  function preload() {
    try { ST.team.forEach(m => img(sprUrl(m.id, m.sh), 1)); PICS[3].imgs(); } catch (_) {}
    const tr = () => { try { PICS[4].imgs(); } catch (_) {} };
    let n = 0; const pb = () => { try { if (!root || PICS[5].prep() || ++n > 60) return; } catch (_) { return; } setTimeout(pb, 400); }; setTimeout(pb, 300);
    try { packReady().then(ok => ok ? PACK.portraits(['lance', 'blue', 'cynthia', 'n', 'diantha', 'ghetsis']) : 0).catch(() => 0).then(() => { tr(); setTimeout(tr, 400); }); } catch (_) { tr(); }
  }
  /* Til utvikling og opptak: valgene i adressen (bare når ?v2i står der): &t=sekunder, &neu=1 som ny spiller, &replay=1, &calm=1, &fps=1, &rec=1, &dpr=. */
  let EYEV = '';   /* øynene på den store silhuetten: '' = v1.2, a | b | c = variantene (?oye=) */
  function devOpts() { try { const Q = new URLSearchParams(location.search); if (!Q.has('v2i')) return {}; const rec = Q.has('rec'), o = { neu: Q.has('neu') ? 1 : 0, replay: Q.has('replay') ? 1 : 0, fps: Q.has('fps') ? 1 : 0, rec: rec ? 1 : 0 }; if (Q.has('t') || rec) o.t = +Q.get('t') || 0; if (Q.has('calm')) o.calm = true; else if (rec) o.calm = false; if (Q.has('dpr')) o.dpr = +Q.get('dpr'); if (Q.has('song')) o.song = Q.get('song'); if (Q.has('oye')) o.oye = Q.get('oye'); return o; } catch (_) { return {}; } }
  /* Åpner introen. o: replay (sett igjen fra Profile: uten valget) · t (starttid) · rec (bilde for bilde, V2I.still) · calm (stillbilder) · fps. */
  C.open = o => {
    if (root) return false;
    opts = Object.assign(devOpts(), o || {}); EYEV = opts.oye || ''; ST = stats(); if (opts.neu) ST = Object.assign(ST, { neu: 1 }); NG = ngInfo(ST); closing = false; recT = opts.rec ? (opts.t || 0) : -1; calmT = -1; built = null;
    if (opts.calm == null) try { opts.calm = matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (_) { opts.calm = false; }
    packP = null; mkDom(); size(); try { R = glInit(); } catch (e) { R = null; try { console.warn(e.message); } catch (_) {} } build(); preload();
    /* Mister nettleseren WebGL (en telefon som legger appen i bakgrunnen), tegnes himmelen i 2D til den er tilbake. */
    glc.addEventListener('webglcontextlost', ev => { ev.preventDefault(); R = null; });
    glc.addEventListener('webglcontextrestored', () => { try { R = glInit(); } catch (_) { R = null; } calmT = -1; });
    /* Sett første gang: fra nå starter appen på valget hvis den lukkes midt i. Nye spillere får den bare én gang. */
    let resume = false;
    if (!opts.replay && !opts.rec) try { if (ST.neu) localStorage.setItem('fokusdex.v2n', '1'); else { resume = S.v2i === 1; if (!resume) { S.v2i = 1; save(true); } } } catch (_) {}
    tOff = opts.t != null ? +opts.t : resume ? CUE.choice + 1.2 : 0; t0p = performance.now();
    window.addEventListener('resize', onSize);
    C.ready = new Promise(res => { const t1 = performance.now(), chk = () => { const pend = [...IMG.values()].some(x => x.ok === 0); if (!pend && performance.now() - t1 > 500 || performance.now() - t1 > 7000) res(true); else setTimeout(chk, 80); }; chk(); });
    songF = ''; songOn = false; hold = false;
    if (!opts.rec && !opts.calm && !resume && opts.t == null) songPrep(!!opts.replay);
    if (opts.rec) frame(recT); else loop();
    return true;
  };
  /* Tegner ett bilde på tidspunktet t og venter til det er vist (til opptak og stillbilder). */
  C.still = t => { if (!root) C.open({ rec: 1, t }); recT = t; frame(t); return new Promise(res => { let n = 0; const f = () => { if (++n >= 2) res(true); else requestAnimationFrame(f); }; requestAnimationFrame(f); setTimeout(() => res(true), 120); }); };
  function finish() {
    if (!root || closing) return; closing = true; root.classList.add('out'); if (songOn) try { stopMusic(1.2); } catch (_) {} songOn = false; hold = false;
    setTimeout(() => { cancelAnimationFrame(raf); window.removeEventListener('resize', onSize); try { const e = R && R.gl.getExtension('WEBGL_lose_context'); if (e) e.loseContext(); } catch (_) {} if (root) root.remove(); root = null; R = null; built = null; closing = false;
      try { if (typeof v2After === 'function') v2After(!!opts.replay); else if (typeof render === 'function') render(); } catch (_) {} }, 580);
  }
  C.close = finish;
  /* NØKKELEN: v2 er ikke sluppet ennå, så introen vises bare når nøkkelen er satt (localStorage «fokusdex.v2» = 1, eller ?v2=1). V2 settes til true ved slippet. */
  const V2 = false;
  C.on = () => { try { return V2 || localStorage.getItem('fokusdex.v2') === '1' || /[?&]v2=1/.test(location.search); } catch (_) { return V2; } };
  /* Skal introen vises nå? Én gang, første gang v2 åpnes: før alt annet. En økt som går, eier skjermen (da kommer introen neste gang). */
  C.due = () => { try { if (!C.on()) return false; if (typeof S !== 'undefined' && S && S.v2i === 2) return false; if (typeof S !== 'undefined' && S && S.started) return !S.timer; return localStorage.getItem('fokusdex.v2n') !== '1'; } catch (_) { return false; } };
  /* Til utvikling og opptak: ?v2i=1 åpner introen uansett (&t=sekunder, &neu=1 som ny spiller, &replay=1, &calm=1, &fps=1), ?rec=1 gir opptakeren (kit/rec.js) det den trenger. */
  try {
    const Q = new URLSearchParams(location.search);
    if (Q.has('v2i')) window.addEventListener('load', () => { setTimeout(() => {
      const rec = Q.has('rec');
      C.open();
      if (rec) { const dur = (ST.neu ? CUE.calm + 2.2 : CUE.choice + (+Q.get('hale') || 6)) * 1000, marks = [['åpningen', 0], ['første akkord', CUE.chord]].concat(CUE.pic.map((p, i) => ['bilde ' + (i + 1), p]), [['samles', CUE.gather], ['logoen', CUE.logo]], ST.neu ? [] : [['your semester', CUE.calm], ['grafen', CUE.graph]].concat(CUE.star.map((p, i) => ['stjerne ' + (i + 1), p]), [['tilbake om N dager', CUE.back], ['valget', CUE.choice]])).map(m => ({ name: m[0], t: m[1] * 1000 }));
        window.__kit = Object.assign(window.__kit || {}, { ready: C.ready.then(() => ({ duration: dur })), marks, logs: { haptic: [], flash: [], errors: [], audio: [] }, done: false, t0: 0, state: () => ({ started: true, loads: 0, awaits: 0, timers: 0, gsap: 0 }),
          step: async ms => { await C.still(max(0, recT) + (+ms || 0) / 1000); return recT; } }); }
    }, 60); });
  } catch (_) {}

  return C;
})();
