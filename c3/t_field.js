'use strict';
/* Fokusdex – LIGATRENERNE: arenaen i kampene mot de vanlige trenerne i ligaen (arenaløftet, bolk C, bygget av Fable 15.12 etter work/raids3d/arena_fable_C.md og work/FABLE.md).
   Hentes av G3C.tLoad (kroken tarn1) med c3/fx.js foran. Nøklene er terrengene (tr.arena): 't:field', 't:forest', 't:cave', 't:beach', 't:dojo', 't:lab' og 't:night'.
   SJU RUTER MED LIV. Black/White-preget står: motstanderen på en rund flekk av terrenget, lyst og rolig bak figurene. Det nye er at stedet lever og er et sted:
     enga (field)    en rute med sti og gjerde: vinden går i gresset i kast, skyggene av skyene glir over enga, høyt gress i felt, blomster og trær
     skogen (forest) en lysning i dyp skog: svære stammer, sola i sjakter gjennom løvet, solflekker som flytter seg på bakken, blader som faller
     hula (cave)     et hulerom med sandgulv: ett lys ned fra en sprekk i taket med støv i, dryppstein, en dam der dråpene lager ringer
     stranda (beach) en sandbanke i grunt vann: sjøen skyller inn og ut med skum, solglitter mot horisonten, palmer, måker og en seilbåt langt ute
     dojoen (dojo)   en treningssal i tre: papirvegger med bambusskygger som svaier, sollys fra hagen over plankegulvet, sandsekk og tromme
     laben (lab)     et forskningsrom: skjermer med kurver som ruller, skap med lamper, tanker der det bobler, en prøveplate i gulvet
     natta (night)   et fjellvann om natta (Psychic): månen og stjernene speiler seg, furuer, ildfluer over sivet og et stjerneskudd nå og da
   Plasseringen er Black/White-oppstillingen (g5): motstanderen på (377, 198), din egen nede til venstre. Ingenting sterkt står rett bak motstanderen.
   1 enhet ≈ 0,3 m. Motstanderen står i origo, bakken er y = 0, kameraet ser mot −z. Uten 3D (vennene har ikke pakken) tegnes de samme stedene i 2D: det faste
   bakes én gang til et eget lerret, og bare det som lever, tegnes per bilde. Valgene: work/raids3d/arena_fable_C_status.md. */
