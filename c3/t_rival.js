'use strict';
/* Fokusdex – RIVALENE: arenaen i kampene mot rivalene (arenaløftet, bolk C, bygget av Fable 15.12 etter work/raids3d/arena_fable_C.md og work/FABLE.md).
   Hentes av G3C.tLoad (kroken tarn1) med c3/fx.js foran. Nøklene er bildene: 't:silver', 't:barry', 't:wally', 't:hugh', 't:cheren' og 't:bianca'. Blue har 't:rival:0' (rival, normal), for bildet 'blue' er også mesteren og legenden Blue
   sitt, og de skal ikke få rivalens sted (Cheren er også rival og normal, men bildet hans går foran).
   ET MØTE PÅ VEIEN: rivalen står i veien for deg et sted som er hans eller hennes, rolig, med rivalens farge i lyset. Fire slags steder deler byggeklossene:
     platået (Blue)       den steinlagte veien opp til ligabygningen på Indigo-platået: søyler, trapper og kuppel i enden, flagg langs veien, klar ettermiddag
     hula (Silver, Wally) Silver: en mørk hule med ett kaldt lys ned fra et hull i taket og røde krystaller · Wally: Victory Road, med dagslyset fra utgangen foran deg
     brua (Barry)         en hengebru av planker i vind: stolper og tau som forsvinner innover, drivende skyer og fjell langt borte
     veien (Hugh, Cheren, Bianca)  en Unova-vei med popler: Hugh i skumringen med byen bak, Cheren en klar dag, Bianca på enga med blomster og en vindmølle som går
   Plasseringen er Black/White-oppstillingen (g5): motstanderen på (377, 198), din egen nede til venstre. Ingenting står rett bak motstanderen.
   1 enhet ≈ 0,3 m. Motstanderen står i origo, bakken er y = 0, kameraet ser mot −z. Uten 3D tegnes stedet enkelt i 2D. Valgene: work/raids3d/arena_fable_C_status.md. */
