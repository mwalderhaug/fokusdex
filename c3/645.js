'use strict';
/* Fokusdex – Landorus (645): bare KAMPARENAEN i 3D (arenaløftet, bolk B, bygget av Fable 15.12 etter work/raids3d/arena_fable_B.md og work/FABLE.md).
   Hentes av G3C.load(645) (kroken arn1) med c3/fx.js foran. Introen er fortsatt sprite-filmen; dette er stedet en 3D-intro senere bygges i.
   'c3:645a'  Abundant Shrine en høstettermiddag: en rydning av hardtråkket jord midt i kornåkrene, der Landorus svever på skya si med skyggen på bakken. Bak åkeren
              ligger jordvollen med grønn topp, steintrappa opp gjennom den, porten og den lille helligdommen av tre, og høsttrærne. Bak ham er det åpent: åkre mot åsene.
              Lyset er sola lavt fra venstre: varmt på alt, lange skygger av skyer som driver over åkeren, og kornet går i bølger i vinden. Det er lyst her: han er
              vokteren av jorda og avlingen, og det mørke kommer først når han blir sint.
              Stedet slår til: stein rives opp og regner ned rundt din Pokémon. Fase 2: jorda reiser seg (flak av jord og stein bryter opp rundt rydningen), kornet
              skyter i været, og det blåser opp til støvstorm i brunt og gull, så helligdommen blir en skygge i støvet og sola en blek skive.
   1 enhet ≈ 0,4 m. Rydningen (der han svever) er origo, bakken er y = 0. Kameraet ser mot −z og litt mot +x. Vinden kommer fra venstre.
   Uten pakken hentes aldri denne fila, så det enkle stedet står som før. Det som er bygget og valgene: work/raids3d/arena_fable_B_status.md. */
