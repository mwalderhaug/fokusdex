'use strict';
/* Fokusdex – Spear Pillar i 3D: stedet Dialga (483) og Palkia (484) deler (steg 4.7, Fable 8.12). Fila hentes av G3C.load foran artens egen fil (G3C.DEPS i raid3c.js).
   Stedet er NØYTRALT: stein, trapper, et alter og to rader knekte søyler på en fjelltopp. Været, himmelen, lyset og artens motiv legges utenpå som lag av arten selv:
     X.sp.place(T, o)  → P   steinen: P.group (legges i scenen), P.u (de felles uniformene), P.cols (søylene), P.drum(i, …) (flytter en trommel: toppene kan slås løs)
     X.sp.sky(T, o)    → m   himmelen (en kuppel som følger kameraet): nattskyer som driver på verdens klokke, et lysere bånd ved horisonten og takkete fjell
     X.sp.snow(T, o)   → m   snøen: fnugg i en boks rundt kameraet, drevet av verdens klokke (uW), med striper i fart, en front som blåser dem ut (uBl) og et sug (uSuck)
   1 enhet = 1 m. Alteret er en plattform med toppen i y = 0 og midten i origo; forsiden vender mot +z, der trappa (12 trinn à 0,25 m) går ned til skipet (y = −3).
   Søylene står i to rader på x = ±13 (15 m høye når de er hele, tromler på 2,4 m). Bak alteret (−z) er det åpent: himmel og fjell.
   LYSET: P.u.uAmbC (himmellyset ovenfra), P.u.uKyC (retningslyset, retningen er motorens uKey), og ETT punktlys, P.u.uDia (xyz og styrke), uDiaC og uDiaR:
   artens eget lys (Dialgas diamant, Palkias perler). Alt står i artens farge uten at stedet har noen egen farge: Palkia gir uDiaC rosa.
   VERDENS KLOKKE: P.u.uW er tiden alt vær går på (skyene, snøen). Arten setter den selv for hvert bilde, så tiden kan gå i rykk, stå stille eller spoles.
   RUNDE 2 (8.12, bare tillegg som er av til arten slår dem på): P.u.uRg (tre ringer av artens lys som vandrer i gulvet og snøen), P.block (flytter en blokk), C.cap og C.ab
   (kapitelets skive og plate på de hele søylene), og i himmelen uIr (en åpning i skydekket rundt senit) og uSt (stjerner med spor rundt himmelpolen uPole). */