(() => {
  if (typeof CINE === 'undefined' || typeof ARENA === 'undefined' || !CINE.kit) return;
  const C = CINE.kit, X = typeof G3C !== 'undefined' ? G3C : null, K3 = typeof G3D !== 'undefined' ? G3D.K : null;
  const { sin, cos, PI, abs, max, min, floor } = Math, TAU = PI * 2, c01 = x => x < 0 ? 0 : x > 1 ? 1 : x, mix = (a, b, k) => a + (b - a) * k;
  const rnd = (i, s) => { const x = sin(i * 127.1 + (s || 0) * 311.7 + 0.5) * 43758.5453; return x - floor(x); };
  const hex = h => { const n = parseInt(h.slice(1), 16); return [(n >> 16 & 255) / 255, (n >> 8 & 255) / 255, (n & 255) / 255]; };
  const hx = c => '#' + [0, 1, 2].map(i => ('0' + Math.round(c01(c[i]) * 255).toString(16)).slice(-2)).join('');
  const cmul = (a, b, k) => [a[0] * b[0] * (k || 1), a[1] * b[1] * (k || 1), a[2] * b[2] * (k || 1)], cadd = (a, b, k) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k], cmix = (a, b, k) => [mix(a[0], b[0], k), mix(a[1], b[1], k), mix(a[2], b[2], k)];
  const CAM = { cp: [-5.4, 2.18, 23.4], tg: [-5.4, 0.19, -1.6], fv: 40, kq: 0.03 }, AIM = [377, 198], ME = [137, 399], FPX = 192 / Math.tan(CAM.fv * PI / 360);
  const at = (xs, D) => { const a = Math.atan((xs - 256) / FPX); return [CAM.cp[0] + D * sin(a), CAM.cp[2] - D * cos(a)]; };
  const RX = -3;   /* veiens midtlinje (x): den går mellom de to og innover mot forsvinningspunktet */

  /* ---------- Stedene ---------- kind: plateau, cave, bridge, road · zen, hor: himmelen · sun: retningen mot sola, sunC · cl: skyer · rdg, hz: fjellene og disen
     ga, gb: bakken ved siden av veien · ra, rb: veien · key, keyC, shC, fog: lyset · amb, lift, rim: figurene · tre: popler · fl: blomster · exit: lyset fra utgangen (hula) */
  const P0 = { zen: '#3a64b0', hor: '#cfe0f0', sun: [-0.5, 0.45, 0.6], sunC: '#fff0d0', sunK: 0, cl: 0.5, clL: '#ffffff', clD: '#a8b4c8', rdg: '#5a6a8a', hz: '#c8d8e8', rh: 1, star: 0,
    ga: '#4a6a2c', gb: '#6a8a3a', ra: '#8a7a5c', rb: '#a8987a', rw: 4.2, pat: 0, keyC: '#fff2dc', keyK: 1.1, shC: '#5a6c8c', fogC: '#c8d8e8', fog: [320, 0.5], amb: '#fff6e8', lift: '#28304a', rim: '#ffffff', rimA: 0.4, wind: 0.3, leaf: 0, mote: 0, bloom: 0.14, vig: 0.14 };
  const RV = {
    blue: { kind: 'plateau', zen: '#2c58a8', hor: '#dce8f4', sun: [-0.55, 0.5, 0.55], cl: 0.35, rdg: '#6a7aa0', rh: 1.5, ga: '#5a5856', gb: '#74726e', ra: '#827e78', rb: '#a09c94', rw: 7, pat: 1, keyK: 0.92, shC: '#56648c', amb: '#f4f4fa', rim: '#bcd0ff', rimA: 0.5, flag: '#2a4ac8', mote: 0.2 },
    silver: { kind: 'cave', zen: '#07070c', hor: '#0e0e16', cl: 0, rh: 0, ga: '#2a2830', gb: '#3a3842', ra: '#33313a', rb: '#45434e', rw: 5, pat: 2, keyC: '#b8c8e8', keyK: 0.5, shC: '#15151f', fogC: '#0a0a12', fog: [70, 0.9], amb: '#a8a8c4', lift: '#16121e', rim: '#d8e0ff', rimA: 0.6, beam: [-9, 30, -14, '#b8c8e8', 0.55], crys: '#c8283a', mote: 0.5, vig: 0.4, bloom: 0.2 },
    wally: { kind: 'cave', zen: '#0a0c0a', hor: '#141a14', cl: 0, rh: 0, ga: '#2c3028', gb: '#3e4438', ra: '#3a3e34', rb: '#50564a', rw: 5, pat: 2, keyC: '#e8f4c8', keyK: 0.75, shC: '#1a2018', fogC: '#28301e', fog: [90, 0.85], amb: '#c4d0b8', lift: '#141a12', rim: '#f0ffd0', rimA: 0.8, exit: [0.02, 0.05, '#f4ffd8'], mote: 0.8, vig: 0.34, bloom: 0.26 },
    barry: { kind: 'bridge', zen: '#3a5aa8', hor: '#ffd9a8', sun: [0.25, 0.16, -0.95], sunC: '#ffb060', sunK: 1, cl: 0.75, clL: '#ffd0a0', clD: '#7a6a8c', rdg: '#5a5878', hz: '#e8c0a0', rh: 1.3, ra: '#6a4c30', rb: '#8a6842', rw: 8.5, pat: 3, keyC: '#ffc890', keyK: 0.9, shC: '#5a587c', fogC: '#e0b89c', fog: [300, 0.5],
      amb: '#ffe8d0', lift: '#2a2440', rim: '#ffd8a0', rimA: 0.7, wind: 0.9, leaf: 1, bloom: 0.18 },
    hugh: { kind: 'road', zen: '#22386e', hor: '#e8907a', sun: [0.35, 0.05, -0.93], sunC: '#ff7a50', sunK: 0.8, cl: 0.6, clL: '#ff9a80', clD: '#4a4670', rdg: '#3a3a5c', hz: '#a8788a', rh: 0.5, ga: '#34482c', gb: '#4a6034', ra: '#6a5c4c', rb: '#84745e', keyC: '#ff9a70', keyK: 0.6, shC: '#3c4470', fogC: '#8a6c80', fog: [260, 0.6],
      amb: '#e4d0d8', lift: '#1e1c3c', rim: '#ff9a80', rimA: 0.6, tre: 1, city: 1, leaf: 0.6, vig: 0.22, bloom: 0.18 },
    cheren: { kind: 'road', zen: '#3068c0', hor: '#d8ecf8', sun: [-0.5, 0.6, 0.6], cl: 0.5, rh: 0.5, tre: 1, city: 1, leaf: 0.4, mote: 0.2 },
    bianca: { kind: 'road', zen: '#4a80c8', hor: '#f4ecd0', sun: [-0.6, 0.35, 0.4], sunC: '#fff0c0', cl: 0.45, clL: '#fffaf0', rdg: '#6a8a70', hz: '#e0e8c8', rh: 0.4, ga: '#48742e', gb: '#6c983c', ra: '#8a7c5a', rb: '#a89a74', rw: 3.2, keyC: '#fff0c8', keyK: 0.95, shC: '#5a7068', fogC: '#dce4c4', amb: '#fff8e4', rim: '#fff4c0', fl: 1, mill: 1, leaf: 0.5, mote: 0.4, bloom: 0.18 } };
  for (const k in RV) { const q = RV[k] = Object.assign({}, P0, RV[k]); for (const f in q) if (typeof q[f] === 'string' && q[f][0] === '#') q[f] = hex(q[f]); q.id = k; if (q.exit) q.exit = [q.exit[0], q.exit[1], hex(q.exit[2])]; if (q.beam) q.beam = q.beam.map(v => typeof v === 'string' ? hex(v) : v); }
  const keyOf = k => k === 'blue' ? 't:rival:0' : 't:' + k;
  const noShow = () => { try { const c = document.getElementById('bgc'); if (!c || c === noShow.c || typeof FX === 'undefined') return; noShow.c = c; const lv = FX.intensity; if (!lv) return; FX.show(null); FX.intensity = lv; c.getContext('2d').clearRect(0, 0, c.width, c.height); } catch (_) {} };
  /* asj (arenasjekken 15.12): kantlyset (dx > 0 lyser venstre kant) og skyggen følger sola. Står den bak og til høyre for motstanderen i bildet (Barry i solnedgangen,
     Hugh i skumringen), lyses høyre kant, og skyggen heller mot venstre (før: kantlys til venstre og skygge mot sola). I hulene står lyset (Silvers lyssjakt, utgangen
     hos Wally) oppe til venstre for motstanderen, som før. */
  const rimDx = d => (d[2] < 0 ? 256 + FPX * d[0] / -d[2] < AIM[0] : d[0] < 0) ? 1 : -1;
  const dress2 = (S, Q) => { const back = Q.sun[2] < 0 || Q.exit, dx = ASJ && Q.kind !== 'cave' ? rimDx(Q.sun) : 1;
    C.lightSet({ amb: hx(Q.amb), sat: 1, lift: hx(Q.lift), lights: [], rim: [{ col: hx(Q.rim), dx, dy: 1, a: Q.rimA }], me: { amb: hx(cmul(Q.amb, [1, 1, 1], 0.95)), lights: [], rim: [{ col: hx(Q.rim), dx, dy: 1, a: Q.rimA * 0.7 }] } });
    if (back && C.cur && C.cur.sp) C.monShadow(S.foe[0], S.foe[1] + 1, 1.6 * S.fk, { box: 1, ft: S.ft, len: 0.7, skew: -0.3 * dx, a: 0.36, col: hx(cmul(Q.shC, [1, 1, 1], 0.3)) });
    C.contact(S.foe[0], S.foe[1] + 2, 54 * S.fk, { a: 0.5, col: hx(cmul(Q.shC, [1, 1, 1], 0.3)), sy: 0.16 }); };
  const post2 = (P, Q) => { P.bloom = Q.bloom; P.bloomT = 0.7; P.vig = Q.vig; P.vigc = hx(cmul(Q.shC, [1, 1, 1], 0.25)); P.grain = 0.016; P.grade = { sat: 1.04, con: 1.03, exp: 1 }; };
  /* ---------- Reserven i 2D ---------- himmelen (eller hulas mørke), fjellene, bakken og veien inn mot forsvinningspunktet. */
  const scene2 = (Q, S) => { const g = C.g, YH = 150, VX = 256 + FPX * (RX + 5.4) / 400, cave = Q.kind === 'cave', lit = (a, k) => hx(cadd(cmul(a, Q.shC, 1.5), cmul(a, Q.keyC, 1), Q.keyK * (k == null ? 0.6 : k))); noShow();
    const gr = g.createLinearGradient(0, 0, 0, YH); gr.addColorStop(0, hx(Q.zen)); gr.addColorStop(1, hx(Q.hor)); g.fillStyle = gr; g.fillRect(0, 0, 512, YH + 2);
    if (!cave) { if (Q.sunK > 0) C.blob(256 + FPX * Q.sun[0] / -Q.sun[2], YH - 8, 150, hx(Q.sunC), 0.5, 1); for (let i = 0; i < 6; i++) { const x = ((rnd(i, 51) * 700 + S.t * (2 + 3 * rnd(i, 52)) * (0.5 + Q.wind)) % 700) - 90; C.blob(x, 40 + 70 * rnd(i, 53), 80 + 50 * rnd(i, 54), hx(Q.clL), 0.5 * Q.cl, 0, 0.24); }
      g.fillStyle = hx(cmix(Q.rdg, Q.hz, 0.6)); g.beginPath(); g.moveTo(-10, YH + 2); for (let x = -10; x <= 522; x += 8) g.lineTo(x, YH - (4 + 30 * Q.rh * C.fbm1(x * 0.008, 21, 3))); g.lineTo(522, YH + 2); g.closePath(); g.fill(); }
    else { if (Q.exit) C.blob(VX, YH - 6, 120, hx(Q.exit[2]), 0.8, 1, 0.8); g.fillStyle = lit(Q.ga, 0.15); for (const s of [0, 1]) { g.beginPath(); g.moveTo(s ? 512 : 0, 0); g.lineTo(s ? 512 : 0, 384); g.lineTo(VX + (s ? 60 : -60), YH + 10); g.lineTo(VX + (s ? 46 : -46), YH - 46); g.closePath(); g.fill(); } }
    const gg = g.createLinearGradient(0, YH, 0, 384); gg.addColorStop(0, lit(cmix(Q.ga, Q.fogC, 0.5), 0.4)); gg.addColorStop(1, lit(Q.gb, 0.7)); g.fillStyle = gg; g.fillRect(0, YH, 512, 384 - YH);
    g.fillStyle = lit(Q.rb, 0.7); g.beginPath(); g.moveTo(VX - 2, YH); g.lineTo(VX + 2, YH); g.lineTo(VX + Q.rw * 60, 384); g.lineTo(VX - Q.rw * 60, 384); g.closePath(); g.fill();
    dress2(S, Q); post2(C.P, Q); };
  for (const k in RV) { const Q = RV[k]; ARENA.def(keyOf(k), { yh: 150, use: [], pose: { cz: 1.1, k: 1, km: 1.9 }, scene: S => scene2(Q, S), ev: {} }); }
  if (!X || !X.arena || !X.fx || !K3 || !K3.shader) return;

  /* ================= Stedene i 3D ================= */
  const K = K3, CO = K.GLSL.COMMON;
  const VS_W = `varying vec3 vW, vN; void main(){ vec4 w = modelMatrix * vec4(position, 1.); vW = w.xyz; vN = normalize(mat3(modelMatrix) * normal); gl_Position = projectionMatrix * viewMatrix * w; }`;
  /* Himmelen: fargene, sola med skjær, drivende skyer, stjerner (uSk.z) og to fjellrygger. I hula (uSk.w = 1) er den berg, med lyset fra utgangen (uEx: retning, størrelse). */
  const FS_SKY = `varying vec3 vW; uniform sampler2D uTex; uniform vec3 uZen, uHor, uSunD, uSunC, uClL, uClD, uRdg, uHz, uExC; uniform vec4 uSk, uEx; uniform float uRh;
${CO}
void main(){ vec3 d = normalize(vW - cameraPosition); float el = asin(clamp(d.y, -1., 1.)), az = atan(d.x, -d.z), e = max(el, 0.); vec3 col = mix(uHor, uZen, pow(smoothstep(0., .4, e), .6));
  if (uSk.w > .5) { float n = texture2D(uTex, vec2(az * .6, el * 1.4)).r, n2 = texture2D(uTex, vec2(az * 2.1, el * 4.)).g; col = mix(uHor, uZen, n) * (.7 + .5 * n2);
    float ed = length(vec2((az - uEx.x) * .8, el - uEx.y)) / max(uEx.z, 1e-3), rim = uEx.w * (1. - smoothstep(.75 + .25 * n2, 1.05 + .25 * n2, ed)); col = mix(col, uExC, rim) + uExC * uEx.w * exp(-ed * 1.5) * .28; }
  else { float sa = max(dot(d, uSunD), 0.); col += uSunC * (pow(sa, 6.) * .28 + pow(sa, 70.) * .55); col = mix(col, uSunC, (1. - smoothstep(.9990, .9994, 1. - (1. - sa))) * 0.);
    float cu = az * 1.05 + uSk.y, n1 = texture2D(uTex, vec2(cu * .33, el * 2.1 + .13)).r, n2 = texture2D(uTex, vec2(cu * 1.07 + n1 * .21, el * 6.3 + uSk.y * .4)).g, n3 = texture2D(uTex, vec2(cu * 2.9, el * 14.)).b;
    float cl = smoothstep(.50, .72, n1 * .68 + n2 * .40 + (uSk.x - .5) * .5) * exp(-pow((el - .13) / .1, 2.)) * smoothstep(0., .03, el);
    col = mix(col, mix(uClD, uClL, clamp(.4 + 1.6 * (n2 - .5) + .5 * sa, 0., 1.)) * (.92 + .16 * n3), cl * .9);
    float h1 = (.012 + .07 * (texture2D(uTex, vec2(az * .5 + .2, .19)).r * .7 + texture2D(uTex, vec2(az * 1.6, .5)).g * .3 - .25)) * uRh, h2 = (.002 + .035 * (texture2D(uTex, vec2(az * .9 + .6, .7)).r - .3)) * uRh;
    col = mix(col, mix(uRdg, uHz, .7), 1. - smoothstep(h1 - .0012, h1 + .0012, el)); col = mix(col, mix(uRdg, uHz, .42), 1. - smoothstep(h2 - .0012, h2 + .0012, el));
    if (el < 0.) col = mix(uHz, uRdg * .8, 1. - exp(el * 14.)); }
  gl_FragColor = vec4(min(col, vec3(1.)), 1.); }`;
  /* Bakken: gress eller berg ved siden (uGa, uGb), og veien (uRa, uRb) i fire mønstre (uRd.z): 0 grus, 1 steinheller, 2 hulegulv, 3 planker på tvers. uRd = (midtlinja, halve bredden). */
  const FS_GND = `varying vec3 vW, vN; uniform sampler2D uTex; uniform vec3 uGa, uGb, uRa, uRb, uBmC; uniform vec4 uRd, uBm;
${CO}
void main(){ vec2 p = vW.xz; float n1 = texture2D(uTex, p * .03).r, n2 = texture2D(uTex, p * .11 + .3).g, n3 = texture2D(uTex, p * .41).b; vec3 alb = mix(uGa, uGb, n1 * .6 + .4 * n3) * (.85 + .3 * n2);
  float dx = abs(p.x - uRd.x) + (uRd.z < .5 ? (n2 - .5) * 1.6 : 0.), road = 1. - smoothstep(uRd.y - .25, uRd.y + .25, dx); vec3 rc = mix(uRa, uRb, n3 * .6 + .4 * n1);
  if (uRd.z > .5 && uRd.z < 1.5) { vec2 gq = p / 3.4, gf = fract(gq); float id = h21(floor(gq) + 2.), jd = min(min(gf.x, 1. - gf.x), min(gf.y, 1. - gf.y)); rc = mix(uRa, uRb, id) * (.86 + .28 * n3) * (1. - .55 * (1. - smoothstep(.015, .04, jd))); rc = mix(rc, uRb * 1.12, (1. - smoothstep(.12, .2, abs(dx - uRd.y + .9))) * .7); }
  else if (uRd.z > 2.5) { float gz = p.y / 1.15, gf = fract(gz), id = h21(vec2(floor(gz), 3.)); rc = mix(uRa, uRb, id) * (.8 + .4 * texture2D(uTex, vec2(p.x * .05, p.y * .9)).g) * (1. - .7 * (1. - smoothstep(.03, .09, min(gf, 1. - gf)))); }
  else if (uRd.z > 1.5) { road = 1.; rc = mix(uRa, uRb, smoothstep(.35, .7, n1)) * (.75 + .5 * n3); }
  alb = mix(alb, rc, road); vec3 N = normalize(vN); float pl = exp(-dot(p - uBm.xy, p - uBm.xy) / (uBm.z * uBm.z));
  vec3 col = alb * (uShC + uKeyC * (.4 + .6 * max(dot(N, uKey), 0.)) + uBmC * pl * uBm.w); gl_FragColor = vec4(mix(col, uFogC, fogK(vW)), 1.); }`;
  /* Stein, tre og mur (uMa, uMb): lys ovenfra, en kant mot lyset bak, og dis. uSw = hvor mye toppen svaier (poplene). */
  const VS_OBJ = `varying vec3 vW, vN; uniform float uSw, uTime; void main(){ vec3 p = position; vec4 w = modelMatrix * vec4(p, 1.); w.x += sin(uTime * 1.3 + w.z * .2 + w.x * .3) * uSw * max(w.y - 2., 0.) * .03; vW = w.xyz; vN = normalize(mat3(modelMatrix) * normal); gl_Position = projectionMatrix * viewMatrix * w; }`;
  const FS_OBJ = `varying vec3 vW, vN; uniform sampler2D uTex; uniform vec3 uMa, uMb;
${CO}
void main(){ vec3 N = normalize(vN); if (!gl_FrontFacing) N = -N; float n1 = texture2D(uTex, vW.xz * .13 + vW.y * .21).g, n2 = texture2D(uTex, vec2(vW.x + vW.z, vW.y * 1.7) * .31).b; vec3 alb = mix(uMa, uMb, n1) * (.82 + .36 * n2), V = normalize(cameraPosition - vW);
  float rim = pow(1. - max(dot(N, V), 0.), 3.) * max(dot(-V, uKey) * .6 + .4, 0.); vec3 col = alb * (uShC * (.8 + .3 * N.y) + uKeyC * max(dot(N, uKey), 0.) * 1.1) + alb * uKeyC * rim * uRimK; gl_FragColor = vec4(mix(col, uFogC, fogK(vW)), 1.); }`;
  /* Gresset (og blomstene på enga: uFl): tuster som går i vinden. */
  const VS_GRS = `attribute vec4 aP; attribute vec2 aQ; varying vec3 vW; varying vec2 vI; uniform vec4 uWd; uniform float uTime;
void main(){ float sd = aP.w, ya = sd * 6.2832, c = cos(ya), s = sin(ya); vec3 p = position; p.xz = mat2(c, -s, s, c) * p.xz * aQ.x; vec2 b = aP.xz; float h = position.y, wv = sin(dot(b, uWd.xy) * .21 - uTime * 1.7 + sin(b.y * .09 + uTime * .23) * 2.) * .5 + .5;
  vec2 bend = uWd.xy * uWd.z * (.3 + .9 * wv + .14 * sin(uTime * (1.4 + fract(sd * 3.)) + sd * 40.)); vec3 w = aP.xyz + p * vec3(1., aQ.y, 1.) + vec3(bend.x, -dot(bend, bend) * .3, bend.y) * h * h * aQ.y; vW = w; vI = vec2(h, sd); gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.); }`;
  const FS_GRS = `varying vec3 vW; varying vec2 vI; uniform vec3 uGa, uGb; uniform float uFl;
${CO}
void main(){ float h = vI.x, sd = vI.y; vec3 a0 = mix(uGa * .8, uGb * 1.25, h) * (.8 + .4 * fract(sd * 9.1)); float fw = step(1. - .16 * uFl, fract(sd * 5.7)) * smoothstep(.72, .9, h);
  a0 = mix(a0, fract(sd * 3.3) < .34 ? vec3(1., .86, .3) : fract(sd * 3.3) < .67 ? vec3(1., .98, .95) : vec3(.95, .5, .6), fw); vec3 col = a0 * (uShC * (.6 + .4 * h) + uKeyC * (.55 + .2 * h)); gl_FragColor = vec4(mix(col, uFogC, fogK(vW)), 1.); }`;
  /* Flagg og bannere: duk som bølger fra stanga. Lyssjakta i hula: som i hallene. */
  const VS_FLAG = `varying vec2 vQ; varying vec3 vW; uniform float uTime, uWv; void main(){ vQ = uv; vec3 p = position; float k = uv.x; p.z += sin(uTime * 3.1 * uWv - k * 5. + position.y) * .35 * k * uWv; p.y += sin(uTime * 2.3 * uWv - k * 4.) * .12 * k; vec4 w = modelMatrix * vec4(p, 1.); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`;
  const FS_FLAG = `varying vec2 vQ; varying vec3 vW; uniform vec3 uFc; uniform float uWv;
${CO}
void main(){ float fold = .78 + .22 * sin(vQ.x * 9. - uTime * 3.1 * uWv); vec3 col = mix(uFc, vec3(1.), step(.42, vQ.y) * step(vQ.y, .58) * .75) * fold * (uShC * 1.2 + uKeyC * .7); gl_FragColor = vec4(mix(col, uFogC, fogK(vW)), 1.); }`;
  const VS_BEAM = `varying vec2 vQ; uniform vec3 uA0, uB0; uniform vec2 uWd2; void main(){ vQ = uv; vec3 ax = mix(uA0, uB0, uv.y), side = normalize(cross(uB0 - uA0, cameraPosition - ax)); gl_Position = projectionMatrix * viewMatrix * vec4(ax + side * (uv.x - .5) * 2. * mix(uWd2.x, uWd2.y, uv.y), 1.); }`;
  const FS_BEAM = `varying vec2 vQ; uniform sampler2D uTex; uniform vec3 uBc; uniform float uA, uTime;
void main(){ float x = vQ.x * 2. - 1., n = texture2D(uTex, vec2(vQ.x * .7 + uTime * .004, vQ.y * .25 - uTime * .006)).r, s = texture2D(uTex, vec2(vQ.x * 3.1, vQ.y * .08 + .2)).g; gl_FragColor = vec4(uBc * pow(max(1. - x * x, 0.), 1.6) * (.45 + .55 * n) * (.6 + .4 * s) * smoothstep(0., .1, vQ.y) * (1. - smoothstep(.75, 1., vQ.y)) * uA, 0.); }`;

  const place3 = Q => ({ home: [0, 0, 0], foe: AIM, me: ME, models: [], edge: null, env: { rim: hx(Q.rim), glow: '#000000', fog: hx(Q.fogC), glowH: 1, ink: '#0c0c14' },
    cam: () => ({ fv: CAM.fv, cp: CAM.cp.slice(), kq: CAM.kq, tg: CAM.tg.slice() }),
    place(K_, T) { const S = { scene: new T.Scene(), figs: [], T }, F = S.fx = X.fx.kit(T, S), V3 = (x, y, z) => new T.Vector3(x, y, z), V4 = (x, y, z, w) => new T.Vector4(x, y, z, w), uv = K.uv, c3 = a => V3(a[0], a[1], a[2]);
      const add = (m, ro) => { m.frustumCulled = false; if (ro != null) m.renderOrder = ro; S.scene.add(m); return m; }, cave = Q.kind === 'cave', bridge = Q.kind === 'bridge', sd = (() => { const l = Math.hypot(Q.sun[0], Q.sun[1], Q.sun[2]); return Q.sun.map(v => v / l); })();
      const obj = (a, b, sw) => K.shader(VS_OBJ, FS_OBJ, { uTex: F.U.uTex, uMa: uv(c3(a)), uMb: uv(c3(b)), uSw: uv(sw || 0) }, { side: T.DoubleSide }), box = (m, w, h, d, x, y, z, ry, rz) => { const o = add(new T.Mesh(new T.BoxGeometry(w, h, d), m)); o.position.set(x, y, z); o.rotation.set(0, ry || 0, rz || 0); return o; };
      S.SU = { uTex: F.U.uTex, uZen: uv(c3(Q.zen)), uHor: uv(c3(Q.hor)), uSunD: uv(V3(sd[0], sd[1], sd[2])), uSunC: uv(c3(cmul(Q.sunC, [1, 1, 1], Q.sunK))), uClL: uv(c3(Q.clL)), uClD: uv(c3(Q.clD)), uRdg: uv(c3(Q.rdg)), uHz: uv(c3(Q.hz)), uExC: uv(c3(Q.exit ? Q.exit[2] : [0, 0, 0])),
        uSk: uv(V4(Q.cl, 0, Q.star, cave ? 1 : 0)), uEx: uv(V4(Q.exit ? Q.exit[0] : 0, 0.012, Q.exit ? Q.exit[1] : 1, Q.exit ? 1 : 0)), uRh: uv(Q.rh) };
      S.sky = add(new T.Mesh(new T.SphereGeometry(800, 40, 24), K.shader(VS_W, FS_SKY, S.SU, { side: T.BackSide, depthTest: false, depthWrite: false })), -10);
      /* bakken og veien (brua er bare dekket) */
      const bm = Q.beam || [0, 0, 0, [0, 0, 0], 0], GU = { uTex: F.U.uTex, uGa: uv(c3(Q.ga)), uGb: uv(c3(Q.gb)), uRa: uv(c3(Q.ra)), uRb: uv(c3(Q.rb)), uRd: uv(V4(RX, Q.rw, Q.pat, 0)), uBm: uv(V4(RX + 1, 6, 9, Q.beam ? bm[4] * 1.6 : Q.exit ? 0.5 : 0)), uBmC: uv(c3(Q.beam ? bm[3] : Q.exit ? Q.exit[2] : [0, 0, 0])) };
      S.gnd = add(new T.Mesh(new T.PlaneGeometry(bridge ? Q.rw * 2 : 900, 900).rotateX(-PI / 2), K.shader(VS_W, FS_GND, GU))); S.gnd.position.set(bridge ? RX : 0, 0, -380);
      const stone = obj([0.34, 0.33, 0.35], [0.56, 0.54, 0.52]), wood = obj([0.26, 0.17, 0.1], [0.42, 0.29, 0.17]);
      if (Q.kind === 'plateau') { /* ligabygningen i enden av veien: trapper, søyler, gavl og kuppel, og flagg på stenger langs veien (aldri bak motstanderen) */
        const lg = obj([0.5, 0.5, 0.54], [0.8, 0.79, 0.76]), bz = -150; for (let i = 0; i < 4; i++) box(lg, 74 - i * 7, 1.6, 26 - i * 4, RX, 0.8 + i * 1.6, bz + 16 - i * 2);
        for (let i = 0; i < 8; i++) { const m = add(new T.Mesh(new T.CylinderGeometry(1.5, 1.7, 20, 10), lg)); m.position.set(RX - 24.5 + i * 7, 16.4, bz + 6); } box(lg, 58, 3, 12, RX, 28, bz + 4); box(lg, 44, 20, 9, RX, 16.4, bz - 2);
        const ped = add(new T.Mesh(new T.CylinderGeometry(0.1, 30, 9, 3, 1), lg)); ped.scale.set(1, 1, 0.3); ped.rotation.y = PI / 6; ped.position.set(RX, 34, bz + 4); const dome = add(new T.Mesh(new T.SphereGeometry(13, 20, 12, 0, TAU, 0, PI / 2), obj([0.3, 0.38, 0.6], [0.5, 0.6, 0.85]))); dome.position.set(RX, 30, bz - 6);
        const fm = K.shader(VS_FLAG, FS_FLAG, { uFc: uv(c3(Q.flag)), uWv: uv(1) }, { side: T.DoubleSide }); for (const [dx, z] of [[-9.5, -14], [-9.5, -44], [-9.5, -80], [9.5, -64], [9.5, -104]]) { const m = add(new T.Mesh(new T.CylinderGeometry(0.16, 0.2, 15, 6), stone)); m.position.set(RX + dx, 7.5, z); const f = add(new T.Mesh(new T.PlaneGeometry(5.2, 3, 8, 2).translate(2.6, 0, 0), fm)); f.position.set(RX + dx, 13.2, z); }
        for (let i = 0; i < 12; i++) for (const s of [-1, 1]) { if (s > 0 && i < 3) continue; box(stone, 1, 1.5, 1, RX + s * (Q.rw + 0.9), 0.75, 8 - i * 12); } }
      if (cave) { /* hula: to bergvegger som møtes innover, tak med dryppstein, og steiner langs veggene */
        const rock = obj(Q.ga, Q.gb), wall = (s) => { const g = new T.PlaneGeometry(260, 70, 40, 12), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), q = Math.round(x * 0.23) * 7 + Math.round(y * 0.31) * 13; p.setZ(i, (rnd(q, 3) - 0.5) * 5 + 3 * sin(x * 0.09 + s) + (y < -20 ? (-20 - y) * 0.5 : 0)); } g.computeVertexNormals(); const m = add(new T.Mesh(g, rock)); m.position.set(RX + s * 44, 28, -90); m.rotation.y = s * (PI / 2 - 0.36); };
        wall(-1); wall(1); const cg = new T.PlaneGeometry(200, 260, 24, 30), cp = cg.attributes.position; for (let i = 0; i < cp.count; i++) cp.setZ(i, (rnd(i, 9) - 0.5) * 6); cg.computeVertexNormals(); const ce = add(new T.Mesh(cg, rock)); ce.rotation.x = PI / 2; ce.position.set(RX, 34, -100);
        for (let i = 0; i < 26; i++) { const x = RX + (rnd(i, 21) - 0.5) * 70, z = -10 - rnd(i, 22) * 150, h = 4 + 12 * rnd(i, 23) * rnd(i, 24), m = add(new T.Mesh(new T.ConeGeometry(0.8 + h * 0.12, h, 7), rock)); m.rotation.x = PI; m.position.set(x, 34 - h / 2, z); }
        for (let i = 0; i < 14; i++) { const s = i % 2 ? 1 : -1, z = 4 - i * 9 - rnd(i, 31) * 5, x = RX + s * (15 + rnd(i, 32) * 10 + max(0, -z) * 0.08), r = 1.5 + 2.4 * rnd(i, 33); if (s > 0 && z > -26 && x < 16) continue; const m = add(K.boulder(r, 40 + i, { d: 1, j: 0.3, sy: 0.75 + 0.8 * rnd(i, 34), mat: rock })); m.position.set(x, r * 0.3, z); }
        if (Q.beam) { S.beam = add(new T.Mesh(new T.PlaneGeometry(1, 1), K.shader(VS_BEAM, FS_BEAM, { uTex: F.U.uTex, uBc: uv(c3(bm[3])), uA: uv(bm[4]), uA0: uv(V3(bm[0], bm[1], bm[2])), uB0: uv(V3(RX + 1, -0.5, 6)), uWd2: uv(new T.Vector2(3.4, 8)) }, Object.assign(K.blend.add(), { side: T.DoubleSide, depthTest: true }))), 6); }
        if (Q.crys) { const km = F.krystall({ a: hx(cmul(Q.crys, [1, 1, 1], 0.3)), b: hx(cmul(Q.crys, [1, 1, 1], 0.8)), inni: hx(cmix(Q.crys, [1, 1, 1], 0.4)), lys: 0.5, glimt: 1 }); for (const [xs, D, h, tz] of [[214, 38, 4.2, 0.3], [226, 44, 2.8, -0.4], [244, 56, 3.4, 0.2], [478, 36, 3.8, -0.3], [466, 44, 2.4, 0.4]]) { const p = at(xs, D), m = add(new T.Mesh(F.krystallform(h, 0.7, 3 + xs), km)); m.position.set(p[0], -0.2, p[1]); m.rotation.set(0.2, xs, tz); } } }
      if (bridge) { /* brua: stolper og tau på begge sider innover, og bærebjelker under kanten */
        for (let i = 0; i < 16; i++) for (const s of [-1, 1]) { const z = 26 - i * 9; if (s > 0 && i < 3) continue; box(wood, 0.6, 5.2, 0.6, RX + s * (Q.rw - 0.3), 2.6, z); }
        for (const s of [-1, 1]) for (const y of [4.6, 2.5]) { const m = box(wood, 0.16, 0.16, 400, RX + s * (Q.rw - 0.3), y, -170); if (s > 0) { m.scale.z = 0.94; m.position.z = -182; } } box(wood, 0.5, 0.6, 400, RX - Q.rw, -0.2, -170); box(wood, 0.5, 0.6, 400, RX + Q.rw, -0.2, -170); }
      if (Q.kind === 'road') { /* veien: popler på begge sider (ingen bak motstanderen), byen eller vindmølla langt borte, gjerdestolper */
        if (Q.tre) { const lm = obj(cmul(Q.ga, [1, 1, 1], 0.7), cmul(Q.gb, [1, 1, 1], 1.1), 1); for (let i = 0; i < 9; i++) for (const s of [-1, 1]) { const z = -6 - i * 17 - rnd(i * 2 + s, 3) * 5, x = RX + s * (Q.rw + 5.5 + rnd(i + s, 4) * 2); if (s > 0 && z > -42) continue; const h = 17 + 7 * rnd(i * 3 + s, 5); box(wood, 0.8, h * 0.4, 0.8, x, h * 0.2, z); const m = add(K.boulder(2.6, 60 + i * 2 + s, { d: 2, j: 0.18, sy: h / 5.4, mat: lm })); m.position.set(x, h * 0.62, z); } }
        if (Q.city) { const cm = obj([0.3, 0.34, 0.46], [0.5, 0.56, 0.7]); for (let i = 0; i < 16; i++) { const x = -150 + i * 17 + rnd(i, 41) * 8, h = 22 + 60 * rnd(i, 42) * rnd(i, 43); if (abs(x - 40) < 26) continue; box(cm, 9 + 8 * rnd(i, 44), h, 10, x, h / 2 - 4, -420 - rnd(i, 45) * 40); } }
        if (Q.mill) { const mm = obj([0.7, 0.66, 0.58], [0.92, 0.9, 0.84]), p = at(244, 260), tw = add(new T.Mesh(new T.CylinderGeometry(3.2, 5.4, 26, 10), mm)); tw.position.set(p[0], 13, p[1]); const cap = add(new T.Mesh(new T.ConeGeometry(4.4, 6, 10), obj([0.4, 0.22, 0.16], [0.6, 0.34, 0.24]))); cap.position.set(p[0], 29, p[1]);
          S.mill = new T.Group(); S.mill.position.set(p[0], 25, p[1] + 5.6); for (let i = 0; i < 4; i++) { const b = new T.Mesh(new T.BoxGeometry(2.6, 17, 0.3), wood); b.position.y = 8.5; const g = new T.Group(); g.add(b); g.rotation.z = i * PI / 2; S.mill.add(g); b.frustumCulled = false; } S.scene.add(S.mill); }
        for (let i = 0; i < 10; i++) { if (i < 3) box(wood, 0.5, 2.2, 0.5, RX - Q.rw - 1.6, 1.1, 10 - i * 8); else if (i % 2) box(wood, 0.5, 2.2, 0.5, RX + Q.rw + 1.6, 1.1, 10 - i * 8); } }
      if (!cave && !bridge && Q.kind !== 'plateau') { /* gresset langs veien */
        const P = [], blade = (a, lean, hh) => { const c = cos(a), s2 = sin(a), q = [[-0.07, 0], [0.07, 0], [-0.05, 0.5 * hh], [0.05, 0.5 * hh], [0, hh]].map(v => [c * v[0] + s2 * lean * v[1] * v[1], v[1], -s2 * v[0] + c * lean * v[1] * v[1]]); for (const tr of [[0, 1, 2], [2, 1, 3], [2, 3, 4]]) for (const i of tr) P.push(q[i][0], q[i][1], q[i][2]); };
        blade(0, 0.12, 1); blade(2.1, 0.2, 0.82); blade(4.2, 0.16, 0.92); const g = new T.InstancedBufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array(P), 3)); const A = [], Qq = []; let n = 0;
        for (let D = 5; D < 170 && n < 5200; D += 0.62 * (1 + D / 34)) { const wd = 0.6 * (1 + D / 40), x1 = 10 + D * 0.56; for (let xs = -x1 + rnd(n, 1) * wd; xs < x1 && n < 5200; xs += wd * (0.7 + 0.6 * rnd(n, 2)), n++) { const x = CAM.cp[0] + xs, z = CAM.cp[2] - D + (rnd(n, 4) - 0.5); if (abs(x - RX) < Q.rw + 0.6 + rnd(n, 7)) continue; A.push(x, -0.05, z, rnd(n, 6)); Qq.push(0.8 + D / 36, (0.5 + 0.6 * rnd(n, 5)) * (1 + D / 140)); } }
        g.setAttribute('aP', new T.InstancedBufferAttribute(new Float32Array(A), 4)); g.setAttribute('aQ', new T.InstancedBufferAttribute(new Float32Array(Qq), 2)); g.instanceCount = A.length / 4; S.WD = uv(V4(0.95, 0.3, Q.wind, 0)); add(new T.Mesh(g, K.shader(VS_GRS, FS_GRS, { uGa: GU.uGa, uGb: GU.uGb, uWd: S.WD, uFl: uv(Q.fl || 0) }, { side: T.DoubleSide }))); }
      if (Q.leaf > 0.05) S.leaves = F.korn('blader', { n: Math.round(34 * Q.leaf), seed: 3, kilde: { p: [-40, 6, -6], r: [6, 6, 30], form: 'boks' }, fart: { dir: [1, 0.06, 0.15], v: [4 + 8 * Q.wind, 9 + 14 * Q.wind], spre: 0.35 }, liv: [6, 11], str: [0.1, 0.22], g: 0.45, gulv: bridge ? -40 : 0.05, farger: Q.fl ? ['#ffffff', '#ffd0e0', '#f090b0', '#804058'] : ['#e8c070', '#b07a2c', '#7a4a20', '#2c1808'], vind: [2.6 + 8 * Q.wind, 0, 0.7], t0: -40 });
      if (Q.mote > 0.05) S.motes = F.korn('stov', { n: 80, seed: 7, kilde: { p: [RX + 1, 4.5, 2], r: [14, 4.5, 18], form: 'boks' }, str: [0.03, 0.07], farger: ['#ffffff', hx(Q.keyC), hx(cmul(Q.keyC, [1, 1, 1], 0.6)), '#3a3632'], a: 0.5 * Q.mote, lys: 0.5, glo: 0.5, t0: -30 });
      if (cave) S.mist = F.teppe({ y: 0, hoyde: 2.6, farge: hx(cmix(Q.gb, Q.keyC, 0.5)), skygge: hx(Q.ga), a: 0.018, vind: [0.2, 0.08], frekv: 0.03, hull: 0.44, topp: 1, langt: 70 });
      return S; },
    dress(S, K_, T, fig, m) { S.mp = [m.x, m.z]; },
    state(S, t, o, st) { const F = S.fx, U = K.U(), T2 = max(0, t - 100), set3 = (u, a, k) => u.value.set(a[0] * (k == null ? 1 : k), a[1] * (k == null ? 1 : k), a[2] * (k == null ? 1 : k)), cave = Q.kind === 'cave'; noShow(); F.bilde(t); K.far(2000); S.sky.position.set(CAM.cp[0], CAM.cp[1], CAM.cp[2]);
      const l = Math.hypot(Q.sun[0], Q.sun[1], Q.sun[2]), kd = cave ? (Q.exit ? [0.02, 0.35, -0.94] : [-0.4, 0.9, -0.15]) : Q.sun.map(v => v / l); U.uKey.value.set(kd[0], max(kd[1], 0.12), kd[2]).normalize(); set3(U.uKeyC, Q.keyC, Q.keyK); set3(U.uShC, Q.shC); U.uRim.value.set(kd[0], 0.2, kd[2]).normalize(); U.uRimK.value = kd[2] < 0 ? 1.1 : 0.3; U.uGlow.value = 0;
      U.uFog.value.set(Q.fog[0], Q.fog[0] * 4, Q.fog[1]); set3(U.uFogC, Q.fogC); S.SU.uSk.value.y = t * 0.0016 * (1 + 4 * Q.wind);
      if (S.WD) S.WD.value.z = Q.wind * (0.7 + 0.6 * (0.5 + 0.5 * sin(t * 0.43) * sin(t * 0.17 + 1))); if (S.mill) S.mill.rotation.z = -T2 * 0.35; if (S.beam) S.beam.material.uniforms.uA.value = Q.beam[4] * (0.9 + 0.1 * sin(T2 * 0.31));
      F.lys(0, cave && Q.beam ? [Q.beam[0], Q.beam[1], Q.beam[2]] : [CAM.cp[0] + kd[0] * 300, 20 + kd[1] * 300, CAM.cp[2] + kd[2] * 300], hx(Q.keyC), cave ? 60 : 500, cave ? 1.6 : 1.2); },
    scene(As, S3, sn, q) { dress2(As, Q); post2(q.P, Q); if (Q.exit) q.P.rays = { x: 256 + FPX * Math.tan(Q.exit[0]), y: 150 - 6, a: 0.3, len: 0.8 }; } });
  for (const k in RV) X.arena(keyOf(k), place3(RV[k]));
})();