(() => {
  if (typeof CINE === 'undefined' || typeof ARENA === 'undefined' || !CINE.kit) return;
  const C = CINE.kit, X = typeof G3C !== 'undefined' ? G3C : null, K3 = typeof G3D !== 'undefined' ? G3D.K : null;
  const { sin, cos, PI, abs, max, min, floor, hypot, atan, atan2 } = Math, TAU = PI * 2, c01 = x => x < 0 ? 0 : x > 1 ? 1 : x, mix = (a, b, k) => a + (b - a) * k, sst = (a, b, x) => { const k = c01((x - a) / (b - a)); return k * k * (3 - 2 * k); };
  const rnd = (i, s) => { const x = sin(i * 127.1 + (s || 0) * 311.7 + 0.5) * 43758.5453; return x - floor(x); };
  const vn2 = (x, y) => { const xi = floor(x), yi = floor(y), fx = x - xi, fy = y - yi, u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy), h = (i, j) => rnd(i * 57 + j * 131, 9); return mix(mix(h(xi, yi), h(xi + 1, yi), u), mix(h(xi, yi + 1), h(xi + 1, yi + 1), u), v); };
  const hex = h => { const n = parseInt(h.slice(1), 16); return [(n >> 16 & 255) / 255, (n >> 8 & 255) / 255, (n & 255) / 255]; };
  const hx = c => '#' + [0, 1, 2].map(i => ('0' + Math.round(c01(c[i]) * 255).toString(16)).slice(-2)).join('');
  const cmul = (a, b, k) => [a[0] * b[0] * (k || 1), a[1] * b[1] * (k || 1), a[2] * b[2] * (k || 1)], cadd = (a, b, k) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k], cmix = (a, b, k) => [mix(a[0], b[0], k), mix(a[1], b[1], k), mix(a[2], b[2], k)], W1 = [1, 1, 1];
  const CAM = { cp: [-5.4, 2.18, 23.4], tg: [-5.4, 0.19, -1.6], fv: 40, kq: 0.03 }, AIM = [377, 198], ME = [137, 399], FPX = 192 / Math.tan(CAM.fv * PI / 360);
  /* at: et punkt på bakken fra bildets x og avstanden fra kameraet · pr: et punkt i verden til bildet [x, y, piksler per enhet] (2D-reserven legger alt på de samme plassene som 3D) */
  const at = (xs, D) => { const a = atan((xs - 256) / FPX); return [CAM.cp[0] + D * sin(a), CAM.cp[2] - D * cos(a)]; };
  const pr = (x, y, z) => { const d = max(0.6, CAM.cp[2] - z); return [256 + FPX * (x - CAM.cp[0]) / d, 150 + FPX * (CAM.cp[1] - y) / d, FPX / d]; };
  /* Skyggen av skyene som glir over bakken (0–1), lik her og i skyggeleggerne (CLOUD), så figurene mørkner i takt med bakken de står på. ct = skyenes tid. */
  const cloudSh = (x, z, ct) => { const a = sin(x * 0.031 + ct * 0.9 + 1.9 * sin(z * 0.023 - ct * 0.6)), b = sin(z * 0.037 + ct * 0.7 + 1.3 + 1.6 * sin(x * 0.019 + ct * 0.4)); return sst(0.45, 0.8, 0.5 + 0.5 * a * b + 0.2 * sin(x * 0.011 - z * 0.013 + ct * 0.3)); };
  const ctOf = (Q, t) => t * 0.1 * (0.5 + Q.wind), lvOf = (Q, t) => 1 - (Q.lvk == null ? Q.cs * 0.55 : Q.lvk) * cloudSh(0, 0, ctOf(Q, t));

  /* ---------- Stedene ---------- zen, hor: himmelen (eller mørket inne) · sun: retningen mot sola (månen om natta), sunC · cl: skyer · rdg, hz, rh, rm: åsene og disen (rm: bare til høyre for)
     tl: tregrensa (2 = furuer) · ga, gb: bakken · ca, clk: flekken motstanderen står på · key, shC, fog: lyset · amb, lift, rim: figurene · cs: skyggene av skyene · lvk: hvor mye lyset skifter på figurene
     dp: solflekker (skogen) · path: stien (x, halve bredden, sving) · tg: feltene med høyt gress · tuft: gress foran føttene · in: inne */
  const P0 = { kind: 'field', zen: '#3668c4', hor: '#d2e8f8', sun: [-0.55, 0.62, 0.55], sunC: '#fff2d0', sunK: 0.6, moon: 0, cl: 0.55, clL: '#ffffff', clD: '#a9b6cc', rdg: '#5f9a78', hz: '#c8e0ec', rh: 0.55, rm: [-9, -8], tl: 0, star: 0,
    ga: '#47852c', gb: '#76b244', ca: '#93c65a', clk: 0.75, ra: '#a08458', rb: '#c8ae7e', wa: '#5fd2cc', wb: '#1f6fc0', keyC: '#fff4dc', keyK: 1.05, shC: '#58708e', fogC: '#cfe2ee', fog: [340, 0.5],
    amb: '#fffaf0', lift: '#283848', rim: '#ffffff', rimA: 0.35, wind: 0.5, cs: 0.36, dp: 0, tuft: 0, leaf: 0, mote: 0, bloom: 0.12, vig: 0.12, sat: 1.05 };
  const PL = {
    field: { kind: 'field', tl: 1, path: [-15, 2.6, 3], fl: 0.7, tg: [0, 0, 0.55, 1], tuft: 0.8, leaf: 0.5, mote: 0.3 },
    forest: { kind: 'forest', zen: '#143a1e', hor: '#5a9a58', sun: [-0.5, 0.7, -0.35], sunC: '#f4ffb8', sunK: 1, cl: 0, clL: '#a8dc5c', clD: '#1c4a24', rdg: '#2a2a1e', ga: '#2a5a26', gb: '#4e8a36', ca: '#86b850', clk: 0.7, ra: '#5a4630', rb: '#7a6242',
      keyC: '#fff6c0', keyK: 1.15, shC: '#34584a', fogC: '#4f8a52', fog: [110, 0.9], amb: '#e8f4d8', lift: '#10281a', rim: '#fff8b8', rimA: 0.5, wind: 0.25, cs: 0, lvk: 0.12, dp: 0.85, tuft: 1.2, leaf: 1, mote: 0.8, bloom: 0.2, vig: 0.3 },
    cave: { kind: 'cave', in: 1, zen: '#0c0a08', hor: '#16120e', rdg: '#14100c', hz: '#14100c', sunK: 0, cl: 0, rh: 0, ga: '#6a583e', gb: '#a08a62', wa: '#44382e', wb: '#7a6854', clk: 0, keyC: '#ffe6b8', keyK: 0.8, keyD: [-0.4, 0.9, -0.15], shC: '#2a2622', fogC: '#14100c', fog: [95, 0.9],
      amb: '#dccdb4', lift: '#1a130e', rim: '#ffe6b8', rimA: 0.6, beam: [-22, 34, -30, '#ffe6b8', 0.6], wind: 0, cs: 0, lvk: 0.22, mote: 0.8, bloom: 0.22, vig: 0.36 },
    beach: { kind: 'beach', zen: '#2a74d0', hor: '#c0e4f6', sun: [-0.24, 0.36, -0.9], sunC: '#fff6d8', sunK: 0.45, cl: 0.4, rdg: '#4f8a6a', hz: '#b8dcec', rh: 0.8, rm: [0.14, 0.3], ga: '#c9b078', gb: '#e3cf9c', ca: '#eedcae', clk: 0.5, wa: '#4cc4c4', wb: '#1c68b8', gl: 1.1, shl: 0.3, sha: 0.22,
      keyC: '#fff6e0', keyK: 0.9, shC: '#6a86a8', fogC: '#c8ecfa', fog: [500, 0.5], amb: '#fffdf2', lift: ASJ ? '#24384c' : '#2a4a64', rim: '#fff8d8', rimA: 0.6, cs: 0.2, bloom: 0.1, vig: 0.1 },   /* asj: lift med mindre blått, som enga og veiene: '#2a4a64' løftet blåkanalen i varme farger, så oransje og røde ble laksrosa og brune vinger lilla */
    dojo: { kind: 'dojo', in: 1, zen: '#1c120a', hor: '#2a1c10', rdg: '#2a1c10', hz: '#2a1c10', sunK: 0, cl: 0, rh: 0, ga: '#8a5a30', gb: '#b98a55', paper: '#f4e6c4', wood: '#4a2e1a', clk: 1, keyC: '#ffe8c0', keyK: 0.9, keyD: [0.6, 0.6, 0.5], shC: '#6a5444', fogC: '#3a2a1e', fog: [400, 0.3],
      amb: '#fff2dc', lift: '#2c1c10', rim: '#ffe8c0', rimA: 0.4, wind: 0.3, cs: 0, lvk: 0.2, mote: 0.5, bloom: 0.14, vig: 0.22 },
    lab: { kind: 'lab', in: 1, zen: '#10161e', hor: '#1c2430', rdg: '#1c2430', hz: '#1c2430', sunK: 0, cl: 0, rh: 0, ga: '#8e9cb0', gb: '#b8c4d4', wa: '#6a7c94', wb: '#98a8bc', liq: '#4fe0c0', clk: 1, keyC: '#eaf4ff', keyK: 0.85, keyD: [-0.2, 0.9, 0.4], shC: '#6a7890', fogC: '#8496ad', fog: [500, 0.25],
      amb: '#f0f6ff', lift: '#1c2a3c', rim: '#bfe0ff', rimA: 0.45, wind: 0, cs: 0, lvk: 0, bloom: 0.14, vig: 0.2 },
    night: { kind: 'night', zen: '#060a1e', hor: '#27386a', sun: [0.085, 0.172, -0.98], sunC: '#bcd0ff', sunK: 0.5, moon: 0.03, cl: 0.3, clL: '#5a6c9c', clD: '#101830', rdg: '#0c1426', hz: '#1c2a50', rh: 1.1, tl: 2, star: 1, ga: '#24443a', gb: '#3a6456', ca: '#4a7a62', clk: 0.6, wa: '#16324e', wb: '#081426', gl: 0.6,
      keyC: '#a8c0f0', keyK: 0.6, shC: '#18243c', fogC: '#1c2a4c', fog: [300, 0.6], amb: '#a8b8e0', lift: '#0c1430', rim: '#d4e2ff', rimA: 0.75, wind: 0.2, cs: 0, lvk: 0, tuft: 0.8, bloom: 0.22, vig: 0.32, sat: 0.95 } };
  for (const k in PL) { const q = PL[k] = Object.assign({}, P0, PL[k]); for (const f in q) if (typeof q[f] === 'string' && q[f][0] === '#') q[f] = hex(q[f]); q.id = k; if (q.beam) q.beam = q.beam.map(v => typeof v === 'string' ? hex(v) : v); }
  /* Plassene til det som står på stedene: [x i bildet, avstand fra kameraet, …], brukt av både 3D og 2D. */
  const TRE = [[8, 46, 15, 6.5], [84, 100, 17, 7.5], [498, 64, 16, 7], [150, 170, 15, 7], [478, 150, 16, 7]], RCK = [[300, 46, 1.3], [226, 70, 1], [470, 40, 1.6]];
  const TRK = [[30, 44, 2.2, -0.03], [112, 66, 2.4, 0.02], [176, 104, 2.6, -0.02], [236, 150, 2.4, 0.03], [286, 118, 2, 0], [544, 25, 2, -0.03], [488, 52, 2.2, 0.03], [458, 96, 2.5, -0.02], [448, 160, 2.6, 0.02]], BMS = [[60, 62, 0.5], [205, 96, 0.4], [300, 150, 0.3], [474, 84, 0.36], [128, 34, 0.3], [395, 70, 0.14]];
  const STG = [[210, 60, 5], [236, 84, 7], [470, 58, 4.5], [300, 110, 8]], CVB = (() => { const L = []; for (let i = 0; i < 16; i++) { const sg = i % 2 ? 1 : -1, z = 4 - i * 9 - rnd(i, 31) * 5, x = -3 + sg * (17 + rnd(i, 32) * 12 + max(0, -z) * 0.1), r = 1.5 + 2.6 * rnd(i, 33); if (sg > 0 && z > -30 && x < 19) continue; L.push([x, z, r, 0.75 + 0.8 * rnd(i, 34), 40 + i]); } return L; })();
  const ISL = [[70, 150, 17, [[-7, 13, 0.1], [2, 16, -0.08], [9, 12, 0.14]]], [494, 84, 9, [[-2, 15, 0.12], [4, 12, -0.1]]]], PIN = [[505, 46, 22], [482, 80, 22], [458, 130, 24], [500, 100, 26], [470, 190, 24]];
  const pathX = (Q, z) => Q.path[0] + Q.path[2] * sin(z * 0.021 + 1), patchK = (x, z) => sin(x * 0.11 + 1.3 * sin(z * 0.07)) * sin(z * 0.13 + 1.7 * sin(x * 0.05) + 2), laneD = (x, z) => { const k2 = c01((x * -6.4 + z * 19) / 402); return hypot(x + 6.4 * k2, z - 19 * k2); };
  const nightLd = (x, z) => min((hypot((x - 8) / 20, (z + 1) / 9) - 1) * 9, 15 - z, 12 - x);
  const noShow = () => { try { const c = document.getElementById('bgc'); if (!c || c === noShow.c || typeof FX === 'undefined') return; noShow.c = c; const lv = FX.intensity; if (!lv) return; FX.show(null); FX.intensity = lv; c.getContext('2d').clearRect(0, 0, c.width, c.height); } catch (_) {} };
  /* Lyset på figurene og skyggene deres. lv = hvor mye av lyset som slipper til akkurat nå (skyer foran sola). Ute i sol: skyggen faller bort fra sola; i motlys mot kameraet.
     asj (arenasjekken 15.12): kantlyset (dx > 0 lyser venstre kant, K.mon) står på den siden av figuren der lyset er i bildet, og skyggen heller til den andre siden. Står lyset
     bak (motlys), gjelder hvor det ses på himmelen sett fra motstanderen (AIM); står det foran (bak kameraet), siden det kommer fra. Før var begge speilvendt ute (sola til
     venstre ga kantlys til høyre og skygge som falt mot sola: enga, skogen, stranda) og i dojoen (lyset fra hagen til høyre ga kantlys til venstre). */
  const rimDx = d => (d[2] < 0 ? 256 + FPX * d[0] / -d[2] < AIM[0] : d[0] < 0) ? 1 : -1;
  const dress2 = (S, Q, lv) => { lv = lv == null ? 1 : lv; const back = Q.sun[2] < 0 && !Q.in, dx = ASJ ? rimDx(Q.keyD || Q.sun) : Q.in ? 1 : Q.sun[0] < 0 ? -1 : 1, shc = hx(cmul(Q.shC, W1, 0.3));
    C.lightSet({ amb: hx(cmul(Q.amb, W1, lv)), sat: 1, lift: hx(Q.lift), lights: [], rim: [{ col: hx(Q.rim), dx, dy: 1, a: Q.rimA * lv }], me: { amb: hx(cmul(Q.amb, W1, 0.95 * lv)), lights: [], rim: [{ col: hx(Q.rim), dx, dy: 1, a: Q.rimA * 0.7 * lv }] } });
    if (C.cur && C.cur.sp && !Q.in) C.monShadow(S.foe[0], S.foe[1] + 1, 1.6 * S.fk, back ? { box: 1, ft: S.ft, len: Q.shl || 0.6, skew: ASJ ? -dx * abs(Q.sun[0]) * 0.8 : -Q.sun[0] * 0.8, a: (Q.sha || 0.34) * lv, col: shc } : { box: 1, ft: S.ft, len: -0.22, skew: ASJ ? -dx * 0.75 : 0.75, a: 0.3 * lv, col: shc });
    C.contact(S.foe[0], S.foe[1] + 2, 54 * S.fk, { a: 0.5, col: shc, sy: 0.16 }); };
  const post2 = (P, Q) => { P.bloom = Q.bloom; P.bloomT = 0.7; P.vig = Q.vig; P.vigc = hx(cmul(Q.shC, W1, 0.25)); P.grain = 0.016; P.grade = { sat: Q.sat, con: 1.03, exp: 1 }; };
  /* Gresset foran føttene til motstanderen (laget mellom de to): den står I gresset, som i Black/White. Strå som går i vinden. */
  const mid2 = (Q, S) => { if (!Q.tuft) return; const g = C.g, fx = S.foe[0], fy = S.foe[1], n = 16, lv = lvOf(Q, S.t); g.save(); g.lineCap = 'round';
    for (let i = 0; i < n; i++) { const u = (i + 0.5) / n, x = fx + (u - 0.5) * 104 * S.fk + (rnd(i, 3) - 0.5) * 6, h = (5 + 8 * rnd(i, 4)) * Q.tuft, sw = sin(S.t * 1.7 + i * 0.9 + x * 0.05) * 2.2 * (0.4 + Q.wind) + 1.5 * Q.wind, y = fy + 3 + 4 * rnd(i, 5) - abs(u - 0.5) * 6;
      g.strokeStyle = hx(cmul(i % 3 ? Q.gb : Q.ga, Q.keyC, (0.95 + 0.4 * rnd(i, 6)) * lv * (0.5 + 0.5 * Q.keyK))); g.lineWidth = 1.5 + rnd(i, 7); g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + sw * 0.3, y - h * 0.6, x + sw, y - h); g.stroke(); }
    g.restore(); };

  /* ================= Reserven i 2D =================
     Vennene har ikke pakken (ikke three.js), så dette er det de ser. Det faste (himmel, åser, bakke, trær, vegger) tegnes én gang til et eget lerret i bildets oppløsning (BAKE),
     og hvert bilde legger det på og tegner bare det som lever (LIVE): skyer og skyggene deres, strå i vinden, vann, støv og lys som skifter. Alt ligger på de samme plassene som i 3D (pr). */
  const round = Math.round, rgba = (c, a) => 'rgba(' + round(c01(c[0]) * 255) + ',' + round(c01(c[1]) * 255) + ',' + round(c01(c[2]) * 255) + ',' + (a == null ? 1 : a) + ')';
  const LC = (Q, a, k) => cmul(a, cadd(Q.shC, Q.keyC, Q.keyK * (k == null ? 0.75 : k)));   /* en farge lyst av stedet */
  const gy = z => 150 + FPX * CAM.cp[1] / max(0.6, CAM.cp[2] - z), gel = (cx, cz, rx, rz) => { const p = pr(cx, 0, cz), y0 = gy(cz - rz), y1 = gy(cz + rz); return [p[0], (y0 + y1) / 2, rx * p[2], (y1 - y0) / 2]; };
  const grad = (x, y0, y1, st) => { const g = x.createLinearGradient(0, y0, 0, y1); st.forEach((c, i) => g.addColorStop(i / (st.length - 1), rgba(c))); x.fillStyle = g; x.fillRect(0, y0, 512, y1 - y0 + 1); };
  const sblob = (x, cx, cy, rx, ry, col, a, core) => { if (!(rx > 0.2)) return; x.save(); x.translate(cx, cy); x.scale(1, max(0.02, ry / rx)); const g = x.createRadialGradient(0, 0, rx * (core || 0), 0, 0, rx); g.addColorStop(0, rgba(col, a)); g.addColorStop(1, rgba(col, 0)); x.fillStyle = g; x.beginPath(); x.arc(0, 0, rx, 0, TAU); x.fill(); x.restore(); };
  const poly = (x, pts, col) => { x.fillStyle = col; x.beginPath(); pts.forEach((p, i) => i ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1])); x.closePath(); x.fill(); };
  const line = (x, a, b, col, w) => { x.strokeStyle = col; x.lineWidth = w; x.beginPath(); x.moveTo(a[0], a[1]); x.lineTo(b[0], b[1]); x.stroke(); };
  const ell = (x, e, col, k, ky) => { x.fillStyle = col; x.beginPath(); x.ellipse(e[0], e[1], e[2] * (k || 1), max(0.5, e[3] * (ky || k || 1)), 0, 0, TAU); x.fill(); };
  const ridge = (x, sd, hh, col, x0, x1) => { const cut = x0 != null; x0 = x0 == null ? -10 : x0; x1 = x1 == null ? 522 : x1; x.fillStyle = col; x.beginPath(); x.moveTo(x0, 152); for (let px = x0; px <= x1; px += 6) x.lineTo(px, 150 - (3 + hh * C.fbm1(px * 0.008, sd, 3)) * (cut ? sst(x0, x0 + 40, px) : 1)); x.lineTo(x1, 152); x.closePath(); x.fill(); };
  /* strå og småting strødd på bakken i perspektiv (flest nær kameraet): hf(x, z, i) gir høyden i enheter (0 = ingen) */
  const strokes = (x, n, sd, colf, hf, wf) => { for (let i = 0; i < n; i++) { const Dd = 5 + 200 * Math.pow(rnd(i, sd), 2.2), X0 = CAM.cp[0] + (rnd(i, sd + 1) - 0.5) * (20 + Dd * 1.1), Z0 = CAM.cp[2] - Dd, h = hf(X0, Z0, i); if (!(h > 0)) continue; const p = pr(X0, 0, Z0); if (p[0] < -6 || p[0] > 518) continue;
      x.strokeStyle = colf(X0, Z0, i); x.lineWidth = max(0.7, (wf || 0.12) * p[2]); x.beginPath(); x.moveTo(p[0], p[1]); x.lineTo(p[0] + (rnd(i, sd + 2) - 0.5) * h * p[2] * 0.4, p[1] - h * p[2]); x.stroke(); } };
  const mkBl = (n, sd, D0, D1, hf) => { const L = []; for (let i = 0; i < n * 8 && L.length < n; i++) { const Dd = D0 + (D1 - D0) * Math.pow(rnd(i, sd), 1.6), X0 = CAM.cp[0] + (rnd(i, sd + 1) - 0.5) * (12 + Dd * 1.05), Z0 = CAM.cp[2] - Dd, h = hf(X0, Z0, i); if (!(h > 0)) continue; const p = pr(X0, 0, Z0); if (p[0] < -4 || p[0] > 516) continue; L.push({ x: p[0], y: p[1], h: h * p[2], wx: X0, wz: Z0, r: rnd(i, sd + 3) }); } return L; };
  const tree2 = (x, Q, p, h, r) => { const b = pr(p[0], 0, p[1]), t = pr(p[0], h * 0.6, p[1]), dark = LC(Q, cmul(Q.ga, W1, 0.72), 0.35), light = LC(Q, cmul(Q.gb, W1, 1.02), 0.95); line(x, b, t, rgba(LC(Q, [0.4, 0.29, 0.18], 0.6)), max(1, r * 0.26 * b[2]));
    for (const [dx, dy, kk] of [[0, 0, 1], [-0.55, -0.28, 0.7], [0.5, -0.2, 0.74], [0.1, 0.42, 0.62]]) { const c = pr(p[0] + dx * r, h * 0.74 + dy * r, p[1]), rr = r * kk * c[2] * 0.95; x.fillStyle = rgba(dark); x.beginPath(); x.arc(c[0], c[1], rr, 0, TAU); x.fill(); sblob(x, c[0] - rr * 0.28, c[1] - rr * 0.32, rr * 0.82, rr * 0.72, light, 0.9, 0.2); } };
  const palm2 = (x, bx, by, h, lean, sd, col, tc) => { const tx = bx - sin(lean) * h, ty = by - cos(lean) * h; x.strokeStyle = tc; x.lineWidth = max(1, h * 0.05); x.beginPath(); x.moveTo(bx, by); x.quadraticCurveTo(bx - sin(lean) * h * 0.3, by - h * 0.6, tx, ty); x.stroke(); x.strokeStyle = col; x.lineWidth = max(1, h * 0.07);
    for (let i = 0; i < 7; i++) { const a = -PI + (i + 0.5) / 7 * PI + (rnd(i, sd) - 0.5) * 0.3, L = h * (0.42 + 0.14 * rnd(i, sd + 1)); x.beginPath(); x.moveTo(tx, ty); x.quadraticCurveTo(tx + cos(a) * L * 0.6, ty + sin(a) * L * 0.6 - L * 0.1, tx + cos(a) * L, ty + sin(a) * L * 0.5 + L * 0.32); x.stroke(); } };
  const pine2 = (x, p, h, col, edge) => { const b = pr(p[0], 0, p[1]), s = b[2]; x.fillStyle = col; x.fillRect(b[0] - h * 0.03 * s, b[1] - h * 0.36 * s, h * 0.06 * s, h * 0.36 * s); for (let i = 0; i < 4; i++) { const yb = b[1] - h * (0.18 + i * 0.19) * s, yt = yb - h * 0.36 * s, w = h * (0.2 - i * 0.035) * s; poly(x, [[b[0] - w, yb], [b[0] + w, yb], [b[0], yt]], col); line(x, [b[0] - w, yb], [b[0], yt], edge, 0.8); } };
  /* det levende: skyer, skyggene deres på bakken (samme funksjon som lyset på figurene), strå i vinden, støv som svever, fugler */
  const clouds2 = (Q, S) => { for (let i = 0; i < 6; i++) { const x = ((rnd(i, 51) * 700 + S.t * (2 + 3 * rnd(i, 52)) * (0.5 + Q.wind)) % 700) - 90; C.blob(x, 34 + 70 * rnd(i, 53), 80 + 50 * rnd(i, 54), hx(Q.clL), 0.5 * Q.cl, 0, 0.24); } };
  const shadows2 = (Q, S) => { if (!Q.cs) return; const g = C.g, ct = ctOf(Q, S.t), col = hx(cmul(Q.shC, W1, 0.3)); g.save(); g.beginPath(); g.rect(0, 151, 512, 233); g.clip();
    for (const Dd of [13, 24, 42, 72, 120]) for (let X0 = -64; X0 <= 64; X0 += 16) { const z = CAM.cp[2] - Dd, xw = X0 * (0.4 + Dd / 60), cs = cloudSh(xw, z, ct); if (cs < 0.05) continue; const p = pr(xw, 0, z); if (p[0] < -240 || p[0] > 752) continue; C.blob(p[0], p[1], min(230, 13 * (0.4 + Dd / 60) * p[2]), col, 0.42 * Q.cs * cs, 0, 0.3); } g.restore(); };
  const blades2 = (S, Q, L, c0, c1, w) => { if (!L || !L.length) return; const g = C.g, t = S.t; g.save(); g.lineCap = 'round'; g.lineWidth = w; for (let c = 0; c < 2; c++) { g.strokeStyle = c ? c1 : c0; g.beginPath();
      for (let i = c; i < L.length; i += 2) { const b = L[i], wv = sin((b.wx * 0.95 + b.wz * 0.3) * 0.21 - t * 1.7 + sin(b.wz * 0.09 + t * 0.23) * 2) * 0.5 + 0.5, sw = ((0.3 + 0.9 * wv) * Q.wind * 0.9 + 0.1 * sin(t * (1.4 + b.r) + i)) * b.h; g.moveTo(b.x, b.y); g.quadraticCurveTo(b.x + sw * 0.3, b.y - b.h * 0.6, b.x + sw, b.y - b.h); } g.stroke(); } g.restore(); };
  const dots2 = (S, n, sd, x0, y0, w, h, col, a, r, add) => { for (let i = 0; i < n; i++) { const u = (S.t * (0.012 + 0.012 * rnd(i, sd)) + rnd(i, sd + 1)) % 1; C.blob(x0 + w * rnd(i, sd + 2) + 6 * sin(S.t * 0.5 + i), y0 + h * (1 - u) + 3 * sin(S.t * 0.7 + i * 2), r * (0.7 + 0.6 * rnd(i, sd + 3)), col, a * sin(u * PI) * (0.6 + 0.4 * sin(S.t * 1.3 + i)), add); } };
  const birds2 = (S, n, cx, cy, R, col) => { const g = C.g, t = S.t; g.save(); g.strokeStyle = col; g.lineWidth = 1.2; g.lineCap = 'round'; g.beginPath(); for (let i = 0; i < n; i++) { const a = rnd(i, 66) * TAU + t * (0.16 + 0.1 * rnd(i, 65)), x = cx + cos(a) * R * (0.5 + 0.5 * rnd(i, 64)) + (rnd(i, 61) - 0.5) * R, y = cy + sin(a) * R * 0.16 + rnd(i, 62) * 18, f = 2 + 2 * sin(t * 7.5 + i * 3) * (0.5 + 0.5 * sin(t * 0.7 + i));
      g.moveTo(x - 4.5, y - f); g.quadraticCurveTo(x - 2, y - f * 0.2, x, y); g.quadraticCurveTo(x + 2, y - f * 0.2, x + 4.5, y - f); } g.stroke(); g.restore(); };
  const BAKE = {}, LIVE = {};
  /* ---------- enga ---------- */
  BAKE.field = (x, Q, D) => { const free = (X0, Z0) => hypot(X0, Z0) > 7.4 && abs(X0 - pathX(Q, Z0)) > Q.path[1] + 0.9, tall = (X0, Z0) => patchK(X0, Z0) > 0.36;
    grad(x, 0, 151, [Q.zen, cmix(Q.zen, Q.hor, 0.62), Q.hor]); ridge(x, 21, 26, rgba(cmix(Q.rdg, Q.hz, 0.7))); ridge(x, 37, 13, rgba(cmix(Q.rdg, Q.hz, 0.42)));
    x.fillStyle = rgba(cmix(cmul(Q.rdg, W1, 0.62), Q.hz, 0.16)); for (let i = 0; i < 64; i++) { const r = 3.5 + 4 * rnd(i, 6); x.beginPath(); x.arc(i * 8.5 + rnd(i, 5) * 8 - 10, 151.5 - r * 0.45, r, 0, TAU); x.fill(); }
    grad(x, 150, 384, [LC(Q, cmix(Q.gb, Q.fogC, 0.4)), LC(Q, cmix(Q.ga, Q.gb, 0.7)), LC(Q, cmix(Q.ga, Q.gb, 0.45))]);
    for (let i = 0; i < 420; i++) { const Dd = 9 + 190 * Math.pow(rnd(i, 81), 1.8), X0 = CAM.cp[0] + (rnd(i, 82) - 0.5) * (16 + Dd * 1.1), Z0 = CAM.cp[2] - Dd; if (!free(X0, Z0) || !tall(X0, Z0)) continue; const e = gel(X0, Z0, 3.4, 2.6); sblob(x, e[0], e[1], e[2], max(1.5, e[3]), LC(Q, cmul(Q.ga, W1, 0.6)), 0.5, 0.2); }
    const Lp = [], Rp = []; for (let z = 15; z > -520; z -= (z > -60 ? 3 : 24)) { Lp.push(pr(pathX(Q, z) - Q.path[1], 0, z)); Rp.push(pr(pathX(Q, z) + Q.path[1], 0, z)); } poly(x, Lp.concat(Rp.reverse()), rgba(LC(Q, cmix(Q.ra, Q.rb, 0.6))));
    const e = gel(0, 0, 6.6, 6.6); sblob(x, e[0], e[1], e[2] * 1.1, e[3] * 1.15, LC(Q, Q.ca, 0.6), Q.clk * 0.8, 0.55); sblob(x, e[0], e[1], e[2] * 0.55, e[3] * 0.55, LC(Q, Q.rb, 0.6), 0.3, 0.2);
    strokes(x, 1100, 11, (X0, Z0, i) => rgba(LC(Q, cmix(Q.ga, Q.gb, rnd(i, 9)), (tall(X0, Z0) ? 0.5 : 0.7) + 0.3 * rnd(i, 8))), (X0, Z0) => free(X0, Z0) ? (tall(X0, Z0) ? 1.8 : 0.6) : 0);
    for (let i = 0; i < 110; i++) { const Dd = 15 + 70 * rnd(i, 71), X0 = CAM.cp[0] + (rnd(i, 72) - 0.5) * (14 + Dd), Z0 = CAM.cp[2] - Dd; if (!free(X0, Z0) || tall(X0, Z0)) continue; const p = pr(X0, 0.5, Z0), q = min(2.6, max(1.3, 0.17 * p[2])); x.fillStyle = ['#ffd94d', '#fffaf2', '#f28098'][i % 3]; x.fillRect(p[0], p[1], q, q); }
    const wc = rgba(LC(Q, [0.46, 0.33, 0.2], 0.7)); let pp = null; for (let i = 0; i < 20; i++) { const z = 8 - i * 6.5, X0 = pathX(Q, z) + Q.path[1] + 1.5, a = pr(X0, 0, z); line(x, a, pr(X0, 2.3, z), wc, max(1, 0.45 * a[2])); if (pp) for (const yy of [1.9, 1.05]) line(x, pr(X0, yy, z), pr(pp[0], yy, pp[1]), wc, max(0.8, 0.22 * a[2])); pp = [X0, z]; }
    for (const [xs, Dd, h, r] of TRE.slice().sort((a, b) => b[1] - a[1])) { const p = at(xs, Dd), sh = gel(p[0] + 0.887 * h * 0.7, p[1] - 0.887 * h * 0.7, r * 1.35, r); sblob(x, sh[0], sh[1], sh[2], max(2, sh[3]), [0.04, 0.1, 0.06], 0.36, 0.2); tree2(x, Q, p, h, r); }
    for (const [xs, Dd, r] of RCK) { const p = at(xs, Dd), b = pr(p[0], 0, p[1]), rr = r * b[2]; x.fillStyle = rgba(LC(Q, [0.42, 0.42, 0.4], 0.3)); x.beginPath(); x.ellipse(b[0], b[1] - rr * 0.3, rr, rr * 0.6, 0, 0, TAU); x.fill(); sblob(x, b[0] - rr * 0.25, b[1] - rr * 0.5, rr * 0.7, rr * 0.4, LC(Q, [0.64, 0.62, 0.58], 0.9), 0.9, 0.2); }
    D.bl = mkBl(90, 5, 9, 80, (X0, Z0) => free(X0, Z0) && tall(X0, Z0) ? 2 : 0).concat(mkBl(30, 7, 12, 34, (X0, Z0) => { const r = hypot(X0, Z0); return r > 7.4 && r < 10 ? 1.1 : 0; })); };
  LIVE.field = (Q, S, lv, D) => { const t = S.t; blades2(S, Q, D.bl, hx(LC(Q, Q.gb, 0.85)), hx(LC(Q, cmul(Q.ga, W1, 0.85), 0.7)), 1.5); shadows2(Q, S); clouds2(Q, S);
    for (let i = 0; i < 8; i++) { const u = (t * (0.05 + 0.03 * rnd(i, 91)) + rnd(i, 92)) % 1; C.blob(-20 + 560 * u, 120 + 130 * rnd(i, 93) + 10 * sin(t * 1.3 + i * 2), 2, '#ffffff', 0.75 * sin(u * PI), 0, 0.6); } birds2(S, 3, 96, 78, 60, '#28303c'); };
  /* ---------- skogen ---------- */
  BAKE.forest = (x, Q, D) => { grad(x, 0, 160, [cmul(Q.zen, W1, 0.9), cmix(Q.zen, Q.hor, 0.5), Q.hor]); sblob(x, 40, 10, 260, 150, Q.sunC, 0.28);
    for (let i = 0; i < 150; i++) { const cx = rnd(i, 3) * 540 - 14, cy = rnd(i, 4) * rnd(i, 5) * 95, r = 8 + 16 * rnd(i, 6), lit = rnd(i, 7) > 0.62 + cx / 1400; sblob(x, cx, cy, r, r * 0.7, lit ? Q.clL : Q.clD, lit ? 0.5 : 0.75, 0.3); }
    for (let k = 0; k < 3; k++) { const n = 16 - k * 3; for (let i = 0; i < n; i++) { const cx = (i + rnd(i, 20 + k)) * (540 / n) - 10, w = (3 + 4 * rnd(i, 30 + k)) * (1 + 0.5 * k); if (rnd(i, 40 + k) < 0.3 || (k === 2 && cx > 322 && cx < 440)) continue; x.fillStyle = rgba(cmix(Q.rdg, Q.hor, 0.62 - 0.26 * k), 0.55 + 0.2 * k); x.fillRect(cx - w / 2, 30 - k * 14, w, 124 + k * 15); } }
    ridge(x, 51, 9, rgba(cmix(Q.clD, Q.hor, 0.45))); grad(x, 150, 384, [LC(Q, cmix(Q.ga, Q.fogC, 0.6), 0.3), LC(Q, cmix(Q.ga, Q.gb, 0.4), 0.2), LC(Q, Q.ga, 0.15)]);
    for (let i = 0; i < 46; i++) { const Dd = 8 + 110 * rnd(i, 61) * rnd(i, 62), e = gel(CAM.cp[0] + (rnd(i, 63) - 0.5) * (16 + Dd), CAM.cp[2] - Dd, 1.2 + 2.2 * rnd(i, 64), 1 + 1.6 * rnd(i, 65)); sblob(x, e[0], e[1], e[2], max(1, e[3]), LC(Q, Q.gb, 1.1), 0.5, 0.3); }
    const e = gel(0, 0, 7.4, 7.4); sblob(x, e[0], e[1], e[2] * 1.1, e[3] * 1.15, LC(Q, Q.ca, 0.95), Q.clk, 0.5);
    const fern = (X0, Z0) => { const l = laneD(X0, Z0); return l > 7.8 ? (0.45 + 1.15 * sst(0.45, 0.75, vn2(X0 * 0.09 + 3, Z0 * 0.09 + 7))) * sst(7.8, 13, l) : 0; };
    strokes(x, 1300, 13, (X0, Z0, i) => rgba(LC(Q, cmix(cmul(Q.ga, W1, 0.7), cmul(Q.gb, W1, 0.9), rnd(i, 9)), 0.2 + 0.5 * rnd(i, 8) * rnd(i, 7))), fern, 0.2);
    for (const [xs, Dd, r] of TRK.slice().sort((a, b) => b[1] - a[1])) { const p = at(xs, Dd), b = pr(p[0], 0, p[1]), w = r * b[2], fg = c01(1 - Dd / 150), cA = cmix(Q.fogC, LC(Q, [0.2, 0.15, 0.1], 0.3), 0.35 + 0.65 * fg), cB = cmix(Q.fogC, LC(Q, [0.36, 0.28, 0.19], 0.8), 0.35 + 0.65 * fg), g2 = x.createLinearGradient(b[0] - w, 0, b[0] + w, 0);
      g2.addColorStop(0, rgba(cB)); g2.addColorStop(0.3, rgba(cmix(cA, cB, 0.4))); g2.addColorStop(1, rgba(cA)); sblob(x, b[0], b[1], w * 3.4, max(1.5, w * 0.9), [0, 0, 0], 0.42, 0.2); x.fillStyle = g2; x.fillRect(b[0] - w * 0.9, -4, w * 1.8, b[1] + 4 - w * 0.5);
      poly(x, [[b[0] - w * 1.9, b[1]], [b[0] + w * 1.9, b[1]], [b[0] + w * 0.85, b[1] - w * 2.6], [b[0] - w * 0.85, b[1] - w * 2.6]], rgba(cmix(cA, cB, 0.3))); }
    const lp = at(160, 42), lb = pr(lp[0], 1.3, lp[1]), lw = 5.3 * lb[2], lh = 1.5 * lb[2]; sblob(x, lb[0], lb[1] + lh, lw * 1.2, lh * 0.8, [0, 0, 0], 0.4, 0.2); x.fillStyle = rgba(LC(Q, [0.24, 0.18, 0.12], 0.4)); x.beginPath(); x.ellipse(lb[0], lb[1], lw, lh, -0.03, 0, TAU); x.fill(); sblob(x, lb[0], lb[1] - lh * 0.6, lw * 0.9, lh * 0.6, LC(Q, Q.gb, 0.8), 0.85, 0.2);
    D.bl = mkBl(70, 5, 9, 70, (X0, Z0) => fern(X0, Z0) > 0.9 ? 1.6 : 0);
    D.sh = BMS.map(([xs, Dd, a]) => [xs, gy(CAM.cp[2] - Dd), a]); };
  LIVE.forest = (Q, S, lv, D) => { const g = C.g, t = S.t, T2 = max(0, t - 100), sc = hx(Q.sunC); blades2(S, Q, D.bl, hx(LC(Q, Q.gb, 0.7)), hx(LC(Q, cmul(Q.ga, W1, 0.8), 0.5)), 1.6);
    D.sh.forEach(([xs, yg, a], i) => C.shaft(xs - 0.52 * 260, yg - 0.85 * 260, -0.55, 262, 9, 30 + 6 * (i % 3), sc, a * 0.42 * (0.72 + 0.28 * sin(T2 * 0.23 + i * 1.9)) * (0.8 + 0.2 * lv)));
    for (let i = 0; i < 4; i++) C.blob(120 + 95 * i + 20 * rnd(i, 3), 215 + 60 * rnd(i, 4), 46, sc, 0.07 * (0.5 + 0.5 * sin(t * 0.6 + i * 1.7)), 1, 0.3);
    dots2(S, 16, 21, 30, 20, 450, 170, '#f4ffc8', 0.55, 1.7, 1);
    for (let i = 0; i < 6; i++) { const u = (t * (0.03 + 0.02 * rnd(i, 31)) + rnd(i, 32)) % 1; g.save(); g.translate(60 + 400 * rnd(i, 33) + 30 * sin(t * 0.9 + i * 2) + 40 * u, -10 + 250 * u); g.rotate(t * 1.7 + i * 2); g.fillStyle = ['#d8e870', '#8ab83c', '#b8d050'][i % 3]; g.globalAlpha = sin(u * PI); g.fillRect(-2.6, -1.1, 5.2, 2.2); g.restore(); } };
  /* ---------- hula ---------- */
  BAKE.cave = (x, Q, D) => { const VX = 256 + FPX * 2.4 / 400, bc = Q.beam[3]; grad(x, 0, 170, [Q.zen, Q.hor, cmul(Q.hor, W1, 1.3)]); grad(x, 166, 384, [LC(Q, cmix(Q.ga, Q.fogC, 0.55), 0.3), LC(Q, cmix(Q.ga, Q.gb, 0.5), 0.5), LC(Q, Q.gb, 0.55)]);
    for (let i = 0; i < 260; i++) { const Dd = 7 + 120 * Math.pow(rnd(i, 11), 2), p = pr(CAM.cp[0] + (rnd(i, 12) - 0.5) * (16 + Dd), 0, CAM.cp[2] - Dd), q = max(1, 0.3 * p[2] * rnd(i, 13)); x.fillStyle = rgba(LC(Q, cmul(Q.ga, W1, 0.55), 0.4), 0.6); x.fillRect(p[0], p[1], q * 1.6, q * 0.6); }
    const pl = gel(-16, -14, 8, 8); sblob(x, pl[0], pl[1], pl[2] * 1.2, pl[3] * 1.3, cmul(Q.gb, bc, 1.5), 0.5, 0.1);
    const pd = gel(10, -16, 4.1, 2.4); ell(x, pd, rgba(LC(Q, cmul(Q.ga, W1, 0.4), 0.2)), 1.12); ell(x, pd, rgba(cadd(cmul(Q.fogC, W1, 1.6), bc, 0.16)));
    for (const sg of [-1, 1]) { const X0 = sg < 0 ? 0 : 512; poly(x, [[X0, -4], [X0, 240], [VX + sg * 70, 172], [VX + sg * 40, 96], [VX + sg * 60, -4]], rgba(LC(Q, Q.wa, 0.3)));
      for (let i = 0; i < 46; i++) { const u = Math.pow(rnd(i, 21 + sg), 0.8), v = rnd(i, 23 + sg), cx = mix(X0, VX + sg * 55, u), cy = mix(-4, mix(236, 170, u), v), r = 8 + 30 * (1 - u) * rnd(i, 25 + sg), a = rnd(i, 27 + sg) * TAU;
        poly(x, [0, 2.1, 4.2].map(o => [cx + cos(a + o) * r * (0.7 + 0.6 * rnd(i + o, 29)), cy + sin(a + o) * r * (0.7 + 0.6 * rnd(i + o, 30))]), rgba(cmix(Q.fogC, LC(Q, cmix(Q.wa, Q.wb, rnd(i, 31 + sg)), 0.25 + 0.6 * rnd(i, 33 + sg) * (sg < 0 ? 1.2 : 0.7)), 1 - 0.75 * u), 0.7)); } }
    poly(x, [[0, -4], [512, -4], [512, 20], [VX + 60, 44], [VX - 60, 44], [0, 20]], rgba(LC(Q, cmul(Q.wa, W1, 0.7), 0.1)));
    for (let i = 0; i < 26; i++) { const cx = rnd(i, 41) * 520 - 4, far = rnd(i, 42), len = (12 + 52 * rnd(i, 43) * rnd(i, 44)) * (1 - 0.6 * far), w = 3 + len * 0.16, y0 = far * 40 - 4, c = cmix(Q.fogC, LC(Q, cmix(Q.wa, Q.wb, 0.4), 0.3), 1 - 0.7 * far); poly(x, [[cx - w, y0], [cx + w, y0], [cx, y0 + len]], rgba(c)); line(x, [cx - w, y0], [cx, y0 + len], rgba(cmix(c, cmul(Q.wb, bc, 1.2), 0.5), 0.7), 0.8); }
    for (const [X0, Z0, r, sy] of CVB) { const b = pr(X0, 0, Z0), rr = r * b[2], fg = c01(1 - (CAM.cp[2] - Z0) / 150); if (b[0] < -40 || b[0] > 552) continue; x.fillStyle = rgba(cmix(Q.fogC, LC(Q, Q.wa, 0.25), 0.3 + 0.7 * fg)); x.beginPath(); x.ellipse(b[0], b[1] - rr * sy * 0.4, rr, rr * sy * 0.75, 0, 0, TAU); x.fill(); sblob(x, b[0] - rr * 0.3, b[1] - rr * sy * 0.7, rr * 0.7, rr * 0.4, cmul(Q.wb, bc, 1.1), 0.5 * fg, 0.2); }
    for (const [xs, Dd, h] of STG) { const p = at(xs, Dd), b = pr(p[0], 0, p[1]), w = (0.5 + h * 0.14) * b[2], c = cmix(Q.fogC, LC(Q, cmix(Q.wa, Q.wb, 0.5), 0.35), c01(1.1 - Dd / 150)); poly(x, [[b[0] - w, b[1]], [b[0] + w, b[1]], [b[0], b[1] - h * b[2]]], rgba(c)); }
    D.pd = pd; };
  LIVE.cave = (Q, S, lv, D) => { const g = C.g, t = S.t, bc = hx(Q.beam[3]), k = 0.55 + 0.45 * lv; C.shaft(92, -30, -0.066, 216, 16, 62, bc, 0.5 * k); dots2(S, 14, 31, 78, 0, 56, 180, '#fff2d8', 0.6 * k, 1.5, 1);
    g.save(); g.lineWidth = 1; for (let i = 0; i < 3; i++) { const tt = (t / 3.4 + i * 0.37) % 1, cx = D.pd[0] + sin(i * 2.4) * 1.6 * 12.5, cy = D.pd[1] + cos(i * 1.7) * 1.2; if (tt > 0.86) { const kk = (tt - 0.86) / 0.14, y = cy * kk * kk; g.strokeStyle = 'rgba(220,235,255,.7)'; g.beginPath(); g.moveTo(cx, y - 7); g.lineTo(cx, y); g.stroke(); }
      else { g.strokeStyle = 'rgba(255,236,200,' + (0.5 * (1 - tt)).toFixed(3) + ')'; g.beginPath(); g.ellipse(cx, cy, 4 + tt * 30, 0.8 + tt * 4, 0, 0, TAU); g.stroke(); } } g.restore();
    C.fogBand(208, { h: 30, n: 5, seed: 7, col: hx(cmix(Q.gb, Q.keyC, 0.5)), a: 0.1, spd: 3 }); };
  /* ---------- stranda ---------- */
  BAKE.beach = (x, Q, D) => { const wA = LC(Q, Q.wa, 0.75), wB = LC(Q, Q.wb, 0.75), sandD = LC(Q, cmix(Q.ga, Q.gb, 0.6), 0.6), sandW = LC(Q, cmul(Q.ga, W1, 0.72), 0.55), gc = rgba(LC(Q, [0.2, 0.5, 0.2], 0.5)), tc = rgba(LC(Q, [0.42, 0.32, 0.2], 0.5));
    grad(x, 0, 151, [Q.zen, cmix(Q.zen, Q.hor, 0.6), Q.hor]); sblob(x, 118, -30, 240, 200, Q.sunC, 0.4); ridge(x, 21, 22, rgba(cmix(Q.rdg, Q.hz, 0.7)), 345, 522); ridge(x, 37, 10, rgba(cmix(Q.rdg, Q.hz, 0.42)), 330, 522);
    grad(x, 150, 384, [cmix(wB, Q.hor, 0.25), cmix(wB, wA, 0.45), wA, cmix(wA, LC(Q, Q.gb), 0.25)]);
    for (const [xs, Dd, r, ps] of ISL) { const p = at(xs, Dd), e = gel(p[0], p[1], r * 1.8, r * 1.8), b = pr(p[0], 0, p[1]); x.fillStyle = rgba(cmix(sandD, Q.hor, 0.25)); x.beginPath(); x.ellipse(e[0], e[1] - r * 0.05 * b[2], e[2], max(1.5, r * 0.11 * b[2]), 0, 0, TAU); x.fill(); for (const [dx, h, lean] of ps) palm2(x, b[0] + dx * b[2], b[1] - r * 0.08 * b[2], h * b[2], lean, dx + 3, gc, tc); }
    const e = gel(0.5, -0.5, 10, 7.5); sblob(x, e[0], e[1], e[2] * 1.5, e[3] * 2, cmix(wA, sandD, 0.55), 0.7, 0.55); ell(x, e, rgba(sandW), 1.06, 1.14); ell(x, e, rgba(sandD)); sblob(x, e[0], e[1], e[2] * 0.6, e[3] * 0.6, LC(Q, Q.ca, 0.65), 0.6, 0.2);
    sblob(x, 213, 300, 760, 50, cmix(wA, sandD, 0.55), 0.7, 0.75); x.fillStyle = rgba(sandW); x.beginPath(); x.ellipse(213, 676, 900, 404, 0, 0, TAU); x.fill(); x.fillStyle = rgba(sandD); x.beginPath(); x.ellipse(213, 680, 900, 400, 0, 0, TAU); x.fill();
    D.isl = e; };
  LIVE.beach = (Q, S, lv, D) => { const g = C.g, t = S.t, T2 = max(0, t - 100), e = D.isl; shadows2(Q, S); clouds2(Q, S);
    for (let i = 0; i < 26; i++) { const a = Math.pow(max(0, sin(t * (2 + 3 * rnd(i, 3)) + i * 7)), 3), u = rnd(i, 2); C.blob(118 + (rnd(i, 1) - 0.5) * (60 + 190 * u), 153 + 62 * u * u, 1.4 + 1.8 * u, '#ffffff', a * 0.9, 1, 0.5); }
    g.save(); g.beginPath(); g.rect(0, 151, 512, 233); g.ellipse(e[0], e[1], e[2] * 1.07, e[3] * 1.16, 0, 0, TAU); g.clip('evenodd'); g.strokeStyle = '#ffffff'; g.lineCap = 'round';
    for (let i = 0; i < 5; i++) { const u = (t * 0.045 + i / 5) % 1, y = gy(CAM.cp[2] - (30 + 150 * (1 - u) * (1 - u))); g.globalAlpha = sin(u * PI) * 0.32; g.lineWidth = 0.8 + 1.4 * u; g.beginPath(); for (let px = -8; px <= 520; px += 16) { const yy = y + sin(px * 0.03 + i * 2 + t * 0.6) * (1 + 1.5 * u); px < 0 ? g.moveTo(px, yy) : g.lineTo(px, yy); } g.stroke(); }
    g.restore(); g.save(); g.strokeStyle = '#ffffff'; g.lineCap = 'round'; const sw = sin(t * 0.8);
    for (const [k, a, w, off] of [[1.07 + 0.035 * sw, 0.8, 2.2, 0], [1.15 + 0.05 * sw, 0.35, 1.2, 9]]) { g.globalAlpha = a * (0.75 + 0.25 * sw); g.lineWidth = w; g.setLineDash([9, 5, 3, 6]); g.lineDashOffset = -t * 5 + off; g.beginPath(); g.ellipse(e[0], e[1], e[2] * k, e[3] * (k + 0.07), 0, 0, TAU); g.stroke(); g.beginPath(); g.ellipse(213, 680, 900 * (1 + (k - 1) * 0.02), 400 + (k - 1) * 110, 0, PI * 1.25, PI * 1.75); g.stroke(); }
    g.setLineDash([]); g.restore();
    const bx = 256 + (-150 + ((T2 * 0.7) % 260) + 5.4) * 1.683; g.save(); g.fillStyle = '#f4f6fa'; g.fillRect(bx - 7, 152.2, 15, 2.6); g.beginPath(); g.moveTo(bx, 151.5); g.lineTo(bx, 130); g.lineTo(bx + 11, 151); g.closePath(); g.fill(); g.beginPath(); g.moveTo(bx - 1, 151.5); g.lineTo(bx - 1, 135); g.lineTo(bx - 7, 151); g.closePath(); g.fill(); g.restore();
    birds2(S, 4, 170, 46, 150, '#f4f6fa'); };
  /* ---------- dojoen ---------- */
  BAKE.dojo = (x, Q, D) => { const ZB = -40, P = (X0, Y0, Z0) => pr(X0, Y0, Z0 == null ? ZB : Z0), wd = LC(Q, Q.wood, 0.4), wdL = LC(Q, cmul(Q.wood, W1, 1.5), 0.5), pap = cmul(Q.paper, cadd(Q.shC, Q.keyC, 0.5)), xl = P(-27.3, 0)[0], xr = P(24, 0)[0], yf = P(0, 0)[1], y26 = P(0, 2.6)[1], y136 = P(0, 13.6)[1], y16 = P(0, 16)[1];
    x.fillStyle = rgba(LC(Q, cmul(Q.wood, W1, 0.5), 0.25)); x.fillRect(0, 0, 512, 384); grad(x, yf - 1, 384, [LC(Q, cmix(Q.ga, Q.paper, 0.35), 0.75), LC(Q, cmix(Q.ga, Q.gb, 0.5), 0.6), LC(Q, Q.gb, 0.55)]);
    x.strokeStyle = rgba(LC(Q, cmul(Q.ga, W1, 0.5), 0.4), 0.55); x.lineWidth = 0.8; x.beginPath(); for (let i = -40; i < 40; i++) { const a = P(i * 1.7, 0, ZB), b = P(i * 1.7, 0, 18); x.moveTo(a[0], a[1]); x.lineTo(b[0], b[1]); } x.stroke();
    const rg = gel(0, 0, 6.6, 6.6); x.strokeStyle = rgba([0.93, 0.9, 0.82], 0.6); x.lineWidth = 1.6; x.beginPath(); x.ellipse(rg[0], rg[1], rg[2], rg[3], 0, 0, TAU); x.stroke();
    /* bakveggen: papirfelt i sprosser, brystpanel, bjelke og stolper */
    const pg = x.createLinearGradient(xl, 0, xr, 0); pg.addColorStop(0, rgba(cmul(pap, W1, 0.8))); pg.addColorStop(1, rgba(cmul(pap, W1, 1.02))); x.fillStyle = pg; x.fillRect(xl, y136, xr - xl, y26 - y136);
    x.strokeStyle = rgba(cmul(wd, W1, 0.9), 0.55); x.lineWidth = 0.9; x.beginPath(); for (let X0 = -27.3; X0 < 24; X0 += 1.3) { const a = P(X0, 2.6); x.moveTo(a[0], y26); x.lineTo(a[0], y136); } for (let Y0 = 2.6; Y0 < 13.6; Y0 += 1.83) { const a = P(0, Y0); x.moveTo(xl, a[1]); x.lineTo(xr, a[1]); } x.stroke();
    x.fillStyle = rgba(cmul(wd, W1, 0.85)); for (let X0 = -27.3; X0 < 24.1; X0 += 6.5) x.fillRect(P(X0, 0)[0] - 1.6, y136, 3.2, y26 - y136); x.fillStyle = rgba(wd); x.fillRect(xl, y26, xr - xl, yf - y26); x.fillStyle = rgba(cmul(wd, W1, 0.8)); x.fillRect(xl, y16, xr - xl, y136 - y16);
    const sa = P(-17.8, 12.8), sb = P(-13.2, 4), sc = P(-15.5, 8.4); x.fillStyle = rgba(cmul(wd, W1, 0.6)); x.fillRect(sa[0], sa[1], sb[0] - sa[0], sb[1] - sa[1]); x.fillStyle = rgba(cmul([0.93, 0.9, 0.82], cadd(Q.shC, Q.keyC, 0.36))); x.fillRect(sa[0], sa[1] + 4, sb[0] - sa[0], sb[1] - sa[1] - 8); x.strokeStyle = 'rgba(20,18,24,.85)'; x.lineWidth = 2.4; x.beginPath(); x.arc(sc[0], sc[1], 1.4 * sa[2], 1.2, 1.2 + TAU * 0.9); x.stroke();
    x.fillStyle = rgba(wdL); for (const X0 of [-27, -14, -1, 23.6]) x.fillRect(P(X0, 0)[0] - 5, y16, 10, yf - y16);
    /* veggene til siden, taket med to bjelker, og dørene mot hagen helt til høyre */
    poly(x, [[0, 150 - (150 - y16) * 256 / (256 - xl)], [xl, y16], [xl, yf], [0, 150 + (yf - 150) * 256 / (256 - xl)]], rgba(cmul(wd, W1, 0.8))); poly(x, [[512, 150 - (150 - y16) * 256 / (xr - 256)], [xr, y16], [xr, yf], [512, 150 + (yf - 150) * 256 / (xr - 256)]], rgba([0.7, 0.84, 0.62]));
    for (const z of [-36, -27]) { const a = P(-27.3, 15.3, z), b = P(24, 15.3, z); x.fillStyle = rgba(wdL); x.fillRect(a[0], a[1] - 0.65 * a[2], b[0] - a[0], 1.3 * a[2]); }
    /* tromma og stativet */ const dc = P(-21, 5.2, -32.25), dr = 2.9 * dc[2]; x.strokeStyle = rgba(cmul(wd, W1, 0.6)); x.lineWidth = 3; x.beginPath(); x.moveTo(dc[0] - dr * 0.7, dc[1] + dr * 0.6); x.lineTo(dc[0] - dr * 1.1, P(0, 0, -33)[1]); x.moveTo(dc[0] + dr * 0.7, dc[1] + dr * 0.6); x.lineTo(dc[0] + dr * 1.1, P(0, 0, -33)[1]); x.stroke();
    x.fillStyle = rgba(LC(Q, [0.52, 0.14, 0.1], 0.5)); x.beginPath(); x.arc(dc[0] - 3, dc[1], dr * 1.04, 0, TAU); x.fill(); x.fillStyle = rgba(LC(Q, [0.88, 0.83, 0.7], 0.6)); x.beginPath(); x.arc(dc[0], dc[1], dr, 0, TAU); x.fill();
    D.sun = [0, 1, 2].map(k => { const z0 = -33 + 9 * k + 0.8, z1 = -33 + 9 * (k + 1); return [pr(23.1, 0, z0 - 0.24), pr(23.1, 0, z1 - 0.24), pr(5.7, 0, z1 - 4.89), pr(5.7, 0, z0 - 4.89)]; }); D.pap = [xl, y136, P(0, 0)[0] - xl, y26 - y136]; D.P = P; };
  LIVE.dojo = (Q, S, lv, D) => { const g = C.g, t = S.t, P = D.P;
    g.save(); g.beginPath(); g.rect(D.pap[0], D.pap[1], D.pap[2], D.pap[3]); g.clip(); g.strokeStyle = 'rgba(52,70,44,.2)'; g.lineWidth = 1.6; g.lineCap = 'round';
    for (let i = 0; i < 7; i++) { const X0 = -26 + i * 3.7, a = P(X0, 2.6), sway = (sin(t * 0.7 + X0 * 0.08) * 0.35 + sin(t * 0.43 + 1.3) * 0.2) * 11 * 0.12 * a[2], top = P(X0, 13.6); g.beginPath(); g.moveTo(a[0], a[1]); g.quadraticCurveTo(a[0] + sway * 0.3, (a[1] + top[1]) / 2, top[0] + sway, top[1]); g.stroke();
      for (let j = 0; j < 4; j++) { const hh = 0.3 + 0.17 * j + 0.05 * rnd(i * 4 + j, 3), sd = j % 2 ? 1 : -1; C.blob(a[0] + sway * hh * hh + sd * (5 + 6 * rnd(i * 4 + j, 4)), a[1] + (top[1] - a[1]) * hh, 9, '#34462c', 0.2, 0, 0.42); } }
    g.restore(); for (const q of D.sun) poly(g, q, 'rgba(255,240,200,' + (0.06 + 0.2 * lv).toFixed(3) + ')'); dots2(S, 14, 41, 330, 30, 170, 150, '#fff4dc', 0.5, 1.5, 1);
    const b0 = pr(-16, 15.4, -20), sw = (0.035 * sin(t * 1.15) + 0.012 * sin(t * 2.7)) * 11 * b0[2], bt = pr(-16, 11.4, -20), bb = pr(-16, 4.4, -20), w = 1.5 * b0[2]; g.save(); g.strokeStyle = rgba(LC(Q, cmul(Q.wood, W1, 0.5), 0.3)); g.lineWidth = 1.4; g.beginPath(); g.moveTo(b0[0], b0[1]); g.lineTo(bt[0] + sw * 0.36, bt[1]); g.stroke();
    const bg = g.createLinearGradient(bt[0] - w, 0, bt[0] + w, 0); bg.addColorStop(0, rgba(LC(Q, [0.5, 0.42, 0.3], 0.35))); bg.addColorStop(0.65, rgba(LC(Q, [0.7, 0.6, 0.44], 0.7))); bg.addColorStop(1, rgba(LC(Q, [0.6, 0.5, 0.36], 0.5))); g.fillStyle = bg; g.beginPath(); g.moveTo(bt[0] - w + sw * 0.36, bt[1]); g.lineTo(bt[0] + w + sw * 0.36, bt[1]); g.lineTo(bb[0] + w * 0.9 + sw, bb[1]); g.lineTo(bb[0] - w * 0.9 + sw, bb[1]); g.closePath(); g.fill(); g.restore(); };
  /* ---------- laben ---------- */
  BAKE.lab = (x, Q, D) => { const ZB = -46, P = (X0, Y0, Z0) => pr(X0, Y0, Z0 == null ? ZB : Z0), wl = k => LC(Q, cmix(Q.wa, Q.wb, k), 0.6), xl = P(-27, 0)[0], xr = P(24, 0)[0], yf = P(0, 0)[1], mt = LC(Q, [0.28, 0.32, 0.38], 0.6), lq = Q.liq;
    grad(x, 0, yf + 1, [wl(0.9), wl(0.6), wl(0.45)]); x.strokeStyle = rgba(cmul(wl(0.3), W1, 0.75), 0.6); x.lineWidth = 0.9; x.beginPath(); for (let X0 = -26; X0 < 24; X0 += 5.2) { const a = P(X0, 0); x.moveTo(a[0], 0); x.lineTo(a[0], yf); } for (let Y0 = 3.4; Y0 < 26; Y0 += 3.4) { const a = P(0, Y0); x.moveTo(xl, a[1]); x.lineTo(xr, a[1]); } x.stroke();
    /* gulvet: fliser i perspektiv og prøveplata */ grad(x, yf, 384, [LC(Q, cmix(Q.ga, Q.wb, 0.4), 0.8), LC(Q, cmix(Q.ga, Q.gb, 0.5), 0.7), LC(Q, Q.gb, 0.7)]);
    x.strokeStyle = rgba(LC(Q, cmul(Q.ga, W1, 0.6), 0.6), 0.7); x.lineWidth = 0.9; x.beginPath(); for (let i = -22; i < 22; i++) { const a = P(i * 4.2, 0, ZB), b = P(i * 4.2, 0, 18.5); x.moveTo(a[0], a[1]); x.lineTo(b[0], b[1]); } for (let z = -42; z < 18; z += 4.2) { const y = gy(z); x.moveTo(0, y); x.lineTo(512, y); } x.stroke();
    const e = gel(0, 0, 6.6, 6.6); ell(x, e, rgba(LC(Q, cmix(cmul(Q.ga, W1, 0.62), cmul(Q.gb, W1, 0.8), 0.5), 0.7))); x.strokeStyle = rgba(LC(Q, cmul(Q.ga, W1, 0.4), 0.6)); x.lineWidth = 1.2; x.beginPath(); x.ellipse(e[0], e[1], e[2] * 0.82, e[3] * 0.82, 0, 0, TAU); x.stroke();
    x.strokeStyle = 'rgba(196,160,44,.75)'; x.lineWidth = 2.2; x.setLineDash([5, 5]); x.beginPath(); x.ellipse(e[0], e[1], e[2] * 0.93, e[3] * 0.93, 0, 0, TAU); x.stroke(); x.setLineDash([]);
    /* sideveggene */ poly(x, [[0, -4], [xl, -4], [xl, yf], [0, 150 + (yf - 150) * 256 / (256 - xl)]], rgba(cmul(wl(0.35), W1, 0.86))); poly(x, [[512, -4], [xr, -4], [xr, yf], [512, 150 + (yf - 150) * 256 / (xr - 256)]], rgba(cmul(wl(0.35), W1, 0.9)));
    /* skapene, skjermene og vifta på bakveggen */ const c0 = P(-27, 8.4), c1 = P(-6, 0); x.fillStyle = rgba(LC(Q, [0.13, 0.16, 0.22], 0.5)); x.fillRect(c0[0], c0[1], c1[0] - c0[0], c1[1] - c0[1]); x.strokeStyle = 'rgba(0,0,0,.4)'; x.lineWidth = 1; x.beginPath(); for (let X0 = -27; X0 <= -6; X0 += 3.5) { const a = P(X0, 0); x.moveTo(a[0], c0[1]); x.lineTo(a[0], c1[1]); } x.stroke();
    D.mon = [0, 1].map(i => { const a = P(-21.5 + i * 8 - 3.3, 14.4), b = P(-21.5 + i * 8 + 3.3, 10); x.fillStyle = 'rgb(26,31,41)'; x.fillRect(a[0] - 2, a[1] - 2, b[0] - a[0] + 4, b[1] - a[1] + 4); x.fillStyle = 'rgb(8,22,30)'; x.fillRect(a[0], a[1], b[0] - a[0], b[1] - a[1]); return [a[0], a[1], b[0] - a[0], b[1] - a[1]]; });
    const f = P(20, 17.5); D.fan = [f[0], f[1], 3.2 * f[2]]; x.fillStyle = 'rgb(51,61,77)'; x.beginPath(); x.arc(f[0], f[1], D.fan[2] * 1.1, 0, TAU); x.fill(); x.fillStyle = 'rgb(20,26,36)'; x.beginPath(); x.arc(f[0], f[1], D.fan[2] * 0.93, 0, TAU); x.fill();
    D.led = []; for (let i = 0; i < 6; i++) for (let j = 0; j < 5; j++) for (let r = 0; r < 6; r++) { if (rnd(i * 31 + j * 7 + r, 3) < 0.55) continue; const a = P(-27 + i * 3.5 + 0.7 + j * 0.5, 1.4 + r * 1.05); D.led.push([a[0], a[1], rnd(i * 31 + j * 7 + r, 4)]); }
    /* tankene */ D.tank = [[-23.5, -38, 2.2, 11], [-17, -30, 2.8, 13]].map(([X0, Z0, r, h]) => { const b = pr(X0, 0, Z0), w = r * b[2], y0 = pr(X0, 1.4, Z0)[1], y1 = pr(X0, 1.4 + h, Z0)[1], g2 = x.createLinearGradient(0, y1, 0, y0); g2.addColorStop(0, rgba(cmul(lq, W1, 0.95))); g2.addColorStop(1, rgba(cmul(lq, W1, 0.3)));
      x.fillStyle = rgba(mt); x.fillRect(b[0] - w * 1.2, y0, w * 2.4, b[1] - y0); x.fillStyle = g2; x.fillRect(b[0] - w, y1, w * 2, y0 - y1); x.fillStyle = 'rgba(230,255,255,.35)'; x.fillRect(b[0] - w, y1, w * 0.22, y0 - y1); x.fillRect(b[0] + w * 0.8, y1, w * 0.2, y0 - y1); x.fillStyle = rgba(mt); x.fillRect(b[0] - w * 1.15, y1 - 1 * b[2], w * 2.3, 1 * b[2]); return [b[0], y0, y1, w]; });
    const fl = gel(-17, -24, 9, 9); sblob(x, fl[0], fl[1], fl[2], fl[3] * 1.3, cmul(Q.gb, lq, 1.2), 0.3, 0.1);
    const bp = at(508, 36), bb = pr(bp[0], 0, bp[1]), bw = 3 * bb[2]; x.fillStyle = rgba(mt); x.fillRect(bb[0] - bw, bb[1] - 3 * bb[2], bw * 2, 3 * bb[2]); [[0.9, 0.35, 0.3], [0.3, 0.75, 0.9], [0.9, 0.8, 0.3]].forEach((c, i) => { x.fillStyle = rgba(c); x.beginPath(); x.arc(bb[0] - bw * 0.55 + i * bw * 0.5, bb[1] - 3.5 * bb[2], 0.5 * bb[2], 0, TAU); x.fill(); }); };
  LIVE.lab = (Q, S, lv, D) => { const g = C.g, t = S.t; g.save();
    D.mon.forEach(([mx, my, mw, mh], i) => { g.strokeStyle = i ? 'rgba(102,204,255,.85)' : 'rgba(77,255,179,.85)'; g.lineWidth = 1.3; g.beginPath(); for (let k = 0; k <= 20; k++) { const u = k / 20 * 2 - 1, y = sin(u * 7 + t * (1.1 + i * 0.5)) * 0.45 * sin(u * 2.3 - t * 0.4 + i); k ? g.lineTo(mx + mw * (k / 20), my + mh * (0.5 - y * 0.5)) : g.moveTo(mx, my + mh * (0.5 - y * 0.5)); } g.stroke(); });
    for (const [lx, ly, h] of D.led) { const bl = 0.25 + 0.75 * sst(0.3, 0.7, 0.5 + 0.5 * sin(t * (0.4 + 1.6 * h) + h * 40)); g.fillStyle = h > 0.85 ? 'rgba(255,179,64,' + bl.toFixed(2) + ')' : h > 0.7 ? 'rgba(102,255,153,' + bl.toFixed(2) + ')' : 'rgba(90,217,255,' + bl.toFixed(2) + ')'; g.fillRect(lx, ly, 2, 1.6); }
    g.translate(D.fan[0], D.fan[1]); g.rotate(-t * 0.9); g.fillStyle = 'rgb(84,96,114)'; for (let i = 0; i < 4; i++) { g.rotate(PI / 2); g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, D.fan[2] * 0.88, -0.42, 0.42); g.closePath(); g.fill(); } g.restore();
    D.tank.forEach(([tx, y0, y1, w], j) => { for (let i = 0; i < 6; i++) { const ph = (t * (0.16 + 0.05 * rnd(i, 3 + j)) + rnd(i, 7 + j)) % 1; C.blob(tx + (rnd(i, 1 + j) - 0.5) * w * 1.5 + sin(t * 2 + i) * 1.2, y0 + (y1 - y0) * ph, 1.4 + w * 0.06, '#d8fff4', 0.6 * (1 - ph), 1); } });
    const fl = gel(-17, -24, 9, 9); C.blob(fl[0], fl[1], fl[2], hx(Q.liq), 0.05 + 0.03 * sin(t * 0.9), 1, 0.2); };
  /* ---------- natta ---------- */
  BAKE.night = (x, Q, D) => { const sl = hypot(Q.sun[0], Q.sun[1], Q.sun[2]), mx = 256 + FPX * Q.sun[0] / -Q.sun[2], my = 150 - FPX * Math.tan(Math.asin(Q.sun[1] / sl)), mr = Q.moon * FPX, land = LC(Q, cmix(Q.ga, Q.gb, 0.5), 0.4), dk = rgba(cmix(cmul(Q.rdg, W1, 0.62), Q.hz, 0.16));
    grad(x, 0, 151, [Q.zen, cmix(Q.zen, Q.hor, 0.55), Q.hor]); x.save(); x.translate(256, 60); x.rotate(-0.42); sblob(x, 0, 0, 330, 46, [0.3, 0.38, 0.6], 0.2, 0.1); x.restore();
    D.st = []; for (let i = 0; i < 170; i++) { const sx = rnd(i, 1) * 512, sy = rnd(i, 2) * 146, b = rnd(i, 3), r = b > 0.9 ? 1.3 : b > 0.6 ? 0.9 : 0.6; x.fillStyle = 'rgba(214,226,255,' + (0.35 + 0.6 * b).toFixed(2) + ')'; x.beginPath(); x.arc(sx, sy, r, 0, TAU); x.fill(); if (b > 0.88) D.st.push([sx, sy, rnd(i, 4)]); }
    sblob(x, mx, my, 110, 110, cmul(Q.sunC, W1, Q.sunK), 0.35, 0.05); x.fillStyle = 'rgb(237,242,255)'; x.beginPath(); x.arc(mx, my, mr, 0, TAU); x.fill(); x.save(); x.beginPath(); x.arc(mx, my, mr, 0, TAU); x.clip(); sblob(x, mx + mr * 0.9, my - mr * 0.3, mr * 1.1, mr * 1.1, Q.hor, 0.8, 0.55); sblob(x, mx - mr * 0.3, my + mr * 0.2, mr * 0.45, mr * 0.35, [0.7, 0.74, 0.86], 0.5, 0.2); x.restore();
    for (let i = 0; i < 5; i++) sblob(x, rnd(i, 11) * 560 - 20, 60 + 60 * rnd(i, 12), 90 + 60 * rnd(i, 13), 16 + 10 * rnd(i, 14), Q.clL, 0.16, 0.2);
    ridge(x, 21, 26 * Q.rh, rgba(cmix(Q.rdg, Q.hz, 0.7))); ridge(x, 37, 13 * Q.rh, rgba(cmix(Q.rdg, Q.hz, 0.42))); x.fillStyle = dk; x.beginPath(); x.moveTo(-4, 152); for (let px = -4; px <= 516; px += 4) x.lineTo(px, 150 - (3 + 5.5 * C.fbm1(px * 0.04, 9, 2) + (px % 8 ? 0 : 4.5))); x.lineTo(516, 152); x.closePath(); x.fill();
    /* vannet: speilet av himmelen og åsene */ grad(x, 150, 384, [cmix(Q.hor, Q.wa, 0.3), cmix(cmix(Q.zen, Q.hor, 0.5), Q.wa, 0.45), cmix(Q.zen, Q.wb, 0.5)]);
    x.save(); x.globalAlpha = 0.75; x.fillStyle = rgba(cmix(Q.rdg, Q.hz, 0.5)); x.beginPath(); x.moveTo(-10, 149); for (let px = -10; px <= 522; px += 6) x.lineTo(px, 150 + (4 + 26 * Q.rh * C.fbm1(px * 0.008, 21, 3)) * 1.25); x.lineTo(522, 149); x.closePath(); x.fill(); x.restore();
    /* landet: det til høyre, banken motstanderen står på, og den nære bredden */ const sh = []; for (let z = -400; z < -9; z += (z < -80 ? 40 : 6)) sh.push(pr(12, 0, z)); poly(x, sh.concat([[530, gy(-9)], [530, 150]]), rgba(land));
    const e = gel(8, -1, 20, 9); ell(x, e, rgba(cmul(land, W1, 0.7)), 1.03, 1.1); ell(x, e, rgba(land)); const c = gel(0, 0, 6.6, 6.6); sblob(x, c[0], c[1], c[2] * 1.1, c[3] * 1.15, LC(Q, Q.ca, 0.45), Q.clk, 0.5); x.fillStyle = rgba(cmul(land, W1, 0.9)); x.fillRect(0, gy(15), 512, 384 - gy(15));
    strokes(x, 900, 13, (X0, Z0, i) => rgba(LC(Q, cmix(Q.ga, Q.gb, rnd(i, 9)), 0.3 + 0.3 * rnd(i, 8))), (X0, Z0) => hypot(X0, Z0) > 7.4 && nightLd(X0, Z0) < -2.6 ? 0.6 : 0);
    const reed = (X0, Z0) => { if (CAM.cp[2] - Z0 < 12) return 0; const d = nightLd(X0, Z0); return d > -1.6 && d < 0.5 && vn2(X0 * 0.3, Z0 * 0.3) > 0.45 && hypot(X0, Z0) > 7.4 ? 3 : 0; }; strokes(x, 1500, 17, (X0, Z0, i) => rgba(LC(Q, cmul(Q.ga, W1, 0.6), 0.25 + 0.2 * rnd(i, 8))), reed, 0.07);
    for (const [xs, Dd, h] of PIN.slice().sort((a, b) => b[1] - a[1])) pine2(x, at(xs, Dd), h, rgba(cmix(Q.fogC, [0.03, 0.07, 0.08], c01(1.15 - Dd / 260))), 'rgba(170,196,255,.28)');
    D.bl = mkBl(34, 5, 18, 70, (X0, Z0) => reed(X0, Z0)); D.moon = [mx, my]; D.e = e; };
  LIVE.night = (Q, S, lv, D) => { const g = C.g, t = S.t, mx = D.moon[0], e = D.e;
    for (const [sx, sy, h] of D.st) C.blob(sx, sy, 2.6, '#dfe8ff', 0.5 * (0.5 + 0.5 * sin(t * (1.2 + 3 * h) + h * 50)), 1);
    const st = (t / 13) % 1, u = st / 0.05; if (u < 1) { const hh = rnd(floor(t / 13), 3), hx0 = 256 + FPX * (-0.15 + (hh - 0.5) * 0.4 + u * 0.38), hy0 = 150 - FPX * (0.26 - u * 0.13), gr = g.createLinearGradient(hx0, hy0, hx0 - 76, hy0 - 26); gr.addColorStop(0, 'rgba(230,242,255,' + (0.95 * sin(u * PI)).toFixed(3) + ')'); gr.addColorStop(1, 'rgba(230,242,255,0)'); g.save(); g.strokeStyle = gr; g.lineWidth = 1.6; g.lineCap = 'round'; g.beginPath(); g.moveTo(hx0, hy0); g.lineTo(hx0 - 76, hy0 - 26); g.stroke(); g.restore(); }
    /* måneglitteret i vannet: bak banken og i sundet foran */ g.save(); g.beginPath(); g.rect(0, 151, 512, 233); g.ellipse(e[0], e[1], e[2] * 1.03, e[3] * 1.1, 0, 0, TAU); g.clip('evenodd');
    for (let i = 0; i < 30; i++) { const u2 = rnd(i, 2), y = i < 12 ? 152 + 30 * u2 : 224 + 44 * u2, a = Math.pow(max(0, sin(t * (1.2 + 2 * rnd(i, 3)) + i * 5)), 2), w = (3 + 9 * u2) * (i < 12 ? 1 : 1.8); C.blob(mx + (rnd(i, 1) - 0.5) * (14 + (y - 150) * 0.5), y, w, '#dfe8ff', 0.5 * a * (Q.gl || 1), 1, 0.16); }
    const rp = (t / 6.5) % 1, ri = floor(t / 6.5), rx = 40 + 150 * rnd(ri, 7), ry = 158 + 24 * rnd(ri, 8); g.strokeStyle = 'rgba(190,210,255,' + (0.4 * (1 - rp)).toFixed(3) + ')'; g.lineWidth = 1; g.beginPath(); g.ellipse(rx, ry, 3 + rp * 26, 0.6 + rp * 3.2, 0, 0, TAU); g.stroke(); g.restore();
    C.fogBand(160, { h: 14, n: 6, seed: 5, col: '#8ea4d0', a: 0.1, spd: 3 }); blades2(S, Q, D.bl, hx(LC(Q, cmul(Q.gb, W1, 1.15), 0.6)), hx(LC(Q, Q.ga, 0.45)), 1);
    for (let i = 0; i < 12; i++) { const a = t * (0.22 + 0.15 * rnd(i, 41)) + rnd(i, 42) * TAU, fx = 60 + 400 * rnd(i, 43) + 16 * sin(a) + 9 * sin(a * 2.3 + i), fy = 176 + 40 * rnd(i, 44) + 9 * cos(a * 1.3) + 5 * sin(a * 2.9), bl = Math.pow(max(0, sin(t * (0.8 + rnd(i, 45)) + i * 3)), 1.5); C.blob(fx, fy, 6, '#c8f060', 0.3 * bl, 1); C.blob(fx, fy, 1.8, '#f8ffc0', 0.95 * bl, 1); } };
  const BK = {}, RSN = () => { try { return CINE._.rs() || 1; } catch (_) { return 1; } };
  const baked = Q => { const rs = RSN(), b = BK[Q.id]; if (b && b.rs === rs) return b; const cv = document.createElement('canvas'), D = { cv, rs }; cv.width = round(512 * rs); cv.height = round(384 * rs); const x = cv.getContext('2d'); x.setTransform(rs, 0, 0, rs, 0, 0); x.lineCap = 'round'; BAKE[Q.kind](x, Q, D); return (BK[Q.id] = D); };
  const scene2 = (Q, S) => { noShow(); const lv = lvOf(Q, S.t), D = baked(Q), g = C.g; g.imageSmoothingEnabled = true; g.drawImage(D.cv, 0, 0, 512, 384); LIVE[Q.kind](Q, S, lv, D); dress2(S, Q, lv); post2(C.P, Q); };
  for (const k in PL) { const Q = PL[k]; ARENA.def('t:' + k, { yh: 150, use: [], pose: { cz: 1.1, k: 1, km: 1.9 }, scene: S => scene2(Q, S), mid: S => mid2(Q, S), ev: {} }); }
  if (!X || !X.arena || !X.fx || !K3 || !K3.shader) return;

  /* ================= Stedene i 3D ================= */
  const K = K3, CO = K.GLSL.COMMON;
  const CLOUD = `float cloudSh(vec2 p){ float ct = uCs2.x, a = sin(p.x * .031 + ct * .9 + 1.9 * sin(p.y * .023 - ct * .6)), b = sin(p.y * .037 + ct * .7 + 1.3 + 1.6 * sin(p.x * .019 + ct * .4)); return smoothstep(.45, .8, .5 + .5 * a * b + .2 * sin(p.x * .011 - p.y * .013 + ct * .3)); }
`;
  const DAPPLE = `float dapple(vec2 p){ vec2 q = p * uDp.y + vec2(sin(uTime * .31), cos(uTime * .23)) * uDp.z; return mix(1., smoothstep(.5, .72, texture2D(uTex, q).r * .7 + texture2D(uTex, q * 2.7 + .4).g * .45), uDp.x); }
`;
  const VS_W = `varying vec3 vW, vN; void main(){ vec4 w = modelMatrix * vec4(position, 1.); vW = w.xyz; vN = normalize(mat3(modelMatrix) * normal); gl_Position = projectionMatrix * viewMatrix * w; }`;
  /* Himmelen som funksjon av retningen (skyCol), så vannet kan speile den: fargene, sola eller månen (uSk2.x = månens radius), stjerner med blink og et stjerneskudd (uSk.z),
     drivende skyer (uSk.x, uSk.y), to åsrygger (uSk2.y, bare til høyre for uRa2) og tregrensa (uSk.w: 1 = løvtrær, 2 = furuer). */
  const SKYU = `uniform vec3 uZen, uHor, uSunD, uSunC, uClL, uClD, uRdg, uHz; uniform vec4 uSk, uSk2, uRa2;
`;
  const SKYFN = `float star(vec2 a, float sc, float th, float r, float o){ vec2 g = a * sc, id = floor(g), f = fract(g) - .5; float h = h21(id + o); return step(th, h) * (1. - smoothstep(0., r, length(f - (vec2(h21(id + 7.3 + o), h21(id + 13.7 + o)) - .5) * .5))) * (.55 + .45 * sin(uTime * (1.2 + 3. * h) + h * 50.)); }
vec3 skyCol(vec3 d){ float el = asin(clamp(d.y, -1., 1.)), az = atan(d.x, -d.z), e = max(el, 0.), sa = max(dot(d, uSunD), 0.); vec3 col = mix(uHor, uZen, pow(smoothstep(0., .42, e), .6));
  if (uSk.z > .01) { vec2 a = vec2(az, el); col += vec3(.82, .88, 1.) * (star(a, 46., .9, .2, 0.) + .5 * star(a, 110., .86, .26, 31.)) * uSk.z * smoothstep(.01, .12, el);
    col += vec3(.16, .2, .32) * exp(-pow((el - .2 - az * .45) / .13, 2.)) * (.3 + .7 * texture2D(uTex, vec2(az * .8, el * .8)).r) * uSk.z * .45;
    float st = fract(uTime / 13.), u = st / .05, hh = h21(vec2(floor(uTime / 13.), 3.)); vec2 q = vec2(az - (-.15 + (hh - .5) * .4 + u * .38), el - (.26 - u * .13)); float along = dot(q, vec2(-.946, .324)), across = abs(dot(q, vec2(.324, .946)));
    col += vec3(.9, .95, 1.) * step(u, 1.) * (1. - smoothstep(0., .004, across)) * (1. - smoothstep(0., .15, along)) * step(0., along) * sin(min(u, 1.) * 3.14159) * uSk.z; }
  if (uSk2.x > 0.) { float md = acos(clamp(dot(d, uSunD), -1., 1.)) / uSk2.x; vec3 rg = normalize(cross(uSunD, vec3(0., 1., 0.))), up = cross(rg, uSunD); vec2 mq = vec2(dot(d, rg), dot(d, up)) / uSk2.x;
    float lit = (1. - smoothstep(.9, 1.05, md)) * (1. - smoothstep(.94, 1.06, length(mq - vec2(.34, .12)))); col = mix(col, vec3(.93, .95, 1.) * (.84 + .22 * texture2D(uTex, mq * .23 + .37).r), lit); col += uSunC * (exp(-md * .5) * .2 + exp(-md * 2.) * .22); }
  else col += uSunC * (pow(sa, 6.) * .25 + pow(sa, 80.) * .5);
  float cu = az * 1.05 + uSk.y, n1 = texture2D(uTex, vec2(cu * .33, el * 2.1 + .13)).r, n2 = texture2D(uTex, vec2(cu * 1.07 + n1 * .21, el * 6.3 + uSk.y * .4)).g, n3 = texture2D(uTex, vec2(cu * 2.9, el * 14.)).b;
  float cl = smoothstep(.50, .72, n1 * .68 + n2 * .40 + (uSk.x - .5) * .5) * exp(-pow((el - .13) / .1, 2.)) * smoothstep(0., .03, el); col = mix(col, mix(uClD, uClL, clamp(.4 + 1.6 * (n2 - .5) + .5 * sa, 0., 1.)) * (.92 + .16 * n3), cl * .9);
  float rm = smoothstep(uRa2.x, uRa2.y, az), h1 = (.012 + .07 * (texture2D(uTex, vec2(az * .5 + .2, .19)).r * .7 + texture2D(uTex, vec2(az * 1.6, .5)).g * .3 - .25)) * rm * uSk2.y, h2 = (.002 + .035 * (texture2D(uTex, vec2(az * .9 + .6, .7)).r - .3)) * rm * uSk2.y;
  col = mix(col, mix(uRdg, uHz, .7), 1. - smoothstep(h1 - .0012, h1 + .0012, el)); col = mix(col, mix(uRdg, uHz, .42), 1. - smoothstep(h2 - .0012, h2 + .0012, el));
  if (uSk.w > 0.) { float tb = texture2D(uTex, vec2(az * 7., .31)).g, tj = uSk.w > 1.5 ? 1. - 2. * abs(fract(az * 64. + tb * 2.) - .5) : texture2D(uTex, vec2(az * 31., .77)).r, h3 = (.005 + .011 * tb + (uSk.w > 1.5 ? .009 : .006) * tj) * rm; col = mix(col, mix(uRdg * .62, uHz, .16), 1. - smoothstep(h3 - .001, h3 + .001, el)); }
  if (el < 0.) col = mix(uHz, uRdg * .8, 1. - exp(el * 14.)); return col; }
`;
  const FS_SKY = `varying vec3 vW; uniform sampler2D uTex;
${CO}
${SKYU}${SKYFN}
void main(){ gl_FragColor = vec4(min(skyCol(normalize(vW - cameraPosition)), vec3(1.)), 1.); }`;
  /* Skogen som bakvegg: dis mellom stammene (uHor), mørkt løvtak (uZen) med lyse hull mot sola (uClL), tre lag stammer som blekner innover, og kratt nederst. */
  const FS_WOOD = `varying vec3 vW; uniform sampler2D uTex; uniform vec3 uZen, uHor, uSunD, uSunC, uClL, uClD, uRdg; uniform vec4 uSk;
${CO}
void main(){ vec3 d = normalize(vW - cameraPosition); float el = asin(clamp(d.y, -1., 1.)), az = atan(d.x, -d.z), sa = max(dot(d, uSunD), 0.); vec3 col = mix(uHor, uZen, smoothstep(-.02, .42, el)) + uSunC * pow(sa, 3.) * .3;
  float n1 = texture2D(uTex, vec2(az * .8 + uSk.y * .1, el * 1.5)).r, n2 = texture2D(uTex, vec2(az * 2.9, el * 5.2 + uSk.y * .13)).g, n3 = texture2D(uTex, vec2(az * 7.1, el * 9.)).b;
  float lv = smoothstep(.07, .22, el + (n1 - .5) * .1); col = mix(col, mix(uClD, uClL, smoothstep(.5, .78, n1 * .5 + n2 * .6) * (.25 + .75 * pow(sa, 2.))) * (.8 + .4 * n3), lv * .92);
  for (int k = 0; k < 3; k++) { float fk = float(k), sc = 26. - fk * 8.5, x = az * sc + fk * 3.7 + .3, id = floor(x), f = fract(x), c = .3 + .4 * h21(vec2(id, fk + 1.)), w = (.045 + .06 * h21(vec2(id, fk + 5.))) * (1. + .5 * fk);
    float m = (1. - smoothstep(w, w + .02, abs(f - c))) * step(.3, h21(vec2(id, fk + 9.))) * smoothstep(-.03, -.005, el) * (1. - smoothstep(.14, .3, el)); col = mix(col, mix(uRdg, uHor, .62 - .26 * fk) * (.85 + .3 * n3), m * (.55 + .2 * fk)); }
  float ug = .012 + .05 * texture2D(uTex, vec2(az * 2.3, .41)).r; col = mix(col, mix(uClD, uHor, .45), (1. - smoothstep(ug - .004, ug + .004, el)) * .9); gl_FragColor = vec4(col, 1.); }`;
  /* ---------- Bakken ---------- GH er felles. Enga (og skogbunnen): gress med flekken motstanderen står på (uCl), stien (uRd), feltene med høyt gress (uTg), skyggene av skyene og solflekkene. */
  const GH = `varying vec3 vW, vN; uniform sampler2D uTex; uniform vec3 uGa, uGb, uCa, uRa, uRb; uniform vec4 uCl, uCs2;
${CO}
${CLOUD}`;
  const FS_MEADOW = `${GH}
uniform vec4 uRd, uDp, uTg;
${DAPPLE}float patchK(vec2 p){ return sin(p.x * .11 + 1.3 * sin(p.y * .07)) * sin(p.y * .13 + 1.7 * sin(p.x * .05) + 2.); }
void main(){ vec2 p = vW.xz; float n1 = texture2D(uTex, p * .03).r, n2 = texture2D(uTex, p * .11 + .3).g, n3 = texture2D(uTex, p * .41).b; vec3 alb = mix(uGa, uGb, n1 * .6 + .4 * n3) * (.85 + .3 * n2);
  float dc = length(p - uCl.xy) + (n2 - .5) * 2.2, cl = (1. - smoothstep(uCl.z - 1.4, uCl.z + .5, dc)) * uCl.w, px = uRd.x + uRd.z * sin(p.y * .021 + 1.), dx = abs(p.x - px) + (n2 - .5) * 1.8, road = (1. - smoothstep(uRd.y - .3, uRd.y + .6, dx)) * uRd.w;
  alb = mix(alb, uGa * .6, smoothstep(.3, .42, patchK(p + uTg.xy)) * uTg.z * (1. - cl) * (1. - road)); alb = mix(alb, uCa * (.86 + .28 * n3), cl); alb = mix(alb, uRb * (.9 + .2 * n3), (1. - smoothstep(uCl.z * .2, uCl.z * .7, dc)) * .5 * uCl.w * uTg.w);
  alb = mix(alb, mix(uRa, uRb, n3 * .6 + .4 * n1), road); float sun = (1. - uCs2.y * cloudSh(p)) * mix(dapple(p), 1., cl * uDp.w);
  vec3 col = alb * (uShC + uKeyC * sun * (.35 + .65 * max(dot(normalize(vN), uKey), 0.))); gl_FragColor = vec4(mix(col, uFogC, fogK(vW)), 1.); }`;
  /* Stranda og fjellvannet: land der landD er negativ (to banker uI1 og uI2, den nære bredden uSh.x og landet til høyre uSh.y), ellers vann som speiler himmelen (skyCol).
     uSh.zw: hvor langt og hvor fort sjøen skyller inn og ut · uWv: (krusninger, skum og bølgetopper, hvor mye speil på det meste, hvor skarpt glitteret er) · uWa, uWb: grunt og dypt vann. */
  const FS_SHORE = `${GH}
${SKYU}${SKYFN}
uniform vec4 uI1, uI2, uSh, uWv; uniform vec3 uWa, uWb; uniform float uGl;
float landD(vec2 p){ vec2 a = (p - uI1.xy) / uI1.zw, b = (p - uI2.xy) / uI2.zw; return min(min((length(a) - 1.) * min(uI1.z, uI1.w), (length(b) - 1.) * min(uI2.z, uI2.w)), min(uSh.x - p.y, uSh.y - p.x)); }
void main(){ vec2 p = vW.xz; float n1 = texture2D(uTex, p * .03).r, n2 = texture2D(uTex, p * .11 + .3).g, n3 = texture2D(uTex, p * .41).b;
  float dw = landD(p) + (n1 - .5) * 3. + (n2 - .5) * .8, sw = uSh.z * (.7 * sin(uTime * uSh.w + p.x * .07 + n1 * 2.) + .3 * sin(uTime * uSh.w * 2.3 + p.x * .19)), e = dw - sw;
  vec3 V = normalize(cameraPosition - vW); float sun = 1. - uCs2.y * cloudSh(p);
  vec3 alb = mix(uGa, uGb, n1 * .5 + .5 * n3) * (.9 + .2 * n2); float dc = length(p - uCl.xy) + (n2 - .5) * 2.; alb = mix(alb, uCa * (.9 + .2 * n3), (1. - smoothstep(uCl.z - 1.2, uCl.z + .6, dc)) * uCl.w);
  float wet = smoothstep(-uSh.z - 1.3, -uSh.z + .1, dw); vec3 land = alb * (1. - .3 * wet) * (uShC + uKeyC * sun * (.4 + .6 * max(dot(normalize(vN), uKey), 0.))); if (wet > .01) land += skyCol(reflect(-V, vec3(0., 1., 0.))) * wet * .1;
  vec2 fl = vec2(uTime * .013, uTime * .019); float r1 = texture2D(uTex, p * .045 + fl).b, r2 = texture2D(uTex, p * .071 - fl.yx + .5).b, r3 = texture2D(uTex, p * .19 + fl * 2.3).r;
  vec3 N = normalize(vec3((r1 - .5 + (r3 - .5) * .5) * uWv.x, 1., (r2 - .5 + (r3 - .5) * .5) * uWv.x)), R = reflect(-V, N); R.y = abs(R.y);
  float fr = min(.03 + .97 * pow(1. - max(dot(N, V), 0.), 5.), uWv.z), depth = max(e, 0.);
  vec3 body = mix(mix(alb * uWa * 1.7, uWa, smoothstep(0., 3., depth)), uWb, 1. - exp(-depth * .035)) * (uShC * .6 + uKeyC * sun * .75);
  body += uKeyC * pow(max(1. - abs(r1 - r2) * 9., 0.), 3.) * exp(-depth * .22) * .22 * sun;
  vec3 wat = mix(body, skyCol(R), fr) + uSunC * pow(max(dot(R, uSunD), 0.), uWv.w) * 1.6 * uGl * sun;
  float cr = smoothstep(.9, 1., sin(dw * .33 - uTime * 1.25 + n1 * 5.)) * exp(-dw * .012) * smoothstep(3., 9., dw) * (.5 + .5 * n3) * uWv.y; wat = mix(wat, vec3(1.), cr * .4);
  float foam = ((1. - smoothstep(0., .8, e)) + smoothstep(.6, .82, n2 * .6 + r3 * .5) * (1. - smoothstep(0., 3.2, e)) * .55) * uWv.y; wat = mix(wat, uShC * .6 + uKeyC * .8, clamp(foam, 0., 1.));
  gl_FragColor = vec4(mix(mix(land, wat, smoothstep(-.06, .06, e)), uFogC, fogK(vW)), 1.); }`;
  /* Hulegulvet: sand og småstein, lyset fra sprekken som en flekk (uBm), og dammen (uPd) der dråpene lager ringer (tre dråper, 3,4 s mellom hver). */
  const FS_CAVEF = `varying vec3 vW, vN; uniform sampler2D uTex; uniform vec3 uGa, uGb, uBmC; uniform vec4 uBm, uPd;
${CO}
void main(){ vec2 p = vW.xz; float n1 = texture2D(uTex, p * .03).r, n2 = texture2D(uTex, p * .11 + .3).g, n3 = texture2D(uTex, p * .41).b; vec3 alb = mix(uGa, uGb, smoothstep(.3, .7, n1 * .6 + n3 * .4)) * (.8 + .4 * n2);
  alb *= 1. - .35 * smoothstep(.78, .86, texture2D(uTex, p * .23 + .7).g); float pl = exp(-dot(p - uBm.xy, p - uBm.xy) / (uBm.z * uBm.z));
  vec3 col = alb * (uShC + uKeyC * (.35 + .65 * max(dot(normalize(vN), uKey), 0.)) + uBmC * pl * uBm.w);
  float dq = length((p - uPd.xy) / vec2(1.7, 1.)) + (n2 - .5) * .3, wm = (1. - smoothstep(uPd.z - .15, uPd.z + .1, dq)) * uPd.w;
  if (wm > 0.) { float rg = 0.; for (int i = 0; i < 3; i++) { float fi = float(i), tt = fract(uTime / 3.4 + fi * .37), r = tt * uPd.z * 1.1, dd = length((p - uPd.xy - vec2(sin(fi * 2.4) * 1.6, cos(fi * 1.7) * .6)) / vec2(1.4, 1.)); rg += sin((dd - r) * 9.) * exp(-pow((dd - r) * 2.2, 2.)) * (1. - tt); }
    vec3 V = normalize(cameraPosition - vW); float fr = .08 + .92 * pow(1. - max(V.y, 0.), 4.); vec3 wc = mix(alb * uShC * .55, uFogC * 1.6 + uBmC * .16, fr) + uBmC * rg * .22; col = mix(col, wc, wm); }
  col *= 1. - .22 * (1. - smoothstep(0., .3, abs(dq - uPd.z))) * uPd.w; gl_FragColor = vec4(mix(col, uFogC, fogK(vW)), 1.); }`;
  /* Plankegulvet i dojoen: bord innover med skjøter, den malte ringen (uCl), sollyset fra skyvedørene til høyre med bladskygger (uLp.x = hvor sterkt nå) og et blankt skjær av papirveggen (uLc). */
  const FS_PLANK = `varying vec3 vW, vN; uniform sampler2D uTex; uniform vec3 uGa, uGb, uLc; uniform vec4 uCl, uLp;
${CO}
void main(){ vec2 p = vW.xz; float bw = 1.7, bi = floor(p.x / bw), bf = fract(p.x / bw), id = h21(vec2(bi, 3.)), jf = fract((p.y + id * 37.) / 14.), n = texture2D(uTex, vec2(p.x * .5 + id * 5., p.y * .04)).b, n2 = texture2D(uTex, vec2(p.x * .13, p.y * .02) + id).r;
  vec3 alb = mix(uGa, uGb, id * .6 + .4 * n2) * (.84 + .3 * n) * (1. - .5 * (1. - smoothstep(0., .035, min(bf, 1. - bf)))) * (1. - .4 * (1. - smoothstep(0., .006, min(jf, 1. - jf))));
  float dc = length(p - uCl.xy); alb = mix(alb, vec3(.93, .9, .82), (1. - smoothstep(.2, .45, abs(dc - uCl.z))) * uCl.w * .7);
  vec3 L = normalize(vec3(.75, .5, .2)); float yy = (24. - p.x) * L.y / L.x, zz = p.y + (24. - p.x) * L.z / L.x, fz = fract((zz + 33.) / 9.);
  float lit = step(p.x, 24.) * smoothstep(.4, 1.3, yy) * (1. - smoothstep(11., 12.6, yy)) * smoothstep(-33., -32., zz) * (1. - smoothstep(-7., -6., zz)) * smoothstep(.07, .11, fz) * (1. - smoothstep(.96, 1., fz));
  lit *= mix(1., smoothstep(.36, .6, texture2D(uTex, vec2(zz * .05 + sin(uTime * .6) * .012, yy * .07 + cos(uTime * .45) * .012)).r), .55) * uLp.x;
  vec3 V = normalize(cameraPosition - vW); float fr = pow(1. - max(V.y, 0.), 3.);
  vec3 col = alb * (uShC + uKeyC * (.5 + lit * 1.2)) + uLc * fr * .42 * (.6 + .4 * n) * (.7 + .3 * uLp.x); gl_FragColor = vec4(mix(col, uFogC, fogK(vW)), 1.); }`;
  /* Flisgulvet i laben: store fliser, prøveplata motstanderen står på (uCl: en metallskive med spor og varselstriper i kanten), lyset fra tankene (uBm) og et blankt skjær (uLc). */
  const FS_TILE = `varying vec3 vW, vN; uniform sampler2D uTex; uniform vec3 uGa, uGb, uLc, uBmC; uniform vec4 uCl, uBm;
${CO}
void main(){ vec2 p = vW.xz, gq = p / 4.2, gf = fract(gq); float id = h21(floor(gq) + 5.), jd = min(min(gf.x, 1. - gf.x), min(gf.y, 1. - gf.y)), n = texture2D(uTex, p * .2).b;
  vec3 alb = mix(uGa, uGb, id * .5 + .5 * n) * (1. - .45 * (1. - smoothstep(.006, .02, jd))); float dc = length(p - uCl.xy), an = atan(p.y - uCl.y, p.x - uCl.x);
  vec3 mc = mix(uGa * .62, uGb * .8, n); mc = mix(mc, vec3(.76, .62, .16), step(.5, fract(an * 28. / 6.2832)) * step(uCl.z - .9, dc) * step(dc, uCl.z - .25) * .7); mc *= 1. - .5 * (1. - smoothstep(.04, .1, abs(dc - (uCl.z - 1.2))));
  alb = mix(alb, mc, (1. - smoothstep(uCl.z - .05, uCl.z + .05, dc)) * uCl.w); vec3 V = normalize(cameraPosition - vW); float fr = pow(1. - max(V.y, 0.), 3.), pl = exp(-dot(p - uBm.xy, p - uBm.xy) / (uBm.z * uBm.z));
  vec3 col = alb * (uShC + uKeyC * .7 + uBmC * pl * uBm.w) + uLc * fr * .2 * (.7 + .3 * n); gl_FragColor = vec4(mix(col, uFogC, fogK(vW)), 1.); }`;
  /* Stein, tre og mur (uMa, uMb): lys ovenfra, en kant mot lyset bak, og dis. uSw = hvor mye toppen svaier (trekroner og palmer). */
  const VS_OBJ = `varying vec3 vW, vN; uniform float uSw, uTime; void main(){ vec3 p = position; vec4 w = modelMatrix * vec4(p, 1.); w.x += sin(uTime * 1.3 + w.z * .2 + w.x * .3) * uSw * max(w.y - 2., 0.) * .03; vW = w.xyz; vN = normalize(mat3(modelMatrix) * normal); gl_Position = projectionMatrix * viewMatrix * w; }`;
  const FS_OBJ = `varying vec3 vW, vN; uniform sampler2D uTex; uniform vec3 uMa, uMb;
${CO}
void main(){ vec3 N = normalize(vN); if (!gl_FrontFacing) N = -N; float n1 = texture2D(uTex, vW.xz * .13 + vW.y * .21).g, n2 = texture2D(uTex, vec2(vW.x + vW.z, vW.y * 1.7) * .31).b; vec3 alb = mix(uMa, uMb, n1) * (.82 + .36 * n2), V = normalize(cameraPosition - vW);
  float rim = pow(1. - max(dot(N, V), 0.), 3.) * max(dot(-V, uKey) * .6 + .4, 0.); vec3 col = alb * (uShC * (.8 + .3 * N.y) + uKeyC * max(dot(N, uKey), 0.) * 1.1) + alb * uKeyC * rim * uRimK; gl_FragColor = vec4(mix(col, uFogC, fogK(vW)), 1.); }`;
  /* Gresset (bregner og siv er det samme med andre mål): tuster som går i vinden i kast (vI.z lysner der kastet går), blomster (uFl), skyggene av skyene og solflekkene. */
  const VS_GRS = `attribute vec4 aP; attribute vec2 aQ; varying vec3 vW, vI; uniform vec4 uWd; uniform float uTime;
void main(){ float sd = aP.w, ya = sd * 6.2832, c = cos(ya), s = sin(ya); vec3 p = position; p.xz = mat2(c, -s, s, c) * p.xz * aQ.x; vec2 b = aP.xz; float h = position.y, wv = sin(dot(b, uWd.xy) * .21 - uTime * 1.7 + sin(b.y * .09 + uTime * .23) * 2.) * .5 + .5;
  vec2 bend = uWd.xy * uWd.z * (.3 + .9 * wv + .14 * sin(uTime * (1.4 + fract(sd * 3.)) + sd * 40.)); vec3 w = aP.xyz + p * vec3(1., aQ.y, 1.) + vec3(bend.x, -dot(bend, bend) * .3, bend.y) * h * h * aQ.y; vW = w; vI = vec3(h, sd, wv); gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.); }`;
  const FS_GRS = `varying vec3 vW, vI; uniform sampler2D uTex; uniform vec3 uGa, uGb; uniform vec4 uCs2, uDp, uWd; uniform float uFl;
${CO}
${CLOUD}${DAPPLE}void main(){ float h = vI.x, sd = vI.y; vec3 a0 = mix(uGa * .8, uGb * 1.25, h) * (.8 + .4 * fract(sd * 9.1)) * (1. + .34 * (vI.z - .5) * min(uWd.z * 2., 1.) * h); float fw = step(1. - .16 * uFl, fract(sd * 5.7)) * smoothstep(.72, .9, h);
  a0 = mix(a0, fract(sd * 3.3) < .34 ? vec3(1., .86, .3) : fract(sd * 3.3) < .67 ? vec3(1., .98, .95) : vec3(.95, .5, .6), fw); float sun = (1. - uCs2.y * cloudSh(vW.xz)) * dapple(vW.xz);
  vec3 col = a0 * (uShC * (.6 + .4 * h) + uKeyC * sun * (.55 + .2 * h)); gl_FragColor = vec4(mix(col, uFogC, fogK(vW)), 1.); }`;
  /* Skyggen under trær, stammer og stolper: en myk mørk flekk på bakken. Lyssjakta: en flate langs aksen som vender mot kameraet, med støv i. */
  const VS_DEC = `varying vec2 vQ; varying vec3 vW; void main(){ vQ = position.xz; vec4 w = modelMatrix * vec4(position, 1.); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`;
  const FS_DEC = `varying vec2 vQ; varying vec3 vW; uniform float uA;
${CO}
void main(){ gl_FragColor = vec4(0., 0., 0., uA * (1. - smoothstep(.2, 1., length(vQ))) * (1. - fogK(vW))); }`;
  const VS_BEAM = `varying vec2 vQ; uniform vec3 uA0, uB0; uniform vec2 uWd2; void main(){ vQ = uv; vec3 ax = mix(uA0, uB0, uv.y), side = normalize(cross(uB0 - uA0, cameraPosition - ax)); gl_Position = projectionMatrix * viewMatrix * vec4(ax + side * (uv.x - .5) * 2. * mix(uWd2.x, uWd2.y, uv.y), 1.); }`;
  const FS_BEAM = `varying vec2 vQ; uniform sampler2D uTex; uniform vec3 uBc; uniform float uA, uTime;
void main(){ float x = vQ.x * 2. - 1., n = texture2D(uTex, vec2(vQ.x * .7 + uTime * .004, vQ.y * .25 - uTime * .006)).r, s = texture2D(uTex, vec2(vQ.x * 3.1, vQ.y * .08 + .2)).g; gl_FragColor = vec4(uBc * pow(max(1. - x * x, 0.), 1.6) * (.45 + .55 * n) * (.6 + .4 * s) * smoothstep(0., .1, vQ.y) * (1. - smoothstep(.75, 1., vQ.y)) * uA, 0.); }`;
  /* Dojoens bakvegg: brystpanel nederst, papirfelt i sprosser (uPa) med bambusskygger som svaier, en rull med en blekksirkel, og bjelken øverst. Høyre vegg: skyvedørene åpne mot hagen. */
  const FS_SHOJI = `varying vec3 vW; uniform sampler2D uTex; uniform vec3 uPa, uWo; uniform vec4 uLp;
${CO}
void main(){ float x = vW.x, y = vW.y, yb = 2.6, yt = 13.6; vec3 wood = uWo * (.8 + .4 * texture2D(uTex, vec2(x * .3, y * .04)).b), col;
  if (y < yb) { float pf = fract(x / 2.4); col = wood * (1. - .35 * (1. - smoothstep(0., .03, min(pf, 1. - pf)))) * (uShC * 1.2 + uKeyC * .45); }
  else if (y > yt) col = wood * .8 * (uShC + uKeyC * .35);
  else { float px = fract(x / 6.5), fx = fract(x / 1.3), fy = fract((y - yb) / 1.83), frame = max(1. - smoothstep(.03, .045, min(px, 1. - px)), 1. - smoothstep(0., .08, min(y - yb, yt - y))), lat = max(1. - smoothstep(.02, .05, min(fx, 1. - fx)), 1. - smoothstep(.02, .045, min(fy, 1. - fy)));
    float sway = sin(uTime * .7 + x * .08) * .35 + sin(uTime * .43 + 1.3) * .2, sx = x + sway * (y - yb) * .12, stalk = 1. - smoothstep(.02, .05, abs(fract(sx / 3.7) - .5));
    float lf = smoothstep(.56, .7, texture2D(uTex, vec2(sx * .09 + y * .05, y * .035 - sx * .02)).g * .65 + texture2D(uTex, vec2(sx * .31, y * .12)).r * .4), shd = clamp(stalk * .5 + lf * .8, 0., 1.) * smoothstep(-34., -6., x) * (1. - smoothstep(0., 8., x));
    vec3 paper = uPa * (.78 + .22 * sin(px * 3.14159) + .12 * smoothstep(-30., 24., x)) * (.72 + .28 * uLp.x) * (1. - .3 * shd); col = mix(paper, wood * .55 * (uShC + uKeyC * .4), max(frame, lat * .75)); }
  vec2 sq = vec2(x + 15.5, y - 8.4); if (abs(sq.x) < 2.3 && abs(sq.y) < 4.4) { vec3 sc = vec3(.93, .9, .82) * (uShC * .6 + uKeyC * .6); if (abs(sq.y) > 3.9) sc = wood * .6; else { float rr = length(sq), ang = atan(sq.y, sq.x), th = .2 + .13 * sin(ang * 1.5 + 1.);
      sc = mix(sc, vec3(.08, .07, .09), (1. - smoothstep(th * .6, th, abs(rr - 1.4))) * smoothstep(.1, .4, abs(ang - .9)) * (.75 + .25 * texture2D(uTex, sq * .7).b)); } col = sc; }
  gl_FragColor = vec4(mix(col, uFogC, fogK(vW)), 1.); }`;
  const FS_GARD = `varying vec3 vW; uniform sampler2D uTex; uniform vec3 uWo; uniform vec4 uLp;
${CO}
void main(){ float z = vW.z, y = vW.y, fz = fract((z + 33.) / 9.), open = step(-33., z) * step(z, -6.) * step(.6, y) * step(y, 12.2) * step(.08, fz); vec3 wood = uWo * (.8 + .4 * texture2D(uTex, vec2(z * .3, y * .04)).b) * (uShC + uKeyC * .3);
  vec3 gd = mix(vec3(.42, .62, .3), vec3(.86, .93, .8), smoothstep(1., 11., y + 3. * texture2D(uTex, vec2(z * .05 + uTime * .004, y * .06)).r)) * (.95 + .25 * uLp.x); gl_FragColor = vec4(mix(mix(wood, gd, open), uFogC, fogK(vW)), 1.); }`;
  /* Labens vegger: plater med skjøter og en lysstripe høyt oppe. På bakveggen (uWq.y) står skap med lamper som blinker rolig, og to skjermer med kurver som ruller. uWq.x: 0 = veggen går langs x, 1 = langs z. */
  const FS_LABW = `varying vec3 vW; uniform sampler2D uTex; uniform vec3 uMa, uMb; uniform vec4 uWq;
${CO}
void main(){ float x = mix(vW.x, vW.z, uWq.x), y = vW.y, pw = 5.2, ph = 3.4, fx = fract(x / pw), fy = fract(y / ph), id = h21(vec2(floor(x / pw), floor(y / ph))), seam = 1. - smoothstep(0., .07, min(min(fx, 1. - fx) * pw, min(fy, 1. - fy) * ph));
  vec3 col = mix(uMa, uMb, .45 + .3 * id + .25 * smoothstep(0., 26., y)) * (1. - .3 * seam) * (uShC + uKeyC * .6); col += vec3(.85, .93, 1.) * (1. - smoothstep(.12, .5, abs(y - 24.))) * .55;
  if (uWq.y > .5) { if (y < 8.4 && x < -6. && x > -27.) { float cx = fract((x + 27.) / 3.5), cid = floor((x + 27.) / 3.5); vec3 cab = vec3(.13, .16, .22) * (.8 + .4 * h21(vec2(cid, 1.))) * (1. - .5 * (1. - smoothstep(0., .04, min(cx, 1. - cx)))) * (uShC + uKeyC * .5);
      vec2 lg = vec2(cx * 7., y * 2.2), li = floor(lg), lf = fract(lg) - .5; float lh = h21(li + cid * 7.), on = step(.55, lh) * step(.15, cx) * step(cx, .85) * step(1., y) * step(y, 7.4), bl = .5 + .5 * sin(uTime * (.4 + 1.6 * lh) + lh * 40.);
      vec3 lc = lh > .85 ? vec3(1., .7, .25) : lh > .7 ? vec3(.4, 1., .6) : vec3(.35, .85, 1.); col = cab + lc * on * (1. - smoothstep(.12, .3, max(abs(lf.x), abs(lf.y)))) * (.25 + .75 * smoothstep(.3, .7, bl)) * .9; }
    for (int i = 0; i < 2; i++) { float fi = float(i); vec2 mq = vec2(x - (-21.5 + fi * 8.), y - 12.2) / vec2(3.3, 2.2); if (abs(mq.x) < 1. && abs(mq.y) < 1.) { float w1 = sin(mq.x * 7. + uTime * (1.1 + fi * .5)) * .45 * sin(mq.x * 2.3 - uTime * .4 + fi), ln = 1. - smoothstep(.03, .12, abs(mq.y - w1));
        vec3 sc = (vec3(.03, .09, .12) + (fi < .5 ? vec3(.3, 1., .7) : vec3(.4, .8, 1.)) * ln * .8) * (.8 + .2 * sin(mq.y * 60.)); col = mix(sc, vec3(.1, .12, .16), smoothstep(.9, .96, max(abs(mq.x), abs(mq.y)))); } }
    vec2 fq = vec2(x - 20., y - 17.5) / 3.2; float fr2 = length(fq); if (fr2 < 1.15) { float bl = smoothstep(.25, .45, abs(fract((atan(fq.y, fq.x) + uTime * .9) * 4. / 6.2832) - .5)); vec3 fc = mix(vec3(.08, .1, .14), vec3(.3, .35, .42), bl * step(.18, fr2)) * (uShC + uKeyC * .5); col = mix(mix(fc, vec3(.2, .24, .3), smoothstep(.92, 1., fr2)), col, smoothstep(1.08, 1.15, fr2)); } }
  gl_FragColor = vec4(mix(col, uFogC, fogK(vW)), 1.); }`;
  /* Tanken: glass med væske (uLq) som lyser svakt, bobler som stiger, og en lys kant der glasset bøyer av. */
  const VS_TANK = `varying vec3 vW, vN, vO; void main(){ vO = position; vec4 w = modelMatrix * vec4(position, 1.); vW = w.xyz; vN = normalize(mat3(modelMatrix) * normal); gl_Position = projectionMatrix * viewMatrix * w; }`;
  const FS_TANK = `varying vec3 vW, vN, vO; uniform vec3 uLq; uniform float uH;
${CO}
void main(){ vec3 N = normalize(vN), V = normalize(cameraPosition - vW); float k = vO.y / uH + .5, an = atan(vO.x, vO.z); vec3 col = mix(uLq * .28, uLq * .95, smoothstep(0., 1., k));
  for (int i = 0; i < 6; i++) { float fi = float(i), ph = fract(uTime * (.16 + .05 * hs(fi * 3.1)) + hs(fi * 7.7)); vec2 dq = vec2((an - (hs(fi * 1.3) - .5) * 1.6 - .12 * sin(uTime * 2. + fi)) * 2.6, (k - ph) * uH * .35); col += vec3(.8, 1., .95) * (1. - smoothstep(.18, .3, length(dq))) * .5 * (1. - ph); }
  col = mix(col, vec3(.9, 1., 1.), pow(1. - max(dot(N, V), 0.), 2.) * .55); gl_FragColor = vec4(mix(col, uFogC, fogK(vW)), 1.); }`;
  const GFS = { field: FS_MEADOW, forest: FS_MEADOW, night: FS_SHORE, beach: FS_SHORE, cave: FS_CAVEF, dojo: FS_PLANK, lab: FS_TILE };

  const place3 = Q => ({ home: [0, 0, 0], foe: AIM, me: ME, models: [], edge: null, env: { rim: hx(Q.rim), glow: '#000000', fog: hx(Q.fogC), glowH: 1, ink: '#0c0c14' },
    cam: () => ({ fv: CAM.fv, cp: CAM.cp.slice(), kq: CAM.kq, tg: CAM.tg.slice() }),
    place(K_, T) { const S = { scene: new T.Scene(), figs: [], T }, F = S.fx = X.fx.kit(T, S), V2 = (x, y) => new T.Vector2(x, y), V3 = (x, y, z) => new T.Vector3(x, y, z), V4 = (x, y, z, w) => new T.Vector4(x, y, z, w), uv = K.uv, c3 = a => V3(a[0], a[1], a[2]), k = Q.kind;
      const add = (m, ro) => { m.frustumCulled = false; if (ro != null) m.renderOrder = ro; S.scene.add(m); return m; }, sl = hypot(Q.sun[0], Q.sun[1], Q.sun[2]), sd = S.sd = Q.sun.map(v => v / sl), SH = [-sd[0] / sd[1], -sd[2] / sd[1]];
      const obj = (a, b, sw) => K.shader(VS_OBJ, FS_OBJ, { uTex: F.U.uTex, uMa: uv(c3(a)), uMb: uv(c3(b)), uSw: uv(sw || 0) }, { side: T.DoubleSide });
      const box = (m, w, h, d, x, y, z, ry, rz) => { const o = add(new T.Mesh(new T.BoxGeometry(w, h, d), m)); o.position.set(x, y, z); o.rotation.set(0, ry || 0, rz || 0); return o; };
      const cyl = (m, r0, r1, h, x, y, z, n, open) => { const o = add(new T.Mesh(new T.CylinderGeometry(r0, r1, h, n || 8, 1, !!open), m)); o.position.set(x, y, z); return o; };
      const DG = new T.PlaneGeometry(2, 2).rotateX(-PI / 2), shad = (x, z, rx, rz, a) => { const m = add(new T.Mesh(DG, K.shader(VS_DEC, FS_DEC, { uA: uv(a) }, Object.assign(K.blend.soft(), { polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }))), 2); m.position.set(x, 0.04, z); m.scale.set(rx, 1, rz); return m; };
      const beam = (A, B, w0, w1, col, a) => { const m = add(new T.Mesh(new T.PlaneGeometry(1, 1), K.shader(VS_BEAM, FS_BEAM, { uTex: F.U.uTex, uBc: uv(c3(col)), uA: uv(a), uA0: uv(V3(A[0], A[1], A[2])), uB0: uv(V3(B[0], B[1], B[2])), uWd2: uv(V2(w0, w1)) }, Object.assign(K.blend.add(), { side: T.DoubleSide, depthTest: true }))), 6); m.a0 = a; return m; };
      const CS = S.CS = uv(V4(0, Q.cs, 0, 0)), DP = uv(V4(Q.dp, 0.035, 0.02, Q.dp ? 0.7 : 0)); S.WD = uv(V4(0.95, 0.3, Q.wind, 0));
      /* gress, bregner og siv: tuster på tre strå, strødd tettere nær kameraet. o.h(x, z) gir høyden (0 = ingen) */
      const grass = o => { const Pp = [], bw = o.bw || 0.07, blade = (a, lean, hh) => { const c = cos(a), s2 = sin(a), q = [[-bw, 0], [bw, 0], [-bw * 0.7, 0.5 * hh], [bw * 0.7, 0.5 * hh], [0, hh]].map(v => [c * v[0] + s2 * lean * v[1] * v[1], v[1], -s2 * v[0] + c * lean * v[1] * v[1]]); for (const tr of [[0, 1, 2], [2, 1, 3], [2, 3, 4]]) for (const i of tr) Pp.push(q[i][0], q[i][1], q[i][2]); };
        blade(0, 0.12, 1); blade(2.1, 0.2, 0.82); blade(4.2, 0.16, 0.92); const g = new T.InstancedBufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array(Pp), 3)); const A = [], Qq = [], N = o.n || 5200, s0 = o.s0 || 0; let n = 0;
        for (let D = o.d0 || 5; D < (o.far || 170) && n < N; D += (o.step || 0.62) * (1 + D / 34)) { const wd = (o.gap || 0.6) * (1 + D / 40), x1 = 10 + D * 0.56; for (let xs = -x1 + rnd(n, 1 + s0) * wd; xs < x1 && n < N; xs += wd * (0.7 + 0.6 * rnd(n, 2 + s0)), n++) { const x = CAM.cp[0] + xs, z = CAM.cp[2] - D + (rnd(n, 4 + s0) - 0.5), h = o.h(x, z); if (!(h > 0)) continue; A.push(x, -0.05, z, rnd(n, 6 + s0)); Qq.push((0.8 + D / 36) * (o.w || 1), h * (0.6 + 0.6 * rnd(n, 5 + s0)) * (1 + D / 140)); } }
        g.setAttribute('aP', new T.InstancedBufferAttribute(new Float32Array(A), 4)); g.setAttribute('aQ', new T.InstancedBufferAttribute(new Float32Array(Qq), 2)); g.instanceCount = A.length / 4;
        return add(new T.Mesh(g, K.shader(VS_GRS, FS_GRS, { uTex: F.U.uTex, uGa: uv(c3(o.a)), uGb: uv(c3(o.b)), uWd: S.WD, uFl: uv(o.fl || 0), uCs2: CS, uDp: DP }, { side: T.DoubleSide }))); };
      /* fugler langt borte: to vinger som slår, i rolige sirkler */
      const birds = (n, col, cx, cy, cz, R) => { const bm = obj(col, col); S.birds = []; for (let i = 0; i < n; i++) { const G = new T.Group(), w = [-1, 1].map(s => { const m = new T.Mesh(new T.PlaneGeometry(1.7, 0.55).rotateX(-PI / 2).translate(s * 0.85, 0, 0), bm); m.frustumCulled = false; G.add(m); return m; }); G.scale.setScalar(1.9); S.scene.add(G);
        S.birds.push({ G, w, cx: cx + (rnd(i, 61) - 0.5) * R, cy: cy + rnd(i, 62) * 10, cz: cz + (rnd(i, 63) - 0.5) * R * 0.6, r: R * (0.3 + 0.3 * rnd(i, 64)), sp: 0.16 + 0.1 * rnd(i, 65), ph: rnd(i, 66) * TAU }); } };
      S.SU = { uTex: F.U.uTex, uZen: uv(c3(Q.zen)), uHor: uv(c3(Q.hor)), uSunD: uv(V3(sd[0], sd[1], sd[2])), uSunC: uv(c3(cmul(Q.sunC, W1, Q.sunK))), uClL: uv(c3(Q.clL)), uClD: uv(c3(Q.clD)), uRdg: uv(c3(Q.rdg)), uHz: uv(c3(Q.hz)),
        uSk: uv(V4(Q.cl, 0, Q.star, Q.tl)), uSk2: uv(V4(Q.moon, Q.rh, 0, 0)), uRa2: uv(V4(Q.rm[0], Q.rm[1], 0, 0)) };
      S.sky = add(new T.Mesh(new T.SphereGeometry(800, 40, 24), K.shader(VS_W, k === 'forest' ? FS_WOOD : FS_SKY, S.SU, { side: T.BackSide, depthTest: false, depthWrite: false })), -10);
      const GU = S.GU = { uTex: F.U.uTex, uGa: uv(c3(Q.ga)), uGb: uv(c3(Q.gb)), uCa: uv(c3(Q.ca)), uRa: uv(c3(Q.ra)), uRb: uv(c3(Q.rb)), uCl: uv(V4(0, 0, 6.6, Q.clk)), uCs2: CS, uDp: DP,
        uRd: uv(V4(Q.path ? Q.path[0] : 0, Q.path ? Q.path[1] : 1, Q.path ? Q.path[2] : 0, Q.path ? 1 : 0)), uTg: uv(V4(...(Q.tg || [0, 0, 0, 0]))) };
      if (k === 'beach' || k === 'night') Object.assign(GU, S.SU, { uWa: uv(c3(Q.wa)), uWb: uv(c3(Q.wb)), uI1: uv(k === 'beach' ? V4(0.5, -0.5, 10, 7.5) : V4(8, -1, 20, 9)), uI2: uv(V4(0, 999, 1, 1)), uSh: uv(k === 'beach' ? V4(999, 999, 0.9, 0.8) : V4(15, 12, 0.12, 0.5)), uWv: uv(k === 'beach' ? V4(0.22, 1, 0.5, 260) : V4(0.08, 0, 0.92, 90)), uGl: uv(Q.gl || 1) });
      if (k === 'beach') GU.uCl.value.z = 5;
      if (k === 'cave') Object.assign(GU, { uBm: uv(V4(-16, -14, 8, Q.beam[4] * 1.5)), uBmC: uv(c3(Q.beam[3])), uPd: uv(V4(10, -16, 2.4, 1)) });
      if (k === 'dojo') { S.LP = uv(V4(1, 0, 0, 0)); Object.assign(GU, { uLp: S.LP, uLc: uv(c3(Q.paper)) }); }
      if (k === 'lab') Object.assign(GU, { uLc: uv(c3(Q.wb)), uBm: uv(V4(-17, -24, 9, 0.3)), uBmC: uv(c3(Q.liq)) });
      S.gnd = add(new T.Mesh(new T.PlaneGeometry(900, 900).rotateX(-PI / 2), K.shader(VS_W, GFS[k], GU))); S.gnd.position.set(0, 0, -380);

      if (k === 'field') { /* enga: gjerdet langs stien, trær i kantene (ingen bak motstanderen), steiner, og gresset med felt av høyt gress */
        const wood = obj([0.33, 0.23, 0.14], [0.52, 0.38, 0.24]), leaf = obj(cmul(Q.ga, W1, 0.72), cmul(Q.gb, W1, 1.02), 1), rock = obj([0.42, 0.42, 0.4], [0.64, 0.62, 0.58]), px = z => pathX(Q, z);
        for (let i = 0; i < 20; i++) { const z = 8 - i * 6.5, x = px(z) + Q.path[1] + 1.5; box(wood, 0.45, 2.3, 0.45, x, 1.15, z); shad(x + 0.8, z - 0.8, 1.3, 1, 0.26); if (i) { const z0 = z + 6.5, x0 = px(z0) + Q.path[1] + 1.5; for (const y of [1.9, 1.05]) box(wood, 0.14, 0.24, hypot(x - x0, 6.5), (x + x0) / 2, y, (z + z0) / 2, atan2(x - x0, z - z0)); } }
        const tree = (p, h, r, s) => { cyl(wood, r * 0.1, r * 0.17, h * 0.6, p[0], h * 0.3, p[1], 7); for (const [dx, dy, dz, kk] of [[0, 0, 0, 1], [-0.55, -0.28, 0.2, 0.7], [0.5, -0.2, -0.25, 0.74], [0.1, 0.42, 0.1, 0.62]]) { const m = add(K.boulder(r * kk, s + kk * 9, { d: 2, j: 0.2, sy: 0.84, mat: leaf })); m.position.set(p[0] + dx * r, h * 0.74 + dy * r, p[1] + dz * r); } shad(p[0] + SH[0] * h * 0.7, p[1] + SH[1] * h * 0.7, r * 1.35, r, 0.36); };
        for (const [xs, D, h, r] of TRE) tree(at(xs, D), h, r, xs);
        for (const [xs, D, r] of RCK) { const p = at(xs, D), m = add(K.boulder(r, xs, { d: 1, j: 0.28, sy: 0.7, mat: rock })); m.position.set(p[0], r * 0.25, p[1]); shad(p[0] + 0.5, p[1] - 0.4, r * 1.5, r * 1.1, 0.3); }
        const pk = (x, z) => patchK(x + Q.tg[0], z + Q.tg[1]), free = (x, z) => hypot(x, z) > 7.4 && abs(x - px(z)) > Q.path[1] + 0.9;
        grass({ a: Q.ga, b: Q.gb, fl: Q.fl, h: (x, z) => free(x, z) ? (pk(x, z) > 0.36 ? 1.7 : 0.6) : 0 });
        grass({ a: cmul(Q.ga, W1, 0.8), b: cmul(Q.gb, W1, 0.92), n: 3600, far: 110, gap: 0.36, step: 0.4, s0: 40, h: (x, z) => free(x, z) && pk(x, z) > 0.4 ? 1.9 : 0 });
        birds(3, [0.16, 0.18, 0.22], -70, 46, -190, 60); }
      if (k === 'forest') { /* skogen: svære stammer i kantene og innover, en veltet stamme med mose, lyssjakter fra løvet og bregner */
        const bark = obj([0.2, 0.15, 0.1], [0.36, 0.28, 0.19]), moss = obj(cmul(Q.ga, W1, 0.9), cmul(Q.gb, W1, 0.95));
        for (const [xs, D, r, lean] of TRK) {
          const p = at(xs, D), m = cyl(bark, r * 0.8, r, 70, p[0], 35, p[1], 10); m.rotation.z = lean; const f = add(new T.Mesh(new T.ConeGeometry(r * 1.9, r * 2.8, 9), bark)); f.position.set(p[0], r * 1.2, p[1]); shad(p[0], p[1], r * 3.4, r * 2.6, 0.42); }
        const lp = at(160, 42), log = cyl(bark, 1.3, 1.55, 11, lp[0], 1.25, lp[1], 9); log.rotation.set(0, 0.45, PI / 2 - 0.03); const lm = add(K.boulder(1.5, 5, { d: 2, j: 0.2, sy: 0.5, sx: 2.3, mat: moss })); lm.position.set(lp[0], 2.2, lp[1]); lm.rotation.y = 0.45; shad(lp[0], lp[1], 7, 3, 0.4);
        S.beams = BMS.map(([xs, D, a], i) => { const p = at(xs, D), L = 52 / sd[1]; return beam([p[0] + sd[0] * L, 52, p[1] + sd[2] * L], [p[0], -1, p[1]], 2 + rnd(i, 3) * 1.5, 4.5 + rnd(i, 4) * 3, Q.sunC, a); });
        const lane = laneD;
        grass({ a: cmul(Q.ga, W1, 0.7), b: cmul(Q.gb, W1, 0.9), bw: 0.1, w: 1.1, n: 4200, far: 120, h: (x, z) => lane(x, z) > 7.8 ? 0.45 + 1.15 * sst(0.45, 0.75, vn2(x * 0.09 + 3, z * 0.09 + 7)) * sst(7.8, 13, lane(x, z)) : 0 }); }
      if (k === 'cave') { /* hula: to bergvegger som møtes innover, tak med dryppstein, steiner langs veggene, lyset fra sprekken og dråpene i dammen */
        const RX = -3, rock = obj(Q.wa, Q.wb), wall = s => { const g = new T.PlaneGeometry(280, 76, 42, 12), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), q = Math.round(x * 0.23) * 7 + Math.round(y * 0.31) * 13; p.setZ(i, (rnd(q, 3) - 0.5) * 6 + 3 * sin(x * 0.09 + s) + (y < -22 ? (-22 - y) * 0.6 : 0)); } g.computeVertexNormals(); const m = add(new T.Mesh(g, rock)); m.position.set(RX + s * 50, 30, -92); m.rotation.y = s * (PI / 2 - 0.34); };
        wall(-1); wall(1); const cg = new T.PlaneGeometry(220, 280, 24, 30), cp = cg.attributes.position; for (let i = 0; i < cp.count; i++) cp.setZ(i, (rnd(i, 9) - 0.5) * 6); cg.computeVertexNormals(); const ce = add(new T.Mesh(cg, rock)); ce.rotation.x = PI / 2; ce.position.set(RX, 36, -100);
        for (let i = 0; i < 28; i++) { const x = RX + (rnd(i, 21) - 0.5) * 80, z = -8 - rnd(i, 22) * 150, h = 4 + 13 * rnd(i, 23) * rnd(i, 24), m = add(new T.Mesh(new T.ConeGeometry(0.8 + h * 0.12, h, 7), rock)); m.rotation.x = PI; m.position.set(x, 36 - h / 2, z); }
        for (const [x, z, r, sy, sd2] of CVB) { const m = add(K.boulder(r, sd2, { d: 1, j: 0.3, sy, mat: rock })); m.position.set(x, r * 0.3, z); }
        for (const [xs, D, h] of STG) { const p = at(xs, D), m = add(new T.Mesh(new T.ConeGeometry(0.5 + h * 0.14, h, 7), rock)); m.position.set(p[0], h / 2 - 0.2, p[1]); }
        const bm = Q.beam; S.beam = beam([bm[0], bm[1], bm[2]], [GU.uBm.value.x, -0.5, GU.uBm.value.y], 3, 8.5, bm[3], bm[4]);
        S.drops = [0, 1, 2].map(() => { const m = add(new T.Mesh(new T.SphereGeometry(0.13, 6, 4), obj([0.7, 0.75, 0.8], [0.9, 0.95, 1]))); m.scale.y = 2.6; return m; });
        S.mist = F.teppe({ y: 0, hoyde: 2.6, farge: hx(cmix(Q.gb, Q.keyC, 0.5)), skygge: hx(Q.wa), a: 0.016, vind: [0.2, 0.08], frekv: 0.03, hull: 0.44, topp: 1, langt: 70 }); }
      if (k === 'beach') { /* stranda: to holmer med palmer langt ute, en seilbåt ved horisonten og måker */
        const wood = obj([0.36, 0.26, 0.16], [0.56, 0.42, 0.28]), frond = obj([0.12, 0.36, 0.14], [0.3, 0.62, 0.24], 2.2), sand = obj(Q.ga, Q.gb), white = obj([0.86, 0.88, 0.9], [1, 1, 1]);
        const palm = (p, h, lean, s) => { const G = new T.Group(); G.position.set(p[0], 0, p[1]); G.rotation.z = lean; const tr = new T.Mesh(new T.CylinderGeometry(h * 0.022, h * 0.04, h, 7), wood); tr.position.y = h / 2; tr.frustumCulled = false; G.add(tr);
          for (let i = 0; i < 8; i++) { const fr = new T.Mesh(new T.ConeGeometry(h * 0.05, h * 0.5, 4), frond), g2 = new T.Group(), g3 = new T.Group(); fr.scale.z = 0.16; fr.position.y = h * 0.25; fr.frustumCulled = false; g3.rotation.z = -(1.15 + 0.4 * rnd(i, s)); g3.add(fr); g2.position.y = h; g2.rotation.y = i * TAU / 8 + s; g2.add(g3); G.add(g2); } S.scene.add(G); return G; };
        for (const [xs, D, r, ps] of ISL) { const p = at(xs, D), m = add(K.boulder(r, xs, { d: 2, j: 0.08, sy: 0.1, sx: 1.8, mat: sand })); m.position.set(p[0], 0, p[1]); for (const [dx, h, lean] of ps) palm([p[0] + dx, p[1] + rnd(dx, 3) * 3], h, lean, dx); }
        S.boat = new T.Group(); const hull = new T.Mesh(new T.BoxGeometry(9, 1.6, 2.6), white), sg = new T.BufferGeometry(); sg.setAttribute('position', new T.BufferAttribute(new Float32Array([0, 1, 0, 0, 14, 0, 6.5, 1.6, 0, 0, 1, 0, -4.2, 1.6, 0, 0, 11, 0]), 3)); sg.computeVertexNormals(); const sail = new T.Mesh(sg, white); hull.frustumCulled = sail.frustumCulled = false; S.boat.add(hull); S.boat.add(sail); S.scene.add(S.boat);
        birds(4, [0.9, 0.92, 0.95], -30, 30, -120, 70); }
      if (k === 'dojo') { /* dojoen: papirveggen bak, skyvedørene mot hagen til høyre, bjelker i taket, stolper, en sandsekk som henger og en tromme */
        const wood = obj([0.29, 0.18, 0.1], [0.45, 0.29, 0.17]), dark = obj([0.16, 0.1, 0.06], [0.26, 0.17, 0.1]), cloth = obj([0.5, 0.42, 0.3], [0.7, 0.6, 0.44]), red = obj([0.42, 0.1, 0.08], [0.62, 0.18, 0.12]), skin = obj([0.82, 0.76, 0.62], [0.94, 0.9, 0.78]);
        const wb = add(new T.Mesh(new T.PlaneGeometry(60, 16), K.shader(VS_W, FS_SHOJI, { uTex: F.U.uTex, uPa: uv(c3(Q.paper)), uWo: uv(c3(Q.wood)), uLp: S.LP }))); wb.position.set(-1.5, 8, -40);
        const wr = add(new T.Mesh(new T.PlaneGeometry(90, 16), K.shader(VS_W, FS_GARD, { uTex: F.U.uTex, uWo: uv(c3(Q.wood)), uLp: S.LP }))); wr.rotation.y = -PI / 2; wr.position.set(24, 8, -5);
        box(wood, 0.6, 16, 90, -27.3, 8, -5); box(dark, 60, 0.6, 90, -1.5, 16.3, -5); for (const z of [-36, -27, -18, -9, 0, 9]) box(wood, 56, 1.3, 1.3, -1.5, 15.3, z); for (const x of [-27, -14, -1, 23.6]) box(wood, 1.2, 16, 1.2, x, 8, -39.4);
        S.bag = new T.Group(); S.bag.position.set(-16, 15.4, -20); const rope = new T.Mesh(new T.CylinderGeometry(0.1, 0.1, 4, 5), dark), bag = new T.Mesh(new T.CylinderGeometry(1.5, 1.35, 7, 12), cloth); rope.position.y = -2; bag.position.y = -7.5; rope.frustumCulled = bag.frustumCulled = false; S.bag.add(rope); S.bag.add(bag); S.scene.add(S.bag);
        const dr = cyl(red, 3, 3, 3.4, -21, 5.2, -34, 18, 1); dr.rotation.x = PI / 2; const sk = add(new T.Mesh(new T.CircleGeometry(2.9, 20), skin)); sk.position.set(-21, 5.2, -32.25); for (const s of [-1, 1]) box(dark, 0.5, 4.4, 0.5, -21 + s * 2.2, 1.6, -34, 0, s * 0.5);
        S.motes = F.korn('stov', { n: 70, seed: 7, kilde: { p: [12, 6, -18], r: [11, 5, 12], form: 'boks' }, str: [0.03, 0.07], farger: ['#ffffff', hx(Q.keyC), hx(cmul(Q.keyC, W1, 0.6)), '#3a3632'], a: 0.5 * Q.mote, lys: 0.5, glo: 0.5, t0: -30 }); }
      if (k === 'lab') { /* laben: plateveggene, to tanker der det bobler, en benk med kolber, og lyset fra væsken på gulvet */
        const metal = obj([0.2, 0.23, 0.28], [0.36, 0.4, 0.46]), wm = (ax, eq) => K.shader(VS_W, FS_LABW, { uTex: F.U.uTex, uMa: uv(c3(Q.wa)), uMb: uv(c3(Q.wb)), uWq: uv(V4(ax, eq, 0, 0)) }, { side: T.DoubleSide });
        const wb = add(new T.Mesh(new T.PlaneGeometry(60, 30), wm(0, 1))); wb.position.set(-1.5, 15, -46); for (const s of [-1, 1]) { const w = add(new T.Mesh(new T.PlaneGeometry(100, 30), wm(1, 0))); w.rotation.y = -s * PI / 2; w.position.set(s > 0 ? 24 : -27, 15, 0); }
        const tank = (x, z, r, h) => { cyl(metal, r * 1.15, r * 1.2, 1.4, x, 0.7, z, 14); const m = add(new T.Mesh(new T.CylinderGeometry(r, r, h, 18, 1, true), K.shader(VS_TANK, FS_TANK, { uLq: uv(c3(Q.liq)), uH: uv(h) }))); m.position.set(x, 1.4 + h / 2, z); cyl(metal, r * 1.15, r * 1.15, 1, x, 1.9 + h, z, 14); };
        tank(-17, -30, 2.8, 13); tank(-23.5, -38, 2.2, 11); const bp = at(508, 36); box(metal, 6, 3, 2.6, bp[0], 1.5, bp[1], 0.3);
        [[0.9, 0.35, 0.3], [0.3, 0.75, 0.9], [0.9, 0.8, 0.3]].forEach((c, i) => { const m = add(new T.Mesh(new T.SphereGeometry(0.5, 8, 6), obj(cmul(c, W1, 0.8), c))); m.position.set(bp[0] - 1.6 + i * 1.5, 3.5, bp[1] + 0.3 - i * 0.4); const n = cyl(obj([0.7, 0.75, 0.8], [0.9, 0.95, 1]), 0.14, 0.2, 0.7, bp[0] - 1.6 + i * 1.5, 4.2, bp[1] + 0.3 - i * 0.4, 6); }); }
      if (k === 'night') { /* fjellvannet: furuer på den nære bredden og innover til høyre, gress på banken og siv langs vannkanten */
        const bark = obj([0.07, 0.07, 0.08], [0.14, 0.13, 0.13]), pin = obj([0.03, 0.08, 0.08], [0.07, 0.15, 0.14], 0.6), ld = nightLd;
        const pine = (p, h, s) => { cyl(bark, h * 0.02, h * 0.035, h * 0.36, p[0], h * 0.18, p[1], 6); for (let i = 0; i < 4; i++) { const m = add(new T.Mesh(new T.ConeGeometry(h * (0.2 - i * 0.035), h * 0.36, 8), pin)); m.position.set(p[0], h * (0.36 + i * 0.19), p[1]); m.rotation.y = s + i; } };
        for (const [xs, D, h] of PIN) pine(at(xs, D), h, xs);
        grass({ a: cmul(Q.ga, W1, 0.9), b: Q.gb, n: 3600, far: 120, h: (x, z) => hypot(x, z) > 7.4 && ld(x, z) < -2.6 ? 0.6 : 0 });
        grass({ a: cmul(Q.ga, W1, 0.7), b: cmul(Q.gb, W1, 1.15), bw: 0.05, n: 3200, d0: 11, far: 90, gap: 0.4, step: 0.42, s0: 40, h: (x, z) => { const d = ld(x, z); return d > -1.6 && d < 0.5 && vn2(x * 0.3, z * 0.3) > 0.45 && hypot(x, z) > 7.4 ? 3 : 0; } });
        S.fly = F.korn('stov', { n: 36, seed: 11, kilde: { p: [0, 2.4, -2], r: [28, 2.2, 14], form: 'boks' }, liv: [5, 9], str: [0.07, 0.13], farger: ['#f8ffc0', '#d8f070', '#9ac83c', '#2c3c10'], a: 0.95, lys: 0, glo: 2.2, turb: [1.2, 0.3, 0.35, 0.5], t0: -30 });
        S.mist = F.teppe({ y: 0, hoyde: 2.2, farge: '#8ea4d0', skygge: '#1c2a4c', a: 0.012, vind: [0.3, 0.05], frekv: 0.022, hull: 0.5, topp: 1, langt: 160 }); }
      if (Q.leaf > 0.05) S.leaves = F.korn('blader', { n: Math.round(26 * Q.leaf), seed: 3, kilde: k === 'forest' ? { p: [-4, 26, -14], r: [30, 4, 26], form: 'boks' } : { p: [-40, 6, -6], r: [6, 6, 30], form: 'boks' }, fart: k === 'forest' ? { dir: [0.3, -1, 0.1], v: [0.6, 1.6], spre: 0.5 } : { dir: [1, 0.06, 0.15], v: [4 + 8 * Q.wind, 9 + 14 * Q.wind], spre: 0.35 },
        liv: k === 'forest' ? [10, 16] : [6, 11], str: [0.1, 0.22], g: k === 'forest' ? 0.5 : 0.45, gulv: 0.05, farger: k === 'forest' ? ['#d8e870', '#8ab83c', '#4a7a24', '#1c3010'] : ['#ffffff', '#fff0c0', '#d8e890', '#5a7a30'], vind: k === 'forest' ? [0.6, 0, 0.2] : [2.6 + 8 * Q.wind, 0, 0.7], t0: -40 });
      if (Q.mote > 0.05 && k !== 'dojo') S.motes = F.korn('stov', { n: 80, seed: 7, kilde: k === 'cave' ? { p: [-18, 12, -20], r: [5, 12, 6], form: 'boks' } : { p: [-2, 5, 0], r: [18, 5, 18], form: 'boks' }, str: [0.03, 0.07], farger: ['#ffffff', hx(Q.keyC), hx(cmul(Q.keyC, W1, 0.6)), '#3a3632'], a: 0.5 * Q.mote, lys: 0.5, glo: 0.5, t0: -30 });
      return S; },
    dress(S, K_, T, fig, m) { S.mp = [m.x, m.z]; if (Q.kind === 'beach') S.GU.uI2.value.set(m.x + 0.6, m.z + 1.5, 9.5, 6.5); },
    state(S, t, o, st) { const F = S.fx, U = K.U(), T2 = max(0, t - 100), k = Q.kind, sd = S.sd, set3 = (u, a, kk) => u.value.set(a[0] * (kk == null ? 1 : kk), a[1] * (kk == null ? 1 : kk), a[2] * (kk == null ? 1 : kk)); noShow(); F.bilde(t); K.far(2000); S.sky.position.set(CAM.cp[0], CAM.cp[1], CAM.cp[2]);
      const kd = Q.keyD || sd, lv = S.lv = lvOf(Q, t); U.uKey.value.set(kd[0], max(kd[1], 0.12), kd[2]).normalize(); set3(U.uKeyC, Q.keyC, Q.keyK); set3(U.uShC, Q.shC); U.uRim.value.set(kd[0], 0.2, kd[2]).normalize(); U.uRimK.value = kd[2] < 0 ? 1.1 : 0.3; U.uGlow.value = 0;
      U.uFog.value.set(Q.fog[0], Q.fog[0] * 4, Q.fog[1]); set3(U.uFogC, Q.fogC); S.SU.uSk.value.y = t * 0.0016 * (1 + 4 * Q.wind); S.CS.value.x = ctOf(Q, t); S.WD.value.z = Q.wind * (0.7 + 0.6 * (0.5 + 0.5 * sin(t * 0.43) * sin(t * 0.17 + 1)));
      if (S.beams) S.beams.forEach((b, i) => { b.material.uniforms.uA.value = b.a0 * (0.72 + 0.28 * sin(T2 * 0.23 + i * 1.9)) * (0.8 + 0.2 * lv); });
      if (S.beam) { S.beam.material.uniforms.uA.value = S.beam.a0 * (0.55 + 0.45 * lv); S.GU.uBm.value.w = Q.beam[4] * 1.5 * (0.55 + 0.45 * lv); }
      if (S.drops) S.drops.forEach((m, i) => { const tt = (t / 3.4 + i * 0.37) % 1, kk = (tt - 0.86) / 0.14, pd = S.GU.uPd.value; m.visible = kk > 0; if (kk > 0) m.position.set(pd.x + sin(i * 2.4) * 1.6, 30 * (1 - kk * kk), pd.y + cos(i * 1.7) * 0.6); });
      if (S.boat) S.boat.position.set(-150 + ((T2 * 0.7) % 260), 0.4 + 0.25 * sin(t * 0.8), -290);
      if (S.bag) S.bag.rotation.z = 0.035 * sin(t * 1.15) + 0.012 * sin(t * 2.7); if (S.LP) S.LP.value.x = lv;
      if (S.birds) for (const b of S.birds) { const a = b.ph + t * b.sp, fl = sin(t * 7.5 + b.ph * 3) * 0.55 * (0.5 + 0.5 * sin(t * 0.7 + b.ph)); b.G.position.set(b.cx + cos(a) * b.r, b.cy + sin(a * 2.3) * 1.5, b.cz + sin(a) * b.r * 0.5); b.G.rotation.y = -a; b.w[0].rotation.z = -0.15 - fl; b.w[1].rotation.z = 0.15 + fl; }
      F.lys(0, k === 'cave' ? [Q.beam[0], Q.beam[1], Q.beam[2]] : k === 'lab' ? [-17, 8, -28] : [CAM.cp[0] + kd[0] * 300, 20 + kd[1] * 300, CAM.cp[2] + kd[2] * 300], hx(k === 'lab' ? Q.liq : Q.keyC), k === 'cave' ? 60 : k === 'lab' ? 30 : 500, k === 'cave' ? 1.6 * lv : 1.2); },
    scene(As, S3, sn, q) { dress2(As, Q, S3 && S3.lv != null ? S3.lv : 1); post2(q.P, Q); } });
  for (const k in PL) X.arena('t:' + k, place3(PL[k]));
})();