(() => {
  if (typeof G3D === 'undefined' || typeof CINE === 'undefined' || typeof G3C === 'undefined' || !G3C.arena) return;
  const K = G3D.K, C = CINE.kit, X = G3C, { sin, cos, PI, TAU, abs, max, min, floor, c01, mix, seg, io, eo, hit, rnd, hex } = K, CO = K.GLSL.COMMON;
  const ID = 645, sm5 = k => { k = c01(k); return k * k * k * (k * (k * 6 - 15) + 10); };
  const ringVis = (R, on) => { R.front.o3.visible = on; if (R.rusk) R.rusk.o3.visible = on; };   /* en ring fra kassa (F.ring) av og på */

  /* ---------- Stedet i tall ---------- */
  const CAM = { cp: [-9.6, 4.5, 23.2], tg: [-3.6, 1.0, 0], fv: 36, kq: 0.02 }, AIM = [377, 220];   /* bakken under ham ligger 22 piksler under skya: han svever */
  const WIND = [0.95, 0.3], SUN = (() => { const v = [-0.62, 0.36, -0.7], l = Math.hypot(v[0], v[1], v[2]); return v.map(q => q / l); })();
  const fpx = 192 / Math.tan(CAM.fv * PI / 360), FW = (() => { const a = Math.atan2(-CAM.cp[0], CAM.cp[2]) - Math.atan((AIM[0] - 256) / fpx); return [sin(a), -cos(a)]; })();
  const at = (xs, D) => { const r = (xs - 256) / fpx * D; return [CAM.cp[0] + FW[0] * D - FW[1] * r, CAM.cp[2] + FW[1] * D + FW[0] * r]; };   /* (x i bildet, avstand) → [x, z] i verden */
  /* Helligdommen: foten av trappa, og retningen trappa går (bort fra rydningen). Alt i anlegget bygges i sitt eget rom (z = −opp trappa) og dreies på plass. */
  const SH = at(244, 200), SHA = Math.atan2(-SH[0], -SH[1]) + 0.08;   /* dreiningen om y: lokal +z peker fra trappa mot rydningen */
  const shW = (x, y, z) => { const c = cos(SHA), s = sin(SHA); return [SH[0] + c * x + s * z, y, SH[1] - s * x + c * z]; };
  const BANKH = 12, inPath = (x, z) => { /* rydningen og stien: en rund plass rundt de to, og stien derfra til trappa */
    const d0 = Math.hypot(x + 5, z - 9) - 23, px = SH[0], pz = SH[1], l2 = px * px + pz * pz, u = c01((x * px + z * pz) / l2), d1 = Math.hypot(x - px * u, z - pz * u) - (4.2 + 2 * (1 - u)); return min(d0, d1); };

  /* ---------- GLSL ---------- */
  /* Himmelen: en høstettermiddag, blå øverst og varm mot horisonten, med haugskyer som tar sola fra venstre, og åsene i det fjerne. uSt.x = støvstormen (0–1):
     himmelen blir brun og gull, skyene mørke, og støvet driver i striper. uSun = retningen mot sola. */
  const SKYFN = `uniform sampler2D uTex; uniform vec4 uSt; uniform vec3 uSun;
vec3 skyCol(vec3 d, float bias){ float e = d.y, az = atan(d.x, -d.z), st = uSt.x, u = az * 1.5 + uSt.y;
  float sa = max(dot(normalize(d), uSun), 0.), eh = max(e, 0.);
  vec3 zen = mix(vec3(.25, .46, .80), vec3(.36, .26, .13), st), hor = mix(vec3(1., .84, .60), vec3(.74, .53, .25), st);
  vec3 col = mix(hor, zen, pow(smoothstep(0., .42, eh), .62)) + mix(vec3(1., .70, .36), vec3(.9, .62, .26), st) * (pow(sa, 5.) * .34 + pow(sa, 60.) * .5 * (1. - .6 * st));
  float n1 = texture2D(uTex, vec2(u * .31, eh * 1.5 + .2), bias).r, n2 = texture2D(uTex, vec2(u * .92 + n1 * .12, eh * 3.4 + uSt.y * .5), bias).g, n3 = texture2D(uTex, vec2(u * 2.6, eh * 8.), bias).b;
  float cl = smoothstep(.5, .7, n1 * .72 + n2 * .42 - pow((eh - .15) * 3.4, 2.) + .22 * st) * smoothstep(.015, .07, eh);
  float lit = clamp(.42 + 1.5 * (n2 - .45) + .35 * sa + .3 * (eh - .1) * 4., 0., 1.);
  vec3 cc = mix(mix(vec3(.60, .58, .68), vec3(.34, .25, .15), st), mix(vec3(1., .95, .84), vec3(.80, .60, .32), st), lit) * (.92 + .16 * n3);
  col = mix(col, cc, cl * mix(.94, .8, st));
  /* støvet i lufta: striper som driver med vinden */
  float ds = texture2D(uTex, vec2(u * .5 - uSt.z, eh * 2.2 + uSt.z * .3), bias).r * texture2D(uTex, vec2(u * 1.7 - uSt.z * 2.3, eh * 5.), bias).a;
  col = mix(col, vec3(.70, .50, .24) * (.7 + .6 * ds), st * (.35 + .5 * smoothstep(.2, .5, ds)) * (1. - .5 * smoothstep(.1, .5, eh)));
  /* åsene i det fjerne, to rygger i dis */
  float r1 = .018 + .03 * texture2D(uTex, vec2(az * .23 + .4, .13), bias).r, r2 = .008 + .022 * texture2D(uTex, vec2(az * .41 + .1, .61), bias).g;
  vec3 h1 = mix(mix(vec3(.52, .56, .66), vec3(.56, .40, .2), st), hor, .35), h2 = mix(mix(vec3(.50, .47, .36), vec3(.50, .35, .16), st), hor, .16);
  col = mix(col, h1, (1. - smoothstep(r1 - .003, r1 + .002, e)) * (1. - .7 * st)); col = mix(col, h2, (1. - smoothstep(r2 - .003, r2 + .002, e)) * (1. - .6 * st));
  if (e < 0.) col = mix(mix(vec3(.62, .50, .26), vec3(.48, .34, .15), st), hor, exp(e * 26.) * .7);
  return col; }`;
  const VS_W = `varying vec3 vW, vN; void main(){ vec4 w = modelMatrix * vec4(position, 1.); vW = w.xyz; vN = normalize(mat3(modelMatrix) * normal); gl_Position = projectionMatrix * viewMatrix * w; }`;
  const FS_SKY = `varying vec3 vW;
${CO}
${SKYFN}
void main(){ gl_FragColor = vec4(skyCol(normalize(vW - cameraPosition), 0.), 1.); }`;
  /* Skyggene av skyene som driver over landet (felles for bakken, kornet og alt som står der): 1 = i sola. */
  const CLOUDSH = `uniform vec4 uCs; float cloudSh(vec2 p){ float n = texture2D(uTex, p * .0042 + uCs.xy).r * .65 + texture2D(uTex, p * .011 + uCs.xy * 2.1).g * .35; return mix(1., smoothstep(.3, .62, n), uCs.z); }`;
  /* Bakken: hardtråkket jord i rydningen og på stien (uPth: stiens ende, x og z), stubb og jord under kornet. uRing = ringer etter treff og nedslag (støv som løftes). */
  const FS_GND = `varying vec3 vW, vN; uniform vec4 uPth, uRing[3]; uniform vec4 uSt; uniform sampler2D uTex;
${CO}
${CLOUDSH}
void main(){ vec2 p = vW.xz; float d0 = length(p - vec2(-5., 9.)) - 23., l2 = dot(uPth.xy, uPth.xy), u = clamp(dot(p, uPth.xy) / l2, 0., 1.), d1 = length(p - uPth.xy * u) - (4.2 + 2. * (1. - u));
  float n1 = texture2D(uTex, p * .05).r, n2 = texture2D(uTex, p * .21).g, n3 = texture2D(uTex, p * .9).b, dp = min(d0, d1) + (n1 - .5) * 3.;
  float path = 1. - smoothstep(-.6, 1.4, dp), verge = (1. - smoothstep(0., 3.4, dp)) * (1. - path);
  vec3 earth = mix(vec3(.50, .36, .22), vec3(.66, .50, .32), n2) * (.86 + .28 * n3); earth = mix(earth, vec3(.36, .25, .15), smoothstep(.62, .8, n1) * .5);
  vec3 fld = mix(vec3(.50, .40, .16), vec3(.70, .56, .22), n2 * .7 + .3 * n1), grs = mix(vec3(.34, .40, .14), vec3(.52, .50, .18), n3);
  vec3 alb = mix(mix(fld, grs, verge), earth, path);
  vec3 vc = voro(p * .11 + vec2(n1, n2) * 1.3); float crack = uSt.x * (1. - smoothstep(.0, .06, vc.y - vc.x)) * path * smoothstep(.3, .6, n1 + .3 * n3); alb *= 1. - .45 * crack;
  float sh = cloudSh(p), ring = 0.; for (int i = 0; i < 3; i++) { float d = length(p - uRing[i].xy) - uRing[i].z; ring += uRing[i].w * exp(-d * d * .5); }
  vec3 col = alb * (uShC + uKeyC * max(dot(vec3(0., 1., 0.), uKey), 0.) * 1.5 * sh) + vec3(.6, .48, .3) * ring * .35;
  gl_FragColor = vec4(mix(col, uFogC, fogK(vW)), 1.); }`;
  /* Kornet: tuster av strå med aks, i rader. aP = (x, z, høyde, frø), aQ = (bredde, 0, 0, 0). Vinden legger dem i bølger som går over åkeren (uWd: retning og styrke),
     treff og nedslag sender en ring gjennom dem (uGu: x, z, radius, styrke), og i fase 2 skyter de i været (uGr). */
  const VS_GRN = `attribute vec4 aP; attribute float aQ; varying vec3 vW; varying vec4 vI; uniform vec4 uWd, uGu[2]; uniform float uGr, uTime;
void main(){ float sd = aP.w, ya = sd * 6.2832, c = cos(ya), s = sin(ya); vec3 p = position; p.xz = mat2(c, -s, s, c) * p.xz * aQ;
  vec2 b = aP.xy; float h = position.y, H = aP.z * (1. + uGr * (.55 + .5 * fract(sd * 7.)));
  float wv = sin(dot(b, uWd.xy) * .16 - uTime * 2.1 + sin(b.y * .07 + uTime * .3) * 2.) * .5 + .5, sw = sin(uTime * (1.6 + fract(sd * 3.)) + sd * 40.);
  vec2 bend = uWd.xy * uWd.z * (.35 + .85 * wv + .12 * sw);
  for (int i = 0; i < 2; i++) { vec2 q = b - uGu[i].xy; float r = length(q); bend += q / max(r, .01) * uGu[i].w * exp(-pow((r - uGu[i].z) / (3. + r * .06), 2.)); }
  vec3 w = vec3(b.x, 0., b.y) + p * vec3(1., H, 1.) + vec3(bend.x, -dot(bend, bend) * .32, bend.y) * h * h * H;
  vW = w; vI = vec4(h, sd, wv, aQ); gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.); }`;
  const FS_GRN = `varying vec3 vW; varying vec4 vI; uniform sampler2D uTex; uniform vec4 uSt;
${CO}
${CLOUDSH}
void main(){ float h = vI.x, sd = vI.y; vec3 alb = mix(vec3(.42, .36, .12), mix(vec3(.86, .66, .22), vec3(.98, .80, .34), fract(sd * 5.3)), smoothstep(.1, .8, h)) * (.82 + .3 * fract(sd * 9.1));
  alb = mix(alb, vec3(.74, .52, .2), uSt.x * .35);
  float sh = cloudSh(vW.xz); vec3 V = normalize(vW - cameraPosition);
  vec3 col = alb * (uShC * .62 + uKeyC * (.40 + .2 * vI.z) * sh) + alb * uKeyC * pow(max(dot(V, uKey), 0.), 3.) * h * h * .3 * sh;   /* motlyset i aksene */
  gl_FragColor = vec4(mix(col, uFogC, fogK(vW)), 1.); }`;
  /* Det som er bygget (trappa, porten, helligdommen, stammene): aK = stoffet. 0 tre, 1 taket, 2 stein, 3 hvitt papir, 4 mørk åpning, 5 jord og stein som reiser seg. */
  const VS_OBJ = `attribute float aK; varying vec3 vW, vN; varying float vK; void main(){ vec4 w = modelMatrix * vec4(position, 1.); vW = w.xyz; vN = normalize(mat3(modelMatrix) * normal); vK = aK; gl_Position = projectionMatrix * viewMatrix * w; }`;
  const FS_OBJ = `varying vec3 vW, vN; varying float vK; uniform sampler2D uTex; uniform vec4 uSt;
${CO}
${CLOUDSH}
void main(){ vec3 N = normalize(vN); if (!gl_FrontFacing) N = -N; float n = texture2D(uTex, vW.xz * .23 + vW.y * .31).g, g = texture2D(uTex, vec2(vW.x + vW.z, vW.y * 4.) * .12).b;
  vec3 alb = vK < .5 ? mix(vec3(.34, .21, .12), vec3(.52, .34, .19), g) : vK < 1.5 ? mix(vec3(.20, .15, .12), vec3(.34, .27, .2), g) : vK < 2.5 ? mix(vec3(.50, .48, .44), vec3(.70, .67, .6), n) : vK < 3.5 ? vec3(.95, .93, .88) : vK < 4.5 ? vec3(.07, .05, .04) : mix(vec3(.40, .29, .18), vec3(.64, .50, .32), n);
  if (vK > 4.5) alb = mix(alb, mix(vec3(.36, .40, .14), vec3(.6, .5, .2), g), smoothstep(.75, .95, N.y));
  float sh = cloudSh(vW.xz); vec3 col = alb * (uShC * (.8 + .2 * N.y) * (vK > 4.5 ? 1.7 : 1.) + uKeyC * max(dot(N, uKey), 0.) * 1.25 * sh);
  gl_FragColor = vec4(mix(col, uFogC, fogK(vW)), 1.); }`;
  /* Vollen: jordveggen mot oss (lag av jord, røtter og stein) og den gresskledde toppen. */
  const FS_BANK = `varying vec3 vW, vN; uniform sampler2D uTex; uniform vec4 uSt;
${CO}
${CLOUDSH}
void main(){ vec3 N = normalize(vN); if (!gl_FrontFacing) N = -N; float top = smoothstep(.55, .85, N.y) * smoothstep(${(BANKH * 0.6).toFixed(1)}, ${(BANKH * 0.95).toFixed(1)}, vW.y);
  float n1 = texture2D(uTex, vec2(vW.x + vW.z, vW.y * 2.2) * .035).r, n2 = texture2D(uTex, vec2(vW.x - vW.z, vW.y * 3.) * .11).g, lay = .5 + .5 * sin(vW.y * 2.4 + n1 * 5.);
  vec3 face = mix(vec3(.36, .22, .12), vec3(.58, .40, .24), n2 * .6 + .4 * lay) * (.8 + .4 * n1), gr = mix(vec3(.30, .40, .12), vec3(.56, .52, .16), n2);
  face = mix(face, gr * .8, smoothstep(${(BANKH * 0.78).toFixed(1)}, ${(BANKH * 1.0).toFixed(1)}, vW.y + n2 * 2.));   /* gresset henger over kanten */
  vec3 alb = mix(face, gr, top); float sh = cloudSh(vW.xz);
  vec3 col = alb * (uShC * (.75 + .25 * N.y) + uKeyC * (max(dot(N, uKey), 0.) * 1.2 + .12) * sh);
  gl_FragColor = vec4(mix(col, uFogC, fogK(vW)), 1.); }`;
  /* Løvet: klumper av høstløv. aC = fargen (0 gull, .5 oransje, 1 rødt, og noen grønne). Sola bak gir en lys rand. */
  const VS_LEAF = `attribute float aC; varying vec3 vW, vN, vO; varying float vC; uniform vec4 uWd; uniform float uTime; void main(){ vec3 p = position; float sw = sin(uTime * 1.3 + position.x * .2 + position.z * .17) * uWd.z; p.xz += uWd.xy * sw * .9 * smoothstep(8., 30., position.y);
  vec4 w = modelMatrix * vec4(p, 1.); vW = w.xyz; vN = normalize(mat3(modelMatrix) * normal); vC = aC; vO = position; gl_Position = projectionMatrix * viewMatrix * w; }`;
  const FS_LEAF = `varying vec3 vW, vN, vO; varying float vC; uniform sampler2D uTex; uniform vec4 uSt;
${CO}
${CLOUDSH}
void main(){ vec3 N = normalize(vN), V = normalize(cameraPosition - vW); float n = texture2D(uTex, vO.xy * .09 + vO.z * .07).g, n2 = texture2D(uTex, vO.zy * .31 + vO.x * .2).b;
  vec3 a = vC < .25 ? vec3(.92, .68, .16) : vC < .55 ? vec3(.88, .46, .12) : vC < .8 ? vec3(.72, .22, .10) : vec3(.36, .44, .14); a *= .62 + .7 * n; a = mix(a, a * vec3(.5, .42, .4), smoothstep(.55, .3, n2) * .6);
  float sh = cloudSh(vW.xz), wrap = max(dot(N, uKey) * .6 + .4, 0.);
  vec3 col = a * (uShC * (.7 + .3 * N.y) + uKeyC * wrap * 1.15 * sh) + a * uKeyC * pow(1. - max(dot(N, V), 0.), 2.5) * max(dot(-V, uKey), 0.) * .9 * sh;
  gl_FragColor = vec4(mix(col, uFogC, fogK(vW)), 1.); }`;

  /* ---------- Byggeklosser ---------- */
  /* Bokser samlet til én geometri: [midten, størrelsen, [rx, ry, rz], stoff]. */
  const solids = (T, L) => { const P = new Float32Array(L.length * 108), N = new Float32Array(L.length * 108), Kk = new Float32Array(L.length * 36), m = new T.Matrix4(), q = new T.Quaternion(), e = new T.Euler(), one = new T.Vector3(1, 1, 1), c = new T.Vector3(); let o = 0;
    for (const [ct, sz, rot, kind] of L) { e.set(rot ? rot[0] : 0, rot ? rot[1] : 0, rot ? rot[2] : 0, 'YXZ'); q.setFromEuler(e); c.set(ct[0], ct[1], ct[2]); m.compose(c, q, one);
      const g = new T.BoxGeometry(sz[0], sz[1], sz[2]).applyMatrix4(m).toNonIndexed(); P.set(g.attributes.position.array, o * 3); N.set(g.attributes.normal.array, o * 3); Kk.fill(kind || 0, o, o + 36); o += 36; g.dispose(); }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(P, 3)); g.setAttribute('normal', new T.BufferAttribute(N, 3)); g.setAttribute('aK', new T.BufferAttribute(Kk, 1)); return g; };
  /* Klumper (løvkroner): kuler dyttet ut og inn, samlet. [midten, radius [x, y, z], frø, farge]. Normalen peker ut fra klumpens midte. */
  const blobs = (T, L) => { const P = [], N = [], Cc = []; for (const [ct, r, sd, col] of L) { const g = new T.IcosahedronGeometry(1, 1), p = g.attributes.position;
      for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), h = Math.round(x * 31.7) * 3 + Math.round(y * 17.3) * 7 + Math.round(z * 23.9) * 13, k = 1 + (rnd(h, sd) - 0.5) * 0.5;
        P.push(ct[0] + x * k * r[0], ct[1] + y * k * r[1], ct[2] + z * k * r[2]); N.push(x, y, z); Cc.push(col); } g.dispose(); }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array(P), 3)); g.setAttribute('normal', new T.BufferAttribute(new Float32Array(N), 3)); g.setAttribute('aC', new T.BufferAttribute(new Float32Array(Cc), 1)); return g; };
  /* Én tust: tre strå med aks, hvert en smal flate som smalner mot toppen (høyde 1). */
  const tuft = T => { const P = [], blade = (a, lean) => { const c = cos(a), s = sin(a), q = [[-0.05, 0], [0.05, 0], [-0.04, 0.58], [0.04, 0.58], [-0.1, 0.72], [0.1, 0.72], [0, 1]].map(v => [c * v[0] + s * lean * v[1] * v[1], v[1], -s * v[0] + c * lean * v[1] * v[1]]);
      for (const t of [[0, 1, 2], [2, 1, 3], [2, 3, 4], [4, 3, 5], [4, 5, 6]]) for (const i of t) P.push(q[i][0], q[i][1], q[i][2]); };
    blade(0, 0.1); blade(2.1, 0.16); blade(4.2, 0.13);
    const g = new T.InstancedBufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array(P), 3)); return g; };

  /* En ru helle av jord og stein (bredde, lengde, tykkelse), delt opp og dyttet ut og inn: den reiser seg på skrå opp av bakken (lengden langs y). */
  const slab = (T, w, h, d, seed) => { const g = new T.BoxGeometry(w, h, d, 3, 4, 2).translate(0, h / 2, 0), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), q = Math.round(x * 7.1) * 3 + Math.round(y * 5.3) * 7 + Math.round(z * 9.7) * 13, k = y / h;
      p.setXYZ(i, x * (1 - 0.3 * k * k) + (rnd(q, seed) - 0.5) * w * 0.16, y + (rnd(q, seed + 1) - 0.5) * h * 0.12 * k, z + (rnd(q, seed + 2) - 0.5) * d * 0.5); } g.computeVertexNormals(); g.setAttribute('aK', new T.BufferAttribute(new Float32Array(p.count).fill(5), 1)); return g; };

  /* ---------- Reserven i 2D ---------- */
  const scene2 = S => { const g = C.g, gr = g.createLinearGradient(0, 0, 0, 150); gr.addColorStop(0, '#4a78c8'); gr.addColorStop(0.7, '#e8c890'); gr.addColorStop(1, '#ffdca0'); g.fillStyle = gr; g.fillRect(0, 0, 512, 150);
    for (let i = 0; i < 6; i++) C.blob(((rnd(i, 61) * 700 + S.t * (2 + 3 * rnd(i, 62))) % 760) - 120, 30 + 70 * rnd(i, 63), 90 + 60 * rnd(i, 64), '#fff4e0', 0.7, 0, 0.36);
    g.fillStyle = '#7a5a2c'; g.fillRect(0, 118, 300, 30); g.fillStyle = '#6a7a2a'; g.fillRect(0, 114, 300, 6); g.fillStyle = '#b8b0a0'; g.fillRect(236, 118, 26, 30); g.fillStyle = '#4a3020'; g.fillRect(238, 92, 22, 24); g.fillStyle = '#2a2018'; g.beginPath(); g.moveTo(232, 96); g.lineTo(249, 74); g.lineTo(266, 96); g.fill();
    const gf = g.createLinearGradient(0, 146, 0, 384); gf.addColorStop(0, '#d0a440'); gf.addColorStop(0.3, '#b08838'); gf.addColorStop(1, '#8a6a34'); g.fillStyle = gf; g.fillRect(0, 146, 512, 238);
    C.blob(300, 250, 260, '#8a6440', 0.8, 0, 0.3); C.lightSet({ amb: '#fff0dc', sat: 1, rim: [{ col: '#ffe0a8', dx: 1, dy: 1, a: 0.5 }] });
    C.contact(S.foe[0], S.foe[1] + 20, 60 * S.fk, { a: 0.4, col: '#3a2410', sy: 0.14 }); C.contact(S.me[0], S.me[1] - 3, 60 * S.mk, { a: 0.5, col: '#3a2410', sy: 0.2 }); };
  /* Foran figurene: løv nær linsa, og støvet som pisker forbi i fase 2. */
  const front2 = S => { const rg = S.p2 || 0; C.parts('leaf', { n: 9 + floor(10 * rg), seed: 5, cols: ['#e8a030', '#c85a1c', '#f0c850'], a: 0.9, spd: 0.8 + 1.6 * rg, wind: 1.2 + 2 * rg, z: [0.5, 1] });
    if (rg > 0.02) C.parts('ash', { n: 46, seed: 23, cols: ['#c8a060', '#a87c40', '#e0c080'], a: 0.75 * rg, spd: 2.2, z: [0.5, 1], wind: 3.2 }); };
  if (typeof ARENA !== 'undefined') ARENA.def(ID, { yh: 146, use: [], pose: { cz: 1.1, k: 1.08, km: 1.9 }, scene: scene2, front: front2,
    ev: { enter: { len: 0.7, cues: [[0, 'thud']] }, field: { len: 1.7, cues: [[0, 'rumble'], [0.55, 'hit'], [0.55, 'sfx', 'Rock Slide']] }, rage: { len: 1.9, cues: [[0, 'rumble'], [0.5, 'boom'], [0.5, 'sfx', 'Earth Power'], [0.75, 'cry']] } } });

  /* ---------- Stedet i 3D ---------- */
  X.arena(ID, { home: [0, 0, 0], foe: AIM, me: [190, 372], models: [], edge: null, env: { rim: '#ffe0a8', glow: '#000000', fog: '#e8c898', glowH: 1, ink: '#2a1a10' },
    cam: () => ({ fv: CAM.fv, cp: CAM.cp.slice(), kq: CAM.kq, tg: CAM.tg.slice() }),
    place(K_, T) { const S = { scene: new T.Scene(), figs: [], T }, F = S.fx = X.fx.kit(T, S), V3 = (x, y, z) => new T.Vector3(x, y, z), V4 = (x, y, z, w) => new T.Vector4(x, y, z, w);
      const add = (m, ro) => { m.frustumCulled = false; if (ro != null) m.renderOrder = ro; S.scene.add(m); return m; };
      const CU = S.CU = { uTex: F.U.uTex, uSt: K.uv(V4(0, 0, 0, 0)), uSun: K.uv(V3(SUN[0], SUN[1], SUN[2])), uCs: K.uv(V4(0, 0, 0.62, 0)) }, sh = (vs, fs, u, o) => K.shader(vs, fs, Object.assign(u || {}, CU), o);
      S.sky = add(new T.Mesh(new T.SphereGeometry(600, 40, 24), sh(VS_W, FS_SKY, {}, { side: T.BackSide, depthTest: false, depthWrite: false })), -10);
      S.GU = { uPth: K.uv(V4(SH[0], SH[1], 0, 0)), uRing: K.uv([0, 1, 2].map(() => V4(0, 0, 0, 0))) };
      S.gnd = add(new T.Mesh(new T.PlaneGeometry(3600, 3600).rotateX(-PI / 2), sh(VS_W, FS_GND, S.GU)));
      /* Helligdommen: trappa (12 trinn), porten med tau og papir, og huset på stolper med bratt tak. Alt i trappas rom, dreid på plass. */
      { const L = [], B = BANKH; for (let i = 0; i < 12; i++) L.push([[0, (i + 1) / 2, -(i + 0.5) * 1.6], [11, i + 1, 1.6], null, 2]);
        for (const s of [1, -1]) { L.push([[s * 6.1, B / 2 + 0.6, -9.6], [1.2, B + 1.2, 19.4], [-0.56, 0, 0], 2]); L.push([[s * 5.2, B + 4.5, -21.5], [0.85, 9, 0.85], null, 0]); L.push([[s * 4.1, B + 1.1, -32 + 3.6], [0.7, 2.2, 0.7], null, 0], [[s * 4.1, B + 1.1, -32 - 3.6], [0.7, 2.2, 0.7], null, 0]);
          L.push([[s * 2.75, B + 10.5, -32], [7.4, 0.55, 10.6], [0, 0, -s * 0.9], 1]); L.push([[s * 6.1, B + 0.5, -20.6], [1.6, 2.4, 1.6], null, 2], [[s * 6.1, B + 2.1, -20.6], [2.1, 0.5, 2.1], null, 2]); }
        L.push([[0, B + 9.3, -21.5], [13.6, 0.85, 1.05], null, 0], [[0, B + 7.5, -21.5], [11.4, 0.6, 0.7], null, 0], [[0, B + 10.05, -21.5], [14.6, 0.5, 1.3], null, 1]);
        for (const x of [-3.4, -1.1, 1.2, 3.5]) L.push([[x, B + 6.4, -21.5], [0.75, 1.5, 0.12], [0, 0, 0.12 * (x > 0 ? 1 : -1)], 3]);
        L.push([[0, B + 2.3, -32], [9.6, 0.5, 8.8], null, 0], [[0, B + 5.5, -32], [7.6, 6, 7], null, 0], [[0, B + 9.6, -32], [5.2, 2.6, 6.8], null, 0], [[0, B + 4.9, -28.45], [2.7, 4.4, 0.2], null, 4], [[0, B + 12.6, -32], [0.7, 0.7, 11.4], null, 0]);
        L.push([[0, B + 0.15, -26], [9, 0.3, 12], null, 2]);
        S.OU = {}; S.objM = sh(VS_OBJ, FS_OBJ, S.OU, { side: T.DoubleSide }); S.shrine = add(new T.Mesh(solids(T, L), S.objM)); S.shrine.position.set(SH[0], 0, SH[1]); S.shrine.rotation.y = SHA; }
      /* Vollen på begge sider av trappa: jordveggen mot oss og gresset oppå. Den høyre delen er kort og runder av, så det er åpent bak Landorus. */
      { const P = [], I = [], seg2 = (x0, x1, end) => { const n = max(2, Math.ceil(abs(x1 - x0) / 5)), b = P.length / 3; for (let i = 0; i <= n; i++) { const u = i / n, x = mix(x0, x1, u), sd = floor(x * 3.1), k = end ? 1 - sm5(c01((u - 0.45) / 0.55)) : 1, hh = BANKH * k * (0.93 + 0.14 * rnd(sd, 2));
              P.push(x, 0, -11.5 + 2.2 * rnd(sd, 3) + 8 * (1 - k), x, hh * 0.52, -14.5 + 1.6 * rnd(sd, 4) + 8 * (1 - k), x, hh, -18.2 + 1.2 * rnd(sd, 5) + 8 * (1 - k), x, hh, -120); }
            for (let i = 0; i < n; i++) for (let j = 0; j < 3; j++) { const a = b + i * 4 + j, c = a + 4; I.push(a, c, a + 1, a + 1, c, c + 1); } };
        seg2(-230, -6.7, 0); seg2(6.7, 40, 1);
        for (const s of [1, -1]) { const b = P.length / 3, x = s * 6.7; P.push(x, 0, -11.5, x, BANKH, -19.5, x, BANKH, -40, x, 0, -40); I.push(b, b + 1, b + 2, b, b + 2, b + 3); }
        const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array(P), 3)); g.setIndex(I); g.computeVertexNormals();
        S.bank = add(new T.Mesh(g, sh(VS_W, FS_BANK, {}, { side: T.DoubleSide }))); S.bank.position.set(SH[0], 0, SH[1]); S.bank.rotation.y = SHA; }
      /* Høsttrærne på vollen: stammer og kroner i klumper. Ingen står bak Landorus. */
      { const TR = [], CR = [], tree = (x, z, h, r, sd) => { const col = rnd(sd, 9); TR.push([[x, BANKH + h * 0.45, z], [r * 0.16, h * 0.9, r * 0.16], [0, sd, 0.06 * (rnd(sd, 2) - 0.5)], 0]);
            for (let j = 0; j < 4; j++) { const a = rnd(sd * 7 + j, 3) * TAU, d = j ? r * 0.55 : 0; CR.push([[x + cos(a) * d, BANKH + h + (j ? -r * 0.25 * rnd(sd + j, 4) : r * 0.3), z + sin(a) * d], [r * (j ? 0.72 : 0.9), r * (j ? 0.6 : 0.78), r * (j ? 0.72 : 0.9)], sd * 13 + j, c01(col + 0.16 * (rnd(sd + j, 5) - 0.5))]); } };
        let n = 0; for (let i = 0; n < 26 && i < 200; i++) { const x = -200 + 222 * rnd(i, 11), z = -26 - 70 * rnd(i, 12); if (abs(x) < 11 && z > -52) continue; if (x > 16) continue; tree(x, z, 9 + 7 * rnd(i, 13), 7 + 5 * rnd(i, 14), i + 1); n++; }
        S.trunks = add(new T.Mesh(solids(T, TR), S.objM)); S.LFU = { uWd: K.uv(V4(WIND[0], WIND[1], 0.3, 0)) }; S.crowns = add(new T.Mesh(blobs(T, CR), sh(VS_LEAF, FS_LEAF, S.LFU)));
        for (const m of [S.trunks, S.crowns]) { m.position.set(SH[0], 0, SH[1]); m.rotation.y = SHA; } }
      /* Kornet: tuster i rader på tvers av blikket, tette nær oss og større og glisnere langt unna. Ikke i rydningen, på stien eller bak vollen. */
      { const A = [], Q = [], bx = shW(0, 0, -12), bd = [SH[0] / Math.hypot(SH[0], SH[1]), SH[1] / Math.hypot(SH[0], SH[1])]; let n = 0;
        for (let D = 9, r = 0; D < 420 && n < 7200; r++) { const sp = 0.95 * (1 + D / 46), wd = 0.85 * (1 + D / 52), x0 = -40 - D * 0.62, x1 = 40 + D * 0.62;
          for (let xs = x0 + rnd(r, 1) * wd; xs < x1 && n < 7200; xs += wd * (0.75 + 0.5 * rnd(n, 2))) { const p = [CAM.cp[0] + FW[0] * D - FW[1] * xs + (rnd(n, 3) - 0.5) * sp * 0.5 * FW[0], CAM.cp[2] + FW[1] * D + FW[0] * xs + (rnd(n, 3) - 0.5) * sp * 0.5 * FW[1]];
            if (inPath(p[0], p[1]) < 1.2 + 1.5 * rnd(n, 4)) continue; const lz = (p[0] - bx[0]) * bd[0] + (p[1] - bx[2]) * bd[1], lx = -(p[0] - bx[0]) * bd[1] + (p[1] - bx[2]) * bd[0]; if (lz > -1 && lx < 44 && lx > -236) continue;
            A.push(p[0], p[1], (1.5 + 0.7 * rnd(n, 5)) * (1 + D / 200), rnd(n, 6)); Q.push(0.9 + D / 30); n++; }
          D += sp; }
        const g = tuft(T); g.setAttribute('aP', new T.InstancedBufferAttribute(new Float32Array(A), 4)); g.setAttribute('aQ', new T.InstancedBufferAttribute(new Float32Array(Q), 1)); g.instanceCount = n;
        S.GRU = { uWd: K.uv(V4(WIND[0], WIND[1], 0.3, 0)), uGu: K.uv([0, 1].map(() => V4(0, 0, 0, 0))), uGr: K.uv(0) }; S.grain = add(new T.Mesh(g, sh(VS_GRN, FS_GRN, S.GRU, { side: T.DoubleSide }))); S.nGrain = n; }
      /* Jorda som reiser seg i fase 2: flak av jord og stein rundt rydningen (aldri bak ham), hvert sitt tidspunkt. */
      S.slabs = [[226, 50, 0.5], [292, 74, -0.3], [480, 52, -0.45], [507, 38, -0.6], [468, 60, 0.2], [228, 74, 0.5], [312, 96, 0.3], [436, 92, -0.3]].map(([xs, D, tl], i) => { const p = at(xs, D), h = (4.2 + 2.8 * rnd(i, 51)) * (1 + D / 160), m = add(new T.Mesh(slab(T, (3 + 2 * rnd(i, 52)) * (1 + D / 160), h, 1.2 + 0.7 * rnd(i, 53), 40 + i * 3), S.objM));
        m.position.set(p[0], -h, p[1]); m.rotation.set(0.3 * (rnd(i, 54) - 0.5), rnd(i, 55) * 0.8 - 0.4, tl); return { m, p, h, t: 0.5 + 0.11 * i }; });
      /* Steinene stedet kaster: de rives opp, går i bue og regner ned rundt din Pokémon (plassene settes i dress). */
      S.rocks = [0, 1, 2, 3, 4, 5].map(i => { const m = add(K.boulder(0.45 + 0.4 * rnd(i, 71), 80 + i, { d: 1, j: 0.3, sy: 0.8, mat: S.objM })); m.geometry.setAttribute('aK', new T.BufferAttribute(new Float32Array(m.geometry.attributes.position.count).fill(5), 1)); m.visible = false; return m; });
      /* Lufta: løv som driver med vinden over åkeren, støv i sola, og i fase 2 støvbanker og støv i striper. */
      S.leaves = F.korn('blader', { n: 70, seed: 3, kilde: { p: [-46, 7, -22], r: [8, 6, 42], form: 'boks' }, fart: { dir: [1, 0.06, 0.22], v: [5, 11], spre: 0.35 }, liv: [7, 12], str: [0.16, 0.34], g: 0.5, gulv: 0.05, farger: ['#ffd070', '#e08a24', '#b04a18', '#5a2408'], vind: [WIND[0] * 3, 0, WIND[1] * 3], t0: -40 });
      S.motes = F.korn('stov', { n: 90, seed: 7, kilde: { p: [0, 5, 2], r: [26, 5, 22], form: 'boks' }, str: [0.03, 0.07], farger: ['#fff2d0', '#f0c880', '#c89850', '#6a4a24'], a: 0.5, lys: 0.4, glo: 0.6, t0: -30 });
      S.dust = F.slor('stov', { modus: 'drift', n: 11, seed: 5, midt: [10, 6, -34], boks: [150, 9, 90], str: [11, 20], liv: [5, 9], vind: [WIND[0] * 30, 0, WIND[1] * 30], farge: '#d8ac68', skygge: '#6a4420', kjerne: 0.6, a: 0.5, gjen: 0.45, naer: [8, 24] });
      S.grit = F.korn(null, { slag: 'stov', n: 300, seed: 11, felt: [44, 18, 44], fart: { dir: [1, -0.04, 0.26], v: [34, 50], spre: 0.08 }, str: [0.03, 0.08], strekk: 0.035, farger: ['#fff0c8', '#e0b468', '#b07c3a', '#5a3a18'], a: 0.75, lys: 1, naer: [1.5, 5] });
      S.quake = F.ring('stov', { p: [0, 0, 0], R: 46, hoyde: 5.5, tf: 1.7, t0: 1e9, nr: 150, farge: '#c9a068', skygge: '#5a3c1c', vind: [WIND[0] * 6, 0, WIND[1] * 6] });
      return S; },
    dress(S, K_, T, fig, m) { const F = S.fx; S.mp = [m.x, m.z];
      const cx = m.x * 0.55 + 1, cz = m.z * 0.55; S.fc = [cx, cz]; S.fall = S.rocks.map((q, i) => { const a = i / 6 * TAU + 0.7, r = 2.4 + 3 * rnd(i, 72); return [cx + cos(a) * r * 1.4, cz + sin(a) * r * 0.8, 0.5 + 0.1 * i + 0.08 * rnd(i, 73)]; });
      S.puff = F.ring('stov', { p: [cx, 0, cz], R: 13, hoyde: 3.2, tf: 1.1, t0: 1e9, nr: 110, farge: '#c9a068', skygge: '#5a3c1c' }); },
    state(S, t, o, st) { const F = S.fx, U = K.U(), CU = S.CU, c = CAM.cp, { p2, fT, rT } = st, rg = sm5(p2), out = rT < 1e8 ? rT : -1, sto = out < 0 ? 0 : sm5(seg(out, 0.6, 3.6));
      F.bilde(t); K.far(2400); S.sky.position.set(c[0], c[1], c[2]);
      /* Lyset: sola lavt fra venstre. I støvstormen blir alt brunt og gull, sola blek, og disen står tett. */
      const gust = 0.5 + 0.5 * sin(t * 0.43) * sin(t * 0.17 + 1), wk = 0.26 + 0.14 * gust + 0.75 * sto;
      U.uKey.value.set(SUN[0], SUN[1], SUN[2]); U.uKeyC.value.setRGB(mix(1.22, 0.74, sto), mix(0.98, 0.52, sto), mix(0.68, 0.27, sto)); U.uShC.value.setRGB(mix(0.44, 0.34, sto), mix(0.46, 0.26, sto), mix(0.56, 0.15, sto));
      U.uRim.value.set(SUN[0], 0.2, SUN[2]).normalize(); U.uRimK.value = 1; U.uGlow.value = 0; U.uFog.value.set(mix(420, 64, sto), mix(2600, 520, sto), mix(0.8, 0.96, sto)); U.uFogC.value.setRGB(mix(0.93, 0.6, sto), mix(0.8, 0.43, sto), mix(0.6, 0.2, sto));
      CU.uSt.value.set(sto, t * 0.0032, t * 0.06, 0); CU.uCs.value.set(t * 0.011 * WIND[0], t * 0.011 * WIND[1], 0.62 * (1 - 0.6 * sto), 0);   /* driften uten rest: et sprang fra 1 til 0 ville flyttet skyene et rykk */
      S.GRU.uWd.value.set(WIND[0], WIND[1], wk, 0); S.GRU.uGr.value = out < 0 ? 0 : eo(seg(out, 0.9, 3.4)); S.LFU.uWd.value.z = 0.4 * wk + 0.6 * sto;
      /* Treff og nedslag: en ring gjennom kornet og støv fra bakken. */
      const h = o.hit, hk = h && h[2] >= 0 && h[2] < 2 ? 1 : 0, fa = fT < 98 ? fT - 0.55 : -1;
      S.GRU.uGu.value[0].set(h ? h[0] : 0, h ? h[1] : 0, hk ? 2 + 26 * h[2] : 0, hk ? 0.9 * (1 - h[2] / 2) : 0); S.GRU.uGu.value[1].set(S.fc[0], S.fc[1], fa >= 0 ? 2 + 30 * fa : out >= 0.5 ? 2 + 34 * (out - 0.5) : 0, fa >= 0 && fa < 2.4 ? 1.2 * (1 - fa / 2.4) : out >= 0.5 && out < 3 ? 1.5 * (1 - (out - 0.5) / 2.5) : 0);
      if (out >= 0.5 && !(fa >= 0 && fa < 2.4)) { S.GRU.uGu.value[1].x = 0; S.GRU.uGu.value[1].y = 0; }
      S.GU.uRing.value[0].set(h ? h[0] : 0, h ? h[1] : 0, hk ? 1 + 9 * h[2] : 0, hk ? 1 - h[2] / 2 : 0); S.GU.uRing.value[1].set(S.fc[0], S.fc[1], fa >= 0 ? 2 + 8 * fa : 0, fa >= 0 && fa < 2 ? 1.4 * (1 - fa / 2) : 0); S.GU.uRing.value[2].set(0, 0, out >= 0.5 ? 2 + 16 * (out - 0.5) : 0, out >= 0.5 && out < 3 ? 1.5 * (1 - (out - 0.5) / 2.5) : 0);
      /* Stedet slår til: steinene rives opp bak oss, går i bue og slår ned rundt din Pokémon (0,55 s), spretter én gang og blir liggende til de synker i jorda. */
      S.rocks.forEach((m, i) => { const q = S.fall[i], a = fT < 98 ? fT - q[2] : -1; if (a < -0.5 || a > 7) { m.visible = false; return; } m.visible = true; const g = 60, r = 0.6;
        let y; if (a < 0) y = r + 0.5 * g * a * a + 28 * -a; else { const b = a, v0 = 9; y = b < 2 * v0 / g ? r + v0 * b - 0.5 * g * b * b : r; } if (a > 4.5) y -= (a - 4.5) * 1.2;
        m.position.set(q[0] + (a < 0 ? a * 9 : 0), y, q[1] + (a < 0 ? -a * 4 : 0)); m.rotation.set(a < 0.3 ? a * 7 : 2.1, i, a < 0.3 ? a * 5 : 1.5); });
      S.puff.t0(fa >= 0 ? t - fa : 1e9); ringVis(S.puff, fa >= 0 && fa < 9);
      /* Fase 2: jorda reiser seg, ringen av støv går ut fra ham, og stormen kommer. */
      S.slabs.forEach(q => { const k = out < 0 ? 0 : eo(seg(out, q.t, q.t + 0.9)) + 0.03 * sin((out - q.t) * 30) * Math.exp(-max(0, out - q.t) * 4) * (out > q.t ? 1 : 0); q.m.position.y = -q.h * (1 - 0.92 * k); q.m.visible = k > 0.001; });
      S.quake.t0(out >= 0 ? t - out + 0.5 : 1e9); ringVis(S.quake, out >= 0.4 && out < 14);
      S.dust.o3.visible = sto > 0.02; S.dust.sett({ a: 0.5 * sto }); S.grit.o3.visible = sto > 0.02; S.grit.sett({ a: 0.75 * sto }); S.motes.sett({ a: 0.5 * (1 - sto) });
      S.leaves.u.uWind.value.set(WIND[0] * (3 + 16 * sto), 0, WIND[1] * (3 + 16 * sto));
      F.lys(0, [c[0] + SUN[0] * 200, 120, c[2] + SUN[2] * 200], '#ffdca0', 600, 1.2 * (1 - 0.5 * sto));
      S.sto = sto; S.rg = rg; S.fa = fa; S.out = out; },
    scene(As, S3, sn, q) { const P = q.P, sto = S3.sto || 0, fa = S3.fa == null ? -1 : S3.fa, zf = fa >= 0 ? Math.exp(-fa / 0.3) : 0;
      /* Lyset på de to: varm sol fra venstre og bakfra, kjølig himmel i skyggene. I stormen er lyset brunt og flatt, med gull i kanten. */
      C.lightSet({ amb: C.blend('#fff2e0', '#d8b888', sto), sat: 1.02 - 0.1 * sto, lift: C.blend('#2a2030', '#2a1808', sto),
        lights: [{ col: '#ffe2a8', a: 0.2 * (1 - 0.5 * sto), h: 0.6, top: 1 }], rim: [{ col: C.blend('#fff0c0', '#ffc860', sto), dx: 1, dy: 1, a: 0.6 }],
        me: { amb: C.blend('#f4e6d4', '#cfae80', sto), lights: [{ col: '#ffe2a8', a: 0.16, h: 0.6, top: 1 }], rim: [{ col: '#fff0c0', dx: 1, dy: 1, a: 0.5 }] } });
      /* Skyggen hans på jorda under skya (han svever), og din egen. Sola står lavt til venstre, så skyggene ligger litt mot høyre. */
      C.contact(As.foe[0] + 7, As.foe[1] + 23, 58 * As.fk, { a: 0.5 * (1 - 0.4 * sto), col: '#2a1808', sy: 0.14 }); C.contact(As.me[0] + 8, As.me[1] - 3, 62 * As.mk, { a: 0.5, col: '#2a1808', sy: 0.2 });
      P.bloom = 0.22 * (1 - 0.5 * sto); P.bloomT = 0.72; P.vig = 0.1 + 0.2 * sto; P.vigc = C.blend('#2a1408', '#1a0c02', sto); P.grain = 0.02 + 0.02 * sto; P.grade = { sat: 1.06 - 0.1 * sto, con: 1.02 + 0.04 * sto, exp: 1 };
      if (zf > 0.4) P.sh = (P.sh || 0) + 1.4 * zf; } });
})();