(() => {
  if (typeof G3C === 'undefined' || typeof G3D === 'undefined' || !G3D.K) return;
  const X = G3C, K = G3D.K, { sin, cos, PI, TAU, abs, max, min, floor, c01, mix, rnd } = K, CO = K.GLSL.COMMON, uv = K.uv, u3 = K.u3;
  const SP = X.sp = { AX: 13, NAVE: -3, DH: 2.4, DR: 1.12, PX: 16, PZ0: -18, PZ1: 9, SW: 10, STEP: [12, 0.25, 0.45] };   /* målene: søyleradenes x, skipets høyde, trommelens høyde og radius, alteret, trappa */
  /* Søylene: [x-side, z, høyde i tromler (6,25 = hel, med kapitel)]. De to første parene står på alteret (foten i y = 0), resten i skipet. */
  SP.COLS = [[-1, -12, 6.25], [1, -12, 4], [-1, -2, 3], [1, -2, 6.25], [-1, 20, 4.6], [1, 20, 2], [-1, 30, 6.25], [1, 30, 5], [-1, 40, 2], [1, 40, 6.25], [-1, 50, 4], [1, 50, 1], [-1, 60, 6.25], [1, 60, 3], [-1, 70, 1], [1, 70, 6.25], [-1, 80, 5], [1, 80, 4], [-1, 92, 3], [1, 92, 2]];

  const VS = `varying vec3 vW, vN, vP;
void main(){ vec4 p = vec4(position, 1.); vec3 n = normal;
#ifdef USE_INSTANCING
  p = instanceMatrix * p; n = mat3(instanceMatrix) * n;
#endif
  vP = position; vN = normalize(mat3(modelMatrix) * n); vec4 w = modelMatrix * p; vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`;
  /* Steinen. uKind: 0 = gulv og trinn (heller med fuger og sprekker, snø i fugene og i flak), 1 = søyleskaft (riller, skjøter, rim på vindsiden), 2 = blokker. */
  const FS = `varying vec3 vW, vN, vP; uniform vec4 uDia; uniform vec3 uDiaC, uAmbC, uKyC, uStA, uStB, uSnC, uSnD; uniform float uDiaR, uSnow, uKind, uRgW; uniform vec4 uJt; uniform vec4 uRg[3]; uniform vec4 uFt[4];
${CO}
void main(){ vec3 N = normalize(vN); if (!gl_FrontFacing) N = -N;
  float n1 = vn3(vW * .23 + 3.), n2 = vn3(vW * 1.3 + 11.), n3 = vn3(vW * 5.1), tone = clamp(.5 + .7 * (n1 - .5) + .45 * (n2 - .5) + .25 * (n3 - .5), 0., 1.), dk = 0., sn = 0., jm = 0.;
  if (uKind < .5) { vec2 q = vW.xz / vec2(3.2, 2.4); q.x += .5 * mod(floor(q.y), 2.); vec2 f = abs(fract(q) - .5); float jd = min((.5 - f.x) * 3.2, (.5 - f.y) * 2.4), joint = 1. - smoothstep(.02, .08, jd);
    vec3 v = voro(vW.xz * .21 + 7.); float ck = (1. - smoothstep(.012, .05, v.y - v.x)) * step(.45, vn(vW.xz * .06 + 2.));
    tone += (h21(floor(q)) - .5) * .3; dk = max(joint * .8, ck * .7); jm = max(joint, ck * .8) * step(.5, N.y);
    if (N.y > .5) { float sp = vn(vW.xz * .085 + 5.) * .62 + vn(vW.xz * .33 + 1.) * .28 + n3 * .1; sn = smoothstep(1.02 - uSnow, 1.1 - uSnow, sp + joint * .34 + ck * .3); dk *= 1. - sn; }
    else { dk = max(dk, 1. - smoothstep(.0, .05, abs(fract(vW.y / .25 + .5) - .5) * .25)) * .6; } }
  else if (uKind < 1.5) { float a = atan(vP.z, vP.x), side = 1. - smoothstep(.4, .7, abs(N.y)); dk = side * (.62 * pow(.5 - .5 * cos(a * 20.), 3.) + .8 * smoothstep(.44, .5, abs(vP.y)) + .3 * smoothstep(.55, .8, vn(vec2(a * 5., vW.y * .22))));
    sn = side * smoothstep(.62, .95, dot(N, uSnD) + (n2 - .5) * .7 + (uSnow - .5) * .5); }
  else { dk = .35 * smoothstep(.6, .85, vn3(vW * vec3(.9, 2.6, .9) + 4.)); }
  if (uKind > .5) sn = max(sn, smoothstep(.55, .85, N.y + (n2 - .5) * .45 + (uSnow - .5) * .3));
  vec3 alb = mix(uStA, uStB, tone) * (1. - .6 * dk); alb = mix(alb, uSnC * (.8 + .2 * n3), sn);
  vec3 L = uDia.xyz - vW; float dl = length(L), pl = max(dot(N, L / dl) * .8 + .2, 0.) * uDia.w / (1. + dl * dl / (uDiaR * uDiaR));
  vec3 col = alb * (uAmbC * (.4 + .6 * (N.y * .5 + .5)) + uKyC * max(dot(N, uKey), 0.)) + alb * uDiaC * pl;
  if (uJt.w > 0. && jm > 0.) { float jr = length(vW.xz - uJt.xy), jf = 1. - smoothstep(uJt.z - 5., uJt.z, jr); col += uDiaC * jm * jf * uJt.w * (.55 + .45 * sin(jr * .9 - uTime * 3.)) * (1. - .6 * sn); }
  for (int i = 0; i < 4; i++) { if (uFt[i].w > 0.) { vec2 fd = (vW.xz - uFt[i].xy) / uFt[i].z; col *= 1. - uFt[i].w * exp(-dot(fd, fd)) * step(.5, N.y); } }   /* skyggen under det som står (uFt: xz, radius, styrke) */
  for (int i = 0; i < 3; i++) { if (uRg[i].w > 0.) { float rd = abs(length(vW.xz - uRg[i].xy) - uRg[i].z), bn = exp(-rd * rd / (uRgW * uRgW)); col += uDiaC * bn * uRg[i].w * (jm * step(.5, N.y) + .09 * step(.5, N.y) + .035) * (1. - .5 * sn); } }
  gl_FragColor = vec4(mix(col, uFogC, fogK(vW)), 1.); }`;

  /* ---------- Steinen ---------- o = { snow (0–1: hvor mye snø som ligger), stA, stB (steinens to toner), snC (snøens farge) } */
  SP.place = (T, o) => { o = o || {}; const G = new T.Group(), M4 = new T.Matrix4(), Q = new T.Quaternion(), E = new T.Euler(), V = (x, y, z) => new T.Vector3(x, y, z);
    const u = { uDia: uv(new T.Vector4(0, 5, 0, 0)), uDiaC: uv(u3(o.dia || '#4aa8ff')), uDiaR: uv(o.diaR || 16), uAmbC: uv(u3('#20283a')), uKyC: uv(u3('#000000')), uStA: uv(u3(o.stA || '#3c3d44')), uStB: uv(u3(o.stB || '#6e7078')), uSnC: uv(u3(o.snC || '#c8d4e8')),
      uSnD: uv(new T.Vector3(0.55, 0.25, -0.8).normalize()), uSnow: uv(o.snow == null ? 0.55 : o.snow), uW: uv(0), uJt: uv(new T.Vector4(0, 0, 0, 0)),
      uFt: uv([new T.Vector4(), new T.Vector4(), new T.Vector4(), new T.Vector4()]),
      uRg: uv([new T.Vector4(), new T.Vector4(), new T.Vector4()]), uRgW: uv(1.6) };   /* uFt (runde 2): mørket under føttene til den som står på gulvet. uRg (runde 2): tre ringer av artens lys som vandrer i gulvet og snøen (xz sentrum, radius, styrke; styrke 0 = av), uRgW bredden */   /* uJt: artens lys i gulvets fuger og sprekker (xz sentrum, radius, styrke) */
    const GL = o.gl ? o.gl(VS, FS) : [VS, FS], mat = k => K.shader(GL[0], GL[1], Object.assign({ uKind: uv(k) }, u, o.un || {}), o.mo), mF = mat(0), mC = mat(1), mB = mat(2);   /* o.gl, o.un, o.mo (Palkia runde 2): arten kan legge til i skyggerne */
    const inst = (geo, m, L) => { const im = new T.InstancedMesh(geo, m, L.length); L.forEach((q, i) => { im.setMatrixAt(i, M4.compose(V(q.p[0], q.p[1], q.p[2]), Q.setFromEuler(E.set(q.r ? q.r[0] : 0, q.r ? q.r[1] : 0, q.r ? q.r[2] : 0)), V(q.s[0], q.s[1], q.s[2]))); }); im.frustumCulled = false; im.instanceMatrix.needsUpdate = true; G.add(im); return im; };
    const box = new T.BoxGeometry(1, 1, 1), cyl = new T.CylinderGeometry(1, 1, 1, 20, 1), FL = [], BL = [], DL = [], TL = [];
    /* skipet og alteret: store flater med gulvets heller (FL), og trappa (12 trinn) med vanger */
    const { AX, NAVE, DH, DR, PX, PZ0, PZ1, SW } = SP, [sn, sh, sd] = SP.STEP;
    FL.push({ p: [0, NAVE - 2, 30], s: [520, 4, 520] }, { p: [0, NAVE / 2 - 0.5, (PZ0 + PZ1) / 2], s: [PX * 2, -NAVE + 1, PZ1 - PZ0] });
    for (let i = 0; i < sn - 1; i++) { const top = -sh * (i + 1), h = top - NAVE + 0.5; FL.push({ p: [0, top - h / 2, PZ1 + sd * (i + 0.5)], s: [SW * 2, h, sd] }); }
    for (const sx of [-1, 1]) { BL.push({ p: [sx * (SW + 1.1), -0.9, PZ1 + sn * sd / 2], s: [2.2, 4.2, sn * sd + 0.8] }, { p: [sx * (SW + 1.1), 0.75, PZ1 + 0.9], s: [2.6, 1.5, 2.6] }); }
    /* en lav, knekt brystning bak på alteret, med en åpning i midten (bak den som står der, er det bare himmel) */
    for (const sx of [-1, 1]) for (let i = 0; i < 3; i++) BL.push({ p: [sx * (6.5 + i * 3.4), 0.5 + 0.35 * rnd(i, sx + 3), PZ0 + 0.9], s: [3.2, 1 + 0.7 * rnd(i, sx + 3), 1.3], r: [0, 0.03 * (rnd(i, 7) - 0.5), 0.02 * (rnd(i, 9) - 0.5)] });
    /* søylene: plint, vulst, tromler, en knekt topp eller et kapitel */
    const cols = SP.COLS.map((c, ci) => { const x = c[0] * AX, z = c[1], y0 = z < PZ1 ? 0 : NAVE, n = floor(c[2]), whole = c[2] > 6, C = { x, z, y0, n, whole, d: [], top: y0 + 1.2 + n * DH };
      BL.push({ p: [x, y0 + 0.4, z], s: [3.3, 0.8, 3.3], r: [0, 0.04 * (rnd(ci, 3) - 0.5), 0] }); DL.push({ p: [x, y0 + 1.0, z], s: [DR * 1.22, 0.4, DR * 1.22] });
      for (let k = 0; k < n; k++) { const tp = 1 - 0.018 * k, yaw = rnd(ci * 9 + k, 5) * TAU, lean = k === n - 1 && !whole ? 0.012 : 0.004; C.d.push(DL.length);
        DL.push({ p: [x + 0.03 * (rnd(ci * 7 + k, 1) - 0.5), y0 + 1.2 + DH * (k + 0.5), z + 0.03 * (rnd(ci * 7 + k, 2) - 0.5)], s: [DR * tp, DH, DR * tp], r: [lean * (rnd(ci + k, 4) - 0.5) * 6, yaw, lean * (rnd(ci + k, 6) - 0.5) * 6], col: ci, k }); }
      if (whole) { C.cap = DL.length; DL.push({ p: [x, C.top + 0.25, z], s: [DR * 1.25, 0.5, DR * 1.25] }); C.ab = BL.length; BL.push({ p: [x, C.top + 0.85, z], s: [3.1, 0.7, 3.1] }); }   /* C.cap, C.ab: kapitelets skive (DL) og plate (BL) */
      else { C.t = TL.length; TL.push({ p: [x, C.top, z], s: [DR * (1 - 0.018 * n), 0.9 + 0.9 * rnd(ci, 8), DR * (1 - 0.018 * n)], r: [0, rnd(ci, 12) * TAU, 0] }); }
      return C; });
    /* tromler og blokker som har falt, halvt nede i snøen */
    const NF = 16; for (let i = 0; i < NF; i++) { const sx = rnd(i, 21) < 0.5 ? -1 : 1, z = 14 + 86 * rnd(i, 22) - (i < 3 ? 20 : 0), x = sx * (AX + (rnd(i, 23) - 0.35) * 9), y0 = z < PZ1 ? 0 : NAVE;
      DL.push({ p: [x, y0 + DR * 0.62, z], s: [DR * 0.97, DH * (0.6 + 0.4 * rnd(i, 24)), DR * 0.97], r: [PI / 2 + 0.2 * (rnd(i, 25) - 0.5), rnd(i, 26) * TAU, 0.18 * (rnd(i, 27) - 0.5)] }); }
    for (let i = 0; i < 70; i++) { const a = rnd(i, 31) * TAU, r = 6 + 60 * rnd(i, 32), x = cos(a) * r * 0.5 + (rnd(i, 33) < 0.5 ? -1 : 1) * AX * (0.7 + 0.5 * rnd(i, 34)), z = 10 + 90 * rnd(i, 35), s = 0.25 + 0.8 * rnd(i, 36) * rnd(i, 37);
      BL.push({ p: [x, (z < PZ1 ? 0 : NAVE) + s * 0.3, z], s: [s * (0.8 + 0.6 * rnd(i, 38)), s * 0.7, s * (0.8 + 0.6 * rnd(i, 39))], r: [rnd(i, 40) * 0.6, rnd(i, 41) * TAU, rnd(i, 42) * 0.6] }); }
    /* den knekte toppen: en trommel med takkete, skrå bruddflate */
    const brk = new T.CylinderGeometry(1, 1, 1, 20, 3); { const p = brk.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), a = Math.atan2(z, x); if (y > -0.4) p.setY(i, y * 0.3 + 0.55 * (0.5 + 0.5 * sin(a * 2 + 1)) * (y > 0.1 ? 1 : 0.5) + 0.3 * rnd(Math.round(a * 9), Math.round(y * 5)) - 0.5); else p.setY(i, -0.5); } brk.translate(0, 0.5, 0); brk.computeVertexNormals(); }
    const floorM = inst(box, mF, FL), blocks = inst(box, mB, BL), drums = inst(cyl, mC, DL), tops = inst(brk, mC, TL);
    const P = { group: G, u, cols, drums, tops, blocks, floor: floorM, DL, TL, BL, FL, geo: { box, cyl, brk }, mat: { floor: mF, col: mC, block: mB },
      /* flytter en trommel (indeksen i DL): p, r (Euler) og skala k (0 = borte). Arten slår toppene løs og setter dem tilbake. */
      drum(i, p, r, k) { const q = DL[i]; k = k == null ? 1 : k; drums.setMatrixAt(i, M4.compose(V(p[0], p[1], p[2]), Q.setFromEuler(E.set(r[0], r[1], r[2])), V(q.s[0] * k, q.s[1] * k, q.s[2] * k))); drums.instanceMatrix.needsUpdate = true; },
      block(i, p, r, k) { const q = BL[i]; k = k == null ? 1 : k; blocks.setMatrixAt(i, M4.compose(V(p[0], p[1], p[2]), Q.setFromEuler(E.set(r[0], r[1], r[2])), V(q.s[0] * k, q.s[1] * k, q.s[2] * k))); blocks.instanceMatrix.needsUpdate = true; },
      top(i, p, r, k) { const q = TL[i]; k = k == null ? 1 : k; tops.setMatrixAt(i, M4.compose(V(p[0], p[1], p[2]), Q.setFromEuler(E.set(r[0], r[1], r[2])), V(q.s[0] * k, q.s[1] * k, q.s[2] * k))); tops.instanceMatrix.needsUpdate = true; } };
    return P; };

  /* ---------- Himmelen ---------- o = { zen, hor, cl, mt (fargene: senit, båndet ved horisonten, skyene, fjellene), gd: retningen båndet er lysest i }.
     m.u: uSk = (skyenes fart, hvor tette de er, båndets styrke, fjellenes høyde), uW = verdens klokke (del den med steinen: o.uW = P.u.uW). */
  SP.sky = (T, o) => { o = o || {}; const u = { uW: o.uW || uv(0), uZen: uv(u3(o.zen || '#05070c')), uHor: uv(u3(o.hor || '#27303f')), uCl: uv(u3(o.cl || '#0b0e15')), uMt: uv(u3(o.mt || '#090b10')), uGd: uv(new T.Vector3(...(o.gd || [0, 0, -1])).normalize()), uSk: uv(new T.Vector4(0.02, 0.85, 1, 0.1)),
      uIr: uv(new T.Vector4(0, 0.3, 0, 0)), uSt: uv(new T.Vector4(0, 0, 0, 0)), uPole: uv(new T.Vector3(...(o.pole || [0, 0.72, -0.69])).normalize()) };
    const SVS = `varying vec3 vD; void main(){ vD = position; vec4 w = modelMatrix * vec4(position, 1.); gl_Position = projectionMatrix * viewMatrix * w; }`, SFS = `varying vec3 vD; uniform float uW; uniform vec3 uZen, uHor, uCl, uMt, uGd, uPole; uniform vec4 uSk, uIr, uSt;
${CO}
float rdg(vec2 c, float k, float s){ return 1. - 2. * abs(vn(c * k + s) - .5); }
/* stjernene (runde 2): ringer rundt himmelpolen uPole. uSt = (dreiningen, sporets lengde i radianer med fortegn, styrken). Hver ring har noen få stjerner, så sporene kan bli lange buer. */
float stars(vec3 d){ vec3 e1 = normalize(cross(uPole, vec3(1., 0., 0.))), e2 = cross(uPole, e1); float sl = dot(d, uPole), lat = asin(clamp(sl, -1., 1.)), lon = atan(dot(d, e2), dot(d, e1)) - uSt.x;
  float dL = .021, row = floor(lat / dL), fy = fract(lat / dL), cl = max(cos((row + .5) * dL), .05), n = max(3., floor(11. * cl + .5)), cw = 6.2832 / n, x = lon / cw, ci = floor(x), s = 0., L = abs(uSt.y), sg = uSt.y < 0. ? -1. : 1.;
  for (int k = -1; k <= 1; k++) { float cj = ci + float(k); vec2 id = vec2(mod(cj, n), row); float h = h21(id + 3.7); if (h > .62) continue; float sx = (cj + .15 + .7 * h21(id + 9.1)) * cw, sy = .25 + .5 * h21(id + 5.3), br = .35 + .65 * h21(id + 1.9);
    float a = (lon - sx) * sg, al = max(-a, 0.), over = max(a, 0.), tl = max(al - L, 0.), dx = (over + tl) * cl, dy = (fy - sy) * dL, r = .0016 + .0007 * br; s += br * (1. - smoothstep(r * r * .3, r * r, dx * dx + dy * dy)) * (L > 1e-4 ? mix(1., .25, clamp(al / L, 0., 1.)) : 1.); }
  return s; }
void main(){ vec3 d = normalize(vD); float el = d.y; vec2 c = normalize(d.xz + 1e-5);
  vec2 cu = d.xz / (abs(d.y) + .2) * 1.15 + vec2(uW * uSk.x, uW * uSk.x * .35); float c1 = fbm(cu * .9 + 3.), c2 = fbm(cu * 2.3 + vec2(-uW * uSk.x * .5, 9.)), cl = smoothstep(.32, .72, c1 * .72 + c2 * .28);
  if (uIr.z > 0.) cl *= mix(1., smoothstep(uIr.x - uIr.y, uIr.x + uIr.y, acos(clamp(d.y, -1., 1.)) + (c1 - .5) * uIr.y * 2.6 + (c2 - .5) * uIr.y), uIr.z);   /* åpningen i skydekket rundt senit (uIr: radius, mykhet, styrke) */
  float band = exp(-max(el, 0.) / .15) * (.3 + .7 * max(dot(c, normalize(uGd.xz)), 0.));
  vec3 col = mix(uZen, uHor, band * uSk.z); col = mix(col, uCl, cl * uSk.y * (1. - .55 * band)); col += uHor * .3 * band * (1. - cl) * uSk.z * smoothstep(.5, .1, c2);
  if (uSt.z > 0.) col += vec3(.78, .86, 1.) * stars(d) * uSt.z * (1. - cl * uSk.y) * smoothstep(.02, .14, el);
  float mh = uSk.w * (.35 + .75 * rdg(c, 2.1, 2.) * rdg(c, 2.1, 2.) + .32 * rdg(c, 6.3, 7.) + .12 * rdg(c, 17., 1.));
  if (el < mh) { float k = (mh - el) / max(mh, 1e-3); col = mix(uMt, uHor, .2 * band * (1. - k)) + uHor * .13 * smoothstep(.55, .8, vn(vec2(dot(c, vec2(31., 17.)), el * 60.))) * (1. - k) * band; }
  col = mix(col, uFogC, smoothstep(.02, -.03, el));
  gl_FragColor = vec4(col, 1.); }`, SG = o.gl ? o.gl(SVS, SFS) : [SVS, SFS];   /* o.gl, o.un (Palkia runde 2) */
    const m = new T.Mesh(new T.SphereGeometry(700, 40, 20), K.shader(SG[0], SG[1], Object.assign(u, o.un || {}), { side: T.BackSide, depthWrite: false, depthTest: false }));
    m.frustumCulled = false; m.renderOrder = -10; m.u = u; return m; };

  /* ---------- Snøen ---------- o = { n, box: [x, y, z] (boksen fnuggene bor i, rundt kameraet), size, uW, u (steinens uniformer: lyset deles), y0 (bakkenivå: ingen fnugg under) }.
     m.u: uWind (farten i m/s), uFall (fallet), uStreak (hvor lange striper farten gir, i sekunder: 0 = runde fnugg), uA (styrken), uAmb (fnuggenes eget lys),
     uCen (kameraets plass: boksen følger den), uBl = (xyz sentrum, w radius): alt innenfor fronten er blåst ut i et skall, uBlT (skallets tykkelse), uSuck (0–1: suget mot uDia). */
  SP.snow = (T, o) => { o = o || {}; const n = o.n || 2400, B = o.box || [70, 34, 70], g = new T.InstancedBufferGeometry(), A = new Float32Array(n * 3), S = new Float32Array(n * 4);
    g.setAttribute('position', new T.BufferAttribute(new Float32Array([-0.5, -0.5, 0, 0.5, -0.5, 0, -0.5, 0.5, 0, 0.5, 0.5, 0]), 3)); g.setIndex([0, 1, 2, 2, 1, 3]);
    for (let i = 0; i < n; i++) { A.set([rnd(i, 1), rnd(i, 2), rnd(i, 3)], i * 3); S.set([rnd(i, 4), 0.55 + 0.9 * rnd(i, 5) * rnd(i, 6), rnd(i, 7), rnd(i, 8)], i * 4); }
    g.setAttribute('aP', new T.InstancedBufferAttribute(A, 3)); g.setAttribute('aS', new T.InstancedBufferAttribute(S, 4)); g.instanceCount = n;
    const us = o.u || {}, u = { uW: o.uW || us.uW || uv(0), uDia: us.uDia || uv(new T.Vector4()), uDiaC: us.uDiaC || uv(u3('#4aa8ff')), uDiaR: us.uDiaR || uv(16), uBox: uv(new T.Vector3(B[0], B[1], B[2])), uWind: uv(new T.Vector3(3, 0, 1)), uFall: uv(0.9), uStreak: uv(0), uSize: uv(o.size || 0.075),
      uA: uv(1), uAmb: uv(u3('#56627a')), uCen: uv(new T.Vector3()), uBl: uv(new T.Vector4(0, 0, 0, 0)), uBlT: uv(2.5), uSuck: uv(0), uY0: uv(o.y0 == null ? -1e4 : o.y0), uLit: uv(o.lit == null ? 1 : o.lit),
      uRg: us.uRg || uv([new T.Vector4(), new T.Vector4(), new T.Vector4()]), uRgW: us.uRgW || uv(1.6) };
    const m = new T.Mesh(g, K.shader(`attribute vec3 aP; attribute vec4 aS; varying vec2 vQ; varying float vA; varying vec3 vC, vW; uniform float uW, uFall, uStreak, uSize, uDiaR, uBlT, uSuck, uY0, uLit, uRgW; uniform vec3 uBox, uWind, uCen, uDiaC, uAmb; uniform vec4 uDia, uBl; uniform vec4 uRg[3];
void main(){ vec3 vel = uWind * (.65 + .7 * aS.z) + vec3(0., -uFall * (.6 + .8 * aS.x), 0.);
  vec3 p = aP * uBox + vel * uW + vec3(sin(uW * (.7 + aS.x) + aS.w * 6.28), .4 * sin(uW * (.5 + aS.z) + aS.x * 9.), cos(uW * (.6 + aS.w) + aS.z * 6.28)) * (.22 + .3 * aS.w);
  p = mod(p - uCen + .5 * uBox, uBox) - .5 * uBox + uCen;
  vec3 r = p - uBl.xyz; float d = length(r) + 1e-4, out0 = 0.;
  if (uBl.w > 0. && d < uBl.w) { float q = d / uBl.w; p = uBl.xyz + r / d * (uBl.w + uBlT * (aS.w - .15 + .5 * q)); out0 = 1.; }
  if (uSuck > 0.) { vec3 s = uDia.xyz - p; float sd = length(s) + 1e-3, k = uSuck * exp(-sd / 26.) * (.35 + .65 * aS.z), ang = k * 1.6; vec3 t = normalize(cross(vec3(0., 1., 0.), s)); p += s * min(k * .78, .93) + t * sd * sin(ang) * .35; }
  vec4 mv = viewMatrix * vec4(p, 1.); vec3 vv = mat3(viewMatrix) * vel; float sl = length(vv.xy); vec2 dir = sl > 1e-4 ? vv.xy / sl : vec2(0., 1.);
  float dz = max(-mv.z, .05), sz = aS.y * uSize * (1. + .9 * smoothstep(5., 1.2, dz)), st = uStreak * sl * (.6 + .8 * aS.z);
  mv.xy += dir * position.y * (sz + st) + vec2(-dir.y, dir.x) * position.x * sz; gl_Position = projectionMatrix * mv; vQ = position.xy * 2.; vW = p;
  vec3 L = uDia.xyz - p; float pl = uDia.w / (1. + dot(L, L) / (uDiaR * uDiaR));
  float rgk = 0.; for (int i = 0; i < 3; i++) { if (uRg[i].w > 0.) { float rd = abs(length(p.xz - uRg[i].xy) - uRg[i].z); rgk += exp(-rd * rd / (uRgW * uRgW * 3.)) * uRg[i].w * exp(-max(p.y + 3., 0.) / 8.); } }
  vC = uAmb * (.55 + .45 * aS.x) + uDiaC * (pl * uLit * (1.2 + .8 * out0) + rgk * .8);
  vA = smoothstep(.35, 1.3, dz) * (1. - .5 * smoothstep(5., 1.2, dz)) * sz / (sz + st * .55) * step(uY0, p.y) * (.6 + .4 * aS.w) * min(1., 3.2 / (1. + dz * .045)); }`, `varying vec2 vQ; varying float vA; varying vec3 vC, vW; uniform float uA;
${CO}
void main(){ float r2 = dot(vQ, vQ); if (r2 > 1.) discard; float a = (1. - r2) * (1. - r2 * .5) * vA * uA * (1. - .85 * fogK(vW)); gl_FragColor = vec4(vC * a, a); }`, u, Object.assign(K.blend.soft(), { side: T.DoubleSide })));
    m.frustumCulled = false; m.renderOrder = 4; m.u = u; return m; };
})();
